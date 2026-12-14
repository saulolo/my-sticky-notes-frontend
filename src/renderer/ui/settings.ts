import iconUrl from '../../../resources/icon.png'
import { THEMES } from '../../core/domain/themes'
import {
  MAX_OPACITY,
  MIN_OPACITY,
  PERCENT_STEP,
  type DockSide,
  type HourFormat,
  type TextSize,
  type ThemeId
} from '../../core/domain/window-prefs'
import type { ExportResult } from '../../main/export-notes'
import type { ExternalLinkKey } from '../../main/external-links'
import { el } from './dom'
import { icons } from './icons'
import { createVolumeKnob } from './volume-knob'

// Logo del autor (lo pone el usuario en build/author-logo.png). Si aún no está, se muestran
// las iniciales en el círculo, como en las imágenes del instalador.
const authorLogo = Object.values(
  import.meta.glob<string>('../../../build/author-logo.png', {
    eager: true,
    query: '?url',
    import: 'default'
  })
)[0]

export interface SettingsView {
  /** Capa sobre toda la nota (dentro de `.note`). */
  element: HTMLElement
  open(): void
  close(): void
  /** Refleja "Preguntar antes de borrar" (no dispara `onConfirmDeleteChange`). */
  setConfirmDelete(on: boolean): void
  /** Refleja el aviso por hora (no dispara `onHourAlertsChange`). */
  setHourAlerts(on: boolean): void
  /** Refleja "Bandeja del sistema" (no dispara `onTrayModeChange`). */
  setTrayMode(on: boolean): void
  /** Marca el lado de anclaje (no dispara `onDockSideChange`). */
  setDockSide(side: DockSide): void
  /** Refleja "Celebración" (no dispara `onCelebrateChange`). */
  setCelebrate(on: boolean): void
  /** Refleja "Sonido al marcar" (no dispara `onCheckSoundChange`). */
  setCheckSound(on: boolean): void
  /** Refleja "Iniciar con Windows" (no dispara `onLaunchAtLoginChange`). */
  setLaunchAtLogin(on: boolean): void
  /** Marca el tema activo en la lista (no dispara `onThemeChange`). */
  setTheme(theme: ThemeId): void
  /** Marca el tamaño de texto activo (no dispara `onTextSizeChange`). */
  setTextSize(size: TextSize): void
  /** Marca el formato de hora activo (no dispara `onHourFormatChange`). */
  setHourFormat(format: HourFormat): void
  /** Coloca la barra de opacidad en `percent` (no dispara `onOpacityChange`). */
  setOpacity(percent: number): void
  /** Coloca la perilla de volumen en `percent` (no dispara `onAlertVolumeChange`). */
  setAlertVolume(percent: number): void
}

export interface SettingsHandlers {
  onOpenLink(key: ExternalLinkKey): void
  /** Al cerrar el panel: el foco vuelve al engranaje. */
  onClose(): void
  /** El usuario encendió o apagó "Preguntar antes de borrar". */
  onConfirmDeleteChange(on: boolean): void
  /** El usuario encendió o apagó el aviso por hora (el mismo ajuste del bloque de progreso). */
  onHourAlertsChange(on: boolean): void
  /** El usuario encendió o apagó "Bandeja del sistema". */
  onTrayModeChange(on: boolean): void
  /** El usuario eligió el lado de anclaje. */
  onDockSideChange(side: DockSide): void
  /** El usuario encendió o apagó "Celebración". */
  onCelebrateChange(on: boolean): void
  /** El usuario encendió o apagó "Sonido al marcar". */
  onCheckSoundChange(on: boolean): void
  /** El usuario encendió o apagó "Iniciar con Windows". */
  onLaunchAtLoginChange(on: boolean): void
  /** El usuario eligió un tema en Apariencia. */
  onThemeChange(theme: ThemeId): void
  /** El usuario eligió Pequeño, Normal o Grande. */
  onTextSizeChange(size: TextSize): void
  /** El usuario eligió 24 h o 12 h. */
  onHourFormatChange(format: HourFormat): void
  /** La barra de opacidad cambió de paso (en vivo, mientras se arrastra). */
  onOpacityChange(percent: number): void
  /** El usuario eligió un volumen del aviso con la perilla (al soltarla, o tras rueda o teclado). */
  onAlertVolumeChange(percent: number): void
  /** "Exportar notas": resuelve con el resultado del diálogo Guardar. */
  onExportNotes(): Promise<ExportResult>
  /** "Abrir carpeta de datos". */
  onOpenDataFolder(): void
}

