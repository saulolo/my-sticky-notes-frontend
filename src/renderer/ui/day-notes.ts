import type { DayKey } from '../../core/domain/day'
import { el } from './dom'
import { icons } from './icons'
import { NOTE_FORMATS, type FormatState, type NoteFormat } from './footer'
import { isEmptyNote, sanitizeNoteHtml } from './rich-text'

export interface DayNotesView {
  element: HTMLElement
  /**
   * Muestra la nota de `day`. Con el foco dentro y el mismo día no hace nada: un re-render de la
   * lista (marcar una tarea, autoguardado) no reemplaza el contenido ni mueve el cursor.
   */
  setContent(day: DayKey, html: string): void
  /** Muestra el bloc y le pone el foco con el cursor al final (botón "Notas del día"). */
  open(): void
  /** Foco dentro del bloc (los botones de formato del pie solo actúan entonces). */
  hasFocus(): boolean
  /** Alterna un formato en la selección o en el cursor (solo con el foco dentro). */
  applyFormat(format: NoteFormat): void
}

export interface DayNotesHandlers {
  /** HTML saneado del día; `''` = nota vacía (se borra la clave). */
  onChange(day: DayKey, html: string): void
  onFocusChange?(focused: boolean): void
  /** Formato en la posición del cursor (se avisa al mover el cursor o la selección). */
  onFormatState?(state: FormatState): void
}

/** Comando de `document.execCommand` de cada formato. */
const COMMANDS: Record<NoteFormat, string> = {
  bold: 'bold',
  italic: 'italic',
  underline: 'underline',
  strike: 'strikeThrough',
  list: 'insertUnorderedList'
}

/** Formatos de texto (no la lista): se conservan en el cursor al crear o quitar la lista. */
const INLINE_FORMATS: readonly NoteFormat[] = ['bold', 'italic', 'underline', 'strike']

/** Atajos dentro del bloc: Ctrl+B/I/U y Ctrl+Shift+X (por `code`: Shift cambia `key`). */
function shortcut(event: KeyboardEvent): NoteFormat | null {
  if (!event.ctrlKey || event.altKey || event.metaKey) return null
  if (event.shiftKey) return event.code === 'KeyX' ? 'strike' : null
  if (event.code === 'KeyB') return 'bold'
  if (event.code === 'KeyI') return 'italic'
  if (event.code === 'KeyU') return 'underline'
  return null
}

