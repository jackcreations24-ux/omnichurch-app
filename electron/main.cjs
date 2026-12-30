const { app, BrowserWindow, shell, Menu, session } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { pathToFileURL, fileURLToPath } = require('url');
const packageJson = require('../package.json');

// Pin a deterministic userData directory so version upgrades never reset localStorage or IndexedDB
try {
  const fixedUserDataDir = path.join(app.getPath('appData'), 'OmniChurchPro');
  app.setPath('userData', fixedUserDataDir);
} catch {
  // ignore if appData is unavailable
}

// Prevent Chromium storage partitioning from wiping Firebase OAuth sessionStorage initial state across redirects
try {
  app.commandLine.appendSwitch(
    'disable-features',
    'ThirdPartyStoragePartitioning,TrackingProtection3pcd,SameSiteByDefaultCookies,CookiesWithoutSameSiteMustBeSecure'
  );
} catch {
  // ignore
}

function flushPersistentSessionData() {
  try {
    if (session && session.defaultSession && typeof session.defaultSession.flushStorageData === 'function') {
      session.defaultSession.flushStorageData();
    }
  } catch {
    // ignore
  }
}

function getCleanChromeUserAgent() {
  try {
    const rawUa = (session && session.defaultSession && session.defaultSession.getUserAgent()) || '';
    if (rawUa) {
      return rawUa
        .replace(/\s*Electron\/[^\s]+/gi, '')
        .replace(/\s*OmniChurch[^\s]*/gi, '')
        .trim();
    }
  } catch {
    // ignore
  }
  return 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
}

