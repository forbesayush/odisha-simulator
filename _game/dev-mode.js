/**
 * Secret Developer / Self-Test Mode for Odisha · Roads of Home & The Voice at Nuanai.
 *
 * Unlock any time via:
 *   1. Type secret code: ODISHA777  (or KALINGA) anywhere outside text inputs
 *   2. Tap the top-left "ODISHA" wordmark 5 times quickly (touch/mobile friendly)
 *   3. Open with URL param: ?test=odisha  (or ?debug=1)
 *
 * Zero impact on core gameplay, simulation rules, or CI when locked.
 */
const SAVE_KEY = 'odisha-roads-of-home-v1';
const JUNGLE_KEY = 'odisha-jungle-1';
const HOLLOW_KEY = 'odisha-hollow-1';
const SESSION_KEY = 'odisha-dev-unlocked';
const CODES = ['odisha777', 'kalinga'];
const STORIES = ['first', 'cloth', 'sun', 'shore', 'lagoon', 'shelter'];
const LANDMARKS = ['dhauli', 'raghurajpur', 'wetlands', 'konark', 'golden', 'mukteswar', 'rajarani', 'lingaraj'];
const CHECKPOINTS = [
 [0, '0 m · Nuanai Hamlet'],
 [1, '160 m · Fallen Tree & Lantern'],
 [2, '480 m · First Bell'],
 [3, '840 m · Tidal Bridge'],
 [4, '1,200 m · Unplugged Radio & Lodge'],
 [5, '1,580 m · Sluice Wheel'],
 [6, '2,040 m · Second Bell & Final Chase'],
];

const STYLE = `
#devTestChip{position:fixed;left:12px;top:64px;z-index:9999;background:#191512e8;color:#ffd27d;border:1px solid #d79c4c88;border-radius:999px;padding:6px 12px;font:700 11px/1 system-ui,sans-serif;letter-spacing:.08em;cursor:pointer;box-shadow:0 6px 20px #0009}
#devTestChip:hover{background:#2c231a}
#devTestPanel{max-width:680px;width:92vw;max-height:86vh;padding:20px 22px;border:1px solid #d79c4c88;border-radius:14px;background:#121616fa;color:#f3ead9;box-shadow:0 24px 64px #000d;font-family:system-ui,-apple-system,sans-serif}
#devTestPanel::backdrop{background:#040606bd;backdrop-filter:blur(4px)}
#devTestPanel header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
#devTestPanel h2{margin:0;font-size:1.18rem;color:#ffd585;letter-spacing:.02em}
#devTestPanel h3{margin:14px 0 7px;font-size:.82rem;text-transform:uppercase;letter-spacing:.09em;color:#8cccb5}
#devTestPanel .dt-close{background:#232e2c;color:#f3ead9;border:1px solid #ffffff26;border-radius:8px;padding:6px 12px;cursor:pointer}
#devTestPanel .dt-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:7px;margin-bottom:8px}
#devTestPanel .dt-stat{background:#0c1110;border:1px solid #ffffff16;border-radius:8px;padding:7px 10px;font-size:.74rem;color:#bfb39d}
#devTestPanel .dt-stat b{display:block;color:#ffe7b8;font-size:.86rem;margin-top:2px;word-break:break-word}
#devTestPanel .dt-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:7px}
#devTestPanel button.dt-btn,#devTestPanel a.dt-btn{display:flex;align-items:center;justify-content:center;text-align:center;text-decoration:none;background:#1d2826;color:#f3ead9;border:1px solid #d79c4c44;border-radius:8px;padding:8px 10px;font-size:.8rem;font-weight:600;cursor:pointer}
#devTestPanel button.dt-btn:hover,#devTestPanel a.dt-btn:hover{background:#293936;border-color:#d79c4caa}
#devTestPanel .dt-gold{background:#d79c4c!important;color:#111615!important;border-color:#ffd27d!important}
#devTestPanel .dt-warn{border-color:#c95c4888!important;color:#ffb3a2!important}
#devTestPanel .dt-note{font-size:.75rem;color:#bfb39d;margin:10px 0 0;line-height:1.4}
#devToast{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:10000;background:#151c1bf5;color:#ffd585;border:1px solid #d79c4c;border-radius:999px;padding:8px 18px;font:700 12px/1 system-ui,sans-serif;letter-spacing:.05em;box-shadow:0 8px 28px #000a;pointer-events:none}
`;

function safeRead(key) {
 try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; }
 catch { return {}; }
}

function safeWrite(key, obj) {
 localStorage.setItem(key, JSON.stringify(obj));
}

function toast(text) {
 const el = document.createElement('div');
 el.id = 'devToast';
 el.textContent = text;
 document.body.append(el);
 setTimeout(() => el.remove(), 2200);
}

