# SPEC 13 — Bloc de notas por día con formato desde el pie

> **Estado:** Imlementado
> **Depende de:** SPEC 03, SPEC 07, SPEC 08, SPEC 12
> **Fecha:** 2026-12-04
> **Objetivo:** Bajo la última tarea de cada día aparece un bloc de notas de texto libre, guardado por día, y los botones del pie (Negrita, Cursiva, Subrayado, Tachado, Lista con viñetas) dan formato a ese texto.

---

## Por qué existe esta spec

Las tareas sirven para cosas con hora y check. El usuario necesita además apuntar texto suelto del día (ideas, datos, recordatorios largos) sin convertirlo en tarea. Los botones de formato del pie están inertes desde SPEC 01: el bloc de notas es el primer sitio donde tienen sentido.

---

## Alcance

**Entra:**

- **Bloc de notas por día:**
  - Cada día (Hoy, Ayer, Mañana, días del historial) tiene su propio bloc, independiente de los demás.
  - Se ve dentro de la lista del día (`.scroll`), justo después de la última tarea, y hace scroll junto con las tareas.
  - Con el día sin tareas se ve igual. En Hoy vacío va debajo de "Sin tareas para hoy" y del botón "Traer tareas de ayer" (SPEC 07) cuando se muestran.
  - **Botón "Notas" (añadido durante la implementación):** icono de bloc de notas a la derecha del "+" (Nueva tarea), `title`/`aria-label` "Notas del día" (ambos en el bloque de progreso, ver más abajo). Funciona como la fila de nueva tarea:
    - Un día sin nota tiene el bloc oculto (no ocupa sitio). Un día con nota lo muestra siempre.
    - El botón muestra el bloc y le pone el foco (cursor al final). Si ya se ve, solo le da el foco.
    - Esc dentro del bloc, o salir del bloc, lo oculta si quedó vacío; con texto sigue visible.
    - Al cambiar de día se vuelve a la regla: visible solo si ese día tiene nota.
    - En Plantillas el botón no se ve (no hay bloc ni bloque de progreso). Con la nota colapsada el bloque de progreso ya se oculta.
  - **Botón "Eliminar nota" (añadido durante la implementación):** papelera en la esquina superior derecha del bloc, como la de las filas de tareas: aparece al pasar el ratón por el bloc o con el foco dentro, y se ve en rojo al pasar el ratón por ella. `title`/`aria-label` "Eliminar nota".
    - Borra la nota del día al momento, sin confirmación (igual que borrar una tarea): se borra la clave del día en `dayNotes` y el bloc se oculta.
    - Pulsarla no deja el bloc abierto ni vacío a la vista; para volver a escribir se usa el botón "Notas del día".
  - Dentro de un panel propio (añadido durante la implementación, en lugar de la línea de 1 px): fondo `rgba(255,255,255,0.04)` (`--bg-hover-soft`), borde 1 px `rgba(255,255,255,0.08)`, radio 10 px, separado de las tareas por un margen. Texto `#e4e4e7`, placeholder "Notas…" en `#8b8b92` cuando está vacío.
  - Empieza con la altura de una línea y crece con el texto (sin scroll propio, sin altura máxima).
  - Editable con `contenteditable`: clic para escribir, Enter crea línea nueva, foco con anillo de 2 px `--accent` alrededor del panel como el resto de la app.
  - Al escribir, el contenido se guarda con el autoguardado existente (debounce 300 ms de `NoteStore`).
  - Mientras el bloc tiene el foco, un re-render de la lista (marcar una tarea, arrastrar, autoguardado) no reemplaza su contenido ni mueve el cursor.
  - No participa en el arrastre de tareas ni de subtareas (SPEC 08/10): no se puede arrastrar y no es destino; las tareas siempre quedan encima del bloc.
  - Pegar (Ctrl+V) inserta solo texto plano; los saltos de línea se conservan.
  - Nota vacía (sin texto visible tras quitar espacios) = sin nota: se borra la clave del día.
- **Pestaña Plantillas (SPEC 12):** no tiene bloc.
- **Botones del pie (formato):**
  - Entran Negrita, Cursiva, Subrayado, Tachado y Lista con viñetas. "Adjuntar imagen" sigue inerte.
  - Solo actúan sobre el bloc de notas. Las tareas y subtareas siguen siendo texto plano.
  - Con el foco fuera del bloc (o en Plantillas) están deshabilitados (`disabled`).
  - Con el foco en el bloc, cada uno alterna su formato en la selección o en el cursor. Pulsar un botón no quita el foco del bloc.
  - `aria-pressed` refleja el formato en la posición del cursor (se actualiza al mover el cursor o la selección).
  - Atajos dentro del bloc: Ctrl+B negrita, Ctrl+I cursiva, Ctrl+U subrayado, Ctrl+Shift+X tachado.
