import { describe, expect, it } from 'vitest'
import { exportFileName } from '../../src/main/export-notes'

describe('exportFileName (SPEC 17)', () => {
  it('lleva la fecha de hoy', () => {
    expect(exportFileName('2026-12-13')).toBe('my-sticky-notes-2026-12-13.json')
  })

  it('otro día, otro nombre', () => {
    expect(exportFileName('2027-01-05')).toBe('my-sticky-notes-2027-01-05.json')
  })
})
