import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import './styles/tokens.css'
import './styles/app.css'

import { NoteStore } from '../core/application/note-store'
import { deleteDayNoteText, deleteSubtaskText, deleteTaskText } from '../core/domain/confirm-text'
import { shortDateLabel } from '../core/domain/date-label'
import { addDays, dayDate, dayKey, dayLabel, pastDays, type DayKey } from '../core/domain/day'
import { alertMessage, dueAlertTasks, msUntilNextHour } from '../core/domain/hour-alert'
import type { Note } from '../core/domain/note'
import {
  isDockSide,
  isHourFormat,
  isTextSize,
  type DockSide,
  type HourFormat,
  type TextSize
} from '../core/domain/window-prefs'
import {
  dayNote,
  doneInDays,
  isDayNoteCollapsed,
  justCompleted,
  progress,
  tasksOf,
  templateGroups
} from '../core/domain/note-operations'
import { IpcNoteRepository } from './infrastructure/ipc-note-repository'
import { createCarryOver } from './ui/carry-over'
import { createConfirm } from './ui/confirm'
import { createDayNotes } from './ui/day-notes'
import { el } from './ui/dom'
import { createFooter } from './ui/footer'
import { createHeader } from './ui/header'
import { playAlert, playTick, setAlertVolume } from './ui/alert-sound'
import { createProgress, deleteAllText } from './ui/progress'
import { createResizeHandles } from './ui/resize-handles'
import { createSettings } from './ui/settings'
import { createThemeController } from './ui/theme'
import { createTaskList } from './ui/task-list'
import { createTemplateList, type TemplateTaskHandlers } from './ui/template-list'

const clock = { now: (): Date => new Date() }
const today = (): DayKey => dayKey(clock.now())

/** Lo que muestra la lista: un día o la pestaña Plantillas (SPEC 12). */
type View = { kind: 'day'; day: DayKey } | { kind: 'templates' }

// Al abrir la app la vista es siempre Hoy (no se guarda).
let view: View = { kind: 'day', day: today() }

const store = new NoteStore({
  repository: new IpcNoteRepository(),
  clock,
  newId: () => crypto.randomUUID(),
  onSaveError: (error) => console.error('No se pudo guardar la nota', error)
})

// Estado de la ventana (lo guarda y aplica el proceso principal).
let pinned = false
let alwaysOnTop = false
let hourAlerts = false
/** "Preguntar antes de borrar" (SPEC 17). */
let confirmDelete = false
/** "Sonido al marcar" (SPEC 17). */
let checkSound = false
/** "Celebración" (SPEC 17): encendida por defecto. */
let celebrate = true
let collapsed = false
let closing = false

function logWindowError(action: string): (error: unknown) => void {
  return (error) => console.error(`No se pudo ${action}`, error)
}

function applyPinned(): void {
  header.setPinned(pinned)
  footer.setPinned(pinned)
}

/** Anclada: la clase en la raíz quita los márgenes de arriba, derecha y abajo. */
function applyDocked(docked: boolean): void {
  document.documentElement.classList.toggle('is-docked', docked)
}

// Antes del primer cuadro: el main pasa `?docked=1` si la ventana nace anclada.
applyDocked(new URLSearchParams(location.search).get('docked') === '1')
/** Lado de anclaje (SPEC 17): `data-dock-side` en la raíz da los márgenes de la anclada. */
function applyDockSide(side: DockSide): void {
  document.documentElement.dataset.dockSide = side
}
const sideFromUrl = new URLSearchParams(location.search).get('dockSide')
applyDockSide(isDockSide(sideFromUrl) ? sideFromUrl : 'right')
// Tema (SPEC 17): también antes del primer cuadro, con `?theme=`.
const theme = createThemeController()

