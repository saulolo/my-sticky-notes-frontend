import { addDays, HISTORY_DAYS, type DayKey } from './day'
import {
  isValidHour,
  TEMPLATE_NAME_MAX,
  type Note,
  type Subtask,
  type Task,
  type TemplateGroup
} from './note'

// Funciones puras e inmutables: reciben un Note y devuelven uno nuevo.
// Si la operación no cambia nada (texto vacío, id inexistente) devuelven el mismo Note.
//
// La hora y los ids se inyectan (`now`, `id`) para que los tests sean deterministas.
// El NoteStore (capa de aplicación) los obtiene de un Clock y de un generador de ids.

export interface NewItemContext {
  id: string
  now: Date
}

export interface Progress {
  done: number
  total: number
  /** Entero 0–100. Vale 0 si no hay elementos. */
  percent: number
}

function clean(text: string): string {
  return text.trim()
}

/** Lista del día `day` (vacía si no existe). */
export function tasksOf(note: Note, day: DayKey): Task[] {
  return note.days[day] ?? []
}

/** Lista que contiene una tarea: la de un día o la de un grupo de plantillas (SPEC 12). */
type TaskListRef = { kind: 'day'; day: DayKey } | { kind: 'group'; groupId: string }

interface Located {
  ref: TaskListRef
  tasks: Task[]
}

/** Grupos de plantillas en el orden del usuario (SPEC 12). */
export function templateGroups(note: Note): TemplateGroup[] {
  return note.templates ?? []
}

/**
 * Lista que contiene la tarea `taskId` (los ids son únicos en toda la nota, incluidas las
 * plantillas). Con `daysOnly` no se buscan en los grupos.
 */
function locate(note: Note, taskId: string, daysOnly = false): Located | undefined {
  const has = (tasks: Task[]): boolean => tasks.some((t) => t.id === taskId)
  const day = Object.keys(note.days).find((d) => has(note.days[d]))
  if (day !== undefined) return { ref: { kind: 'day', day }, tasks: note.days[day] }
  if (daysOnly) return undefined
  const group = templateGroups(note).find((g) => has(g.tasks))
  return group && { ref: { kind: 'group', groupId: group.id }, tasks: group.tasks }
}

const sameList = (a: TaskListRef, b: TaskListRef): boolean =>
  a.kind === 'day'
    ? b.kind === 'day' && a.day === b.day
    : b.kind === 'group' && a.groupId === b.groupId

function withDay(note: Note, day: DayKey, tasks: Task[]): Note {
  return { ...note, days: { ...note.days, [day]: tasks } }
}

function withGroup(note: Note, groupId: string, fn: (group: TemplateGroup) => TemplateGroup): Note {
  return {
    ...note,
    templates: templateGroups(note).map((g) => (g.id === groupId ? fn(g) : g))
  }
}

function withList(note: Note, ref: TaskListRef, tasks: Task[]): Note {
  return ref.kind === 'day'
    ? withDay(note, ref.day, tasks)
    : withGroup(note, ref.groupId, (g) => ({ ...g, tasks }))
}

/**
 * Busca la tarea por id (en días y grupos; solo días con `daysOnly`) y la reemplaza por
 * `fn(tarea)`.
 */
function mapTask(note: Note, taskId: string, fn: (task: Task) => Task, daysOnly = false): Note {
  const found = locate(note, taskId, daysOnly)
  if (found === undefined) return note
  const current = found.tasks.find((t) => t.id === taskId)!
  const updated = fn(current)
  if (updated === current) return note
  return withList(
    note,
    found.ref,
    found.tasks.map((t) => (t.id === taskId ? updated : t))
  )
}

function mapSubtask(
  note: Note,
  taskId: string,
  subtaskId: string,
  fn: (subtask: Subtask) => Subtask,
  daysOnly = false
): Note {
  return mapTask(
    note,
    taskId,
    (task) => {
      if (!task.subtasks.some((s) => s.id === subtaskId)) return task
      return { ...task, subtasks: task.subtasks.map((s) => (s.id === subtaskId ? fn(s) : s)) }
    },
    daysOnly
  )
}

