# SPEC 15 — Fijar ancla la nota en la pantalla donde está

> **Estado:** Implementado
> **Depende de:** SPEC 04, SPEC 05
> **Fecha:** 2026-12-13
> **Objetivo:** Al pulsar Fijar, la nota se ancla al borde derecho del área de trabajo de la pantalla de más a la izquierda del escritorio (en la configuración del usuario, el monitor 3), esté donde esté la ventana. _(Cambiado durante la implementación: la primera versión anclaba en la pantalla donde está la nota; ver Decisiones.)_

---

## Por qué existe esta spec

SPEC 04 eligió el monitor de anclaje con `pickDockDisplay`: "entre los no principales, el de mayor `bounds.x`". Con dos monitores (principal a la derecha, otro a la izquierda) el único no principal era el izquierdo, y funcionaba.

El usuario conectó una tercera pantalla, un TV de ~1024×768, encima de la principal y alineado a la derecha. Su configuración:

| Pantalla             | `bounds`                    |
| -------------------- | --------------------------- |
| 1 (principal)        | `{ x: 0, y: 0, 1920×1080 }` |
| 3 (monitor izq.)     | `{ x: -1920, y: 0, 1920×1080 }` |
| 2 (TV, arriba-dcha.) | `{ x: 896, y: -768, 1024×768 }` |

El TV tiene `bounds.x = 896`, mayor que `-1920`, así que la regla lo elige. El TV suele estar apagado, pero Windows lo sigue contando en el escritorio: al fijar, la nota se va a una pantalla que no se ve.

Lo que ya funciona y no es la causa (comprobado en el código):

- `dockedBounds` suma el origen `workArea.x`/`workArea.y` (también negativos) y usa el alto del área de trabajo.
- `screen` de Electron trabaja en DIP. No hace falta convertir por escalado.
- Al abrir, `freeRect()` ya valida la posición guardada con `isHeaderVisible` y centra la nota en la principal si quedó fuera.
- `display-added`, `display-removed` y `display-metrics-changed` ya llaman a `onDisplaysChanged`, que recalcula el anclaje si está fijada.

Esta spec reemplaza la regla de SPEC 04 "monitor no principal más a la derecha".

---

## Alcance

**Entra:**

- **Nueva regla del monitor de anclaje** _(cambiada durante la implementación)_:
  - El monitor de anclaje es la pantalla de más a la izquierda: la de menor `bounds.x`. Empate: la primera de la lista.
  - No depende de dónde esté la nota libre ni de cuál sea la principal. Con la configuración del usuario es el monitor 3 (`x: -1920`).
  - Si el monitor 3 se desconecta, la de más a la izquierda pasa a ser la principal (`x: 0` < TV `x: 896`), así que la nota nunca se ancla en el TV con esta configuración. Si vuelve, el siguiente recálculo la ancla otra vez en el monitor 3.
  - Con una sola pantalla, esa.
  - Al fijar, al abrir la app ya fijada (inicio de Windows), al restaurar desde la barra de tareas y cuando cambian las pantallas: misma regla.
- **Posición y tamaño anclados:** sin cambios respecto a SPEC 04/05. `dockedBounds(workArea, collapsed)`: borde derecho del área de trabajo, `y = workArea.y`, todo el alto del área de trabajo, `DOCKED_MARGIN` (solo 60 px de sombra a la izquierda, margen 0 arriba, a la derecha y abajo).
- **Tests** en `tests/main/window-metrics.test.ts` con la configuración real de tres pantallas (coordenadas negativas en X y en Y, tamaños distintos):
  - Nueva `pickDockDisplay`.
  - `isHeaderVisible` con esa configuración (validación de la posición guardada al abrir).
  - `dockedBounds` sobre un área de trabajo con origen negativo.
- **Documentación:** `CLAUDE.md` y `README.md` describen la nueva regla en lugar de "el monitor no principal más a la derecha".

**Fuera de alcance (para futuras specs):**

- Subir la versión, el instalador y el GitHub Release (p. ej. 1.0.1): va en otra spec.
- Guardar el id de la pantalla de anclaje en `note.json`.
- Elegir la pantalla de anclaje a mano o anclar a otros bordes.
- Detectar un TV apagado que Windows sigue contando como pantalla.
- Añadir margen visible entre la nota anclada y el borde.
- Cambiar la validación de la posición guardada al abrir o los listeners de pantallas (ya existen; solo se prueban).

---

## Modelo de datos

Esta spec no introduce datos nuevos. `note.json` no cambia (`version: 3`, mismas prefs de ventana).

Cambia la firma de una función pura de `src/main/window-metrics.ts`:

```ts
// Antes (SPEC 04)
pickDockDisplay(displays: D[], primaryId: number): D
// Después (cambiado durante la implementación)
pickDockDisplay(displays: D[]): D
```

- Devuelve la pantalla de menor `bounds.x` (la de más a la izquierda).
- Empate: la primera de la lista con esa `x`.

---

## Plan de implementación

