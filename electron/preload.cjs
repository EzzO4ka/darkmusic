const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('darkMusicDesktopStorage', {
  isDesktopApp: true,
  readProfile: () => ipcRenderer.invoke('darkmusic:read-profile'),
  writeProfile: (payload) => ipcRenderer.invoke('darkmusic:write-profile', payload),
  setAppIcon: (iconId) => ipcRenderer.invoke('darkmusic:set-app-icon', iconId)
});
