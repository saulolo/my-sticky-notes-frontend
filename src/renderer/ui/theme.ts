import { resolveTheme } from '../../core/domain/themes'
import { isThemeId, type ThemeId } from '../../core/domain/window-prefs'

export interface ThemeController {
  /** Tema elegido (`system` sin resolver). */
  current(): ThemeId
  /** Pinta la nota con `theme` (no lo guarda). */
  set(theme: ThemeId): void
}

/**
 * Tema de la nota (SPEC 17): atributo `data-theme` en `<html>` con el tema resuelto. Arranca con
 * `?theme=` (lo pasa el main) para que el primer cuadro ya tenga sus colores. Con Sistema, sigue
 * en vivo el modo claro u oscuro de Windows.
 */
export function createThemeController(): ThemeController {
  const fromUrl = new URLSearchParams(location.search).get('theme')
  let theme: ThemeId = isThemeId(fromUrl) ? fromUrl : 'dark'
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)')

  const apply = (): void => {
    document.documentElement.dataset.theme = resolveTheme(theme, systemDark.matches)
  }
  systemDark.addEventListener('change', () => {
    if (theme === 'system') apply()
  })
  apply()

  return {
    current: () => theme,
    set(next): void {
      theme = next
      apply()
    }
  }
}