- **Formato guardado:** HTML saneado a una lista blanca, sin atributos: `b`, `i`, `u`, `s`, `ul`, `li`, `br`, `div`. Al guardar y al cargar, `strong`→`b`, `em`→`i`, `strike`/`del`→`s`; otras etiquetas se quitan dejando su texto. Nunca se asigna al DOM HTML sin sanear.
- **Traer tareas de ayer (SPEC 07):**
  - El origen sigue siendo el último día anterior a hoy con tareas; un día con solo nota no hace aparecer el botón.
  - Si el día origen tiene nota y Hoy no tiene nota, la nota se copia a Hoy. Si Hoy ya tiene nota, no se toca.
  - Una nota en Hoy no impide el botón (la regla sigue siendo: Hoy sin tareas).
- **Historial y poda:**
  - Un día pasado con nota pero sin tareas no se poda por estar vacío y aparece en el menú de historial.
  - Los días anteriores a hoy − 5 se podan con sus tareas y su nota.
- **Borrar todas (SPEC 12):**
  - Borra las tareas del día y también su nota.
  - El botón sigue oculto cuando el día no tiene tareas (aunque tenga nota).
  - Si el día tiene nota, la confirmación la menciona: "¿Borrar las 3 tareas y la nota de Hoy?", con 1 tarea "¿Borrar la tarea y la nota de Hoy?". Sin nota, el texto de SPEC 12 no cambia.
- **No cambia:** progreso (`N de M hechas`), "Marcar todas" y el aviso por hora (SPEC 11) ignoran la nota.
- **Bloque de progreso compacto (añadido durante la implementación):** solo cambia el aspecto; los cálculos y las acciones son los mismos.
  - El anillo pasa de 14 px a 32 px y lleva dentro el conteo resumido `hechas/total` (`3/7`, `0/0` sin tareas), 10 px, peso 600, `font-variant-numeric: tabular-nums`. El texto "N de M hechas" desaparece de la fila. Queda como `title` y `aria-label` del anillo (`role="img"`), por ejemplo "3 de 7 hechas".
  - Con todo hecho (`total > 0` y `hechas === total`) el número del anillo va en `--accent`.
  - Justo a la derecha del anillo: "+" (Nueva tarea) y "Notas del día", movidos desde la fila de días (añadido durante la implementación). Abren la fila de nueva tarea y el bloc como antes; se ven también en un día sin tareas.
  - A la derecha, en un grupo: "Marcar/Desmarcar todas", "Borrar todas", un divisor vertical y la campana con su switch (SPEC 11). Los botones ocultos sin tareas siguen ocultos; el divisor también.
  - La fila de días queda sin botones a la izquierda en los días (pestañas centradas). Solo en Plantillas aparece ahí un "+" "Nuevo grupo", que abre el campo de nombre de grupo como hasta ahora (SPEC 12).
- **Pestaña Plantillas a la izquierda (añadido durante la implementación):** sale del grupo de pestañas (y se quita el divisor que la separaba) y pasa a la columna izquierda de la fila de días, solo icono de 30 px, simétrica con el historial a la derecha. `title`/`aria-label` "Plantillas", `aria-pressed` y acento cuando está activa, como hasta ahora. Las pestañas Ayer/Hoy/Mañana quedan centradas. En Plantillas el "+" "Nuevo grupo" aparece a su derecha. Ya no hay etiqueta "Plantillas" visible (se quita la regla `@container` que la ocultaba en notas estrechas).
  - La barra de progreso bajo la fila no cambia.
- **Textos:** `README.md` (bloc de notas y formato) y `CLAUDE.md` (modelo `dayNotes`, operaciones, UI).
- Tests de dominio (validación, operaciones, poda, traer de ayer, borrar todas, historial) y de `NoteStore`.

**Fuera de alcance:**

- Adjuntar imágenes ("Adjuntar imagen" sigue inerte).
- Formato en tareas o subtareas.
- Bloc de notas en Plantillas o copiar notas con "Copiar a Hoy".
- Listas numeradas, encabezados, colores, enlaces, tamaños de letra.
- Pegar conservando formato.
- Límite de tamaño de la nota.
- Altura fija o redimensionable del bloc, plegar el bloc.
- Buscar dentro de las notas.
- Subir la versión de la app o generar un instalador nuevo.

