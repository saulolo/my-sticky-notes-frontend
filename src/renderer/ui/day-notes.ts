import type { DayKey } from '../../core/domain/day'
import { el } from './dom'
import { icons } from './icons'
import { NOTE_FORMATS, type FormatState, type NoteFormat } from './footer'
import { firstNoteLine, isEmptyNote, sanitizeNoteHtml } from './rich-text'

export interface DayNotesView {
  element: HTMLElement
  /**
   * Muestra la nota de `day`, contraída o expandida (SPEC 16). Con el foco dentro y el mismo día
   * no hace nada: un re-render de la lista (marcar una tarea, autoguardado) no reemplaza el
   * contenido ni mueve el cursor.
   */
  setContent(day: DayKey, html: string, collapsed: boolean): void
  /**
   * Muestra el bloc (expandido si estaba contraído, SPEC 16) y le pone el foco con el cursor al
   * final (botón "Notas del día").
   */
  open(): void
  /** Foco dentro del bloc (los botones de formato del pie solo actúan entonces). */
  hasFocus(): boolean
  /** Alterna un formato en la selección o en el cursor (solo con el foco dentro). */
  applyFormat(format: NoteFormat): void
}

export interface DayNotesHandlers {
  /** HTML saneado del día; `''` = nota vacía (se borra la clave). */
  onChange(day: DayKey, html: string): void
  /** El usuario contrajo o expandió la nota del día (SPEC 16). */
  onCollapsedChange(day: DayKey, collapsed: boolean): void
  /**
   * Papelera de la nota (SPEC 17): llama a `onConfirm` para borrar, al momento o tras confirmar.
   * `opener` (la papelera) recibe el foco si se cancela.
   */
  confirmDelete(day: DayKey, opener: HTMLElement, onConfirm: () => void): void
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

/**
 * Bloc de notas del día (SPEC 13): texto libre bajo la última tarea, crece con el texto. Con texto
 * se puede contraer a una línea con su primer renglón (SPEC 16).
 */
export function createDayNotes(handlers: DayNotesHandlers): DayNotesView {
  const element = el(`
    <div class="day-notes-box" hidden>
      <div class="day-notes is-empty" contenteditable="true" role="textbox" aria-multiline="true"
        aria-label="Notas del día" data-placeholder="Notas…" spellcheck="false"></div>
      <button class="day-notes-summary" type="button" title="Expandir nota" hidden></button>
      <button class="ib sm toggle-note" type="button" aria-expanded="true" aria-label="Contraer nota" title="Contraer nota">${icons.chevronUp(14)}</button>
      <button class="ib sm delete-note" type="button" aria-label="Eliminar nota" title="Eliminar nota">${icons.trash(14)}</button>
    </div>`)
  const editor = element.querySelector<HTMLElement>('.day-notes')!
  const summary = element.querySelector<HTMLButtonElement>('.day-notes-summary')!
  const toggleButton = element.querySelector<HTMLButtonElement>('.toggle-note')!
  const deleteButton = element.querySelector<HTMLButtonElement>('.delete-note')!

  let day: DayKey | null = null
  /**
   * Abierto con el botón en el día actual. Sin nota el bloc está oculto hasta abrirlo; con nota se
   * ve siempre. Al cambiar de día vuelve a cerrarse.
   */
  let opened = false
  /** Nota contraída a una línea (SPEC 16): el editor se oculta y se ve el resumen. */
  let collapsed = false

  const focused = (): boolean => document.activeElement === editor

  /** `is-empty` en el editor y `has-text` en el panel (con texto se ve el chevron, SPEC 16). */
  function syncEmpty(): void {
    const empty = isEmptyNote(editor.innerHTML)
    editor.classList.toggle('is-empty', empty)
    element.classList.toggle('has-text', !empty)
  }

  /** Editor o resumen según `collapsed`; chevron arriba expandida, abajo contraída. */
  function syncCollapsed(): void {
    const isCollapsed = collapsed && !editor.classList.contains('is-empty')
    element.classList.toggle('is-collapsed', isCollapsed)
    editor.hidden = isCollapsed
    summary.hidden = !isCollapsed
    if (isCollapsed) summary.textContent = firstNoteLine(editor.innerHTML)
    const label = isCollapsed ? 'Expandir nota' : 'Contraer nota'
    toggleButton.innerHTML = isCollapsed ? icons.chevronDown(14) : icons.chevronUp(14)
    toggleButton.title = label
    toggleButton.setAttribute('aria-label', label)
    toggleButton.setAttribute('aria-expanded', String(!isCollapsed))
  }

  /** Cursor al final del texto, con el final a la vista (scroll propio desde 8 renglones). */
  function focusAtEnd(): void {
    editor.focus()
    const selection = document.getSelection()
    selection?.selectAllChildren(editor)
    selection?.collapseToEnd()
    editor.scrollTop = editor.scrollHeight
  }

  /** Contrae o expande y lo guarda. Contraer con el foco dentro lo quita (el editor se oculta). */
  function setCollapsed(next: boolean): void {
    if (collapsed === next) return
    collapsed = next
    if (next && focused()) editor.blur()
    syncCollapsed()
    if (day !== null) handlers.onCollapsedChange(day, next)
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
    syncCollapsed()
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

  // Chevron (SPEC 16): `mousedown` sin foco, para no disparar el blur antes del clic.
  toggleButton.addEventListener('mousedown', (event) => event.preventDefault())
  toggleButton.addEventListener('click', () => setCollapsed(!collapsed))

  // Clic en la línea contraída: expande con el foco y el cursor al final.
  summary.addEventListener('click', () => {
    setCollapsed(false)
    focusAtEnd()
  })

  // Papelera (como la de las tareas): borra la nota del día y oculta el bloc; con "Preguntar
  // antes de borrar" encendido, tras confirmar (SPEC 17).
  deleteButton.addEventListener('mousedown', (event) => event.preventDefault())
  deleteButton.addEventListener('click', () => {
    if (day === null) return
    const noteDay = day
    handlers.confirmDelete(noteDay, deleteButton, () => {
      // Si mientras se preguntaba cambió el día mostrado, no se toca el bloc.
      if (day === noteDay) deleteNote()
      else handlers.onChange(noteDay, '')
    })
  })

  function deleteNote(): void {
    opened = false
    // La nota borrada deja de estar contraída (el dominio también la quita de la lista).
    collapsed = false
    editor.innerHTML = ''
    syncEmpty()
    if (focused()) editor.blur()
    syncCollapsed()
    syncVisible()
    if (day !== null) handlers.onChange(day, '')
  }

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
    setContent(nextDay, html, nextCollapsed) {
      if (focused() && nextDay === day) return
      if (nextDay !== day) opened = false
      day = nextDay
      collapsed = nextCollapsed
      const clean = sanitizeNoteHtml(html)
      if (editor.innerHTML !== clean) editor.innerHTML = clean
      syncEmpty()
      syncCollapsed()
      syncVisible()
    },
    open() {
      opened = true
      setCollapsed(false)
      syncVisible()
      element.scrollIntoView({ block: 'nearest' })
      if (focused()) return
      focusAtEnd()
    },
    hasFocus: focused,
    applyFormat
  }
}