/** Tamaño de texto del contenido (SPEC 17): `data-text-size` en la raíz; Normal = sin atributo. */
function applyTextSize(size: TextSize): void {
  if (size === 'normal') delete document.documentElement.dataset.textSize
  else document.documentElement.dataset.textSize = size
}
const sizeFromUrl = new URLSearchParams(location.search).get('textSize')
let textSize: TextSize = isTextSize(sizeFromUrl) ? sizeFromUrl : 'normal'
applyTextSize(textSize)
// Formato de hora (SPEC 17): `data-hour-format` en la raíz (ancho de los campos de hora en 12 h).
const formatFromUrl = new URLSearchParams(location.search).get('hourFormat')
let hourFormat: HourFormat = isHourFormat(formatFromUrl) ? formatFromUrl : '24h'
function applyHourFormat(format: HourFormat): void {
  document.documentElement.dataset.hourFormat = format
}
applyHourFormat(hourFormat)
window.stickyApi.onDockedChange(applyDocked)

function applyCollapsed(): void {
  note.classList.toggle('is-collapsed', collapsed)
  header.setCollapsed(collapsed)
}

/**
 * Colapsa o expande. Al colapsar se oculta el cuerpo y luego se achica la ventana;
 * al expandir, al revés. La promesa termina con el cuerpo ya visible/oculto.
 */
function setCollapsed(value: boolean): Promise<void> {
  collapsed = value
  const resize = window.stickyApi.setCollapsed(collapsed).catch(logWindowError('colapsar'))
  if (collapsed) {
    applyCollapsed()
    return resize
  }
  return resize.then(applyCollapsed)
}

function selectDay(day: DayKey): void {
  if (view.kind === 'day' && view.day === day) return
  view = { kind: 'day', day }
  render(store.getNote())
}

function selectTemplates(): void {
  if (view.kind === 'templates') return
  view = { kind: 'templates' }
  render(store.getNote())
}

const header = createHeader({
  onSelectDay: selectDay,
  onSelectTemplates: selectTemplates,
  // Ayer ya tiene su pestaña: el menú lista solo los días anteriores (hoy − 2 a hoy − 5).
  getPastDays: () => {
    const todayKey = today()
    const yesterday = addDays(todayKey, -1)
    return pastDays(store.getNote(), todayKey)
      .filter((day) => day !== yesterday)
      .map((day) => ({ day, label: dayLabel(day, todayKey) }))
  },
  // Colapsado, el panel de Configuración se recortaría: primero se expande.
  beforeOpenSettings: () => (collapsed ? setCollapsed(false) : Promise.resolve()),
  onOpenSettings: () => settings.open(),
  // Colapsada la fila de días se oculta. Solo en Plantillas hay "+" (crea un grupo).
  onNewGroup: () => templateList.openNewGroup(),
  onToggleAlwaysOnTop: () => {
    alwaysOnTop = !alwaysOnTop
    header.setAlwaysOnTop(alwaysOnTop)
    window.stickyApi.setAlwaysOnTop(alwaysOnTop).catch(logWindowError('poner siempre encima'))
  },
  onTogglePin: () => {
    pinned = !pinned
    applyPinned()
    window.stickyApi.setPinned(pinned).catch(logWindowError('fijar la ventana'))
  },
  onToggleCollapse: () => void setCollapsed(!collapsed),
  onMinimizeToTaskbar: () => window.stickyApi.minimize(),
  onClose: () => closeApp()
})