---

## Modelo de datos

`src/core/domain/note.ts`: campo opcional nuevo en `Note`. `note.json` sigue en `version: 3`.

```ts
export interface Note {
  days: Record<DayKey, Task[]>
  lastCarryOver?: DayKey
  templates?: TemplateGroup[]
  /** HTML saneado del bloc de notas de cada día. Ausente o sin clave = sin nota. Nunca cadena vacía. */
  dayNotes?: Record<DayKey, string>
}
```

```json
{ "version": 3, "note": { "days": { … }, "dayNotes": { "2026-12-04": "Llamar a <b>Ana</b><div>Pedir factura</div>" } }, "window": { … } }
```

- Una clave de `dayNotes` puede existir sin clave en `days` (día solo con nota).
- El dominio no sanea HTML (no tiene DOM): guarda la cadena tal como llega. El saneado vive en el renderer.

### Validación (`validate-stored-data.ts`)

- `note.dayNotes` ausente es válido. Si existe debe ser un objeto plano; cada clave un `DayKey` válido (`YYYY-MM-DD`) y cada valor un string no vacío. `null`, un array u otro valor invalidan el archivo (respaldo `note.corrupt-<ts>.json`, SPEC 01).
- v1/v2 migran sin `dayNotes`.

### Operaciones (`note-operations.ts`, puras)

- `dayNote(note, day): string` — la nota del día o `''`.
- `setDayNote(note, day, html): Note` — `''` borra la clave (y `dayNotes` si queda vacío); mismo objeto si no cambia nada.
- `rollOver(note, today)` — poda días y notas anteriores a hoy − 5; un día pasado sin tareas solo se poda si no tiene nota.
- `deleteAllTasks(note, day)` — también borra la nota del día; mismo objeto si el día no tiene tareas ni nota.
- `carryOver(note, today, newId)` — además copia la nota del origen si Hoy no tiene nota. `carryOverSource` y `canCarryOver` no cambian.
- `pastDays(note, today)` (`day.ts`) — incluye los días anteriores a hoy con tareas o con nota.

### `NoteStore`

`setDayNote(day, html): boolean`, con autoguardado como los demás comandos.

### Renderer

- `src/renderer/ui/rich-text.ts` (nuevo) — `sanitizeNoteHtml(html): string` (recorre un `<template>` inerte y reconstruye solo las etiquetas de la lista blanca, sin atributos) y `isEmptyNote(html)`.
- `src/renderer/ui/day-notes.ts` (nuevo) — el bloc: `contenteditable`, placeholder, pegar como texto plano, atajos, `onChange(html)`, `setContent(html)` que no hace nada con el foco dentro, `onFocusChange` para el pie; `open()` (muestra y enfoca) y ocultarse con Esc o al perder el foco si está vacío; papelera "Eliminar nota" (añadido durante la implementación).
- `src/renderer/ui/header.ts` — la fila de días solo conserva el "+" "Nuevo grupo", visible únicamente en Plantillas; la pestaña Plantillas pasa a la izquierda, solo icono (añadido durante la implementación).
- `src/renderer/ui/progress.ts` — "+" (Nueva tarea) y "Notas del día" a la derecha del anillo (añadido durante la implementación).
- `src/renderer/ui/task-list.ts` — hueco fijo al final de `.scroll` (después de las filas y del bloque de traer de ayer) donde se monta el bloc; fuera de la reconciliación de filas y del arrastre.
- `src/renderer/ui/footer.ts` — botones de formato con `disabled`, `aria-pressed`, `mousedown` sin robar foco y callback de acción.
- `src/renderer/ui/progress.ts` — `deleteAllText` con la nota; anillo de 32 px con `hechas/total` dentro y acciones agrupadas a la derecha (añadido durante la implementación).
- `src/renderer/main.ts` — cableado: contenido del bloc según el día activo, `store.setDayNote`, pie habilitado solo con foco en el bloc, sin bloc en Plantillas.
- `src/renderer/styles/app.css` — estilos del bloc y de los botones deshabilitados/activos del pie.

---

## Plan de implementación

