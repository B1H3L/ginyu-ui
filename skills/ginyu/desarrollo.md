# Modo desarrollo

## Archivos publicados

La skill no trae el CSS ni el JS. Se toman de la versión publicada, reemplazando `<VERSION>` por el contenido del archivo `VERSION`:

| Archivo | URL |
|---|---|
| CSS | `https://cdn.jsdelivr.net/gh/B1H3L/ginyu-ui@v<VERSION>/dist/ginyu.min.css` |
| JS (requiere jQuery) | `https://cdn.jsdelivr.net/gh/B1H3L/ginyu-ui@v<VERSION>/dist/ginyu.min.js` |

Para leer o depurar, usar las mismas URLs sin `.min` (`ginyu.css`, `ginyu.js`).

## Agregar Ginyu a un proyecto

Si el usuario no lo indicó, preguntar cuál prefiere:

1. **CDN.** Enlazar el CSS y el JS con las URLs de «Archivos publicados».
2. **Copiar.** Descargar `ginyu.min.css` y `ginyu.min.js` desde esas URLs con `curl -fsSL <url> -o <destino>` a la carpeta de recursos estáticos del proyecto y enlazarlos como el proyecto enlaza sus demás archivos.

El CSS importa DM Sans (Google Fonts) e iziToast (jsDelivr). El JS necesita jQuery. `Swalert` necesita SweetAlert2, `GinyuToast` necesita iziToast, y `GinyuTabs` y la grilla necesitan jqWidgets. Cargar solo lo que la vista use.

## Comprobar las copias del proyecto

Actualizar la skill no cambia los archivos de Ginyu copiados en un proyecto. Se comparan y, si están atrasados, se pregunta antes de actualizarlos. Al empezar a trabajar en un proyecto (una vez por sesión y después de revisar la versión de la skill), comprobarlos:

1. Ejecutar `node <carpeta de la skill>/cambios-ginyu.js buscar <carpeta del proyecto>`. Reconoce las copias por su contenido, tengan el nombre que tengan (`ginyu.css`, `ginyu-global.css`, `estilos.css`…). Si devuelve una lista vacía, no hacer nada.
2. Ejecutar `node <carpeta de la skill>/cambios-ginyu.js revisar <cada ruta devuelta>`. Compara cada copia con las versiones publicadas, sin contar los fines de línea, y no escribe nada en el proyecto.
3. Sin Node: buscar los archivos `.css` que definan `--gyu-alto-input` y los `.js` que definan `fn.gyuSeleccion`, fuera de `node_modules`, y compararlos con los de «Archivos publicados» usando `diff -q --strip-trailing-cr`.
4. Si todas las copias están al día (`alDia`), no decir nada.
5. Actuar según el caso:

| La copia | Qué hacer |
|---|---|
| Es igual a una versión publicada anterior (`igual` sin `alDia`) | Preguntar si se actualiza (paso 6) |
| No es igual a ninguna (trae `cambios` o `noAplican`: se editó a mano) | No sobrescribirla. Avisar las diferencias y seguir con «Proponer cambios a Ginyu» |
| Está al día pero la skill es anterior a `ultima` | Avisar que la skill está atrasada |

6. Con copias atrasadas y sin ediciones, preguntar una vez por sesión con `AskUserQuestion`, header `Copias`: qué archivo está en qué versión, cuál es la última (`ultima`), las novedades que cambian la apariencia, y "¿Actualizo?", con opciones `Sí, actualizar` y `No, ahora no`.
7. Si acepta, ejecutar `node <carpeta de la skill>/cambios-ginyu.js actualizar <rutas>`. Reemplaza el contenido y conserva el nombre de cada archivo; CSS y JS se actualizan juntos. No toca una copia con cambios propios: si una de las dos los tiene, decirlo antes de actualizar la otra. Si el proyecto genera su copia a partir de fuentes propias, avisar que la próxima generación la pisaría.

No actualizar ninguna copia sin que el usuario haya aceptado. Sin red, avisar que no se pudo comprobar.

## Proponer cambios a Ginyu