/** Lo que dura el mensaje bajo "Exportar notas". */
const EXPORT_MESSAGE_MS = 3000

/** Funciones de la app (antes en el overlay "Acerca de"), en el desplegable "Novedades". */
const FEATURES = [
  'Cada día tiene sus tareas: Mañana, Hoy, Ayer e historial de los últimos días.',
  'Cada día empieza limpio; con un clic traes las tareas de ayer, sin marcar.',
  'Ordena tareas y subtareas arrastrándolas.',
  'Cada día tiene un bloc de notas con negrita, cursiva, subrayado, tachado y viñetas; se contrae a una línea.',
  'Guarda grupos de tareas en Plantillas y cópialos a Hoy con un clic.',
  'Aviso por hora: suena y muestra una notificación cuando llega la hora de una tarea pendiente.',
  'Fija la nota para anclarla, a todo el alto, al borde derecho o izquierdo de la pantalla de más a la izquierda.',
  '12 temas, tamaño de texto, formato 12 h o 24 h, opacidad y volumen del aviso.',
  'Inicio con Windows, bandeja del sistema y exportar tus notas a un archivo.',
  'Todo se guarda automáticamente y solo en este equipo: sin cuenta, sin nube y sin internet.',
  'Se conservan los últimos 5 días; los anteriores se borran.'
]

/** Ventana "Qué es My Sticky Notes" al pulsar la app arriba del panel. */
const APP_DESCRIPTION =
  'Una nota de escritorio para organizar tu día. Cada día tiene sus tareas, con hora y subtareas, y un bloc de notas. Ordénalas arrastrando, guarda plantillas para repetirlas y recibe un aviso a la hora de cada tarea. Todo se guarda solo en tu equipo.'

const PRIVACY = 'Tus notas se guardan solo en este equipo. Sin cuenta, sin nube y sin internet.'

/**
 * Interruptor compacto de General: icono + píldora, todo el botón es el `switch` (clic, Espacio o
 * Enter). El nombre va en `aria-label` y la descripción en el `title` (al pasar el cursor).
 */
function switchChip(name: string, icon: string, label: string, description: string): string {
  return `<button class="settings-switch" type="button" role="switch" aria-checked="false" data-setting="${name}" aria-label="${label}" title="${label}: ${description}">
    ${icon}<span class="switch-pill" aria-hidden="true"></span>
  </button>`
}

/** Muestra de la cuadrícula de temas: solo el círculo; nombre y descripción en el tooltip. */
function themeOption(theme: (typeof THEMES)[number]): string {
  return `<button class="theme-option" type="button" role="radio" aria-checked="false" tabindex="-1" data-theme-id="${theme.id}" aria-label="${theme.name}" title="${theme.name}: ${theme.description}">
    <span class="theme-swatch${theme.id === 'system' ? ' is-system' : ''}" style="--swatch-bg: ${theme.bg}; --swatch-accent: ${theme.accent}" aria-hidden="true"></span>
  </button>`
}

/** Muestras por fila de la cuadrícula de temas (las flechas ↑/↓ saltan una fila). */
const THEME_COLUMNS = 6

/** Icono a la izquierda de una fila de Acerca de. */
function rowIcon(icon: string): string {
  return `<span class="settings-row-icon" aria-hidden="true">${icon}</span>`
}

/** Grupo de Acerca de: título pequeño y tarjeta con sus filas. */
function rowGroup(title: string, rows: string): string {
  return `<div class="settings-group">
    <div class="settings-group-title">${title}</div>
    <div class="settings-group-card">${rows}</div>
  </div>`
}

/** Fila de enlace externo: icono, texto e icono de "abre fuera" a la derecha. */
function linkRow(key: ExternalLinkKey, icon: string, label: string): string {
  return `<button class="settings-row settings-link" type="button" data-link="${key}">
    ${rowIcon(icon)}<span class="settings-row-label">${label}</span>${icons.externalLink(13)}
  </button>`
}

/** Fila desplegable: el contenido aparece debajo, dentro del panel. */
function disclosureRow(id: string, icon: string, label: string, content: string): string {
  return `<div class="settings-disclosure">
    <button class="settings-row settings-disclosure-toggle" type="button" aria-expanded="false" aria-controls="${id}">
      ${rowIcon(icon)}<span class="settings-row-label">${label}</span><span class="settings-chevron">${icons.chevronRight(12)}</span>
    </button>
    <div class="settings-disclosure-body" id="${id}" hidden>${content}</div>
  </div>`
}