1. **Modelo y validación.** `Note.dayNotes?`, validación en `validate-stored-data.ts`. Tests: sin `dayNotes` válido; con notas válido; `null`, array, clave mal formada, valor vacío o no string → inválido; v1/v2 sin `dayNotes`. La app no cambia.
2. **Operaciones y `NoteStore`.** `dayNote`, `setDayNote`, cambios en `rollOver`, `deleteAllTasks`, `carryOver`, `pastDays`; `NoteStore.setDayNote`. Tests: guardar, cambiar y vaciar (clave borrada, mismo objeto si no cambia); poda de día solo con nota (no se poda dentro de 5 días, sí fuera); `deleteAllTasks` borra la nota; `carryOver` copia la nota solo si Hoy no tiene; día solo con nota no es origen; `pastDays` incluye días solo con nota; `progress` y `dueAlertTasks` sin cambios. La app no cambia.
3. **Bloc sin formato.** `rich-text.ts`, `day-notes.ts`, hueco en `task-list.ts`, cableado en `main.ts`, estilos. Prueba manual: escribir en Hoy, cambiar a Ayer y volver (cada día su nota); reiniciar la app (persiste); marcar una tarea con el cursor en el bloc (no salta); arrastrar una tarea (el bloc no se mueve ni es destino); pegar desde una web (texto plano); Plantillas sin bloc; Hoy vacío con "Traer tareas de ayer" encima del bloc.
4. **Formato desde el pie.** Botones Negrita, Cursiva, Subrayado, Tachado y Lista con viñetas; `disabled` fuera del bloc; `aria-pressed` según el cursor; atajos. Prueba manual: cada botón y atajo aplica y quita su formato; tras reiniciar el formato sigue; el HTML de `note.json` solo tiene etiquetas de la lista blanca; "Adjuntar imagen" inerte.
5. **Botón "Notas" (añadido durante la implementación).** Icono en la fila de días a la derecha del "+"; bloc oculto por defecto en días sin nota; el botón lo abre con el foco; Esc o salir vacío lo oculta; oculto en Plantillas. Prueba manual: día sin nota sin bloc; botón lo abre con foco; Esc/clic fuera vacío lo oculta; con texto sigue visible; cambiar a un día con nota lo muestra; Plantillas sin botón.
6. **Botón "Eliminar nota" (añadido durante la implementación).** Papelera en la esquina del bloc, visible con hover o foco, borra la nota del día y oculta el bloc. Prueba manual: hover muestra la papelera; clic borra y oculta; `note.json` sin la clave del día; otros días intactos.
7. **Bloque de progreso compacto (añadido durante la implementación).** Anillo de 32 px con `3/7` dentro (`title`/`aria-label` "3 de 7 hechas"), número en acento al completar, sin el texto "N de M hechas"; "Marcar todas", "Borrar todas", divisor y campana agrupados a la derecha. Prueba manual: anillo y barra con el mismo porcentaje; marcar tareas cambia `N/M`; todo hecho = número en acento; día sin tareas = `0/0` sin botones ni divisor; a 308 px (anclada) no se encoge ni se monta; Plantillas sigue sin bloque de progreso.
8. **"+" y "Notas del día" junto al anillo (añadido durante la implementación).** Se mueven de la fila de días al bloque de progreso, a la derecha del anillo; en la fila de días queda solo "+" "Nuevo grupo" en Plantillas. Prueba manual: "+" abre la fila de nueva tarea; "Notas del día" abre el bloc; en un día sin tareas ambos se ven; pestañas de día centradas; en Plantillas "+" "Nuevo grupo" abre el campo de grupo; a 308 px no se monta nada.
9. **Pestaña Plantillas a la izquierda (añadido durante la implementación).** Icono de Plantillas en la columna izquierda de la fila de días, sin etiqueta ni divisor; "+" "Nuevo grupo" a su derecha solo en Plantillas. Prueba manual: pestañas de día centradas a 360 y 308 px; clic en el icono abre Plantillas y se ve en acento; "+" "Nuevo grupo" funciona; volver a un día oculta el "+".
10. **Borrar todas y textos.** `deleteAllText` con la nota; `README.md` y `CLAUDE.md`. Prueba manual: "Borrar todas" en un día con nota muestra el texto nuevo y deja día y nota vacíos.

---

## Criterios de aceptación

