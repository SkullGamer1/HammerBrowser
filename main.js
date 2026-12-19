<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>MyBrowser</title>
<style>
  :root {
    --wall: linear-gradient(#0b1026,#1b2a5c); --dim: .15; --accent: #7fd3ff;
    --radius: 22px; --blur: 14px; --bar-alpha: .55; --font: "Segoe UI";
  }
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body {
    display: flex; flex-direction: column; gap: 10px; padding: 12px; overflow: hidden;
    font-family: var(--font), sans-serif; color: #fff;
    background-image: linear-gradient(rgba(0,0,0,var(--dim)), rgba(0,0,0,var(--dim))), var(--wall);
    background-size: cover; background-position: center;
  }
  body.bottom { flex-direction: column-reverse; }
  #bar {
    display: flex; align-items: center; gap: 8px; padding: 8px 10px;
    background: rgba(15,20,40,var(--bar-alpha)); backdrop-filter: blur(var(--blur));
    border: 1px solid rgba(255,255,255,.15); border-radius: var(--radius);
  }
  .btn {
    width: 36px; height: 36px; border: none; border-radius: 50%; cursor: pointer;
    background: rgba(255,255,255,.12); color: #fff; font-size: 16px; flex: none;
    transition: background .15s, transform .1s;
  }
  .btn:hover { background: rgba(255,255,255,.28); }
  .btn:active { transform: scale(.92); }
  body.compact #bar { padding: 4px 8px; gap: 5px; }
  body.compact .btn { width: 28px; height: 28px; font-size: 13px; }
  body.compact #url { height: 28px; }
  #url {
    flex: 1; height: 36px; padding: 0 16px; border-radius: 999px; border: 1px solid transparent;
    background: rgba(255,255,255,.14); color: #fff; font-size: 14px; outline: none; font-family: inherit;
  }
  #url::placeholder, #search::placeholder { color: rgba(255,255,255,.6); }
  #url:focus { border-color: var(--accent); background: rgba(255,255,255,.2); }

  #content {
    flex: 1; position: relative; border-radius: var(--radius); overflow: hidden;
    border: 1px solid rgba(255,255,255,.15); box-shadow: 0 8px 30px rgba(0,0,0,.4);
  }
  webview { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: var(--radius); }
  webview.hidden { visibility: hidden; }

  #start {
    position: absolute; inset: 0; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 18px;
    background-image: linear-gradient(rgba(0,0,0,var(--dim)), rgba(0,0,0,var(--dim))), var(--wall);
    background-size: cover; background-position: center;
  }
  #start.gone { display: none; }
  #start h1 {
    margin: 0; font-size: 56px; letter-spacing: 14px; font-weight: 300; text-align: center;
    text-shadow: 0 0 24px var(--accent), 0 4px 12px rgba(0,0,0,.6);
  }
  #start p { margin: 0; letter-spacing: 6px; opacity: .85; text-shadow: 0 2px 8px #000; }
  #search {
    width: min(560px, 80%); height: 50px; padding: 0 24px; border-radius: 999px;
    border: 1px solid rgba(255,255,255,.3); background: rgba(15,20,40,var(--bar-alpha));
    backdrop-filter: blur(var(--blur)); color: #fff; font-size: 16px; outline: none; font-family: inherit;
  }
  #search:focus { border-color: var(--accent); }
  #tiles { display: flex; flex-wrap: wrap; gap: 16px; justify-content: center; max-width: 700px; margin-top: 8px; }
  .tile {
    width: 92px; padding: 12px 6px; text-align: center; cursor: pointer; border-radius: calc(var(--radius) * .7);
    background: rgba(15,20,40,var(--bar-alpha)); backdrop-filter: blur(var(--blur));
    border: 1px solid rgba(255,255,255,.15); transition: transform .12s, border-color .12s;
  }
  .tile:hover { transform: translateY(-3px); border-color: var(--accent); }
  .tile b {
    display: block; width: 42px; height: 42px; margin: 0 auto 8px; line-height: 42px; font-size: 20px;
    border-radius: 50%; background: var(--accent); color: #0b1026;
  }
  .tile span { font-size: 12px; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  /* ---- Customize panel ---- */
  #panel {
    position: fixed; top: 20px; right: 20px; bottom: 20px; width: 400px; z-index: 50; display: none;
    flex-direction: column; background: rgba(12,16,34,.93); backdrop-filter: blur(18px);
    border: 1px solid rgba(255,255,255,.18); border-radius: var(--radius);
    box-shadow: 0 10px 40px rgba(0,0,0,.6); overflow: hidden;
  }
  #panel.open { display: flex; }
  #ph { display: flex; justify-content: space-between; align-items: center; padding: 14px 16px 6px; }
  #ph h3 { margin: 0; font-size: 14px; letter-spacing: 3px; }
  #nav { display: flex; flex-wrap: wrap; gap: 6px; padding: 6px 12px 10px; }
  #nav button {
    padding: 6px 12px; border: none; border-radius: 999px; cursor: pointer; font-size: 12px;
    background: rgba(255,255,255,.1); color: #fff; font-family: inherit;
  }
  #nav button.on { background: var(--accent); color: #0b1026; font-weight: 600; }
  #pages { flex: 1; overflow-y: auto; padding: 4px 16px 16px; }
  .page { display: none; }
  .page.on { display: block; }
  .r { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 12px 0; font-size: 13px; }
  .r > span:first-child { flex: none; }
  .r input[type=range] { flex: 1; max-width: 190px; accent-color: var(--accent); }
  .r input[type=text], .r select, textarea, .f input[type=text] {
    flex: 1; min-width: 0; padding: 8px 12px; border-radius: 12px; border: 1px solid rgba(255,255,255,.2);
    background: rgba(255,255,255,.08); color: #fff; font-family: inherit; font-size: 13px; outline: none;
  }
  select option { color: #000; }
  textarea { width: 100%; font-family: Consolas, monospace; resize: vertical; margin-top: 4px; }
  input[type=color] { width: 46px; height: 32px; border: none; border-radius: 10px; background: none; cursor: pointer; padding: 0; }
  input[type=checkbox] { width: 18px; height: 18px; accent-color: var(--accent); }
  .pill {
    padding: 9px 14px; border: none; border-radius: 999px; cursor: pointer; font-size: 13px; font-family: inherit;
    background: rgba(255,255,255,.15); color: #fff;
  }
  .pill:hover { background: rgba(255,255,255,.28); }
  .pill.main { background: var(--accent); color: #0b1026; font-weight: 600; }
  .pills { display: flex; gap: 8px; flex-wrap: wrap; margin: 10px 0; }
  .sec { font-size: 11px; letter-spacing: 2px; opacity: .6; margin: 18px 0 4px; }
  .hint { font-size: 12px; opacity: .65; line-height: 1.5; }
  #thumbs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 10px 0; }
  .thumb {
    height: 70px; border-radius: 14px; background-size: cover; background-position: center;
    border: 2px solid transparent; cursor: pointer; position: relative;
  }
  .thumb:hover { border-color: rgba(255,255,255,.5); }
  .thumb.active { border-color: var(--accent); }
  .thumb span { position: absolute; left: 8px; bottom: 5px; font-size: 11px; text-shadow: 0 1px 4px #000; }
  .item {
    display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; margin: 6px 0;
    border-radius: 12px; background: rgba(255,255,255,.07); font-size: 13px;
  }
  .item label { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0; }
  .item .sm { opacity: .55; font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 90px; }
  .item button { border: none; background: rgba(255,255,255,.12); color: #fff; border-radius: 8px; cursor: pointer; padding: 4px 9px; }
  .f { display: flex; gap: 8px; margin: 8px 0; }
  #extMsg { font-size: 12px; margin: 6px 0; color: #ffb3b3; }
</style>
</head>
<body>
  <div id="bar">
    <button class="btn" id="back" title="Back">&larr;</button>
    <button class="btn" id="forward" title="Forward">&rarr;</button>
    <button class="btn" id="reload" title="Reload">&#x27F3;</button>
    <button class="btn" id="home" title="Start page">&#x2302;</button>
    <input id="url" placeholder="Search or enter address" />
    <button class="btn" id="paint" title="Customize">&#x1F3A8;</button>
  </div>

  <div id="content">
    <webview id="view" class="hidden" src="about:blank"></webview>
    <div id="start">
      <h1 id="sTitle">MJÖLNIR</h1>
      <p id="sSub">ᚦᛅᚢᚱ</p>
      <input id="search" placeholder="Search the web or type a URL" />
      <div id="tiles"></div>
    </div>
  </div>

  <div id="panel">
    <div id="ph"><h3>CUSTOMIZE</h3><button class="btn" id="closeP">&#x2715;</button></div>
    <div id="nav">
      <button data-page="look" class="on">Look</button>
      <button data-page="wall">Wallpaper</button>
      <button data-page="startp">Start page</button>
      <button data-page="mods">Mods</button>
      <button data-page="ext">Extensions</button>
    </div>
    <div id="pages">

      <div class="page on" id="p-look">
        <label class="r"><span>Accent color</span><input type="color" data-s="accent"></label>
        <label class="r"><span>Roundness</span><input type="range" min="0" max="40" data-s="radius"></label>
        <label class="r"><span>Glass blur</span><input type="range" min="0" max="30" data-s="blur"></label>
        <label class="r"><span>Toolbar opacity</span><input type="range" min="10" max="95" data-s="barAlpha"></label>
        <label class="r"><span>Font</span>
          <select data-s="font">
            <option>Segoe UI</option><option>Arial</option><option>Georgia</option><option>Consolas</option>
            <option>Trebuchet MS</option><option>Verdana</option><option>Comic Sans MS</option>
          </select></label>
        <label class="r"><span>Toolbar position</span>
          <select data-s="barPos"><option value="top">Top</option><option value="bottom">Bottom</option></select></label>
        <label class="r"><span>Compact toolbar</span><input type="checkbox" data-s="compact"></label>
        <div class="pills"><button class="pill" id="reset">Reset everything</button></div>
      </div>

      <div class="page" id="p-wall">
        <div id="thumbs"></div>
        <div class="pills"><button class="pill main" id="upload">Upload image</button></div>
        <label class="r"><span>Solid color</span><input type="color" id="wcolor"></label>
        <label class="r"><span>Dim</span><input type="range" min="0" max="70" data-s="dim"></label>
        <input type="file" id="file" accept="image/*" style="display:none">
      </div>

      <div class="page" id="p-startp">
        <label class="r"><span>Search engine</span>
          <select data-s="engine">
            <option value="google">Google</option><option value="ddg">DuckDuckGo</option>
            <option value="bing">Bing</option><option value="brave">Brave</option>
          </select></label>
        <label class="r"><span>Title</span><input type="text" data-s="startTitle"></label>
        <label class="r"><span>Subtitle</span><input type="text" data-s="startSub"></label>
        <label class="r"><span>Open on launch</span><input type="text" data-s="home" placeholder="blank = start page"></label>
        <div class="sec">QUICK LINKS</div>
        <div id="linkList"></div>
        <div class="f"><input type="text" id="lName" placeholder="Name"><input type="text" id="lUrl" placeholder="site.com"></div>
        <div class="pills"><button class="pill main" id="addLink">Add link</button></div>
      </div>

      <div class="page" id="p-mods">
        <label class="r"><span>Block ads and trackers</span><input type="checkbox" data-s="adblock"></label>
        <p class="hint">Basic blocker for common ad networks. It won't catch everything (YouTube ads, for example).</p>
        <div class="sec">YOUR MODS (CUSTOM CSS / JS)</div>
        <div id="modList"></div>
        <div class="sec">NEW / EDIT MOD</div>
        <div class="pills">
          <button class="pill" data-tpl="dark">Template: Dark mode</button>
          <button class="pill" data-tpl="big">Template: Big text</button>
        </div>
        <div class="f"><input type="text" id="mName" placeholder="Mod name"><input type="text" id="mMatch" placeholder="Site (e.g. youtube.com or *)"></div>
        <div class="hint">CSS</div><textarea id="mCss" rows="4" placeholder="body { background: black !important; }"></textarea>
        <div class="hint">JavaScript</div><textarea id="mJs" rows="4" placeholder="document.title = 'Hello';"></textarea>
        <div class="pills"><button class="pill main" id="saveMod">Save mod</button><button class="pill" id="clearMod">Clear</button></div>
      </div>

      <div class="page" id="p-ext">
        <div class="pills"><button class="pill main" id="addExt">Add extension folder</button></div>
        <div id="extMsg"></div>
        <div id="extList"></div>
        <p class="hint">
          1. Get the extension as an unzipped folder (a release zip from its GitHub page, or a CRX/ZIP download from a downloader site).<br>
          2. Pick the folder that directly contains <b>manifest.json</b>.<br>
          3. Reload the page you want it on.<br><br>
          Heads up: the Chrome Web Store's Add button doesn't work in custom browsers. Electron supports a subset of extension features: content-script extensions (dark mode, style changers, page tweaks) work best. Toolbar popups and some newer Manifest V3 extensions may not work.
        </p>
      </div>

    </div>
  </div>

<script>
const { ipcRenderer } = require('electron');
const $ = id => document.getElementById(id);
const view = $('view'), urlBox = $('url'), start = $('start');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ================= Wallpapers (drawn as SVG) ================= */
const RUNES = 'ᚦᛅᚢᚱ ᛗᛃᛅᛚᚾᛁᚱ ᚠᚢᚦᚨᚱᚲ ᚷᚹ ᚺᚾᛁᛃᛈᛇᛉᛊ ᛏᛒᛖᛗᛚᛜᛞᛟ';
function wrap(defs, body, c1, c2) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs>
  <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
  ${defs}</defs>${body}</svg>`;
}
function hammer(x, y, s, r, o, outline) {
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${o}">
    <rect x="-8" y="26" width="16" height="108" rx="5" fill="#5a3b22" stroke="${outline}" stroke-width="2"/>
    <g stroke="#2b1a0e" stroke-width="3"><line x1="-8" y1="50" x2="8" y2="58"/><line x1="-8" y1="68" x2="8" y2="76"/><line x1="-8" y1="86" x2="8" y2="94"/><line x1="-8" y1="104" x2="8" y2="112"/></g>
    <circle cx="0" cy="146" r="10" fill="none" stroke="url(#metal)" stroke-width="5"/>
    <rect x="-74" y="-32" width="148" height="62" rx="10" fill="url(#metal)" stroke="${outline}" stroke-width="2.5"/>
    <rect x="-74" y="-32" width="26" height="62" rx="8" fill="rgba(0,0,0,.25)"/>
    <rect x="48" y="-32" width="26" height="62" rx="8" fill="rgba(0,0,0,.25)"/>
    <path d="M-40 -16 H40 M-40 14 H40" stroke="${outline}" stroke-width="2.5" fill="none" opacity=".7"/>
    <path d="M-26 0 l13 -10 l13 10 l13 -10 l13 10 l13 -10" stroke="${outline}" stroke-width="3" fill="none" opacity=".8"/>
  </g>`;
}
function bolt(x, y, s, color) {
  const p = 'M0 0 L-34 90 L-6 90 L-46 190 L24 66 L-4 66 L22 0 Z';
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="${p}" fill="${color}" filter="url(#glow)" opacity=".9"/><path d="${p}" fill="#fff"/></g>`;
}
function runeText(color, op) {
  let t = '';
  for (let i = 0; i < 9; i++) t += `<text x="40" y="${70 + i * 100}" font-size="46" fill="${color}" opacity="${op}" font-family="Segoe UI Historic, Noto Sans Runic, serif" letter-spacing="14">${RUNES} ${RUNES}</text>`;
  return t;
}
const PRESETS = [
  { id: 'storm', name: 'Thunderstorm', svg: () => wrap(
    `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b1f"/><stop offset="1" stop-color="#1f3472"/></linearGradient>
     <radialGradient id="aura"><stop offset="0" stop-color="#7fd3ff" stop-opacity=".7"/><stop offset="1" stop-color="#7fd3ff" stop-opacity="0"/></radialGradient>`,
    `<rect width="1600" height="900" fill="url(#bg)"/><circle cx="800" cy="430" r="420" fill="url(#aura)"/>
     ${bolt(260, 0, 3.2, '#7fd3ff')}${bolt(1340, 0, 3.6, '#9be0ff')}${bolt(560, 0, 1.8, '#7fd3ff')}
     ${hammer(800, 400, 2.9, -18, 1, '#0d1a3a')}${runeText('#9fdcff', .07)}`, '#d7e6f5', '#6f88a6') },
  { id: 'asgard', name: 'Asgard Sunset', svg: () => wrap(
    `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1055"/><stop offset=".55" stop-color="#d4713b"/><stop offset="1" stop-color="#f6c35a"/></linearGradient>`,
    `<rect width="1600" height="900" fill="url(#bg)"/><circle cx="800" cy="560" r="170" fill="#ffe9a8" opacity=".9"/>
     <polygon points="0,900 0,640 200,500 380,640 560,470 760,660 900,580 1100,690 1300,520 1600,680 1600,900" fill="#1b0b33"/>
     ${hammer(800, 380, 2.7, 14, .95, '#2a1200')}
     <polygon points="0,900 0,790 300,720 640,800 1000,730 1300,800 1600,740 1600,900" fill="#0d0519"/>`, '#ffd778', '#b8731a') },
  { id: 'runes', name: 'Rune Stone', svg: () => wrap(
    `<radialGradient id="bg" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="#1a1d2b"/><stop offset="1" stop-color="#05070d"/></radialGradient>`,
    `<rect width="1600" height="900" fill="url(#bg)"/>${runeText('#e0b45a', .22)}
     <circle cx="800" cy="440" r="260" fill="#05070d" opacity=".75"/>${hammer(800, 400, 2.4, -8, 1, '#3a2a08')}`, '#f3d684', '#a87a22') },
  { id: 'frost', name: 'Frost Giants', svg: () => wrap(
    `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06263f"/><stop offset="1" stop-color="#8fd0ee"/></linearGradient>`,
    `<rect width="1600" height="900" fill="url(#bg)"/>
     <polygon points="0,900 120,520 260,700 420,380 580,720 760,460 940,740 1120,420 1300,720 1460,520 1600,700 1600,900" fill="#dff3ff" opacity=".35"/>
     <polygon points="0,900 200,640 380,780 600,600 800,800 1020,620 1240,790 1440,650 1600,780 1600,900" fill="#eaf8ff" opacity=".6"/>
     ${hammer(800, 380, 2.7, -12, 1, '#07304d')}
     ${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 197) % 1600}" cy="${(i * 331) % 900}" r="${2 + (i % 4)}" fill="#fff" opacity=".7"/>`).join('')}`, '#f4fbff', '#7fb4d1') }
];
const toURI = svg => 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);

/* ================= Settings ================= */
const DEF = {
  accent: '#7fd3ff', radius: 22, blur: 14, barAlpha: 55, font: 'Segoe UI', barPos: 'top', compact: false,
  wallType: 'preset', wallId: 'storm', wallColor: '#0b1026', dim: 15,
  engine: 'google', startTitle: 'MJÖLNIR', startSub: 'ᚦᛅᚢᚱ', home: '', adblock: false,
  links: [
    { name: 'Google', url: 'https://google.com' },
    { name: 'YouTube', url: 'https://youtube.com' },
    { name: 'Wikipedia', url: 'https://wikipedia.org' }
  ],
  mods: []
};
let S = JSON.parse(JSON.stringify(DEF));
try { Object.assign(S, JSON.parse(localStorage.getItem('settings') || '{}')); } catch (e) {}
function save() { try { localStorage.setItem('settings', JSON.stringify(S)); } catch (e) {} }

const ENGINES = {
  google: 'https://www.google.com/search?q=', ddg: 'https://duckduckgo.com/?q=',
  bing: 'https://www.bing.com/search?q=', brave: 'https://search.brave.com/search?q='
};

function applyLook() {
  const r = document.documentElement.style;
  r.setProperty('--accent', S.accent);
  r.setProperty('--radius', S.radius + 'px');
  r.setProperty('--blur', S.blur + 'px');
  r.setProperty('--bar-alpha', S.barAlpha / 100);
  r.setProperty('--font', `"${S.font}"`);
  r.setProperty('--dim', S.dim / 100);
  let wall;
  if (S.wallType === 'custom') { const img = localStorage.getItem('wallImg'); wall = img ? `url("${img}")` : 'linear-gradient(#0b1026,#1b2a5c)'; }
  else if (S.wallType === 'color') wall = `linear-gradient(${S.wallColor},${S.wallColor})`;
  else wall = `url("${toURI((PRESETS.find(p => p.id === S.wallId) || PRESETS[0]).svg())}")`;
  r.setProperty('--wall', wall);
  document.body.classList.toggle('bottom', S.barPos === 'bottom');
  document.body.classList.toggle('compact', !!S.compact);
  $('sTitle').textContent = S.startTitle;
  $('sSub').textContent = S.startSub;
  document.querySelectorAll('.thumb').forEach(t => t.classList.toggle('active', S.wallType === 'preset' && t.dataset.id === S.wallId));
  ipcRenderer.send('adblock', S.adblock);
}

// bind every control that has data-s="settingName"
document.querySelectorAll('[data-s]').forEach(el => {
  const k = el.dataset.s;
  if (el.type === 'checkbox') el.checked = !!S[k]; else el.value = S[k];
  el.addEventListener('input', () => {
    S[k] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value;
    save(); applyLook();
  });
});

/* ---------- Wallpaper panel ---------- */
PRESETS.forEach(p => {
  const d = document.createElement('div');
  d.className = 'thumb'; d.dataset.id = p.id;
  d.style.backgroundImage = `url("${toURI(p.svg())}")`;
  d.innerHTML = `<span>${p.name}</span>`;
  d.onclick = () => { S.wallType = 'preset'; S.wallId = p.id; save(); applyLook(); };
  $('thumbs').appendChild(d);
});
$('wcolor').value = S.wallColor;
$('wcolor').oninput = e => { S.wallType = 'color'; S.wallColor = e.target.value; save(); applyLook(); };
$('upload').onclick = () => $('file').click();
$('file').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  const img = new Image();
  img.onload = () => {
    const sc = Math.min(1, 1920 / img.width);
    const c = document.createElement('canvas');
    c.width = img.width * sc; c.height = img.height * sc;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    try { localStorage.setItem('wallImg', c.toDataURL('image/jpeg', .85)); S.wallType = 'custom'; save(); applyLook(); }
    catch (err) { alert('That image is too big to save. Try a smaller one.'); }
  };
  img.src = URL.createObjectURL(f);
};

/* ---------- Panel open/close/tabs ---------- */
$('paint').onclick = e => { e.stopPropagation(); $('panel').classList.toggle('open'); };
$('closeP').onclick = () => $('panel').classList.remove('open');
document.addEventListener('click', e => { if (!$('panel').contains(e.target)) $('panel').classList.remove('open'); });
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => {
  document.querySelectorAll('#nav button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('on', p.id === 'p-' + b.dataset.page));
  if (b.dataset.page === 'ext') refreshExts();
});
$('reset').onclick = () => {
  if (!confirm('Reset all customization?')) return;
  localStorage.removeItem('settings'); localStorage.removeItem('wallImg'); location.reload();
};

/* ---------- Quick links ---------- */
function renderLinks() {
  const tiles = $('tiles'); tiles.innerHTML = '';
  const list = $('linkList'); list.innerHTML = '';
  S.links.forEach((l, i) => {
    const t = document.createElement('div'); t.className = 'tile';
    t.innerHTML = `<b>${esc((l.name[0] || '?').toUpperCase())}</b><span>${esc(l.name)}</span>`;
    t.onclick = () => go(l.url); tiles.appendChild(t);
    const it = document.createElement('div'); it.className = 'item';
    it.innerHTML = `<span>${esc(l.name)}</span><span class="sm">${esc(l.url)}</span><button>Remove</button>`;
    it.querySelector('button').onclick = () => { S.links.splice(i, 1); save(); renderLinks(); };
    list.appendChild(it);
  });
}
$('addLink').onclick = () => {
  const n = $('lName').value.trim(), u = $('lUrl').value.trim();
  if (!n || !u) return;
  S.links.push({ name: n, url: u }); save(); renderLinks();
  $('lName').value = ''; $('lUrl').value = '';
};

/* ---------- Mods (custom CSS / JS) ---------- */
const TPL = {
  dark: { name: 'Dark mode', match: '*', css: 'html{filter:invert(1) hue-rotate(180deg)!important}img,video,canvas,picture{filter:invert(1) hue-rotate(180deg)!important}', js: '' },
  big: { name: 'Big text', match: '*', css: 'body{zoom:1.2}', js: '' }
};
let editId = null;
function clearEditor() { editId = null; ['mName', 'mMatch', 'mCss', 'mJs'].forEach(i => $(i).value = ''); }
function fillEditor(m) { $('mName').value = m.name; $('mMatch').value = m.match; $('mCss').value = m.css; $('mJs').value = m.js; }
document.querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => { editId = null; fillEditor(TPL[b.dataset.tpl]); });
$('clearMod').onclick = clearEditor;
$('saveMod').onclick = () => {
  const m = { name: $('mName').value.trim() || 'Untitled mod', match: $('mMatch').value.trim() || '*', css: $('mCss').value, js: $('mJs').value };
  if (editId) Object.assign(S.mods.find(x => x.id === editId), m);
  else S.mods.push({ id: Date.now(), on: true, ...m });
  save(); clearEditor(); renderMods();
};
function renderMods() {
  const L = $('modList'); L.innerHTML = '';
  if (!S.mods.length) L.innerHTML = '<p class="hint">No mods yet.</p>';
  S.mods.forEach((m, i) => {
    const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = `<label><input type="checkbox" ${m.on ? 'checked' : ''}> ${esc(m.name)}</label><span class="sm">${esc(m.match)}</span><button data-e>Edit</button><button data-d>Del</button>`;
    d.querySelector('input').onchange = e => { m.on = e.target.checked; save(); };
    d.querySelector('[data-e]').onclick = () => { editId = m.id; fillEditor(m); };
    d.querySelector('[data-d]').onclick = () => { S.mods.splice(i, 1); save(); renderMods(); };
    L.appendChild(d);
  });
}
function applyMods() {
  let u = ''; try { u = view.getURL(); } catch (e) { return; }
  if (!u || u.startsWith('about:')) return;
  S.mods.filter(m => m.on && (m.match === '*' || u.includes(m.match))).forEach(m => {
    if (m.css) view.insertCSS(m.css).catch(() => {});
    if (m.js) view.executeJavaScript(m.js).catch(() => {});
  });
}

/* ---------- Extensions ---------- */
async function refreshExts() {
  const list = await ipcRenderer.invoke('ext-list');
  const L = $('extList'); L.innerHTML = '';
  if (!list.length) L.innerHTML = '<p class="hint">No extensions loaded.</p>';
  list.forEach(x => {
    const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = `<span>${esc(x.name)} <span class="sm">v${esc(x.version)}</span></span><button>Remove</button>`;
    d.querySelector('button').onclick = async () => { await ipcRenderer.invoke('ext-remove', x.id); refreshExts(); };
    L.appendChild(d);
  });
}
$('addExt').onclick = async () => {
  $('extMsg').textContent = '';
  const r = await ipcRenderer.invoke('ext-add');
  if (r && r.error) $('extMsg').textContent = r.error;
  refreshExts();
};

/* ================= Browser logic ================= */
let ready = false;
view.addEventListener('dom-ready', () => { ready = true; applyMods(); });

function toURL(v) {
  v = v.trim(); if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  if (!v.includes('.') || v.includes(' ')) return (ENGINES[S.engine] || ENGINES.google) + encodeURIComponent(v);
  return 'https://' + v;
}
function go(v) {
  const u = toURL(v); if (!u) return;
  start.classList.add('gone'); view.classList.remove('hidden');
  if (ready) view.loadURL(u); else view.src = u;
}
$('back').onclick = () => { try { if (view.canGoBack()) view.goBack(); } catch (e) {} };
$('forward').onclick = () => { try { if (view.canGoForward()) view.goForward(); } catch (e) {} };
$('reload').onclick = () => { try { view.reload(); } catch (e) {} };
$('home').onclick = () => { start.classList.remove('gone'); view.classList.add('hidden'); urlBox.value = ''; $('search').focus(); };
urlBox.addEventListener('keydown', e => { if (e.key === 'Enter') go(urlBox.value); });
$('search').addEventListener('keydown', e => { if (e.key === 'Enter') go($('search').value); });
const sync = e => { if (e.url && !e.url.startsWith('about:')) urlBox.value = e.url; };
view.addEventListener('did-navigate', sync);
view.addEventListener('did-navigate-in-page', sync);

/* ---------- Boot ---------- */
applyLook(); renderLinks(); renderMods();
if (S.home) setTimeout(() => go(S.home), 300);
</script>
</body>
</html>