/**
 * Añade la tarea al final de la lista del día `day`.
 * `hour` es la hora que fija el usuario (entero 0–23). Si falta, se usa la de `now`.
 * Una hora inválida no crea la tarea.
 */
export function addTask(
  note: Note,
  day: DayKey,
  text: string,
  { id, now }: NewItemContext,
  hour?: number
): Note {
  const task = newTask(text, { id, now }, hour)
  return task ? withDay(note, day, [...tasksOf(note, day), task]) : note
}

/** Tarea nueva sin marcar; `null` si el texto queda vacío o la hora es inválida. */
function newTask(text: string, { id, now }: NewItemContext, hour?: number): Task | null {
  const trimmed = clean(text)
  if (!trimmed) return null
  if (hour !== undefined && !isValidHour(hour)) return null
  return {
    id,
    hour: hour ?? now.getHours(),
    text: trimmed,
    done: false,
    subtasks: [],
    createdAt: now.toISOString()
  }
}

export function addSubtask(note: Note, taskId: string, text: string, id: string): Note {
  const trimmed = clean(text)
  if (!trimmed) return note
  // Agregar una subtarea expande la tarea, para que la nueva subtarea se vea.
  return mapTask(note, taskId, (task) => ({
    ...task,
    subtasks: [...task.subtasks, { id, text: trimmed, done: false }],
    ...(task.collapsed ? { collapsed: false } : {})
  }))
}

/** Contrae o expande las subtareas. Una tarea sin subtareas no cambia. */
export function toggleSubtasksCollapsed(note: Note, taskId: string): Note {
  return mapTask(note, taskId, (task) =>
    task.subtasks.length === 0 ? task : { ...task, collapsed: !task.collapsed }
  )
}

/** Solo tareas de días: las plantillas no se marcan (SPEC 12). */
export function toggleTask(note: Note, taskId: string): Note {
  return mapTask(note, taskId, (task) => ({ ...task, done: !task.done }), true)
}

/**
 * Marca (`done = true`) o desmarca todas las tareas y subtareas del día. Mismo objeto si
 * el día está vacío o ya estaba todo en ese estado.
 */
export function setAllDone(note: Note, day: DayKey, done: boolean): Note {
  const tasks = tasksOf(note, day)
  const changed = tasks.some((t) => t.done !== done || t.subtasks.some((s) => s.done !== done))
  if (!changed) return note
  return withDay(
    note,
    day,
    tasks.map((t) => ({
      ...t,
      done,
      subtasks: t.subtasks.map((s) => (s.done === done ? s : { ...s, done }))
    }))
  )
}

/**
 * Borra todas las tareas del día (hechas o no, con sus subtareas) y deja la lista vacía
 * (SPEC 12), y también la nota del día (SPEC 13). Mismo objeto si el día no tiene tareas ni nota.
 */
export function deleteAllTasks(note: Note, day: DayKey): Note {
  const withoutTasks = tasksOf(note, day).length === 0 ? note : withDay(note, day, [])
  return setDayNote(withoutTasks, day, '')
}

// ---------------------------------------------------------------------------------------------
// Bloc de notas por día (SPEC 13)
// ---------------------------------------------------------------------------------------------

/** Nota del día `day` (HTML tal como se guardó) o `''` si no tiene. */
export function dayNote(note: Note, day: DayKey): string {
  return note.dayNotes?.[day] ?? ''
}

/**
 * Fija la nota del día. `''` borra la clave (y `dayNotes` entero si queda vacío). El dominio no
 * sanea HTML: guarda la cadena tal cual. Mismo objeto si no cambia nada.
 */