/** Guarda los cambios pendientes y recién entonces sale de la app (× o "Salir" de la bandeja). */
function closeApp(): void {
  if (closing) return
  closing = true
  store
    .flush()
    .catch(logWindowError('guardar antes de cerrar'))
    .finally(() => void window.stickyApi.close())
}
window.stickyApi.onRequestQuit(closeApp)
// Panel de Configuración (SPEC 17): al cerrarse, el foco vuelve al engranaje.
const settings = createSettings({
  onOpenLink: (key) => window.stickyApi.openLink(key),
  onClose: () => header.focusSettings(),
  onConfirmDeleteChange: (on) => {
    confirmDelete = on
    window.stickyApi
      .setConfirmDelete(on)
      .catch(logWindowError('guardar "Preguntar antes de borrar"'))
  },
  onHourAlertsChange: (on) => changeHourAlerts(on),
  // Bandeja del sistema (SPEC 17): main pone el icono y saca la nota de la barra de tareas.
  onTrayModeChange: (on) =>
    window.stickyApi.setTrayMode(on).catch(logWindowError('guardar "Bandeja del sistema"')),
  // Lado de anclaje (SPEC 17): primero los márgenes aquí, luego main mueve la ventana.
  onDockSideChange: (side) => {
    applyDockSide(side)
    window.stickyApi.setDockSide(side).catch(logWindowError('guardar el lado de anclaje'))
  },
  onCelebrateChange: (on) => {
    celebrate = on
    window.stickyApi.setCelebrate(on).catch(logWindowError('guardar "Celebración"'))
  },
  // Sonido al marcar (SPEC 17): al encenderlo suena una vez de prueba.
  onCheckSoundChange: (on) => {
    checkSound = on
    window.stickyApi.setCheckSound(on).catch(logWindowError('guardar "Sonido al marcar"'))
    if (on) playTick()
  },
  // Iniciar con Windows (SPEC 17): el main lo guarda y lo registra (solo con la app instalada).
  onLaunchAtLoginChange: (on) =>
    window.stickyApi.setLaunchAtLogin(on).catch(logWindowError('guardar "Iniciar con Windows"')),
  // Exportar notas (SPEC 17): primero se guardan los cambios pendientes del renderer.
  onExportNotes: async () => {
    await store.flush()
    return window.stickyApi.exportNotes()
  },
  onOpenDataFolder: () => window.stickyApi.openDataFolder(),
  // Tamaño de texto (SPEC 17): se aplica al instante y se guarda.
  onTextSizeChange: (size) => {
    textSize = size
    applyTextSize(size)
    window.stickyApi.setTextSize(size).catch(logWindowError('guardar el tamaño de texto'))
  },
  // Formato de hora (SPEC 17): redibuja todas las horas visibles y se guarda.
  onHourFormatChange: (format) => {
    hourFormat = format
    applyHourFormat(format)
    render(store.getNote())
    window.stickyApi.setHourFormat(format).catch(logWindowError('guardar el formato de hora'))
  },
  // Volumen del aviso (SPEC 17): se usa ya, se guarda y suena la prueba con el volumen nuevo.
  onAlertVolumeChange: (percent) => {
    setAlertVolume(percent)
    window.stickyApi.setAlertVolume(percent).catch(logWindowError('guardar el volumen del aviso'))
    playAlert()
  },
  // Opacidad (SPEC 17): main la aplica a la ventana y la guarda en cada paso.
  onOpacityChange: (percent) => window.stickyApi.setOpacity(percent),
  // Apariencia (SPEC 17): se pinta al instante y se guarda.
  onThemeChange: (id) => {
    theme.set(id)
    window.stickyApi.setTheme(id).catch(logWindowError('guardar el tema'))
  }
})
settings.setTheme(theme.current())
settings.setTextSize(textSize)
settings.setHourFormat(hourFormat)
// Botones de formato (SPEC 13): solo actúan sobre el bloc de notas del día.
const footer = createFooter({ onFormat: (format) => dayNotes.applyFormat(format) })
// Confirmación de borrado dentro de la nota (grupo de plantillas y "Borrar todas" siempre; tarea,
// subtarea y nota del día con "Preguntar antes de borrar", SPEC 17).
const confirmBox = createConfirm()

/** Aviso por hora (SPEC 11), solo desde la Configuración (SPEC 17). */
function changeHourAlerts(on: boolean): void {
  hourAlerts = on
  settings.setHourAlerts(on)
  window.stickyApi.setHourAlerts(on).catch(logWindowError('guardar el aviso por hora'))
  // Vista previa: al encender suena el mp3 una vez (sin toast).
  if (on) playAlert()
}

/** Borrado suelto (SPEC 17): pregunta solo con "Preguntar antes de borrar" encendido. */
/**
 * Marcar y desmarcar (check, "Marcar todas"), SPEC 17: si la acción marcó algo como hecho y el
 * "Sonido al marcar" está encendido, suena el tic una vez; si completó el día activo y la
 * "Celebración" está encendida, el anillo lo celebra.
 */
