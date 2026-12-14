import { app, shell, BrowserWindow } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { dayKey } from '../core/domain/day'
import { APP_ID } from './app-identity'
import { userDataDir } from './app-paths'
import { syncAutoLaunch } from './auto-launch'
import { registerIpc } from './ipc'
import { createTrayController } from './tray'
import { JsonNoteRepository } from './json-note-repository'
import { WindowControls } from './window-controls'

// Carpeta de datos fijada antes de leer note.json: instalada y desarrollo no comparten notas.
const dataDir = userDataDir({
  isPackaged: app.isPackaged,
  argv: process.argv,
  appData: app.getPath('appData')
})
if (dataDir) app.setPath('userData', dataDir)

// Una sola instancia por carpeta de datos (el bloqueo depende de `userData`): la segunda se
// cierra y la primera trae su ventana al frente. Dev e instalada pueden correr a la vez.
const isPrimaryInstance = app.requestSingleInstanceLock()
if (!isPrimaryInstance) {
  app.quit()
} else {
  // También si estaba oculta en la bandeja (SPEC 17).
  app.on('second-instance', () => {
    const window = BrowserWindow.getAllWindows()[0]
    if (!window) return
    if (window.isMinimized()) window.restore()
    window.show()
    window.focus()
  })
}

let repository: JsonNoteRepository | null = null
let controls: WindowControls | null = null

function createWindow(windowControls: WindowControls): void {
  const mainWindow = new BrowserWindow({
    ...windowControls.windowOptions(),
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      // Aviso por hora (SPEC 11): temporizador puntual con la ventana minimizada u oculta y mp3
      // sin gesto del usuario.
      backgroundThrottling: false,
      autoplayPolicy: 'no-user-gesture-required'
    }
  })
  windowControls.attach(mainWindow)

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // Anclada, con su tema y su tamaño de texto desde el primer cuadro: el renderer lee `?docked=1`,
  // `?theme=`, `?textSize=` y `?hourFormat=` antes de pintar (SPEC 17: sin destello de Oscuro ni
  // salto al abrir).
  const query: Record<string, string> = {
    theme: windowControls.getPrefs().theme ?? 'dark',
    textSize: windowControls.getPrefs().textSize ?? 'normal',
    hourFormat: windowControls.getPrefs().hourFormat ?? '24h',
    dockSide: windowControls.getPrefs().dockSide ?? 'right',
    ...(windowControls.docked ? { docked: '1' } : {})
  }
  // HMR en desarrollo (electron-vite); en producción se carga el HTML local.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    const url = new URL(process.env['ELECTRON_RENDERER_URL'])
    for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value)
    mainWindow.loadURL(url.toString())
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'), { query })
  }
}

app.whenReady().then(async () => {
  if (!isPrimaryInstance) return
  electronApp.setAppUserModelId(APP_ID)

  // F12 abre DevTools en desarrollo; se ignora Ctrl+R en producción.
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  repository = new JsonNoteRepository(join(app.getPath('userData'), 'note.json'), () =>
    dayKey(new Date())
  )
  const stored = await repository.load()
  // Inicio con Windows (SPEC 17): se sincroniza al arrancar y al cambiar el ajuste; Fijar ya no lo toca.
  const launchContext = {
    env: process.env,
    argv: process.argv,
    execPath: process.execPath,
    isPackaged: app.isPackaged
  }
  const syncLaunch = (launchAtLogin: boolean): void => {
    try {
      syncAutoLaunch(app, launchAtLogin, launchContext)
    } catch (error) {
      console.error('No se pudo actualizar el inicio automático', error)
    }
  }
  syncLaunch(stored.window.launchAtLogin ?? stored.window.pinned)
  const windowControls = new WindowControls(repository, stored.window, syncLaunch)
  controls = windowControls
  registerIpc(repository, windowControls, icon)

  // Bandeja del sistema (SPEC 17): icono junto al reloj mientras el ajuste está encendido.
  const tray = createTrayController(icon, {
    onToggle: () => windowControls.toggleVisible(),
    onShow: () => windowControls.show(),
    onQuit: () => windowControls.requestQuit(() => app.quit())
  })
  windowControls.onTrayModeChange = (on) => tray.setEnabled(on)
  tray.setEnabled(windowControls.trayMode)

  createWindow(windowControls)

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow(windowControls)
  })
})

// Antes de salir, guarda la posición y espera a que terminen las escrituras de note.json.
let quitting = false
app.on('before-quit', (event) => {
  if (quitting || !repository) return
  event.preventDefault()
  quitting = true
  controls?.persistPosition()
  void repository.flush().finally(() => app.quit())
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
