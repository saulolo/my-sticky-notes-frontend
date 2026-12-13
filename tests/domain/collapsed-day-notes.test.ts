import { describe, expect, it } from 'vitest'
import type { Note, Task } from '../../src/core/domain/note'
import {
  carryOver,
  deleteAllTasks,
  isDayNoteCollapsed,
  rollOver,
  setDayNote,
  setDayNoteCollapsed
} from '../../src/core/domain/note-operations'

const TODAY = '2026-11-14'
const YESTERDAY = '2026-11-13'

function task(id: string): Task {
  return {
    id,
    hour: 9,
    text: `texto ${id}`,
    done: false,
    subtasks: [],
    createdAt: '2026-11-13T09:00:00.000Z'
  }
}

function counter(): () => string {
  let n = 0
  return () => `n${++n}`
}

describe('isDayNoteCollapsed / setDayNoteCollapsed (SPEC 16)', () => {
  it('sin collapsedDayNotes todas las notas están expandidas', () => {
    const note: Note = { days: {}, dayNotes: { [TODAY]: 'Hola' } }
    expect(isDayNoteCollapsed(note, TODAY)).toBe(false)
  })

  it('contrae y expande por día, sin tocar el resto', () => {
    const note: Note = {
      days: { [TODAY]: [task('a')] },
      dayNotes: { [TODAY]: 'Hoy', [YESTERDAY]: 'Ayer' }
    }
    const collapsed = setDayNoteCollapsed(note, TODAY, true)
    expect(collapsed).toEqual({ ...note, collapsedDayNotes: [TODAY] })
    expect(isDayNoteCollapsed(collapsed, TODAY)).toBe(true)
    expect(isDayNoteCollapsed(collapsed, YESTERDAY)).toBe(false)

    const both = setDayNoteCollapsed(collapsed, YESTERDAY, true)
    expect(both.collapsedDayNotes).toEqual([TODAY, YESTERDAY])
    expect(setDayNoteCollapsed(both, TODAY, false).collapsedDayNotes).toEqual([YESTERDAY])
  })

  it('expandir la última borra la clave (nunca [])', () => {
    const note: Note = { days: {}, dayNotes: { [TODAY]: 'Hola' }, collapsedDayNotes: [TODAY] }
    expect(setDayNoteCollapsed(note, TODAY, false)).not.toHaveProperty('collapsedDayNotes')
  })

  it('mismo objeto si el estado ya es ese o el día no tiene nota', () => {
    const note: Note = { days: {}, dayNotes: { [TODAY]: 'Hola' }, collapsedDayNotes: [TODAY] }
    expect(setDayNoteCollapsed(note, TODAY, true)).toBe(note)
    expect(setDayNoteCollapsed(note, YESTERDAY, true)).toBe(note)
    expect(setDayNoteCollapsed(note, YESTERDAY, false)).toBe(note)
  })

  it('no muta la nota original', () => {
    const note: Note = { days: {}, dayNotes: { [TODAY]: 'Hola' } }
    setDayNoteCollapsed(note, TODAY, true)
    expect(note).toEqual({ days: {}, dayNotes: { [TODAY]: 'Hola' } })
  })
})

describe('borrar la nota quita su estado contraído (SPEC 16)', () => {
  const base: Note = {
    days: { [TODAY]: [task('a')] },
    dayNotes: { [TODAY]: 'Hoy', [YESTERDAY]: 'Ayer' },
    collapsedDayNotes: [TODAY, YESTERDAY]
  }

  it('setDayNote vacío quita el día; editar el texto lo conserva', () => {
    expect(setDayNote(base, TODAY, '').collapsedDayNotes).toEqual([YESTERDAY])
    expect(setDayNote(base, TODAY, 'Otro').collapsedDayNotes).toEqual([TODAY, YESTERDAY])
  })

  it('borrar la última nota contraída quita la clave', () => {
    const note: Note = { days: {}, dayNotes: { [TODAY]: 'Hoy' }, collapsedDayNotes: [TODAY] }
    const next = setDayNote(note, TODAY, '')
    expect(next).toEqual({ days: {} })
  })

  it('una nota nueva ese día empieza expandida', () => {
    const recreated = setDayNote(setDayNote(base, TODAY, ''), TODAY, 'Nueva')
    expect(isDayNoteCollapsed(recreated, TODAY)).toBe(false)
  })

  it('deleteAllTasks quita el día', () => {
    const next = deleteAllTasks(base, TODAY)
    expect(next.collapsedDayNotes).toEqual([YESTERDAY])
    expect(deleteAllTasks(next, YESTERDAY)).not.toHaveProperty('collapsedDayNotes')
  })

  it('rollOver quita los días podados y conserva los demás', () => {
    const old = '2026-11-08'
    const note: Note = {
      days: { [old]: [task('o')], [YESTERDAY]: [task('y')] },
      dayNotes: { [old]: 'Vieja', [YESTERDAY]: 'Ayer' },
      collapsedDayNotes: [old, YESTERDAY]
    }
    const next = rollOver(note, TODAY)
    expect(next.collapsedDayNotes).toEqual([YESTERDAY])
    expect(rollOver(next, TODAY)).toBe(next)
  })

  it('rollOver sin nada que podar devuelve el mismo objeto', () => {
    const note: Note = {
      days: { [YESTERDAY]: [task('y')] },
      dayNotes: { [YESTERDAY]: 'Ayer' },
      collapsedDayNotes: [YESTERDAY]
    }
    expect(rollOver(note, TODAY)).toBe(note)
  })
})

describe('carryOver con nota contraída (SPEC 16)', () => {
  it('la nota copiada a Hoy llega expandida y la de ayer sigue contraída', () => {
    const note: Note = {
      days: { [YESTERDAY]: [task('y')] },
      dayNotes: { [YESTERDAY]: 'Ayer' },
      collapsedDayNotes: [YESTERDAY]
    }
    const next = carryOver(note, TODAY, counter())
    expect(next.dayNotes).toEqual({ [YESTERDAY]: 'Ayer', [TODAY]: 'Ayer' })
    expect(isDayNoteCollapsed(next, TODAY)).toBe(false)
    expect(isDayNoteCollapsed(next, YESTERDAY)).toBe(true)
  })
})