/**
 * Panel de Configuración (SPEC 17): capa sobre toda la nota con secciones apiladas y scroll
 * propio. Se cierra con ←, ×, Esc o clic fuera del panel.
 */
export function createSettings(handlers: SettingsHandlers): SettingsView {
  const element = el(`
    <div class="settings-overlay" hidden>
      <div class="settings-panel" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <div class="settings-head">
          <button class="ib settings-back" type="button" aria-label="Atrás" title="Atrás">${icons.arrowLeft(15)}</button>
          <h2 class="settings-title" id="settings-title">Configuración</h2>
          <button class="ib settings-close" type="button" aria-label="Cerrar" title="Cerrar">${icons.close(15)}</button>
        </div>
        <div class="settings-body">
          <button class="settings-app" type="button" aria-haspopup="dialog" title="Qué es My Sticky Notes">
            <img class="settings-app-icon" src="${iconUrl}" alt="" width="40" height="40" />
            <span class="settings-app-name">My Sticky Notes</span>
            <span class="settings-app-meta settings-version"></span>
            <span class="settings-app-meta">© 2026 Saul Echeverri</span>
          </button>
          <section class="settings-section" aria-labelledby="settings-general-title">
            <h3 class="settings-section-title" id="settings-general-title">General</h3>
            <div class="settings-list">
              <div class="settings-switches">
                ${switchChip('confirm-delete', icons.trash(15), 'Preguntar antes de borrar', 'confirma antes de borrar')}
                ${switchChip('hour-alerts', icons.bell(15), 'Aviso por hora', 'avisa a la hora de cada tarea')}
                ${switchChip('check-sound', icons.volume(15), 'Sonido al marcar', 'suena un tic al marcar una tarea')}
              </div>
              <div class="settings-switches">
                ${switchChip('celebrate', icons.party(15), 'Celebración', 'una pequeña fiesta al completar el día')}
                <div class="settings-chip" title="Volumen del aviso y del tic">
                  <div class="settings-volume-slot"></div>
                </div>
                <div class="settings-chip" title="Formato de hora">
                  ${icons.clock(15)}
                  <div class="mini-seg" role="radiogroup" aria-label="Formato de hora">
                    <button class="mini-option" type="button" role="radio" aria-checked="true" aria-label="24 horas" data-hour-format="24h">24</button>
                    <button class="mini-option" type="button" role="radio" aria-checked="false" aria-label="12 horas (a. m./p. m.)" data-hour-format="12h">12</button>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section class="settings-section" aria-labelledby="settings-theme-title">
            <h3 class="settings-section-title" id="settings-theme-title">Apariencia</h3>
            <div class="settings-list">
              <div class="settings-disclosure">
                <button class="settings-row settings-disclosure-toggle theme-toggle" type="button" aria-expanded="false" aria-controls="settings-themes">
                  <span class="settings-row-label" id="settings-theme-label">Tema</span>
                  <span class="theme-current"><span class="theme-swatch" aria-hidden="true"></span><span class="theme-current-name"></span></span>
                  <span class="settings-chevron">${icons.chevronRight(12)}</span>
                </button>
                <div class="settings-disclosure-body theme-grid" id="settings-themes" role="radiogroup" aria-labelledby="settings-theme-label" hidden>
                  ${THEMES.map(themeOption).join('')}
                </div>
              </div>
              <div class="settings-inline">
                <span class="settings-row-label" id="settings-text-size">Tamaño de texto</span>
                <div class="mini-seg" role="radiogroup" aria-labelledby="settings-text-size">
                  <button class="mini-option text-s" type="button" role="radio" aria-checked="false" aria-label="Pequeño" data-size="small">A</button>
                  <button class="mini-option text-m" type="button" role="radio" aria-checked="true" aria-label="Normal" data-size="normal">A</button>
                  <button class="mini-option text-l" type="button" role="radio" aria-checked="false" aria-label="Grande" data-size="large">A</button>
                </div>
              </div>
              <div class="settings-field">
                <div class="settings-field-head">
                  <label class="settings-field-label" for="settings-opacity">Opacidad</label>
                  <span class="settings-field-value settings-opacity-value" aria-hidden="true">100 %</span>
                </div>
                <input class="settings-range" id="settings-opacity" type="range" min="${MIN_OPACITY}" max="${MAX_OPACITY}" step="${PERCENT_STEP}" value="${MAX_OPACITY}" />
              </div>
            </div>
          </section>
          <section class="settings-section" aria-labelledby="settings-window-title">
            <h3 class="settings-section-title" id="settings-window-title">Ventana</h3>
            <div class="settings-list">
              <div class="settings-switches">
                ${switchChip('launch-at-login', icons.power(15), 'Iniciar con Windows', 'abre la nota al iniciar sesión')}
                ${switchChip('tray-mode', icons.tray(15), 'Bandeja del sistema', 'icono junto al reloj, fuera de la barra de tareas')}
                <div class="settings-chip" title="Lado de anclaje: dónde se pega la nota al fijarla">
                  ${icons.pin(15)}
                  <div class="mini-seg" role="radiogroup" aria-label="Lado de anclaje">
                    <button class="mini-option" type="button" role="radio" aria-checked="false" aria-label="Izquierda" data-dock-side="left">${icons.arrowLeft(12)}</button>
                    <button class="mini-option" type="button" role="radio" aria-checked="true" aria-label="Derecha" data-dock-side="right">${icons.arrowRight(12)}</button>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section class="settings-section" aria-labelledby="settings-data-title">
            <h3 class="settings-section-title" id="settings-data-title">Datos</h3>
            <div class="settings-group-card">
              <button class="settings-row settings-export" type="button">
                ${rowIcon(icons.download(14))}<span class="settings-row-label">Exportar notas</span>
              </button>
              <p class="settings-status" role="status" hidden></p>
              <button class="settings-row settings-data-folder" type="button">
                ${rowIcon(icons.folder(14))}<span class="settings-row-label">Abrir carpeta de datos</span>
              </button>
            </div>
          </section>
          <section class="settings-section" aria-labelledby="settings-about-title">
            <h3 class="settings-section-title" id="settings-about-title">Acerca de</h3>
            ${rowGroup(
              'Información',
              `${disclosureRow('settings-features', icons.sparkles(14), 'Novedades', `<ul class="settings-features">${FEATURES.map((f) => `<li>${f}</li>`).join('')}</ul>`)}
              ${disclosureRow('settings-privacy', icons.shield(14), 'Privacidad', `<p class="settings-privacy">${PRIVACY}</p>`)}
              ${linkRow('license', icons.scale(14), 'Licencia')}`
            )}
            ${rowGroup(
              'Enlaces',
              `${linkRow('github', icons.github(14), 'GitHub')}
              ${linkRow('repo', icons.code(14), 'Código del proyecto')}`
            )}
            <div class="settings-card">
              <div class="settings-logo"></div>
              <div class="settings-card-text">
                <div class="settings-card-label">Creado por</div>
                <div class="settings-author">Saul Echeverri</div>
                <button class="settings-mail" type="button" data-link="email">saulolo@gmail.com</button>
              </div>
            </div>
          </section>
        </div>
        <div class="settings-info-overlay" hidden>
          <div class="settings-info" role="dialog" aria-modal="true" aria-labelledby="settings-info-title">
            <img class="settings-app-icon" src="${iconUrl}" alt="" width="40" height="40" />
            <h3 class="settings-info-title" id="settings-info-title">My Sticky Notes</h3>
            <p class="settings-info-text">${APP_DESCRIPTION}</p>
            <button class="settings-info-close" type="button">Entendido</button>
          </div>
        </div>
      </div>
    </div>`)
  const panel = element.querySelector<HTMLElement>('.settings-panel')!
  const body = element.querySelector<HTMLElement>('.settings-body')!
  const backButton = element.querySelector<HTMLButtonElement>('.settings-back')!
  element.querySelector('.settings-version')!.textContent = `Versión ${__APP_VERSION__}`

  const logo = element.querySelector<HTMLElement>('.settings-logo')!
  if (authorLogo) {
    logo.append(el(`<img src="${authorLogo}" alt="" width="40" height="40" />`))
  } else {
    logo.textContent = 'SE'
  }

  for (const link of element.querySelectorAll<HTMLButtonElement>('[data-link]')) {
    link.addEventListener('click', () => handlers.onOpenLink(link.dataset.link as ExternalLinkKey))
  }

  // Desplegables (Tema, Novedades, Privacidad): contraídos cada vez que se abre el panel.
  const disclosures = [
    ...element.querySelectorAll<HTMLButtonElement>('.settings-disclosure-toggle')
  ].map((toggle) => ({
    toggle,
    content: element.querySelector<HTMLElement>(`#${toggle.getAttribute('aria-controls')}`)!
  }))
  const setExpanded = (
    { toggle, content }: (typeof disclosures)[number],
    expand: boolean
  ): void => {
    toggle.setAttribute('aria-expanded', String(expand))
    content.hidden = !expand
  }
  for (const disclosure of disclosures) {
    disclosure.toggle.addEventListener('click', () =>
      setExpanded(disclosure, disclosure.toggle.getAttribute('aria-expanded') !== 'true')
    )
  }

  // ---------- Interruptores de General ----------
  const switches = new Map<string, HTMLButtonElement>()
  for (const button of element.querySelectorAll<HTMLButtonElement>('.settings-switch')) {
    switches.set(button.dataset.setting!, button)
  }
  const setSwitch = (name: string, on: boolean): void =>
    switches.get(name)!.setAttribute('aria-checked', String(on))
  const isOn = (name: string): boolean =>
    switches.get(name)!.getAttribute('aria-checked') === 'true'

  const onToggle = (name: string, notify: (on: boolean) => void): void => {
    switches.get(name)!.addEventListener('click', () => {
      const on = !isOn(name)
      setSwitch(name, on)
      notify(on)
    })
  }
  onToggle('confirm-delete', handlers.onConfirmDeleteChange)
  onToggle('hour-alerts', handlers.onHourAlertsChange)
  onToggle('launch-at-login', handlers.onLaunchAtLoginChange)
  onToggle('check-sound', handlers.onCheckSoundChange)
  onToggle('celebrate', handlers.onCelebrateChange)
  onToggle('tray-mode', handlers.onTrayModeChange)

  // ---------- Exportar notas y carpeta de datos ----------
  const exportButton = element.querySelector<HTMLButtonElement>('.settings-export')!
  const exportStatus = element.querySelector<HTMLElement>('.settings-status')!
  let statusTimer: ReturnType<typeof setTimeout> | null = null
  const showStatus = (text: string): void => {
    if (statusTimer !== null) clearTimeout(statusTimer)
    exportStatus.textContent = text
    exportStatus.hidden = false
    statusTimer = setTimeout(() => {
      exportStatus.hidden = true
      statusTimer = null
    }, EXPORT_MESSAGE_MS)
  }
  exportButton.addEventListener('click', () => {
    // Un clic a la vez: el diálogo de Windows es modal, pero el clic doble llegaría antes.
    if (exportButton.disabled) return
    exportButton.disabled = true
    handlers
      .onExportNotes()
      .catch((): ExportResult => 'failed')
      .then((result) => {
        if (result === 'saved') showStatus('Notas exportadas')
        else if (result === 'failed') showStatus('No se pudo exportar')
      })
      .finally(() => {
        exportButton.disabled = false
      })
  })
  element
    .querySelector('.settings-data-folder')!
    .addEventListener('click', () => handlers.onOpenDataFolder())

  // ---------- Tamaño de texto ----------
  const sizeOptions = [...element.querySelectorAll<HTMLButtonElement>('.mini-option[data-size]')]
  const setTextSize = (size: TextSize): void => {
    for (const option of sizeOptions) {
      option.setAttribute('aria-checked', String(option.dataset.size === size))
    }
  }
  for (const option of sizeOptions) {
    option.addEventListener('click', () => {
      if (option.getAttribute('aria-checked') === 'true') return
      const size = option.dataset.size as TextSize
      setTextSize(size)
      handlers.onTextSizeChange(size)
    })
  }

  // ---------- Formato de hora ----------
  const formatOptions = [
    ...element.querySelectorAll<HTMLButtonElement>('.mini-option[data-hour-format]')
  ]
  const setHourFormat = (format: HourFormat): void => {
    for (const option of formatOptions) {
      option.setAttribute('aria-checked', String(option.dataset.hourFormat === format))
    }
  }
  for (const option of formatOptions) {
    option.addEventListener('click', () => {
      if (option.getAttribute('aria-checked') === 'true') return
      const format = option.dataset.hourFormat as HourFormat
      setHourFormat(format)
      handlers.onHourFormatChange(format)
    })
  }

  // ---------- Lado de anclaje ----------
  const sideOptions = [
    ...element.querySelectorAll<HTMLButtonElement>('.mini-option[data-dock-side]')
  ]
  const setDockSide = (side: DockSide): void => {
    for (const option of sideOptions) {
      option.setAttribute('aria-checked', String(option.dataset.dockSide === side))
    }
  }
  for (const option of sideOptions) {
    option.addEventListener('click', () => {
      if (option.getAttribute('aria-checked') === 'true') return
      const side = option.dataset.dockSide as DockSide
      setDockSide(side)
      handlers.onDockSideChange(side)
    })
  }

  // ---------- Volumen del aviso ----------
  const volumeKnob = createVolumeKnob('Volumen del aviso', {
    onCommit: (percent) => handlers.onAlertVolumeChange(percent)
  })
  element.querySelector('.settings-volume-slot')!.replaceWith(volumeKnob.element)

  // ---------- Opacidad ----------
  const opacityRange = element.querySelector<HTMLInputElement>('.settings-range')!
  const opacityValue = element.querySelector<HTMLElement>('.settings-opacity-value')!
  /** Número, `aria-valuetext` y relleno de la barra (`--range-fill`, de 0 % a 100 % del recorrido). */
  const showOpacity = (percent: number): void => {
    opacityValue.textContent = `${percent} %`
    opacityRange.setAttribute('aria-valuetext', `${percent} %`)
    const fill = ((percent - MIN_OPACITY) / (MAX_OPACITY - MIN_OPACITY)) * 100
    opacityRange.style.setProperty('--range-fill', `${fill}%`)
  }
  const setOpacity = (percent: number): void => {
    opacityRange.value = String(percent)
    showOpacity(percent)
  }
  setOpacity(MAX_OPACITY)
  // `input` llega en cada paso del arrastre y con las flechas: se aplica en vivo.
  opacityRange.addEventListener('input', () => {
    const percent = Number(opacityRange.value)
    showOpacity(percent)
    handlers.onOpacityChange(percent)
  })

  // ---------- Apariencia ----------
  // Cuadrícula de muestras: un solo punto de tabulación (el tema activo) y flechas entre temas.
  const themeOptions = [...element.querySelectorAll<HTMLButtonElement>('.theme-option')]
  // Fila "Tema" contraída: solo la muestra y el nombre del activo; la cuadrícula se despliega
  // al pulsarla y se vuelve a plegar al elegir con clic (o con Esc/Enter desde la cuadrícula).
  const themeDisclosure = disclosures.find((d) => d.toggle.classList.contains('theme-toggle'))!
  const themeGrid = themeDisclosure.content
  const currentSwatch = element.querySelector<HTMLElement>('.theme-current .theme-swatch')!
  const currentName = element.querySelector<HTMLElement>('.theme-current-name')!
  let activeTheme: ThemeId = 'dark'
  /** Muestra y nombre de la fila: el tema activo, o el que está bajo el cursor. */
  const showThemeName = (theme: ThemeId): void => {
    const info = THEMES.find((t) => t.id === theme)
    if (!info) return
    currentName.textContent = info.name
    currentSwatch.classList.toggle('is-system', theme === 'system')
    currentSwatch.style.setProperty('--swatch-bg', info.bg)
    currentSwatch.style.setProperty('--swatch-accent', info.accent)
  }
  const collapseThemes = (): void => {
    setExpanded(themeDisclosure, false)
    themeDisclosure.toggle.focus()
  }
  // Al desplegar, el foco va al tema activo (las flechas ya recorren la cuadrícula).
  themeDisclosure.toggle.addEventListener('click', () => {
    if (themeDisclosure.toggle.getAttribute('aria-expanded') === 'true') {
      themeOptions.find((o) => o.tabIndex === 0)?.focus()
    }
  })
  const setTheme = (theme: ThemeId): void => {
    activeTheme = theme
    for (const option of themeOptions) {
      const active = option.dataset.themeId === theme
      option.setAttribute('aria-checked', String(active))
      option.tabIndex = active ? 0 : -1
    }
    showThemeName(theme)
  }
  const chooseTheme = (option: HTMLButtonElement): void => {
    if (option.getAttribute('aria-checked') === 'true') return
    const theme = option.dataset.themeId as ThemeId
    setTheme(theme)
    handlers.onThemeChange(theme)
  }
  // Un <button> ya responde a clic, Enter y Espacio.
  themeOptions.forEach((option, index) => {
    option.addEventListener('click', () => {
      chooseTheme(option)
      collapseThemes()
    })
    option.addEventListener('pointerenter', () => showThemeName(option.dataset.themeId as ThemeId))
    option.addEventListener('pointerleave', () => showThemeName(activeTheme))
    option.addEventListener('keydown', (event) => {
      const moves: Record<string, number> = {
        ArrowRight: 1,
        ArrowLeft: -1,
        ArrowDown: THEME_COLUMNS,
        ArrowUp: -THEME_COLUMNS
      }
      let target: number
      if (event.key in moves) target = index + moves[event.key]
      else if (event.key === 'Home') target = 0
      else if (event.key === 'End') target = themeOptions.length - 1
      else return
      event.preventDefault()
      const next = themeOptions[Math.min(themeOptions.length - 1, Math.max(0, target))]
      // Como un grupo de radios: moverse elige el tema.
      next.focus()
      chooseTheme(next)
    })
  })

  // ---------- Ventana "Qué es My Sticky Notes" ----------
  const appButton = element.querySelector<HTMLButtonElement>('.settings-app')!
  const infoOverlay = element.querySelector<HTMLElement>('.settings-info-overlay')!
  const infoBox = element.querySelector<HTMLElement>('.settings-info')!
  const infoClose = element.querySelector<HTMLButtonElement>('.settings-info-close')!
  const openInfo = (): void => {
    infoOverlay.hidden = false
    infoClose.focus()
  }
  const closeInfo = (): void => {
    if (infoOverlay.hidden) return
    infoOverlay.hidden = true
    appButton.focus()
  }
  appButton.addEventListener('click', openInfo)
  infoClose.addEventListener('click', closeInfo)
  // Clic fuera de la ventana (en su capa) la cierra; el panel sigue abierto.
  infoOverlay.addEventListener('pointerdown', (event) => {
    if (event.target === infoOverlay) closeInfo()
  })

  function focusables(): HTMLElement[] {
    // Con la ventana de la app abierta, el foco se queda en ella.
    const scope = infoOverlay.hidden ? panel : infoBox
    return [...scope.querySelectorAll<HTMLElement>('button, [tabindex="0"]')].filter(
      (node) => !(node as HTMLButtonElement).disabled && node.offsetParent !== null
    )
  }

  function onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      // Esc cierra primero la ventana de la app, luego la cuadrícula de temas (si el foco está en
      // ella), luego el panel.
      if (!infoOverlay.hidden) closeInfo()
      else if (themeGrid.contains(document.activeElement)) collapseThemes()
      else close()
    } else if (event.key === 'Tab') {
      // El foco no sale del panel mientras está abierto.
      const list = focusables()
      if (list.length === 0) return
      const first = list[0]
      const last = list[list.length - 1]
      const active = document.activeElement
      if (event.shiftKey && (active === first || !panel.contains(active))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
        event.preventDefault()
        first.focus()
      }
    }
  }

  function open(): void {
    if (!element.hidden) return
    element.hidden = false
    infoOverlay.hidden = true
    for (const disclosure of disclosures) setExpanded(disclosure, false)
    body.scrollTop = 0
    document.addEventListener('keydown', onKeydown, true)
    backButton.focus()
  }

  function close(): void {
    if (element.hidden) return
    element.hidden = true
    document.removeEventListener('keydown', onKeydown, true)
    handlers.onClose()
  }

  backButton.addEventListener('click', close)
  element.querySelector('.settings-close')!.addEventListener('click', close)
  // Clic fuera del panel (en la capa oscura) cierra.
  element.addEventListener('pointerdown', (event) => {
    if (event.target === element) close()
  })

  return {
    element,
    open,
    close,
    setConfirmDelete: (on) => setSwitch('confirm-delete', on),
    setHourAlerts: (on) => setSwitch('hour-alerts', on),
    setLaunchAtLogin: (on) => setSwitch('launch-at-login', on),
    setCheckSound: (on) => setSwitch('check-sound', on),
    setCelebrate: (on) => setSwitch('celebrate', on),
    setDockSide,
    setTrayMode: (on) => setSwitch('tray-mode', on),
    setTheme,
    setTextSize,
    setHourFormat,
    setOpacity,
    setAlertVolume: (percent) => volumeKnob.set(percent)
  }
}