- [ ] En Hoy, Ayer, Mañana y un día del historial, el botón "Notas del día" (a la derecha del "+", junto al anillo de progreso) muestra el bloc bajo la última tarea con el foco puesto, con placeholder "Notas…" si está vacío.
- [ ] Un día sin nota no muestra el bloc; un día con nota lo muestra sin pulsar el botón.
- [ ] Esc dentro del bloc, o sacar el foco, con el bloc vacío lo oculta; con texto sigue visible.
- [ ] En Plantillas no se ve el botón "Notas del día".
- [ ] La papelera "Eliminar nota" aparece al pasar el ratón por el bloc o con el foco dentro; al pulsarla la nota del día desaparece de `note.json`, el bloc se oculta y las notas de otros días no cambian.
- [ ] Lo escrito en el bloc de un día no aparece en el bloc de otro día.
- [ ] Tras cerrar y abrir la app, la nota de cada día y su formato siguen iguales.
- [ ] Borrar todo el texto del bloc deja `note.json` sin la clave de ese día en `dayNotes`.
- [ ] Marcar una tarea o que salte el autoguardado mientras se escribe no mueve el cursor ni pierde texto.
- [ ] Al arrastrar una tarea o subtarea, el bloc sigue debajo de todas las tareas.
- [ ] Pegar texto con formato desde otra app inserta solo texto, con sus saltos de línea.
- [ ] En la pestaña Plantillas no hay bloc y los cinco botones de formato están deshabilitados.
- [ ] Con el foco fuera del bloc, los cinco botones de formato están deshabilitados.
- [ ] Con el foco en el bloc, cada botón (Negrita, Cursiva, Subrayado, Tachado, Lista con viñetas) aplica y quita su formato sin sacar el foco del bloc.
- [ ] Ctrl+B, Ctrl+I, Ctrl+U y Ctrl+Shift+X aplican negrita, cursiva, subrayado y tachado en el bloc.
- [ ] Con el cursor sobre texto en negrita, el botón Negrita tiene `aria-pressed="true"` (igual para los otros cuatro).
- [ ] "Adjuntar imagen" no hace nada.
- [ ] El HTML guardado en `dayNotes` solo contiene `b`, `i`, `u`, `s`, `ul`, `li`, `br`, `div`, sin atributos.
- [ ] Un `note.json` editado a mano con `<img onerror=…>` o `<script>` en una nota no ejecuta nada y el bloc muestra solo el texto.
- [ ] `note.json` con `"dayNotes": null` se respalda como corrupto (SPEC 01).
- [ ] Un día pasado con solo nota aparece en el historial y no se poda mientras esté dentro de los 5 días.
- [ ] "Traer tareas de ayer" copia la nota de ayer a Hoy si Hoy no tenía nota, y no la toca si ya tenía.
- [ ] Un día anterior solo con nota no hace aparecer "Traer tareas de ayer".
- [ ] "Borrar todas" en un día con 3 tareas y nota pregunta "¿Borrar las 3 tareas y la nota de Hoy?" y deja tareas y nota vacías.
- [ ] El progreso, "Marcar todas" y el aviso por hora no cambian por tener nota.
- [ ] El bloque de progreso muestra un anillo de 32 px con `hechas/total` dentro (`title` "N de M hechas"), sin el texto "N de M hechas" en la fila, y con "Marcar todas", "Borrar todas" y la campana agrupados a la derecha; con todo hecho el número va en acento.
- [ ] `npm test`, `npm run typecheck` y `npm run lint` (0 errores) pasan.

---

## Decisiones

