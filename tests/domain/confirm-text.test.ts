import { describe, expect, it } from 'vitest'
import {
  CONFIRM_QUOTE_MAX,
  deleteDayNoteText,
  deleteSubtaskText,
  deleteTaskText,
  ofDayText,
  quoteForConfirm
} from '../../src/core/domain/confirm-text'

const TODAY = '2026-11-14'

describe('textos de confirmación de borrado (SPEC 17)', () => {
  it('tarea y subtarea citan el texto', () => {
    expect(deleteTaskText('Comprar pan')).toBe('¿Borrar «Comprar pan»?')
    expect(deleteSubtaskText('Integral')).toBe('¿Borrar la subtarea «Integral»?')
  })

  it('quita los espacios de los extremos', () => {
    expect(quoteForConfirm('  Pan  ')).toBe('«Pan»')
  })

  it('un texto de 40 caracteres no se corta', () => {
    const text = 'a'.repeat(CONFIRM_QUOTE_MAX)
    expect(quoteForConfirm(text)).toBe(`«${text}»`)
  })

  it('un texto de más de 40 caracteres se corta con "…" (40 en total)', () => {
    const quoted = quoteForConfirm('b'.repeat(41))
    expect(quoted).toBe(`«${'b'.repeat(39)}…»`)
    expect(Array.from(quoted.slice(1, -1))).toHaveLength(CONFIRM_QUOTE_MAX)
  })

  it('al cortar no deja un espacio antes de "…"', () => {
    const text = `${'c'.repeat(38)} palabra larga`
    expect(quoteForConfirm(text)).toBe(`«${'c'.repeat(38)}…»`)
  })

  it('cuenta los emojis como un carácter', () => {
    const text = '😀'.repeat(41)
    expect(quoteForConfirm(text)).toBe(`«${'😀'.repeat(39)}…»`)
  })

  it('nota del día con el mismo nombre de día que "Borrar todas"', () => {
    expect(deleteDayNoteText(TODAY, TODAY)).toBe('¿Borrar la nota de Hoy?')
    expect(deleteDayNoteText('2026-11-13', TODAY)).toBe('¿Borrar la nota de Ayer?')
    expect(deleteDayNoteText('2026-11-15', TODAY)).toBe('¿Borrar la nota de Mañana?')
    expect(deleteDayNoteText('2026-11-12', TODAY)).toBe('¿Borrar la nota del jueves, 12 nov?')
  })

  it('ofDayText: nombre del día tras "de"', () => {
    expect(ofDayText(TODAY, TODAY)).toBe('de Hoy')
    expect(ofDayText('2026-11-12', TODAY)).toBe('del jueves, 12 nov')
  })
})
