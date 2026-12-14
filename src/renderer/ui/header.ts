import type { DayKey } from '../../core/domain/day'
import { el } from './dom'
import { icons } from './icons'

/** Un día pasado del menú de historial. */
export interface PastDayItem {
  day: DayKey
  /** `dateLabel` del día (`Miércoles, 11 nov`). */
  label: string
}

export interface HeaderView {
  /**
   * Fila superior (zona de arrastre): engranaje, fecha, siempre encima, fijar, colapsar,
   * minimizar a la barra, cerrar.
   */
  element: HTMLElement
  /** Fila inferior: "+" (nueva tarea), pestañas de día centradas e historial. Se oculta al colapsar. */
  dayRow: HTMLElement
  setPinned(pinned: boolean): void
  setAlwaysOnTop(on: boolean): void
  /** Estado del botón Colapsar: chevron, tooltip y `aria-expanded` según la nota esté colapsada. */
  setCollapsed(collapsed: boolean): void
  /** Fecha corta del día activo (`Mié, 11 nov`). */
  setDate(label: string): void
  /** Devuelve el foco al engranaje (al cerrar el panel de Configuración). */
  focusSettings(): void
  /**
   * Días de las pestañas "Mañana", "Hoy" y "Ayer" (en ese orden, SPEC 17) y el día activo (se marca con `--accent`).
   * Si el activo no es ninguno de los tres, se marca el botón de historial. `null` = la pestaña
   * activa es Plantillas (SPEC 12); entonces se ve el "+" "Nuevo grupo" (en los días no hay "+" en esta fila).
   */
  setDays(yesterday: DayKey, today: DayKey, tomorrow: DayKey, active: DayKey | null): void
}

export interface HeaderHandlers {
  onSelectDay(day: DayKey): void
  /** Pestaña "Plantillas" (SPEC 12). */
  onSelectTemplates(): void
  /** Días anteriores a ayer con tareas, del más reciente al más viejo. Se pide al abrir el menú. */
  getPastDays(): PastDayItem[]
  /**
   * Antes de abrir el panel de Configuración. Colapsada, expande la nota (si no, el panel se
   * recorta) y resuelve cuando el cuerpo ya está visible.
   */
  beforeOpenSettings(): Promise<void>
  /** Engranaje: abre el panel de Configuración (SPEC 17). */
  onOpenSettings(): void
  /**
   * "+" "Nuevo grupo" de la fila de días: solo en Plantillas (SPEC 12). En los días, "+" (Nueva
   * tarea) y "Notas del día" viven junto al anillo de progreso (SPEC 13).
   */
  onNewGroup(): void
  onToggleAlwaysOnTop(): void
  onTogglePin(): void
  onToggleCollapse(): void
  /** Minimiza la ventana a la barra de tareas (minimizado nativo). */
  onMinimizeToTaskbar(): void
  onClose(): void
}

