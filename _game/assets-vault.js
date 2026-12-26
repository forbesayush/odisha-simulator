/**
 * Free CC0 3D Asset Vault — searchable in-game browser and one-click GLB downloader.
 * Reads bundled ./assets/free/credits.json (100% same-origin, zero runtime third-party requests).
 */
const STYLE = `
#assetVaultBtn{cursor:pointer}
#assetVault{max-width:780px;width:92vw;max-height:84vh;padding:22px 24px;border:1px solid #d79c4c55;border-radius:14px;background:#111716f7;color:#f3ead9;box-shadow:0 24px 64px #000b;font-family:inherit}
#assetVault::backdrop{background:#050808bb;backdrop-filter:blur(4px)}
#assetVault header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
#assetVault h2{margin:0;font-size:1.35rem;letter-spacing:.02em;color:#ffdca1}
#assetVault .av-close{background:#232e2c;color:#f3ead9;border:1px solid #d79c4c55;border-radius:8px;padding:6px 12px;cursor:pointer}
#assetVault .av-sub{margin:0 0 14px;font-size:.88rem;color:#c9bca5;line-height:1.45}
#assetVault .av-bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
#assetVault input[type=search]{flex:1;min-width:190px;padding:8px 12px;border-radius:8px;border:1px solid #d79c4c44;background:#0a0f0e;color:#f3ead9;font-size:.9rem}
#assetVault select{padding:8px 10px;border-radius:8px;border:1px solid #d79c4c44;background:#0a0f0e;color:#f3ead9;font-size:.88rem}
#assetVault .av-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;max-height:52vh;overflow:auto;padding-right:4px}
#assetVault .av-card{display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:10px;background:#182120;border:1px solid #ffffff16}
#assetVault .av-card strong{font-size:.92rem;color:#ffe6b5;word-break:break-word}
#assetVault .av-card p{margin:0;font-size:.78rem;color:#bfb39d;line-height:1.35;flex:1}
#assetVault .av-meta{display:flex;justify-content:space-between;align-items:center;font-size:.72rem;color:#8cccb5}
#assetVault .av-actions{display:flex;gap:6px;margin-top:4px}
#assetVault .av-dl{flex:1;text-align:center;text-decoration:none;background:#d79c4c;color:#111716;font-weight:700;font-size:.78rem;padding:6px 8px;border-radius:6px}
#assetVault .av-src{text-decoration:none;background:#232e2c;color:#f3ead9;font-size:.78rem;padding:6px 8px;border-radius:6px;border:1px solid #ffffff1a}
#assetVault .av-empty{color:#c9bca5;font-size:.9rem;padding:18px 4px}
`;

function sourceLabel(url = '') {
 if (url.includes('polyhaven.com')) return 'Poly Haven';
 if (url.includes('kenney.nl')) return 'Kenney';
 if (url.includes('kaylousberg.itch.io')) return 'KayKit';
 if (url.includes('quaternius.com')) return 'Quaternius';
 if (url.includes('ambientcg.com')) return 'ambientCG';
 return 'CC0';
}

