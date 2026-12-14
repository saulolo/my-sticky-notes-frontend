import type { Note } from '../core/domain/note'
import type {
  DockSide,
  HourFormat,
  TextSize,
  ThemeId,
  WindowState
} from '../core/domain/window-prefs'
import type { ExportResult } from '../main/export-notes'
import type { ExternalLinkKey } from '../main/external-links'

/** API que el preload expone al renderer como `window.stickyApi`. */
export interface StickyApi {
  loadNote(): Promise<Note>
  saveNote(note: Note): Promise<void>
  getWindowPrefs(): Promise<WindowState>
  setPinned(pinned: boolean): Promise<void>
  setCollapsed(collapsed: boolean): Promise<void>
  /** Siempre encima de las demás ventanas (libre o anclada). Se guarda. */
  setAlwaysOnTop(alwaysOnTop: boolean): Promise<void>
  /** Aviso sonoro por hora (SPEC 11). Se guarda. */
  setHourAlerts(hourAlerts: boolean): Promise<void>
  /** Tema de la nota (SPEC 17). Se guarda. */
  setTheme(theme: ThemeId): Promise<void>
  /** Preguntar antes de borrar tareas, subtareas y la nota del día (SPEC 17). Se guarda. */
  setConfirmDelete(confirmDelete: boolean): Promise<void>
  /** Tamaño del texto del contenido (SPEC 17). Se guarda. */
  setTextSize(textSize: TextSize): Promise<void>
  /** Iniciar con Windows (SPEC 17). Se guarda. */
  setLaunchAtLogin(launchAtLogin: boolean): Promise<void>
  /** Formato de hora 24 h / 12 h (SPEC 17). Se guarda. */
  setHourFormat(hourFormat: HourFormat): Promise<void>
  /** Opacidad de la ventana en % (30 a 100, de 5 en 5; SPEC 17). Se aplica y se guarda. */
  setOpacity(opacity: number): void
  /** Volumen del aviso por hora en % (0 a 100, de 5 en 5; SPEC 17). Se guarda. */
  setAlertVolume(alertVolume: number): Promise<void>
  /** "Tic" al marcar una tarea o subtarea (SPEC 17). Se guarda. */
  setCheckSound(checkSound: boolean): Promise<void>
  /** Celebración al completar el día (SPEC 17). Se guarda. */
  setCelebrate(celebrate: boolean): Promise<void>
  /** Borde al que se ancla la nota fijada (SPEC 17). Se guarda. */
  setDockSide(dockSide: DockSide): Promise<void>
  /** Icono en la bandeja del sistema y fuera de la barra de tareas (SPEC 17). Se guarda. */
  setTrayMode(trayMode: boolean): Promise<void>
  /**
   * Empieza a cambiar el alto (bordes `top`/`bottom`, `pos` = `screenY`) o el ancho (`left`/`right`,
   * `pos` = `screenX`) arrastrando el borde `edge`. Coordenadas en DIP.
   */
  resizeStart(edge: 'top' | 'bottom' | 'left' | 'right', pos: number): void
  resizeMove(pos: number): void
  /** Termina el arrastre y guarda el alto o el ancho. */
  resizeEnd(): void
  /** Avisa cuando la ventana se ancla (fijar) o se desancla (desfijar). */
  onDockedChange(listener: (docked: boolean) => void): void
  /** Muestra la notificación de Windows del aviso por hora (silenciosa). */
  notifyAlert(message: { title: string; body: string }): void
  /** Clic en la notificación: la nota ya está al frente; el renderer pasa a Hoy y expande. */
  onOpenToday(listener: () => void): void
  /** "Salir" desde la bandeja (SPEC 17): el renderer guarda y llama a `close()`. */
  onRequestQuit(listener: () => void): void
  /** Minimiza la ventana a la barra de tareas. No guarda nada. */
  minimize(): void
  /** Sale de la app. El llamador debe hacer flush de la nota antes. */
  close(): Promise<void>
  /** Abre fuera de la app (correo o navegador) un enlace del "Acerca de", por clave. */
  openLink(key: ExternalLinkKey): void
  /** "Exportar notas" (SPEC 17): diálogo Guardar y copia de note.json. Hacer flush antes. */
  exportNotes(): Promise<ExportResult>
  /** "Abrir carpeta de datos" (SPEC 17): la carpeta de note.json en el Explorador. */
  openDataFolder(): void
}