export function setDayNote(note: Note, day: DayKey, html: string): Note {
  if (dayNote(note, day) === html) return note
  const dayNotes = { ...note.dayNotes }
  if (html === '') delete dayNotes[day]
  else dayNotes[day] = html
  // SPEC 16: una nota borrada deja de estar contraída.
  const base =
    html === ''
      ? withCollapsedDayNotes(
          note,
          (note.collapsedDayNotes ?? []).filter((d) => d !== day)
        )
      : note
  if (Object.keys(dayNotes).length > 0) return { ...base, dayNotes }
  const rest = { ...base }
  delete rest.dayNotes
  return rest
}

/** Nota del día `day` contraída (SPEC 16). */
export function isDayNoteCollapsed(note: Note, day: DayKey): boolean {
  return note.collapsedDayNotes?.includes(day) ?? false
}

/**
 * Contrae o expande la nota del día `day` (SPEC 16). Mismo objeto si el día no tiene nota o el
 * estado ya es ese. La lista vacía borra la clave `collapsedDayNotes`.
 */
export function setDayNoteCollapsed(note: Note, day: DayKey, collapsed: boolean): Note {
  if (dayNote(note, day) === '' || isDayNoteCollapsed(note, day) === collapsed) return note
  const current = note.collapsedDayNotes ?? []
  return withCollapsedDayNotes(
    note,
    collapsed ? [...current, day] : current.filter((d) => d !== day)
  )
}

/** Fija `collapsedDayNotes`; vacía = sin clave. Mismo objeto si la lista no cambia de largo. */
function withCollapsedDayNotes(note: Note, list: DayKey[]): Note {
  if (list.length === (note.collapsedDayNotes?.length ?? 0)) return note
  if (list.length > 0) return { ...note, collapsedDayNotes: list }
  const rest = { ...note }
  delete rest.collapsedDayNotes
  return rest
}

/** Solo subtareas de días: las plantillas no se marcan (SPEC 12). */
export function toggleSubtask(note: Note, taskId: string, subtaskId: string): Note {
  return mapSubtask(note, taskId, subtaskId, (sub) => ({ ...sub, done: !sub.done }), true)
}

export function editTask(note: Note, taskId: string, text: string): Note {
  const trimmed = clean(text)
  if (!trimmed) return note
  return mapTask(note, taskId, (task) =>
    task.text === trimmed ? task : { ...task, text: trimmed }
  )
}

export function editSubtask(note: Note, taskId: string, subtaskId: string, text: string): Note {
  const trimmed = clean(text)
  if (!trimmed) return note
  return mapSubtask(note, taskId, subtaskId, (sub) =>
    sub.text === trimmed ? sub : { ...sub, text: trimmed }
  )
}

/** Una hora inválida se ignora y se conserva la anterior. */
export function setTaskHour(note: Note, taskId: string, hour: number): Note {
  if (!isValidHour(hour)) return note
  return mapTask(note, taskId, (task) => (task.hour === hour ? task : { ...task, hour }))
}

/**
 * Mueve la tarea dentro de su lista (la de su día o la de su grupo) a la posición final
 * `toIndex` (0 = primera). `toIndex` se limita a `[0, n − 1]`. Devuelve el mismo `Note` si el
 * id no existe, `toIndex` no es un entero o la tarea ya está en esa posición.
 */
export function moveTask(note: Note, taskId: string, toIndex: number): Note {
  if (!Number.isInteger(toIndex)) return note
  const found = locate(note, taskId)
  if (found === undefined) return note
  const { tasks } = found
  const from = tasks.findIndex((t) => t.id === taskId)
  const to = Math.min(Math.max(toIndex, 0), tasks.length - 1)
  if (from === to) return note
  const next = [...tasks]
  const [task] = next.splice(from, 1)
  next.splice(to, 0, task)
  return withList(note, found.ref, next)
}