function withCheckFeedback(action: () => unknown): void {
  const day = view.kind === 'day' ? view.day : null
  const before = store.getNote()
  action()
  const after = store.getNote()
  if (checkSound && doneInDays(after) > doneInDays(before)) playTick()
  if (
    celebrate &&
    day !== null &&
    justCompleted(progress(tasksOf(before, day)), progress(tasksOf(after, day)))
  ) {
    progressView.celebrate()
  }
}

function deleteMaybeConfirm(text: string, opener: HTMLElement, onConfirm: () => void): void {
  if (confirmDelete) confirmBox.ask(text, opener, onConfirm)
  else onConfirm()
}
const progressView = createProgress({
  // "+" y "Notas del día" junto al anillo (SPEC 13); el bloque solo se ve en los días.
  onNewTask: () => taskList.openAddRow(),
  onOpenNotes: () => dayNotes.open(),
  onSetAllDone: (done) => {
    if (view.kind !== 'day') return
    const day = view.day
    withCheckFeedback(() => store.setAllDone(day, done))
  },
  // "Borrar todas" (SPEC 12): todas las tareas del día activo y su nota (SPEC 13), tras confirmar.
  onDeleteAll: (opener) => {
    if (view.kind !== 'day') return
    const day = view.day
    const current = store.getNote()
    const count = tasksOf(current, day).length
    if (count === 0) return
    const hasNote = dayNote(current, day) !== ''
    confirmBox.ask(deleteAllText(count, day, today(), hasNote), opener, () =>
      store.deleteAllTasks(day)
    )
  }
})
/** Acciones por id de una lista de tareas: valen igual para un día que para un grupo. */
const taskHandlers: TemplateTaskHandlers = {
  currentHour: () => clock.now().getHours(),
  hourFormat: () => hourFormat,
  onSetTaskHour: (taskId, hour) => store.setTaskHour(taskId, hour),
  onToggleTask: (id) => withCheckFeedback(() => store.toggleTask(id)),
  onAddSubtask: (taskId, text) => store.addSubtask(taskId, text),
  onToggleSubtask: (taskId, subtaskId) =>
    withCheckFeedback(() => store.toggleSubtask(taskId, subtaskId)),
  onToggleSubtasksCollapsed: (taskId) => store.toggleSubtasksCollapsed(taskId),
  onEditTask: (taskId, text) => store.editTask(taskId, text),
  onEditSubtask: (taskId, subtaskId, text) => store.editSubtask(taskId, subtaskId, text),
  onDeleteTask: (taskId, text, opener) =>
    deleteMaybeConfirm(deleteTaskText(text), opener, () => store.deleteTask(taskId)),
  onDeleteSubtask: (taskId, subtaskId, text, opener) =>
    deleteMaybeConfirm(deleteSubtaskText(text), opener, () =>
      store.deleteSubtask(taskId, subtaskId)
    ),
  onMoveTask: (taskId, toIndex) => store.moveTask(taskId, toIndex),
  onMoveSubtask: (taskId, subtaskId, toIndex) => store.moveSubtask(taskId, subtaskId, toIndex),
  onMoveSubtaskToTask: (fromTaskId, subtaskId, toTaskId, toIndex) =>
    store.moveSubtaskToTask(fromTaskId, subtaskId, toTaskId, toIndex)
}

// Lista del día.
const taskList = createTaskList({
  ...taskHandlers,
  onAdd: (text, hour) => view.kind === 'day' && store.addTask(view.day, text, hour)
})

// Plantillas (SPEC 12): grupos apilados y plegables, en el sitio de la lista del día.
const templateList = createTemplateList({
  task: taskHandlers,
  onAddTask: (groupId, text, hour) => store.addTemplateTask(groupId, text, hour),
  onToggleCollapsed: (groupId) => store.toggleTemplateGroupCollapsed(groupId),
  onRenameGroup: (groupId, name) => store.renameTemplateGroup(groupId, name),
  onDeleteGroup: (groupId) => store.deleteTemplateGroup(groupId),
  confirm: (text, opener, onConfirm) => confirmBox.ask(text, opener, onConfirm),
  onMoveGroup: (groupId, toIndex) => store.moveTemplateGroup(groupId, toIndex),
  // Copia al final de Hoy y cambia a Hoy para ver el resultado.
  onCopyToToday: (groupId) => {
    if (store.copyTemplateToToday(groupId)) selectDay(today())
  },
  // Al final, desplegado y a la vista (un nombre vacío no crea nada).
  onCreateGroup: (name) => {
    const id = store.addTemplateGroup(name)
    if (id !== null) templateList.reveal(id)
  }
})