Cuando una copia de Ginyu del proyecto tiene cambios propios, ofrecer enviarlos al repositorio de Ginyu como pull request. Se hace una vez por sesión, después de avisar de las diferencias:

1. Usar el resultado de `cambios-ginyu.js revisar` sobre las copias sin minificar (ver «Comprobar las copias del proyecto»). Sin Node, omitir esta sección. El comando averigua de qué versión parte la copia y ubica cada cambio en `src/` de Ginyu. Devuelve `cambios` (con `id`, `archivo`, `antes`, `despues`, `diff` y `avisos`) y `noAplican` (con el motivo).
2. Una copia minificada con cambios no se puede ubicar en `src/`: pedir la copia sin minificar o describir el cambio con el usuario. Si todas las copias son iguales a una versión publicada, no decir nada.
3. Mostrar el `diff` de cada cambio. Informar los de `noAplican` sin proponerlos: ya están en Ginyu, el código cambió o no se encuentra dónde ponerlos.
4. Quitar lo que sea solo de ese proyecto: colores o medidas propias, nombres o textos del cliente, rutas y URLs. Un `avisos` con contenido casi siempre es algo así: preguntar antes de incluirlo.
5. Preguntar según «Aportar a Ginyu lo nuevo», una opción por cambio con su resumen. Si los cambios se detectan al empezar a trabajar, se hace la misma pregunta en ese momento.
6. Para los elegidos, guardar en una carpeta temporal un `propuesta.json` con `{ "titulo", "descripcion", "cambios": [{ "archivo", "antes", "despues" }] }`. El título y la descripción dicen qué mejora y por qué, sin nombres del proyecto ni del cliente. Copiar `archivo`, `antes` y `despues` tal como los devolvió `revisar`.
7. Ejecutar `node <carpeta de la skill>/cambios-ginyu.js proponer <ruta>/propuesta.json` y mostrar al usuario lo que responda. Con GitHub CLI (`gh`) y sesión iniciada, crea un pull request (desde un fork en su cuenta si no puede escribir en el repositorio). Sin él, entrega un enlace para enviar la propuesta como issue: no decir que se envió. Con `--probar` solo comprueba que los cambios se aplican, sin enviar nada.
8. No volver a preguntar por los mismos cambios en la sesión.

Los cambios se proponen sobre `src/`, nunca sobre `dist/`. Proponer un cambio no lo agrega a Ginyu: solo el responsable de Ginyu puede aceptarlo, y el proyecto lo recibe con la próxima versión.

## Reglas

