const { app, BrowserWindow, shell, nativeTheme, ipcMain, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

const ALLOWED_ICON_IDS = new Set(['dark', 'ps5', 'gta6', 'mono', 'newyear', 'light', 'legend']);

if (process.platform === 'win32') {
  try {
    app.setAppUserModelId('com.lokiq.darkmusic');
  } catch {}
}

function getCandidateIconPaths(iconId) {
  const safeId = ALLOWED_ICON_IDS.has(String(iconId || '').toLowerCase()) ? String(iconId).toLowerCase() : 'dark';
  const candidates = [];
  if (process.resourcesPath) {
    candidates.push(path.join(process.resourcesPath, 'icons', `icon-${safeId}.png`));
    candidates.push(path.join(process.resourcesPath, 'icons', 'icon-dark.png'));
  }
  candidates.push(path.join(__dirname, '..', 'icons', `icon-${safeId}.png`));
  candidates.push(path.join(__dirname, '..', 'icons', 'icon-dark.png'));
  candidates.push(path.join(__dirname, '..', 'build', 'icon.ico'));
  candidates.push(path.join(__dirname, '..', 'logo.png'));
  return candidates;
}

function resolveSafeIconPath(iconId) {
  for (const candidate of getCandidateIconPaths(iconId)) {
    try {
      if (candidate && fs.existsSync(candidate)) return candidate;
    } catch {}
  }
  return path.join(__dirname, '..', 'logo.png');
}

function createNativeIconFromId(iconId) {
  for (const candidate of getCandidateIconPaths(iconId)) {
    try {
      if (!candidate || !fs.existsSync(candidate)) continue;
      // Read buffer directly so Windows never fails loading PNGs from app.asar
      const buf = fs.readFileSync(candidate);
      let img = nativeImage.createFromBuffer(buf);
      if (img.isEmpty()) {
        img = nativeImage.createFromPath(candidate);
      }
      if (!img.isEmpty()) {
        const size = img.getSize();
        if (size.width > 256 || size.height > 256) {
          img = img.resize({ width: 256, height: 256, quality: 'best' });
        }
        return img;
      }
    } catch {}
  }
  return null;
}

let currentDesktopIconId = 'dark';

function applyDesktopWindowIcon(iconId) {
  try {
    const safeId = ALLOWED_ICON_IDS.has(String(iconId || '').toLowerCase()) ? String(iconId).toLowerCase() : 'dark';
    currentDesktopIconId = safeId;
    const img = createNativeIconFromId(safeId);
    if (!img || img.isEmpty()) return false;
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setIcon(img);
    }
    if (process.platform === 'darwin' && app.dock && typeof app.dock.setIcon === 'function') {
      app.dock.setIcon(img);
    }
    return true;
  } catch {
    return false;
  }
}

// Keep background audio, timers, and track transitions running smoothly
// when the desktop window is minimized or covered by other apps.
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let mainWindow = null;
let pendingDeepLinkUrl = null;

function notifyWindowSystemTheme() {
  if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents) {
    const isLight = !nativeTheme.shouldUseDarkColors;
    mainWindow.webContents
      .executeJavaScript(
        `window.__ANDROID_OS_PREFERS_LIGHT__ = ${isLight}; if (typeof window.onNativeSystemThemeChanged === 'function') { window.onNativeSystemThemeChanged(${isLight}); }`
      )
      .catch(() => {});
  }
}

nativeTheme.on('updated', () => {
  notifyWindowSystemTheme();
});

function extractDeepLinkFromArgv(argv) {
  if (!Array.isArray(argv)) return null;
  for (const arg of argv) {
    if (typeof arg === 'string' && /^darkmusic:\/\//i.test(arg.trim())) {
      return arg.trim();
    }
  }
  return null;
}

function parseDeepLinkQuery(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return {};
  try {
    const idx = rawUrl.indexOf('?');
    if (idx === -1) return {};
    const searchParams = new URLSearchParams(rawUrl.slice(idx + 1).split('#')[0]);
    const query = {};
    for (const [k, v] of searchParams.entries()) {
      if (k === 'track' || k === 'album' || k === 'artist') {
        query[k] = v;
      }
    }
    return query;
  } catch {
    return {};
  }
}

function forwardDeepLinkToWindow(rawUrl) {
  if (!rawUrl) return;
  if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents) {
    const safeJson = JSON.stringify(String(rawUrl));
    mainWindow.webContents
      .executeJavaScript(
        `if (typeof window.handleIncomingDeepLinkUrl === 'function') { window.handleIncomingDeepLinkUrl(${safeJson}); }`
      )
      .catch(() => {});
  } else {
    pendingDeepLinkUrl = rawUrl;
  }
}

if (process.defaultApp) {
  if (process.argv.length >= 2) {
    app.setAsDefaultProtocolClient('darkmusic', process.execPath, [path.resolve(process.argv[1])]);
  }
} else {
  app.setAsDefaultProtocolClient('darkmusic');
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', (_event, commandLine) => {
    const deepLink = extractDeepLinkFromArgv(commandLine);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
    if (deepLink) {
      forwardDeepLinkToWindow(deepLink);
    }
  });
}

