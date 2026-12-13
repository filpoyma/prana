import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = Number(process.env.PORT || 8796);
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = path.resolve(process.env.DATA_DIR || '/var/www/prana-org.pro/data');
const TEMPLATES_DIR = path.resolve(process.env.TEMPLATES_DIR || path.join(__dirname, 'templates'));
const ENGINE_PY = path.join(__dirname, 'pilot_engine.py');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const TMP_DIR = path.join(DATA_DIR, 'tmp');
const ARCHIVE_INDEX_FILE = path.join(DATA_DIR, 'archive-index.json');
const LEGACY_STATE_FILE = path.join(DATA_DIR, 'state.json');
const MAPS_FILE = path.join(DATA_DIR, 'maps.json');

const MAX_STATE_BYTES = 2 * 1024 * 1024;
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_MAPS = 40;
const SAFE_ID = /^[a-zA-Z0-9_-]{2,64}$/;

const INLINE_SAFE_MIME = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'text/plain',
]);

await fsp.mkdir(UPLOADS_DIR, { recursive: true });
await fsp.mkdir(TMP_DIR, { recursive: true });

async function runPilotEngine(args) {
  const { stdout } = await execFileAsync('python3', [ENGINE_PY, ...args], { maxBuffer: 16 * 1024 * 1024 });
  const parsed = JSON.parse(stdout);
  if (!parsed.ok) throw new Error(parsed.error || 'Pilot engine error');
  return parsed;
}

async function readArchiveIndex() {
  try {
    return JSON.parse(await fsp.readFile(ARCHIVE_INDEX_FILE, 'utf8'));
  } catch {
    try {
      const seed = JSON.parse(await fsp.readFile(path.join(__dirname, 'archive-index.json'), 'utf8'));
      await fsp.writeFile(ARCHIVE_INDEX_FILE, JSON.stringify(seed, null, 2), 'utf8');
      return seed;
    } catch {
      return { version: 1, total: 0, items: [] };
    }
  }
}

async function saveArchiveIndex(indexObj) {
  indexObj.total = indexObj.items.length;
  const tmp = `${ARCHIVE_INDEX_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fsp.writeFile(tmp, JSON.stringify(indexObj, null, 2), 'utf8');
  await fsp.rename(tmp, ARCHIVE_INDEX_FILE);
}

/** @type {{ maps: Array<{ id: string, name: string, rev: number, createdAt: string, updatedAt: string | null, state: any }> }} */
let store = { maps: [] };

async function saveStoreAtomic() {
  const tmpFile = `${MAPS_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fsp.writeFile(tmpFile, JSON.stringify(store), 'utf8');
  await fsp.rename(tmpFile, MAPS_FILE);
}

async function initStore() {
  try {
    const raw = await fsp.readFile(MAPS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.maps) && parsed.maps.length > 0) {
      store = parsed;
      return;
    }
  } catch {
    // Fall through to legacy migration or fresh init
  }

  let legacy = null;
  try {
    const rawLegacy = await fsp.readFile(LEGACY_STATE_FILE, 'utf8');
    legacy = JSON.parse(rawLegacy);
  } catch {
    // Fresh start
  }

  const now = new Date().toISOString();
  store = {
    maps: [
      {
        id: 'main',
        name: 'Основная карта',
        rev: Number(legacy?.rev) || 0,
        createdAt: now,
        updatedAt: legacy?.updatedAt || null,
        state: legacy?.state ?? null,
      },
    ],
  };
  await saveStoreAtomic();
}

await initStore();

/** @type {Set<http.ServerResponse>} */
const sseClients = new Set();

