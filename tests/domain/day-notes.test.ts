import { describe, expect, it } from 'vitest'
import { pastDays } from '../../src/core/domain/day'
import { dueAlertTasks } from '../../src/core/domain/hour-alert'
import type { Note, Task } from '../../src/core/domain/note'
import {
  canCarryOver,
  carryOver,
  carryOverSource,
  dayNote,
  deleteAllTasks,
  progress,
  rollOver,
  setDayNote,
  tasksOf
} from '../../src/core/domain/note-operations'

const TODAY = '2026-11-14'
const YESTERDAY = '2026-11-13'

function task(id: string, done = false, hour = 9): Task {
  return {
    id,
    hour,
    text: `texto ${id}`,
    done,
    subtasks: [],
    createdAt: '2026-11-13T09:00:00.000Z'
  }
}

function counter(): () => string {
  let n = 0
  return () => `n${++n}`
}

describe('dayNote / setDayNote (SPEC 13)', () => {
  it('sin nota devuelve cadena vacía', () => {
    expect(dayNote({ days: {} }, TODAY)).toBe('')
  })

  it('guarda, cambia y es independiente por día', () => {
    let n: Note = { days: {} }
    n = setDayNote(n, TODAY, 'Hola <b>Ana</b>')
    n = setDayNote(n, YESTERDAY, 'Ayer')
    expect(dayNote(n, TODAY)).toBe('Hola <b>Ana</b>')
    expect(dayNote(n, YESTERDAY)).toBe('Ayer')
    n = setDayNote(n, TODAY, 'Otro')
    expect(n.dayNotes).toEqual({ [TODAY]: 'Otro', [YESTERDAY]: 'Ayer' })
  })

  it('no toca days ni el resto de la nota', () => {
    const before: Note = { days: { [TODAY]: [task('a')] }, lastCarryOver: TODAY }
    const after = setDayNote(before, TODAY, 'x')
    expect(after.days).toBe(before.days)
    expect(after.lastCarryOver).toBe(TODAY)
    expect(before).not.toHaveProperty('dayNotes')
  })

  it('vaciar borra la clave del día, y dayNotes si queda vacío', () => {
    let n = setDayNote(setDayNote({ days: {} }, TODAY, 'a'), YESTERDAY, 'b')
    n = setDayNote(n, TODAY, '')
    expect(n.dayNotes).toEqual({ [YESTERDAY]: 'b' })
    n = setDayNote(n, YESTERDAY, '')
    expect(n).toEqual({ days: {} })
    expect(n).not.toHaveProperty('dayNotes')
  })

  it('mismo objeto si no cambia nada', () => {
    const n = setDayNote({ days: {} }, TODAY, 'a')
    expect(setDayNote(n, TODAY, 'a')).toBe(n)
    const empty: Note = { days: {} }
    expect(setDayNote(empty, TODAY, '')).toBe(empty)
  })
})

describe('rollOver con notas (SPEC 13)', () => {
  it('no poda un día pasado sin tareas si tiene nota (dentro de los 5 días)', () => {
    const before: Note = {
      days: { [YESTERDAY]: [], '2026-11-12': [] },
      dayNotes: { [YESTERDAY]: 'nota', '2026-11-11': 'solo nota' }
    }
    const after = rollOver(before, TODAY)
    expect(Object.keys(after.days)).toEqual([YESTERDAY])
    expect(after.dayNotes).toEqual({ [YESTERDAY]: 'nota', '2026-11-11': 'solo nota' })
  })

  it('poda días y notas anteriores a hoy − 5', () => {
    const before: Note = {
      days: { '2026-11-08': [task('viejo')], '2026-11-09': [task('limite')] },
      dayNotes: { '2026-11-08': 'vieja', '2026-11-07': 'más vieja', '2026-11-09': 'límite' }
    }
    const after = rollOver(before, TODAY)
    expect(Object.keys(after.days)).toEqual(['2026-11-09'])
    expect(after.dayNotes).toEqual({ '2026-11-09': 'límite' })
  })

  it('quita dayNotes si todas las notas se podan', () => {
    const after = rollOver({ days: {}, dayNotes: { '2026-11-01': 'x' } }, TODAY)
    expect(after).toEqual({ days: {} })
  })

  it('mismo objeto si no hay nada que podar y es idempotente', () => {
    const before: Note = { days: { [YESTERDAY]: [] }, dayNotes: { [YESTERDAY]: 'n', [TODAY]: 'h' } }
    expect(rollOver(before, TODAY)).toBe(before)
    const pruned = rollOver({ days: {}, dayNotes: { '2026-11-01': 'x', [TODAY]: 'h' } }, TODAY)
    expect(rollOver(pruned, TODAY)).toBe(pruned)
  })
})

