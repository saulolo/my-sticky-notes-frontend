# SPEC 18 — Instalador de la versión 2.0.0

> **Estado:** Aprobado
> **Depende de:** SPEC 06, SPEC 14, SPEC 15, SPEC 16, SPEC 17
> **Fecha:** 2026-12-13
> **Objetivo:** Publicar My Sticky Notes 2.0.0 con el mismo instalador de SPEC 06 (`My Sticky Notes Setup 2.0.0.exe`), con las Novedades del panel y el README al día, probado como actualización sobre la 1.0.0 instalada (con respaldo) y como instalación limpia, y subido como Release en GitHub.

---

## Por qué existe esta spec

El último instalador publicado es `My Sticky Notes Setup 1.0.0.exe` (tag `v1.0.0`, SPEC 14). Desde entonces entraron SPEC 15–17: Fijar ancla en la pantalla de más a la izquierda, la nota del día se contrae a una línea y el engranaje abre un panel de Configuración con 12 temas, tamaño de texto, formato 12 h / 24 h, opacidad, volumen, sonido al marcar, celebración, inicio con Windows independiente de Fijar, bandeja del sistema, lado de anclaje y exportar notas.

`package.json` sigue en `1.0.0`, el README anuncia todo eso como "Configuración y temas *(próxima versión)*" y la lista "Novedades" del panel dice todavía "anclarla al borde derecho".

El usuario la considera la versión definitiva y optimizada, y la numera **2.0.0**.

No cambia el instalador en sí: mismo `electron-builder.yml`, mismo `build/installer.nsh`, mismos recursos gráficos. Esta spec sube la versión, actualiza textos y capturas, genera el `.exe`, lo prueba y lo publica.

A diferencia de SPEC 14, la versión anterior (1.0.0) **está instalada en el equipo con las notas reales del usuario** en `%APPDATA%\my-sticky-notes\note.json`. La prueba de actualización se hace sobre esos datos, con respaldo previo.

---

## Alcance

**Entra:**

- **Versión 2.0.0:**
  - `npm version 2.0.0 --no-git-tag-version` → `package.json` y `package-lock.json` en `2.0.0`, sin commit ni tag.
  - La versión llega sola a todo lo que ya la lee de `package.json`: nombre del instalador (`artifactName`), lateral de Bienvenida/Final (`${VERSION}` en `installer.nsh`), "Agregar o quitar programas" y el panel (`__APP_VERSION__`; en desarrollo `2.0.0-dev`).
- **"Novedades" del panel** (`FEATURES` en `src/renderer/ui/settings.ts`, Configuración > Acerca de > Novedades). La lista queda así, en este orden:
  1. "Cada día tiene sus tareas: Mañana, Hoy, Ayer e historial de los últimos días." _(cambia el orden de las pestañas, SPEC 17)_
  2. "Cada día empieza limpio; con un clic traes las tareas de ayer, sin marcar." _(igual)_
  3. "Ordena tareas y subtareas arrastrándolas." _(igual)_
  4. "Cada día tiene un bloc de notas con negrita, cursiva, subrayado, tachado y viñetas; se contrae a una línea." _(añade SPEC 16)_
  5. "Guarda grupos de tareas en Plantillas y cópialos a Hoy con un clic." _(igual)_
  6. "Aviso por hora: suena y muestra una notificación cuando llega la hora de una tarea pendiente." _(igual)_
  7. "Fija la nota para anclarla, a todo el alto, al borde derecho o izquierdo de la pantalla de más a la izquierda." _(SPEC 15 y lado de anclaje de SPEC 17)_
  8. "12 temas, tamaño de texto, formato 12 h o 24 h, opacidad y volumen del aviso." _(nueva)_
  9. "Inicio con Windows, bandeja del sistema y exportar tus notas a un archivo." _(nueva; sustituye a la antigua "Configuración: …")_
  10. "Todo se guarda automáticamente y solo en este equipo: sin cuenta, sin nube y sin internet." _(igual)_
  11. "Se conservan los últimos 5 días; los anteriores se borran." _(igual)_
  - El desplegable se lee completo libre y anclado (308 px), con el scroll de las secciones del panel.