function mountVault() {
 if (typeof document === 'undefined' || document.getElementById('assetVault')) return;
 const style = document.createElement('style');
 style.textContent = STYLE;
 document.head.append(style);

 const dialog = document.createElement('dialog');
 dialog.id = 'assetVault';
 dialog.setAttribute('aria-labelledby', 'assetVaultTitle');
 dialog.innerHTML = `
  <header>
   <h2 id="assetVaultTitle">Free CC0 3D Assets</h2>
   <button type="button" class="av-close" id="avClose">Close</button>
  </header>
  <p class="av-sub">Every GLB model below is bundled offline under CC0 1.0 (free for personal &amp; commercial games in Blender, Godot, Unity, Unreal, or Three.js). Download any file directly.</p>
  <div class="av-bar">
   <input type="search" id="avSearch" placeholder="Search lanterns, crates, ruins, well, boat…">
   <select id="avPack" aria-label="Filter by source pack">
    <option value="all">All sources</option>
    <option value="Kenney">Kenney</option>
    <option value="KayKit">KayKit</option>
    <option value="Quaternius">Quaternius</option>
    <option value="Poly Haven">Poly Haven</option>
   </select>
   <a class="av-src" href="./assets/free/credits.json" download="odisha-free-assets-credits.json">Credits JSON</a>
  </div>
  <div class="av-grid" id="avGrid"><p class="av-empty">Loading bundled CC0 catalog…</p></div>
 `;
 document.body.append(dialog);

 const grid = dialog.querySelector('#avGrid');
 const search = dialog.querySelector('#avSearch');
 const pack = dialog.querySelector('#avPack');
 const closeBtn = dialog.querySelector('#avClose');
 closeBtn.onclick = () => dialog.close();

 let items = null;

 function render() {
  if (!items) return;
  const q = search.value.trim().toLowerCase();
  const chosen = pack.value;
  const filtered = items.filter(a => {
   const src = sourceLabel(a.source);
   if (chosen !== 'all' && src !== chosen) return false;
   if (!q) return true;
   return `${a.id} ${a.file} ${a.role} ${src}`.toLowerCase().includes(q);
  });
  grid.replaceChildren();
  if (!filtered.length) {
   const empty = document.createElement('p');
   empty.className = 'av-empty';
   empty.textContent = 'No matching CC0 assets found.';
   grid.append(empty);
   return;
  }
  for (const a of filtered) {
   const card = document.createElement('article');
   card.className = 'av-card';
   const name = a.file.split('/').pop();
   const title = document.createElement('strong');
   title.textContent = name;
   const desc = document.createElement('p');
   desc.textContent = a.role || '';
   const meta = document.createElement('div');
   meta.className = 'av-meta';
   meta.innerHTML = `<span>${sourceLabel(a.source)}</span><span>${a.license || 'CC0 1.0'}</span>`;
   const actions = document.createElement('div');
   actions.className = 'av-actions';
   const dl = document.createElement('a');
   dl.className = 'av-dl';
   dl.href = './assets/free/' + a.file;
   dl.download = name;
   dl.textContent = 'Download GLB';
   actions.append(dl);
   if (a.source && /^https:\/\//.test(a.source)) {
    const srcLink = document.createElement('a');
    srcLink.className = 'av-src';
    srcLink.href = a.source;
    srcLink.target = '_blank';
    srcLink.rel = 'noopener noreferrer';
    srcLink.textContent = 'Source ↗';
    actions.append(srcLink);
   }
   card.append(title, desc, meta, actions);
   grid.append(card);
  }
 }

 async function openVault() {
  if (!dialog.open) dialog.showModal();
  if (items) return;
  try {
   const res = await fetch('./assets/free/credits.json');
   if (!res.ok) throw new Error('HTTP ' + res.status);
   const data = await res.json();
   items = Array.isArray(data.assets) ? data.assets : [];
   render();
  } catch {
   grid.innerHTML = '<p class="av-empty">Bundled CC0 catalog is not available in this minimal build.</p>';
  }
 }

 search.addEventListener('input', render);
 pack.addEventListener('change', render);

 const introLinks = document.querySelector('.introLinks');
 if (introLinks) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'assetVaultBtn';
  btn.textContent = 'Free 3D Assets';
  btn.onclick = openVault;
  introLinks.append(btn);
 }

 const creditsLink = document.querySelector('a[href="./assets/collection/CREDITS.md"]');
 if (creditsLink && creditsLink.parentElement) {
  const sep = document.createTextNode(' · ');
  const btn2 = document.createElement('button');
  btn2.type = 'button';
  btn2.textContent = 'Free CC0 asset downloads';
  btn2.style.cssText = 'background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;padding:0;font:inherit';
  btn2.onclick = openVault;
  creditsLink.after(sep, btn2);
 }
}

if (document.readyState === 'loading') {
 document.addEventListener('DOMContentLoaded', mountVault, { once: true });
} else {
 mountVault();
}
