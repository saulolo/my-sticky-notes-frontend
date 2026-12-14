# SPEC 17 — Panel de Configuración con temas

> **Estado:** Aprobado
> **Depende de:** SPEC 04, SPEC 11, SPEC 12, SPEC 13
> **Fecha:** 2026-12-13
> **Objetivo:** El engranaje abre un panel de Configuración dentro de la nota con General, Apariencia (temas) y Acerca de, y cada ajuste se guarda.

---

## Por qué existe esta spec

Hoy el engranaje abre un menú con una sola entrada, "Acerca de My Sticky Notes" (SPEC 05/06). La app no tiene ningún ajuste: el aviso por hora vive en el bloque de progreso (SPEC 11), el inicio con Windows va atado a Fijar (SPEC 04) y los colores son fijos (modo oscuro del mockup).

El usuario quiere un lugar para configurar la app, como la Configuración de Sticky Notes de Microsoft: preguntar antes de borrar, elegir tema, tamaño de texto, inicio con Windows y una copia de seguridad de sus notas.

El usuario eligió hacerlo en una sola spec (se propuso separar los temas en otra). Por eso el plan va en pasos pequeños, cada uno usable por sí solo.

---

## Alcance

**Entra:**

- **Panel de Configuración** (`src/renderer/ui/settings.ts`):
  - Pulsar el engranaje abre directamente el panel. Desaparece el menú `.settings-menu` con su única entrada.
  - Capa a toda la nota (como el Acerca de actual), con cabecera "Configuración", botón atrás (←) y ×. Se cierra con ←, ×, Esc o clic fuera del panel; el foco vuelve al engranaje.
  - Secciones apiladas con scroll propio, en este orden: **General**, **Apariencia**, **Acerca de**. Títulos de sección en mayúsculas pequeñas, como en la imagen de referencia.
  - Con la nota contraída, el engranaje primero la expande (como hoy `beforeOpenSettings`).
  - Funciona libre y anclada (308 px): ningún texto ni control se sale del ancho.
  - Todo cambio se aplica al instante y se guarda; no hay botón "Guardar".
- **General:**
  - **Preguntar antes de borrar** (interruptor, por defecto apagado). Encendido, piden confirmación con `ui/confirm.ts`:
    - Borrar una tarea de un día: "¿Borrar «texto de la tarea»?".
    - Borrar una subtarea: "¿Borrar la subtarea «texto»?".
    - Borrar una tarea o subtarea dentro de un grupo de Plantillas (mismos textos).
    - Borrar la nota del día con su papelera: "¿Borrar la nota de Hoy?" (mismo nombre de día que "Borrar todas": "de Ayer", "del jueves, 12 nov").
    - Textos largos se cortan con "…" a 40 caracteres dentro de las comillas.
  - Apagado: esos borrados son inmediatos, como hoy. "Borrar todas" (SPEC 12) y borrar un grupo de Plantillas preguntan siempre, con el interruptor encendido o apagado.
  - **Aviso por hora** (interruptor): el mismo ajuste `hourAlerts` de SPEC 11. Encenderlo también reproduce el sonido de prueba. El interruptor del bloque de progreso se quita: el aviso solo se cambia aquí (_añadido durante la implementación_).
  - **Iniciar con Windows** (interruptor): registra o quita la app del inicio de sesión de Windows. Deja de depender de Fijar: Fijar y Desfijar ya no tocan el inicio. Solo actúa con la app instalada (mismas exclusiones que SPEC 04: sin empaquetar, `ELECTRON_RENDERER_URL`, `--user-data-dir`); fuera de eso el interruptor se ve y se guarda, pero no registra nada.
  - **Tamaño de texto**: control segmentado Pequeño / Normal / Grande (por defecto Normal). Cambia el tamaño de la letra de tareas, subtareas, la fila de añadir tarea y la nota del día (y la de las tareas de Plantillas). Cabecera, pestañas, bloque de progreso, pie y el propio panel no cambian.
  - **Formato de hora** (_añadido durante la implementación_): control segmentado **24 h** / **12 h**, por defecto 24 h (como hoy). Las tareas siguen guardando solo la hora en punto (0 a 23); el formato cambia solo cómo se ve y cómo se escribe:
    - Fila de la tarea (días y Plantillas): 24 h = `14` (como hoy); 12 h = `2 p. m.`, `9 a. m.`, `12 p. m.` (mediodía), `12 a. m.` (medianoche).
    - Editar la hora de una tarea y la hora de la fila de añadir: en 12 h el campo muestra `2 p. m.` y acepta `2p`, `2 pm`, `2 p. m.`, `2a`, `2 am`, `2 a. m.` (mayúsculas o minúsculas, con o sin espacios y puntos) y también `14` (24 h). Un número solo, sin a. m./p. m., se toma como en 24 h (`2` = 2 a. m.). Inválido = no guarda, como hoy. En 24 h todo sigue igual.
    - Aviso por hora: el toast dice "Es hora: 2:00 p. m." en 12 h y "Es hora: 14:00" en 24 h.
    - Cambiar el formato redibuja al instante todas las horas visibles.
  - **Volumen del aviso** (_añadido durante la implementación_): perilla redonda tipo grabadora, en General, debajo de la fila de interruptores, con el texto "Volumen del aviso" y el porcentaje (`70 %`). De 0 % a 100 % en pasos de 5, por defecto 100 % (como hoy).
    - Ratón: arrastrar hacia arriba sube y hacia abajo baja (1 % por píxel, redondeado a 5); la rueda del ratón también sube y baja de 5 en 5. Un arco de color acento alrededor de la perilla y una marca en la perilla muestran el nivel (de −135° a +135°).
    - Teclado: `role="slider"` con `aria-valuenow` y `aria-valuetext` ("70 %"); flechas ±5, Inicio = 0 %, Fin = 100 %.
    - Al soltar la perilla (o tras cambiarla con teclado o rueda) suena una vez el sonido de prueba con el volumen nuevo, esté el aviso encendido o no. Sin mp3, no suena nada.
    - El aviso de cada hora suena con ese volumen. El toast de Windows no cambia (es silencioso).