1. **Botón = estilo + theme.** `gyu-btn-solid|outline|subtle|text|link` más `gyu-theme-{primary,secondary,success,danger,warning,info,accent,inverse}`. Sin theme es primary. Sin tamaño es mediano (30px). `gyu-btn-xs` (22px) y `gyu-btn-sm` (26px) son más bajos; `gyu-btn-lg` mide 34px. Un botón junto a un campo (en la misma fila que un input, select, buscador o conteo) va sin tamaño, para medir los mismos 30px; `gyu-btn-lg` es para diálogos y acciones que van solas. Solo ícono: `gyu-btn-icon` con `aria-label`.
2. **Solo existen las clases de `componentes.md`.** No inventar clases de Ginyu para layout (flex, gap, márgenes, textos): los ajustes puntuales se resuelven con `style=""` en el elemento. Si una vista necesita clases propias, hover o `@media`, van en un `<style>` de esa vista (regla 16), no en los archivos de Ginyu.
3. **Ancho completo de un botón:** no hay clase; se ajusta con `style`.
4. **Una sola cabecera de página:** `gyu-cabecera` con un `<h4>` y un `gyu-ruta`.
5. **Grillas jqxGrid:** la altura total y las alturas de cabecera y filas (`columnsheight`, `rowsheight`) las define cada vista.
6. **Colores y medidas** salen de las variables `--gyu-*`. Para cambiar un valor del sistema, redefinir la variable en `:root` del proyecto, no editar el CSS.
7. **Un color nuevo** se declara como un theme propio, definiendo en una clase `gyu-theme-<nombre>` las variables `--gyu-c`, `--gyu-c-hover`, `--gyu-c-soft`, `--gyu-c-ink` y `--gyu-c-contrast`. Funciona en botones y badges.
8. **Diálogos** con `Swalert` y **avisos** con `GinyuToast`. Escapar el texto que viene del servidor antes de pasarlo, porque los diálogos insertan HTML.
9. Modificadores con guion simple (`gyu-grilla-arbol`). Estados: `gyu-abierto`, `gyu-seleccionado`, `gyu-deshabilitado`.
10. **Botón Guardar de un modal:** siempre `gyu-btn-solid` sin theme (primary). Si el usuario pidió Cancelar (regla 21), es `gyu-btn-outline gyu-theme-secondary`.
11. **Sin subtítulo bajo el `<h4>` de la cabecera de página.** En `gyu-modal-titulo` sí puede ir una línea de apoyo.
12. **Todo `<select>` usa `gyu-select` y `gyuSeleccion`.** Si el código cambia opciones, valor o `disabled`, sincronizar con `trigger('gyu.actualizar')`. Los jqxComboBox existentes se dejan, porque Ginyu ya les da estilo, y un jqxDropDownButton lleva `gyu-select-jqx`. En un jqxDropDownList, Ginyu estiliza la lista que se despliega, pero no la caja cerrada. Si es el editor o el filtro de una grilla, se deja; si es un campo suelto, proponer cambiarlo por un `<select class="gyu-select">` y preguntar antes, porque cambia el JS.
13. **Grilla que llena la pantalla:** contenedor `flex: 1 1 0` con `ResizeObserver` y `ginyuEmptyState` (receta en `componentes.md`). Aplica cuando la grilla es el contenido principal de la página y es nueva, ya ocupaba el alto disponible o el usuario lo pide. En modales, tarjetas y grillas de alto fijo se mantiene su altura (regla 5).
14. **Fechas:** `<input type="date" class="gyu-input">` con el ícono de calendario de la receta de `componentes.md`, copiado tal cual (es la excepción a las reglas 6 y 17; el campo de hora ya trae su ícono por CSS). Ginyu le pone solo el selector de fecha nuevo, no hay que activar nada. No usar jqxDateTimeInput. `<input type="datetime-local" class="gyu-input">` también se activa solo: mismo calendario más casilleros de hora y minutos, y el valor sigue en `yyyy-mm-ddThh:mm`.
15. **Un solo Ginyu por página.** No cargar el CSS o JS de una versión anterior junto a este. Si un CSS del proyecto hace `@import` de la versión anterior, quitar esa línea.
16. **Estilos: Ginyu manda.** Al migrar se elimina todo lo que cambie color, fondo, tamaño, borde, radio, letra, relleno o sombra de un componente de Ginyu, o del elemento que pasa a serlo (botones, campos, selectores, cabecera, grilla, modal, tabs, badges, diálogos), esté en `style=""` o en un `<style>` de la vista, y aunque lleve `!important`. También las reglas globales o del sistema anterior (`ginyu-*`, `jqx-*`, `.btn`, `.form-control`, `html`/`body`). No hace falta que el resultado se vea idéntico: el estándar es el de Ginyu (un control de 34px pasa a 30px).
    - **Se queda** lo que Ginyu no da: anchos, posiciones y distribución (`width`, `margin`, `flex`, `grid`, alineación), la altura de las grillas (regla 5), las clases propias de la vista para contenido que no es un componente de Ginyu, sus `@media` y animaciones (regla 22), los selectores sobre librerías que Ginyu no estiliza y lo que el usuario pida conservar.
    - Lo que queda en un `<style>` va al inicio de la vista, en su mismo orden. Los selectores que apuntaban a elementos reemplazados pasan a la clase nueva; las clases propias conservan su nombre.
    - Un CSS del proyecto que usan varias vistas no se edita sin preguntar: las vistas sin migrar pueden depender de él.
    - Si el proyecto necesita otro color o medida en todo el sistema, se redefine la variable `--gyu-*` en `:root` (regla 6), no vista por vista. Si a Ginyu le falta algo que se repite, proponerlo (ver «Proponer cambios a Ginyu»).
    - Al terminar, listar lo eliminado para que el usuario pueda pedir que vuelva.