function broadcastSync(payload) {
  if (!sseClients.size) return;
  const frame = `event: sync\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(frame);
    } catch {
      sseClients.delete(res);
    }
  }
}

setInterval(() => {
  for (const res of sseClients) {
    try {
      res.write(': ping\n\n');
    } catch {
      sseClients.delete(res);
    }
  }
}, 25_000).unref();

function mapSummary(m) {
  const nodes = Array.isArray(m.state?.nodes) ? m.state.nodes : [];
  const groups = Array.isArray(m.state?.groups) ? m.state.groups : [];
  let docCount = 0;
  for (const n of [...nodes, ...groups]) {
    if (Array.isArray(n.docs)) docCount += n.docs.length;
  }
  return {
    id: m.id,
    name: m.name,
    rev: m.rev,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
    nodeCount: nodes.length,
    docCount,
  };
}

function getMapById(id) {
  if (id) {
    const found = store.maps.find((m) => m.id === id);
    if (found) return found;
  }
  return store.maps[0] || null;
}

function isFileReferencedInAnyMap(docId) {
  for (const m of store.maps) {
    const all = [...(m.state?.nodes || []), ...(m.state?.groups || [])];
    for (const n of all) {
      if (Array.isArray(n.docs) && n.docs.some((d) => d?.id === docId)) {
        return true;
      }
    }
  }
  return false;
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

async function readJsonBody(req, maxBytes = MAX_STATE_BYTES) {
  const buf = await readBuffer(req, maxBytes);
  return JSON.parse(buf.toString('utf8'));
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

function sanitizeMapName(rawName, fallback = 'Копия карты') {
  const cleaned = String(rawName || '').replace(/[\r\n\0]+/g, ' ').trim().slice(0, 100);
  return cleaned || fallback;
}

function validateState(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return 'Invalid state object';
  if (s.schema !== 2) return 'Unsupported schema version';
  if (!Array.isArray(s.nodes) || !Array.isArray(s.edges) || !Array.isArray(s.groups) || !Array.isArray(s.comments)) {
    return 'Missing required collections';
  }
  if (s.notes !== undefined && !Array.isArray(s.notes)) return 'Invalid notes array';
  if (s.zones !== undefined && !Array.isArray(s.zones)) return 'Invalid zones array';
  const count = s.nodes.length + s.edges.length + s.groups.length + s.comments.length + (s.notes?.length || 0);
  if (count > 800) return 'Too many items';
  return null;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = req.method || 'GET';
    const clientId = typeof req.headers['x-client-id'] === 'string' ? req.headers['x-client-id'].slice(0, 64) : null;

    if (method === 'GET' && pathname === '/api/health') {
      const mainMap = getMapById('main');
      return sendJson(res, 200, {
        ok: true,
        rev: mainMap?.rev || 0,
        maps: store.maps.length,
        clients: sseClients.size,
      });
    }

    if (pathname === '/api/questionnaire') {
      const qFile = path.join(DATA_DIR, 'questionnaire.json');
      if (method === 'GET') {
        try {
          const raw = await fsp.readFile(qFile, 'utf8');
          return sendJson(res, 200, JSON.parse(raw));
        } catch {
          return sendJson(res, 200, { answers: {}, updatedAt: null });
        }
      }
      if (method === 'PUT') {
        let body;
        try {
          body = await readJsonBody(req, 128 * 1024);
        } catch {
          return sendJson(res, 400, { error: 'Invalid JSON body' });
        }
        const answers = body?.answers && typeof body.answers === 'object' && !Array.isArray(body.answers) ? body.answers : {};
        const payload = { answers, updatedAt: new Date().toISOString() };
        const tmp = `${qFile}.${process.pid}.${Date.now()}.tmp`;
        await fsp.writeFile(tmp, JSON.stringify(payload), 'utf8');
        await fsp.rename(tmp, qFile);
        return sendJson(res, 200, { ok: true, ...payload });
      }
    }

    // === Level 2 Pilot API (Queue 1: Archive Index, ВОР Parser, Auto-Matcher, Real Excel & Word Generation) ===
    if (method === 'GET' && pathname === '/api/pilot/archive') {
      const idx = await readArchiveIndex();
      return sendJson(res, 200, idx);
    }

    if (method === 'POST' && pathname === '/api/pilot/archive/upload') {
      const buf = await readBuffer(req, MAX_FILE_BYTES);
      if (!buf.length) return sendJson(res, 400, { error: 'Пустой файл.' });
      const name = sanitizeFilename(req.headers['x-file-name']);
      const mime = sanitizeMime(req.headers['content-type']);
      const cat = sanitizeMapName(req.headers['x-category'] ? decodeURIComponent(String(req.headers['x-category'])) : '', 'Загруженные');
      const id = 'doc-' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
      const meta = { id, name, size: buf.length, mime, uploadedAt: new Date().toISOString(), url: `/api/files/${id}` };
      await fsp.writeFile(path.join(UPLOADS_DIR, id), buf);
      await fsp.writeFile(path.join(UPLOADS_DIR, `${id}.json`), JSON.stringify(meta), 'utf8');

      const parsed = await runPilotEngine(['parse-filename', `${cat}/${name}`, cat]);
      const entry = {
        ...parsed.item,
        id,
        url: meta.url,
        size: buf.length,
        source: 'uploaded',
        uploadedAt: meta.uploadedAt,
      };
      const idx = await readArchiveIndex();
      idx.items.unshift(entry);
      await saveArchiveIndex(idx);
      return sendJson(res, 201, { ok: true, item: entry, total: idx.total });
    }

    if (method === 'POST' && pathname === '/api/pilot/parse-vor') {
      const ctype = String(req.headers['content-type'] || '').toLowerCase();
      if (ctype.includes('application/json')) {
        const body = await readJsonBody(req, 64 * 1024);
        const sample = body?.sample || 'both';
        const filesToParse = sample === 'vd'
          ? [path.join(TEMPLATES_DIR, 'ВОР в.д..pdf')]
          : sample === 'nd'
            ? [path.join(TEMPLATES_DIR, 'ВОР н.д..pdf')]
            : [path.join(TEMPLATES_DIR, 'ВОР в.д..pdf'), path.join(TEMPLATES_DIR, 'ВОР н.д..pdf')];
        const parsedList = [];
        for (const fp of filesToParse) {
          parsedList.push(await runPilotEngine(['parse-vor', fp]));
        }
        // Merge materials across ВД + НД cleanly
        const mergedMap = new Map();
        let totalRows = 0, totalGnb = 0;
        const allRows = [];
        for (const p of parsedList) {
          totalRows += p.rowCount || 0;
          totalGnb += p.meta?.gnbCount || 0;
          allRows.push(...(p.rows || []));
          for (const m of p.materials || []) {
            if (!mergedMap.has(m.id)) {
              mergedMap.set(m.id, { ...m, details: [...(m.details || [])] });
            } else {
              const ex = mergedMap.get(m.id);
              ex.qty = Math.round((Number(ex.qty || 0) + Number(m.qty || 0)) * 100) / 100;
              ex.details.push(...(m.details || []));
              ex.pressure = ex.pressure === m.pressure ? ex.pressure : 'ВД + НД';
              ex.desc = `${ex.pressure} · ${ex.qty} ${ex.unit} (${ex.details.join(', ')})`;
            }
          }
        }
        return sendJson(res, 200, {
          ok: true,
          meta: {
            code: parsedList[0]?.meta?.code || '18/9/1_25050350-ГСН',
            customer: parsedList[0]?.meta?.customer || '',
            applicant: parsedList[0]?.meta?.applicant || '',
            gnbCount: totalGnb,
            files: parsedList.map((p) => p.meta?.fileName),
          },
          rowCount: totalRows,
          rows: allRows,
          materials: [...mergedMap.values()],
        });
      }

      // Raw PDF upload parsing
      const buf = await readBuffer(req, MAX_FILE_BYTES);
      if (!buf.length) return sendJson(res, 400, { error: 'Пустой PDF-файл.' });
      const tmpPdf = path.join(TMP_DIR, `vor_${process.pid}_${Date.now()}.pdf`);
      try {
        await fsp.writeFile(tmpPdf, buf);
        const parsed = await runPilotEngine(['parse-vor', tmpPdf]);
        parsed.meta.fileName = sanitizeFilename(req.headers['x-file-name'] || 'ВОР.pdf');
        return sendJson(res, 200, parsed);
      } finally {
        await fsp.unlink(tmpPdf).catch(() => {});
      }
    }

    if (method === 'POST' && pathname === '/api/pilot/match') {
      const body = await readJsonBody(req, 512 * 1024);
      await readArchiveIndex(); // ensure archive-index.json exists in DATA_DIR
      const tmpIn = path.join(TMP_DIR, `match_${process.pid}_${Date.now()}.json`);
      try {
        await fsp.writeFile(tmpIn, JSON.stringify(body), 'utf8');
        const matched = await runPilotEngine(['match', ARCHIVE_INDEX_FILE, tmpIn]);
        return sendJson(res, 200, matched);
      } finally {
        await fsp.unlink(tmpIn).catch(() => {});
      }
    }

    if (method === 'POST' && pathname === '/api/pilot/generate-excel') {
      const body = await readJsonBody(req, 512 * 1024);
      const templateXlsx = path.join(TEMPLATES_DIR, '18_9_1_нов_подземка_надземка_НИ_ГНБ_11шт_ВД_НД_ГРПШ_Прана_Маркс.xlsx');
      const tmpIn = path.join(TMP_DIR, `xl_in_${process.pid}_${Date.now()}.json`);
      const tmpOut = path.join(TMP_DIR, `xl_out_${process.pid}_${Date.now()}.xlsx`);
      try {
        await fsp.writeFile(tmpIn, JSON.stringify(body), 'utf8');
        await runPilotEngine(['generate-excel', templateXlsx, tmpIn, tmpOut]);
        const outBuf = await fsp.readFile(tmpOut);
        const safeCode = String(body?.projectCode || '18_9_1').replace(/[^a-zA-Z0-9а-яА-Я_-]+/g, '_').slice(0, 40);
        const fileName = `${safeCode}_ИТД_ИСХОДНИК_ПРАНА.xlsx`;
        res.writeHead(200, {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Length': outBuf.length,
          'Content-Disposition': `attachment; filename="ITD_ISHODNIK.xlsx"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
          'Cache-Control': 'no-store',
        });
        return res.end(outBuf);
      } finally {
        await Promise.allSettled([fsp.unlink(tmpIn), fsp.unlink(tmpOut)]);
      }
    }

    if (method === 'POST' && pathname === '/api/pilot/generate-word') {
      const body = await readJsonBody(req, 512 * 1024);
      const actNum = url.searchParams.get('act') || 'all';
      const isSingle = ['1', '2', '3'].includes(actNum);
      const tmpIn = path.join(TMP_DIR, `wd_in_${process.pid}_${Date.now()}.json`);
      const tmpOut = path.join(TMP_DIR, `wd_out_${process.pid}_${Date.now()}.${isSingle ? 'docx' : 'zip'}`);
      try {
        await fsp.writeFile(tmpIn, JSON.stringify(body), 'utf8');
        await runPilotEngine(['generate-word', TEMPLATES_DIR, tmpIn, tmpOut, actNum]);
        const outBuf = await fsp.readFile(tmpOut);
        const fileName = isSingle
          ? `Акт_верификации_${actNum}_ПРАНА.docx`
          : `Акты_верификации_1-3_ПРАНА.zip`;
        res.writeHead(200, {
          'Content-Type': isSingle
            ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            : 'application/zip',
          'Content-Length': outBuf.length,
          'Content-Disposition': `attachment; filename="${isSingle ? `Act_${actNum}.docx` : 'Acts_1-3.zip'}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
          'Cache-Control': 'no-store',
        });
        return res.end(outBuf);
      } finally {
        await Promise.allSettled([fsp.unlink(tmpIn), fsp.unlink(tmpOut)]);
      }
    }

    // === Level 3 API: Queue 4 (GRAND-Smeta Bridge) & On-Premise Bitrix24 Webhook ===
    if (method === 'POST' && pathname === '/api/pilot/smeta-preview') {
      const body = await readJsonBody(req, 512 * 1024);
      const tmpIn = path.join(TMP_DIR, `sm_in_${process.pid}_${Date.now()}.json`);
      try {
        await fsp.writeFile(tmpIn, JSON.stringify(body), 'utf8');
        const out = await runPilotEngine(['export-smeta', tmpIn]);
        return sendJson(res, 200, out);
      } finally {
        await fsp.unlink(tmpIn).catch(() => {});
      }
    }

    if (method === 'POST' && pathname === '/api/pilot/export-smeta') {
      const body = await readJsonBody(req, 512 * 1024);
      const tmpIn = path.join(TMP_DIR, `sm_in_${process.pid}_${Date.now()}.json`);
      const tmpOut = path.join(TMP_DIR, `sm_out_${process.pid}_${Date.now()}.xlsx`);
      try {
        await fsp.writeFile(tmpIn, JSON.stringify(body), 'utf8');
        await runPilotEngine(['export-smeta', tmpIn, tmpOut]);
        const outBuf = await fsp.readFile(tmpOut);
        const safeCode = String(body?.projectCode || '18_9_1').replace(/[^a-zA-Z0-9а-яА-Я_-]+/g, '_').slice(0, 40);
        const fileName = `${safeCode}_ГРАНД_Смета_ВОР.xlsx`;
        res.writeHead(200, {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Length': outBuf.length,
          'Content-Disposition': `attachment; filename="GRAND_SMETA_VOR.xlsx"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
          'Cache-Control': 'no-store',
        });
        return res.end(outBuf);
      } finally {
        await Promise.allSettled([fsp.unlink(tmpIn), fsp.unlink(tmpOut)]);
      }
    }

    // === Level 4 API: Queue 5 (AutoCAD DXF Export) & Queue 3 (Field SMR Persistence) ===
    if (method === 'POST' && pathname === '/api/pilot/export-dxf') {
      const body = await readJsonBody(req, 512 * 1024);
      const tmpIn = path.join(TMP_DIR, `dxf_in_${process.pid}_${Date.now()}.json`);
      const tmpOut = path.join(TMP_DIR, `dxf_out_${process.pid}_${Date.now()}.dxf`);
      try {
        await fsp.writeFile(tmpIn, JSON.stringify(body), 'utf8');
        await runPilotEngine(['export-dxf', tmpIn, tmpOut]);
        const outBuf = await fsp.readFile(tmpOut);
        const safeCode = String(body?.projectCode || '18_9_1').replace(/[^a-zA-Z0-9а-яА-Я_-]+/g, '_').slice(0, 40);
        const fileName = `${safeCode}_Трасса_и_профиль.dxf`;
        res.writeHead(200, {
          'Content-Type': 'application/dxf; charset=utf-8',
          'Content-Length': outBuf.length,
          'Content-Disposition': `attachment; filename="TRASSA_PROFIL.dxf"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
          'Cache-Control': 'no-store',
        });
        return res.end(outBuf);
      } finally {
        await Promise.allSettled([fsp.unlink(tmpIn), fsp.unlink(tmpOut)]);
      }
    }

    if (pathname === '/api/smr') {
      const smrFile = path.join(DATA_DIR, 'smr.json');
      const defaultSmr = {
        objectCode: '18/9/1_25050350-ГСН',
        foreman: 'Игнатьев А.В. (НОСТРОЙ С-64-318961)',
        weldingSub: 'ИП Шевченко В.В. · сварщик Горбунов С.В.',
        gnbSub: 'ИП Беспалов М.Н. · приказ №1/2/П от 12.01.2026',
        deliveryDate: '2026-04-22',
        pe63Batch: 'Партия №04-22/63 (Полипластик, бухта 250 м)',
        pe160Batch: 'Партия №07-25/160 (Полипластик, отрезки 12 м)',
        grpshSerial: '051351',
        grpshRegulators: 'РДНК-400М зав. №05280; №05281 (ООО «Эльтон»)',
        jointsZn: 28,
        jointsButt: 14,
        jointsSteel: 12,
        jointsRk: 12,
        deviations: 'По факту СМР прокол ВД 3-4 углублён на 0,35 м из-за действующего водопровода. Внесено в v4 после СМР.',
        gnbCrossings: [
          { id: 'vd-1', line: 'ВД', label: 'Прокол ВД 1–2 (котл. 1–2)', length: 38.5, depth: 2.4, done: true },
          { id: 'vd-2', line: 'ВД', label: 'Прокол ВД 2–3 (котл. 2–3)', length: 34.0, depth: 2.5, done: true },
          { id: 'vd-3', line: 'ВД', label: 'Прокол ВД 3–4 (водопровод)', length: 36.2, depth: 2.85, done: true },
          { id: 'vd-4', line: 'ВД', label: 'Прокол ВД 4–5 (дорога)', length: 35.1, depth: 2.6, done: true },
          { id: 'vd-5', line: 'ВД', label: 'Прокол ВД 5–6 (котл. 5–6)', length: 34.8, depth: 2.4, done: true },
          { id: 'vd-6', line: 'ВД', label: 'Прокол ВД 6–7 (подход ГРПШ)', length: 35.2, depth: 2.3, done: true },
          { id: 'nd-1', line: 'НД', label: 'Прокол НД 1–2 (Ø160)', length: 44.0, depth: 2.5, done: true },
          { id: 'nd-2', line: 'НД', label: 'Прокол НД 2–3 (Ø160)', length: 43.2, depth: 2.6, done: true },
          { id: 'nd-3', line: 'НД', label: 'Прокол НД 3–4 (Ø160)', length: 42.8, depth: 2.7, done: true },
          { id: 'nd-4', line: 'НД', label: 'Прокол НД 5–6 (Ø160)', length: 43.5, depth: 2.5, done: false },
          { id: 'nd-5', line: 'НД', label: 'Прокол НД 6–7 (Ø160)', length: 43.8, depth: 2.4, done: false },
        ],
        photos: [],
        updatedAt: null,
      };
      if (method === 'GET') {
        try {
          const raw = await fsp.readFile(smrFile, 'utf8');
          return sendJson(res, 200, { ok: true, smr: { ...defaultSmr, ...JSON.parse(raw) } });
        } catch {
          return sendJson(res, 200, { ok: true, smr: defaultSmr });
        }
      }
      if (method === 'PUT') {
        let body;
        try {
          body = await readJsonBody(req, 256 * 1024);
        } catch {
          return sendJson(res, 400, { error: 'Invalid JSON body' });
        }
        const incoming = body?.smr && typeof body.smr === 'object' ? body.smr : body;
        if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
          return sendJson(res, 400, { error: 'Invalid SMR payload' });
        }
        const saved = { ...defaultSmr, ...incoming, updatedAt: new Date().toISOString() };
        const tmp = `${smrFile}.${process.pid}.${Date.now()}.tmp`;
        await fsp.writeFile(tmp, JSON.stringify(saved, null, 2), 'utf8');
        await fsp.rename(tmp, smrFile);
        return sendJson(res, 200, { ok: true, smr: saved });
      }
    }

    // === Accounting (Бухгалтерия: КС-2/КС-3, УПД поставщиков, субподрядчики, экспорт в 1С .xlsx) ===
    if (pathname === '/api/accounting') {
      const accFile = path.join(DATA_DIR, 'accounting.json');
      const defaultAcc = {
        objectCode: '18/9/1_25050350-ГСН',
        customer: 'ПАО «Газпром газораспределение Саратовская область»',
        contractNum: '№ 25050350-ГСН',
        contractSum: 2480000,
        paidFromCustomer: 744000,
        ksStatus: 'Подготовлены КС-2 / КС-3',
        ksDate: '2026-07-05',
        edoStatus: 'Ожидает подписи ИТД',
        accountingSystem: '1С:Бухгалтерия / 1С:УСО (ЭДО СБИС / Диадок)',
        updItems: [
          { id: 'u1', supplier: 'ООО «Полипластик»', docNum: 'УПД №412', date: '2026-04-22', material: 'Труба ПЭ100 SDR11 Ø63×5,8 и Ø160×14,6', amount: 468500, paid: true },
          { id: 'u2', supplier: 'ООО «Эльтон»', docNum: 'УПД №189', date: '2026-01-13', material: 'ГРПШ-РДНК-400М зав. №051351 (рег. 05280/05281)', amount: 185000, paid: true },
          { id: 'u3', supplier: 'ТД «ГазКомплект» (Elofit)', docNum: 'УПД №305', date: '2026-04-18', material: 'Отводы эл./св. Ø160/Ø63, муфты ЗН, краны', amount: 112400, paid: true },
          { id: 'u4', supplier: 'ООО «ЭлектроКабель»', docNum: 'УПД №319', date: '2026-04-20', material: 'Кабель ПуВнг(А)-LS 1×4 (520 м) и лента ЛСГ', amount: 28600, paid: false },
        ],
        subcontractors: [
          { id: 'sc1', name: 'ИП Беспалов М.Н.', work: '11 переходов ГНБ (6 ВД + 5 НД, 431 м)', actNum: 'Акт №14', actDate: '2026-06-20', amount: 645000, actSigned: true, paid: true },
          { id: 'sc2', name: 'ИП Шевченко В.В.', work: 'Сварка ПЭ (ЗН/встык) и сталь · Горбунов С.В.', actNum: 'Акт №21', actDate: '2026-06-25', amount: 290000, actSigned: true, paid: false },
          { id: 'sc3', name: 'Лаборатория НК', work: 'ВИК и радиографический контроль (Акт ВИК 18-9-1)', actNum: 'Акт №08', actDate: '2026-06-28', amount: 64000, actSigned: true, paid: true },
        ],
        notes: 'Окончательный расчёт (70%) поступает после сдачи подписанной ИТД и закрытия КС-2/КС-3 в ЭДО.',
        updatedAt: null,
      };
      if (method === 'GET') {
        try {
          const raw = await fsp.readFile(accFile, 'utf8');
          return sendJson(res, 200, { ok: true, accounting: { ...defaultAcc, ...JSON.parse(raw) } });
        } catch {
          return sendJson(res, 200, { ok: true, accounting: defaultAcc });
        }
      }
      if (method === 'PUT') {
        let body;
        try {
          body = await readJsonBody(req, 256 * 1024);
        } catch {
          return sendJson(res, 400, { error: 'Invalid JSON body' });
        }
        const incoming = body?.accounting && typeof body.accounting === 'object' ? body.accounting : body;
        if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
          return sendJson(res, 400, { error: 'Invalid accounting payload' });
        }
        const saved = { ...defaultAcc, ...incoming, updatedAt: new Date().toISOString() };
        const tmp = `${accFile}.${process.pid}.${Date.now()}.tmp`;
        await fsp.writeFile(tmp, JSON.stringify(saved, null, 2), 'utf8');
        await fsp.rename(tmp, accFile);
        return sendJson(res, 200, { ok: true, accounting: saved });
      }
    }

    if (method === 'POST' && pathname === '/api/pilot/export-accounting') {
      const body = await readJsonBody(req, 256 * 1024);
      const tmpIn = path.join(TMP_DIR, `acc_in_${process.pid}_${Date.now()}.json`);
      const tmpOut = path.join(TMP_DIR, `acc_out_${process.pid}_${Date.now()}.xlsx`);
      try {
        await fsp.writeFile(tmpIn, JSON.stringify(body), 'utf8');
        await runPilotEngine(['export-accounting', tmpIn, tmpOut]);
        const outBuf = await fsp.readFile(tmpOut);
        const safeCode = String(body?.accounting?.objectCode || body?.projectCode || '18_9_1').replace(/[^a-zA-Z0-9а-яА-Я_-]+/g, '_').slice(0, 40);
        const fileName = `${safeCode}_Бухгалтерия_1С_реестр.xlsx`;
        res.writeHead(200, {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Length': outBuf.length,
          'Content-Disposition': `attachment; filename="ACCOUNTING_1C.xlsx"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
          'Cache-Control': 'no-store',
        });
        return res.end(outBuf);
      } finally {
        await Promise.allSettled([fsp.unlink(tmpIn), fsp.unlink(tmpOut)]);
      }
    }

    if (pathname === '/api/integrations/bitrix24') {
      const b24File = path.join(DATA_DIR, 'bitrix-tasks.json');
      const readTasks = async () => {
        try { return JSON.parse(await fsp.readFile(b24File, 'utf8')); }
        catch { return { tasks: [], updatedAt: null }; }
      };
      if (method === 'GET') {
        const data = await readTasks();
        return sendJson(res, 200, {
          ok: true,
          webhookUrl: '/api/integrations/bitrix24',
          configured: true,
          mode: process.env.PRANA_ONPREM ? 'on-premise' : 'demo-ready',
          ...data,
        });
      }
      if (method === 'POST') {
        const rawBuf = await readBuffer(req, 128 * 1024);
        const rawStr = rawBuf.toString('utf8');
        let body = {};
        try {
          body = JSON.parse(rawStr);
        } catch {
          body = Object.fromEntries(new URLSearchParams(rawStr));
        }
        const title = String(body.title || body['data[FIELDS_AFTER][TITLE]'] || 'Задача ПТО из Битрикс24').slice(0, 180);
        const b24Id = String(body.taskId || body['data[FIELDS_AFTER][ID]'] || ('B24-' + Math.floor(100 + Math.random() * 900)));
        const codeMatch = title.match(/(\d+\/\d+\/\d+(?:[_-]\d+)?)/);
        const task = {
          id: 'b24-' + crypto.randomUUID().slice(0, 8),
          bitrixId: b24Id,
          title,
          objectCode: body.objectCode || (codeMatch ? codeMatch[1] : '18/9/1'),
          folderPath: String(body.folderPath || 'Z:\\ПРОЕКТЫ - 2025 ГОД\\...\\v4 после СМР').slice(0, 260),
          approvalDate: String(body.approvalDate || new Date().toISOString().slice(0, 10)),
          status: String(body.status || 'new'),
          receivedAt: new Date().toISOString(),
        };
        const storeTasks = await readTasks();
        storeTasks.tasks.unshift(task);
        storeTasks.tasks = storeTasks.tasks.slice(0, 30);
        storeTasks.updatedAt = task.receivedAt;
        await fsp.writeFile(b24File, JSON.stringify(storeTasks, null, 2), 'utf8');
        return sendJson(res, 201, { ok: true, task, total: storeTasks.tasks.length });
      }
    }

    if (method === 'GET' && pathname === '/api/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
      });
      res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, maps: store.maps.map(mapSummary) })}\n\n`);
      sseClients.add(res);
      req.on('close', () => sseClients.delete(res));
      return;
    }

    if (method === 'GET' && pathname === '/api/maps') {
      return sendJson(res, 200, { maps: store.maps.map(mapSummary) });
    }

    if (method === 'PUT' && pathname === '/api/maps/reorder') {
      let body = {};
      try {
        body = await readJsonBody(req, 32 * 1024);
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON body' });
      }
      const order = Array.isArray(body?.order) ? body.order.map(String) : [];
      if (!order.length) return sendJson(res, 400, { error: 'Missing order array' });
      const byId = new Map(store.maps.map((m) => [m.id, m]));
      const nextMaps = [];
      for (const id of order) {
        const found = byId.get(id);
        if (found) {
          nextMaps.push(found);
          byId.delete(id);
        }
      }
      for (const rem of byId.values()) nextMaps.push(rem);
      store.maps = nextMaps;
      await saveStoreAtomic();
      broadcastSync({ type: 'maps' }, clientId);
      return sendJson(res, 200, { ok: true, maps: store.maps.map(mapSummary) });
    }

    if (method === 'POST' && pathname === '/api/maps') {
      if (store.maps.length >= MAX_MAPS) {
        return sendJson(res, 400, { error: `Достигнут лимит карт (${MAX_MAPS}). Удалите лишние копии.` });
      }
      let body = {};
      try {
        body = await readJsonBody(req, MAX_STATE_BYTES);
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON body' });
      }
      const sourceMap = body.fromMapId ? store.maps.find((m) => m.id === body.fromMapId) : null;
      let nextState = null;
      if (body.state) {
        const err = validateState(body.state);
        if (err) return sendJson(res, 400, { error: err });
        nextState = structuredClone(body.state);
      } else if (sourceMap?.state) {
        nextState = structuredClone(sourceMap.state);
      }
      const now = new Date().toISOString();
      const requestedId = typeof body.id === 'string' && SAFE_ID.test(body.id) ? body.id : null;
      const id = requestedId && !store.maps.some((m) => m.id === requestedId)
        ? requestedId
        : 'map-' + crypto.randomUUID().replace(/-/g, '').slice(0, 10);
      const defaultName = sourceMap ? `${sourceMap.name} (копия)` : `Карта ${store.maps.length + 1}`;
      const created = {
        id,
        name: sanitizeMapName(body.name, defaultName),
        rev: 1,
        createdAt: now,
        updatedAt: now,
        state: nextState,
      };
      store.maps.push(created);
      await saveStoreAtomic();
      broadcastSync({ type: 'maps', mapId: id, clientId });
      return sendJson(res, 201, {
        ok: true,
        map: { ...mapSummary(created), state: created.state },
        maps: store.maps.map(mapSummary),
      });
    }

    const mapMatch = pathname.match(/^\/api\/maps\/([a-zA-Z0-9_-]{2,64})$/);
    if (mapMatch) {
      const mapId = mapMatch[1];
      if (!SAFE_ID.test(mapId)) return sendJson(res, 400, { error: 'Invalid map id' });
      const idx = store.maps.findIndex((m) => m.id === mapId);
      if (idx === -1) return sendJson(res, 404, { error: 'Карта не найдена' });

      if (method === 'PATCH') {
        let body;
        try {
          body = await readJsonBody(req, 32 * 1024);
        } catch {
          return sendJson(res, 400, { error: 'Invalid JSON body' });
        }
        store.maps[idx].name = sanitizeMapName(body?.name, store.maps[idx].name);
        store.maps[idx].updatedAt = new Date().toISOString();
        await saveStoreAtomic();
        broadcastSync({ type: 'maps', mapId, clientId });
        return sendJson(res, 200, {
          ok: true,
          map: mapSummary(store.maps[idx]),
          maps: store.maps.map(mapSummary),
        });
      }

      if (method === 'DELETE') {
        if (store.maps.length <= 1) {
          return sendJson(res, 400, { error: 'Нельзя удалить единственную карту.' });
        }
        store.maps.splice(idx, 1);
        await saveStoreAtomic();
        broadcastSync({ type: 'maps', mapId, deleted: true, clientId });
        return sendJson(res, 200, {
          ok: true,
          maps: store.maps.map(mapSummary),
        });
      }
    }

    if (method === 'GET' && pathname === '/api/state') {
      const reqMapId = url.searchParams.get('map') || 'main';
      const target = getMapById(reqMapId);
      if (!target) return sendJson(res, 404, { error: 'Карта не найдена' });
      const since = Number(url.searchParams.get('since') || '-1');
      if (Number.isFinite(since) && since >= 0 && since === target.rev && target.state !== null) {
        res.writeHead(204, { 'Cache-Control': 'no-store' });
        return res.end();
      }
      return sendJson(res, 200, {
        id: target.id,
        name: target.name,
        rev: target.rev,
        updatedAt: target.updatedAt,
        state: target.state,
        maps: store.maps.map(mapSummary),
      });
    }

    if (method === 'PUT' && pathname === '/api/state') {
      const reqMapId = url.searchParams.get('map') || 'main';
      const target = getMapById(reqMapId);
      if (!target) return sendJson(res, 404, { error: 'Карта не найдена' });
      let body;
      try {
        body = await readJsonBody(req, MAX_STATE_BYTES);
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON body' });
      }
      const nextState = body?.state ?? body;
      const err = validateState(nextState);
      if (err) return sendJson(res, 400, { error: err });
      target.state = nextState;
      target.rev = (Number(target.rev) || 0) + 1;
      target.updatedAt = new Date().toISOString();
      await saveStoreAtomic();
      broadcastSync({ type: 'state', mapId: target.id, rev: target.rev, updatedAt: target.updatedAt, clientId });
      return sendJson(res, 200, {
        ok: true,
        id: target.id,
        rev: target.rev,
        updatedAt: target.updatedAt,
      });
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
        // Keep physical file if another copied map still references it
        if (!isFileReferencedInAnyMap(id)) {
          await Promise.allSettled([fsp.unlink(filePath), fsp.unlink(metaPath)]);
        }
        return sendJson(res, 200, { ok: true });
      }
    }

    // Standalone static serving for On-Premise mode (works without Nginx!)
    if ((method === 'GET' || method === 'HEAD') && (pathname === '/' || pathname === '/index.html')) {
      const htmlBuf = await fsp.readFile(path.join(__dirname, 'index.html'));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': htmlBuf.length, 'Cache-Control': 'no-cache' });
      return res.end(method === 'HEAD' ? undefined : htmlBuf);
    }
    if ((method === 'GET' || method === 'HEAD') && pathname === '/robots.txt') {
      const txt = 'User-agent: *\nDisallow: /\n';
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Length': Buffer.byteLength(txt) });
      return res.end(method === 'HEAD' ? undefined : txt);
    }

    return sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    const status = err?.status === 413 ? 413 : 500;
    return sendJson(res, status, { error: status === 413 ? 'Файл слишком большой (максимум 20 МБ).' : 'Внутренняя ошибка сервера' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`prana-org API listening on http://${HOST}:${PORT} (data: ${DATA_DIR}, maps: ${store.maps.length})`);
});
