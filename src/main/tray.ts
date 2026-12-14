import { Menu, nativeImage, screen, Tray } from 'electron'

/** Tamaño del icono de la bandeja en DIP (Windows lo dibuja a 16 × escala). */
const TRAY_ICON_DIP = 16

export interface TrayHandlers {
  /** Clic en el icono: muestra la nota si está oculta, la oculta si está visible. */
  onToggle(): void
  /** "Mostrar nota" del menú. */
  onShow(): void
  /** "Salir" del menú: guarda y cierra la app. */
  onQuit(): void
}

export interface TrayController {
  /** Pone o quita el icono de la bandeja (SPEC 17: "Bandeja del sistema"). */
  setEnabled(enabled: boolean): void
}

/**
 * Icono de la app junto al reloj de Windows (SPEC 17). Solo existe con "Bandeja del sistema"
 * encendida: apagarla lo destruye.
 */
export function createTrayController(iconPath: string, handlers: TrayHandlers): TrayController {
  let tray: Tray | null = null

  function create(): Tray {
    const size = Math.round(TRAY_ICON_DIP * screen.getPrimaryDisplay().scaleFactor)
    const image = nativeImage.createFromPath(iconPath).resize({ width: size, height: size })
    const created = new Tray(image)
    created.setToolTip('My Sticky Notes')
    created.setContextMenu(
      Menu.buildFromTemplate([
        { label: 'Mostrar nota', click: () => handlers.onShow() },
        { type: 'separator' },
        { label: 'Salir', click: () => handlers.onQuit() }
      ])
    )
    created.on('click', () => handlers.onToggle())
    return created
  }

  return {
    setEnabled(enabled): void {
      if (enabled && !tray) tray = create()
      else if (!enabled && tray) {
        tray.destroy()
        tray = null
      }
    }
  }
}
