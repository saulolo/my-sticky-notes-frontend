import type { DayKey } from './day'

export interface Subtask {
  id: string
  /** No vacío, sin espacios en los extremos. */
  text: string
  done: boolean
}

export interface Task {
  id: string
  /** Entero 0–23 que fija el usuario (por defecto, la hora de creación). Se muestra tal cual: "9", "13". */
  hour: number
  text: string
  done: boolean
  subtasks: Subtask[]
  /** Subtareas contraídas (ocultas). Ausente = expandidas. */
  collapsed?: boolean
  /** ISO 8601. Desempata y queda para usos futuros. */
  createdAt: string
}

/** Largo máximo del nombre de un grupo de plantillas (SPEC 12). */
export const TEMPLATE_NAME_MAX = 40

/** Grupo de plantillas (SPEC 12): no es un día, no tiene fecha ni progreso. */
export interface TemplateGroup {
  /** Único entre grupos. */
  id: string
  /** No vacío, sin espacios en los extremos, máx. `TEMPLATE_NAME_MAX` caracteres. */
  name: string
  /** Mismo formato que las tareas de un día; `done` siempre false (la UI no lo cambia). */
  tasks: Task[]
  /** Grupo plegado (solo se ve la cabecera). Ausente = desplegado. */
  collapsed?: boolean
}

export interface Note {
  /**
   * Una lista por día. Día sin entrada = lista vacía. Dentro de cada día, orden de inserción
   * (las nuevas van al final); la UI las muestra ordenadas por hora. Los `id` son únicos en
   * toda la nota, incluidas las plantillas.
   */
  days: Record<DayKey, Task[]>
  /** Día (local `YYYY-MM-DD`) en que se usó "Traer tareas de ayer". Ausente = nunca. */
  lastCarryOver?: DayKey
  /** Grupos de plantillas en el orden del usuario (SPEC 12). Ausente = ninguno. */
  templates?: TemplateGroup[]
  /**
   * HTML saneado del bloc de notas de cada día (SPEC 13). Ausente o sin clave = sin nota. Nunca
   * cadena vacía. Puede haber clave sin entrada en `days` (día solo con nota). El dominio no sanea
   * HTML: guarda la cadena tal como llega (el saneado vive en el renderer).
   */
  dayNotes?: Record<DayKey, string>
  /**
   * Días cuya nota está contraída (SPEC 16). Ausente = ninguna. Nunca `[]`; solo días con nota en
   * `dayNotes`, sin duplicados, en cualquier orden.
   */
  collapsedDayNotes?: DayKey[]
}

/** Hora válida de una tarea: entero de 0 a 23. */
export function isValidHour(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 23
}

/**
 * Lee la hora escrita por el usuario. Vacío (o solo espacios) = `undefined` (usar la hora
 * actual); entero 0–23 = ese número; cualquier otra cosa = `null` (inválida).
 */
export function parseHour(input: string): number | undefined | null {
  const trimmed = input.trim()
  if (trimmed === '') return undefined
  if (!/^\d{1,2}$/.test(trimmed)) return null
  const hour = Number(trimmed)
  return isValidHour(hour) ? hour : null
}

export function createEmptyNote(): Note {
  return { days: {} }
}