- **Apariencia:**
  - **Opacidad** (_añadido durante la implementación_): barra deslizante "Opacidad" de 30 % a 100 % en pasos de 5, con el porcentaje al lado, por defecto 100 %. Baja la opacidad de toda la ventana (fondo, texto, iconos y sombra), libre, anclada y contraída, con el foco o sin él. Se aplica en vivo mientras se arrastra y se guarda en cada paso (son pocos: de 5 en 5). Va debajo del desplegable Tema. Teclado: flechas ±5 (es un `<input type="range">`).
  - Cuadrícula de muestras (círculo con el fondo del tema y un punto del acento), 6 por fila; nombre y descripción corta en el tooltip, nombre del tema activo en la fila plegada "Tema", que despliega la cuadrícula (_cambiado durante la implementación: antes era una lista vertical con nombre y descripción_). El activo lleva un anillo del acento y `aria-checked`. Clic, Enter o flechas aplican el tema al instante y lo guardan.
  - Temas, en este orden:

    | Tema | Descripción en la lista | Fondo de la nota | Acento |
    | ---- | ----------------------- | ---------------- | ------ |
    | Sistema | Sigue el modo de Windows | Oscuro o Claro | — |
    | Oscuro | Gris carbón y amarillo (el de siempre) | `#252526` | `#F5C451` |
    | Claro | Fondo blanco, para el día | `#FFFFFF` | `#C98A00` |
    | Gold | Negro y amarillo | `#121212` | `#F5C451` |
    | Ember | Negro con naranja encendido | `#141110` | `#FF7A1A` |
    | IntelliJ Dark | Grises planos de la IDE | `#2B2D30` | `#3574F0` |
    | IntelliJ Gold | Grises de la IDE con dorado | `#2B2D30` | `#E8B84A` |
    | Nebula | Violeta y fucsia de noche | `#1E1630` | `#A970FF` |
    | Nord | Gris azulado ártico | `#2E3440` | `#88C0D0` |
    | Graphite | Grises neutros, sin color | `#1C1C1E` | `#E5E5E5` |
    | Solarized Light | Crema cálido con azul | `#FDF6E3` | `#268BD2` |
    | Arcade | Neón de los 80 | `#140A24` | `#FF2FD0` |

  - Los valores de la tabla son el punto de partida. Cada tema define el juego completo de tokens de `tokens.css` (superficies, bordes, textos, acento, texto sobre el acento); los demás valores se ajustan al implementar con contraste ≥ 4.5:1 para el texto del cuerpo sobre el fondo de la nota.
  - **Sistema** (por defecto para nadie: el tema por defecto es Oscuro) usa Oscuro si Windows está en modo oscuro y Claro si está en modo claro, y cambia en vivo si el usuario cambia el modo de Windows con la app abierta.
  - **Arcade** usa además una fuente pixel empaquetada localmente (`Press Start 2P`, licencia OFL, en `src/renderer/assets/fonts/`) solo en la fecha de la cabecera, las pestañas de día y los títulos del panel de Configuración. Tareas, subtareas y notas siguen en Inter. Ningún texto con la fuente pixel se sale de su sitio a 308 px.
  - El tema cubre toda la nota: cabecera, pestañas, menú de historial, lista, plantillas, bloc de notas (incluido el doblez de hoja de SPEC 16), progreso, pie, `confirm.ts`, el panel de Configuración y los asideros de tamaño. No cambia: el instalador, el icono, las notificaciones de Windows.
  - La nota se pinta con el tema guardado desde el primer fotograma (sin destello de Oscuro al abrir).
