import { dayLabel, type DayKey } from '../../core/domain/day'
import { el } from './dom'
import { icons } from './icons'

export interface ProgressView {
  elements: HTMLElement[]
  update(done: number, total: number, percent: number): void
  /** Refleja el estado del aviso por hora en el switch (no dispara `onToggleAlerts`). */
  setAlertsOn(on: boolean): void
}

export interface ProgressHandlers {
  /** "+" junto al anillo: muestra la fila para añadir una tarea. */
  onNewTask(): void
  /** "Notas del día" (SPEC 13): muestra el bloc de notas del día con el foco puesto. */
  onOpenNotes(): void
  /** `true` = marcar todas; `false` = desmarcar todas. */
  onSetAllDone(done: boolean): void
  /** El usuario encendió (`true`) o apagó (`false`) el aviso por hora. */
  onToggleAlerts(on: boolean): void
  /** Papelera "Borrar todas" (SPEC 12): `opener` recibe el foco si se cancela. */
  onDeleteAll(opener: HTMLElement): void
}

/**
 * Pregunta de "Borrar todas" (SPEC 12): "¿Borrar las 5 tareas de Hoy?", "¿Borrar la tarea de
 * Ayer?", "¿Borrar las 3 tareas del jueves, 12 nov?". Si el día tiene nota también se borra y se
 * menciona (SPEC 13): "¿Borrar las 3 tareas y la nota de Hoy?", "¿Borrar la tarea y la nota de Hoy?".
 */
export function deleteAllText(
  taskCount: number,
  day: DayKey,
  today: DayKey,
  hasNote = false
): string {
  const label = dayLabel(day, today)
  const named = ['Hoy', 'Ayer', 'Mañana'].includes(label)
  const ofDay = named ? `de ${label}` : `del ${label.charAt(0).toLowerCase()}${label.slice(1)}`
  const andNote = hasNote ? ' y la nota' : ''
  return taskCount === 1
    ? `¿Borrar la tarea${andNote} ${ofDay}?`
    : `¿Borrar las ${taskCount} tareas${andNote} ${ofDay}?`
}

/**
 * Bloque de progreso: anillo de 32 px a la izquierda con `hechas/total` dentro ("N de M hechas"
 * como `title`), acciones agrupadas a la derecha y barra debajo (SPEC 13). El anillo y la barra
 * muestran el mismo porcentaje. La fecha vive en la cabecera.
 */
export function createProgress(handlers: ProgressHandlers): ProgressView {
  // `pathLength="100"`: el trazo visible es `percent` unidades del círculo.
  const head = el(`
    <div class="progress-head">
      <div class="progress-ring-wrap" role="img">
        <svg class="progress-ring" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
          <circle class="progress-ring-track" cx="16" cy="16" r="14" pathLength="100"></circle>
          <circle class="progress-ring-fill" cx="16" cy="16" r="14" pathLength="100"></circle>
        </svg>
        <span class="progress-count" aria-hidden="true"></span>
      </div>
      <div class="progress-add">
        <button class="ib new-task" type="button" aria-label="Nueva tarea" title="Nueva tarea">${icons.plus(16)}</button>
        <button class="ib open-notes" type="button" aria-label="Notas del día" title="Notas del día">${icons.notes(15)}</button>
      </div>
      <div class="progress-actions">
        <button class="ib sm progress-all" type="button">${icons.checkCheck(14)}</button>
        <button class="ib sm progress-delete-all" type="button" title="Borrar todas" aria-label="Borrar todas">${icons.trash(14)}</button>
        <div class="divider progress-divider"></div>
        <div class="alert-toggle">
          ${icons.bell(14)}
          <button class="alert-switch" type="button" role="switch" aria-checked="false"></button>
        </div>
      </div>
    </div>`)
  const ringFill = head.querySelector<SVGCircleElement>('.progress-ring-fill')!
  const ringWrap = head.querySelector<HTMLElement>('.progress-ring-wrap')!
  const count = head.querySelector<HTMLElement>('.progress-count')!
  const divider = head.querySelector<HTMLElement>('.progress-divider')!
  head
    .querySelector<HTMLButtonElement>('.new-task')!
    .addEventListener('click', () => handlers.onNewTask())
  head
    .querySelector<HTMLButtonElement>('.open-notes')!
    .addEventListener('click', () => handlers.onOpenNotes())
  const allBtn = head.querySelector<HTMLButtonElement>('.progress-all')!
  // Estado del botón: lo que hará al pulsarlo (true = marcar todas).
  let markAll = true
  allBtn.addEventListener('click', () => handlers.onSetAllDone(markAll))
  const deleteAllBtn = head.querySelector<HTMLButtonElement>('.progress-delete-all')!
  deleteAllBtn.addEventListener('click', () => handlers.onDeleteAll(deleteAllBtn))

  const alertSwitch = head.querySelector<HTMLButtonElement>('.alert-switch')!
  let alertsOn = false
  const setAlertsOn = (on: boolean): void => {
    alertsOn = on
    const label = on ? 'Desactivar aviso por hora' : 'Activar aviso por hora'
    alertSwitch.setAttribute('aria-checked', String(on))
    alertSwitch.setAttribute('aria-label', label)
    alertSwitch.title = label
  }
  setAlertsOn(false)
  // Un <button> ya responde a clic, Espacio y Enter.
  alertSwitch.addEventListener('click', () => {
    setAlertsOn(!alertsOn)
    handlers.onToggleAlerts(alertsOn)
  })

  const track = el(`<div class="progress-track"><div class="progress-fill"></div></div>`)
  const fill = track.querySelector<HTMLElement>('.progress-fill')!

  return {
    elements: [head, track],
    setAlertsOn,
    update(done, total, percent): void {
      count.textContent = `${done}/${total}`
      count.classList.toggle('is-complete', total > 0 && done === total)
      const summary = `${done} de ${total} hechas`
      ringWrap.title = summary
      ringWrap.setAttribute('aria-label', summary)
      markAll = done < total
      const label = markAll ? 'Marcar todas' : 'Desmarcar todas'
      allBtn.title = label
      allBtn.setAttribute('aria-label', label)
      allBtn.classList.toggle('is-on', !markAll)
      allBtn.hidden = total === 0
      deleteAllBtn.hidden = total === 0
      divider.hidden = total === 0
      fill.style.width = `${percent}%`
      // Trazo de `percent` unidades y hueco del resto; al 100 % sin hueco (cierra el círculo) y al
      // 0 % sin trazo (no queda una marca suelta arriba).
      ringFill.style.strokeDasharray = percent >= 100 ? '100 0' : `${percent} 100`
    }
  }
}
