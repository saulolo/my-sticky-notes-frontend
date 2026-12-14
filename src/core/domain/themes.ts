import type { ThemeId } from './window-prefs'

/** Tema que se pinta: `system` se resuelve a Oscuro o Claro según el modo de Windows. */
export type ResolvedTheme = Exclude<ThemeId, 'system'>

/** Entrada de la lista de Apariencia (SPEC 17): nombre, descripción y colores de la muestra. */
export interface ThemeInfo {
  id: ThemeId
  name: string
  description: string
  /** Fondo de la nota y acento del tema (círculo de muestra). */
  bg: string
  accent: string
}

/**
 * Temas con sus tokens en `tokens.css`, en el orden de la lista. Los que aún no existen no
 * aparecen (se añaden por pasos, SPEC 17). Sistema muestra Oscuro y Claro a la vez.
 */
export const THEMES: readonly ThemeInfo[] = [
  {
    id: 'system',
    name: 'Sistema',
    description: 'Sigue el modo de Windows',
    bg: '#252526',
    accent: '#FFFFFF'
  },
  {
    id: 'dark',
    name: 'Oscuro',
    description: 'Gris carbón y amarillo (el de siempre)',
    bg: '#252526',
    accent: '#F5C451'
  },
  {
    id: 'light',
    name: 'Claro',
    description: 'Fondo blanco, para el día',
    bg: '#FFFFFF',
    accent: '#C98A00'
  },
  {
    id: 'gold',
    name: 'Gold',
    description: 'Negro y amarillo',
    bg: '#121212',
    accent: '#F5C451'
  },
  {
    id: 'ember',
    name: 'Ember',
    description: 'Negro con naranja encendido',
    bg: '#141110',
    accent: '#FF7A1A'
  },
  {
    id: 'intellij-dark',
    name: 'IntelliJ Dark',
    description: 'Grises planos de la IDE',
    bg: '#2B2D30',
    accent: '#3574F0'
  },
  {
    id: 'intellij-gold',
    name: 'IntelliJ Gold',
    description: 'Grises de la IDE con dorado',
    bg: '#2B2D30',
    accent: '#E8B84A'
  },
  {
    id: 'nebula',
    name: 'Nebula',
    description: 'Violeta y fucsia de noche',
    bg: '#1E1630',
    accent: '#A970FF'
  },
  {
    id: 'nord',
    name: 'Nord',
    description: 'Gris azulado ártico',
    bg: '#2E3440',
    accent: '#88C0D0'
  },
  {
    id: 'graphite',
    name: 'Graphite',
    description: 'Grises neutros, sin color',
    bg: '#1C1C1E',
    accent: '#E5E5E5'
  },
  {
    id: 'solarized-light',
    name: 'Solarized Light',
    description: 'Crema cálido con azul',
    bg: '#FDF6E3',
    accent: '#268BD2'
  },
  {
    id: 'arcade',
    name: 'Arcade',
    description: 'Neón de los 80',
    bg: '#140A24',
    accent: '#FF2FD0'
  }
]

/** Tema a pintar: Sistema = Oscuro con Windows en modo oscuro, Claro en modo claro. */
export function resolveTheme(theme: ThemeId, systemDark: boolean): ResolvedTheme {
  if (theme !== 'system') return theme
  return systemDark ? 'dark' : 'light'
}
