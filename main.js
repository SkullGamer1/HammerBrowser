const { app, BrowserWindow, ipcMain, dialog, session } = require('electron');
const fs = require('fs');
const path = require('path');

/* ---------- Extensions ---------- */
const extFile = () => path.join(app.getPath('userData'), 'extensions.json');
let extPaths = [];
const loaded = new Map();
const exts = () => session.defaultSession.extensions || session.defaultSession;

function readPaths() { try { return JSON.parse(fs.readFileSync(extFile(), 'utf8')); } catch (e) { return []; } }
function savePaths() { try { fs.writeFileSync(extFile(), JSON.stringify(extPaths)); } catch (e) {} }

async function loadExt(p) {
  const ext = await exts().loadExtension(p, { allowFileAccess: true });
  const info = { id: ext.id, name: ext.name, version: ext.version, path: p };
  loaded.set(ext.id, info);
  return info;
}

ipcMain.handle('ext-list', () => [...loaded.values()]);

ipcMain.handle('ext-add', async () => {
  const r = await dialog.showOpenDialog({
    title: 'Pick the extension folder (the one that contains manifest.json)',
    properties: ['openDirectory']
  });
  if (r.canceled) return { canceled: true };
  const p = r.filePaths[0];
  if (!fs.existsSync(path.join(p, 'manifest.json'))) {
    return { error: 'No manifest.json in that folder. Pick the folder that directly contains manifest.json.' };
  }
  try {
    await loadExt(p);
    if (!extPaths.includes(p)) { extPaths.push(p); savePaths(); }
    return { ok: true };
  } catch (err) {
    return { error: String(err.message || err) };
  }
});

ipcMain.handle('ext-remove', async (e, id) => {
  const x = loaded.get(id);
  if (!x) return;
  try { exts().removeExtension(id); } catch (err) {}
  loaded.delete(id);
  extPaths = extPaths.filter(p => p !== x.path);
  savePaths();
});

/* ---------- Basic ad / tracker blocker ---------- */
let adblock = false;
const BLOCK = [
  'doubleclick.net', 'googlesyndication.com', 'googleadservices.com', 'adservice.google.com',
  'adnxs.com', 'taboola.com', 'outbrain.com', 'criteo.com', 'criteo.net', 'pubmatic.com',
  'rubiconproject.com', 'scorecardresearch.com', 'amazon-adsystem.com', 'moatads.com',
  'adsrvr.org', 'ads.yahoo.com', 'popads.net', 'propellerads.com', 'adform.net'
];
ipcMain.on('adblock', (e, on) => { adblock = !!on; });

function setupAdblock() {
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (d, cb) => {
    if (!adblock) return cb({});
    try {
      const h = new URL(d.url).hostname;
      if (BLOCK.some(b => h === b || h.endsWith('.' + b))) return cb({ cancel: true });
    } catch (e) {}
    cb({});
  });
}

/* ---------- Window ---------- */
function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    backgroundColor: '#0b1026',
    webPreferences: {
      webviewTag: true,
      nodeIntegration: true,
      contextIsolation: false
    }
  });
  win.setMenuBarVisibility(false);
  win.loadFile('index.html');
}

app.on('web-contents-created', (e, contents) => {
  if (contents.getType() === 'webview') {
    contents.setWindowOpenHandler(({ url }) => {
      contents.loadURL(url);
      return { action: 'deny' };
    });
  }
});

app.whenReady().then(async () => {
  setupAdblock();
  extPaths = readPaths();
  for (const p of extPaths) { try { await loadExt(p); } catch (e) {} }
  createWindow();
});
app.on('window-all-closed', () => app.quit());
