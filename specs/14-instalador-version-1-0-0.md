# SPEC 14 — Instalador de la versión 1.0.0

> **Estado:** Implementado
> **Depende de:** SPEC 06, SPEC 07, SPEC 08, SPEC 09, SPEC 10, SPEC 11, SPEC 12, SPEC 13
> **Fecha:** 2026-12-04
> **Objetivo:** Publicar My Sticky Notes 1.0.0 con el mismo instalador de SPEC 06 (`My Sticky Notes Setup 1.0.0.exe`), con el "Acerca de" y el README al día, probado como actualización sobre la 0.1.0 y como instalación limpia, y subido como Release en GitHub.

---

## Por qué existe esta spec

El único instalador publicado es `My Sticky Notes Setup 0.1.0.exe` (tag `v0.1.0`, SPEC 06). Desde entonces entraron SPEC 07–13: traer tareas de ayer, orden manual de tareas y subtareas, contador de subtareas y "Marcar todas", aviso sonoro por hora, plantillas y bloc de notas por día. `package.json` sigue en `0.1.0`, el "Acerca de" no menciona nada de eso y el README muestra 0.1.0 y medidas de la 0.1.0.

El usuario quiere un instalador nuevo con todo lo anterior y declararlo primera versión estable: **1.0.0**.

No cambia el instalador en sí: mismo `electron-builder.yml`, mismo `build/installer.nsh`, mismos recursos gráficos. Esta spec solo sube la versión, actualiza textos, genera el `.exe`, lo prueba y lo publica.

---

## Alcance

**Entra:**

- **Versión 1.0.0:**
  - `package.json` → `"version": "1.0.0"`; `package-lock.json` en el mismo valor (con `npm version 1.0.0 --no-git-tag-version`, que actualiza los dos y no crea tag).
  - La versión llega sola a todo lo que ya la lee de `package.json`: nombre del instalador (`artifactName`), lateral de Bienvenida/Final (`${VERSION}` en `installer.nsh`), "Agregar o quitar programas" y el "Acerca de" (`__APP_VERSION__`; en desarrollo `1.0.0-dev`).
- **"Acerca de" (`src/renderer/ui/about.ts`):** la lista de la descripción gana estas viñetas, después de "Cada día empieza limpio; con un clic traes las tareas de ayer, sin marcar.":
  - "Ordena tareas y subtareas arrastrándolas."
  - "Cada día tiene un bloc de notas con negrita, cursiva, subrayado, tachado y viñetas."
  - "Guarda grupos de tareas en Plantillas y cópialos a Hoy con un clic."
  - "Aviso por hora: suena y muestra una notificación cuando llega la hora de una tarea pendiente."
  - Las demás viñetas no cambian. El panel sigue cabiendo libre (360 px) y anclado (308 px); si no cabe en alto, hace scroll (ya lo hace, SPEC 06).
- **README.md:**
  - Badges y botón de descarga con `1.0.0` (`My Sticky Notes Setup 1.0.0.exe`).
  - Tabla "Metadatos del documento": Versión `1.0.0`, Última actualización con la fecha en que se publica.
  - Sección "Requisitos": **Descarga**, **Disco** y **Memoria** remedidos con la 1.0.0 (tamaño del `.exe`, carpeta instalada, memoria de la app abierta en el Administrador de tareas), redondeados hacia arriba como en SPEC 06.
  - Sección nueva "Novedades en 1.0.0" (lista corta, una línea por función: SPEC 07–13), cerca de "Instalación".
  - Revisar que el resto del README no contradiga lo nuevo (por ejemplo, que nada diga que los pendientes pasan solos al día siguiente).