function isAuthPopupUrl(rawUrl) {
  if (!rawUrl || rawUrl === 'about:blank' || rawUrl.startsWith('about:blank')) {
    return true;
  }
  try {
    const parsed = new URL(rawUrl);
    const host = (parsed.hostname || '').toLowerCase();
    const pathname = (parsed.pathname || '').toLowerCase();
    if (
      host.endsWith('.firebaseapp.com') ||
      host.endsWith('.web.app') ||
      host === 'accounts.google.com' ||
      host === 'accounts.youtube.com' ||
      host.endsWith('.google.com') ||
      host.endsWith('.googleusercontent.com') ||
      host.endsWith('.gstatic.com') ||
      pathname.startsWith('/__/auth/')
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

let mainWindow = null;
let localServer = null;
let localServerUrl = null;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

function startEmbeddedDistServer(distDir) {
  return new Promise((resolve) => {
    try {
      const server = http.createServer((req, res) => {
        try {
          const parsedUrl = new URL(req.url || '/', 'http://localhost');
          let relPath = decodeURIComponent(parsedUrl.pathname || '/').replace(/^\/+/, '');
          if (!relPath) relPath = 'index.html';

          let targetPath = path.join(distDir, relPath);
          // Prevent directory traversal outside distDir
          if (!targetPath.startsWith(distDir)) {
            targetPath = path.join(distDir, 'index.html');
          }

          let exists = false;
          try {
            exists = fs.existsSync(targetPath) && fs.statSync(targetPath).isFile();
          } catch {
            exists = false;
          }

          if (!exists) {
            // SPA fallback to index.html for routes without a file extension
            if (!path.extname(relPath)) {
              targetPath = path.join(distDir, 'index.html');
              exists = fs.existsSync(targetPath);
            }
          }

          if (!exists) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Not found');
            return;
          }

          const ext = path.extname(targetPath).toLowerCase();
          const contentType = MIME_TYPES[ext] || 'application/octet-stream';
          const content = fs.readFileSync(targetPath);
          res.writeHead(200, {
            'Content-Type': contentType,
            'Cache-Control': 'no-cache',
          });
          res.end(content);
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Internal Server Error');
        }
      });

      const PREFERRED_PORTS = [45789, 45790, 45791, 45792, 45793, 0];
      const PRIMARY_PORT_RETRY_DELAYS_MS = [150, 300, 500, 800];
      let portIndex = 0;
      let primaryRetryCount = 0;

      const tryListen = () => {
        const targetPort = PREFERRED_PORTS[portIndex] ?? 0;
        const onError = (err) => {
          if (err && err.code === 'EADDRINUSE') {
            if (portIndex === 0 && primaryRetryCount < PRIMARY_PORT_RETRY_DELAYS_MS.length) {
              const delay = PRIMARY_PORT_RETRY_DELAYS_MS[primaryRetryCount];
              primaryRetryCount += 1;
              setTimeout(tryListen, delay);
              return;
            }
            if (portIndex < PREFERRED_PORTS.length - 1) {
              portIndex += 1;
              tryListen();
              return;
            }
          }
          resolve(null);
        };
        server.once('error', onError);
        server.listen(targetPort, '127.0.0.1', () => {
          server.removeListener('error', onError);
          const addr = server.address();
          if (addr && typeof addr === 'object' && addr.port) {
            localServer = server;
            // Use localhost so Firebase Auth always matches its pre-authorized localhost domain
            resolve(`http://localhost:${addr.port}`);
          } else {
            resolve(null);
          }
        });
      };

      tryListen();
    } catch {
      resolve(null);
    }
  });
}

function registerFileProtocolAssetRedirect(distDir) {
  try {
    session.defaultSession.webRequest.onBeforeRequest(
      { urls: ['file://*/*'] },
      (details, callback) => {
        try {
          const reqPath = fileURLToPath(details.url);
          const normalized = reqPath.replace(/\\/g, '/');
          // Match root-relative requests that resolved to C:/assets/... or /assets/...
          const match = normalized.match(/^[A-Za-z]:\/(assets\/.+|favicon\.png|icon(?:-192|-512)?\.png|manifest\.json)$/);
          if (match && match[1]) {
            const corrected = path.join(distDir, match[1]);
            if (fs.existsSync(corrected)) {
              callback({ redirectURL: pathToFileURL(corrected).toString() });
              return;
            }
          }
        } catch {
          // ignore
        }
        callback({});
      }
    );
  } catch {
    // ignore
  }
}

function configureOAuthPopupHeaderRelaxation() {
  try {
    const cleanUa = getCleanChromeUserAgent();
    session.defaultSession.setUserAgent(cleanUa);

    session.defaultSession.webRequest.onHeadersReceived(
      {
        urls: [
          'https://*.firebaseapp.com/*',
          'https://*.web.app/*',
          'https://accounts.google.com/*',
        ],
      },
      (details, callback) => {
        const responseHeaders = { ...(details.responseHeaders || {}) };
        for (const key of Object.keys(responseHeaders)) {
          if (key.toLowerCase() === 'cross-origin-opener-policy') {
            delete responseHeaders[key];
          }
        }
        callback({ responseHeaders });
      }
    );
  } catch {
    // ignore
  }
}

async function createWindow() {
  const appVersion = packageJson.version || '1.1.0';
  const distDir = path.join(__dirname, '..', 'dist');
  const indexPath = path.join(distDir, 'index.html');

  configureOAuthPopupHeaderRelaxation();
  registerFileProtocolAssetRedirect(distDir);

  if (!localServerUrl) {
    localServerUrl = await startEmbeddedDistServer(distDir);
  }

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 980,
    minHeight: 640,
    title: `OmniChurch Pro v${appVersion} - Platfòm Jesyon Legliz & Manm`,
    backgroundColor: '#0F172A',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
    show: false,
  });

  const cleanUa = getCleanChromeUserAgent();
  mainWindow.webContents.setUserAgent(cleanUa);

  if (localServerUrl) {
    mainWindow.loadURL(localServerUrl).catch(() => {
      mainWindow.loadFile(indexPath);
    });
  } else {
    mainWindow.loadFile(indexPath);
  }

  const showWindowSafely = () => {
    if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isVisible()) {
      mainWindow.show();
    }
  };

  mainWindow.once('ready-to-show', showWindowSafely);
  setTimeout(showWindowSafely, 2500);

  // Keep Firebase Auth / Google OAuth popups inside Electron so sessionStorage & window.opener remain intact,
  // while opening regular external links in the user's default OS browser.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isAuthPopupUrl(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 540,
          height: 700,
          center: true,
          parent: mainWindow || undefined,
          modal: false,
          autoHideMenuBar: true,
          title: 'Koneksyon Google — OmniChurch Pro',
          backgroundColor: '#0F172A',
          icon: path.join(__dirname, 'icon.png'),
          webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            webSecurity: true,
            allowRunningInsecureContent: false,
          },
        },
      };
    }

    if (
      (url.startsWith('http:') || url.startsWith('https:') || url.startsWith('mailto:')) &&
      (!localServerUrl || !url.startsWith(localServerUrl))
    ) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.webContents.on('did-create-window', (childWindow) => {
    try {
      childWindow.setMenuBarVisibility(false);
      childWindow.webContents.setUserAgent(cleanUa);
    } catch {
      // ignore
    }
  });

  mainWindow.on('close', () => {
    flushPersistentSessionData();
  });

  mainWindow.on('closed', () => {
    flushPersistentSessionData();
    mainWindow = null;
  });
}

// Ensure single instance lock
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  });
}

let isFlushingBeforeQuit = false;

app.on('before-quit', (event) => {
  flushPersistentSessionData();
  if (localServer) {
    try {
      localServer.close();
    } catch {
      // ignore
    }
    localServer = null;
  }
  if (!isFlushingBeforeQuit) {
    isFlushingBeforeQuit = true;
    event.preventDefault();
    setTimeout(() => {
      flushPersistentSessionData();
      app.quit();
    }, 150);
  }
});

app.on('window-all-closed', () => {
  flushPersistentSessionData();
  if (localServer) {
    try {
      localServer.close();
    } catch {
      // ignore
    }
    localServer = null;
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