/**
 * Mueve la subtarea dentro de `task.subtasks` a la posición final `toIndex` (0 = primera).
 * `toIndex` se limita a `[0, n − 1]`. Devuelve el mismo `Note` si la tarea o la subtarea no
 * existen, `toIndex` no es un entero o la subtarea ya está en esa posición.
 */
export function moveSubtask(note: Note, taskId: string, subtaskId: string, toIndex: number): Note {
  if (!Number.isInteger(toIndex)) return note
  return mapTask(note, taskId, (task) => {
    const from = task.subtasks.findIndex((s) => s.id === subtaskId)
    if (from === -1) return task
    const to = Math.min(Math.max(toIndex, 0), task.subtasks.length - 1)
    if (from === to) return task
    const next = [...task.subtasks]
    const [sub] = next.splice(from, 1)
    next.splice(to, 0, sub)
    return { ...task, subtasks: next }
  })
}

/**
 * Pasa la subtarea de `fromTaskId` a `toTaskId` (misma lista: mismo día o mismo grupo) en la
 * posición `toIndex` (limitada a `[0, n]`, con n = subtareas del destino). Conserva id, texto y
 * `done`; el destino queda expandido. Mismo `Note` si algo no existe, `toIndex` no es entero, es
 * la misma tarea (para eso está `moveSubtask`) o las tareas están en listas distintas.
 */
export function moveSubtaskToTask(
  note: Note,
  fromTaskId: string,
  subtaskId: string,
  toTaskId: string,
  toIndex: number
): Note {
  if (!Number.isInteger(toIndex) || fromTaskId === toTaskId) return note
  const source = locate(note, fromTaskId)
  const target = locate(note, toTaskId)
  if (source === undefined || target === undefined || !sameList(source.ref, target.ref)) {
    return note
  }
  const { tasks } = source
  const from = tasks.find((t) => t.id === fromTaskId)!
  const sub = from.subtasks.find((s) => s.id === subtaskId)
  if (!sub) return note
  return withList(
    note,
    source.ref,
    tasks.map((t) => {
      if (t.id === fromTaskId) {
        return { ...t, subtasks: t.subtasks.filter((s) => s.id !== subtaskId) }
      }
      if (t.id !== toTaskId) return t
      const at = Math.min(Math.max(toIndex, 0), t.subtasks.length)
      const subtasks = [...t.subtasks]
      subtasks.splice(at, 0, sub)
      return { ...t, subtasks, ...(t.collapsed ? { collapsed: false } : {}) }
    })
  )
}

/**
 * Copia de las tareas ordenada por hora ascendente; a igual hora, por `createdAt`
 * y luego por orden de inserción (el sort es estable). No muta la lista original.
 * Desde la SPEC 08 solo la usa la migración v1/v2 → v3; la lista se muestra en orden manual.
 */
export function tasksByHour(tasks: readonly Task[]): Task[] {
  return [...tasks].sort(
    (a, b) =>
      a.hour - b.hour || (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0)
  )
}

/** Eliminar una tarea elimina también sus subtareas. */
export function deleteTask(note: Note, taskId: string): Note {
  const found = locate(note, taskId)
  if (found === undefined) return note
  return withList(
    note,
    found.ref,
    found.tasks.filter((t) => t.id !== taskId)
  )
}

export function deleteSubtask(note: Note, taskId: string, subtaskId: string): Note {
  return mapTask(note, taskId, (task) => {
    if (!task.subtasks.some((s) => s.id === subtaskId)) return task
    return { ...task, subtasks: task.subtasks.filter((s) => s.id !== subtaskId) }
  })
}

/**
 * Rotación de día: solo poda, no mueve tareas. Cada día pasado conserva todas sus tareas
 * (hechas o no) con sus subtareas tal cual. Se borran los días anteriores a
 * hoy − `HISTORY_DAYS` (con sus tareas y su nota, SPEC 13) y los días pasados sin tareas y sin
 * nota (un día pasado sin tareas pero con nota se queda). Hoy y los días futuros no se tocan.
 * Si no cambia nada devuelve el mismo `Note`. Es idempotente.
 */
