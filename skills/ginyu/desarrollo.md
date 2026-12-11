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

Actualizar la skill no cambia los archivos de Ginyu copiados en un proyecto, y la skill nunca los modifica: solo avisa. Al empezar a trabajar en un proyecto (una vez por sesión y después de revisar la versión de la skill), comprobarlos:

1. Buscar `ginyu.css`, `ginyu.min.css`, `ginyu.js` y `ginyu.min.js` en el proyecto, normalmente en una carpeta `ginyu`, sin contar `node_modules`. Si no hay copias, no hacer nada.
2. Descargar a una carpeta temporal los mismos archivos de la versión `<VERSION>` (URLs de «Archivos publicados») y comparar sin contar los fines de línea: `diff -q --strip-trailing-cr <copia> <descargado>`.
3. Si son iguales, están al día.
4. Si difieren, averiguar de qué versión es la copia comparándola con las versiones publicadas anteriores. Las copias de la 1.2.0 a la 1.3.2 empiezan con un comentario `/*! Ginyu UI vX.Y.Z */` que las versiones siguientes ya no llevan: no contarlo al comparar.
5. Avisar según el caso, sin escribir en los archivos:

| La copia | Qué avisar |
|---|---|
| Es igual a una versión publicada anterior | Qué archivos están en qué versión, la versión de la skill y las novedades que cambian la apariencia |
| No es igual a ninguna (se editó a mano) | Que se editó a mano, con las diferencias |
| Es de una versión posterior a la de la skill | Que la skill está atrasada |

6. Si la copia se editó a mano, seguir con «Proponer cambios a Ginyu».

## Proponer cambios a Ginyu

Cuando una copia de Ginyu del proyecto tiene cambios propios, ofrecer enviarlos al repositorio de Ginyu como pull request. Se hace una vez por sesión, después de avisar de las diferencias:

1. Ejecutar `node <carpeta de la skill>/cambios-ginyu.js revisar <ginyu.css> <ginyu.js>` con las copias sin minificar que haya. Sin Node, omitir este paso. El comando averigua de qué versión parte la copia y ubica cada cambio en `src/` de Ginyu. Devuelve `cambios` (con `id`, `archivo`, `antes`, `despues`, `diff` y `avisos`) y `noAplican` (con el motivo).
2. Una copia minificada con cambios no se puede ubicar en `src/`: pedir la copia sin minificar o describir el cambio con el usuario. Si todas las copias son iguales a una versión publicada, no decir nada.
3. Mostrar el `diff` de cada cambio. Informar los de `noAplican` sin proponerlos: ya están en Ginyu, el código cambió o no se encuentra dónde ponerlos.
4. Quitar lo que sea solo de ese proyecto: colores o medidas propias, nombres o textos del cliente, rutas y URLs. Un `avisos` con contenido casi siempre es algo así: preguntar antes de incluirlo.
5. Preguntar con `AskUserQuestion`, `multiSelect`, header `Cambios`, una opción por cambio con su resumen, más la pregunta "Esta copia de Ginyu tiene cambios que no están en Ginyu. ¿Cuáles propongo? Se envía a un repositorio público el código que se muestra.".
6. Para los elegidos, guardar en una carpeta temporal un `propuesta.json` con `{ "titulo", "descripcion", "cambios": [{ "archivo", "antes", "despues" }] }`. El título y la descripción dicen qué mejora y por qué, sin nombres del proyecto ni del cliente. Copiar `archivo`, `antes` y `despues` tal como los devolvió `revisar`.
7. Ejecutar `node <carpeta de la skill>/cambios-ginyu.js proponer <ruta>/propuesta.json` y mostrar al usuario lo que responda. Con GitHub CLI (`gh`) y sesión iniciada, crea un pull request (desde un fork en su cuenta si no puede escribir en el repositorio). Sin él, entrega un enlace para enviar la propuesta como issue: no decir que se envió. Con `--probar` solo comprueba que los cambios se aplican, sin enviar nada.
8. No volver a preguntar por los mismos cambios en la sesión.

Los cambios se proponen sobre `src/`, nunca sobre `dist/`. Proponer un cambio no lo agrega a Ginyu: solo el responsable de Ginyu puede aceptarlo, y el proyecto lo recibe con la próxima versión.

Actualizar las copias solo si el usuario lo pide. Sin red, avisar que no se pudo comprobar.

## Reglas