- **Segunda tanda de ajustes** (_añadidos durante la implementación, pedido del usuario_):
  - **Sonido al marcar** (interruptor, por defecto apagado): al marcar como hecha una tarea o una subtarea (check, en cualquier día) suena un "tic" corto y suave (~60 ms) generado con Web Audio (sin archivo). "Marcar todas" suena una sola vez. Desmarcar no suena. Usa el volumen de la perilla del aviso (0 % = mudo).
  - **Celebración** (interruptor, por defecto encendido): cuando el usuario completa el día (el anillo pasa de menos de 100 % a 100 % al marcar una tarea, una subtarea o "Marcar todas"), el anillo hace un pulso de acento y salen unas 12 partículas pequeñas desde él (~1 s), sin tapar ni bloquear nada (`pointer-events: none`). No ocurre al abrir la app, al cambiar de día ni al borrar la última tarea pendiente. Con `prefers-reduced-motion`, solo el pulso.
  - **Lado de anclaje** (selector ← | →, por defecto derecha, como hoy): fijada, la nota se ancla al borde izquierdo o derecho del área útil del monitor de anclaje (el mismo de SPEC 15). A la izquierda el margen de sombra va a la derecha (espejo de `DOCKED_MARGIN`). Cambiarlo con la nota fijada la mueve al otro borde al instante; libre, no hace nada visible hasta fijar.
  - **Bandeja del sistema** (interruptor, por defecto apagado): encendido, aparece el icono de la app junto al reloj de Windows y la nota sale de la barra de tareas (`setSkipTaskbar(true)`). Clic en el icono muestra la nota (al frente) si está oculta o la oculta si está visible. Clic derecho: menú "Mostrar nota" y "Salir". El botón Minimizar oculta la nota (no hay barra a la que minimizar). Apagado: el icono desaparece, la nota vuelve a la barra de tareas y, si estaba oculta, se muestra. La app siempre arranca visible. Abrir la app otra vez (segunda instancia) y el clic en el aviso por hora también la muestran.
  - **Orden de los ajustes en el panel:** General = fila 1 "Preguntar antes de borrar", "Aviso por hora", "Sonido al marcar"; fila 2 "Celebración", volumen, formato de hora. Apariencia = Tema, Tamaño de texto (fila compacta con las tres "A" a la derecha), Opacidad. Sección nueva **Ventana**, entre Apariencia y Datos = una fila con "Iniciar con Windows", "Bandeja del sistema" y "Lado de anclaje". Todas son fichas como las actuales, con el nombre y una descripción corta en el tooltip.
- **Acerca de** (sección del panel, compacta como la de Microsoft más la tarjeta del autor):
  - Icono, "My Sticky Notes", versión (`__APP_VERSION__`) y "© 2026 Saul Echeverri".
  - Tarjeta "Creado por" con logo, nombre y correo, como hoy.
  - Enlaces en lista, como la imagen de referencia:
    - **Exportar notas**: abre el diálogo Guardar de Windows con el nombre `my-sticky-notes-AAAA-MM-DD.json` (fecha de hoy) y escribe una copia exacta del `note.json` actual (pendientes guardados antes con `flush()`). Cancelar no hace nada. Al terminar muestra "Notas exportadas" o "No se pudo exportar" en una línea bajo el enlace durante 3 s.
    - **Abrir carpeta de datos**: abre en el Explorador la carpeta de `userData` (`%APPDATA%\my-sticky-notes` instalada, `-dev` en desarrollo).
    - **Novedades**: desplegable con la lista de funciones que hoy tiene el Acerca de (los 9 puntos) más una línea sobre Configuración y temas.
    - **Licencia**: abre `LICENSE` del repositorio (MIT) en el navegador.
    - **Privacidad**: desplegable con "Tus notas se guardan solo en este equipo. Sin cuenta, sin nube y sin internet."
    - **GitHub** y **Código del proyecto**: como hoy.
  - Desaparece el overlay `ui/about.ts` (su contenido pasa a esta sección).
- **Tests** de dominio/main: validación de las prefs nuevas, valor por defecto de `launchAtLogin` según `pinned`, `syncAutoLaunch` con el ajuste nuevo, nombre del archivo exportado, nueva clave de enlace `license`, textos de confirmación.
- **Documentación:** `README.md` (Configuración, temas, exportar) y `CLAUDE.md` (prefs, IPC, `settings.ts`, temas, regla nueva de inicio con Windows).

**Fuera de alcance (para futuras specs):**

- Importar notas o restaurar una copia.
- Exportar como texto legible (.txt/.md) o imprimir.
- Elegir el color de acento por separado del tema.
- Crear o editar temas propios.
- Escalar toda la interfaz (cabecera, botones) con el tamaño de texto.
- Temas en el instalador, el icono o las notificaciones de Windows.
- Idiomas distintos del español.
- Atajos de teclado para abrir la Configuración o cambiar de tema.
- Subir la versión y publicar instalador (va en otra spec, como SPEC 14).

---

## Modelo de datos

`note.json` sigue en `version: 3`. `WindowPrefs` (`src/core/domain/window-prefs.ts`) gana cuatro campos opcionales, con el mismo patrón que `alwaysOnTop` y `hourAlerts`:

```ts
export type ThemeId =
  | 'system' | 'dark' | 'light' | 'gold' | 'ember' | 'intellij-dark'
  | 'intellij-gold' | 'nebula' | 'nord' | 'graphite' | 'solarized-light' | 'arcade'

export type TextSize = 'small' | 'normal' | 'large'

export interface WindowPrefs {
  // … pinned, collapsed, x, y, height, width, alwaysOnTop, hourAlerts (sin cambios)
  /** SPEC 17. Ausente = 'dark'. */
  theme?: ThemeId
  /** SPEC 17. Preguntar antes de borrar tareas, subtareas y la nota del día. Ausente = false. */
  confirmDelete?: boolean
  /** SPEC 17. Ausente = 'normal'. */
  textSize?: TextSize
  /** SPEC 17. Ausente = valor de `pinned` (antes el inicio con Windows seguía a Fijar). */
  launchAtLogin?: boolean
  /** SPEC 17 (añadido). Formato de las horas. Ausente = '24h'. */
  hourFormat?: '24h' | '12h'
  /** SPEC 17 (añadido). Opacidad de la ventana en %, entero múltiplo de 5 de 30 a 100. Ausente = 100. */
  opacity?: number
  /** SPEC 17 (añadido). Volumen del aviso por hora en %, entero múltiplo de 5 de 0 a 100. Ausente = 100. */
  alertVolume?: number
  /** SPEC 17 (añadido). "Tic" al marcar una tarea o subtarea. Ausente = false. */
  checkSound?: boolean
  /** SPEC 17 (añadido). Celebración al completar el día. Ausente = true. */
  celebrate?: boolean
  /** SPEC 17 (añadido). Borde al que se ancla la nota fijada. Ausente = 'right'. */
  dockSide?: 'left' | 'right'
  /** SPEC 17 (añadido). Icono en la bandeja y fuera de la barra de tareas. Ausente = false. */
  trayMode?: boolean
}
```

- `checkSound`, `celebrate`, `dockSide` y `trayMode` (_segunda tanda, añadidos durante la implementación_): misma lectura estricta (`null` u otro tipo invalidan el archivo). `dockedBounds(workArea, collapsed, side)` calcula también el borde izquierdo (test); main pasa `?dockSide=` al cargar para el primer fotograma, como `?docked=1`; el renderer pone `data-dock-side` en la raíz (márgenes espejo en `tokens.css`) y, al cambiarlo, lo aplica él mismo antes de que main mueva la ventana (no hace falta un canal main → renderer, _cambiado durante la implementación_). La bandeja vive en `src/main/tray.ts` (`Tray` con `resources/icon.png`, tooltip "My Sticky Notes").

- `hourFormat`, `opacity` y `alertVolume` (_añadidos durante la implementación_): misma lectura estricta. `null`, otro tipo, un número fuera de rango, no entero o no múltiplo de 5 invalidan el archivo.
- Funciones puras nuevas en `src/core/domain/hour-format.ts`: `formatHour(hour, format)` (`'14'` / `'2 p. m.'`) y `parseHourInput(text, format)` (`number | null`, reglas de arriba); `alertMessage` recibe el formato para el título. La opacidad se aplica en main con `win.setOpacity(opacity / 100)` al crear la ventana y al cambiarla; el volumen en el renderer con `audio.volume = alertVolume / 100`.

- Lectura estricta como el resto: si un campo está presente debe ser del tipo indicado (`theme`/`textSize` una de las cadenas de la lista). `null` u otro valor invalidan el archivo.
- `launchAtLogin` ausente se resuelve al leer con el valor de `pinned`; desde el primer guardado queda escrito y Fijar ya no lo cambia.
- `textSize`: Pequeño = −1 px, Normal = tamaños actuales, Grande = +2 px, aplicado con un token (`--text-content-size` o equivalente) que solo usan tareas, subtareas, fila de añadir y nota del día.
- Tema en el DOM: atributo `data-theme` en `<html>` con el tema resuelto (`system` → `dark`/`light`); cada tema es un bloque `:root[data-theme="…"]` en `tokens.css`. `app.css` no tiene colores fijos: todos salen de tokens.

IPC nuevos (mismo estilo que SPEC 11):

| Canal | Tipo | Carga |
| ----- | ---- | ----- |
| `window:set-theme` | invoke | `ThemeId` |
| `window:set-confirm-delete` | invoke | `boolean` |
| `window:set-text-size` | invoke | `TextSize` |
| `window:set-launch-at-login` | invoke | `boolean` |
| `app:export-notes` | invoke | — → `'saved' \| 'cancelled' \| 'failed'` |
| `app:open-data-folder` | send | — |
| `window:set-hour-format` | invoke | `'24h' \| '12h'` |
| `window:set-opacity` | send | `number` (en vivo mientras se arrastra; main valida, aplica y guarda) |
| `window:set-alert-volume` | invoke | `number` |
| `window:set-check-sound` | invoke | `boolean` |
| `window:set-celebrate` | invoke | `boolean` |
| `window:set-dock-side` | invoke | `'left' \| 'right'` |
| `window:set-tray-mode` | invoke | `boolean` |

- `window:get-prefs` devuelve también los cuatro campos (ya resueltos).
- Main pasa `?theme=<id>` al cargar la página (como `?docked=1`) para pintar el primer fotograma con el tema guardado.
- `EXTERNAL_LINKS` gana `license: 'https://github.com/saulolo/my-sticky-notes-frontend/blob/main/LICENSE'`.
- `syncAutoLaunch(app, launchAtLogin, context)`: el segundo argumento pasa de `pinned` a `launchAtLogin`.
- Función pura (main) para el nombre del archivo exportado: `exportFileName(today: DayKey)` → `my-sticky-notes-2026-12-13.json`.