17. **Íconos:** usar los SVG de `iconos.json` (índice en `iconos.md`). No inventar ni redibujar; si falta uno, avisar al usuario. Al migrar, un ícono existente se reemplaza solo si el catálogo tiene el mismo dibujo; si no, se conserva y se propone (ver «Proponer íconos nuevos»).
18. **Orden y posición:** al migrar una vista se respeta el orden y la alineación originales (qué va primero, qué queda a la izquierda o a la derecha, qué botón junto a cuál). No reordenar ni recolocar. La única excepción es eliminar (regla 20), y solo si el usuario acepta.
19. **Toda jqxGrid lleva `ginyuEmptyState`, sin excepción:** las de la página, las de modales, las de tarjetas y las de un dropdown. Antes de entregar, listar todas las grillas de la vista y de sus parciales (modales cargados por AJAX incluidos) y comprobar que cada una lo llama. Nunca dejar el "No data to display" de jqx, ni armar un vacío propio (imagen + `<h3>`, `#no-data`, `display:none`/`show()` de un bloque): se elimina y se reemplaza por el de Ginyu. Si el vacío tenía un mensaje propio ("Registre la atención para…"), pasarlo como `titulo`/`subtitulo`; si cambia con el estado, actualizar el texto de `.gyu-vacio-titulo` y `.gyu-vacio-desc`. `top` = alto de cabecera de la grilla (más la fila de filtros si la hay).
20. **Eliminar es uno solo y va al final.** El botón eliminar (ícono de papelera de `iconos.json`) va al final de la barra de acciones, después de agregar, editar y los demás. No hay columna con un ícono eliminar en cada fila: se elimina con ese único botón, sobre la fila seleccionada o sobre varias marcadas con una columna de checkbox. En una vista nueva se hace así directamente. Al migrar una vista que no lo cumple, no se cambia en silencio ni se deja pasar: se le dice al usuario qué hay que cambiar y se pregunta con `AskUserQuestion` ("Esta vista tiene eliminar por fila / eliminar antes de agregar. Debe quedar un solo botón eliminar al final, con selección por fila o checkbox. ¿Lo cambio?"). Si acepta, se cambia; si no, se deja como estaba. Lo mismo vale para el controlador o la acción si hay que adaptarlos (recibir varios ids, eliminar por lote, devolver el resultado): se explica el cambio y se pregunta antes de tocarlo.
21. **Los modales no llevan botón Cancelar ni Cerrar.** Se cierran con la X de la cabecera. Esto vale para todo botón cuya única acción sea cerrar el modal, se llame como se llame. Solo se pone cuando el usuario lo pide; si no lo menciona, no va, tampoco al crear o migrar una vista. Los diálogos de confirmación (`Swalert`) conservan su botón de cancelar.
22. **Movimiento y detalles:** seguir `criterio.md`. Lo esencial: preguntarse primero si debe animarse; nunca `transition: all`, `ease-in` ni `scale(0)`; animar `transform` y `opacity` (excepciones en `criterio.md`); respetar `prefers-reduced-motion`; y `:hover` con movimiento solo dentro de `@media (hover: hover) and (pointer: fine)`. Al migrar, las animaciones del contenido propio de la vista se conservan (regla 16): si incumplen `criterio.md`, se avisa y se pregunta antes de cambiarlas.
23. **Copias del proyecto:** antes de trabajar en un proyecto, buscar sus copias de Ginyu por contenido, no por nombre, comparar CSS y JS con la versión publicada y, si no andan a la par, preguntar si se actualizan (ver «Comprobar las copias del proyecto»). No modificarlas sin que el usuario acepte.
24. **Usabilidad:** al crear o rediseñar una vista, repasar `ux.md`. Lo que incumpla en una vista que se migra se informa y se pregunta antes de cambiarlo (regla 18).
25. **Estados = pill `gyu-badge` + `gyu-theme-*`, solo texto.** Toda columna o etiqueta de estado (Pendiente, Realizado, Activo…) es `<span class="gyu-badge gyu-theme-*">texto</span>`. El theme se elige por el código del estado (por ejemplo pendiente → `warning`, realizado → `success`, anulado → `danger`, otro → `secondary`), nunca por un color que venga de la base de datos (`r`, `g`, `b`, hex). El pill no lleva ícono: ni el `<i>` que traiga la tabla ni un SVG. El texto se escapa. Los campos de color e ícono que queden sin uso se quitan de la grilla.
26. **No entregar una vista sin verificarla** (ver «Verificar antes de entregar»).