// "Traer tareas de ayer" (SPEC 07): vive dentro de la lista, tras la fila de nueva tarea.
const carryOver = createCarryOver({ onCarryOver: () => store.carryOver() })
// Bloc de notas del día (SPEC 13): debajo de todo, también de "Traer tareas de ayer".
const dayNotes = createDayNotes({
  onChange: (day, html) => store.setDayNote(day, html),
  onCollapsedChange: (day, collapsed) => store.setDayNoteCollapsed(day, collapsed),
  confirmDelete: (day, opener, onConfirm) =>
    deleteMaybeConfirm(deleteDayNoteText(day, today()), opener, onConfirm),
  onFocusChange: (focused) => footer.setFormatEnabled(focused),
  onFormatState: (state) => footer.setFormatState(state)
})
taskList.tail.append(carryOver.element, dayNotes.element)

const resizeHandles = createResizeHandles({
  isEnabled: () => !collapsed && !document.documentElement.classList.contains('is-docked'),
  onStart: (edge, screenY) => window.stickyApi.resizeStart(edge, screenY),
  onMove: (screenY) => window.stickyApi.resizeMove(screenY),
  onEnd: () => window.stickyApi.resizeEnd()
})

const note = el('<section class="note" aria-label="Nota adhesiva"></section>')
note.append(
  header.element,
  header.dayRow,
  ...progressView.elements,
  taskList.element,
  templateList.element,
  footer.element,
  ...resizeHandles.elements,
  settings.element,
  confirmBox.element
)
document.getElementById('app')!.append(note)

function render(current: Note): void {
  const todayKey = today()
  const day = view.kind === 'day' ? view.day : null
  header.setDays(addDays(todayKey, -1), todayKey, addDays(todayKey, 1), day)
  // Plantillas no es un día: la cabecera muestra la fecha de hoy.
  header.setDate(shortDateLabel(dayDate(day ?? todayKey)))
  // Las plantillas no tienen progreso: el bloque (anillo, conteo, "Marcar todas", aviso) se oculta.
  for (const element of progressView.elements) element.hidden = day === null

  // Plantillas y la lista del día ocupan el mismo sitio: se ve una u otra.
  taskList.element.hidden = day === null
  templateList.element.hidden = day !== null
  // Se pintan aunque estén ocultas: así no se pierde el estado de edición al cambiar de pestaña.
  templateList.render(templateGroups(current))

  if (day === null) {
    carryOver.setVisible(false)
    return
  }

  const tasks = tasksOf(current, day)
  taskList.render(tasks)
  dayNotes.setContent(day, dayNote(current, day), isDayNoteCollapsed(current, day))
  const { done, total, percent } = progress(tasks)
  progressView.update(done, total, percent)
  // Solo en Hoy, con Hoy vacío, sin uso previo hoy y con un día de origen.
  carryOver.setVisible(day === todayKey && store.canCarryOver())
}

store.subscribe(render)
render(store.getNote())

// Carga la nota guardada. Si falla, la app sigue con la nota vacía.
store.load().catch((error) => console.error('No se pudo cargar la nota', error))

// ---------- Cambio de día a las 00:00 ----------
// Día que la UI considera "Hoy". Se actualiza al dispararse el temporizador.
let currentDay = today()

/** Milisegundos hasta las próximas 00:00 locales (recalculado en cada disparo: horario de verano). */
function msUntilMidnight(): number {
  const now = clock.now()
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return midnight.getTime() - now.getTime()
}

