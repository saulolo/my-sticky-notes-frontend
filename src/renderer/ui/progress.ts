import { ofDayText } from '../../core/domain/confirm-text'
import type { DayKey } from '../../core/domain/day'
import { el } from './dom'
import { icons } from './icons'

export interface ProgressView {
  elements: HTMLElement[]
  update(done: number, total: number, percent: number): void
  /** Celebración (SPEC 17): pulso del anillo y partículas durante ~1 s. */
  celebrate(): void
}

export interface ProgressHandlers {
  /** "+" junto al anillo: muestra la fila para añadir una tarea. */
  onNewTask(): void
  /** "Notas del día" (SPEC 13): muestra el bloc de notas del día con el foco puesto. */
  onOpenNotes(): void
  /** `true` = marcar todas; `false` = desmarcar todas. */
  onSetAllDone(done: boolean): void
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
  const ofDay = ofDayText(day, today)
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
      </div>
    </div>`)
  const ringFill = head.querySelector<SVGCircleElement>('.progress-ring-fill')!
  const ringWrap = head.querySelector<HTMLElement>('.progress-ring-wrap')!
  const count = head.querySelector<HTMLElement>('.progress-count')!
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

  const track = el(`<div class="progress-track"><div class="progress-fill"></div></div>`)
  const fill = track.querySelector<HTMLElement>('.progress-fill')!

  /** Lo que dura la celebración; luego se quitan la clase y las partículas. */
  const CELEBRATE_MS = 1100
  const PARTICLES = 12
  let celebrateTimer: ReturnType<typeof setTimeout> | null = null
  function celebrate(): void {
    if (celebrateTimer !== null) clearTimeout(celebrateTimer)
    ringWrap.querySelector('.confetti')?.remove()
    ringWrap.classList.remove('is-celebrating')
    // Reinicia la animación del pulso si llega otra seguida.
    void ringWrap.offsetWidth
    ringWrap.classList.add('is-celebrating')
    const burst = el(`<span class="confetti" aria-hidden="true"></span>`)
    for (let i = 0; i < PARTICLES; i++) {
      const angle = (360 / PARTICLES) * i + (i % 2 === 0 ? 8 : -8)
      const distance = 22 + (i % 3) * 6
      const piece = el(`<span class="confetti-piece"></span>`)
      piece.style.setProperty('--angle', `${angle}deg`)
      piece.style.setProperty('--distance', `${distance}px`)
      piece.classList.toggle('is-alt', i % 3 === 1)
      piece.classList.toggle('is-square', i % 2 === 1)
      burst.append(piece)
    }
    ringWrap.append(burst)
    celebrateTimer = setTimeout(() => {
      celebrateTimer = null
      burst.remove()
      ringWrap.classList.remove('is-celebrating')
    }, CELEBRATE_MS)
  }

  return {
    elements: [head, track],
    celebrate,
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
      // "Borrar todas" solo con todo hecho (tareas y subtareas), SPEC 17.
      deleteAllBtn.hidden = total === 0 || markAll
      fill.style.width = `${percent}%`
      // Trazo de `percent` unidades y hueco del resto; al 100 % sin hueco (cierra el círculo) y al
      // 0 % sin trazo (no queda una marca suelta arriba).
      ringFill.style.strokeDasharray = percent >= 100 ? '100 0' : `${percent} 100`
    }
  }
}
