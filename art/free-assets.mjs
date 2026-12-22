#!/usr/bin/env node
/**
 * Unified CC0 / Public-Domain Free Asset Hub for Odisha · Roads of Home.
 *
 * Connects build-time fetching (zero runtime third-party requests) across:
 *   - ambientCG      (CC0 PBR materials)
 *   - Poly Haven     (CC0 HDRIs, PBR textures, and 3D models)
 *   - CC0 Model Hub  (KayKit, Kenney, Quaternius, Poly Haven 3D, The Base Mesh)
 *   - Wikimedia      (Public-domain / CC0 field recordings)
 *   - Khronos glTF   (Reference glTF 2.0 sample assets)
 *
 * Usage:
 *   node art/free-assets.mjs providers
 *   node art/free-assets.mjs packs [filter]
 *   node art/free-assets.mjs search <provider> <query>
 *   node art/free-assets.mjs list
 *   node art/free-assets.mjs fetch [--install] [id...]
 *   node art/free-assets.mjs verify [--install]
 */

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ART_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(ART_DIR, '..');
const LOCK_PATH = join(ART_DIR, 'free-assets.lock.json');
const CACHE_DIR = join(ART_DIR, 'cache', 'free');
const INSTALL_DIR = join(REPO_ROOT, '_game', 'assets', 'free');
const USER_AGENT = 'Odisha-Roads-of-Home/1.0 (https://github.com/forbesayush/odisha-simulator)';
const MODEL_MIRROR_REF = '77343cac874f06b73d16ad0063339df7c9ca254c';

const ALLOWED_HOSTS = new Set([
  'ambientcg.com',
  'api.polyhaven.com',
  'dl.polyhaven.org',
  'api.github.com',
  'raw.githubusercontent.com',
  'commons.wikimedia.org',
  'upload.wikimedia.org',
]);

const PROVIDERS = [
  {
    id: 'ambientcg',
    name: 'ambientCG',
    license: 'CC0 1.0',
    types: 'PBR materials (JPG/PNG ZIP)',
    endpoint: 'https://ambientcg.com/api/v2/full_json',
    notes: 'No API key required; great for terracotta roof tiles, weathered plaster, corrugated steel, moss/earth.',
  },
  {
    id: 'polyhaven-hdri',
    name: 'Poly Haven HDRIs',
    license: 'CC0 1.0',
    types: 'Equirectangular HDR/EXR skies & lighting',
    endpoint: 'https://api.polyhaven.com/assets?t=hdris',
    notes: '1,000+ outdoor dawn, monsoon overcast, dusk, and night lighting probes.',
  },
  {
    id: 'polyhaven-tex',
    name: 'Poly Haven Textures',
    license: 'CC0 1.0',
    types: 'PBR surface textures',
    endpoint: 'https://api.polyhaven.com/assets?t=textures',
    notes: 'Already supplies asphalt, sand, grass/rock, and woven fabric via art/fetch-textures.sh.',
  },
  {
    id: 'polyhaven-model',
    name: 'Poly Haven 3D Models',
    license: 'CC0 1.0',
    types: 'Photogrammetry & studio GLTF/GLB props',
    endpoint: 'https://api.polyhaven.com/assets?t=models',
    notes: 'Lanterns, brassware, doors, tools, and foliage (bundled locally by art/night_sources.py).',
  },
  {
    id: 'models',
    name: 'CC0 Model Mirror (KayKit / Kenney / Quaternius / Poly Haven / The Base Mesh)',
    license: 'CC0 1.0',
    types: '152 GLB asset packs',
    endpoint: `https://api.github.com/repos/Papyszoo/CC0-Public-Domain-Models/contents/packs?ref=${MODEL_MIRROR_REF}`,
    notes: 'Pinned commit mirror for reproducible builds; covers furniture, markets, streets, ruins, animals, and modular kits.',
  },
  {
    id: 'wikimedia',
    name: 'Wikimedia Commons / PDSounds',
    license: 'Public Domain / CC0',
    types: 'OGG/WAV field recordings & ambience',
    endpoint: 'https://commons.wikimedia.org/w/api.php',
    notes: 'Already supplies rain, surf, thunder, and crowd via art/field_audio.py.',
  },
  {
    id: 'khronos',
    name: 'Khronos glTF-Sample-Assets',
    license: 'CC0 / CC-BY / Apache-2.0 (verify per model)',
    types: 'Reference glTF 2.0 / GLB models',
    endpoint: 'https://api.github.com/repos/KhronosGroup/glTF-Sample-Assets/contents/Models',
    notes: 'Useful for shader/lighting checks and PBR material calibration.',
  },
];