describe('deleteAllTasks con nota (SPEC 13)', () => {
  it('borra tareas y nota del día; otros días intactos', () => {
    const before: Note = {
      days: { [TODAY]: [task('a'), task('b')], [YESTERDAY]: [task('c')] },
      dayNotes: { [TODAY]: 'hoy', [YESTERDAY]: 'ayer' }
    }
    const after = deleteAllTasks(before, TODAY)
    expect(tasksOf(after, TODAY)).toEqual([])
    expect(after.dayNotes).toEqual({ [YESTERDAY]: 'ayer' })
    expect(after.days[YESTERDAY]).toBe(before.days[YESTERDAY])
  })

  it('día sin tareas pero con nota: borra la nota', () => {
    const after = deleteAllTasks({ days: {}, dayNotes: { [TODAY]: 'hoy' } }, TODAY)
    expect(after).toEqual({ days: {} })
  })

  it('mismo objeto si el día no tiene tareas ni nota', () => {
    const n: Note = { days: { [TODAY]: [] }, dayNotes: { [YESTERDAY]: 'ayer' } }
    expect(deleteAllTasks(n, TODAY)).toBe(n)
  })
})

describe('carryOver con nota (SPEC 13)', () => {
  it('copia la nota del origen si Hoy no tiene nota', () => {
    const before: Note = {
      days: { [YESTERDAY]: [task('a')] },
      dayNotes: { [YESTERDAY]: '<b>x</b>' }
    }
    const after = carryOver(before, TODAY, counter())
    expect(dayNote(after, TODAY)).toBe('<b>x</b>')
    expect(dayNote(after, YESTERDAY)).toBe('<b>x</b>')
    expect(tasksOf(after, TODAY)).toHaveLength(1)
  })

  it('no toca la nota de Hoy si ya tenía; una nota en Hoy no impide el botón', () => {
    const before: Note = {
      days: { [YESTERDAY]: [task('a')] },
      dayNotes: { [YESTERDAY]: 'ayer', [TODAY]: 'hoy' }
    }
    expect(canCarryOver(before, TODAY)).toBe(true)
    const after = carryOver(before, TODAY, counter())
    expect(dayNote(after, TODAY)).toBe('hoy')
    expect(tasksOf(after, TODAY)).toHaveLength(1)
  })

  it('origen sin nota: Hoy sigue sin nota', () => {
    const after = carryOver({ days: { [YESTERDAY]: [task('a')] } }, TODAY, counter())
    expect(after).not.toHaveProperty('dayNotes')
  })

  it('un día solo con nota no es origen', () => {
    const n: Note = { days: { '2026-11-12': [task('a')] }, dayNotes: { [YESTERDAY]: 'solo nota' } }
    expect(carryOverSource(n, TODAY)).toBe('2026-11-12')
    const onlyNote: Note = { days: { [YESTERDAY]: [] }, dayNotes: { [YESTERDAY]: 'solo nota' } }
    expect(carryOverSource(onlyNote, TODAY)).toBeNull()
    expect(canCarryOver(onlyNote, TODAY)).toBe(false)
  })

  it('copia la nota del origen (el último día con tareas), no la de un día posterior solo con nota', () => {
    const n: Note = {
      days: { '2026-11-12': [task('a')] },
      dayNotes: { '2026-11-12': 'origen', [YESTERDAY]: 'solo nota' }
    }
    expect(dayNote(carryOver(n, TODAY, counter()), TODAY)).toBe('origen')
  })
})

describe('pastDays con notas (SPEC 13)', () => {
  it('incluye días anteriores a hoy con tareas o con nota', () => {
    const n: Note = {
      days: { '2026-11-10': [task('a')], '2026-11-12': [] },
      dayNotes: { '2026-11-12': 'n', '2026-11-11': 'solo nota', [TODAY]: 'hoy', '2026-11-15': 'f' }
    }
    expect(pastDays(n, TODAY)).toEqual(['2026-11-12', '2026-11-11', '2026-11-10'])
  })
})

describe('progreso y aviso ignoran la nota (SPEC 13)', () => {
  it('progress y dueAlertTasks no cambian', () => {
    const base: Note = { days: { [TODAY]: [task('a', true), task('b', false, 14)] } }
    const withNote = setDayNote(base, TODAY, 'nota')
    expect(progress(tasksOf(withNote, TODAY))).toEqual(progress(tasksOf(base, TODAY)))
    expect(dueAlertTasks(withNote, TODAY, 14)).toEqual(dueAlertTasks(base, TODAY, 14))
  })
})