export function rollOver(note: Note, today: DayKey): Note {
  const oldest = addDays(today, -HISTORY_DAYS)
  const days: Record<DayKey, Task[]> = {}
  let changed = false

  for (const day of Object.keys(note.days)) {
    const tasks = note.days[day]
    const empty = tasks.length === 0 && !note.dayNotes?.[day]
    if (day < today && (empty || day < oldest)) {
      changed = true
      continue
    }
    days[day] = tasks
  }

  let next: Note = changed ? { ...note, days } : note
  for (const day of Object.keys(note.dayNotes ?? {})) {
    if (day < oldest) next = setDayNote(next, day, '')
  }
  return next
}

/** Día más reciente anterior a `today` con al menos una tarea, o `null` si no hay. */
export function carryOverSource(note: Note, today: DayKey): DayKey | null {
  let source: DayKey | null = null
  for (const day of Object.keys(note.days)) {
    if (day < today && note.days[day].length > 0 && (source === null || day > source)) {
      source = day
    }
  }
  return source
}

/**
 * "Traer tareas de ayer" disponible: no se usó hoy, Hoy no tiene tareas y existe un día de
 * origen.
 */
export function canCarryOver(note: Note, today: DayKey): boolean {
  return (
    note.lastCarryOver !== today &&
    tasksOf(note, today).length === 0 &&
    carryOverSource(note, today) !== null
  )
}

/**
 * Copia (no mueve) las tareas del día de origen al final de la lista de `today`, todas con
 * `done: false` y con ids nuevos (tareas y subtareas); fija `lastCarryOver = today`. Si el
 * origen tiene nota y Hoy no, también copia la nota (SPEC 13), expandida (SPEC 16).
 * Si `canCarryOver` es falso devuelve el mismo `Note`.
 */
export function carryOver(note: Note, today: DayKey, newId: () => string): Note {
  if (!canCarryOver(note, today)) return note
  const source = carryOverSource(note, today)!
  const copies = note.days[source].map((task): Task => ({
    ...task,
    id: newId(),
    done: false,
    subtasks: task.subtasks.map((sub) => ({ ...sub, id: newId(), done: false }))
  }))
  const withTasks: Note = {
    ...withDay(note, today, [...tasksOf(note, today), ...copies]),
    lastCarryOver: today
  }
  return dayNote(note, today) === ''
    ? setDayNote(withTasks, today, dayNote(note, source))
    : withTasks
}

// ---------------------------------------------------------------------------------------------
// Plantillas (SPEC 12)
// ---------------------------------------------------------------------------------------------

/** Nombre de grupo recortado y cortado a `TEMPLATE_NAME_MAX` caracteres ('' = inválido). */
function cleanGroupName(name: string): string {
  return name.trim().slice(0, TEMPLATE_NAME_MAX).trim()
}

const findGroup = (note: Note, groupId: string): TemplateGroup | undefined =>
  templateGroups(note).find((g) => g.id === groupId)

/** Añade un grupo vacío al final. Mismo `Note` si el nombre limpio es vacío. */
export function addTemplateGroup(note: Note, name: string, id: string): Note {
  const cleaned = cleanGroupName(name)
  if (!cleaned) return note
  return { ...note, templates: [...templateGroups(note), { id, name: cleaned, tasks: [] }] }
}

/** Mismo `Note` si el id no existe, el nombre limpio es vacío o no cambia. */
export function renameTemplateGroup(note: Note, groupId: string, name: string): Note {
  const cleaned = cleanGroupName(name)
  const group = findGroup(note, groupId)
  if (!cleaned || !group || group.name === cleaned) return note
  return withGroup(note, groupId, (g) => ({ ...g, name: cleaned }))
}