---

## Plan de implementación

1. **Panel de Configuración con Acerca de.**
   - Crear `src/renderer/ui/settings.ts`: capa, cabecera (←, título, ×), scroll, cierre con Esc/clic fuera, foco al engranaje.
   - Sección Acerca de compacta con la tarjeta del autor, Novedades, Privacidad, Licencia, GitHub y Código del proyecto (clave `license` en `external-links.ts` + test).
   - El engranaje abre el panel; quitar `.settings-menu` de `header.ts` y `ui/about.ts`.
   - Secciones General y Apariencia aún no existen. `npm test`, `npm run typecheck`, `npm run lint` (0 errores) pasan.
2. **Prefs nuevas en datos e IPC.**
   - `ThemeId`, `TextSize` y los cuatro campos en `WindowPrefs`; validación en `validate-stored-data.ts`; `launchAtLogin` por defecto = `pinned`.
   - Canales `window:set-*` en `ipc.ts`, preload y `window:get-prefs`.
   - Tests de validación y de valores por defecto. Sin UI nueva.
3. **General: Preguntar antes de borrar.**
   - Interruptor en el panel; `main.ts` pasa por `confirm.ts` al borrar tarea, subtarea (días y Plantillas) y la nota del día cuando está encendido.
   - Textos con nombre de día y corte a 40 caracteres (función pura testeada).
4. **General: Aviso por hora e Iniciar con Windows.**
   - Interruptor de aviso por hora (el del bloque de progreso se quita).
   - Interruptor de inicio con Windows; `auto-launch.ts` usa `launchAtLogin`; Fijar/Desfijar ya no llaman a `syncAutoLaunch`. Tests de `auto-launch`.
5. **Colores a tokens (sin cambio visual).**
   - Pasar todos los colores fijos de `app.css` (y los de `ui/*.ts`, si los hay) a tokens de `tokens.css`, incluido el texto sobre el acento.
   - Comparar capturas antes/después en Oscuro: iguales.
6. **Temas Oscuro, Claro y Sistema con la sección Apariencia.**
   - `data-theme` en `<html>`, `?theme=` desde main para el primer fotograma, `matchMedia('(prefers-color-scheme: dark)')` en vivo para Sistema.
   - Lista de temas en el panel (con todas las entradas de la tabla visibles solo cuando existan sus tokens: en este paso, Sistema, Oscuro y Claro).
   - Revisar Claro en todas las vistas: día, Plantillas, nota del día, confirmación, panel, anclada y contraída.
7. **Temas oscuros de color:** Gold, Ember, IntelliJ Dark, IntelliJ Gold, Nebula, Nord y Graphite en `tokens.css` y en la lista.
8. **Solarized Light y Arcade.**
   - Solarized Light en `tokens.css`.
   - Arcade: paleta neón y `Press Start 2P` empaquetada (con su licencia OFL junto a la fuente) solo en fecha, pestañas y títulos del panel; comprobar a 308 px.
9. **General: Tamaño de texto.**
   - Control segmentado; token de tamaño de contenido aplicado a tareas, subtareas, fila de añadir y nota del día. Comprobar Grande a 308 px anclada.
10. **Exportar notas y Abrir carpeta de datos.**
    - `app:export-notes` en main: `flush()`, `dialog.showSaveDialog` con `exportFileName(today)`, copia de `note.json`; `app:open-data-folder` con `shell.openPath(userData)`.
    - Mensaje de 3 s bajo el enlace. Test de `exportFileName`.
11. **Documentación.** `README.md` y `CLAUDE.md` describen el panel, los ajustes, los temas, la nueva regla de inicio con Windows, los canales IPC y la exportación.
12. **Prefs de formato de hora, opacidad y volumen** (_añadido durante la implementación_).
    - `hourFormat`, `opacity` y `alertVolume` en `WindowPrefs`, validación, valores por defecto, canales IPC, preload y `window:get-prefs`. Main aplica `setOpacity` al crear la ventana.
    - Tests de validación y de valores por defecto. Sin UI nueva.
13. **Formato de hora.**
    - `hour-format.ts` con `formatHour` y `parseHourInput` (tests: 0 → `12 a. m.`, 12 → `12 p. m.`, 23 → `11 p. m.`, entradas válidas e inválidas en los dos formatos); `alertMessage` con el formato (tests).
    - Control 24 h / 12 h en General; filas de tareas, edición de hora y fila de añadir usan el formato; cambiarlo redibuja.