1. **Regla nueva** _(cambiada durante la implementación)_. Cambiar `pickDockDisplay` en `src/main/window-metrics.ts` a la firma de arriba y actualizar su JSDoc. En `src/main/window-controls.ts`, `dockDisplay()` pasa solo `screen.getAllDisplays()`. Actualizar el JSDoc de la clase `WindowControls`. Reescribir los tests de `pickDockDisplay` en `tests/main/window-metrics.test.ts` con la configuración de tres pantallas:
   - las tres pantallas, en cualquier orden de la lista → monitor izquierdo;
   - sin el monitor izquierdo → principal (no el TV);
   - sin el TV → monitor izquierdo;
   - empate en `bounds.x` → primera de la lista;
   - un solo monitor → ese monitor.
   `npm test` y `npm run typecheck` pasan.
2. **Tests de lo que ya existe.** En `tests/main/window-metrics.test.ts`, añadir casos con la configuración de tres pantallas:
   - `isHeaderVisible` acepta una posición en el monitor izquierdo (x negativo) y en el TV (y negativo);
   - rechaza una posición en el TV cuando el TV no está en la lista;
   - `dockedBounds` sobre el área de trabajo del monitor izquierdo (`x: -1920`, ancho 1920, borde derecho en 0) da `x = -368` (0 − 308 − 60), `y = workArea.y` y alto = alto del área de trabajo.
   Sin cambios de código de producción.
3. **Documentación.** `CLAUDE.md`: la regla de `pickDockDisplay` y la línea "Pinned = docked" describen el anclaje en la pantalla de más a la izquierda. `README.md`: filas "Pantalla" y "Fijar" con la misma regla. Marcar en SPEC 04 que su regla del monitor de anclaje la reemplaza SPEC 15.

---

## Criterios de aceptación

- [x] Con las tres pantallas conectadas (TV incluido), Fijar ancla la nota al borde derecho del área de trabajo del monitor izquierdo (3), a todo el alto, sin tapar la barra de tareas, esté la nota libre en la principal, en el TV o en el monitor izquierdo.
- [x] Con una sola pantalla, Fijar la ancla al borde derecho de esa pantalla.
- [x] Fijada, cerrar y abrir la app (o reiniciar Windows con la app instalada) la abre anclada en el monitor izquierdo.
- [x] Fijada, desconectar el monitor izquierdo desde Windows ancla la nota en la principal (no en el TV). Volver a conectarlo la ancla otra vez en el monitor izquierdo.
- [x] Fijada, conectar o desconectar el TV no mueve la nota anclada en el monitor izquierdo.
- [x] Desfijar devuelve la nota a su posición y alto libres anteriores.
- [x] Con una posición libre guardada en una pantalla que ya no está, la app abre centrada en la principal.
- [x] Anclada, la nota sigue con esquinas cuadradas, 308 px, sin margen arriba ni a la derecha, sin moverse ni cambiar de alto.
- [x] `npm test`, `npm run typecheck` y `npm run lint` (0 errores) pasan.

---

## Decisiones

- **Sí:** pantalla de más a la izquierda (menor `bounds.x`), por pedido del usuario: quiere anclar siempre en el monitor 3, esté donde esté la nota. Sin el monitor 3 cae en la principal y nunca en el TV de arriba. _(Añadido durante la implementación: reemplaza la primera versión de esta spec, "la pantalla de mayor solape con la posición libre", que anclaba en la 1 o en la 2 si la nota estaba allí.)_ **No:** la regla de SPEC 04 (no principal más a la derecha): elige el TV. **No:** el no principal más grande: sin el monitor 3 elegiría el TV. **No:** elegir la pantalla a mano y guardarla: más trabajo (UI y datos), queda fuera de alcance.
- **No:** guardar el id de la pantalla en `note.json`: los ids de Electron pueden cambiar entre reinicios y habría que validarlo.
- **Sí:** función pura propia en `window-metrics.ts`, testeable sin Electron.
- **Sí:** margen 0 arriba y a la derecha, como hoy (`DOCKED_MARGIN`). **No:** margen visible: cambiaría el diseño de SPEC 04.
- **Sí:** sin conversión de escala: `screen` y `setBounds` trabajan en DIP.
- **Sí:** la validación al abrir y los listeners de pantallas no se tocan, solo se prueban: ya cumplen lo pedido.
- **No:** release 1.0.1 en esta spec: va en otra.

---

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| La posición libre guardada está en el TV y el TV está apagado pero Windows lo sigue contando | La nota se ancla en el TV. Fuera de alcance: Electron no distingue un TV apagado. Arrastrar la nota a otra pantalla antes de fijar lo resuelve. |
| La disposición de las pantallas cambia (p. ej. otro monitor más a la izquierda) | Se ancla en la nueva pantalla de más a la izquierda. Se vuelve a decidir en otra spec si hace falta elegirla a mano. |
| Escalado distinto entre pantallas al cruzar de una a otra | `applyBounds` ya reaplica los bounds si Windows los cambia tras el primer `setBounds`. |

---

## Lo que **no** entra en esta spec

- Release 1.0.1 (versión, instalador, GitHub Release).
- Guardar o elegir a mano la pantalla de anclaje.
- Detectar pantallas apagadas.
- Margen visible en la nota anclada.
- Cambios de diseño o de otros comportamientos de la app.

Cada una, si llega, va en su propia spec.