- **Instalador:** `npm run dist` → `dist/My Sticky Notes Setup 1.0.0.exe`, sin tocar `electron-builder.yml` ni `build/installer.nsh` (salvo que una prueba falle; ver Riesgos).
- **Pruebas antes de publicar** (detalle en Criterios de aceptación):
  1. **Actualización encima de la 0.1.0** en el equipo del usuario: la 0.1.0 no está instalada, así que se instala desde la Release `v0.1.0` (`My.Sticky.Notes.Setup.0.1.0.exe`, con `gh release download v0.1.0`), se crean tareas de prueba y se instala la 1.0.0 encima. Los datos de la versión anterior no importan: no se respaldan, y al terminar las pruebas se borra `%APPDATA%\my-sticky-notes\` para que la 1.0.0 empiece limpia.
  2. **Instalación limpia**: la app instalada arrancada con `--user-data-dir=<carpeta temporal vacía>` (no se toca la carpeta real).
  3. **Recorrido de funciones nuevas** en la app instalada.
- **Release v1.0.0** (solo con el OK explícito del usuario): commit, `git tag v1.0.0`, push del tag y `gh release create v1.0.0` con título "My Sticky Notes 1.0.0", notas en español (las mismas novedades del README + aviso de SmartScreen) y el `.exe` adjunto.
- `CLAUDE.md`: mencionar SPEC 14 en "Project state".

**No entra:**

- Cambios en el asistente, el desinstalador, los recursos gráficos o `electron-builder.yml`.
- Firma de código (el aviso de SmartScreen sigue).
- Actualización automática (auto-update) o aviso de versión nueva dentro de la app.
- `CHANGELOG.md` en el repo (las novedades van en el README y en la Release).
- Builds para otras plataformas o arquitecturas (ARM64, macOS, Linux).
- Prueba del desinstalador (no cambió desde SPEC 06).
- Funciones nuevas o arreglos de la app: si una prueba encuentra un fallo, se anota y se decide con el usuario (otra spec o arreglo puntual registrado en Decisiones).

---

## Modelo de datos

Esta spec no introduce datos nuevos. `note.json` sigue en `version: 3`.

Lo que se comprueba es la migración que ya existe: un `note.json` escrito por la 0.1.0 es `version: 2` (días con tareas, sin `lastCarryOver`, `templates` ni `dayNotes`). La 1.0.0 lo lee, ordena cada día por hora **una sola vez** (`tasksByHour`, SPEC 08) y el siguiente guardado escribe `version: 3`. Desde ahí manda el orden manual.

Archivos que cambian:

| Archivo | Cambio |
|---|---|
| `package.json`, `package-lock.json` | `version` → `1.0.0` |
| `src/renderer/ui/about.ts` | 4 viñetas nuevas |
| `README.md` | badges, descarga, Metadatos, Requisitos, "Novedades en 1.0.0" |
| `CLAUDE.md` | SPEC 14 en "Project state" |
| `dist/My Sticky Notes Setup 1.0.0.exe` | generado, no va a git |

---

## Plan de implementación

1. **Versión.** `npm version 1.0.0 --no-git-tag-version`. `npm run build` y `npm test` pasan. Prueba manual: `npm run dev` → "Acerca de" muestra `Versión 1.0.0-dev`.
2. **"Acerca de".** Añadir las 4 viñetas en `about.ts`. Prueba manual en `npm run dev`: el panel se lee completo libre (360 px) y anclado (308 px), con scroll si la nota está a 300 px de alto; Esc, clic fuera y × lo cierran.
3. **Instalador.** Cerrar cualquier instalador abierto; `npm run dist` → `dist/My Sticky Notes Setup 1.0.0.exe`. Anotar el tamaño del `.exe`.
4. **Instalación limpia.** Con la 1.0.0 ya instalada en el paso 5 (se hace primero el 5), abrir `"%LOCALAPPDATA%\Programs\My Sticky Notes\My Sticky Notes.exe" --user-data-dir=<tmp vacía>`: arranca vacía en Hoy, crear una tarea crea `<tmp>\note.json` con `version: 3`. Cerrar solo el proceso con ese `--user-data-dir`.
5. **Actualización sobre la 0.1.0.** `gh release download v0.1.0` a una carpeta temporal; instalar la 0.1.0 "Solo para mí"; crear tareas y subtareas de prueba (alguna hecha, con horas desordenadas) y fijar la nota; cerrarla. Ejecutar el instalador 1.0.0 encima. Abrir: las tareas de prueba siguen (ordenadas por hora la primera vez), el estado fijada/colapsada, posición y alto se conservan, el inicio automático sigue si estaba fijada, "Acerca de" dice `Versión 1.0.0`, "Agregar o quitar programas" muestra 1.0.0 y hay una sola entrada.
6. **Recorrido de funciones nuevas** en la app instalada (con los datos de prueba del paso 5): traer tareas de ayer, arrastrar tareas y subtareas, chip `hechas/total` y "Marcar todas", "Borrar todas", plantillas (crear grupo, tareas, "Copiar a Hoy"), bloc de notas con formato, aviso por hora (sonido + notificación de Windows con el nombre y el icono de la app). Medir la memoria de la app abierta y el tamaño de la carpeta instalada. Al terminar: cerrar la app y borrar `%APPDATA%\my-sticky-notes\` (solo datos de prueba); la 1.0.0 queda instalada y arranca vacía.
7. **Documentación.** README (badges, descarga, Metadatos, Requisitos con las medidas de los pasos 3 y 6, "Novedades en 1.0.0", revisión de contradicciones) y `CLAUDE.md`.
8. **Release v1.0.0** (solo cuando el usuario lo pida): commit, `git tag v1.0.0`, `git push origin v1.0.0`, `gh release create v1.0.0 "dist/My Sticky Notes Setup 1.0.0.exe"` con título y notas en español. Comprobar que el botón de descarga del README (`releases/latest`) lleva a la 1.0.0.
9. **Capturas del README con la 1.0.0** (añadido durante la implementación, a petición del usuario):
   - 9a. Rehacer `docs/img/nota.png`, `anclada.png`, `colapsada.png`, `acerca-de.png` e `instalador.png` con la 1.0.0 instalada (`--user-data-dir` temporal con datos de ejemplo) y añadir `plantillas.png`, `notas-del-dia.png`, `traer-ayer.png` y `aviso.png`. Mismo formato que las de SPEC 06: solo la nota, escala 1,25, esquinas transparentes.
   - 9b. Poner las imágenes nuevas en sus secciones del README y ajustar los textos que las acompañan.

---

## Criterios de aceptación

- [x] `package.json` y `package-lock.json` tienen `"version": "1.0.0"`.
- [x] `npm run build`, `npm test` y `npm run lint` (0 errores) pasan.
- [x] En `npm run dev`, "Acerca de" muestra `Versión 1.0.0-dev` y las 4 viñetas nuevas.
- [x] El panel "Acerca de" se lee completo libre (360 px) y anclado (308 px); a 300 px de alto hace scroll sin cortar contenido.
- [x] `npm run dist` genera `dist/My Sticky Notes Setup 1.0.0.exe` sin tocar `electron-builder.yml` ni `build/installer.nsh`.
- [ ] El lateral de Bienvenida y Final del asistente muestra "Versión 1.0.0". _(Bienvenida comprobada; Final no se vio: la instalación se hizo en silencio.)_
- [x] Tras instalar la 1.0.0 encima de la 0.1.0 (instalada desde la Release `v0.1.0`): todas las tareas y subtareas de prueba siguen, con su estado hecho/pendiente; preferencias de ventana (fijada, colapsada, posición, alto) conservadas.
- [x] Tras el primer guardado, `note.json` tiene `version: 3`.
- [x] "Agregar o quitar programas" muestra una sola entrada "My Sticky Notes" con versión 1.0.0.
- [ ] Si la nota estaba fijada, el valor `My Sticky Notes` de `HKCU\...\Run` apunta al `.exe` instalado y la app abre al iniciar sesión. _(El valor `Run` se comprobó; no se reinició la sesión.)_
- [x] Instalación limpia (`--user-data-dir` vacía): arranca en Hoy sin tareas y crea `note.json` `version: 3` al añadir una tarea.
- [x] En la app instalada funcionan: traer tareas de ayer, arrastrar tareas y subtareas, chip `hechas/total`, "Marcar todas", "Borrar todas", plantillas con "Copiar a Hoy", bloc de notas con los 5 formatos.
- [x] Aviso por hora en la app instalada: con el interruptor activado y una tarea pendiente a la hora en punto, suena el mp3 y aparece la notificación de Windows con el nombre y el icono de My Sticky Notes.
- [x] README: badges, botón de descarga y Metadatos dicen 1.0.0; Requisitos con las medidas de la 1.0.0; existe "Novedades en 1.0.0"; ningún texto dice que los pendientes pasan solos al día siguiente.
- [x] Tras las pruebas, `%APPDATA%\my-sticky-notes\` no existe y la 1.0.0 instalada arranca vacía en Hoy.
- [x] `CLAUDE.md` menciona SPEC 14.
- [x] (Con OK del usuario) existe el tag `v1.0.0` en GitHub y la Release "My Sticky Notes 1.0.0" con el `.exe` adjunto; `releases/latest` lleva a ella.
- [x] Las capturas del README son de la 1.0.0 (datos de ejemplo) e incluyen Plantillas, Notas del día, "Traer tareas de ayer" y el aviso por hora.

---

## Decisiones

- **1.0.0 y no 0.2.0.** Semver pediría 0.2.0 (funciones nuevas compatibles), pero el usuario declara esta versión la primera estable. Decisión del usuario.
- **Mismo instalador que SPEC 06.** Nada del asistente cambió de requisitos; tocarlo añadiría riesgo sin pedirlo.
- **`npm version --no-git-tag-version`.** Actualiza `package.json` y `package-lock.json` juntos sin crear commit ni tag; el tag se crea en el paso de Release, después de probar.
- **Prueba de actualización con datos de prueba, sin respaldo** (añadido en la revisión de la spec). La 0.1.0 no está instalada en el equipo y sus datos no importan (decisión del usuario). Se instala la 0.1.0 desde su Release, se crean datos de prueba en `%APPDATA%\my-sticky-notes` (ruta fija de la app empaquetada) y se borran al terminar.
- **Instalación limpia con `--user-data-dir`.** Evita desinstalar la 0.1.0 o borrar datos reales para simular un equipo nuevo.
- **Release con `gh`, solo tras OK explícito.** Publicar es una acción externa difícil de deshacer.
- **Novedades en el README y en la Release, sin `CHANGELOG.md`.** Elegido por el usuario.
- **Desinstalador sin probar.** No cambió desde SPEC 06; fuera de las pruebas elegidas por el usuario.
- **Descartado:** auto-update, firma de código, builds para otras arquitecturas.
- **Pruebas automatizadas sobre la app instalada** (añadido durante la implementación). Los instaladores se ejecutaron en silencio (`/S /currentuser`); los datos de la 0.1.0 se crearon con la propia 0.1.0 y el recorrido de la 1.0.0 se hizo por CDP (`--remote-debugging-port`). El aviso por hora se probó adelantando el reloj del renderer a 20:59:52: sonó el mp3 a las 21:00:00 y el usuario confirmó la notificación en el Centro de notificaciones.
- **Memoria ~110 MB** (añadido durante la implementación). Conjunto de trabajo privado de todos los procesos: ~107 MB, redondeado hacia arriba. Descarga (119 MB) y disco (373 MB) siguen en ~120 MB y ~400 MB.
- **«Acerca de» con scroll también al alto por defecto** (observación de la implementación). Con las 4 viñetas nuevas, el panel ya no cabe sin scroll a 540 px (libre) ni a 816 px (anclada); se lee completo haciendo scroll, sin desbordar en ancho. Se acepta según el Alcance («si no cabe en alto, hace scroll»).
- **Frase de «Propósito» del README** (añadido durante la implementación). «que no dejara tareas olvidadas en días pasados» → «que con un clic me trajera las tareas de ayer», para no sugerir que los pendientes pasan solos (decisión del usuario).
- **Capturas nuevas en el README** (añadido durante la implementación, después de publicar la Release). Las imágenes de `docs/img/` eran de la 0.1.0 y no mostraban nada de SPEC 07–13. No cambian el `.exe` ni la Release: el README se sirve desde `main`.

---

## Riesgos

- **Migración v2 → v3 con datos reales.** Si `validate-stored-data` rechaza el archivo de la 0.1.0, la app lo respalda como `note.corrupt-<ts>.json` y arranca vacía. Los datos son de prueba, no se pierde nada; si pasa, no se publica y se abre un arreglo.
- **Orden por hora una sola vez.** Al actualizar, cada día queda ordenado por hora (SPEC 08). Es el comportamiento esperado, no un fallo.
- **`.exe` bloqueado.** Un instalador abierto bloquea `dist/` y `npm run dist` se cuelga: cerrarlo antes (CLAUDE.md).
- **Notificación oculta.** Windows puede ocultar el toast por Asistente de concentración; el sonido no depende de él. Comprobar el modo antes de dar el criterio por fallido.
- **Caché de iconos de Windows.** Si el icono se ve viejo tras instalar: `ie4uinit.exe -show`.
- **Borrar la carpeta equivocada.** Solo se borra `%APPDATA%\my-sticky-notes\`; nunca `%APPDATA%\my-sticky-notes-dev\` (datos de desarrollo).
- **Fallo en una prueba.** Si algo de SPEC 07–13 falla en la app instalada, se detiene la publicación y se decide con el usuario (arreglo puntual anotado en Decisiones o spec nueva).

---

## Qué **no** entra en esta spec

- Cambios en el asistente de instalación, el desinstalador o los recursos gráficos.
- Firma de código, auto-update o aviso de versión nueva.
- `CHANGELOG.md`.
- Otras plataformas o arquitecturas.
- Prueba del desinstalador.
- Funciones nuevas o arreglos de la app.
