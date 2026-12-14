// Iconos del mockup (estilo Lucide), como funciones para variar tamaño y trazo.
function svg(size: number, strokeWidth: number, body: string, fill = 'none'): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`
}

export const icons = {
  plus: (size = 16, stroke = 2): string =>
    svg(size, stroke, '<path d="M5 12h14"></path><path d="M12 5v14"></path>'),
  pin: (size = 15, filled = false): string =>
    svg(
      size,
      2,
      '<path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"></path>',
      filled ? 'currentColor' : 'none'
    ),
  chevronDown: (size = 12): string => svg(size, 2.5, '<path d="m6 9 6 6 6-6"></path>'),
  chevronUp: (size = 12): string => svg(size, 2.5, '<path d="m18 15-6-6-6 6"></path>'),
  chevronRight: (size = 12): string => svg(size, 2.5, '<path d="m9 18 6-6-6-6"></path>'),
  // Lucide `arrow-left` (atrás del panel de Configuración, SPEC 17).
  arrowLeft: (size = 15): string =>
    svg(size, 2, '<path d="m12 19-7-7 7-7"></path><path d="M19 12H5"></path>'),
  // Lucide `arrow-right` (lado de anclaje, SPEC 17).
  arrowRight: (size = 15): string =>
    svg(size, 2, '<path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path>'),
  // Lucide `download` (Exportar notas, SPEC 17).
  download: (size = 13): string =>
    svg(
      size,
      2,
      '<path d="M12 15V3"></path><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5"></path>'
    ),
  // Lucide `folder-open` (Abrir carpeta de datos, SPEC 17).
  folder: (size = 13): string =>
    svg(
      size,
      2,
      '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"></path>'
    ),
  // Lucide `external-link` (enlaces que abren fuera de la app, SPEC 17).
  externalLink: (size = 13): string =>
    svg(
      size,
      2,
      '<path d="M15 3h6v6"></path><path d="M10 14 21 3"></path><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>'
    ),
  checkCheck: (size = 14): string =>
    svg(size, 2.5, '<path d="M18 6 7 17l-5-5"></path><path d="m22 10-7.5 7.5L13 16"></path>'),
  bell: (size = 14): string =>
    svg(
      size,
      2,
      '<path d="M10.268 21a2 2 0 0 0 3.464 0"></path><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"></path>'
    ),
  // Lucide `sparkles` (Novedades, SPEC 17).
  sparkles: (size = 14): string =>
    svg(
      size,
      2,
      '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path><path d="M20 3v4"></path><path d="M22 5h-4"></path><path d="M4 17v2"></path><path d="M5 18H3"></path>'
    ),
  // Lucide `shield` (Privacidad, SPEC 17).
  shield: (size = 14): string =>
    svg(
      size,
      2,
      '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path>'
    ),
  // Lucide `scale` (Licencia, SPEC 17).
  scale: (size = 14): string =>
    svg(
      size,
      2,
      '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"></path><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"></path><path d="M7 21h10"></path><path d="M12 3v18"></path><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"></path>'
    ),
  // Lucide `github` (GitHub, SPEC 17).
  github: (size = 14): string =>
    svg(
      size,
      2,
      '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path><path d="M9 18c-4.51 2-5-2-7-2"></path>'
    ),
  // Lucide `code` (Código del proyecto, SPEC 17).
  code: (size = 14): string =>
    svg(size, 2, '<path d="m16 18 6-6-6-6"></path><path d="m8 6-6 6 6 6"></path>'),
  // Lucide `volume-2` (Sonido al marcar, SPEC 17).
  volume: (size = 15): string =>
    svg(
      size,
      2,
      '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"></path><path d="M16 9a5 5 0 0 1 0 6"></path><path d="M19.364 18.364a9 9 0 0 0 0-12.728"></path>'
    ),
  // Lucide `party-popper` (Celebración, SPEC 17).
  party: (size = 15): string =>
    svg(
      size,
      2,
      '<path d="M5.8 11.3 2 22l10.7-3.79"></path><path d="M4 3h.01"></path><path d="M22 8h.01"></path><path d="M15 2h.01"></path><path d="M22 20h.01"></path><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"></path><path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17"></path><path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7"></path><path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z"></path>'
    ),
  // Lucide `panel-bottom` con una marca en la barra (Bandeja del sistema, SPEC 17).
  tray: (size = 15): string =>
    svg(
      size,
      2,
      '<rect width="18" height="18" x="3" y="3" rx="2"></rect><path d="M3 15h18"></path><path d="M15 18h2"></path>'
    ),
  // Lucide `clock` (Formato de hora, SPEC 17).
  clock: (size = 14): string =>
    svg(size, 2, '<circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path>'),
  // Lucide `power` (Iniciar con Windows, SPEC 17).
  power: (size = 15): string =>
    svg(size, 2, '<path d="M12 2v10"></path><path d="M18.4 6.6a9 9 0 1 1-12.77.04"></path>'),
  check: (size = 12): string => svg(size, 3, '<path d="M20 6 9 17l-5-5"></path>'),
  trash: (size = 14): string =>
    svg(
      size,
      2,
      '<path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" x2="10" y1="11" y2="17"></line><line x1="14" x2="14" y1="11" y2="17"></line>'
    ),
  history: (size = 15): string =>
    svg(
      size,
      2,
      '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M12 7v5l4 2"></path>'
    ),
  layers: (size = 15): string =>
    svg(
      size,
      2,
      '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"></path><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"></path><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"></path>'
    ),
  settings: (size = 15): string =>
    svg(
      size,
      2,
      '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle>'
    ),
  // Lucide `layout-template` (pestaña Plantillas, SPEC 12).
  template: (size = 14): string =>
    svg(
      size,
      2,
      '<rect width="18" height="7" x="3" y="3" rx="1"></rect><rect width="9" height="7" x="3" y="14" rx="1"></rect><rect width="5" height="7" x="16" y="14" rx="1"></rect>'
    ),
  // Lucide `notebook-pen` (botón "Notas del día", SPEC 13).
  notes: (size = 15): string =>
    svg(
      size,
      2,
      '<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"></path><path d="M2 6h4"></path><path d="M2 10h4"></path><path d="M2 14h4"></path><path d="M2 18h4"></path><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"></path>'
    ),
  // Lucide `pencil` (renombrar grupo, SPEC 12).
  pencil: (size = 14): string =>
    svg(
      size,
      2,
      '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"></path><path d="m15 5 4 4"></path>'
    ),
  // Lucide `copy` ("Copiar a Hoy", SPEC 12).
  copy: (size = 14): string =>
    svg(
      size,
      2,
      '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>'
    ),
  minimize: (size = 15): string => svg(size, 2, '<path d="M5 12h14"></path>'),
  close: (size = 15): string =>
    svg(size, 2, '<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>'),
  bold: (size = 15): string =>
    svg(
      size,
      2.25,
      '<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"></path>'
    ),
  italic: (size = 15): string =>
    svg(
      size,
      2,
      '<line x1="19" x2="10" y1="4" y2="4"></line><line x1="14" x2="5" y1="20" y2="20"></line><line x1="15" x2="9" y1="4" y2="20"></line>'
    ),
  underline: (size = 15): string =>
    svg(
      size,
      2,
      '<path d="M6 4v6a6 6 0 0 0 12 0V4"></path><line x1="4" x2="20" y1="20" y2="20"></line>'
    ),
  strike: (size = 15): string =>
    svg(
      size,
      2,
      '<path d="M16 4H9a3 3 0 0 0-2.83 4"></path><path d="M14 12a4 4 0 0 1 0 8H6"></path><line x1="4" x2="20" y1="12" y2="12"></line>'
    ),
  list: (size = 15): string =>
    svg(
      size,
      2,
      '<path d="M3 12h.01"></path><path d="M3 18h.01"></path><path d="M3 6h.01"></path><path d="M8 12h13"></path><path d="M8 18h13"></path><path d="M8 6h13"></path>'
    ),
  image: (size = 15): string =>
    svg(
      size,
      2,
      '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path>'
    )
}
