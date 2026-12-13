# SPEC 16 — Contraer la nota del día a una línea

> **Estado:** Implementado
> **Depende de:** SPEC 07, SPEC 12, SPEC 13
> **Fecha:** 2026-12-13
> **Objetivo:** La nota del día (SPEC 13) se puede contraer a una sola línea con su primer renglón y volver a expandir, y cada día recuerda si su nota está contraída.

---

## Por qué existe esta spec

El bloc de notas del día crece con el texto, sin altura máxima (SPEC 13). Con una nota larga, la lista del día se llena y hay que hacer scroll para ver el resto. El usuario quiere poder plegar la nota cuando ya la escribió y desplegarla cuando la necesite.

---

## Alcance

**Entra:**

- **Botón contraer/expandir:**
  - Un chevron en el bloc (`.toggle-note`), a la izquierda de la papelera "Eliminar nota".
  - Se ve siempre que la nota tiene texto (aunque sea una sola línea), sin depender del ratón. La papelera sigue apareciendo solo al pasar el ratón o con el foco dentro, como en SPEC 13.
  - No se ve con el bloc vacío (recién abierto con "Notas del día" y sin texto).
  - Icono: chevron hacia arriba con la nota expandida, hacia abajo con la nota contraída. `title`/`aria-label` "Contraer nota" / "Expandir nota", con `aria-expanded`.
  - Pulsarlo alterna el estado y lo guarda (autoguardado de `NoteStore`).
- **Nota contraída:**
  - El bloc se queda en una sola línea: el editor (`.day-notes`) se oculta y en su lugar se ve una línea de resumen (`.day-notes-summary`).
  - El resumen es el texto plano del primer renglón con texto de la nota (sin formato ni viñeta), en una línea, cortado con "…" si no cabe (`text-overflow: ellipsis`).
  - Mismo panel que SPEC 13 (fondo, borde, radio); misma altura que una línea del editor.
  - Clic en el resumen expande la nota, le pone el foco y deja el cursor al final, y lo guarda.
  - Contraer con el foco dentro del editor quita el foco (el editor se oculta). Los botones de formato del pie quedan deshabilitados como con el foco fuera del bloc.
- **Botón "Notas del día" (SPEC 13):** con la nota contraída, la expande (y lo guarda), le pone el foco y deja el cursor al final.
- **Por día y persistente:**
  - Cada día recuerda si su nota está contraída. Al cambiar de día y al reabrir la app, la nota de cada día se ve contraída o expandida según lo guardado.
  - Una nota nueva empieza expandida.
- **Cuando la nota desaparece, también su estado:** borrar la nota (papelera o dejarla vacía), "Borrar todas" (SPEC 12/13) y la poda de días (SPEC 07/13) quitan el día de la lista de contraídas.
- **Traer tareas de ayer (SPEC 07/13):** la nota copiada a Hoy llega expandida, aunque la de ayer estuviera contraída. La nota de ayer conserva su estado.
- **Doblez de hoja (añadido durante la implementación):**
  - Con la nota expandida, la esquina inferior derecha del bloc se ve como una hoja de papel con un pequeño doblez: la esquina queda cortada en diagonal y la solapa doblada, un triángulo algo más claro que el panel, tapa el corte.
  - Contraída (una línea) no hay doblez: el panel conserva sus esquinas redondeadas.
  - Solo CSS (`app.css`), sin cambios en datos ni en comportamiento. No tapa el texto ni los botones.
- **Scroll propio de la nota expandida (añadido durante la implementación):**
  - El editor crece con el texto hasta 8 renglones; a partir de ahí su altura queda fija y aparece una barra de desplazamiento vertical dentro del bloc, con el mismo estilo que la de la lista (6 px, pulgar `--bg-on`).
  - La barra termina antes del doblez de hoja (no queda debajo de la solapa).
  - Al escribir, el renglón del cursor queda a la vista. "Notas del día" y el clic en la línea contraída dejan el cursor al final con el final del texto a la vista.
  - Contraída no cambia (una línea).
- **Tests** de dominio (operaciones, validación, poda, borrar todas, traer de ayer) y de `NoteStore`.
- **Documentación:** `README.md` (bloc de notas) y `CLAUDE.md` (modelo de datos, operaciones, UI de las notas del día).

**Fuera de alcance (para futuras specs):**

