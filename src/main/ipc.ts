import { join } from 'node:path'
import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron'
import { dayKey } from '../core/domain/day'
import type { Note } from '../core/domain/note'
import {
  isAlertVolume,
  isDockSide,
  isHourFormat,
  isOpacity,
  isTextSize,
  isThemeId,
  type DockSide,
  type HourFormat,
  type TextSize,
  type ThemeId,
  type WindowState
} from '../core/domain/window-prefs'
import { parseAlertPayload, showAlertNotification } from './alert-notification'
import { exportFileName, type ExportResult } from './export-notes'
import { externalLinkUrl } from './external-links'
import type { JsonNoteRepository } from './json-note-repository'
import type { ResizeEdge, WindowControls } from './window-controls'

export const IPC = {
  noteLoad: 'note:load',
  noteSave: 'note:save',
  windowGetPrefs: 'window:get-prefs',
  windowSetPinned: 'window:set-pinned',
  windowSetCollapsed: 'window:set-collapsed',
  windowSetAlwaysOnTop: 'window:set-always-on-top',
  windowSetHourAlerts: 'window:set-hour-alerts',
  windowSetTheme: 'window:set-theme',
  windowSetConfirmDelete: 'window:set-confirm-delete',
  windowSetTextSize: 'window:set-text-size',
  windowSetLaunchAtLogin: 'window:set-launch-at-login',
  windowSetHourFormat: 'window:set-hour-format',
  windowSetOpacity: 'window:set-opacity',
  windowSetAlertVolume: 'window:set-alert-volume',
  windowSetCheckSound: 'window:set-check-sound',
  windowSetCelebrate: 'window:set-celebrate',
  windowSetDockSide: 'window:set-dock-side',
  windowSetTrayMode: 'window:set-tray-mode',
  windowResizeStart: 'window:resize-start',
  windowResizeMove: 'window:resize-move',
  windowResizeEnd: 'window:resize-end',
  windowMinimize: 'window:minimize',
  alertNotify: 'alert:notify',
  windowClose: 'window:close',
  appOpenLink: 'app:open-link',
  appExportNotes: 'app:export-notes',
  appOpenDataFolder: 'app:open-data-folder'
} as const

function assertBoolean(value: unknown): boolean {
  if (typeof value !== 'boolean') throw new Error('Se esperaba un booleano')
  return value
}

function assertTheme(value: unknown): ThemeId {
  if (!isThemeId(value)) throw new Error('Tema desconocido')
  return value
}

function assertTextSize(value: unknown): TextSize {
  if (!isTextSize(value)) throw new Error('Se esperaba "small", "normal" o "large"')
  return value
}

function assertHourFormat(value: unknown): HourFormat {
  if (!isHourFormat(value)) throw new Error('Se esperaba "24h" o "12h"')
  return value
}

function assertAlertVolume(value: unknown): number {
  if (!isAlertVolume(value)) throw new Error('Se esperaba un volumen de 0 a 100, de 5 en 5')
  return value
}

function assertDockSide(value: unknown): DockSide {
  if (!isDockSide(value)) throw new Error('Se esperaba "left" o "right"')
  return value
}

function assertScreenPos(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('Se esperaba un número')
  return value
}

function assertEdge(value: unknown): ResizeEdge {
  if (value !== 'top' && value !== 'bottom' && value !== 'left' && value !== 'right') {
    throw new Error('Se esperaba "top", "bottom", "left" o "right"')
  }
  return value
}