- **README.md:**
  - Badges y botón de descarga con `2.0.0` (`My Sticky Notes Setup 2.0.0.exe`).
  - Tabla "Metadatos del documento": Versión `2.0.0`, Última actualización con la fecha en que se publica.
  - "Requisitos": **Descarga**, **Disco** y **Memoria** remedidos con la 2.0.0 (tamaño del `.exe`, carpeta instalada, memoria de la app abierta), redondeados hacia arriba como en SPEC 06/14.
  - "Novedades": el título "Configuración y temas *(próxima versión)*" pasa a `### 2.0.0`, con la misma lista más dos viñetas: **anclaje en la pantalla de más a la izquierda** (SPEC 15) y **nota del día contraíble** a una línea (SPEC 16). Una línea final: al actualizar desde la 1.0.0 tus notas y ajustes se conservan, y el inicio con Windows sigue como estaba (activo si la nota estaba fijada). La sección `### 1.0.0` no cambia.
  - Revisar que ningún texto diga "próxima versión" ni contradiga SPEC 15–17 (por ejemplo, que el inicio con Windows depende de Fijar, o pestañas en orden Ayer/Hoy/Mañana).
- **Capturas** (mismo formato que SPEC 06/14: solo la nota, escala 1,25, esquinas transparentes), hechas con la 2.0.0 instalada y `--user-data-dir` temporal con datos de ejemplo:
  - `docs/img/instalador.png`: Bienvenida del asistente con "Versión 2.0.0".
  - `docs/img/colapsada.png`: nota colapsada de la 2.0.0.
  - `docs/img/aviso.png`: aviso por hora de la 2.0.0.
  - Las demás capturas de `docs/img/` no cambian (ya son de SPEC 17).
- **Instalador:** `npm run dist` → `dist/My Sticky Notes Setup 2.0.0.exe`, sin tocar `electron-builder.yml` ni `build/installer.nsh`.
- **Pruebas antes de publicar** (detalle en Plan y Criterios):
  1. **Actualización encima de la 1.0.0 instalada, con respaldo:** se copia `%APPDATA%\my-sticky-notes\note.json` a una carpeta de respaldo fuera de `%APPDATA%`, se instala la 2.0.0 encima y se comprueba que las notas reales y las preferencias siguen.
  2. **Instalación limpia:** la app instalada con `--user-data-dir=<carpeta temporal vacía>`.
  3. **Recorrido de SPEC 15–17** en la app instalada: inicio con Windows, bandeja del sistema, anclaje y lado, y el panel completo.
- **Fallos encontrados en las pruebas se arreglan dentro de esta spec** (decisión del usuario): cada arreglo se anota en Decisiones como "añadido durante la implementación", con su test si es lógica de `core`/`main`, y se regenera el instalador antes de publicar.
- **Release v2.0.0** (solo con el OK explícito del usuario): commit, `git tag v2.0.0`, push del tag y `gh release create v2.0.0` con título "My Sticky Notes 2.0.0", notas en español (las Novedades 2.0.0 del README + aviso de SmartScreen) y el `.exe` adjunto.
- `CLAUDE.md`: mencionar SPEC 18 en "Project state".

**No entra:**

- Cambios en el asistente, el desinstalador, los recursos gráficos o `electron-builder.yml`.
- Firma de código (el aviso de SmartScreen sigue).
- Actualización automática o aviso de versión nueva dentro de la app (`dist/latest.yml` se genera pero no se usa).
- `CHANGELOG.md` en el repo.
- Builds para otras plataformas o arquitecturas.
- Prueba del desinstalador (no cambió desde SPEC 06).
- Funciones nuevas: solo se arregla lo que una prueba encuentre roto respecto a lo que ya dicen SPEC 07–17.
- Rehacer capturas distintas de las tres listadas.