## Verificar antes de entregar

Obligatorio al crear o migrar una vista:

1. Ejecutar `node <carpeta de la skill>/revisar-vista.js <vista y sus parciales> --original <vista original>` (sin `--original` si es nueva) y corregir los `ERROR`. Antes de migrar, conservar la original: si se edita el mismo archivo, copiarla primero a una carpeta temporal.
2. Lanzar un subagente nuevo (herramienta `Agent`, sin heredar esta conversación) que siga `verificador.md`, pasándole las rutas nuevas, las originales, la carpeta de la skill y lo que el usuario ya decidió. Si no hay subagentes, seguir `verificador.md` uno mismo, releyendo los archivos.
3. Si responde `CORREGIR`, arreglar y volver a verificar, como máximo 3 vueltas. Lo que quede se le dice al usuario.
4. Al entregar, decir el resultado, lo que se eliminó, las decisiones pendientes y qué probar en el navegador. No decir que está verificado si no se ejecutó.

En un cambio pequeño basta el paso 1 sobre los archivos tocados. Los hallazgos de partes que no se tocaron se informan, no se corrigen sin preguntar.

## Aportar a Ginyu lo nuevo

Al terminar de crear o migrar una vista, después de verificarla, revisar qué apareció que Ginyu no tiene:

1. **Íconos** que no están en el catálogo (ver «Proponer íconos nuevos»).
2. **Cambios en la copia de Ginyu** del proyecto, incluidos los hechos en esta sesión: ejecutar de nuevo `cambios-ginyu.js revisar` (ver «Proponer cambios a Ginyu»).
3. **Diseños nuevos**: piezas visuales de la vista que no están en `componentes.md` y servirían en otras vistas o proyectos (una línea de tiempo, una tarjeta de resumen, un selector propio). No son diseños nuevos los ajustes de layout, lo que solo tiene sentido en esa pantalla ni lo que ya resuelve una clase de Ginyu. Ver «Proponer componentes nuevos».

Si no hay nada, no decir nada. Si hay algo, preguntar **una sola vez** con `AskUserQuestion`, con todo junto:

- Ejecutar antes `node <carpeta de la skill>/cambios-ginyu.js quien`. `propietario` indica si la sesión de `gh` puede escribir en el repositorio de Ginyu.
- Pregunta 1, `multiSelect`, header `Aportes`: qué enviar a Ginyu, una opción por cada cosa nueva, diciendo que se publica en un repositorio público sin nombres ni datos del proyecto.
- Pregunta 2, header `Envío`. Si es `propietario`: `Como pull request (Recomendado)`, `Aplicar directo en main` y `No enviar`. Si no: `Como pull request` y `No enviar`.

Con `Aplicar directo en main`, agregar `--directo` al comando `proponer`. Hace commit en `main`, pero no publica versión: los proyectos lo reciben cuando se publique. Después, en una copia local del repositorio de Ginyu hay que hacer `git pull`. No usar `--directo` sin que el usuario lo haya elegido en esta pregunta, ni publicar una versión sin que la pida.

## Proponer componentes nuevos

1. Escribir el diseño como componente de Ginyu: `nombre` en minúsculas (sin `gyu-`), todas sus clases bajo `.gyu-<nombre>`, colores y medidas con las variables `--gyu-*`, movimiento según `criterio.md`, y sin textos, datos ni nombres del proyecto.
2. Guardar en una carpeta temporal un `propuesta.json` con `{ "titulo", "descripcion", "componentes": [{ "nombre", "uso", "css", "ejemplo" }] }`. `uso` dice para qué sirve; `ejemplo` es el HTML mínimo. Puede llevar también `cambios`.
3. Comprobar con `node <carpeta de la skill>/cambios-ginyu.js proponer <ruta>/propuesta.json --probar` y mostrar el CSS al usuario.
4. Enviar según lo elegido en «Aportar a Ginyu lo nuevo». Se crean `src/css/_<nombre>.css`, su línea en `src/css/index.txt` y su sección en `componentes.md`.