14. **Opacidad.** Barra en Apariencia, en vivo con `window:set-opacity`; comprobar libre, anclada y contraída.
15. **Volumen del aviso.** Perilla en General (ratón, rueda y teclado), `audio.volume`, sonido de prueba al soltar.
16. **Prefs de la segunda tanda** (`checkSound`, `celebrate`, `dockSide`, `trayMode`): datos, validación, IPC, preload y tests. Sin UI nueva.
17. **Reorganizar el panel y Sonido al marcar.** Mover las fichas al orden nuevo (General, Apariencia con Tamaño de texto, sección Ventana); interruptor "Sonido al marcar" y el "tic" con Web Audio al volumen de la perilla.
18. **Celebración.** Interruptor; detectar el paso a 100 % por acción del usuario (función pura testeada si hace falta); pulso del anillo y partículas; `prefers-reduced-motion`.
19. **Lado de anclaje.** `dockedBounds` con lado (tests), márgenes espejo en el renderer, cambio en vivo con la nota fijada, `?dockSide=`.
20. **Bandeja del sistema.** `tray.ts`, `setSkipTaskbar`, Minimizar = ocultar, clic y menú del icono, apagar devuelve la nota a la barra; comprobar segunda instancia y clic en el aviso.
21. **Documentación de 12–20** en `README.md` y `CLAUDE.md`.

---

## Criterios de aceptación

- [x] Pulsar el engranaje abre el panel de Configuración con General, Apariencia y Acerca de; no aparece ningún menú.
- [x] El panel se cierra con ←, ×, Esc y clic fuera, y el foco vuelve al engranaje.
- [x] Con la nota contraída, el engranaje expande la nota y abre el panel.
- [x] Anclada (308 px), ningún control ni texto del panel se corta ni se sale del ancho, en todos los temas.
- [x] Con "Preguntar antes de borrar" encendido, borrar una tarea, una subtarea, una tarea de Plantillas o la nota del día muestra la confirmación; "Cancelar" no borra nada.
- [x] Con el interruptor apagado, esos borrados son inmediatos; "Borrar todas" y borrar un grupo siguen preguntando.
- [x] "Aviso por hora" solo está en el panel; el bloque de progreso ya no tiene interruptor.
- [x] Con la app instalada, "Iniciar con Windows" encendido crea el valor en `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` y apagado lo quita; Fijar y Desfijar no lo cambian.
- [x] Un `note.json` de 1.0.0 con la nota fijada se abre con "Iniciar con Windows" encendido; sin fijar, apagado.
- [x] Elegir cada uno de los 12 temas cambia los colores de toda la nota al instante, sin reiniciar.
- [x] Cerrar y abrir la app conserva el tema, sin destello de otro tema en el primer fotograma.
- [x] Con "Sistema", cambiar Windows entre modo claro y oscuro con la app abierta cambia la nota entre Claro y Oscuro.
- [x] En Claro y Solarized Light, el texto de tareas, subtareas, nota del día y placeholders se lee (contraste ≥ 4.5:1 para el cuerpo).
- [x] En Arcade, la fecha, las pestañas y los títulos del panel usan la fuente pixel; tareas y notas siguen en Inter.
- [x] Oscuro se ve igual que antes de esta spec (capturas comparadas).
- [x] Pequeño / Normal / Grande cambian el tamaño de tareas, subtareas, fila de añadir y nota del día, y no el de la cabecera ni las pestañas; se conserva al reabrir.
- [x] "Exportar notas" propone `my-sticky-notes-<hoy>.json`, y el archivo guardado es idéntico al `note.json` actual; cancelar no escribe nada.
- [x] "Abrir carpeta de datos" abre la carpeta que contiene `note.json`.
- [x] Licencia, GitHub, Código del proyecto y el correo abren su destino; Novedades y Privacidad se despliegan dentro del panel.
- [x] Un `note.json` sin los campos nuevos se abre con tema Oscuro, sin confirmación, tamaño Normal; uno con `theme: null`, `theme: 'azul'`, `textSize: 3` o `confirmDelete: 'sí'` se trata como archivo inválido.
- [x] Con 12 h, una tarea de las 14 se ve `2 p. m.`, las de 0 y 12 se ven `12 a. m.` y `12 p. m.`; escribir `3p` al editar la guarda a las 15; el toast dice "Es hora: 2:00 p. m.". Con 24 h todo se ve como antes.
- [x] La barra de opacidad cambia la transparencia de toda la nota en vivo (libre, anclada y contraída) y se conserva al reabrir.
- [x] La perilla de volumen sube y baja con arrastre, rueda y flechas; al soltarla suena la prueba con ese volumen; el aviso de la hora usa ese volumen; se conserva al reabrir.
- [x] Un `note.json` sin `hourFormat`, `opacity` ni `alertVolume` se abre en 24 h, 100 % y 100 %; `opacity: 10`, `opacity: 72`, `alertVolume: 101` o `hourFormat: 'am'` invalidan el archivo.
- [x] Con "Sonido al marcar" encendido, marcar una tarea o subtarea suena un tic (una vez con "Marcar todas"); desmarcar no suena; con la perilla a 0 % no suena; apagado, nunca suena.
- [x] Con "Celebración" encendida, marcar la última tarea pendiente del día muestra el pulso y las partículas una vez; abrir la app o cambiar a un día ya completo no la muestra; apagada, nunca.
- [x] Con "Lado de anclaje" a la izquierda, fijar ancla la nota al borde izquierdo del monitor de anclaje con la sombra hacia dentro; cambiarlo con la nota fijada la mueve al otro borde; se conserva al reabrir.
- [x] Con "Bandeja del sistema" encendida, la nota no está en la barra de tareas y hay un icono junto al reloj; clic la muestra/oculta, Minimizar la oculta, "Salir" cierra guardando; apagarla devuelve la nota a la barra.
- [x] Un `note.json` sin los cuatro campos se abre con tic apagado, celebración encendida, anclaje a la derecha y sin bandeja; `dockSide: 'arriba'` o `trayMode: null` invalidan el archivo.
- [x] `npm test`, `npm run typecheck`, `npm run lint` (0 errores) y `npm run build` pasan.