export function createHeader(handlers: HeaderHandlers): HeaderView {
  const element = el(`
    <header class="note-header">
      <button class="ib settings" type="button" aria-label="Configuración" title="Configuración" aria-haspopup="dialog">${icons.settings(15)}</button>
      <span class="header-date"></span>
      <div class="header-spacer"></div>
      <button class="ib on-top" type="button" aria-label="Siempre encima" aria-pressed="false" title="Siempre encima">${icons.layers(15)}</button>
      <button class="ib pin" type="button" aria-label="Fijar en pantalla" aria-pressed="false" title="Fijar en pantalla">${icons.pin(15)}</button>
      <button class="ib collapse" type="button" aria-label="Colapsar" title="Colapsar" aria-expanded="true">${icons.chevronUp(15)}</button>
      <div class="divider"></div>
      <button class="ib to-taskbar" type="button" aria-label="Minimizar a la barra de tareas" title="Minimizar a la barra de tareas">${icons.minimize(15)}</button>
      <button class="ib close" type="button" aria-label="Cerrar" title="Cerrar">${icons.close(15)}</button>
    </header>`)
  const dayRow = el(`
    <div class="day-row">
      <div class="day-row-start">
        <button class="ib templates-tab" type="button" aria-pressed="false" aria-label="Plantillas" title="Plantillas">${icons.template(15)}</button>
        <button class="ib new-group" type="button" aria-label="Nuevo grupo" title="Nuevo grupo" hidden>${icons.plus(16)}</button>
      </div>
      <div class="day-tabs" role="group" aria-label="Día">
        <button class="day-tab" type="button" aria-pressed="false">Mañana</button>
        <button class="day-tab" type="button" aria-pressed="true">Hoy</button>
        <button class="day-tab" type="button" aria-pressed="false">Ayer</button>
      </div>
      <div class="history-wrap">
        <button class="ib history" type="button" aria-label="Días anteriores" title="Días anteriores" aria-haspopup="menu" aria-expanded="false">${icons.history(15)}</button>
        <div class="history-menu" role="menu" aria-label="Días anteriores" hidden></div>
      </div>
    </div>`)
  const pinButton = element.querySelector<HTMLButtonElement>('.pin')!
  const onTopButton = element.querySelector<HTMLButtonElement>('.on-top')!
  const collapseButton = element.querySelector<HTMLButtonElement>('.collapse')!
  const dateText = element.querySelector<HTMLElement>('.header-date')!
  const settingsButton = element.querySelector<HTMLButtonElement>('.settings')!
  const historyButton = dayRow.querySelector<HTMLButtonElement>('.history')!
  const menu = dayRow.querySelector<HTMLElement>('.history-menu')!

  const newGroupButton = dayRow.querySelector<HTMLButtonElement>('.new-group')!
  const templatesTab = dayRow.querySelector<HTMLButtonElement>('.templates-tab')!

  /** Día activo; '' con la pestaña Plantillas activa. */
  let activeDay = ''

  // Cada pestaña de día guarda su día en `data-day` (lo fija `setDays`).
  const tabs = [...dayRow.querySelectorAll<HTMLButtonElement>('.day-tab')]
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      if (tab.dataset.day) handlers.onSelectDay(tab.dataset.day)
    })
  }
  templatesTab.addEventListener('click', () => {
    closeMenu(false)
    handlers.onSelectTemplates()
  })

  // ---------- Menú de historial ----------
  const menuItems = (): HTMLButtonElement[] => [
    ...menu.querySelectorAll<HTMLButtonElement>('.history-item')
  ]

  function openMenu(): void {
    menu.replaceChildren()
    const days = handlers.getPastDays()
    if (days.length === 0) {
      menu.append(el('<div class="history-empty">Sin días anteriores</div>'))
    }
    for (const { day, label } of days) {
      const item = el<HTMLButtonElement>(
        '<button class="history-item" type="button" role="menuitemradio"></button>'
      )
      item.textContent = label
      const isActive = day === activeDay
      item.classList.toggle('is-active', isActive)
      item.setAttribute('aria-checked', String(isActive))
      item.addEventListener('click', () => {
        closeMenu(true)
        handlers.onSelectDay(day)
      })
      menu.append(item)
    }
    menu.hidden = false
    historyButton.setAttribute('aria-expanded', 'true')
    document.addEventListener('pointerdown', onPointerDownOutside, true)
    menuItems()[0]?.focus()
  }

  function closeMenu(restoreFocus: boolean): void {
    if (menu.hidden) return
    menu.hidden = true
    historyButton.setAttribute('aria-expanded', 'false')
    document.removeEventListener('pointerdown', onPointerDownOutside, true)
    if (restoreFocus) historyButton.focus()
  }

  function onPointerDownOutside(event: PointerEvent): void {
    const target = event.target as Node
    if (!menu.contains(target) && !historyButton.contains(target)) closeMenu(false)
  }

  historyButton.addEventListener('click', () => {
    if (menu.hidden) openMenu()
    else closeMenu(false)
  })

  menu.addEventListener('keydown', (event) => {
    const items = menuItems()
    const index = items.indexOf(document.activeElement as HTMLButtonElement)
    if (event.key === 'Escape') {
      event.preventDefault()
      closeMenu(true)
    } else if (event.key === 'ArrowDown' && items.length > 0) {
      event.preventDefault()
      items[(index + 1) % items.length].focus()
    } else if (event.key === 'ArrowUp' && items.length > 0) {
      event.preventDefault()
      items[(index - 1 + items.length) % items.length].focus()
    } else if (event.key === 'Tab') {
      closeMenu(false)
    }
  })
  // Esc también cierra con el foco en el botón (p. ej. menú vacío).
  historyButton.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu(true)
  })

  newGroupButton.addEventListener('click', () => {
    closeMenu(false)
    handlers.onNewGroup()
  })
  // ---------- Engranaje: abre el panel de Configuración (SPEC 17) ----------
  settingsButton.addEventListener('click', () => {
    closeMenu(false)
    void handlers.beforeOpenSettings().then(handlers.onOpenSettings)
  })

  onTopButton.addEventListener('click', handlers.onToggleAlwaysOnTop)
  pinButton.addEventListener('click', handlers.onTogglePin)
  collapseButton.addEventListener('click', () => {
    closeMenu(false)
    handlers.onToggleCollapse()
  })
  element.querySelector('.to-taskbar')!.addEventListener('click', () => {
    closeMenu(false)
    handlers.onMinimizeToTaskbar()
  })
  element.querySelector('.close')!.addEventListener('click', handlers.onClose)

  return {
    element,
    dayRow,
    setPinned(pinned: boolean): void {
      pinButton.classList.toggle('is-on', pinned)
      pinButton.setAttribute('aria-pressed', String(pinned))
      pinButton.innerHTML = icons.pin(15, pinned)
    },
    setAlwaysOnTop(on: boolean): void {
      onTopButton.classList.toggle('is-on', on)
      onTopButton.setAttribute('aria-pressed', String(on))
    },
    focusSettings(): void {
      settingsButton.focus()
    },
    setCollapsed(collapsed: boolean): void {
      const text = collapsed ? 'Expandir' : 'Colapsar'
      collapseButton.innerHTML = collapsed ? icons.chevronDown(15) : icons.chevronUp(15)
      collapseButton.title = text
      collapseButton.setAttribute('aria-label', text)
      collapseButton.setAttribute('aria-expanded', String(!collapsed))
    },
    setDate(label: string): void {
      dateText.textContent = label
    },
    setDays(yesterday: DayKey, today: DayKey, tomorrow: DayKey, active: DayKey | null): void {
      activeDay = active ?? ''
      // Orden de las pestañas: Mañana, Hoy, Ayer (SPEC 17).
      const days = [tomorrow, today, yesterday]
      tabs.forEach((tab, i) => (tab.dataset.day = days[i]))
      for (const tab of tabs) {
        const isActive = tab.dataset.day === active
        tab.classList.toggle('is-active', isActive)
        tab.setAttribute('aria-pressed', String(isActive))
      }
      templatesTab.classList.toggle('is-on', active === null)
      templatesTab.setAttribute('aria-pressed', String(active === null))
      historyButton.classList.toggle('is-on', active !== null && !days.includes(active))
      // Solo Plantillas tiene "+" en la fila de días (SPEC 13): en los días las pestañas quedan centradas.
      newGroupButton.hidden = active !== null
    }
  }
}