---

## Modelo de datos

Esta spec no introduce datos nuevos. `note.json` sigue en `version: 3`.

Lo que se comprueba es la lectura de un archivo de la 1.0.0 por la 2.0.0: sin las preferencias de SPEC 17, cada una toma su valor por defecto (`validate-stored-data.ts`): `theme` `dark`, `confirmDelete` false, `textSize` `normal`, `launchAtLogin` = `pinned`, `hourFormat` `24h`, `opacity` 100, `alertVolume` 100, `checkSound` false, `celebrate` true, `dockSide` `right`, `trayMode` false. Sin `collapsedDayNotes` todas las notas del día salen expandidas. Días, tareas, plantillas, notas del día y `lastCarryOver` se leen tal cual.

Archivos que cambian:

| Archivo | Cambio |
|---|---|
| `package.json`, `package-lock.json` | `version` → `2.0.0` |
| `src/renderer/ui/settings.ts` | lista `FEATURES` |
| `README.md` | badges, descarga, Metadatos, Requisitos, Novedades 2.0.0, revisión de textos |
| `docs/img/instalador.png`, `colapsada.png`, `aviso.png` | capturas de la 2.0.0 |
| `CLAUDE.md` | SPEC 18 en "Project state" |
| `dist/My Sticky Notes Setup 2.0.0.exe` | generado, no va a git |
| (solo si una prueba falla) código y tests del arreglo | anotado en Decisiones |

---

## Plan de implementación

