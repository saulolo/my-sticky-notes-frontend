import type { DayKey } from './day'
import {
  isValidHour,
  TEMPLATE_NAME_MAX,
  type Note,
  type Subtask,
  type Task,
  type TemplateGroup
} from './note'
import { tasksByHour } from './note-operations'
import {
  isTextSize,
  isHourFormat,
  isOpacity,
  isAlertVolume,
  isDockSide,
  isThemeId,
  MIN_NOTE_HEIGHT,
  MIN_NOTE_WIDTH,
  type StoredData,
  type WindowPrefs
} from './window-prefs'

type Obj = Record<string, unknown>

function isObj(value: unknown): value is Obj {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isSubtask(value: unknown): value is Subtask {
  return (
    isObj(value) &&
    typeof value.id === 'string' &&
    typeof value.text === 'string' &&
    value.text.trim() !== '' &&
    typeof value.done === 'boolean'
  )
}

function isTask(value: unknown): value is Task {
  return (
    isObj(value) &&
    typeof value.id === 'string' &&
    isValidHour(value.hour) &&
    typeof value.text === 'string' &&
    value.text.trim() !== '' &&
    typeof value.done === 'boolean' &&
    typeof value.createdAt === 'string' &&
    (value.collapsed === undefined || typeof value.collapsed === 'boolean') &&
    Array.isArray(value.subtasks) &&
    value.subtasks.every(isSubtask)
  )
}

const isTaskList = (value: unknown): value is Task[] => Array.isArray(value) && value.every(isTask)

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/

/**
 * Nota v2/v3: `days` es un objeto `DayKey → Task[]`; `lastCarryOver` es opcional (`YYYY-MM-DD`).
 * Otras claves (p. ej. un `title` viejo) se ignoran. */
export function isNote(value: unknown): value is Note {
  return (
    isObj(value) &&
    isObj(value.days) &&
    Object.entries(value.days).every(([day, tasks]) => DAY_KEY.test(day) && isTaskList(tasks)) &&
    // Solo la ausencia es válida: `null` u otro valor invalida el archivo.
    (value.lastCarryOver === undefined ||
      (typeof value.lastCarryOver === 'string' && DAY_KEY.test(value.lastCarryOver))) &&
    // SPEC 12: solo la ausencia es válida; `null` u otro valor invalida el archivo.
    (value.templates === undefined ||
      (Array.isArray(value.templates) && value.templates.every(isTemplateGroup))) &&
    // SPEC 13: solo la ausencia es válida; `null`, un array u otro valor invalidan el archivo.
    (value.dayNotes === undefined || isDayNotes(value.dayNotes)) &&
    // SPEC 16: solo la ausencia es válida; `null` u otro valor invalidan el archivo.
    (value.collapsedDayNotes === undefined ||
      isCollapsedDayNotes(value.collapsedDayNotes, value.dayNotes))
  )
}

/**
 * `collapsedDayNotes` (SPEC 16): array de `DayKey` sin duplicados, cada uno con nota en
 * `dayNotes`.
 */
function isCollapsedDayNotes(value: unknown, dayNotes: unknown): value is DayKey[] {
  return (
    Array.isArray(value) &&
    value.every(
      (day, i) =>
        typeof day === 'string' &&
        DAY_KEY.test(day) &&
        value.indexOf(day) === i &&
        isObj(dayNotes) &&
        typeof dayNotes[day] === 'string'
    )
  )
}

/** `dayNotes` (SPEC 13): objeto plano `DayKey → string` no vacío. */
function isDayNotes(value: unknown): value is Record<DayKey, string> {
  return (
    isObj(value) &&
    Object.entries(value).every(
      ([day, html]) => DAY_KEY.test(day) && typeof html === 'string' && html !== ''
    )
  )
}

function isTemplateGroup(value: unknown): value is TemplateGroup {
  return (
    isObj(value) &&
    typeof value.id === 'string' &&
    value.id !== '' &&
    typeof value.name === 'string' &&
    value.name.trim() !== '' &&
    value.name === value.name.trim() &&
    value.name.length <= TEMPLATE_NAME_MAX &&
    isTaskList(value.tasks) &&
    (value.collapsed === undefined || typeof value.collapsed === 'boolean')
  )
}

/** Nota v1: una sola lista `tasks`. */
interface NoteV1 {
  title: string
  tasks: Task[]
}

function isNoteV1(value: unknown): value is NoteV1 {
  return isObj(value) && typeof value.title === 'string' && isTaskList(value.tasks)
}

function sortDaysByHour(days: Record<DayKey, Task[]>): Record<DayKey, Task[]> {
  const sorted: Record<DayKey, Task[]> = {}
  for (const day of Object.keys(days)) sorted[day] = tasksByHour(days[day])
  return sorted
}

const isCoordinate = (value: unknown): boolean =>
  value === null || (typeof value === 'number' && Number.isFinite(value))

const isNoteHeight = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= MIN_NOTE_HEIGHT

const isNoteWidth = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= MIN_NOTE_WIDTH

/**
 * Preferencias de ventana. `height` es opcional (un archivo de la SPEC 03 no lo tiene): si falta
 * vale `null`; `width` igual (SPEC 09). `alwaysOnTop` también (un archivo de la SPEC 04 no lo tiene): si falta vale `false`; `hourAlerts` igual (SPEC 11).
 * SPEC 17: `theme`, `confirmDelete`, `textSize` y `launchAtLogin` se resuelven siempre (ausente =
 * 'dark', false, 'normal' y el valor de `pinned`); `hourFormat`, `opacity` y `alertVolume` también
 * (ausente = '24h', 100 y 100), y `checkSound`, `celebrate`, `dockSide` y `trayMode` (ausente = false,
 * true, 'right' y false).
 * Se devuelve un objeto nuevo con solo las claves conocidas.
 */
function parseWindowPrefs(value: unknown): WindowPrefs | null {
  if (
    !isObj(value) ||
    typeof value.pinned !== 'boolean' ||
    typeof value.collapsed !== 'boolean' ||
    !isCoordinate(value.x) ||
    !isCoordinate(value.y)
  ) {
    return null
  }
  const height = value.height ?? null
  if (height !== null && !isNoteHeight(height)) return null
  const width = value.width ?? null
  if (width !== null && !isNoteWidth(width)) return null
  // Solo la ausencia vale `false`: `null` u otro tipo invalidan el archivo.
  const alwaysOnTop = value.alwaysOnTop === undefined ? false : value.alwaysOnTop
  if (typeof alwaysOnTop !== 'boolean') return null
  const hourAlerts = value.hourAlerts === undefined ? false : value.hourAlerts
  if (typeof hourAlerts !== 'boolean') return null
  // SPEC 17: ausentes toman su valor por defecto; `launchAtLogin` el de `pinned` (antes el
  // inicio con Windows seguía a Fijar). Presentes deben ser del tipo exacto.
  const theme = value.theme === undefined ? 'dark' : value.theme
  if (!isThemeId(theme)) return null
  const confirmDelete = value.confirmDelete === undefined ? false : value.confirmDelete
  if (typeof confirmDelete !== 'boolean') return null
  const textSize = value.textSize === undefined ? 'normal' : value.textSize
  if (!isTextSize(textSize)) return null
  const launchAtLogin = value.launchAtLogin === undefined ? value.pinned : value.launchAtLogin
  if (typeof launchAtLogin !== 'boolean') return null
  const hourFormat = value.hourFormat === undefined ? '24h' : value.hourFormat
  if (!isHourFormat(hourFormat)) return null
  const opacity = value.opacity === undefined ? 100 : value.opacity
  if (!isOpacity(opacity)) return null
  const alertVolume = value.alertVolume === undefined ? 100 : value.alertVolume
  if (!isAlertVolume(alertVolume)) return null
  const checkSound = value.checkSound === undefined ? false : value.checkSound
  if (typeof checkSound !== 'boolean') return null
  const celebrate = value.celebrate === undefined ? true : value.celebrate
  if (typeof celebrate !== 'boolean') return null
  const dockSide = value.dockSide === undefined ? 'right' : value.dockSide
  if (!isDockSide(dockSide)) return null
  const trayMode = value.trayMode === undefined ? false : value.trayMode
  if (typeof trayMode !== 'boolean') return null
  return {
    pinned: value.pinned,
    collapsed: value.collapsed,
    x: value.x as number | null,
    y: value.y as number | null,
    height,
    width,
    alwaysOnTop,
    hourAlerts,
    theme,
    confirmDelete,
    textSize,
    launchAtLogin,
    hourFormat,
    opacity,
    alertVolume,
    checkSound,
    celebrate,
    dockSide,
    trayMode
  }
}

/**
 * Valida `StoredData` v1, v2 o v3 y devuelve siempre v3; si no es válido, `null`.
 * - v3: se devuelve `note.days` en el orden guardado (orden manual, sin reordenar), más
 *   `lastCarryOver`, `templates` (SPEC 12), `dayNotes` (SPEC 13) y `collapsedDayNotes` (SPEC 16)
 *   si están.
 * - v2: igual, pero cada lista se ordena por hora una sola vez (migración SPEC 08).
 * - v1: se valida con las reglas estrictas, sus tareas pasan a `note.days[today]` ordenadas
 *   por hora (sin tareas, `days` queda `{}`) y `title` se descarta.
 */
export function validateStoredData(value: unknown, today: DayKey): StoredData | null {
  if (!isObj(value)) return null
  const prefs = parseWindowPrefs(value.window)
  if (prefs === null) return null

  if ((value.version === 2 || value.version === 3) && isNote(value.note)) {
    const { lastCarryOver, templates, dayNotes, collapsedDayNotes } = value.note
    const days = value.version === 2 ? sortDaysByHour(value.note.days) : value.note.days
    const note: Note = { days }
    if (lastCarryOver !== undefined) note.lastCarryOver = lastCarryOver
    if (templates !== undefined) note.templates = templates
    if (dayNotes !== undefined) note.dayNotes = dayNotes
    if (collapsedDayNotes !== undefined) note.collapsedDayNotes = collapsedDayNotes
    return { version: 3, note, window: prefs }
  }

  if (value.version === 1 && isNoteV1(value.note)) {
    const { tasks } = value.note
    return {
      version: 3,
      note: { days: tasks.length > 0 ? { [today]: tasksByHour(tasks) } : {} },
      window: prefs
    }
  }

  return null
}