1. **Botón = estilo + theme.** `gyu-btn-solid|outline|subtle|text|link` más `gyu-theme-{primary,secondary,success,danger,warning,info,accent,inverse}`. Sin theme es primary. Sin tamaño es mediano (30px). Tamaños: `gyu-btn-xs`, `-sm`, `-lg`. Solo ícono: `gyu-btn-icon` con `aria-label`.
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
12. **Todo `<select>` usa `gyu-select` y `gyuSeleccion`.** Si el código cambia opciones, valor o `disabled`, sincronizar con `trigger('gyu.actualizar')`.
13. **Grilla que llena la pantalla:** contenedor `flex: 1 1 0` con `ResizeObserver` y `ginyuEmptyState` (receta en `componentes.md`).
14. **Fechas:** `<input type="date" class="gyu-input">` con el ícono de calendario de `componentes.md`. Ginyu le pone solo el selector de fecha nuevo, no hay que activar nada. No usar jqxDateTimeInput. `<input type="datetime-local" class="gyu-input">` también se activa solo: mismo calendario más casilleros de hora y minutos, y el valor sigue en `yyyy-mm-ddThh:mm`.
15. **Un solo Ginyu por página.** No cargar el CSS o JS de una versión anterior junto a este. Si un CSS del proyecto hace `@import` de la versión anterior, quitar esa línea.
16. **`<style>`:** se eliminan solo las reglas globales o del sistema anterior (las que reestilizan `ginyu-*`, `jqx-*`, `.btn`, `.form-control`, `html`/`body` o repiten lo que Ginyu ya resuelve), y solo después de comprobar que la clase `gyu-*` equivalente produce el mismo resultado. Se conservan los `<style>` propios de una vista (clases que solo existen ahí, `:hover`, `@media`, `@keyframes`, pseudo-elementos, selectores sobre contenido de librerías) y los ajustes únicos con `!important` sobre componentes de Ginyu: son decisiones de esa vista. Se dejan en un `<style>` al inicio de la vista, con su mismo orden, traducidos a clases `gyu-*`, y se avisa de ello. No se vuelcan a `style=""` inline. Ante la duda, conservar.
17. **Íconos:** usar los SVG de `iconos.json` (índice en `iconos.md`). No inventar ni redibujar; si falta uno, avisar al usuario.
18. **Orden y posición:** al migrar una vista se respeta el orden y la alineación originales (qué va primero, qué queda a la izquierda o a la derecha, qué botón junto a cuál). No reordenar ni recolocar.
19. **Toda jqxGrid lleva `ginyuEmptyState`, sin excepción:** las de la página, las de modales, las de tarjetas y las de un dropdown. Antes de entregar, listar todas las grillas de la vista y de sus parciales (modales cargados por AJAX incluidos) y comprobar que cada una lo llama. Nunca dejar el "No data to display" de jqx, ni armar un vacío propio (imagen + `<h3>`, `#no-data`, `display:none`/`show()` de un bloque): se elimina y se reemplaza por el de Ginyu. Si el vacío tenía un mensaje propio ("Registre la atención para…"), pasarlo como `titulo`/`subtitulo`; si cambia con el estado, actualizar el texto de `.gyu-vacio-titulo` y `.gyu-vacio-desc`. `top` = alto de cabecera de la grilla (más la fila de filtros si la hay).
20. **Eliminar va siempre al final y es uno solo.** El botón eliminar (ícono de papelera de `iconos.json`) va al final de la barra de acciones, después de agregar, editar y los demás, aunque en la vista original estuviera primero (excepción a la regla 18). Nunca una columna con un ícono eliminar en cada fila de la grilla: se elimina con un único botón, sobre la fila seleccionada o sobre varias marcadas con una columna de checkbox. Si la vista no cumple esto, no se corrige en silencio ni se deja pasar: se le dice al usuario qué hay que cambiar y se pregunta con `AskUserQuestion` si lo hacemos ("Esta vista tiene eliminar por fila / eliminar antes de agregar. Debe quedar un solo botón eliminar al final, con selección por fila o checkbox. ¿Lo cambio?"). Solo se cambia con su respuesta afirmativa. Lo mismo vale para el controlador o la acción si hay que adaptarlos (recibir varios ids, eliminar por lote, devolver el resultado): se explica el cambio y se pregunta antes de tocarlo.
21. **Los modales no llevan botón Cancelar ni Cerrar.** Se cierran con la X de la cabecera. Esto vale para todo botón cuya única acción sea cerrar el modal, se llame como se llame. Solo se pone cuando el usuario lo pide; si no lo menciona, no va, tampoco al crear o migrar una vista. Los diálogos de confirmación (`Swalert`) conservan su botón de cancelar.
22. **Movimiento y detalles:** seguir `criterio.md`. Lo esencial: preguntarse primero si debe animarse; nunca `transition: all`, `ease-in` ni `scale(0)`; animar `transform` y `opacity` (excepciones en `criterio.md`); respetar `prefers-reduced-motion`; y `:hover` con movimiento solo dentro de `@media (hover: hover) and (pointer: fine)`. Al migrar, las animaciones propias de la vista se conservan (regla 16): si incumplen `criterio.md`, se avisa y se pregunta antes de cambiarlas.
23. **Copias del proyecto:** si el proyecto tiene archivos de Ginyu copiados, comprobar si coinciden con la versión de la skill antes de trabajar y avisar si no (ver «Comprobar las copias del proyecto»). No modificarlas salvo que el usuario lo pida.
24. **Usabilidad:** al crear o rediseñar una vista, repasar `ux.md`. Lo que incumpla en una vista que se migra se informa y se pregunta antes de cambiarlo (regla 18).
25. **Estados = pill `gyu-badge` + `gyu-theme-*`, solo texto.** Toda columna o etiqueta de estado (Pendiente, Realizado, Activo…) es `<span class="gyu-badge gyu-theme-*">texto</span>`. El theme se elige por el código del estado (por ejemplo pendiente → `warning`, realizado → `success`, anulado → `danger`, otro → `secondary`), nunca por un color que venga de la base de datos (`r`, `g`, `b`, hex). El pill no lleva ícono: ni el `<i>` que traiga la tabla ni un SVG. El texto se escapa. Los campos de color e ícono que queden sin uso se quitan de la grilla.

