import { dayLabel, type DayKey } from './day'

/** Largo máximo del texto citado en una confirmación (SPEC 17), "…" incluido. */
export const CONFIRM_QUOTE_MAX = 40

/** Texto entre comillas angulares, cortado con "…" si pasa de `CONFIRM_QUOTE_MAX` caracteres. */
export function quoteForConfirm(text: string): string {
  const chars = Array.from(text.trim())
  const short =
    chars.length > CONFIRM_QUOTE_MAX
      ? `${chars
          .slice(0, CONFIRM_QUOTE_MAX - 1)
          .join('')
          .trimEnd()}…`
      : chars.join('')
  return `«${short}»`
}

/**
 * Nombre de un día tras "de": "de Hoy", "de Ayer", "de Mañana" o "del jueves, 12 nov". Lo usan
 * "Borrar todas" (SPEC 12) y borrar la nota del día (SPEC 17).
 */
export function ofDayText(day: DayKey, today: DayKey): string {
  const label = dayLabel(day, today)
  const named = ['Hoy', 'Ayer', 'Mañana'].includes(label)
  return named ? `de ${label}` : `del ${label.charAt(0).toLowerCase()}${label.slice(1)}`
}

/** "¿Borrar «Comprar pan»?" (tarea de un día o de una plantilla). */
export function deleteTaskText(text: string): string {
  return `¿Borrar ${quoteForConfirm(text)}?`
}

/** "¿Borrar la subtarea «Integral»?". */
export function deleteSubtaskText(text: string): string {
  return `¿Borrar la subtarea ${quoteForConfirm(text)}?`
}

/** "¿Borrar la nota de Hoy?", "¿Borrar la nota del jueves, 12 nov?". */
export function deleteDayNoteText(day: DayKey, today: DayKey): string {
  return `¿Borrar la nota ${ofDayText(day, today)}?`
}