function mountDevMode() {
 if (typeof document === 'undefined' || document.getElementById('devTestPanel')) return;

 const style = document.createElement('style');
 style.textContent = STYLE;
 document.head.append(style);

 const chip = document.createElement('button');
 chip.id = 'devTestChip';
 chip.type = 'button';
 chip.hidden = true;
 chip.textContent = 'DEV · TEST';
 chip.title = 'Open Secret Test Mode';
 document.body.append(chip);

 const panel = document.createElement('dialog');
 panel.id = 'devTestPanel';
 panel.setAttribute('aria-labelledby', 'devTestTitle');
 panel.innerHTML = `
  <header>
   <h2 id="devTestTitle">Secret Test Mode · Odisha Sandbox</h2>
   <button type="button" class="dt-close" id="dtClose">Close</button>
  </header>
  <div class="dt-stats" id="dtStats"></div>
  <h3>Quick Warp (Direct Mode Launch)</h3>
  <div class="dt-grid">
   <a class="dt-btn" href="./">Roads of Home</a>
   <a class="dt-btn" href="./?horror=jungle">The Voice at Nuanai</a>
   <a class="dt-btn" href="./?horror=jungle&lodge=1">Nuanai Rest House</a>
   <a class="dt-btn" href="./?horror=run">Puzzle Variation</a>
  </div>
  <h3>Nuanai Horror Checkpoints (Jump &amp; Reload)</h3>
  <div class="dt-grid" id="dtCheckpoints"></div>
  <h3>Sandbox / Instant Save Actions</h3>
  <div class="dt-grid">
   <button type="button" class="dt-btn dt-gold" id="dtUnlockAll">Unlock All + ₹9,999</button>
   <button type="button" class="dt-btn" id="dtRefill">Refill Food / Water / Stamina</button>
   <button type="button" class="dt-btn" id="dtNight">Jump to Night (22:30)</button>
   <button type="button" class="dt-btn" id="dtDawn">Jump to Dawn (06:30)</button>
   <button type="button" class="dt-btn" id="dtRepair">Repair All Vehicles</button>
   <button type="button" class="dt-btn" id="dtAssets">Open Free 3D Assets</button>
   <button type="button" class="dt-btn" id="dtExport">Export Save JSON</button>
   <button type="button" class="dt-btn dt-warn" id="dtReset">Reset Local Save</button>
   <button type="button" class="dt-btn" id="dtLock">Lock Test Mode</button>
  </div>
  <p class="dt-note">Unlocked via secret code <b>ODISHA777</b> / <b>KALINGA</b>, 5 taps on <b>◉ ODISHA</b>, or <code>?test=odisha</code>. Save changes apply strictly to this browser's <code>localStorage</code>.</p>
 `;
 document.body.append(panel);

 const stats = panel.querySelector('#dtStats');
 const cpWrap = panel.querySelector('#dtCheckpoints');
 const activeSlot = new URLSearchParams(location.search).get('horror') === 'run' ? HOLLOW_KEY : JUNGLE_KEY;

 for (const [step, label] of CHECKPOINTS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'dt-btn';
  b.textContent = label;
  b.onclick = () => {
   try {
    localStorage.setItem(activeSlot, String(step));
    if (step >= 4) localStorage.setItem(activeSlot + '-voice', '0');
    const url = new URL(location.href);
    if (!url.searchParams.get('horror')) url.searchParams.set('horror', 'jungle');
    url.searchParams.delete('lodge');
    location.href = url.toString();
   } catch {
    toast('Browser storage unavailable');
   }
  };
  cpWrap.append(b);
 }

 let fps = 0;
 let frames = 0;
 let last = performance.now();
 let rafId = 0;
 function tick(now) {
  frames++;
  if (now - last >= 500) {
   fps = Math.round((frames * 1000) / (now - last));
   frames = 0;
   last = now;
   if (panel.open) renderStats();
  }
  if (panel.open) rafId = requestAnimationFrame(tick);
 }

 function gpuInfo() {
  try {
   const gl = document.querySelector('canvas')?.getContext('webgl2') || document.querySelector('canvas')?.getContext('webgl');
   if (!gl) return 'WebGL unavailable';
   const ext = gl.getExtension('WEBGL_debug_renderer_info');
   return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  } catch { return 'Unknown'; }
 }

 function renderStats() {
  const raw = (() => { try { return localStorage.getItem(SAVE_KEY) || ''; } catch { return ''; } })();
  const cp = (() => { try { return localStorage.getItem(activeSlot) || '0'; } catch { return '0'; } })();
  const params = new URLSearchParams(location.search);
  const mode = params.get('lodge') ? 'Nuanai Lodge' : params.get('horror') || 'Roads of Home';
  stats.innerHTML = [
   ['FPS', fps ? `${fps} fps` : 'measuring…'],
   ['Mode', mode],
   ['Viewport', `${innerWidth}×${innerHeight} @${devicePixelRatio.toFixed(1)}x`],
   ['Save Size', `${(raw.length / 1024).toFixed(1)} KB`],
   ['Horror Checkpoint', `${activeSlot} = ${cp}`],
   ['Renderer', String(gpuInfo())],
  ].map(([k, v]) => `<div class="dt-stat">${k}<b>${v}</b></div>`).join('');
 }

 function unlock(showPanel = false) {
  try { sessionStorage.setItem(SESSION_KEY, '1'); } catch {}
  chip.hidden = false;
  if (showPanel) openPanel();
  else toast('Test Mode unlocked · tap DEV · TEST');
 }

 function openPanel() {
  if (!panel.open) panel.showModal();
  renderStats();
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(tick);
 }

 chip.onclick = openPanel;
 panel.querySelector('#dtClose').onclick = () => panel.close();
 panel.addEventListener('close', () => cancelAnimationFrame(rafId));

 panel.querySelector('#dtUnlockAll').onclick = () => {
  const data = safeRead(SAVE_KEY);
  data.account = { cash: 9999, parcel: false, damage: { car: 0, bike: 0, scooter: 0 } };
  data.complete = [...STORIES];
  data.discovered = [...LANDMARKS];
  data.stamps = [0, 1, 2, 3, 4, 5, 6, 7];
  data.finaleComplete = true;
  data.journey = { done: ['wick', 'echo', 'thread'], id: null, stage: 0, hindi: data.journey?.hindi === true };
  data.trail = { index: -1, finished: true, flowers: true };
  data.nightRecord = { ...(data.nightRecord || {}), awards: ['dawn'] };
  data.survival = { food: 100, water: 100, stamina: 100, meals: 9, bottles: 9 };
  safeWrite(SAVE_KEY, data);
  location.reload();
 };

 panel.querySelector('#dtRefill').onclick = () => {
  const data = safeRead(SAVE_KEY);
  data.survival = { food: 100, water: 100, stamina: 100, meals: 9, bottles: 9 };
  safeWrite(SAVE_KEY, data);
  location.reload();
 };

 panel.querySelector('#dtRepair').onclick = () => {
  const data = safeRead(SAVE_KEY);
  data.account = { ...(data.account || { cash: 250, parcel: false }), damage: { car: 0, bike: 0, scooter: 0 } };
  safeWrite(SAVE_KEY, data);
  location.reload();
 };

 panel.querySelector('#dtNight').onclick = () => {
  const data = safeRead(SAVE_KEY);
  data.hour = 22.5;
  safeWrite(SAVE_KEY, data);
  location.reload();
 };

 panel.querySelector('#dtDawn').onclick = () => {
  const data = safeRead(SAVE_KEY);
  data.hour = 6.5;
  safeWrite(SAVE_KEY, data);
  location.reload();
 };

 panel.querySelector('#dtAssets').onclick = () => {
  panel.close();
  document.getElementById('assetVaultBtn')?.click();
 };

 panel.querySelector('#dtExport').onclick = () => {
  const dump = {
   save: safeRead(SAVE_KEY),
   jungleCheckpoint: (() => { try { return localStorage.getItem(JUNGLE_KEY); } catch { return null; } })(),
   hollowCheckpoint: (() => { try { return localStorage.getItem(HOLLOW_KEY); } catch { return null; } })(),
  };
  const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'odisha-save-backup.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
 };

 panel.querySelector('#dtReset').onclick = () => {
  if (!confirm('Reset all local Odisha Simulator saves and checkpoints in this browser?')) return;
  try {
   localStorage.removeItem(SAVE_KEY);
   localStorage.removeItem(JUNGLE_KEY);
   localStorage.removeItem(HOLLOW_KEY);
   localStorage.removeItem(JUNGLE_KEY + '-voice');
   localStorage.removeItem(HOLLOW_KEY + '-voice');
  } catch {}
  location.reload();
 };

 panel.querySelector('#dtLock').onclick = () => {
  try { sessionStorage.removeItem(SESSION_KEY); } catch {}
  chip.hidden = true;
  panel.close();
  toast('Test Mode locked');
 };

 // 1. Secret typed sequence listener (outside inputs/selects/textareas).
 let typed = '';
 document.addEventListener('keydown', e => {
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!e.key || e.key.length !== 1) return;
  typed = (typed + e.key.toLowerCase()).slice(-16);
  if (CODES.some(code => typed.endsWith(code))) {
   typed = '';
   unlock(true);
  }
 });

 // 2. Mobile/touch unlock: 5 quick taps on the ODISHA wordmark.
 const wordmark = document.querySelector('.wordmark');
 if (wordmark) {
  let taps = 0;
  let tapTimer = 0;
  wordmark.addEventListener('click', () => {
   taps++;
   clearTimeout(tapTimer);
   tapTimer = setTimeout(() => { taps = 0; }, 2500);
   if (taps >= 5) {
    taps = 0;
    unlock(true);
   }
  });
 }

 // 3. URL param or active session auto-unlock.
 const params = new URLSearchParams(location.search);
 const byUrl = params.get('test') === 'odisha' || params.get('debug') === '1';
 const bySession = (() => { try { return sessionStorage.getItem(SESSION_KEY) === '1'; } catch { return false; } })();
 if (byUrl) unlock(true);
 else if (bySession) chip.hidden = false;
}

if (document.readyState === 'loading') {
 document.addEventListener('DOMContentLoaded', mountDevMode, { once: true });
} else {
 mountDevMode();
}