export function registerIpc(
  repository: JsonNoteRepository,
  controls: WindowControls,
  icon: string
): void {
  ipcMain.handle(IPC.noteLoad, async (): Promise<Note> => (await repository.load()).note)
  ipcMain.handle(IPC.noteSave, (_event, note: Note): Promise<void> => repository.saveNote(note))

  ipcMain.handle(IPC.windowGetPrefs, (): WindowState => controls.getPrefs())
  ipcMain.handle(IPC.windowSetPinned, (_event, pinned: unknown): void =>
    controls.setPinned(assertBoolean(pinned))
  )
  ipcMain.handle(IPC.windowSetCollapsed, (_event, collapsed: unknown): void =>
    controls.setCollapsed(assertBoolean(collapsed))
  )
  ipcMain.handle(IPC.windowSetAlwaysOnTop, (_event, alwaysOnTop: unknown): void =>
    controls.setAlwaysOnTop(assertBoolean(alwaysOnTop))
  )
  ipcMain.handle(IPC.windowSetHourAlerts, (_event, hourAlerts: unknown): void =>
    controls.setHourAlerts(assertBoolean(hourAlerts))
  )
  // Ajustes del panel de Configuración (SPEC 17).
  ipcMain.handle(IPC.windowSetTheme, (_event, theme: unknown): void =>
    controls.setTheme(assertTheme(theme))
  )
  ipcMain.handle(IPC.windowSetConfirmDelete, (_event, confirmDelete: unknown): void =>
    controls.setConfirmDelete(assertBoolean(confirmDelete))
  )
  ipcMain.handle(IPC.windowSetTextSize, (_event, textSize: unknown): void =>
    controls.setTextSize(assertTextSize(textSize))
  )
  ipcMain.handle(IPC.windowSetLaunchAtLogin, (_event, launchAtLogin: unknown): void =>
    controls.setLaunchAtLogin(assertBoolean(launchAtLogin))
  )
  // Añadidos durante la implementación de SPEC 17.
  ipcMain.handle(IPC.windowSetHourFormat, (_event, hourFormat: unknown): void =>
    controls.setHourFormat(assertHourFormat(hourFormat))
  )
  ipcMain.handle(IPC.windowSetAlertVolume, (_event, alertVolume: unknown): void =>
    controls.setAlertVolume(assertAlertVolume(alertVolume))
  )
  ipcMain.handle(IPC.windowSetCheckSound, (_event, checkSound: unknown): void =>
    controls.setCheckSound(assertBoolean(checkSound))
  )
  ipcMain.handle(IPC.windowSetCelebrate, (_event, celebrate: unknown): void =>
    controls.setCelebrate(assertBoolean(celebrate))
  )
  ipcMain.handle(IPC.windowSetDockSide, (_event, dockSide: unknown): void =>
    controls.setDockSide(assertDockSide(dockSide))
  )
  ipcMain.handle(IPC.windowSetTrayMode, (_event, trayMode: unknown): void =>
    controls.setTrayMode(assertBoolean(trayMode))
  )
  // Opacidad: un mensaje por paso mientras se arrastra la barra; uno inválido se ignora.
  ipcMain.on(IPC.windowSetOpacity, (_event, opacity: unknown): void => {
    if (isOpacity(opacity)) controls.setOpacity(opacity)
  })
  // "Exportar notas" (SPEC 17): diálogo Guardar de Windows y copia exacta de note.json. El
  // renderer ya hizo flush de la nota; el repositorio espera sus escrituras antes de copiar.
  ipcMain.handle(IPC.appExportNotes, async (event): Promise<ExportResult> => {
    const owner = BrowserWindow.fromWebContents(event.sender)
    const options = {
      title: 'Exportar notas',
      defaultPath: join(app.getPath('documents'), exportFileName(dayKey(new Date()))),
      filters: [{ name: 'JSON', extensions: ['json'] }]
    }
    const { canceled, filePath } = owner
      ? await dialog.showSaveDialog(owner, options)
      : await dialog.showSaveDialog(options)
    if (canceled || !filePath) return 'cancelled'
    try {
      await repository.exportTo(filePath)
      return 'saved'
    } catch (error) {
      console.error('No se pudieron exportar las notas', error)
      return 'failed'
    }
  })
  // "Abrir carpeta de datos" (SPEC 17): la carpeta de note.json en el Explorador.
  ipcMain.on(IPC.appOpenDataFolder, (): void => {
    void shell.openPath(app.getPath('userData')).then((message) => {
      if (message) console.error('No se pudo abrir la carpeta de datos', message)
    })
  })
  // Arrastre de los bordes: mensajes sin respuesta (uno por pointermove). La coordenada es
  // `screenY` en los bordes de arriba/abajo y `screenX` en los laterales.
  ipcMain.on(IPC.windowResizeStart, (_event, edge: unknown, pos: unknown): void =>
    controls.startResize(assertEdge(edge), assertScreenPos(pos))
  )
  ipcMain.on(IPC.windowResizeMove, (_event, pos: unknown): void =>
    controls.moveResize(assertScreenPos(pos))
  )
  ipcMain.on(IPC.windowResizeEnd, (): void => controls.endResize())
  ipcMain.on(IPC.windowMinimize, (): void => controls.minimize())
  // Aviso por hora: toast silencioso; el clic trae la nota al frente en Hoy.
  ipcMain.on(IPC.alertNotify, (_event, payload: unknown): void =>
    showAlertNotification(parseAlertPayload(payload), icon, () => controls.reveal())
  )
  // El renderer ya hizo flush de la nota. Antes de salir, `before-quit` espera las escrituras.
  ipcMain.handle(IPC.windowClose, (): void => app.quit())
  // "Acerca de": el renderer manda una clave; solo se abren las URLs de EXTERNAL_LINKS.
  ipcMain.on(IPC.appOpenLink, (_event, key: unknown): void => {
    const url = externalLinkUrl(key)
    if (url) void shell.openExternal(url)
  })
}
