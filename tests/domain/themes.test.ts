import { describe, expect, it } from 'vitest'
import { resolveTheme, THEMES } from '../../src/core/domain/themes'
import { THEME_IDS } from '../../src/core/domain/window-prefs'

describe('temas (SPEC 17)', () => {
  it('Sistema sigue el modo de Windows', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
  })

  it('los demás temas no dependen del modo de Windows', () => {
    for (const id of THEME_IDS.filter((t) => t !== 'system')) {
      expect(resolveTheme(id, true)).toBe(id)
      expect(resolveTheme(id, false)).toBe(id)
    }
  })

  it('la lista sigue el orden de la spec, sin repetidos', () => {
    const ids = THEMES.map((t) => t.id)
    expect(ids).toEqual(THEME_IDS.filter((id) => ids.includes(id)))
  })

  it('están los 12 temas de la spec', () => {
    expect(THEMES.map((t) => t.id)).toEqual([...THEME_IDS])
  })

  it('empieza por Sistema, Oscuro y Claro', () => {
    expect(THEMES.slice(0, 3).map((t) => t.name)).toEqual(['Sistema', 'Oscuro', 'Claro'])
  })

  it('cada tema tiene nombre, descripción y colores de muestra', () => {
    for (const theme of THEMES) {
      expect(theme.name).not.toBe('')
      expect(theme.description).not.toBe('')
      expect(theme.bg).toMatch(/^#[0-9A-F]{6}$/)
      expect(theme.accent).toMatch(/^#[0-9A-F]{6}$/)
    }
  })
})
