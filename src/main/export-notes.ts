import type { DayKey } from '../core/domain/day'

/** Nombre propuesto al exportar las notas (SPEC 17): `my-sticky-notes-2026-12-13.json`. */
export function exportFileName(today: DayKey): string {
  return `my-sticky-notes-${today}.json`
}

/** Resultado de "Exportar notas" que recibe el renderer. */
export type ExportResult = 'saved' | 'cancelled' | 'failed'
