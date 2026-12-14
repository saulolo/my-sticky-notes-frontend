<div align="center">

<img src="resources/icon.png" alt="Icono de My Sticky Notes" width="112">

# My Sticky Notes

### Tus tareas del día, siempre a la vista en el escritorio

Una nota adhesiva para Windows con una lista de tareas por día: **Mañana, Hoy y Ayer**.<br>
Cada día empieza limpio, con un clic traes las tareas de ayer, la vistes con 12 temas y todo se guarda solo, en tu PC.

<sub>**My Sticky Notes · Organiza tu día sin salir del escritorio.**</sub>

![Windows 10/11](https://img.shields.io/badge/Windows-10%20%2F%2011%20x64-0078d4?style=for-the-badge&logo=windows&logoColor=white)
![Versión](https://img.shields.io/badge/versión-2.0.0-F5C451?style=for-the-badge)
![100% local](https://img.shields.io/badge/datos-100%25%20en%20tu%20PC-34c38f?style=for-the-badge)
![Electron + TypeScript](https://img.shields.io/badge/Electron%20·%20TypeScript-vanilla-252526?style=for-the-badge&logo=electron&logoColor=white)
![Licencia MIT](https://img.shields.io/badge/licencia-MIT-a1a1aa?style=for-the-badge)

<br>

[![Descargar para Windows](https://img.shields.io/badge/Descargar%20para%20Windows-My%20Sticky%20Notes%20Setup%202.0.0.exe-F5C451?style=for-the-badge&labelColor=252526)](https://github.com/saulolo/my-sticky-notes-frontend/releases/latest)

<br>

<img src="docs/img/nota.png" alt="La nota libre con las tareas de hoy, subtareas, contador de subtareas y anillo de progreso" width="360">&nbsp;&nbsp;<img src="docs/img/configuracion.png" alt="Panel de Configuración con los ajustes de General, la cuadrícula de temas, el tamaño de texto y la opacidad" width="360">

<sub>Capturas con datos de ejemplo.</sub>

</div>

---

## 📚 Contenido

- [✨ Qué hace en 30 segundos](#-qué-hace-en-30-segundos)
- [📋 Requisitos](#-requisitos)
- [🆕 Novedades](#-novedades)
- [🚀 Instalación](#-instalación)
- [🧭 Recorrido por la nota](#-recorrido-por-la-nota)
- [⚙️ Configuración](#️-configuración)
- [📅 Cómo cambian los días](#-cómo-cambian-los-días)
- [⌨️ Gestos y atajos](#️-gestos-y-atajos)
- [💾 Tus datos](#-tus-datos)
- [🗑️ Desinstalar](#️-desinstalar)
- [❓ Preguntas frecuentes](#-preguntas-frecuentes)
- [🛠️ Para desarrolladores](#️-para-desarrolladores)
- [✒️ Autor](#️-autor)
- [🎁 Propósito y agradecimientos](#-propósito-y-agradecimientos)
- [📜 Créditos y contacto](#-créditos-y-contacto)
- [⚖️ Aviso legal](#️-aviso-legal)
- [🗂️ Metadatos del documento](#️-metadatos-del-documento)

---

## ✨ Qué hace en 30 segundos

| | |
|---|---|
| **Una lista por día** | Pestañas **Mañana**, **Hoy** y **Ayer** (en el orden del tiempo), más un historial con los 5 días anteriores. Todos se pueden editar. |
| **Hoy empieza limpio** | Nada se mueve solo: cada día conserva sus tareas, hechas o no. Si Hoy está vacío, el botón **Traer tareas de ayer** copia (sin marcar) la lista del último día con tareas. Se usa una vez al día. |
| **Orden manual** | Cada tarea lleva su hora como etiqueta (`14` o `2 p. m.`, tú eliges) y tú decides el orden arrastrándolas. Una capa de subtareas, contraíble, que también reordenas o pasas a otra tarea. |
| **Progreso de un vistazo** | Un anillo con `hechas/total` dentro (por ejemplo `3/7`) y una barra, contando tareas y subtareas. Un botón **marca o desmarca todas** las del día; con todo hecho aparece otro que las **borra todas** (con confirmación). Al completar el día, el anillo **lo celebra**. |
| **Notas del día** | Debajo de las tareas, cada día tiene su propio bloc de texto libre con **negrita**, *cursiva*, subrayado, tachado y viñetas desde los botones del pie. Se contrae a una línea y cada día recuerda cómo la dejaste. |
| **Plantillas** | Una pestaña con grupos de tareas con nombre (por ejemplo, uno por empresa), apilados y plegables. Con **Copiar a Hoy** añades todas las tareas de un grupo al final de Hoy, sin marcar. Las plantillas nunca cambian solas. |
| **Aviso por hora** | A cada hora en punto, si hoy tienes una tarea pendiente con esa hora, suena tu mp3 (con el volumen que elijas) y aparece una notificación de Windows. Se enciende en Configuración; empieza apagado. |
| **Fijar = anclar** | La nota se pega al borde derecho o izquierdo de la pantalla (tú eliges), a todo el alto. |
| **Configuración y temas** | Un panel con **12 temas** (Oscuro, Claro, Nord, Arcade…), tamaño de texto, formato de hora 12 h / 24 h, opacidad, volumen, confirmación antes de borrar, inicio con Windows, bandeja del sistema y exportar tus notas. |
| **Siempre encima** | Si quieres, la nota queda delante de las demás ventanas, libre o anclada. |
| **A tu medida** | Alto y ancho ajustables arrastrando los bordes (la nota libre); colapsar a solo la cabecera, minimizar a la barra de tareas o vivir en la **bandeja del sistema**, junto al reloj. |
| **Se guarda sola** | Sin botón de guardar, sin cuenta y sin nube: un archivo en tu PC. |

---

## 📋 Requisitos

| Requisito | Detalle |
|---|---|
| **Sistema** | Windows 10 u 11 de 64 bits (x64). En Windows 11 ARM funciona por emulación x64 (sin probar). El instalador no arranca en Windows anterior a 10. |
| **Descarga** | ~120 MB (el instalador) |
| **Disco** | ~400 MB (la app instalada) |
| **Memoria** | ~110 MB con la app abierta |
| **Permisos** | Ninguno para "Solo para mí"; administrador para "Para todos los usuarios" |
| **Internet** | No hace falta (solo para descargar el instalador) |
| **Pantalla** | Alto útil mínimo de 300 px para la nota. Con varios monitores, la nota fijada se ancla a la pantalla de más a la izquierda |

---

## 🆕 Novedades

### 2.0.0

El engranaje de la cabecera abre ahora un **panel de Configuración** completo (ver [⚙️ Configuración](#️-configuración)):

- **[12 temas](#apariencia):** Sistema, Oscuro, Claro, Gold, Ember, IntelliJ Dark, IntelliJ Gold, Nebula, Nord, Graphite, Solarized Light y Arcade (con fuente pixel).
- **[Apariencia](#apariencia):** tamaño de texto (pequeño, normal o grande) y opacidad de toda la nota.
- **[General](#general):** preguntar antes de borrar, formato de hora **12 h / 24 h**, volumen del aviso con una perilla, **sonido al marcar** una tarea y **celebración** al completar el día.
- **[Ventana](#ventana):** iniciar con Windows (ya no depende de Fijar), **bandeja del sistema** y **lado de anclaje** (izquierda o derecha).
- **[Datos](#datos):** exportar tus notas a un archivo y abrir la carpeta de datos.
- **Pestañas en orden del tiempo:** **Mañana · Hoy · Ayer**.
- **Borrar todas** solo aparece cuando todas las tareas del día están hechas.
- **[Anclaje en la pantalla de más a la izquierda](#6-fijar-colapsar-y-minimizar):** al fijarla, la nota se ancla siempre en esa pantalla, esté donde esté.
- **[Nota del día contraíble](#4-notas-del-día):** se contrae a una línea con su primer renglón y cada día recuerda cómo la dejaste.

<table>
<tr>
<td align="center" width="33%"><img src="docs/img/tema-claro.png" alt="La nota con el tema Claro" width="220"><br><sub><b>Claro</b></sub></td>
<td align="center" width="33%"><img src="docs/img/tema-nord.png" alt="La nota con el tema Nord y las horas en formato de 12 horas" width="220"><br><sub><b>Nord</b>, con formato 12 h</sub></td>
<td align="center" width="33%"><img src="docs/img/tema-arcade.png" alt="La nota con el tema Arcade y su fuente pixel en la fecha y las pestañas" width="220"><br><sub><b>Arcade</b>, con fuente pixel</sub></td>
</tr>
</table>

Al actualizar desde la 1.0.0 tus notas y ajustes se conservan, y el inicio con Windows sigue como estaba (activo si la nota estaba fijada).

### 1.0.0

Primera versión estable. Respecto a la 0.1.0:

- **[Traer tareas de ayer](#-cómo-cambian-los-días):** cada día empieza limpio y un botón copia, sin marcar, la lista del último día con tareas.
- **[Orden manual](#2-tareas-y-subtareas):** arrastra las tareas para ponerlas donde quieras; la hora ya no decide el orden.
- **[Subtareas](#2-tareas-y-subtareas):** contador `hechas/total`, clic en la tarea para plegarlas y botón **Marcar todas** del día; ancho de la nota ajustable.
- **[Arrastrar subtareas](#2-tareas-y-subtareas):** reordénalas o pásalas a otra tarea del mismo día.
- **[Aviso por hora](#aviso-por-hora):** suena y muestra una notificación de Windows cuando llega la hora de una tarea pendiente.
- **[Plantillas](#5-plantillas):** grupos de tareas con nombre que copias a Hoy con un clic, y botón **Borrar todas** del día.
- **[Notas del día](#4-notas-del-día):** un bloc de notas por día con negrita, cursiva, subrayado, tachado y viñetas.

<table>
<tr>
<td align="center" width="33%"><img src="docs/img/plantillas.png" alt="Pestaña Plantillas con tres grupos de tareas, uno plegado" width="220"><br><sub><b>Plantillas</b></sub></td>
<td align="center" width="33%"><img src="docs/img/notas-del-dia.png" alt="Bloc de notas de Mañana con negrita, cursiva, subrayado, viñetas y tachado" width="220"><br><sub><b>Notas del día</b></sub></td>
<td align="center" width="33%"><img src="docs/img/traer-ayer.png" alt="Hoy vacío con el botón Traer tareas de ayer" width="220"><br><sub><b>Traer tareas de ayer</b></sub></td>
</tr>
</table>

Al actualizar desde la 0.1.0 tus tareas se conservan; cada día se ordena por hora una sola vez y desde ahí mandas tú.

---

## 🚀 Instalación

<p align="center"><img src="docs/img/instalador.png" alt="Bienvenida del asistente de instalación de la versión 2.0.0" width="500"></p>

**1. Descarga** → `My Sticky Notes Setup <versión>.exe` desde [Releases](https://github.com/saulolo/my-sticky-notes-frontend/releases).

**2. Ábrelo** → el instalador no está firmado, así que Windows puede mostrar **"Windows protegió su PC"** (SmartScreen).

> [!IMPORTANT]
> En el aviso de SmartScreen pulsa **Más información** → **Ejecutar de todas formas**. Pasa con cualquier programa sin firma digital; la firma de código queda para una versión futura.

**3. Sigue el asistente** → Bienvenida, Licencia (MIT), tipo de instalación, carpeta y listo:

| Opción | Dónde instala | ¿Pide admin? |
|---|---|:---:|
| **Solo para mí** *(por defecto)* | `%LOCALAPPDATA%\Programs\My Sticky Notes` | No |
| **Para todos los usuarios** | `Program Files\My Sticky Notes` | Sí |

Crea accesos directos en el **escritorio** y en el **menú Inicio**, y al terminar puede abrir la app.

**4. Para actualizar** → instala la versión nueva encima. Tus notas se conservan.

> [!TIP]
> Si abres la app cuando ya está abierta, no se crea otra ventana: se trae al frente la que ya tienes (y se restaura si estaba minimizada).

---

## 🧭 Recorrido por la nota

### 1. Cabecera

La cabecera tiene dos filas. Arrastra la fila de arriba para mover la nota.

| Fila | Izquierda | Centro | Derecha |
|---|---|---|---|
| **Arriba** | [Configuración](#️-configuración) (engranaje) · fecha corta del día (`Lun, 16 nov`) | zona para arrastrar | Siempre encima · Fijar · Colapsar (︿/﹀) · Minimizar (—) · Cerrar |
| **Abajo** | **Plantillas** (icono; en Plantillas, también **+** Nuevo grupo) | **Mañana · Hoy · Ayer** | Días anteriores |

### 2. Tareas y subtareas

- **+** (Nueva tarea, junto al anillo de progreso) muestra la fila "Añadir nueva tarea…" con la hora (vacía = la hora actual). **Enter** crea la tarea y deja el foco listo para la siguiente. Si haces **clic fuera** con texto escrito, la tarea también se crea (con la hora vacía o mal escrita usa la hora actual); **Esc** descarta lo escrito.
- Cada tarea tiene casilla, hora, texto y botones para **añadir subtarea** y **eliminar**.
- **Doble clic** en el texto o la hora para editarlos. Cambiar la hora no mueve la tarea.
- **Formato de hora:** en 24 h la etiqueta dice `14`; en 12 h, `2 p. m.` (mediodía `12 p. m.`, medianoche `12 a. m.`). En 12 h puedes escribir `2p`, `2 pm`, `2 p. m.` o `14`; un número solo se toma como 24 h. Se cambia en [Configuración → General](#general).
- **Arrastra** una tarea (clic sostenido en la fila, fuera de la casilla y los botones) para ponerla donde quieras. Las nuevas se añaden al final. Funciona en Mañana, Hoy, Ayer y el historial.
- Una sola capa de **subtareas**, con borde a la izquierda. Un contador `hechas/total` (por ejemplo `1/3`; en color de acento cuando están todas hechas) y un botón con chevron al pasar el mouse las contraen o expanden. También un **clic** en la fila de la tarea (el doble clic sigue editando).
- **Arrastra** una subtarea (clic sostenido en su fila, fuera de la casilla y la papelera) para reordenarla entre sus hermanas, o suéltala sobre **otra tarea del mismo día** para pasársela (queda como su última subtarea si no tenía o estaba contraída, y conserva su estado). **Esc** cancela.
- Marcar una tarea **no** marca sus subtareas.
- Las hechas se ven tachadas y atenuadas. Con **Sonido al marcar** encendido, cada tarea o subtarea que marcas suena con un "tic" suave (desmarcar no suena).
- **Borrar** una tarea, una subtarea o la nota del día es inmediato; con **Preguntar antes de borrar** encendido, primero pide confirmación ("¿Borrar «Comprar fruta y café»?").

### 3. Progreso

Un anillo con `hechas/total` dentro (por ejemplo `3/7`; en color de acento cuando está todo hecho) y una barra debajo, con el mismo porcentaje. Cuentan tareas **y** subtareas del día activo. Al pasar el ratón por el anillo verás "3 de 7 hechas".

Junto al anillo están **+** (Nueva tarea) y **Notas del día** (ver [Notas del día](#4-notas-del-día)). A la derecha, el botón de doble check **marca todas** las tareas y subtareas del día; con todo hecho pasa a **desmarcar todas** y aparece a su lado la papelera **Borrar todas**, que elimina todas las tareas del día (con sus subtareas) **y su nota**, tras confirmar dentro de la nota: "¿Borrar las 5 tareas de Hoy?" o, si el día tiene nota, "¿Borrar las 5 tareas y la nota de Hoy?". Funciona en cualquier día; los demás días y las plantillas no cambian. Sin tareas no se ve ninguno de los dos.

<p align="center"><img src="docs/img/celebracion.png" alt="El anillo en 9/9 con un brillo de acento y pequeñas partículas a su alrededor" width="360"></p>

**Celebración:** cuando marcas lo último que faltaba del día, el anillo hace un pulso de color y saltan unas partículas durante un segundo. Solo pasa al completar tú el día, no al abrir la app ni al cambiar de pestaña. Si Windows tiene reducidas las animaciones, queda solo el pulso. Se apaga en [Configuración → General](#general).

#### Aviso por hora

<p align="center"><img src="docs/img/aviso.png" alt="Notificación de Windows de My Sticky Notes: Es hora: 21:00, con dos tareas" width="363"></p>

Se enciende con la campana de [Configuración → General](#general). Empieza **apagado** y su estado se recuerda.

- **Cuándo avisa:** a cada hora en punto (`14:00`, `15:00`…), si **hoy** hay al menos una tarea **sin hacer** con esa hora. Varias tareas a la misma hora dan un solo aviso. Las subtareas no cuentan, y da igual qué pestaña tengas abierta.
- **Qué hace:** suena tu mp3 una vez y aparece una notificación de Windows **silenciosa** (solo suena tu sonido) con el título `Es hora: 14:00` (o `Es hora: 2:00 p. m.` en formato 12 h) y los textos de esas tareas (hasta 3 y `…y N más`). Al hacer **clic** en ella, la nota se trae al frente (aunque estuviera minimizada u oculta en la bandeja), se expande y muestra **Hoy**.
- **Volumen:** la perilla de [Configuración → General](#general) va de 0 % a 100 %; al soltarla suena la prueba con el volumen nuevo.
- **Al encenderlo** suena el mp3 una vez, para comprobar que funciona. Al apagarlo no suena nada.
- **Siempre activo:** funciona con la nota libre, anclada, colapsada, minimizada a la barra de tareas u oculta en la bandeja.
- **Avisos perdidos:** no se recuperan. Si el PC estaba suspendido a las 14:00 y despierta a las 15:02, no avisa de las 14. Al abrir la app tampoco avisa de horas ya pasadas.

> [!NOTE]
> El sonido es un archivo propio: `src/renderer/assets/sounds/task-alert.mp3` (para cambiarlo, reemplázalo y vuelve a compilar). Sin ese archivo la app funciona igual, pero solo aparece la notificación. Si Windows tiene activado el **Asistente de concentración** o las notificaciones desactivadas, la notificación puede no verse; el sonido suena igual.

### 4. Notas del día

<p align="center"><img src="docs/img/notas-del-dia.png" alt="Bloc de notas de Mañana debajo de sus tareas, con negrita, cursiva, subrayado, viñetas y tachado" width="300"></p>

Cada día (Hoy, Ayer, Mañana y los del historial) tiene un **bloc de notas** propio para texto libre: ideas, datos o recordatorios que no son tareas.

- **Abrirlo:** con el botón **Notas del día** (icono de cuaderno, junto al **+**). Aparece en un panel debajo de la última tarea, con el cursor listo. Un día que ya tiene nota lo muestra siempre.
- **Escribir:** **Enter** crea una línea nueva y el bloc crece con el texto hasta **8 renglones**; a partir de ahí tiene su propia barra de desplazamiento y el renglón donde escribes queda siempre a la vista. Se guarda solo. Al pegar entra **solo el texto**, sin el formato de la web o de Word.
- **Formato:** con el cursor en el bloc se activan los botones del pie **Negrita**, **Cursiva**, **Subrayado**, **Tachado** y **Lista con viñetas**; cada uno se ilumina si el texto donde está el cursor ya tiene ese formato. Atajos: **Ctrl+B**, **Ctrl+I**, **Ctrl+U** y **Ctrl+Shift+X** (tachado). Fuera del bloc los botones están apagados; "Adjuntar imagen" todavía no hace nada.
- **Cerrarlo:** **Esc** o un clic fuera con el bloc vacío lo esconde; con texto se queda a la vista.
- **Contraer y expandir:** con texto en la nota, un chevron arriba a la derecha (junto a la papelera) la deja en **una sola línea** con su primer renglón en texto plano, cortado con "…". Para volver a verla entera pulsa el chevron otra vez, haz clic en esa línea o usa **Notas del día** (estas dos dejan el cursor al final). Cada día recuerda si su nota está contraída, también al cerrar la app; una nota nueva, o la que llega con **Traer tareas de ayer**, empieza expandida.
- **Aspecto:** expandida, la esquina inferior derecha del panel tiene un pequeño **doblez de hoja**.
- **Eliminar la nota:** papelera arriba a la derecha del panel (al pasar el ratón). La borra al momento.
- **Traer tareas de ayer** también copia la nota de ese día si Hoy no tiene nota. **Borrar todas** borra también la nota del día.
- Las notas no cuentan en el progreso ni dan aviso por hora. Plantillas no tiene bloc.

### 5. Plantillas

<p align="center"><img src="docs/img/plantillas.png" alt="Pestaña Plantillas con los grupos Lunes de oficina, Cierre de mes (plegado) y Rutina de mañana" width="300"></p>

La pestaña **Plantillas** (el icono a la izquierda de la fila de días) guarda listas que repites, por ejemplo una por empresa o por tipo de día.

- **Grupos apilados:** todos se ven a la vez, uno debajo del otro. Cada cabecera muestra el nombre, el número de tareas y el botón **Copiar a Hoy** (icono de copiar). Un **clic** en la cabecera pliega o despliega el grupo, y se recuerda.
- **Crear un grupo:** con el **+** "Nuevo grupo" que aparece junto al icono de Plantillas o con **Crear grupo** si aún no hay ninguno. Escribe el nombre (hasta 40 caracteres) y pulsa **Enter**.
- **Al pasar el ratón** por la cabecera aparecen **+** (añadir tarea al grupo), lápiz (**renombrar**) y papelera (**borrar**, con confirmación dentro de la nota).
- **Ordenar grupos:** mantén presionada la cabecera y arrástrala (**Esc** cancela).
- **Tareas del grupo:** las mismas filas que en un día, **sin casilla** (las plantillas no se marcan): hora, texto, subtareas, editar, borrar y arrastrar para ordenar, siempre dentro de su grupo.
- **Copiar a Hoy:** añade todas las tareas del grupo, en su orden y con sus subtareas, al **final de Hoy**, sin marcar y con la misma hora y texto, y cambia a la pestaña Hoy. Puedes copiar el mismo grupo (u otro) las veces que quieras. Está desactivado si el grupo no tiene tareas.
- **Nada pasa solo:** las plantillas no se mueven a ningún día, no cuentan en el progreso ni dan aviso por hora. Marcar, editar o borrar una copia en Hoy no cambia la plantilla.

### 6. Fijar, colapsar y minimizar

<table>
<tr>
<td align="center" width="50%"><img src="docs/img/anclada.png" alt="Nota anclada al borde derecho" width="220"><br><sub><b>Anclada</b>: borde derecho (o izquierdo), todo el alto, esquinas rectas</sub></td>
<td align="center" width="50%"><img src="docs/img/colapsada.png" alt="Nota colapsada, solo la cabecera" width="360"><br><sub><b>Colapsada</b>: solo la fila de arriba</sub></td>
</tr>
</table>

| Botón | Qué hace |
|---|---|
| **Fijar** | Ancla la nota al borde derecho (o al izquierdo, según **Lado de anclaje** en [Configuración → Ventana](#ventana)) de la pantalla de más a la izquierda (con un solo monitor, ese), esté donde esté la nota, a todo el alto sin tapar la barra de tareas. Anclada no se mueve ni cambia de alto, y en el pie dice **Fijada**. Desfijar la devuelve a su posición y alto libres. Fijar ya no decide si la app se abre al iniciar Windows: eso es **Iniciar con Windows**. |
| **Siempre encima** | La ventana queda delante de las demás, libre o anclada. Es independiente de Fijar. |
| **Colapsar** | Deja solo la fila de arriba de la cabecera (chevron arriba). Con la nota colapsada el botón dice **Expandir** y muestra el chevron abajo. |
| **Minimizar** (—) | Minimizado nativo de Windows; vuelve con el icono de la barra de tareas o Alt+Tab, tal como estaba. Con **Bandeja del sistema** encendida, la nota se oculta y vuelve con el icono junto al reloj. |

La nota libre mide **360 px** por defecto y puedes cambiar su **ancho** (mínimo 308 px) y su **alto** arrastrando los bordes; anclada mide **308 px** fijos. Se recuerdan posición, alto, ancho, fijada, colapsada, "Siempre encima" y todos los ajustes de [Configuración](#️-configuración); si la posición queda fuera de pantalla, se centra.

---

## ⚙️ Configuración

<table>
<tr>
<td align="center" width="50%"><img src="docs/img/configuracion.png" alt="Panel de Configuración: General con seis fichas y Apariencia con la cuadrícula de 12 temas desplegada" width="300"><br><sub><b>General</b> y <b>Apariencia</b></sub></td>
<td align="center" width="50%"><img src="docs/img/configuracion-2.png" alt="Panel de Configuración: Ventana, Datos y Acerca de con la tarjeta del autor" width="300"><br><sub><b>Ventana</b>, <b>Datos</b> y <b>Acerca de</b></sub></td>
</tr>
</table>

El **engranaje** de la cabecera abre el panel dentro de la nota (si está colapsada, primero se expande). Se cierra con **←**, **×**, **Esc** o un clic fuera, y el foco vuelve al engranaje. Todo cambio se aplica **al instante** y se guarda solo: no hay botón "Guardar". Funciona libre y anclada.

Arriba está la app: icono, nombre, versión y ©. Un clic ahí abre una ventanita con una descripción corta de qué hace My Sticky Notes.

Los ajustes van en **fichas** pequeñas con un icono; al pasar el ratón ves su nombre y qué hacen.

### General

| Ficha | Qué hace | Por defecto |
|---|---|:---:|
| 🗑️ **Preguntar antes de borrar** | Pide confirmación al borrar una tarea, una subtarea (también en Plantillas) o la nota del día. **Borrar todas** y borrar un grupo de plantillas preguntan siempre. | Apagado |
| 🔔 **Aviso por hora** | El [aviso por hora](#aviso-por-hora). Al encenderlo suena la prueba. | Apagado |
| 🔊 **Sonido al marcar** | Un "tic" corto y suave al marcar una tarea o subtarea (una sola vez con **Marcar todas**). Lo genera la app, sin archivo, con el volumen de la perilla. | Apagado |
| 🎉 **Celebración** | Pulso y partículas en el anillo al [completar el día](#3-progreso). | Encendido |
| 🎚️ **Volumen** | Perilla de 0 % a 100 % (de 5 en 5) para el aviso y el tic. Arrastra hacia arriba o abajo, usa la rueda o las flechas (**Inicio** = 0 %, **Fin** = 100 %). Al soltar suena la prueba. | 100 % |
| 🕐 **Formato de hora** | **24** (`14`) o **12** (`2 p. m.`) en las tareas, la fila de añadir y el aviso. Las tareas guardan la misma hora: solo cambia cómo se ve y se escribe. | 24 h |

### Apariencia

- **Tema:** la fila muestra el tema activo; al pulsarla se despliegan las 12 muestras (6 por fila), cada una con el fondo del tema y un punto de su color. El tema se aplica al instante a toda la nota, y al elegir uno la cuadrícula se pliega. Con teclado, las flechas recorren y eligen; **Esc** la pliega sin cerrar el panel. Al abrir la app, la nota ya sale con su tema, sin destellos.
- **Tamaño de texto:** tres "A" de menor a mayor (Pequeño, Normal, Grande). Cambia la letra de tareas, subtareas, la fila de añadir y la nota del día; la cabecera y los botones no cambian.
- **Opacidad:** barra de 30 % a 100 %. Hace transparente toda la ventana, en vivo mientras arrastras, libre, anclada o colapsada.

| Tema | Estilo |
|---|---|
| **Sistema** | Sigue el modo de Windows (Oscuro o Claro) y cambia en vivo |
| **Oscuro** | Gris carbón y amarillo, el de siempre *(por defecto)* |
| **Claro** | Fondo blanco, para el día |
| **Gold** | Negro y amarillo |
| **Ember** | Negro con naranja encendido |
| **IntelliJ Dark** | Grises planos de la IDE, con azul |
| **IntelliJ Gold** | Grises de la IDE con dorado |
| **Nebula** | Violeta y fucsia de noche |
| **Nord** | Gris azulado ártico |
| **Graphite** | Grises neutros, sin color |
| **Solarized Light** | Crema cálido con azul |
| **Arcade** | Neón de los 80, con fuente pixel en la fecha, las pestañas y los títulos del panel |

El tema cubre toda la nota (cabecera, lista, plantillas, notas del día, progreso, confirmaciones y el propio panel). El instalador, el icono y las notificaciones de Windows no cambian.

### Ventana

| Ficha | Qué hace | Por defecto |
|---|---|:---:|
| ⏻ **Iniciar con Windows** | Abre la app al iniciar sesión. Solo actúa con la app instalada. Si vienes de la 1.0.0, empieza encendido si tenías la nota fijada. | Apagado |
| ▭ **Bandeja del sistema** | Pone el icono de la app junto al reloj y saca la nota de la barra de tareas. **Clic** en el icono: muestra u oculta la nota. **Clic derecho**: *Mostrar nota* o *Salir* (guarda y cierra). **Minimizar** oculta la nota. Al apagarlo, la nota vuelve a la barra de tareas. | Apagado |
| 📌 **Lado de anclaje** | **←** o **→**: el borde al que se pega la nota al [fijarla](#6-fijar-colapsar-y-minimizar). Con la nota fijada, cambiarlo la mueve al otro borde al instante. | → |

### Datos

- **Exportar notas:** abre el diálogo **Guardar** de Windows con el nombre `my-sticky-notes-AAAA-MM-DD.json` y guarda una copia exacta de tus notas y ajustes. Debajo aparece "Notas exportadas" (o "No se pudo exportar") unos segundos.
- **Abrir carpeta de datos:** abre en el Explorador la carpeta donde vive `note.json`.

### Acerca de

- **Información:** **Novedades** y **Privacidad** se despliegan dentro del panel; **Licencia** abre la licencia MIT en el navegador.
- **Enlaces:** **GitHub** y **Código del proyecto**.
- Al final, la tarjeta **Creado por** con el correo del autor.

---

## 📅 Cómo cambian los días

```mermaid
flowchart LR
    A["00:00<br/>(o al abrir la app)"] --> B["Cada día pasado conserva<br/>sus tareas, hechas o no"]
    A --> C["Hoy empieza limpio"]
    B --> D["Se borran los días<br/>anteriores a hoy − 5<br/>y los días pasados vacíos<br/>(sin tareas ni nota)"]
    C --> E{"¿Hoy vacío?"}
    E -- "Sí" --> F["Botón «Traer tareas de ayer»:<br/>copia sin marcar la lista<br/>del último día con tareas<br/>(y su nota si Hoy no tiene)"]

    classDef move fill:#3a3014,stroke:#F5C451,color:#f4f4f5
    classDef keep fill:#123a2c,stroke:#34c38f,color:#c8f2e1
    classDef clean fill:#252526,stroke:#a1a1aa,color:#e4e4e7
    class F move
    class B,C keep
    class D clean
```

<p align="center"><img src="docs/img/traer-ayer.png" alt="Hoy sin tareas con el botón Traer tareas de ayer" width="300"></p>

El botón **Traer tareas de ayer** aparece dentro de la lista vacía de Hoy, solo en esa pestaña, y se usa una vez al día (si borras todo después, no vuelve hasta el día siguiente). Las copias conservan hora, texto y orden, quedan desmarcadas y Ayer no cambia. Si ese día tiene nota y Hoy no, la nota también se copia. Un día pasado que solo tiene nota se conserva y aparece en el historial, pero no hace aparecer el botón.

Al abrir, la pestaña activa siempre es **Hoy**. Con la app abierta a medianoche, la pestaña salta sola al nuevo día (si estabas en **Plantillas**, te quedas ahí). Las plantillas no cambian con el día.

---

## ⌨️ Gestos y atajos

| Acción | Cómo |
|---|---|
| Crear tarea | **+** (Nueva tarea, junto al anillo) y luego **Enter** (el foco queda listo para la siguiente) |
| Abrir las notas del día | Botón **Notas del día** (junto al **+**) |
| Formato en la nota | **Ctrl+B** negrita, **Ctrl+I** cursiva, **Ctrl+U** subrayado, **Ctrl+Shift+X** tachado, o los botones del pie |
| Cerrar la nota vacía | **Esc** o clic fuera |
| Crear la tarea a medio escribir | Clic fuera de la fila (con texto) |
| Descartar la tarea a medio escribir | **Esc** |
| Borrar todas las tareas del día (y su nota) | Con todo marcado, papelera junto a "Desmarcar todas" y luego **Borrar** (**Esc** cancela) |
| Plegar o desplegar un grupo de plantillas | **Clic** en su cabecera |
| Reordenar grupos de plantillas | **Mantén presionada** la cabecera del grupo y arrástrala (**Esc** cancela) |
| Editar texto u hora | **Doble clic** |
| Reordenar tareas | **Mantén presionada** la fila de la tarea y arrástrala arriba o abajo (**Esc** cancela). Sus subtareas viajan con ella |
| Reordenar subtareas | **Mantén presionada** la fila de la subtarea y arrástrala arriba o abajo; si la sueltas sobre otra tarea del mismo día, pasa a esa tarea (**Esc** cancela) |
| Cambiar el alto | Arrastra el **borde superior o inferior** de la nota (mín. 300 px, máx. el alto útil del monitor) |
| Mover la nota | Arrastra la **fila de arriba** de la cabecera (libre, no anclada) |
| Volver de la barra de tareas | Clic en el icono o **Alt+Tab** |
| Mostrar u ocultar la nota (bandeja) | **Clic** en el icono junto al reloj |
| Abrir Configuración | Engranaje de la cabecera |
| Cerrar Configuración | **←**, **×**, **Esc** o clic fuera |
| Elegir tema con teclado | Abre la fila **Tema** y usa las **flechas**; **Esc** pliega la cuadrícula |
| Cambiar el volumen | Arrastra la perilla arriba o abajo, **rueda** del ratón o **flechas** |

---

## 💾 Tus datos

> [!NOTE]
> Todo es local: un solo archivo con tus tareas, la ventana y tus ajustes. **Sin cuenta, sin nube y sin conexión.**

| | |
|---|---|
| **Dónde** | `%APPDATA%\my-sticky-notes\note.json` (**Configuración → Datos → Abrir carpeta de datos** te lleva ahí) |
| **Cuándo se guarda** | Solo, unos 300 ms después de cada cambio y al cerrar la app |
| **Escritura segura** | Primero un archivo temporal y luego se renombra. Si el archivo se daña, se respalda como `note.corrupt-<fecha>.json` y la app arranca vacía |
| **Orden** | Se guarda el orden en que dejas las tareas de cada día. Al actualizar desde una versión anterior, las notas existentes se ordenan por hora una sola vez y desde ahí mandas tú |
| **Historial** | Se conservan hoy y los 5 días anteriores, con sus tareas hechas y pendientes tal como quedaron y su nota; los días más antiguos se borran con su nota |
| **Notas del día** | En el mismo archivo, una por día, con su formato (negrita, cursiva, subrayado, tachado y viñetas) y si está contraída |
| **Plantillas** | Se guardan en el mismo archivo, con su orden y si están plegadas. No caducan: el cambio de día no las toca |
| **Ajustes** | Tema, tamaño de texto, formato de hora, opacidad, volumen, sonidos, celebración, inicio con Windows, bandeja y lado de anclaje, en el mismo archivo. Si vienes de la 1.0.0, todo empieza como estaba (tema Oscuro, 24 h, 100 %) |
| **Copia de seguridad** | **Configuración → Datos → Exportar notas** guarda una copia exacta donde elijas. También puedes copiar `note.json` con la app cerrada. Para restaurar, ciérrala y pon la copia en su sitio con el nombre `note.json` |
| **Al desinstalar** | Las notas se conservan salvo que marques "Borrar también mis notas"; si reinstalas, las recuperas |
| **Versión de desarrollo** | `npm run dev` y `npm start` usan otra carpeta: `%APPDATA%\my-sticky-notes-dev\` |

---

## 🗑️ Desinstalar

**Configuración → Aplicaciones → My Sticky Notes → Desinstalar** (o "Agregar o quitar programas").

- Quita la app, los accesos directos y el inicio automático con Windows.
- Muestra la casilla **"Borrar también mis notas"**, desmarcada por defecto. Si la dejas así, tus notas se quedan en `%APPDATA%\my-sticky-notes\`.
- Al actualizar (instalar una versión nueva encima) las notas nunca se borran.

---

## ❓ Preguntas frecuentes

<details>
<summary><b>Windows dice "Windows protegió su PC". ¿Es seguro?</b></summary>
<br>
El aviso aparece porque el instalador no tiene firma digital, no porque tenga algo malo. Pulsa <b>Más información</b> → <b>Ejecutar de todas formas</b>. El código completo está en este repositorio.
</details>

<details>
<summary><b>¿Cómo hago que se abra al iniciar Windows?</b></summary>
<br>
En <b>Configuración → Ventana</b>, enciende <b>Iniciar con Windows</b> (solo con la app instalada). Ya no depende de Fijar: puedes tener la nota libre y que igual se abra al iniciar sesión.
</details>

<details>
<summary><b>Fijé la nota pero otras ventanas la tapan.</b></summary>
<br>
Fijar solo la ancla al borde. Para que quede delante de todo, activa también <b>Siempre encima</b>.
</details>

<details>
<summary><b>¿Puedo pasar mis notas a otro PC?</b></summary>
<br>
Sí: en el viejo usa <b>Configuración → Datos → Exportar notas</b>. En el nuevo, con la app cerrada, pon ese archivo en <code>%APPDATA%\my-sticky-notes\</code> con el nombre <code>note.json</code>.
</details>

<details>
<summary><b>No veo la nota en la barra de tareas.</b></summary>
<br>
Tienes encendida la <b>Bandeja del sistema</b>: busca el icono junto al reloj (puede estar en la flecha ^ de iconos ocultos) y haz clic para mostrarla. Para volver a la barra de tareas, apágala en <b>Configuración → Ventana</b>. Abrir la app otra vez también muestra la nota.
</details>

<details>
<summary><b>¿Puedo poner la nota anclada a la izquierda?</b></summary>
<br>
Sí: en <b>Configuración → Ventana</b>, elige <b>←</b> en <b>Lado de anclaje</b>. Si ya está fijada, se mueve al instante.
</details>

<details>
<summary><b>El aviso por hora no suena o no aparece la notificación.</b></summary>
<br>
Comprueba que <b>Aviso por hora</b> esté encendido en <b>Configuración → General</b>, que la perilla de volumen no esté en 0 %, que haya una tarea <b>sin hacer</b> de <b>hoy</b> con esa hora exacta, y que exista <code>src/renderer/assets/sounds/task-alert.mp3</code> (sin él, no suena). Si no ves la notificación, revisa que el Asistente de concentración de Windows no la esté ocultando.
</details>

<details>
<summary><b>¿Qué pasa con una tarea que no terminé ayer?</b></summary>
<br>
Se queda en Ayer tal como terminó el día. Si Hoy está vacío, pulsa <b>Traer tareas de ayer</b> para copiar la lista (sin marcar) a Hoy; también puedes verla en la pestaña Ayer o en el historial.
</details>

<details>
<summary><b>La nota no me deja cambiar el alto.</b></summary>
<br>
Anclada o colapsada el alto es fijo. Desfíjala o expándela y arrastra el borde superior o inferior.
</details>

<details>
<summary><b>Los botones de formato del pie están apagados.</b></summary>
<br>
Solo funcionan con el cursor dentro de las <b>notas del día</b>: ábrelas con el botón <b>Notas del día</b> y haz clic en el texto. Las tareas no llevan formato. "Adjuntar imagen" todavía no tiene función.
</details>

---

## 🛠️ Para desarrolladores

<details>
<summary><b>Comandos, arquitectura, publicación y forma de trabajo</b></summary>

<br>

**Requisitos de desarrollo:** Node 24+ y npm 11+.

### Comandos

| Comando | Acción |
|---|---|
| `npm install` | Instala dependencias y Electron |
| `npm run dev` | Arranca la app con recarga en caliente (datos en `my-sticky-notes-dev`) |
| `npm run build` | Typecheck + build a `out/` |
| `npm start` | Ejecuta el build (`electron-vite preview`) |
| `npm test` | Tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc` para node y web |
| `npm run format` | Prettier |
| `npm run dist` | Build + instalador NSIS en `dist/` |
| `npm run art` | Regenera `build/author-logo.ico` y `build/installer-header.bmp` |

### Arquitectura

Capas con dependencia en un solo sentido: `core` no conoce Electron ni el DOM.

```
src/
  core/        dominio + aplicación puros (sin electron ni DOM)
    domain/      Note (días, notas por día), Task, operaciones inmutables, rotación de día, orden manual (`moveTask`, `moveSubtask`, `moveSubtaskToTask`), aviso por hora (`hour-alert`), formato 12 h / 24 h (`hour-format`), temas (`themes`), textos de confirmación, validación y migración, días y etiquetas de fecha
    application/ NoteStore (estado, autoguardado, rotación), puertos (Clock, NoteRepository)
  main/        proceso principal: ventana (alto, anclaje a izquierda o derecha, opacidad), bandeja del sistema,
               carpeta de datos, instancia única, inicio automático, exportar notas,
               enlaces externos permitidos, IPC, JsonNoteRepository
  preload/     puente seguro: expone window.stickyApi
  renderer/    UI en TypeScript vanilla (ui/ con el panel settings.ts, styles/ con los temas en tokens.css,
               assets/ con la fuente pixel de Arcade y el mp3 del aviso, infrastructure/)
tests/         domain, application, main (lógica de ventana, carpetas y autoarranque sin Electron)
specs/         especificaciones (01 nota de escritorio … 08 orden manual de tareas … 11 aviso sonoro por hora … 13 bloc de notas por día … 14 instalador 1.0.0 … 16 contraer la nota del día … 17 panel de configuración y temas … 18 instalador 2.0.0)
build/         recursos del instalador: icono, logo del autor, cabecera, installer.nsh
scripts/       make-installer-art.mjs (npm run art)
docs/          mockup de referencia (references/) e imágenes del README (img/)
```

**Seguridad:** `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`. El renderer solo ve `window.stickyApi`; para abrir enlaces envía una clave y el proceso principal valida contra una lista cerrada.

### Stack

Electron 44, electron-vite 6, Vite 8, TypeScript 5.9, Vitest 3, ESLint 10, Prettier, electron-builder 26 (NSIS). Fuente Inter local (`@fontsource/inter`) y Press Start 2P (OFL) para el tema Arcade. El "tic" al marcar se genera con Web Audio.

### Publicar una versión

1. Sube la versión en `package.json` (`version`).
2. `npm run dist` → `dist/My Sticky Notes Setup <versión>.exe`. Cierra antes cualquier instalador abierto (bloquea el `.exe`).
3. Prueba el instalador: instalar encima de la versión anterior, abrir y comprobar que las notas siguen.
4. Commit, tag y push: `git tag v<versión>` y `git push origin v<versión>`.
5. En GitHub → **Releases** → **Draft a new release**: elige el tag, escribe los cambios, adjunta el `.exe` y publica.

### Cómo se desarrolla (SDD)

- El proyecto sigue Spec Driven Design: cada cambio nace de una spec en `specs/`.
- Cada spec se trabaja en su propia rama `spec-NN-slug` y se implementa paso a paso.
- Los cambios de alcance durante la implementación se anotan en la spec ("añadido durante la implementación").
- Después de cada spec se actualizan `CLAUDE.md` y este README.

</details>

---

## ✒️ Autor

<p align="center">
  <img src="docs/img/logo-saul-redondo.png" width="96" alt="Logo personal de Saul Echeverri"><br>
  <strong>Saul Echeverri Duque (Saulolo)</strong><br>
  <sub>Desarrollador de software, traductor y gamer</sub>
</p>

<p align="center">
  <a href="https://github.com/saulolo"><img src="https://img.shields.io/badge/GitHub-saulolo-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub saulolo"></a>
  <a href="mailto:saulolo@gmail.com"><img src="https://img.shields.io/badge/Correo-saulolo%40gmail.com-EA4335?style=flat-square&logo=gmail&logoColor=white" alt="Correo saulolo@gmail.com"></a>
  <a href="https://www.linkedin.com/in/saul-echeverri-duque"><img src="https://img.shields.io/badge/LinkedIn-saul--echeverri--duque-0A66C2?style=flat-square" alt="LinkedIn saul-echeverri-duque"></a>
</p>

¡Hola! Soy Saul 👋. De día escribo código; de noche, cuando el trabajo lo permite, sigo subiendo de nivel en algún RPG. Entre una cosa y otra se me escapaban las tareas del día, así que hice la nota que quería tener: pegada al escritorio, sin cuentas y sin internet.

Una nota adhesiva resultó tener su propia lista de pendientes: una ventana sin marco que se ancla a la pantalla correcta con tres monitores, un orden manual que se arrastra sin perder clics, un aviso que suena a la hora en punto aunque la nota esté minimizada y 12 temas que se leen bien de día y de noche. Todo salió igual que en el trabajo: una spec a la vez, con pruebas y sin rendirse.

**🎓 Formación**

- Ingeniero de Software (Universidad de Antioquia y SENA, Colombia).

**💼 Trayectoria**

Más de 7 años desarrollando microservicios con Java, Spring Boot y Angular, programando desde 2019:

- [IAS Software](https://www.ias.com.co/): Desarrollador de Software Full Stack
- [Cidenet](https://cidenet.net/): Analista de Desarrollo
- Convertic: Analista de Desarrollo

¿Encontraste un error o tienes una sugerencia? Abre un *issue* en este repositorio. Y si quieres hablar de código o de juegos, escríbeme: las dos conversaciones me gustan igual. 🎮

---

## 🎁 Propósito y agradecimientos

My Sticky Notes nace de una necesidad simple: tener las tareas del día **siempre a la vista**, sin abrir una app pesada, sin cuentas y sin depender de internet.

Quería una nota que se sintiera nativa en el escritorio, que con un clic me trajera las tareas de ayer y que se pudiera compartir con cualquier persona como un programa profesional, con su instalador.

Este proyecto es también un espacio continuo de aprendizaje y aplicación práctica de la ingeniería de software: specs, capas bien separadas, pruebas y empaquetado, demostrando que una herramienta pequeña y bien diseñada tiene un impacto real en el día a día.

Gracias a quienes la prueban, la usan y comparten sus ideas para mejorarla.

---

## 📜 Créditos y contacto

- **[Electron](https://www.electronjs.org/)** y **[electron-vite](https://electron-vite.org/)**, sobre los que corre la app.
- **[Inter](https://rsms.me/inter/)**, de Rasmus Andersson, y **[Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P)**, de CodeMan38 (tema Arcade), ambas con licencia SIL Open Font License.
- El **Sticky Notes de Windows**, por la idea de una nota siempre a mano y el panel de Configuración que inspiró el de esta.

App hecha por [Saul Echeverri](https://github.com/saulolo). Si quieres escribirme:

- GitHub: [github.com/saulolo](https://github.com/saulolo) 🌐
- Correo electrónico: [saulolo@gmail.com](mailto:saulolo@gmail.com) 📧
- LinkedIn: [linkedin.com/in/saul-echeverri-duque](https://www.linkedin.com/in/saul-echeverri-duque/) 💼

---

## ⚖️ Aviso legal

My Sticky Notes es un proyecto personal, gratuito y de código abierto con licencia [MIT](LICENSE), sin relación con Microsoft. Windows y Sticky Notes son marcas de Microsoft Corporation. Se ofrece tal cual, sin garantías: tus notas se guardan solo en tu PC, así que guarda una copia con **Exportar notas** si son importantes.

---

## 🗂️ Metadatos del documento

| Campo | Valor |
| :---- | :---- |
| Título | My Sticky Notes |
| Autor | Saul Echeverri (Saulolo) |
| Versión | 2.0.0 |
| Licencia | MIT (ver [`LICENSE`](LICENSE)) |
| Fecha de creación | 12 de noviembre de 2026 |
| Última actualización | Diciembre de 2026 |
| Notas | App de escritorio para Windows (Electron + TypeScript, sin framework de UI). Cada función nace de una spec en [`specs/`](specs/); detalles técnicos en [🛠️ Para desarrolladores](#️-para-desarrolladores). |

---

<p align="center">
  Hecho por <strong>Saulolo</strong><br>
  saulolo@gmail.com
</p>

<p align="center">
  <img src="docs/img/logo-saul-redondo.png" width="48" align="middle" alt="Logo personal de Saul Echeverri">
</p>
