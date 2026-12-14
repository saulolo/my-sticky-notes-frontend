import { parseHour } from './note'
import type { HourFormat } from './window-prefs'

/** Sufijo de 12 h en español (SPEC 17): mañana (0–11) y tarde (12–23). */
function meridiem(hour: number): string {
  return hour < 12 ? 'a. m.' : 'p. m.'
}

/** Hora de 1 a 12 del reloj de 12 h: 0 y 12 son las 12. */
function hour12(hour: number): number {
  return hour % 12 === 0 ? 12 : hour % 12
}

/**
 * Hora de una tarea para mostrar (SPEC 17): 24 h = `14` (como siempre); 12 h = `2 p. m.`,
 * `12 a. m.` (medianoche), `12 p. m.` (mediodía).
 */
export function formatHour(hour: number, format: HourFormat): string {
  return format === '12h' ? `${hour12(hour)} ${meridiem(hour)}` : String(hour)
}

/** Hora del título del aviso (SPEC 11/17): `14:00` o `2:00 p. m.`. */
export function formatAlertHour(hour: number, format: HourFormat): string {
  return format === '12h'
    ? `${hour12(hour)}:00 ${meridiem(hour)}`
    : `${String(hour).padStart(2, '0')}:00`
}

/**
 * Lee la hora escrita por el usuario (SPEC 17). Vacío = `undefined` (hora actual); inválida =
 * `null`. En 24 h, igual que `parseHour` (entero 0–23). En 12 h acepta además un sufijo
 * a. m./p. m. en cualquier forma (`2p`, `2 pm`, `2 P. M.`, `12am`), con la hora de 1 a 12; un
 * número sin sufijo se lee como en 24 h (`14`, `2` = 2 a. m.).
 */
export function parseHourInput(input: string, format: HourFormat): number | undefined | null {
  if (format === '24h') return parseHour(input)
  const compact = input.toLowerCase().replace(/[\s.]/g, '')
  if (compact === '') return undefined
  const match = /^(\d{1,2})(a|am|p|pm)?$/.exec(compact)
  if (!match) return null
  const [, digits, suffix] = match
  if (!suffix) return parseHour(digits)
  const value = Number(digits)
  if (value < 1 || value > 12) return null
  return (value % 12) + (suffix.startsWith('p') ? 12 : 0)
}