## Proponer íconos nuevos

Al terminar de crear o migrar una vista, comprobar si tiene íconos SVG que no están en el catálogo y ofrecer enviarlos al repositorio de Ginyu:

1. Ejecutar `node <carpeta de la skill>/iconos-nuevos.js buscar <vista> [parciales...]`. Sin Node, omitir este paso.
2. Si `nuevos` viene vacío, no decir nada.
3. Descartar lo que no sea un ícono reutilizable: logos o marcas, gráficos con datos y dibujos propios de ese cliente.
4. Para cada uno que quede, elegir `id`, `nombre`, `categoria` (una de las que devuelve el comando) y `etiquetas`, sin nombres del proyecto ni del cliente.
5. Preguntar con `AskUserQuestion`, header `Íconos`, pregunta "Esta vista tiene <N> íconos que no están en el catálogo de Ginyu: <nombres>. ¿Los propongo? Se envía a un repositorio público solo el dibujo, el nombre y las etiquetas.", opciones `Sí, proponerlos` y `No`.
6. Si dice que sí, guardar en una carpeta temporal un `propuesta.json` con la lista de `{ "id", "nombre", "categoria", "etiquetas", "svg" }` y ejecutar `node <carpeta de la skill>/iconos-nuevos.js proponer <ruta>/propuesta.json`.
7. Mostrar al usuario lo que responda el comando. Con GitHub CLI (`gh`) y sesión iniciada, crea un pull request (desde un fork en su cuenta si no puede escribir en el repositorio). Sin él, entrega un enlace para enviar la propuesta como issue: no decir que se envió.
8. No volver a preguntar por los mismos íconos en la sesión.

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
4. Mover a clases de Ginyu los `style` y los `<style>` que son de adorno global (botones, inputs, cabeceras, modales), pero solo después de comprobar que la clase `gyu-*` da el mismo resultado. Dejar `style=""` solo para ajustes puntuales de layout y conservar los `<style>` propios de la vista y los ajustes con `!important` (regla 16).
   Los tamaños que Ginyu no tiene (por ejemplo controles de 34px) se dejan inline con `style=""` y se avisan al usuario.
5. Respetar el orden y la posición originales de los elementos (regla 18).
6. Comprobar que toda clase `gyu-*` usada exista en el `ginyu.css` publicado (descargarlo a una carpeta temporal desde la URL de «Archivos publicados»). Sin red, comprobarla contra `componentes.md`.
7. Comprobar que cada jqxGrid de la vista y de sus parciales llama a `ginyuEmptyState` y que no quedó ningún vacío propio (regla 19).
8. Comprobar que el botón eliminar quedó al final de la barra de acciones y que no queda ninguna columna con un ícono eliminar por fila. Si la vista original no lo cumple, preguntar al usuario antes de cambiarlo (regla 20).
9. Revisar la vista con datos del peor caso y saltos de contenido (`criterio.md`, secciones 7 y 8) y decir al usuario lo que haya que decidir o probar en un teléfono.
10. Comprobar si la vista tiene íconos que no están en el catálogo y ofrecer proponerlos (ver «Proponer íconos nuevos»).