/** Bloc de notas del día (SPEC 13): texto libre bajo la última tarea, crece con el texto. */
export function createDayNotes(handlers: DayNotesHandlers): DayNotesView {
  const element = el(`
    <div class="day-notes-box" hidden>
      <div class="day-notes is-empty" contenteditable="true" role="textbox" aria-multiline="true"
        aria-label="Notas del día" data-placeholder="Notas…" spellcheck="false"></div>
      <button class="ib sm delete-note" type="button" aria-label="Eliminar nota" title="Eliminar nota">${icons.trash(14)}</button>
    </div>`)
  const editor = element.querySelector<HTMLElement>('.day-notes')!
  const deleteButton = element.querySelector<HTMLButtonElement>('.delete-note')!

  let day: DayKey | null = null
  /**
   * Abierto con el botón en el día actual. Sin nota el bloc está oculto hasta abrirlo; con nota se
   * ve siempre. Al cambiar de día vuelve a cerrarse.
   */
  let opened = false

  const focused = (): boolean => document.activeElement === editor

  function syncEmpty(): void {
    editor.classList.toggle('is-empty', isEmptyNote(editor.innerHTML))
  }

  /** Visible si se abrió, si tiene texto o si tiene el foco. */
  function syncVisible(): void {
    element.hidden = !(opened || focused() || !editor.classList.contains('is-empty'))
  }

  /** Esc o perder el foco con el bloc vacío: se oculta. Con texto sigue visible. */
  function closeIfEmpty(): void {
    if (!editor.classList.contains('is-empty')) return
    opened = false
    editor.innerHTML = ''
    if (focused()) editor.blur()
    syncVisible()
  }

  function reportFormatState(): void {
    if (!focused() || !handlers.onFormatState) return
    const state = {} as FormatState
    for (const format of NOTE_FORMATS) {
      state[format] = document.queryCommandState(COMMANDS[format])
    }
    handlers.onFormatState(state)
  }

  /**
   * Posición del cursor contada en caracteres de texto desde el inicio del bloc. `atStart`: el
   * cursor estaba al principio de su línea (el final de la anterior tiene el mismo número).
   */
  function caretOffset(): { offset: number; atStart: boolean } | null {
    const selection = document.getSelection()
    if (!selection || selection.rangeCount === 0 || !selection.isCollapsed) return null
    const range = selection.getRangeAt(0)
    if (!editor.contains(range.startContainer)) return null
    const before = document.createRange()
    before.selectNodeContents(editor)
    before.setEnd(range.startContainer, range.startOffset)
    return { offset: before.toString().length, atStart: range.startOffset === 0 }
  }

  function setCaretOffset({ offset, atStart }: { offset: number; atStart: boolean }): void {
    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT)
    let remaining = offset
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const length = node.textContent?.length ?? 0
      if (remaining < length || (remaining === length && !atStart)) {
        document.getSelection()?.collapse(node, remaining)
        return
      }
      remaining -= length
    }
  }

  function applyFormat(format: NoteFormat): void {
    if (!focused()) return
    // Chromium deja el cursor al principio de la línea al crear o quitar la lista: se repone.
    const caret = format === 'list' ? caretOffset() : null
    // El formato activo en el cursor antes de la lista (al reponer el cursor podría heredar otro).
    const inline = INLINE_FORMATS.map((f) => document.queryCommandState(COMMANDS[f]))
    // Dispara `input`: el cambio se guarda como cualquier otro.
    document.execCommand(COMMANDS[format], false)
    if (caret !== null) {
      setCaretOffset(caret)
      INLINE_FORMATS.forEach((f, i) => {
        if (document.queryCommandState(COMMANDS[f]) !== inline[i]) {
          document.execCommand(COMMANDS[f], false)
        }
      })
    }
    reportFormatState()
  }

  editor.addEventListener('input', () => {
    syncEmpty()
    if (day === null) return
    const html = isEmptyNote(editor.innerHTML) ? '' : sanitizeNoteHtml(editor.innerHTML)
    handlers.onChange(day, html)
  })

  editor.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeIfEmpty()
      return
    }
    const format = shortcut(event)
    if (format === null) return
    event.preventDefault()
    applyFormat(format)
  })

  // Pegar: solo texto plano; `insertText` conserva los saltos de línea.
  editor.addEventListener('paste', (event) => {
    event.preventDefault()
    const text = event.clipboardData?.getData('text/plain') ?? ''
    if (text) document.execCommand('insertText', false, text.replace(/\r\n?/g, '\n'))
  })

  // Nada de soltar contenido arrastrado (HTML de otra app).
  editor.addEventListener('drop', (event) => event.preventDefault())

  // Papelera (como la de las tareas): borra la nota del día al momento y oculta el bloc.
  deleteButton.addEventListener('mousedown', (event) => event.preventDefault())
  deleteButton.addEventListener('click', () => {
    opened = false
    editor.innerHTML = ''
    syncEmpty()
    if (focused()) editor.blur()
    syncVisible()
    if (day !== null) handlers.onChange(day, '')
  })

  editor.addEventListener('focus', () => {
    handlers.onFocusChange?.(true)
    reportFormatState()
  })
  editor.addEventListener('blur', () => {
    handlers.onFocusChange?.(false)
    closeIfEmpty()
  })
  // Mover el cursor o la selección (teclado o ratón) actualiza `aria-pressed` del pie.
  document.addEventListener('selectionchange', reportFormatState)

  return {
    element,
    setContent(nextDay, html) {
      if (focused() && nextDay === day) return
      if (nextDay !== day) opened = false
      day = nextDay
      const clean = sanitizeNoteHtml(html)
      if (editor.innerHTML !== clean) editor.innerHTML = clean
      syncEmpty()
      syncVisible()
    },
    open() {
      opened = true
      syncVisible()
      element.scrollIntoView({ block: 'nearest' })
      if (focused()) return
      editor.focus()
      // Cursor al final del texto.
      const selection = document.getSelection()
      selection?.selectAllChildren(editor)
      selection?.collapseToEnd()
    },
    hasFocus: focused,
    applyFormat
  }
}