/** Borra el grupo y sus tareas. Mismo `Note` si el id no existe. */
export function deleteTemplateGroup(note: Note, groupId: string): Note {
  if (!findGroup(note, groupId)) return note
  return { ...note, templates: templateGroups(note).filter((g) => g.id !== groupId) }
}

/**
 * Mueve el grupo a la posición final `toIndex` (limitada a `[0, n − 1]`). Mismo `Note` si el id
 * no existe, `toIndex` no es un entero o el grupo ya está en esa posición.
 */
export function moveTemplateGroup(note: Note, groupId: string, toIndex: number): Note {
  if (!Number.isInteger(toIndex)) return note
  const groups = templateGroups(note)
  const from = groups.findIndex((g) => g.id === groupId)
  if (from === -1) return note
  const to = Math.min(Math.max(toIndex, 0), groups.length - 1)
  if (from === to) return note
  const next = [...groups]
  const [group] = next.splice(from, 1)
  next.splice(to, 0, group)
  return { ...note, templates: next }
}

/**
 * Añade una tarea sin marcar al final del grupo. Mismas reglas que `addTask` (texto vacío u hora
 * inválida no crean nada); mismo `Note` si el grupo no existe. Un grupo plegado se despliega para
 * que la tarea nueva se vea.
 */
export function addTemplateTask(
  note: Note,
  groupId: string,
  text: string,
  ctx: NewItemContext,
  hour?: number
): Note {
  if (!findGroup(note, groupId)) return note
  const task = newTask(text, ctx, hour)
  if (!task) return note
  return withGroup(note, groupId, (g) => ({
    ...g,
    tasks: [...g.tasks, task],
    ...(g.collapsed ? { collapsed: false } : {})
  }))
}

/** Pliega o despliega el grupo. Mismo `Note` si el id no existe. */
export function toggleTemplateGroupCollapsed(note: Note, groupId: string): Note {
  if (!findGroup(note, groupId)) return note
  return withGroup(note, groupId, (g) => ({ ...g, collapsed: !g.collapsed }))
}

/**
 * Copia todas las tareas del grupo, en su orden, al final de la lista de `day` (aunque ya tenga
 * tareas). Cada copia y cada subtarea tiene id nuevo y `done: false`; conservan texto, hora y
 * `collapsed`; `createdAt` = `now`. El grupo no cambia. Mismo `Note` si el grupo no existe o no
 * tiene tareas.
 */
export function copyTemplateToDay(
  note: Note,
  groupId: string,
  day: DayKey,
  newId: () => string,
  now: string
): Note {
  const group = findGroup(note, groupId)
  if (!group || group.tasks.length === 0) return note
  const copies = group.tasks.map((task): Task => ({
    ...task,
    id: newId(),
    done: false,
    createdAt: now,
    subtasks: task.subtasks.map((sub) => ({ ...sub, id: newId(), done: false }))
  }))
  return withDay(note, day, [...tasksOf(note, day), ...copies])
}

/**
 * Tareas y subtareas hechas sumando todos los días (las plantillas no tienen checks). Si sube tras
 * una acción del usuario, algo se marcó: suena el "tic" (SPEC 17).
 */
export function doneInDays(note: Note): number {
  return Object.values(note.days).reduce((sum, tasks) => sum + progress(tasks).done, 0)
}

/**
 * El día se acaba de completar (SPEC 17, celebración): antes faltaba algo y ahora está todo hecho,
 * con al menos una tarea. Abrir la app o cambiar a un día ya completo no pasa por aquí.
 */
export function justCompleted(before: Progress, after: Progress): boolean {
  return after.total > 0 && after.done === after.total && before.done < before.total
}

/** Cuenta tareas y subtareas de una lista: M = todas, N = las que tienen `done`. */
export function progress(tasks: readonly Task[]): Progress {
  let total = 0
  let done = 0
  for (const task of tasks) {
    total += 1
    if (task.done) done += 1
    for (const sub of task.subtasks) {
      total += 1
      if (sub.done) done += 1
    }
  }
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) }
}
