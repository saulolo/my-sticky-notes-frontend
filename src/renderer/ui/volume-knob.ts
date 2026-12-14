import { PERCENT_STEP } from '../../core/domain/window-prefs'
import { el } from './dom'

export interface VolumeKnobView {
  element: HTMLElement
  /** Coloca la perilla en `percent` (no dispara `onCommit`). */
  set(percent: number): void
}

export interface VolumeKnobHandlers {
  /** El volumen quedó elegido: al soltar la perilla, o un momento después de la rueda o el teclado. */
  onCommit(percent: number): void
}

/** Píxeles de arrastre vertical por cada 1 %. */
const PX_PER_PERCENT = 1
/** Espera tras la última vuelta de rueda o tecla antes de confirmar (y sonar una sola vez). */
const COMMIT_DELAY_MS = 350
/** Recorrido de la perilla: de −135° (0 %) a +135° (100 %). */
const SWEEP_DEG = 270

const clamp = (value: number): number => Math.min(100, Math.max(0, value))
const toStep = (value: number): number => clamp(Math.round(value / PERCENT_STEP) * PERCENT_STEP)

/**
 * Perilla de volumen tipo grabadora (SPEC 17), pequeña con el porcentaje al lado; el nombre va
 * en `aria-label` (y en el `title` de la ficha que la contiene): arrastrar arriba sube y abajo baja, la rueda y las
 * flechas van de 5 en 5, Inicio = 0 %, Fin = 100 %. El arco de acento y la marca muestran el nivel.
 */
export function createVolumeKnob(label: string, handlers: VolumeKnobHandlers): VolumeKnobView {
  // Arco de 270° abierto abajo, centro (20, 20), radio 16: de −135° a +135° desde arriba.
  const arc = 'M 8.686 31.314 A 16 16 0 1 1 31.314 31.314'
  const element = el(`
    <div class="volume">
      <div class="volume-knob" role="slider" tabindex="0" aria-label="${label}" aria-valuemin="0" aria-valuemax="100">
        <svg width="24" height="24" viewBox="0 0 40 40" aria-hidden="true">
          <path class="volume-track" d="${arc}" pathLength="100"></path>
          <path class="volume-fill" d="${arc}" pathLength="100"></path>
          <circle class="volume-cap" cx="20" cy="20" r="11"></circle>
          <line class="volume-mark" x1="20" y1="11.5" x2="20" y2="15.5"></line>
        </svg>
      </div>
      <span class="volume-value" aria-hidden="true"></span>
    </div>`)
  const knob = element.querySelector<HTMLElement>('.volume-knob')!
  const fill = element.querySelector<SVGPathElement>('.volume-fill')!
  const mark = element.querySelector<SVGLineElement>('.volume-mark')!
  const valueText = element.querySelector<HTMLElement>('.volume-value')!
  let value = 100

  function show(percent: number): void {
    value = percent
    valueText.textContent = `${percent} %`
    knob.setAttribute('aria-valuenow', String(percent))
    knob.setAttribute('aria-valuetext', `${percent} %`)
    // Al 0 % sin trazo (no queda un punto suelto).
    fill.style.strokeDasharray = percent === 0 ? '0 100' : `${percent} 100`
    const angle = -SWEEP_DEG / 2 + (SWEEP_DEG * percent) / 100
    mark.setAttribute('transform', `rotate(${angle} 20 20)`)
  }

  let commitTimer: ReturnType<typeof setTimeout> | null = null
  function commitSoon(): void {
    if (commitTimer !== null) clearTimeout(commitTimer)
    commitTimer = setTimeout(() => {
      commitTimer = null
      handlers.onCommit(value)
    }, COMMIT_DELAY_MS)
  }

  /** Cambio por rueda o teclado: se ve al instante y se confirma al parar. */
  function step(next: number): void {
    const target = toStep(next)
    if (target === value) return
    show(target)
    commitSoon()
  }

  // Arrastre vertical con captura del puntero: el valor sale del punto de partida.
  let drag: { startY: number; startValue: number; pointerId: number } | null = null
  knob.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return
    event.preventDefault()
    knob.focus()
    knob.setPointerCapture(event.pointerId)
    drag = { startY: event.clientY, startValue: value, pointerId: event.pointerId }
    knob.classList.add('is-dragging')
  })
  knob.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return
    const next = toStep(drag.startValue + (drag.startY - event.clientY) / PX_PER_PERCENT)
    if (next !== value) show(next)
  })
  const endDrag = (event: PointerEvent): void => {
    if (!drag || event.pointerId !== drag.pointerId) return
    const changed = value !== drag.startValue
    drag = null
    knob.classList.remove('is-dragging')
    if (changed) handlers.onCommit(value)
  }
  knob.addEventListener('pointerup', endDrag)
  knob.addEventListener('pointercancel', endDrag)

  knob.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault()
      step(value + (event.deltaY < 0 ? PERCENT_STEP : -PERCENT_STEP))
    },
    { passive: false }
  )

  knob.addEventListener('keydown', (event) => {
    const keys: Record<string, number> = {
      ArrowUp: value + PERCENT_STEP,
      ArrowRight: value + PERCENT_STEP,
      ArrowDown: value - PERCENT_STEP,
      ArrowLeft: value - PERCENT_STEP,
      Home: 0,
      End: 100
    }
    if (!(event.key in keys)) return
    event.preventDefault()
    step(keys[event.key])
  })

  show(value)
  return {
    element,
    set(percent): void {
      if (drag) return
      show(toStep(percent))
    }
  }
}