- Contraer o expandir todas las notas a la vez.
- Contraer las tareas del día o la lista entera.
- Notas en Plantillas (siguen sin bloc, SPEC 13).
- Atajo de teclado para contraer/expandir.
- Animación al contraer o expandir.

---

## Modelo de datos

`note.json` sigue en `version: 3`. Se añade un campo opcional a `Note` (`src/core/domain/note.ts`):

```ts
export interface Note {
  days: Record<DayKey, Task[]>
  lastCarryOver?: DayKey
  templates?: TemplateGroup[]
  dayNotes?: Record<DayKey, string>
  /** SPEC 16: días cuya nota está contraída. Ausente = ninguna. */
  collapsedDayNotes?: DayKey[]
}
```

- Ausente o sin días = todas las notas expandidas. Nunca se guarda `[]`: si queda vacía, se borra la clave.
- Solo contiene días que tienen nota (`dayNotes[day]`), sin duplicados, en cualquier orden.
- Validación (`validate-stored-data.ts`, estricta como el resto): si está presente debe ser un array de strings `YYYY-MM-DD`, sin duplicados, y cada día debe tener nota en `dayNotes`. `null`, otro tipo o un elemento inválido invalidan el archivo.

Operaciones nuevas en `src/core/domain/note-operations.ts` (puras; mismo objeto si no cambia nada):

```ts
isDayNoteCollapsed(note: Note, day: DayKey): boolean
setDayNoteCollapsed(note: Note, day: DayKey, collapsed: boolean): Note
```

- `setDayNoteCollapsed` no hace nada (mismo objeto) si el día no tiene nota o el estado ya es ese.
- Cambian para mantener la lista coherente: `setDayNote(note, day, '')`, `deleteAllTasks`, `rollOver` (poda) quitan el día de `collapsedDayNotes`. `carryOver` no añade Hoy a la lista.

`NoteStore` (`src/core/application/note-store.ts`): `setDayNoteCollapsed(day, collapsed): boolean`.

---

## Plan de implementación

1. **Dominio y persistencia.**
   - Añadir `collapsedDayNotes` a `Note`.
   - Añadir `isDayNoteCollapsed` y `setDayNoteCollapsed`.
   - Ajustar `setDayNote`, `deleteAllTasks`, `rollOver` y `carryOver` según el modelo de datos.
   - Validar `collapsedDayNotes` en `validate-stored-data.ts`.
   - Añadir `NoteStore.setDayNoteCollapsed`.
   - Tests en `tests/` para todo lo anterior.
   - Sin cambios de UI. `npm test` y `npm run typecheck` pasan.
2. **UI del bloc.**
   - En `src/renderer/ui/day-notes.ts`: el chevron `.toggle-note`, la línea `.day-notes-summary` y el estado contraído recibido del store.
   - Clic en el resumen y el botón "Notas del día" expanden y ponen el foco; contraer quita el foco.
   - Conectarlo en `src/renderer/main.ts` (`store.setDayNoteCollapsed`).
   - Estilos en `src/renderer/styles/app.css`.
   - `npm test`, `npm run typecheck` y `npm run lint` (0 errores) pasan.
3. **Doblez de hoja (añadido durante la implementación).**
   - En `src/renderer/styles/app.css`: esquina inferior derecha del `.day-notes-box` expandido cortada en diagonal, con la solapa doblada más clara encima; nada con `.is-collapsed`.
   - `npm run lint` (0 errores) y `npm run build` pasan.
4. **Scroll propio de la nota expandida (añadido durante la implementación).**
   - En `src/renderer/styles/app.css`: altura máxima de 8 renglones en `.day-notes`, `overflow-y: auto` y la barra con el estilo de la lista, recortada antes del doblez.
   - En `src/renderer/ui/day-notes.ts`: al poner el cursor al final, desplazar el editor hasta el final del texto.
   - `npm test`, `npm run typecheck`, `npm run lint` (0 errores) y `npm run build` pasan.
5. **Documentación.** `README.md` y `CLAUDE.md` describen contraer/expandir la nota del día, `collapsedDayNotes`, el doblez de hoja y el scroll de la nota.

---

## Criterios de aceptación

