import { contextBridge, ipcRenderer } from 'electron'
import type { Note } from '../core/domain/note'
import type { StickyApi } from './api'

const stickyApi: StickyApi = {
  loadNote: () => ipcRenderer.invoke('note:load'),
  saveNote: (note: Note) => ipcRenderer.invoke('note:save', note),
  getWindowPrefs: () => ipcRenderer.invoke('window:get-prefs'),
  setPinned: (pinned: boolean) => ipcRenderer.invoke('window:set-pinned', pinned),
  setCollapsed: (collapsed: boolean) => ipcRenderer.invoke('window:set-collapsed', collapsed),
  setAlwaysOnTop: (alwaysOnTop: boolean) =>
    ipcRenderer.invoke('window:set-always-on-top', alwaysOnTop),
  setHourAlerts: (hourAlerts: boolean) => ipcRenderer.invoke('window:set-hour-alerts', hourAlerts),
  setTheme: (theme) => ipcRenderer.invoke('window:set-theme', theme),
  setConfirmDelete: (confirmDelete) =>
    ipcRenderer.invoke('window:set-confirm-delete', confirmDelete),
  setTextSize: (textSize) => ipcRenderer.invoke('window:set-text-size', textSize),
  setLaunchAtLogin: (launchAtLogin) =>
    ipcRenderer.invoke('window:set-launch-at-login', launchAtLogin),
  setHourFormat: (hourFormat) => ipcRenderer.invoke('window:set-hour-format', hourFormat),
  setOpacity: (opacity) => ipcRenderer.send('window:set-opacity', opacity),
  setAlertVolume: (alertVolume) => ipcRenderer.invoke('window:set-alert-volume', alertVolume),
  setCheckSound: (checkSound) => ipcRenderer.invoke('window:set-check-sound', checkSound),
  setCelebrate: (celebrate) => ipcRenderer.invoke('window:set-celebrate', celebrate),
  setDockSide: (dockSide) => ipcRenderer.invoke('window:set-dock-side', dockSide),
  setTrayMode: (trayMode) => ipcRenderer.invoke('window:set-tray-mode', trayMode),
  resizeStart: (edge, pos) => ipcRenderer.send('window:resize-start', edge, pos),
  resizeMove: (pos) => ipcRenderer.send('window:resize-move', pos),
  resizeEnd: () => ipcRenderer.send('window:resize-end'),
  onDockedChange: (listener) => {
    ipcRenderer.on('window:docked', (_event, docked: boolean) => listener(docked))
  },
  notifyAlert: (message) => ipcRenderer.send('alert:notify', message),
  onRequestQuit: (listener) => {
    ipcRenderer.on('app:request-quit', () => listener())
  },
  onOpenToday: (listener) => {
    ipcRenderer.on('alert:open-today', () => listener())
  },
  minimize: () => ipcRenderer.send('window:minimize'),
  close: () => ipcRenderer.invoke('window:close'),
  openLink: (key) => ipcRenderer.send('app:open-link', key),
  exportNotes: () => ipcRenderer.invoke('app:export-notes'),
  openDataFolder: () => ipcRenderer.send('app:open-data-folder')
}

contextBridge.exposeInMainWorld('stickyApi', stickyApi)
