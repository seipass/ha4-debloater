const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  runPowershell: (script) => ipcRenderer.invoke('run-powershell', script),
  checkAdmin: () => ipcRenderer.invoke('check-admin'),
  getSysStats: () => ipcRenderer.invoke('get-sys-stats')
})
