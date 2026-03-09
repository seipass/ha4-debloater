const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('node:path')
const { exec } = require('node:child_process')
const os = require('node:os')

const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 1000,
    minHeight: 600,
    title: 'Ha4 Debloater',
    icon: path.join(__dirname, 'build', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#0d1117',
      symbolColor: '#58a6ff',
      height: 36
    },
    backgroundColor: '#0d1117'
  })

  mainWindow.loadFile('index.html')
}

// IPC Handlers
ipcMain.handle('check-admin', async () => {
  return new Promise((resolve) => {
    exec('net session', (error, stdout, stderr) => {
      resolve(error ? false : true)
    })
  })
})

ipcMain.handle('get-sys-stats', () => {
  return {
    cpu: os.cpus()[0].model,
    ramTotal: (os.totalmem() / 1024 / 1024 / 1024).toFixed(2),
    ramFree: (os.freemem() / 1024 / 1024 / 1024).toFixed(2),
    osVer: os.release()
  }
})

ipcMain.handle('run-powershell', async (event, script) => {
  return new Promise((resolve, reject) => {
    // using powershell -EncodedCommand to avoid quote escaping issues
    const encodedCommand = Buffer.from(script, 'utf16le').toString('base64');
    exec(`powershell -NoProfile -ExecutionPolicy Bypass -EncodedCommand ${encodedCommand}`, (error, stdout, stderr) => {
      if (error) {
         resolve({ success: false, error: error.message, stderr })
      } else {
         resolve({ success: true, output: stdout })
      }
    })
  })
})

app.whenReady().then(() => {
  // Check for Admin early
  exec('net session', (error, stdout, stderr) => {
    const isAdmin = !error
    if (isAdmin) {
      createWindow()
    } else {
      // Prompt for UAC elevation and relaunch
      const appPath = app.getPath('exe'); 
      const appArgs = process.argv.slice(1).map(arg => `"${arg}"`).join(' ')
      
      const psCommand = `Start-Process -FilePath "${appPath}" ${appArgs ? `-ArgumentList '${appArgs}'` : ''} -Verb RunAs`
      const encodedCommand = Buffer.from(psCommand, 'utf16le').toString('base64');
      
      exec(`powershell -NoProfile -ExecutionPolicy Bypass -EncodedCommand ${encodedCommand}`, () => {
         // Quit the current non-elevated instance
         app.quit()
      })
    }
  })
  
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