- **Sí:** una nota por día. Encaja con `days`, el historial y la poda; cada día guarda lo suyo.
- **No:** nota solo en Hoy o una única nota global. Lo primero pierde lo escrito al cambiar de día; lo segundo no encaja con un registro por día.
- **Sí:** `note.dayNotes` aparte de `days`. `days` sigue siendo `Task[]`, `version` sigue en 3 (campo opcional, como `templates`).
- **No:** cambiar `days` a `{ tasks, note }`. Exige `version: 4`, migración y tocar todo el código que lee días.
- **Sí:** HTML saneado con lista blanca y `contenteditable`. Lo más simple de editar y mostrar con formato.
- **No:** Markdown o estructura propia de tramos. Necesitan un editor/render propio: mucho más código.
- **Sí:** saneado en el renderer (al cargar y al guardar) con un `<template>` inerte. El dominio no tiene DOM; nunca se asigna HTML sin sanear.
- **Sí:** `document.execCommand` para aplicar formato. Obsoleto en la norma pero soportado por Chromium (Electron) y cubre los cinco formatos sin dependencias. Su salida se sanea igual.
- **No:** dependencia de editor (Quill, TipTap…). Exceso para cinco botones.
- **Sí:** los botones de formato solo actúan en el bloc, deshabilitados fuera. Las tareas siguen siendo texto plano.
- **No:** "Adjuntar imagen" en esta spec. Necesita guardar archivos en `userData`; otra spec si llega.
- **Sí:** pegar como texto plano. Evita HTML basura de Word o de la web.
- **Sí:** el bloc crece con el texto y hace scroll con la lista. Sin altura fija ni scroll propio.
- **Sí:** "Traer tareas de ayer" copia la nota si Hoy no tiene. El origen sigue siendo el día con tareas; una nota sola no activa el botón.
- **Sí:** "Borrar todas" borra también la nota y la menciona en la confirmación.
- **Sí:** día pasado con solo nota no se poda por vacío y aparece en el historial. Si no, la nota quedaría guardada pero inalcanzable.
- **No:** bloc en Plantillas.
- **Sí (añadido durante la implementación):** botón "Notas del día" junto al "+" y bloc oculto en días sin nota, como la fila de nueva tarea. Un día con nota lo muestra siempre para que lo escrito no quede escondido. Esc o salir vacío lo oculta; con texto sigue visible.
- **Sí (añadido durante la implementación):** el saneado convierte negrita, cursiva, subrayado y tachado escritos como estilo en línea (Chromium los genera así al mezclar subrayado y tachado, p. ej. `<b style="text-decoration-line: line-through">`) en su etiqueta de la lista blanca; si no, el formato se perdía al guardar.
- **Sí (añadido durante la implementación):** crear o quitar la lista con viñetas conserva el cursor y el formato activo en él (Chromium lo llevaba al inicio de la línea o hacía heredar el formato del texto vecino).
- **Sí (añadido durante la implementación):** Plantillas como icono a la izquierda de la fila de días, simétrico con el historial: la fila se ve proporcionada y las pestañas de día centradas.
- **No (añadido durante la implementación):** Plantillas con etiqueta a la izquierda. Con ~110 px frente a los 30 px del historial descentra Ayer/Hoy/Mañana.
- **Sí (añadido durante la implementación):** "+" y "Notas del día" junto al anillo de progreso: acciones del día al lado de su progreso y pestañas de día centradas otra vez. En Plantillas, sin bloque de progreso, el "+" "Nuevo grupo" sigue en la fila de días.
- **Sí (añadido durante la implementación):** bloque de progreso compacto con `3/7` dentro de un anillo de 32 px y las acciones agrupadas a la derecha. "N de M hechas" en línea apretaba la fila; se conserva como `title`/`aria-label`.
- **No (añadido durante la implementación):** porcentaje dentro del anillo o quitar el anillo. `3/7` dice más que `43%`, y la barra ya muestra la proporción.
- **Sí (añadido durante la implementación):** el bloc va en un panel (fondo, borde y radio) en lugar de una línea separadora: se distingue mejor de las tareas como caja de texto.
- **Sí (añadido durante la implementación):** papelera "Eliminar nota" en el bloc, sin confirmación, como la de las tareas.
- **No (añadido durante la implementación):** que el botón alterne mostrar/ocultar. Ocultar una nota con texto la dejaría escondida; se cierra igual que la fila de nueva tarea.
- **No:** límite de tamaño. Uso personal; la validación solo exige string no vacío.

---

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| Un re-render de la lista reemplaza el bloc y pierde el cursor | El bloc vive en un hueco fuera de la reconciliación de filas; `setContent` no hace nada con el foco dentro. Prueba manual en el paso 3. |
| HTML malicioso en `note.json` (editado a mano) | Saneado con lista blanca sin atributos antes de asignarlo al DOM; criterio de aceptación con `<img onerror>` y `<script>`. |
| `execCommand` genera etiquetas distintas (`strike`, `span style`) | El saneado normaliza a la lista blanca y quita atributos. |
| El arrastre de tareas usa el bloc como hueco de destino | El bloc queda fuera del contenedor de filas que recorre el arrastre. Prueba manual en el paso 3. |
| `note.json` con `dayNotes` abierto por una versión anterior | Igual que SPEC 12: el validador anterior podría respaldar el archivo como corrupto. Aceptado: no se vuelve a versiones anteriores; el respaldo conserva los datos. |

---

## Lo que **no** entra en esta spec

- Adjuntar imágenes.
- Formato en tareas o subtareas.
- Notas en Plantillas.
- Listas numeradas, encabezados, colores, enlaces.
- Pegar con formato.
- Altura fija, redimensionar o plegar el bloc.

Cada una, si llega, va en su propia spec.