function assertAllowedUrl(rawUrl) {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:') {
    throw new Error(`Refusing non-HTTPS URL: ${rawUrl}`);
  }
  if (!ALLOWED_HOSTS.has(parsed.hostname)) {
    throw new Error(`Host not in allowlist: ${parsed.hostname}`);
  }
  return parsed.toString();
}

async function fetchWithGuard(url, { maxBytes = 32 * 1024 * 1024, timeoutMs = 30000 } = {}) {
  const safeUrl = assertAllowedUrl(url);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(safeUrl, {
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT },
    });
    assertAllowedUrl(res.url);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for ${safeUrl}`);
    }
    const len = Number(res.headers.get('content-length') || '0');
    if (len > maxBytes) {
      throw new Error(`Asset too large (${len} > ${maxBytes} bytes): ${safeUrl}`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > maxBytes) {
      throw new Error(`Asset exceeded byte cap (${buf.length} > ${maxBytes}): ${safeUrl}`);
    }
    return buf;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJson(url) {
  const buf = await fetchWithGuard(url, { maxBytes: 8 * 1024 * 1024, timeoutMs: 20000 });
  return JSON.parse(buf.toString('utf8'));
}

function digest(buf, algo = 'sha256') {
  return createHash(algo).update(buf).digest('hex');
}

function loadLock() {
  if (!existsSync(LOCK_PATH)) {
    throw new Error(`Missing lockfile: ${LOCK_PATH}`);
  }
  return JSON.parse(readFileSync(LOCK_PATH, 'utf8'));
}

function destPathFor(entry, baseDir) {
  const cleanFile = entry.file.replace(/^[\\/]+/, '');
  if (cleanFile.includes('..')) {
    throw new Error(`Unsafe file path in lockfile: ${entry.file}`);
  }
  return join(baseDir, entry.category || 'misc', cleanFile);
}

function checkHash(buf, entry) {
  if (entry.sha256) {
    const got = digest(buf, 'sha256');
    return { ok: got === entry.sha256, algo: 'sha256', expected: entry.sha256, got };
  }
  if (entry.md5) {
    const got = digest(buf, 'md5');
    return { ok: got === entry.md5, algo: 'md5', expected: entry.md5, got };
  }
  throw new Error(`Lock entry "${entry.id}" has neither sha256 nor md5 pin.`);
}

async function cmdProviders() {
  console.log('Connected Free CC0 / Public-Domain Asset Providers:\n');
  for (const p of PROVIDERS) {
    console.log(`  ${p.id.padEnd(16)} ${p.name} [${p.license}]`);
    console.log(`                   Types: ${p.types}`);
    console.log(`                   Notes: ${p.notes}\n`);
  }
}

async function cmdPacks(filter = '') {
  const url = `https://api.github.com/repos/Papyszoo/CC0-Public-Domain-Models/contents/packs?ref=${MODEL_MIRROR_REF}`;
  const items = await fetchJson(url);
  const needle = filter.toLowerCase();
  const matched = items
    .map((item) => item.name)
    .filter((name) => !needle || name.toLowerCase().includes(needle));
  console.log(`Showing ${matched.length} of ${items.length} CC0 model packs${filter ? ` matching "${filter}"` : ''}:\n`);
  for (const name of matched) {
    console.log(`  ${name}`);
  }
}