function onMidnight(): void {
  const previous = currentDay
  currentDay = today()
  if (currentDay !== previous) {
    // Si se veía el día que acaba de terminar o Mañana, pasa a Hoy. Un día del historial se queda,
    // y Plantillas también (no es un día, SPEC 12).
    if (view.kind === 'day' && (view.day === previous || view.day === addDays(previous, 1))) {
      view = { kind: 'day', day: currentDay }
    }
    store.rollOver()
    // Refresca etiquetas y pestañas aunque la rotación no haya cambiado la nota.
    render(store.getNote())
  }
  scheduleMidnight()
}

function scheduleMidnight(): void {
  // Si el temporizador se adelanta, `onMidnight` no ve cambio de día y se reprograma.
  setTimeout(onMidnight, msUntilMidnight() + 1000)
}

scheduleMidnight()

// ---------- Aviso por hora (SPEC 11) ----------
/** Holgura tras el instante exacto: un temporizador que dispara un pelo antes no vería la hora nueva. */
const HOUR_ALERT_SLACK_MS = 100

/**
 * Se dispara cerca de cada HH:00. Solo avisa si la hora local sigue siendo la programada (si el PC
 * estuvo suspendido y despertó en otra hora, el aviso perdido no se recupera). Siempre reprograma.
 */
function onHourAlert(expectedHour: number): void {
  const now = clock.now()
  if (hourAlerts && now.getHours() === expectedHour) {
    const due = dueAlertTasks(store.getNote(), today(), expectedHour)
    if (due.length > 0) {
      playAlert()
      window.stickyApi.notifyAlert(alertMessage(expectedHour, due, hourFormat))
    }
  }
  scheduleHourAlert()
}

function scheduleHourAlert(): void {
  const now = clock.now()
  const expectedHour = (now.getHours() + 1) % 24
  setTimeout(() => onHourAlert(expectedHour), msUntilNextHour(now) + HOUR_ALERT_SLACK_MS)
}

scheduleHourAlert()

// Clic en el aviso: el main ya trajo la ventana al frente; aquí se expande y se va a Hoy.
window.stickyApi.onOpenToday(() => {
  selectDay(today())
  if (collapsed) void setCollapsed(false)
})

// Estado guardado de la ventana. La ventana ya se creó con la altura y el "fijado" correctos.
window.stickyApi
  .getWindowPrefs()
  .then((prefs) => {
    pinned = prefs.pinned
    collapsed = prefs.collapsed
    alwaysOnTop = prefs.alwaysOnTop
    header.setAlwaysOnTop(alwaysOnTop)
    hourAlerts = prefs.hourAlerts
    confirmDelete = prefs.confirmDelete ?? false
    settings.setConfirmDelete(confirmDelete)
    settings.setHourAlerts(hourAlerts)
    settings.setLaunchAtLogin(prefs.launchAtLogin ?? prefs.pinned)
    checkSound = prefs.checkSound ?? false
    settings.setCheckSound(checkSound)
    celebrate = prefs.celebrate ?? true
    settings.setCelebrate(celebrate)
    settings.setTrayMode(prefs.trayMode ?? false)
    applyDockSide(prefs.dockSide ?? 'right')
    settings.setDockSide(prefs.dockSide ?? 'right')
    if (prefs.theme && prefs.theme !== theme.current()) theme.set(prefs.theme)
    settings.setTheme(theme.current())
    textSize = prefs.textSize ?? 'normal'
    applyTextSize(textSize)
    settings.setTextSize(textSize)
    // Ya llegó en `?hourFormat=`; por si acaso, el guardado manda (la clave de cada fila
    // incluye el formato: el siguiente render la redibuja).
    hourFormat = prefs.hourFormat ?? '24h'
    applyHourFormat(hourFormat)
    settings.setHourFormat(hourFormat)
    settings.setOpacity(prefs.opacity ?? 100)
    setAlertVolume(prefs.alertVolume ?? 100)
    settings.setAlertVolume(prefs.alertVolume ?? 100)
    applyDocked(prefs.docked)
    applyPinned()
    applyCollapsed()
  })
  .catch(logWindowError('leer las preferencias de ventana'))

// Alt+F4 / cierre de ventana: guarda lo pendiente sin esperar al debounce.
window.addEventListener('beforeunload', () => {
  void store.flush()
})