---

## Decisiones

- **Sí:** una sola spec para panel, General, temas y Acerca de (decisión del usuario). **No:** separar los temas en otra spec (se propuso por tamaño); se compensa con pasos pequeños.
- **Sí:** panel dentro de la nota con secciones apiladas y scroll, como Sticky Notes de Microsoft. **No:** menú desplegable con submenús. **No:** pestañas dentro del panel.
- **Sí:** "Preguntar antes de borrar" solo para borrados sueltos, apagado por defecto (la app sigue igual al actualizar). **No:** que también apague la confirmación de "Borrar todas" y de grupos (son masivos). **No:** encendido por defecto.
- **Sí:** ajustes en `WindowPrefs` como `hourAlerts`, `version` sigue en 3. **No:** un bloque `settings` nuevo (más validación e IPC sin ganar nada).
- **Sí:** inicio con Windows con interruptor propio; ausente toma el valor de `pinned` para no cambiar nada a quien ya lo usaba. **No:** apagado o encendido para todos al actualizar.
- **Sí:** 12 temas: Sistema, Oscuro, Claro, Gold, Ember, IntelliJ Dark, IntelliJ Gold, Nebula (de las capturas del usuario), Nord, Graphite, Solarized Light (sugeridos y elegidos) y Arcade (pedido por el usuario). **No:** Forest.
- **Sí:** lista con muestra, nombre y descripción, como las capturas. **No:** desplegable compacto. **No:** cuadrícula de miniaturas.
- **Sí:** en Apariencia, la fila "Tema" va plegada y solo muestra la muestra y el nombre del tema activo (con chevron). Al pulsarla se despliega una cuadrícula de 12 muestras (6 por fila) con el foco en el activo; el nombre de la fila cambia al pasar el cursor por una muestra y la descripción va en el tooltip; el activo lleva un anillo del acento. Elegir con clic (o Enter) aplica el tema y pliega la cuadrícula; Esc con el foco en ella la pliega sin cerrar el panel. Teclado: un solo punto de tabulación y flechas entre temas (eligen al moverse, como radios); ←/→ de uno en uno, ↑/↓ una fila, Inicio/Fin. Al abrir el panel, Tema, Novedades y Privacidad empiezan plegados. **No:** la lista larga de nombres y descripciones. **No:** la cuadrícula siempre visible. _Añadido durante la implementación (pedido del usuario)._
- **Sí:** Oscuro como tema por defecto (la app se ve igual al actualizar). **No:** Sistema por defecto.
- **Sí:** Arcade con fuente pixel solo en fecha, pestañas y títulos del panel. **No:** solo colores. **No:** pixel en todo (se lee mal con texto largo).
- **Sí:** tamaño de texto solo para el contenido. **No:** toda la interfaz (la cabecera a 308 px solo tiene ~11 px libres, SPEC 05).
- **Sí:** exportar copia exacta de `note.json` y abrir la carpeta de datos. **No:** importar (riesgo de perder datos; otra spec). **No:** exportar como texto.
- **Sí:** Acerca de compacto con la tarjeta del autor; los 9 puntos pasan a "Novedades". **No:** mover el Acerca de actual tal cual.
- **Sí:** formato de hora 24 h / 12 h en General, mostrando `2 p. m.` (forma española); solo cambia cómo se ve y se escribe, el dato sigue siendo 0–23. **No:** `2 PM` ni `2p`. _Añadido durante la implementación (pedido del usuario)._
- **Sí:** opacidad de toda la ventana (`setOpacity`), 30–100 %. **No:** solo el fondo (texto nítido). **No:** bajar de 30 % (la nota se perdería en el escritorio). _Añadido durante la implementación (pedido del usuario)._
- **Sí (segunda tanda):** tic generado con Web Audio, sin archivo, al volumen de la perilla. **No:** un mp3 aportado por el usuario. _Añadido durante la implementación (pedido del usuario)._
- **Sí:** celebración = pulso del anillo + partículas breves, con interruptor encendido por defecto, solo por acción del usuario. **No:** solo el pulso sin interruptor. _Añadido durante la implementación (pedido del usuario)._
- **Sí:** lado de anclaje en Configuración (ficha ← | →), mismo monitor de SPEC 15. **No:** menú contextual del botón Fijar. _Añadido durante la implementación (pedido del usuario)._
- **Sí:** un interruptor "Bandeja del sistema" que pone el icono y quita la nota de la barra de tareas a la vez; Minimizar oculta. **No:** icono siempre visible con un interruptor aparte para la barra. _Añadido durante la implementación (pedido del usuario)._
- **Sí:** con 10 ajustes, Tamaño de texto pasa a Apariencia y nace la sección Ventana (Iniciar con Windows, Bandeja, Lado de anclaje) para mantener filas de 3 fichas. _Añadido durante la implementación._
- **Sí:** en General, una segunda fila de fichas como la de los interruptores, con el nombre en el tooltip: perilla de volumen de 24 px con el porcentaje, tamaño de texto como tres "A" de menor a mayor y formato de hora como reloj + "24 | 12". **No:** controles segmentados con etiqueta a lo ancho (ocupaban mucho). _Añadido durante la implementación (pedido del usuario)._
- **Sí:** volumen del aviso con una perilla tipo grabadora en General, junto a Aviso por hora. **No:** en Apariencia. _Añadido durante la implementación (pedido del usuario)._
- **Sí:** "Exportar notas" y "Abrir carpeta de datos" salen de Acerca de a una sección propia, "Datos", entre Apariencia y Acerca de (una tarjeta con las dos filas con icono). En "Creado por" el nombre va sin "Ingeniero". _Añadido durante la implementación (pedido del usuario)._
- **Sí:** en Acerca de, las filas llevan un icono a la izquierda y van en dos tarjetas con título pequeño: "Información" (Novedades, Privacidad, Licencia) y "Enlaces" (GitHub, Código del proyecto); al pasar el cursor el icono toma el acento. Esas tarjetas van primero y la tarjeta "Creado por" al final. La app (icono, nombre, versión, ©) sube al inicio del panel, encima de General, centrada (icono arriba, texto debajo). Pulsarla abre una ventana dentro del panel con el icono, el nombre y una descripción sencilla de la app, y un botón "Entendido"; Esc o clic fuera la cierran (Esc cierra primero la ventana y luego el panel) y el foco vuelve a la app. _Añadido durante la implementación (pedido del usuario)._
- **Sí:** las pestañas de día van en orden Mañana, Hoy, Ayer (pedido del usuario). Plantillas sigue a la izquierda y el historial a la derecha. **No:** el orden Ayer, Hoy, Mañana de SPEC 03. _Añadido durante la implementación._
- **Sí:** la papelera "Borrar todas" del bloque de progreso solo aparece cuando todo el día está hecho (tareas y subtareas, el mismo estado en que el botón pasa a "Desmarcar todas"); con algo pendiente queda oculta. La confirmación no cambia. **No:** mostrarla siempre que haya tareas (SPEC 12). _Añadido durante la implementación (pedido del usuario)._
- **Sí:** quitar el interruptor del aviso por hora del bloque de progreso: está en Configuración y era redundante. **No:** dejarlo en los dos sitios (se decidió al principio y se cambió). _Añadido durante la implementación (pedido del usuario)._
- **Sí:** en General, los tres interruptores van seguidos en una fila, cada uno con un icono (papelera = Preguntar antes de borrar, campana = Aviso por hora, encendido = Iniciar con Windows) y su píldora; el nombre y una descripción muy corta ("Aviso por hora: avisa a la hora de cada tarea") salen en el tooltip al pasar el cursor (`title`) y el nombre en `aria-label`. Encendido, el icono va en acento. **No:** una fila con texto por interruptor (ocupa más). _Añadido durante la implementación (pedido del usuario)._
- **Sí:** en Novedades, el punto de Fijar queda "Fija la nota para anclarla al borde derecho de la pantalla." (sin "y que se abra al iniciar Windows": Fijar ya no toca el inicio). _Añadido durante la implementación._
- **Sí:** todos los colores en tokens y un bloque por tema en `tokens.css`. **No:** hojas CSS separadas por tema.
- **Sí:** el tema llega en `?theme=` al cargar. **No:** leerlo por IPC después de cargar (se vería un destello de Oscuro).
- **Sí:** el tamaño de texto también llega en `?textSize=`, para que el primer cuadro no salte de tamaño. _Añadido durante la implementación._