app.on('open-url', (event, url) => {
  event.preventDefault();
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  }
  forwardDeepLinkToWindow(url);
});

function createWindow() {
  const initialDeepLink = pendingDeepLinkUrl || extractDeepLinkFromArgv(process.argv);
  const initialQuery = parseDeepLinkQuery(initialDeepLink);

  let initialIconId = 'dark';
  try {
    for (const fp of getLegendProfileFilePaths()) {
      const saved = readJsonFileSafe(fp);
      if (saved) {
        const lp = saved.legendProfile && typeof saved.legendProfile === 'object' ? saved.legendProfile : saved;
        const cand = saved.selectedIcon || lp.selectedIcon || saved.selectedTheme || lp.selectedTheme || '';
        if (cand && cand !== 'auto' && ALLOWED_ICON_IDS.has(String(cand).toLowerCase())) {
          if (String(cand).toLowerCase() !== 'legend' || Boolean(lp.legendUnlocked)) {
            initialIconId = String(cand).toLowerCase();
            break;
          }
        }
      }
    }
  } catch {}

  currentDesktopIconId = initialIconId;
  const initialNativeIcon = createNativeIconFromId(initialIconId);

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#000000',
    autoHideMenuBar: true,
    show: false,
    title: 'Dark Music - Music App',
    icon: initialNativeIcon || resolveSafeIconPath(initialIconId),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      backgroundThrottling: false,
      preload: path.join(__dirname, 'preload.cjs')
    }
  });

  mainWindow.webContents.setBackgroundThrottling(false);

  mainWindow.once('ready-to-show', () => {
    applyDesktopWindowIcon(currentDesktopIconId);
    mainWindow.show();
    if (pendingDeepLinkUrl) {
      const urlToOpen = pendingDeepLinkUrl;
      pendingDeepLinkUrl = null;
      forwardDeepLinkToWindow(urlToOpen);
    }
  });

  mainWindow.webContents.on('did-finish-load', () => {
    applyDesktopWindowIcon(currentDesktopIconId);
    if (initialDeepLink && Object.keys(initialQuery).length === 0) {
      forwardDeepLinkToWindow(initialDeepLink);
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^(https?:|mailto:)/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://')) {
      event.preventDefault();
      if (/^https?:/i.test(url)) shell.openExternal(url);
    }
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'index.html'), {
    query: initialQuery
  });
}

function getLegendProfileFilePaths() {
  const paths = [];
  try {
    paths.push(path.join(app.getPath('userData'), 'dark-music-legend-profile.json'));
  } catch {}
  try {
    const homeDir = os.homedir();
    if (homeDir) {
      // Stored in user home (~/.darkmusic/) so uninstalling the app (even with AppData cleanup)
      // NEVER deletes the earned Legend badge, progress, or exclusive Legend theme.
      paths.push(path.join(homeDir, '.darkmusic', 'legend-vault.json'));
    }
  } catch {}
  return paths;
}