async function cmdSearch(provider, query) {
  if (!provider || !query) {
    throw new Error('Usage: node art/free-assets.mjs search <provider> <query>');
  }
  const q = query.trim();
  const lower = q.toLowerCase();

  if (provider === 'ambientcg') {
    const url = `https://ambientcg.com/api/v2/full_json?type=Material&q=${encodeURIComponent(q)}&include=downloadData&limit=12`;
    const data = await fetchJson(url);
    const list = data.foundAssets || [];
    console.log(`ambientCG materials matching "${q}" (${list.length}):\n`);
    for (const asset of list) {
      const zip = asset.downloadFolders?.default?.downloadFiletypeCategories?.zip?.downloads?.find(
        (d) => d.attribute === '1K-JPG',
      );
      console.log(`  ${asset.assetId.padEnd(24)} ${zip ? `${(zip.size / 1e6).toFixed(1)} MB  ${zip.downloadLink}` : '(no 1K-JPG)'}`);
    }
    return;
  }

  if (provider === 'polyhaven-hdri' || provider === 'polyhaven-tex' || provider === 'polyhaven-model') {
    const typeMap = { 'polyhaven-hdri': 'hdris', 'polyhaven-tex': 'textures', 'polyhaven-model': 'models' };
    const data = await fetchJson(`https://api.polyhaven.com/assets?t=${typeMap[provider]}`);
    const hits = Object.entries(data)
      .filter(([id, meta]) => {
        const hay = `${id} ${meta.name || ''} ${(meta.categories || []).join(' ')} ${(meta.tags || []).join(' ')}`.toLowerCase();
        return hay.includes(lower);
      })
      .slice(0, 15);
    console.log(`Poly Haven ${typeMap[provider]} matching "${q}" (${hits.length} shown):\n`);
    for (const [id, meta] of hits) {
      console.log(`  ${id.padEnd(28)} ${(meta.categories || []).slice(0, 3).join(', ')}`);
    }
    return;
  }

  if (provider === 'models') {
    const packs = await fetchJson(`https://api.github.com/repos/Papyszoo/CC0-Public-Domain-Models/contents/packs?ref=${MODEL_MIRROR_REF}`);
    const matchingPacks = packs.filter((p) => p.name.toLowerCase().includes(lower));
    console.log(`CC0 model packs matching "${q}" (${matchingPacks.length}):\n`);
    for (const pack of matchingPacks.slice(0, 20)) {
      console.log(`  ${pack.name}`);
    }
    return;
  }

  if (provider === 'wikimedia') {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(`${q} filetype:audio`)}&srnamespace=6&format=json&srlimit=10`;
    const data = await fetchJson(url);
    const hits = data.query?.search || [];
    console.log(`Wikimedia Commons audio matching "${q}" (${hits.length}):\n`);
    for (const hit of hits) {
      console.log(`  ${hit.title}`);
    }
    return;
  }

  if (provider === 'khronos') {
    const items = await fetchJson('https://api.github.com/repos/KhronosGroup/glTF-Sample-Assets/contents/Models');
    const hits = items.filter((item) => item.name.toLowerCase().includes(lower)).slice(0, 20);
    console.log(`Khronos glTF-Sample-Assets matching "${q}" (${hits.length}):\n`);
    for (const item of hits) {
      console.log(`  ${item.name}`);
    }
    return;
  }

  throw new Error(`Unknown provider "${provider}". Run "node art/free-assets.mjs providers".`);
}

function cmdList() {
  const lock = loadLock();
  console.log(`Pinned Free CC0 Assets (schema v${lock.version}, ${lock.assets.length} entries):\n`);
  for (const a of lock.assets) {
    const mb = (a.bytes / 1e6).toFixed(2);
    console.log(`  ${a.id.padEnd(28)} ${a.provider.padEnd(16)} ${a.category.padEnd(10)} ${mb.padStart(5)} MB  ${a.role}`);
  }
}

async function cmdFetch(ids, { install = false } = {}) {
  const lock = loadLock();
  const baseDir = install ? INSTALL_DIR : CACHE_DIR;
  mkdirSync(baseDir, { recursive: true });

  const wanted = ids.length ? lock.assets.filter((a) => ids.includes(a.id)) : lock.assets;
  if (ids.length && wanted.length === 0) {
    throw new Error(`No matching asset IDs in lockfile: ${ids.join(', ')}`);
  }

  const credits = [];
  for (const entry of wanted) {
    const target = destPathFor(entry, baseDir);
    mkdirSync(dirname(target), { recursive: true });

    let status = 'downloaded';
    if (existsSync(target)) {
      const existing = readFileSync(target);
      const res = checkHash(existing, entry);
      if (res.ok) {
        status = 'cached';
      }
    }

    if (status === 'downloaded') {
      const buf = await fetchWithGuard(entry.url, { maxBytes: Math.max(entry.bytes + 1024, 32 * 1024 * 1024) });
      const res = checkHash(buf, entry);
      if (!res.ok) {
        throw new Error(`Integrity check failed for ${entry.id} (${res.algo}): expected ${res.expected}, got ${res.got}`);
      }
      writeFileSync(target, buf);
    }

    console.log(`  [${status.padEnd(10)}] ${entry.id} -> ${target}`);
    credits.push({
      id: entry.id,
      provider: entry.provider,
      license: entry.license,
      source: entry.source || entry.url,
      file: `${entry.category || 'misc'}/${entry.file}`,
      sha256: entry.sha256 || undefined,
      md5: entry.md5 || undefined,
      role: entry.role,
    });
  }

  const creditsPath = join(baseDir, 'credits.json');
  writeFileSync(creditsPath, `${JSON.stringify({ generatedBy: 'art/free-assets.mjs', assets: credits }, null, 2)}\n`);
  console.log(`\nVerified ${wanted.length} asset(s). Credits written to ${creditsPath}`);
}

function cmdVerify({ install = false } = {}) {
  const lock = loadLock();
  const baseDir = install ? INSTALL_DIR : CACHE_DIR;
  let present = 0;
  let missing = 0;

  for (const entry of lock.assets) {
    const target = destPathFor(entry, baseDir);
    if (!existsSync(target)) {
      missing++;
      console.log(`  [missing] ${entry.id} (${target})`);
      continue;
    }
    const buf = readFileSync(target);
    const res = checkHash(buf, entry);
    if (!res.ok) {
      throw new Error(`Hash mismatch for ${entry.id} (${res.algo}): expected ${res.expected}, got ${res.got}`);
    }
    present++;
    console.log(`  [ok     ] ${entry.id}`);
  }

  console.log(`\nSummary: ${present} verified, ${missing} not yet fetched (dir: ${baseDir})`);
}

async function main() {
  const args = process.argv.slice(2);
  const install = args.includes('--install');
  const positional = args.filter((arg) => arg !== '--install');
  const [cmd = 'providers', ...rest] = positional;

  if (cmd === 'providers') return cmdProviders();
  if (cmd === 'packs') return cmdPacks(rest[0] || '');
  if (cmd === 'search') return cmdSearch(rest[0], rest.slice(1).join(' '));
  if (cmd === 'list') return cmdList();
  if (cmd === 'fetch') return cmdFetch(rest, { install });
  if (cmd === 'verify') return cmdVerify({ install });

  throw new Error(`Unknown command "${cmd}". Expected: providers | packs | search | list | fetch | verify`);
}

main().catch((err) => {
  console.error(`free-assets error: ${err.message}`);
  process.exit(1);
});
