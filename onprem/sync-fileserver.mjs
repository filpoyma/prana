#!/usr/bin/env node
/**
 * On-Premise Fileserver Indexer for ООО «ПРАНА» (Z:\ / \\fileserver)
 * Zero dependencies — runs strictly inside the corporate LAN (no cloud upload).
 *
 * Usage:
 *   CERT_ROOT="Z:\\Сертификаты" DATA_DIR="./data" node onprem/sync-fileserver.mjs
 *   (or on Linux with mounted SMB share: CERT_ROOT="/mnt/fileserver/Сертификаты")
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const ENGINE_PY = path.join(ROOT_DIR, 'pilot_engine.py');

const CERT_ROOT = process.env.CERT_ROOT || '/mnt/fileserver/Сертификаты';
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT_DIR, 'data'));
const ARCHIVE_INDEX_FILE = path.join(DATA_DIR, 'archive-index.json');
const ALLOWED_EXT = new Set(['.pdf', '.jpg', '.jpeg', '.png']);

async function walk(dir, base = dir, acc = []) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      await walk(full, base, acc);
    } else if (e.isFile() && ALLOWED_EXT.has(path.extname(e.name).toLowerCase())) {
      acc.push({ full, rel: path.relative(base, full).replace(/\\/g, '/') });
    }
  }
  return acc;
}

async function main() {
  console.log(`[onprem] Scanning local share: ${CERT_ROOT}`);
  const files = await walk(CERT_ROOT);
  const items = [];
  let idx = 0;

  for (const f of files) {
    try {
      const { stdout } = await execFileAsync('python3', [ENGINE_PY, 'parse-filename', f.rel]);
      const parsed = JSON.parse(stdout);
      if (parsed.ok && parsed.item) {
        idx++;
        const st = await fs.stat(f.full);
        items.push({
          ...parsed.item,
          id: `lan-${String(idx).padStart(4, '0')}`,
          size: st.size,
          localPath: f.full,
          source: 'fileserver_lan',
          indexedAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      console.warn(`[onprem] Skipped ${f.rel}: ${err.message}`);
    }
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${ARCHIVE_INDEX_FILE}.${process.pid}.tmp`;
  await fs.writeFile(
    tmp,
    JSON.stringify({ version: 1, total: items.length, source: CERT_ROOT, updatedAt: new Date().toISOString(), items }, null, 2),
    'utf8'
  );
  await fs.rename(tmp, ARCHIVE_INDEX_FILE);
  console.log(`[onprem] Indexed ${items.length} local files -> ${ARCHIVE_INDEX_FILE}`);
}

main().catch((err) => {
  console.error('[onprem] Error:', err.message);
  process.exit(1);
});