1. **Versión.** `npm version 2.0.0 --no-git-tag-version`. `npm run build`, `npm test` y `npm run lint` pasan. Prueba manual: `npm run dev` → Configuración muestra `2.0.0-dev` en el botón de la app.
2. **Novedades del panel.** Sustituir `FEATURES` por la lista del Alcance. Prueba manual en `npm run dev`: Configuración > Acerca de > Novedades se lee completo libre (360 px) y anclado (308 px), sin desbordar en ancho.
3. **Instalador.** Cerrar cualquier instalador abierto; `npm run dist` → `dist/My Sticky Notes Setup 2.0.0.exe`. Anotar su tamaño.
4. **Respaldo y actualización sobre la 1.0.0.**
   - 4a. Anotar el estado de la 1.0.0 instalada: fijada/colapsada, posición, alto, ancho, y si existe el valor `My Sticky Notes` en `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`.
   - 4b. Cerrar la app instalada (solo el proceso del `.exe` de `%LOCALAPPDATA%\Programs\My Sticky Notes\`, nunca los de desarrollo) y copiar `%APPDATA%\my-sticky-notes\note.json` a `C:\Users\Pc\Documents\my-sticky-notes-respaldo-2026-12-13\note.json` (fuera de `%APPDATA%` y de la carpeta del proyecto).
   - 4c. Ejecutar el instalador 2.0.0 encima. Abrir la app: las tareas, subtareas, plantillas y notas del día siguen igual que antes (mismo orden); fijada/colapsada, posición, alto y ancho conservados; tema Oscuro y demás ajustes en sus valores por defecto; Configuración muestra `2.0.0`; "Agregar o quitar programas" muestra una sola entrada con 2.0.0; el valor `Run` sigue como en 4a y el interruptor "Iniciar con Windows" lo refleja.
   - 4d. Si algo falla: cerrar la app, restaurar el `note.json` del respaldo y arreglar (ver Alcance).
5. **Instalación limpia.** `"%LOCALAPPDATA%\Programs\My Sticky Notes\My Sticky Notes.exe" --user-data-dir=<tmp vacía>`: arranca vacía en Hoy con el tema Oscuro; crear una tarea crea `<tmp>\note.json` con `version: 3`. Cerrar solo el proceso con ese `--user-data-dir`.
6. **Recorrido de SPEC 15–17 en la app instalada.**
   - 6a. **Panel completo**, con `--user-data-dir` temporal y datos de ejemplo (no toca las notas reales): los 12 temas, tamaño de texto, 12 h / 24 h (fila, edición y fila de añadir), opacidad, volumen con sonido de prueba, sonido al marcar, celebración al completar el día, preguntar antes de borrar, exportar notas (archivo idéntico a `note.json`), abrir carpeta de datos, nota del día contraíble, pestañas Mañana/Hoy/Ayer, "Borrar todas" solo con el día completo.
   - 6b. **Bandeja del sistema**, con el mismo `--user-data-dir`: activarla quita la ventana de la barra de tareas y pone el icono en la bandeja; clic en el icono muestra/oculta; Minimizar oculta; "Mostrar nota" la muestra; "Salir" cierra guardando (el último cambio está en `note.json`); al desactivarla vuelve a la barra de tareas.
   - 6c. **Anclaje y lado**, con el mismo `--user-data-dir`: Fijar ancla al borde derecho del área de trabajo de la pantalla de más a la izquierda, a todo el alto; con lado izquierdo, al borde izquierdo de esa pantalla, y cambiarlo anclada mueve la ventana al instante; Desfijar devuelve la posición libre.
   - 6d. **Inicio con Windows**, en la app instalada con los datos reales (el registro de inicio solo actúa sin `--user-data-dir`): apagar el interruptor quita el valor `Run`; encenderlo lo crea apuntando al `.exe` instalado; fijar y desfijar ya no lo cambian. Al terminar, dejar el interruptor como estaba en 4a.
   - 6e. Medir la memoria de la app abierta y el tamaño de la carpeta instalada.
   - Al terminar: cerrar los procesos con `--user-data-dir` temporal y borrar esas carpetas. La 2.0.0 queda instalada con las notas reales del usuario; el respaldo de 4b se conserva hasta que el usuario lo borre.
7. **Capturas.** Rehacer `docs/img/instalador.png` (Bienvenida con "Versión 2.0.0"), `colapsada.png` y `aviso.png` con la 2.0.0 instalada y `--user-data-dir` temporal con datos de ejemplo, mismo formato que SPEC 14.
8. **Documentación.** README (badges, descarga, Metadatos, Requisitos con las medidas de los pasos 3 y 6e, Novedades 2.0.0, revisión de textos) y `CLAUDE.md`.
9. **Release v2.0.0** (solo cuando el usuario lo pida): si hubo arreglos, regenerar antes el `.exe` (paso 3) y repetir 4c y 5. Commit, `git tag v2.0.0`, `git push origin v2.0.0`, `gh release create v2.0.0 "dist/My Sticky Notes Setup 2.0.0.exe"` con título "My Sticky Notes 2.0.0" y notas en español. Comprobar que el botón de descarga del README (`releases/latest`) lleva a la 2.0.0.

---

## Criterios de aceptación

- [x] `package.json` y `package-lock.json` tienen `"version": "2.0.0"`.
- [x] `npm run build`, `npm test` y `npm run lint` (0 errores) pasan.
- [x] En `npm run dev`, Configuración muestra `2.0.0-dev` y "Novedades" tiene las 11 viñetas del Alcance, en ese orden. _(Comprobado en el build: "Versión 2.0.0" y las 11 viñetas; `-dev` sale de la misma `version` de `package.json`.)_
- [x] "Novedades" se lee completo libre (360 px) y anclado (308 px), sin desbordar en ancho.
- [x] `npm run dist` genera `dist/My Sticky Notes Setup 2.0.0.exe` sin tocar `electron-builder.yml` ni `build/installer.nsh`.
- [x] El lateral de Bienvenida del asistente muestra "Versión 2.0.0".
- [x] Antes de actualizar existe la copia de `note.json` en `C:\Users\Pc\Documents\my-sticky-notes-respaldo-2026-12-13\`.
- [x] Tras instalar la 2.0.0 encima de la 1.0.0: tareas, subtareas (con su estado), plantillas y notas del día reales siguen, en el mismo orden; fijada, colapsada, posición, alto y ancho conservados.
- [x] Tras la actualización, los ajustes de SPEC 17 están en sus valores por defecto (tema Oscuro, 24 h, opacidad 100 %, etc.) y el estado del valor `Run` es el mismo que antes de actualizar.
- [x] "Agregar o quitar programas" muestra una sola entrada "My Sticky Notes" con versión 2.0.0.
- [x] Instalación limpia (`--user-data-dir` vacía): arranca en Hoy sin tareas, con el tema Oscuro, y crea `note.json` `version: 3` al añadir una tarea.
- [ ] En la app instalada funcionan: los 12 temas, tamaño de texto, 12 h / 24 h, opacidad, volumen, sonido al marcar, celebración, preguntar antes de borrar, exportar notas, abrir carpeta de datos, nota del día contraíble. _(Comprobado todo salvo exportar notas y abrir carpeta de datos, que prueba el usuario.)_
- [x] Bandeja: con el modo activo la nota no está en la barra de tareas, el icono la muestra/oculta, Minimizar la oculta y "Salir" cierra guardando el último cambio.
- [x] Fijar ancla en la pantalla de más a la izquierda, a la derecha o a la izquierda según el lado elegido; cambiar el lado anclada mueve la ventana al instante.
- [ ] El interruptor "Iniciar con Windows" crea y quita el valor `Run` (apuntando al `.exe` instalado); fijar y desfijar no lo cambian; al terminar queda como estaba. _(Lo prueba el usuario en su app real.)_
- [x] Todo fallo encontrado en las pruebas está arreglado, anotado en Decisiones y probado en el `.exe` final.
- [ ] `instalador.png`, `colapsada.png` y `aviso.png` son de la 2.0.0. _(`instalador.png` y `colapsada.png` hechas; `aviso.png` la hace el usuario.)_
- [x] README: badges, botón de descarga y Metadatos dicen 2.0.0; Requisitos con las medidas de la 2.0.0; existe "Novedades > 2.0.0" con SPEC 15–17; ningún texto dice "próxima versión".
- [x] Tras las pruebas, no queda ninguna carpeta `--user-data-dir` temporal y la 2.0.0 instalada abre con las notas reales del usuario.
- [x] `CLAUDE.md` menciona SPEC 18.
- [ ] (Con OK del usuario) existe el tag `v2.0.0` en GitHub y la Release "My Sticky Notes 2.0.0" con el `.exe` adjunto; `releases/latest` lleva a ella.

---

## Decisiones

- **2.0.0 y no 1.1.0.** Semver pediría 1.1.0 (funciones nuevas, datos compatibles: `version: 3`), pero el usuario marca el salto del panel de Configuración y los temas como versión mayor, y la considera la definitiva. Decisión del usuario.
- **Mismo instalador que SPEC 06/14.** Nada del asistente cambió de requisitos; tocarlo añadiría riesgo sin pedirlo.
- **Actualización sobre los datos reales, con respaldo.** La 1.0.0 está instalada con las notas del usuario. Se copia `note.json` antes de instalar y, si algo falla, se restaura. Decisión del usuario.
- **Recorrido del panel, bandeja y anclaje con `--user-data-dir` temporal.** Así los ajustes de prueba no cambian las notas ni los ajustes reales. La excepción es "Iniciar con Windows": el registro de inicio no actúa con `--user-data-dir` (SPEC 04/17), así que se prueba en la app real y se deja como estaba.
- **Fallos se arreglan dentro de esta spec** (no se para para abrir otra, a diferencia de SPEC 14). Decisión del usuario; cada arreglo queda anotado aquí y se regenera el `.exe`.
- **Novedades del panel actualizadas.** La lista decía "anclarla al borde derecho" y no mencionaba la nota contraíble, la bandeja ni los ajustes de SPEC 17. Se reescriben solo las viñetas que cambian; las demás se mantienen.
- **Capturas: solo las tres de la 1.0.0.** El resto ya se rehízo en SPEC 17.
- **Novedades del README como `### 2.0.0`**, reutilizando la lista de "Configuración y temas *(próxima versión)*" y añadiendo SPEC 15 y 16. La Release se titula "My Sticky Notes 2.0.0".
- **Release con `gh`, solo tras OK explícito.** Publicar es una acción externa difícil de deshacer.
- **Pruebas que hace el usuario** (añadido durante la implementación). Exportar notas y abrir carpeta de datos (6a), Iniciar con Windows en la app real (6d) y la captura `aviso.png` (7) quedan a cargo del usuario, a petición suya. En 6a, al automatizar el diálogo de Guardar, el script tomó un elemento de la carpeta abierta en lugar del campo de nombre; Windows rechazó el cambio y no se renombró nada, y se dejó de automatizar ese diálogo.
- **Recorrido en instalaciones de prueba aparte** (añadido durante la implementación). Bandeja (6b) y anclaje (6c) se probaron cada uno con su propio `--user-data-dir`, para no cerrar la instancia que tenía abierto el diálogo de exportar. Todo se midió por CDP, UI Automation (icono de bandeja, menú, barra de tareas) y `GetWindowRect`.
- **Sin fallos** (añadido durante la implementación). Ninguna prueba encontró un fallo; no hubo arreglos ni hubo que regenerar el `.exe`.
- **Medidas de la 2.0.0** (añadido durante la implementación). `.exe` 119,0 MB (~120 MB), carpeta instalada 373,3 MB (~400 MB): sin cambios en el README. Memoria: 87 MB de conjunto de trabajo privado con la app abierta un rato; se deja ~110 MB en el README para no prometer menos de lo medido en la 1.0.0 (Windows recorta la memoria de una app inactiva).
- **`instalador.png` con PrintWindow** (añadido durante la implementación). El asistente no es consciente del DPI: la captura sale a 500×390 como la de la 1.0.0. El asistente se cerró en la Bienvenida sin instalar nada.
- **Descartado:** auto-update, firma de código, builds para otras arquitecturas, `CHANGELOG.md`, prueba del desinstalador.

---

## Riesgos

- **Pérdida de las notas reales.** Si la 2.0.0 rechaza el `note.json` de la 1.0.0, lo respalda como `note.corrupt-<ts>.json` y arranca vacía. Mitigación: respaldo propio en 4b antes de instalar; restaurar y arreglar.
- **Cerrar la instancia equivocada.** El usuario puede tener `npm run dev` abierto: solo se cierra el proceso del `.exe` instalado y los de `--user-data-dir` temporal.
- **Borrar la carpeta equivocada.** Nunca se borran `%APPDATA%\my-sticky-notes\` ni `%APPDATA%\my-sticky-notes-dev\`; solo las carpetas temporales creadas para las pruebas.
- **Inicio con Windows cambiado sin querer.** El paso 6d toca el valor `Run` real: se anota el estado en 4a y se deja igual al terminar.
- **`.exe` bloqueado.** Un instalador abierto bloquea `dist/` y `npm run dist` se cuelga: cerrarlo antes.
- **Notificación oculta.** Windows puede ocultar el toast por Asistente de concentración; el sonido no depende de él. Comprobarlo antes de dar el aviso por fallido.
- **Caché de iconos de Windows.** Si el icono se ve viejo tras instalar: `ie4uinit.exe -show`.
- **Arreglos tardíos.** Un arreglo después de generar el `.exe` obliga a regenerarlo y repetir la actualización y la instalación limpia antes de publicar.

---

## Qué **no** entra en esta spec

- Cambios en el asistente de instalación, el desinstalador o los recursos gráficos.
- Firma de código, auto-update o aviso de versión nueva.
- `CHANGELOG.md`.
- Otras plataformas o arquitecturas.
- Prueba del desinstalador.
- Funciones nuevas (solo arreglos de lo que ya está especificado).
- Capturas distintas de `instalador.png`, `colapsada.png` y `aviso.png`.