- [x] Con texto en la nota, el chevron "Contraer nota" se ve sin pasar el ratón; con el bloc vacío no se ve.
- [x] Pulsar el chevron deja el bloc en una línea con el primer renglón de la nota en texto plano, cortado con "…" si no cabe.
- [x] Una nota que empieza con una lista con viñetas muestra contraída el texto del primer elemento, sin viñeta.
- [x] Contraída, el chevron apunta hacia abajo y dice "Expandir nota"; pulsarlo muestra la nota completa con su formato.
- [x] Clic en la línea contraída expande la nota con el foco y el cursor al final.
- [x] Con la nota contraída, "Notas del día" la expande y le pone el foco.
- [x] Contraer con el foco en la nota quita el foco y los botones de formato del pie quedan deshabilitados.
- [x] Contraer la nota de Hoy, ir a Ayer (con nota expandida) y volver: Ayer sigue expandida y Hoy sigue contraída.
- [x] Cerrar y abrir la app conserva qué notas están contraídas (`note.collapsedDayNotes` en `note.json`).
- [x] Borrar la nota contraída con la papelera, o con "Borrar todas", quita el día de `collapsedDayNotes`; una nota nueva ese día empieza expandida.
- [x] "Traer tareas de ayer" con la nota de ayer contraída copia la nota a Hoy expandida, y la de ayer sigue contraída.
- [x] Un `note.json` sin `collapsedDayNotes` (SPEC 13) se abre con todas las notas expandidas; uno con `collapsedDayNotes: null`, un día mal escrito, duplicado o sin nota se trata como archivo inválido.
- [x] Con la nota expandida, la esquina inferior derecha del bloc muestra el doblez de hoja; contraída no se ve.
- [x] Una nota expandida de más de 8 renglones muestra 8 y una barra de desplazamiento dentro del bloc que no queda bajo el doblez; con 8 o menos no hay barra.
- [x] Con la nota larga, "Notas del día" o el clic en la línea contraída dejan el cursor al final y el final del texto a la vista.
- [x] `npm test`, `npm run typecheck` y `npm run lint` (0 errores) pasan.

---

## Decisiones

- **Sí:** la línea contraída muestra el primer renglón en texto plano con "…". **No:** un texto fijo "Notas del día" (no dice qué hay dentro). **No:** el renglón con formato (las viñetas y el formato cortados se ven raros).
- **Sí:** chevron junto a la papelera más clic en la línea contraída para expandir, como las subtareas (SPEC 09). **No:** solo el chevron. **No:** sin botón.
- **Sí:** el chevron se ve siempre que la nota tiene texto, aunque sea de una línea. **No:** solo con más de una línea (habría que medir el texto en cada cambio).
- **Sí:** chevron siempre visible. **No:** solo al pasar el ratón como la papelera: contraída tiene que verse cómo expandirla.
- **Sí:** estado por día, guardado en `note.json`. **No:** solo en memoria (se perdería al cerrar). **No:** un estado global para todas las notas.
- **Sí:** `collapsedDayNotes?: DayKey[]` aparte, `version` sigue en 3. **No:** `Record<DayKey, true>` (más verboso, mismo efecto). **No:** cambiar `dayNotes[day]` a objeto (rompe el formato de SPEC 13 y pide migración).
- **Sí:** "Notas del día" expande la nota contraída y le pone el foco. **No:** solo el foco (no se puede escribir en una línea cortada).
- **Sí:** "Traer tareas de ayer" copia la nota a Hoy expandida, igual que las tareas llegan sin marcar.
- **Sí (añadido durante la implementación):** doblez de hoja abajo a la derecha, como la imagen de referencia del usuario. **No:** abajo a la izquierda.
- **Sí (añadido durante la implementación):** scroll propio de la nota expandida a partir de 8 renglones (antes estaba fuera de alcance; lo pidió el usuario a mitad de la spec). **No:** 6 o 12 renglones.
- **Sí (añadido durante la implementación):** doblez solo con la nota expandida. **No:** también contraída (en una línea se vería apretado).

---

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| La lista de contraídas queda con un día sin nota y el archivo pasa a ser inválido al leerlo | Todas las operaciones que borran una nota quitan el día de la lista; los tests de dominio lo cubren. |
| Contraer mientras se escribe pierde el último cambio | El `input` ya se guardó antes del clic; contraer solo oculta el editor y no toca el contenido. |
| La nota empieza con renglones vacíos y el resumen sale en blanco | El resumen usa el primer renglón con texto. |