function readJsonFileSafe(filePath) {
  try {
    if (!filePath || !fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function writeJsonFileAtomicSafe(filePath, payload) {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const serialized = JSON.stringify(payload, null, 2);
    if (serialized.length > 262144) return false;
    const tmpPath = filePath + '.tmp';
    fs.writeFileSync(tmpPath, serialized, 'utf8');
    fs.renameSync(tmpPath, filePath);
    return true;
  } catch {
    return false;
  }
}

function mergeDesktopLegendProfiles(a, b) {
  const wrapA = a && typeof a === 'object' ? a : {};
  const wrapB = b && typeof b === 'object' ? b : {};
  const lpA = wrapA.legendProfile && typeof wrapA.legendProfile === 'object' ? wrapA.legendProfile : wrapA;
  const lpB = wrapB.legendProfile && typeof wrapB.legendProfile === 'object' ? wrapB.legendProfile : wrapB;

  const listened = Array.from(new Set([
    ...(Array.isArray(lpA.listenedTrackIds) ? lpA.listenedTrackIds : []),
    ...(Array.isArray(lpB.listenedTrackIds) ? lpB.listenedTrackIds : [])
  ].filter((x) => typeof x === 'string' && x.trim().length > 0))).slice(0, 120);

  const recentGifts = Array.from(new Set([
    ...(Array.isArray(lpA.recentGiftIds) ? lpA.recentGiftIds : []),
    ...(Array.isArray(lpB.recentGiftIds) ? lpB.recentGiftIds : [])
  ].filter((x) => typeof x === 'string' && x.trim().length > 0))).slice(-8);

  const miniGameBestScore = Math.max(
    0,
    Math.floor(Number(lpA.miniGameBestScore) || 0),
    Math.floor(Number(lpB.miniGameBestScore) || 0)
  );
  const miniGameWon = Boolean(lpA.miniGameWon || lpB.miniGameWon || miniGameBestScore >= 250);
  const legendUnlocked = Boolean(lpA.legendUnlocked || lpB.legendUnlocked);
  const tsCandidates = [Number(lpA.legendUnlockedAt) || 0, Number(lpB.legendUnlockedAt) || 0].filter((n) => n > 0);
  const legendUnlockedAt = legendUnlocked
    ? (tsCandidates.length > 0 ? Math.min(...tsCandidates) : Date.now())
    : 0;

  const selectedTheme =
    (typeof wrapB.selectedTheme === 'string' && wrapB.selectedTheme) ||
    (typeof lpB.selectedTheme === 'string' && lpB.selectedTheme) ||
    (typeof wrapA.selectedTheme === 'string' && wrapA.selectedTheme) ||
    (typeof lpA.selectedTheme === 'string' && lpA.selectedTheme) ||
    '';

  const selectedIcon =
    (typeof wrapB.selectedIcon === 'string' && wrapB.selectedIcon) ||
    (typeof lpB.selectedIcon === 'string' && lpB.selectedIcon) ||
    (typeof wrapA.selectedIcon === 'string' && wrapA.selectedIcon) ||
    (typeof lpA.selectedIcon === 'string' && lpA.selectedIcon) ||
    '';

  const mergedProfile = {
    listenedTrackIds: listened,
    likedCount: Math.max(0, Math.floor(Number(lpA.likedCount) || 0), Math.floor(Number(lpB.likedCount) || 0)),
    giftsOpened: Math.max(0, Math.floor(Number(lpA.giftsOpened) || 0), Math.floor(Number(lpB.giftsOpened) || 0)),
    soundTuned: Boolean(lpA.soundTuned || lpB.soundTuned),
    usedNewYearTheme: Boolean(lpA.usedNewYearTheme || lpB.usedNewYearTheme),
    speedChanged: Boolean(lpA.speedChanged || lpB.speedChanged),
    miniGameBestScore,
    miniGameWon,
    legendUnlocked,
    legendUnlockedAt,
    selectedTheme,
    selectedIcon,
    lastGiftTrackId: String(lpB.lastGiftTrackId || lpA.lastGiftTrackId || ''),
    recentGiftIds: recentGifts
  };

  return {
    version: 2,
    selectedTheme,
    selectedIcon,
    legendCode: String(wrapB.legendCode || wrapA.legendCode || ''),
    signature: String(wrapB.signature || wrapA.signature || ''),
    legendProfile: mergedProfile,
    updatedAt: Math.max(Number(wrapA.updatedAt) || 0, Number(wrapB.updatedAt) || 0, Date.now())
  };
}

ipcMain.handle('darkmusic:read-profile', async () => {
  try {
    const filePaths = getLegendProfileFilePaths();
    let merged = null;
    let foundCount = 0;
    for (const fp of filePaths) {
      const data = readJsonFileSafe(fp);
      if (data) {
        foundCount++;
        merged = merged ? mergeDesktopLegendProfiles(merged, data) : mergeDesktopLegendProfiles(null, data);
      }
    }
    // Auto-heal missing location (e.g. after app uninstall & fresh reinstall)
    if (merged && foundCount < filePaths.length) {
      for (const fp of filePaths) {
        writeJsonFileAtomicSafe(fp, merged);
      }
    }
    return merged;
  } catch {
    return null;
  }
});

ipcMain.handle('darkmusic:write-profile', async (_event, payload) => {
  try {
    if (!payload || typeof payload !== 'object') return false;
    const filePaths = getLegendProfileFilePaths();
    let existing = null;
    for (const fp of filePaths) {
      const data = readJsonFileSafe(fp);
      if (data) {
        existing = existing ? mergeDesktopLegendProfiles(existing, data) : data;
      }
    }
    const finalPayload = existing ? mergeDesktopLegendProfiles(existing, payload) : mergeDesktopLegendProfiles(null, payload);
    let okAny = false;
    for (const fp of filePaths) {
      if (writeJsonFileAtomicSafe(fp, finalPayload)) {
        okAny = true;
      }
    }
    return okAny;
  } catch {
    return false;
  }
});

ipcMain.handle('darkmusic:set-app-icon', async (_event, iconId) => {
  try {
    const safeId = ALLOWED_ICON_IDS.has(String(iconId || '').toLowerCase()) ? String(iconId).toLowerCase() : 'dark';
    const applied = applyDesktopWindowIcon(safeId);
    const filePaths = getLegendProfileFilePaths();
    for (const fp of filePaths) {
      const existing = readJsonFileSafe(fp);
      const merged = existing ? mergeDesktopLegendProfiles(existing, { selectedIcon: safeId }) : mergeDesktopLegendProfiles(null, { selectedIcon: safeId });
      writeJsonFileAtomicSafe(fp, merged);
    }
    return applied;
  } catch {
    return false;
  }
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