---

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| Quedan colores fijos y un tema se ve a medias | Paso 5 pasa todo a tokens antes de añadir temas; `grep` de `#`/`rgba(` en `app.css` sin resultados fuera de `tokens.css`. |
| Claro o Solarized Light con textos ilegibles (los grises pensados para fondo oscuro) | Cada tema define su juego completo de tokens; criterio de contraste ≥ 4.5:1. |
| Fuente pixel o tamaño Grande desbordan la cabecera a 308 px | Pixel solo en fecha, pestañas y títulos; tamaño de texto solo en el contenido; comprobación anclada en los pasos 8 y 9. |
| Cambiar la regla de inicio con Windows deja a alguien sin arranque automático | `launchAtLogin` ausente = `pinned`; criterio de aceptación con un `note.json` de 1.0.0. |
| Exportar mientras hay cambios sin guardar | `flush()` antes de copiar. |
| Un archivo con un tema desconocido (versión futura) se trata como inválido y se respalda | Validación estricta como el resto del archivo (decisión consciente, igual que `hourAlerts`). |

---

## Qué **no** entra en esta spec

- Importar o restaurar notas.
- Exportar como texto o imprimir.
- Acento independiente del tema y temas propios.
- Escalar toda la interfaz.
- Temas en el instalador, icono o notificaciones.
- Otros idiomas y atajos de teclado.
- Nueva versión e instalador.

Cada una, si llega, va en su propia spec.
