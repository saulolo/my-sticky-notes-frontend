import type { Note } from './note'

/** Temas de la nota (SPEC 17), en el orden de la lista de Apariencia. `system` sigue a Windows. */
export const THEME_IDS = [
  'system',
  'dark',
  'light',
  'gold',
  'ember',
  'intellij-dark',
  'intellij-gold',
  'nebula',
  'nord',
  'graphite',
  'solarized-light',
  'arcade'
] as const

export type ThemeId = (typeof THEME_IDS)[number]

/** Tamaño del texto de tareas, subtareas, fila de añadir y nota del día (SPEC 17). */
export const TEXT_SIZES = ['small', 'normal', 'large'] as const

export type TextSize = (typeof TEXT_SIZES)[number]

/** Formato de las horas (SPEC 17, añadido): 24 h = `14`, 12 h = `2 p. m.`. */
export const HOUR_FORMATS = ['24h', '12h'] as const

export type HourFormat = (typeof HOUR_FORMATS)[number]

/** Opacidad de la ventana en % (SPEC 17, añadido): de 30 a 100 en pasos de 5. */
export const MIN_OPACITY = 30
export const MAX_OPACITY = 100

/** Paso de la barra de opacidad y de la perilla de volumen, en %. */
export const PERCENT_STEP = 5

/** Borde al que se ancla la nota fijada (SPEC 17, añadido). */
export const DOCK_SIDES = ['left', 'right'] as const

export type DockSide = (typeof DOCK_SIDES)[number]

export function isDockSide(value: unknown): value is DockSide {
  return value === 'left' || value === 'right'
}

export function isHourFormat(value: unknown): value is HourFormat {
  return typeof value === 'string' && (HOUR_FORMATS as readonly string[]).includes(value)
}

/** Entero múltiplo de 5 entre `min` y 100. */
function isStepPercent(value: unknown, min: number): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= min &&
    value <= MAX_OPACITY &&
    value % PERCENT_STEP === 0
  )
}

/** Opacidad válida: 30, 35 … 100. */
export function isOpacity(value: unknown): value is number {
  return isStepPercent(value, MIN_OPACITY)
}

/** Volumen del aviso válido: 0, 5 … 100. */
export function isAlertVolume(value: unknown): value is number {
  return isStepPercent(value, 0)
}

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && (THEME_IDS as readonly string[]).includes(value)
}

export function isTextSize(value: unknown): value is TextSize {
  return typeof value === 'string' && (TEXT_SIZES as readonly string[]).includes(value)
}

export interface WindowPrefs {
  /** Fijada = anclada al borde derecho del monitor de anclaje (ya no es "siempre encima"). */
  pinned: boolean
  /** Solo la cabecera. */
  collapsed: boolean
  /** null = centrar en la pantalla principal. */
  x: number | null
  y: number | null
  /** Alto libre de la nota, sin márgenes. null = alto por defecto. */
  height: number | null
  /** Ancho libre de la nota, sin márgenes. null = ancho por defecto (360). Anclada siempre mide 308. */
  width: number | null
  /** Siempre encima de las demás ventanas. Independiente de `pinned` (libre o anclada). */
  alwaysOnTop: boolean
  /** Aviso sonoro y notificación a cada hora en punto con tareas pendientes de esa hora (SPEC 11). */
  hourAlerts: boolean
  /** SPEC 17. Ausente = 'dark'. */
  theme?: ThemeId
  /** SPEC 17. Preguntar antes de borrar tareas, subtareas y la nota del día. Ausente = false. */
  confirmDelete?: boolean
  /** SPEC 17. Ausente = 'normal'. */
  textSize?: TextSize
  /** SPEC 17. Ausente = valor de `pinned` (antes el inicio con Windows seguía a Fijar). */
  launchAtLogin?: boolean
  /** SPEC 17 (añadido). Formato de las horas. Ausente = '24h'. */
  hourFormat?: HourFormat
  /** SPEC 17 (añadido). Opacidad de la ventana en % (30 a 100, de 5 en 5). Ausente = 100. */
  opacity?: number
  /** SPEC 17 (añadido). Volumen del aviso por hora en % (0 a 100, de 5 en 5). Ausente = 100. */
  alertVolume?: number
  /** SPEC 17 (añadido). "Tic" al marcar una tarea o subtarea. Ausente = false. */
  checkSound?: boolean
  /** SPEC 17 (añadido). Celebración al completar el día. Ausente = true. */
  celebrate?: boolean
  /** SPEC 17 (añadido). Borde al que se ancla la nota fijada. Ausente = 'right'. */
  dockSide?: DockSide
  /** SPEC 17 (añadido). Icono en la bandeja del sistema y fuera de la barra de tareas. Ausente = false. */
  trayMode?: boolean
}

/** Lo que el renderer recibe de `window:get-prefs`: preferencias + si está anclada (fijada = anclada). */
export type WindowState = WindowPrefs & { docked: boolean }

/** Alto mínimo de la nota (sin márgenes), libre o anclada. */
export const MIN_NOTE_HEIGHT = 300

/** Ancho mínimo de la nota libre (sin márgenes): el ancho de la anclada, cabe la cabecera. */
export const MIN_NOTE_WIDTH = 308

export const DEFAULT_WINDOW_PREFS: WindowPrefs = {
  pinned: false,
  collapsed: false,
  x: null,
  y: null,
  height: null,
  width: null,
  alwaysOnTop: false,
  hourAlerts: false,
  theme: 'dark',
  confirmDelete: false,
  textSize: 'normal',
  launchAtLogin: false,
  hourFormat: '24h',
  opacity: 100,
  alertVolume: 100,
  checkSound: false,
  celebrate: true,
  dockSide: 'right',
  trayMode: false
}

/**
 * Formato del archivo en disco. La v1 (una sola lista `note.tasks`) y la v2 (listas ordenadas
 * por hora al mostrar) se migran al leer; v3 = orden manual (el del arreglo de cada día).
 */
export interface StoredData {
  version: 3
  note: Note
  window: WindowPrefs
}
