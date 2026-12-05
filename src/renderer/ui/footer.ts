import { el } from './dom'
import { icons } from './icons'

/** Formatos del bloc de notas que aplican los botones del pie (SPEC 13). */
export type NoteFormat = 'bold' | 'italic' | 'underline' | 'strike' | 'list'

export const NOTE_FORMATS: readonly NoteFormat[] = ['bold', 'italic', 'underline', 'strike', 'list']

export type FormatState = Record<NoteFormat, boolean>

export interface FooterView {
  element: HTMLElement
  /** Muestra u oculta "Fijada" a la derecha del pie. */
  setPinned(pinned: boolean): void
  /** Habilita los botones de formato (solo con el foco en el bloc de notas). */
  setFormatEnabled(enabled: boolean): void
  /** `aria-pressed` de cada botón de formato según la posición del cursor. */
  setFormatState(state: FormatState): void
}

export interface FooterHandlers {
  onFormat(format: NoteFormat): void
}

function toolButton(label: string, icon: string, format?: NoteFormat): string {
  const extra = format === undefined ? '' : ` data-format="${format}" aria-pressed="false" disabled`
  return `<button class="ib tb" type="button" aria-label="${label}"${extra} title="${label}">${icon}</button>`
}

export function createFooter(handlers: FooterHandlers): FooterView {
  const element = el(`
    <footer class="note-footer">
      ${toolButton('Negrita', icons.bold(), 'bold')}
      ${toolButton('Cursiva', icons.italic(), 'italic')}
      ${toolButton('Subrayado', icons.underline(), 'underline')}
      ${toolButton('Tachado', icons.strike(), 'strike')}
      <div class="divider"></div>
      ${toolButton('Lista con viñetas', icons.list(), 'list')}
      ${toolButton('Adjuntar imagen', icons.image())}
      <div class="footer-spacer"></div>
    </footer>`)

  const label = el('<span class="pinned-label">Fijada</span>')
  const formatButtons = [...element.querySelectorAll<HTMLButtonElement>('[data-format]')]

  for (const button of formatButtons) {
    // Sin robar el foco: el bloc conserva el cursor y la selección.
    button.addEventListener('mousedown', (event) => event.preventDefault())
    button.addEventListener('click', () => handlers.onFormat(button.dataset.format as NoteFormat))
  }

  return {
    element,
    setPinned(pinned: boolean): void {
      if (pinned) element.append(label)
      else label.remove()
    },
    setFormatEnabled(enabled) {
      for (const button of formatButtons) {
        button.disabled = !enabled
        if (!enabled) button.setAttribute('aria-pressed', 'false')
      }
    },
    setFormatState(state) {
      for (const button of formatButtons) {
        const on = state[button.dataset.format as NoteFormat] && !button.disabled
        button.setAttribute('aria-pressed', String(on))
      }
    }
  }
}
