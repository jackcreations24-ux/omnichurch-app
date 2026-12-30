const { contextBridge } = require('electron');

// Safely expose desktop runtime detection to the renderer without exposing Node APIs
contextBridge.exposeInMainWorld('omnichurchPlatform', {
  isElectron: true,
  platform: process.platform,
});
