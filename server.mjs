import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const PORT = Number(process.env.PORT || 8796);
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = path.resolve(process.env.DATA_DIR || '/var/www/prana-org.pro/data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const STATE_FILE = path.join(DATA_DIR, 'state.json');

const MAX_STATE_BYTES = 2 * 1024 * 1024;
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const SAFE_ID = /^[a-zA-Z0-9_-]{4,64}$/;

const INLINE_SAFE_MIME = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'text/plain',
]);

await fsp.mkdir(UPLOADS_DIR, { recursive: true });

let stateCache = { rev: 0, updatedAt: null, state: null };
try {
  const raw = await fsp.readFile(STATE_FILE, 'utf8');
  const parsed = JSON.parse(raw);
  if (parsed && typeof parsed === 'object') {
    stateCache = {
      rev: Number(parsed.rev) || 1,
      updatedAt: parsed.updatedAt || null,
      state: parsed.state ?? null,
    };
  }
} catch {
  // Fresh state on first boot
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readBuffer(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let settled = false;
    req.on('data', (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > maxBytes) {
        settled = true;
        reject(Object.assign(new Error('Payload too large'), { status: 413 }));
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!settled) {
        settled = true;
        resolve(Buffer.concat(chunks));
      }
    });
    req.on('error', (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    });
  });
}

function sanitizeFilename(rawName) {
  let decoded = 'document';
  if (typeof rawName === 'string' && rawName.trim()) {
    try {
      decoded = decodeURIComponent(rawName.trim());
    } catch {
      decoded = rawName.trim();
    }
  }
  const cleaned = decoded
    .replace(/[\r\n\0/\\]+/g, '_')
    .replace(/^\.+/, '')
    .trim()
    .slice(0, 180);
  return cleaned || 'document';
}

function sanitizeMime(rawMime) {
  const base = String(rawMime || 'application/octet-stream').split(';')[0].trim().toLowerCase();
  return /^[a-z0-9.+-]+\/[a-z0-9.+-]+$/.test(base) ? base : 'application/octet-stream';
}

function validateState(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return 'Invalid state object';
  if (s.schema !== 2) return 'Unsupported schema version';
  if (!Array.isArray(s.nodes) || !Array.isArray(s.edges) || !Array.isArray(s.groups) || !Array.isArray(s.comments)) {
    return 'Missing required collections';
  }
  if (s.notes !== undefined && !Array.isArray(s.notes)) return 'Invalid notes array';
  const count = s.nodes.length + s.edges.length + s.groups.length + s.comments.length + (s.notes?.length || 0);
  if (count > 800) return 'Too many items';
  return null;
}

async function saveStateAtomic(nextState) {
  const next = {
    rev: stateCache.rev + 1,
    updatedAt: new Date().toISOString(),
    state: nextState,
  };
  const tmpFile = `${STATE_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fsp.writeFile(tmpFile, JSON.stringify(next), 'utf8');
  await fsp.rename(tmpFile, STATE_FILE);
  stateCache = next;
  return next;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = req.method || 'GET';

    if (method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, rev: stateCache.rev });
    }

    if (method === 'GET' && pathname === '/api/state') {
      const since = Number(url.searchParams.get('since') || '-1');
      if (Number.isFinite(since) && since >= 0 && since === stateCache.rev && stateCache.state !== null) {
        res.writeHead(204, { 'Cache-Control': 'no-store' });
        return res.end();
      }
      return sendJson(res, 200, stateCache);
    }

    if (method === 'PUT' && pathname === '/api/state') {
      const buf = await readBuffer(req, MAX_STATE_BYTES);
      let body;
      try {
        body = JSON.parse(buf.toString('utf8'));
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON body' });
      }
      const nextState = body?.state ?? body;
      const err = validateState(nextState);
      if (err) return sendJson(res, 400, { error: err });
      const saved = await saveStateAtomic(nextState);
      return sendJson(res, 200, { ok: true, rev: saved.rev, updatedAt: saved.updatedAt });
    }

    if (method === 'POST' && pathname === '/api/files') {
      const contentLen = Number(req.headers['content-length'] || 0);
      if (contentLen > MAX_FILE_BYTES) {
        return sendJson(res, 413, { error: 'Файл слишком большой (максимум 20 МБ).' });
      }
      const buf = await readBuffer(req, MAX_FILE_BYTES);
      if (!buf.length) {
        return sendJson(res, 400, { error: 'Пустой файл.' });
      }
      const id = 'doc-' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
      const name = sanitizeFilename(req.headers['x-file-name']);
      const mime = sanitizeMime(req.headers['content-type']);
      const nodeId = typeof req.headers['x-node-id'] === 'string' ? req.headers['x-node-id'].slice(0, 90) : null;
      const meta = {
        id,
        name,
        size: buf.length,
        mime,
        nodeId,
        uploadedAt: new Date().toISOString(),
        url: `/api/files/${id}`,
      };
      await fsp.writeFile(path.join(UPLOADS_DIR, id), buf);
      await fsp.writeFile(path.join(UPLOADS_DIR, `${id}.json`), JSON.stringify(meta), 'utf8');
      return sendJson(res, 201, { ok: true, doc: meta });
    }

    const fileMatch = pathname.match(/^\/api\/files\/([a-zA-Z0-9_-]{4,64})$/);
    if (fileMatch) {
      const id = fileMatch[1];
      if (!SAFE_ID.test(id)) return sendJson(res, 400, { error: 'Invalid file id' });
      const filePath = path.join(UPLOADS_DIR, id);
      const metaPath = path.join(UPLOADS_DIR, `${id}.json`);

      if (method === 'GET' || method === 'HEAD') {
        let meta;
        try {
          meta = JSON.parse(await fsp.readFile(metaPath, 'utf8'));
          await fsp.access(filePath);
        } catch {
          return sendJson(res, 404, { error: 'Файл не найден' });
        }
        const stat = await fsp.stat(filePath);
        const forceDownload = url.searchParams.get('download') === '1';
        const dispositionType = !forceDownload && INLINE_SAFE_MIME.has(meta.mime) ? 'inline' : 'attachment';
        const encodedName = encodeURIComponent(meta.name);
        res.writeHead(200, {
          'Content-Type': meta.mime || 'application/octet-stream',
          'Content-Length': stat.size,
          'Content-Disposition': `${dispositionType}; filename="document"; filename*=UTF-8''${encodedName}`,
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'; sandbox",
          'Cache-Control': 'private, max-age=3600',
        });
        if (method === 'HEAD') return res.end();
        const stream = fs.createReadStream(filePath);
        stream.on('error', () => {
          if (!res.headersSent) res.writeHead(500);
          res.end();
        });
        return stream.pipe(res);
      }

      if (method === 'DELETE') {
        await Promise.allSettled([fsp.unlink(filePath), fsp.unlink(metaPath)]);
        return sendJson(res, 200, { ok: true });
      }
    }

    return sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    const status = err?.status === 413 ? 413 : 500;
    return sendJson(res, status, { error: status === 413 ? 'Файл слишком большой (максимум 20 МБ).' : 'Внутренняя ошибка сервера' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`prana-org API listening on http://${HOST}:${PORT} (data: ${DATA_DIR})`);
});