Un componente que necesite JavaScript no se envía así: describirlo al usuario para que lo decida. La vista conserva su propio CSS hasta que Ginyu publique una versión con el componente.

## Proponer íconos nuevos

Los íconos SVG de una vista que no están en el catálogo se ofrecen al repositorio de Ginyu dentro de «Aportar a Ginyu lo nuevo»:

1. Ejecutar `node <carpeta de la skill>/iconos-nuevos.js buscar <vista> [parciales...]`. Sin Node, omitir este paso.
2. Si `nuevos` viene vacío, no decir nada.
3. Descartar lo que no sea un ícono reutilizable: logos o marcas, gráficos con datos y dibujos propios de ese cliente.
4. Para cada uno que quede, elegir `id`, `nombre`, `categoria` (una de las que devuelve el comando) y `etiquetas`, sin nombres del proyecto ni del cliente.
5. Incluirlos en la pregunta de «Aportar a Ginyu lo nuevo», aclarando que se envían solo el dibujo, el nombre y las etiquetas.
6. Si los elige, guardar en una carpeta temporal un `propuesta.json` con la lista de `{ "id", "nombre", "categoria", "etiquetas", "svg" }` y ejecutar `node <carpeta de la skill>/iconos-nuevos.js proponer <ruta>/propuesta.json`.
7. Mostrar al usuario lo que responda el comando. Con GitHub CLI (`gh`) y sesión iniciada, crea un pull request (desde un fork en su cuenta si no puede escribir en el repositorio). Sin él, entrega un enlace para enviar la propuesta como issue: no decir que se envió.
8. No volver a preguntar por los mismos íconos en la sesión. Con `Aplicar directo en main`, el comando es el mismo más `--directo`.

Proponer un ícono no lo agrega al catálogo: solo el responsable de Ginyu puede aceptarlo.

## Estructura de una vista

```html
<div class="gyu-pagina">
    <div class="gyu-cabecera">
        <h4>Título</h4>
        <div class="gyu-ruta">
            <span>Módulo</span>
            <span class="gyu-ruta-sep">&gt;</span>
            <span>Sección</span>
        </div>
    </div>
    <div class="gyu-cuerpo">
        <!-- barra de acciones, grilla -->
    </div>
</div>
```

## Migrar una vista existente

1. Cargar el CSS y el JS de Ginyu en la vista.
2. Envolver el contenido en `gyu-pagina` > `gyu-cabecera` + `gyu-cuerpo`.
3. Reemplazar los botones, formularios, tablas, modales y alertas por sus equivalentes de `componentes.md`.
4. Aplicar la regla 16: eliminar los estilos que Ginyu ya cubre, dejar solo lo que Ginyu no da y anotar lo eliminado para listarlo al final.
5. Respetar el orden y la posición originales de los elementos (regla 18).
6. Comprobar que toda clase `gyu-*` usada exista en el `ginyu.css` publicado (descargarlo a una carpeta temporal desde la URL de «Archivos publicados»). Sin red, comprobarla contra `componentes.md`.
7. Comprobar que cada jqxGrid de la vista y de sus parciales llama a `ginyuEmptyState` y que no quedó ningún vacío propio (regla 19).
8. Comprobar que el botón eliminar quedó al final de la barra de acciones y que no queda ninguna columna con un ícono eliminar por fila, salvo que el usuario haya decidido no cambiarlo (regla 20).
9. Revisar la vista con datos del peor caso y saltos de contenido (`criterio.md`, secciones 7 y 8) y decir al usuario lo que haya que decidir o probar en un teléfono.
10. Verificar la vista (ver «Verificar antes de entregar»).
11. Ofrecer a Ginyu lo nuevo: íconos, cambios a la copia de Ginyu y diseños nuevos (ver «Aportar a Ginyu lo nuevo»).
