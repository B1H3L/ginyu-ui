# Novedades de Ginyu

## 1.4.1

- `/ginyu` sin texto muestra las opciones para elegir: cambio pequeño, o equipo para migrar, crear o mejorar (con o sin tablero). Al escribir `/ginyu ` aparece en gris cómo usarlo.
- El tablero se descarga de la última release publicada.

## 1.4.0

- Modo equipo: `/ginyu equipo migrar|crear|mejorar <ruta>`. La sesión hace de gerente y reparte el trabajo: un lector (Haiku) resume la vista original, un planificador (Opus) arma el plan, un programador (Sonnet) escribe el código, y un revisor y un QA (Haiku) revisan las reglas y lo que falta. Antes de empezar pregunta ruta, destino y scroll; no adivina. Solo vale para ese pedido: los siguientes vuelven al modo normal.
- Tablero opcional con `--tablero`: una ventana pequeña con una oficina en pixel art donde se ve a cada agente trabajar y los eventos. Es un programa nativo liviano que se descarga una vez desde la release.
- Reglas nuevas: 27 (preguntar si la página puede tener scroll y cómo lograr «sin scroll»), 28 (no adivinar ni agregar, quitar, partir o juntar bloques) y 29 (un solo scroll por zona, nunca scrolls anidados).
- `revisar-vista.js --inventario` lista ids, campos, llamadas al servidor, eventos, funciones, columnas y textos de una vista.

## 1.3.12

- Skill más ligera: la documentación se carga por tarea. `SKILL.md` queda como punto de entrada y los componentes, el movimiento, las vistas y los aportes tienen su propio archivo; solo se lee el que hace falta.
- Ajustes de estilo: `gyu-btn-lg` ahora mide 30px (igual que el mediano, con letra de 13px y más relleno), el popup de listbox ya no fuerza `z-index` y el ícono del título de modal deja de forzar el color principal.
- Los componentes nuevos propuestos a Ginyu se documentan en `componentes/nuevos.md` y el índice `componentes.md` ya no crece. `instalacion.md` reúne las URLs del CSS y el JS.
- `icono.js` busca un ícono en el catálogo y devuelve solo su SVG, sin leer el catálogo completo.

## 1.3.11

- Tabla nueva `gyu-tabla` para filas con combos y botones: cabecera fija, borde redondeado, fila marcada y texto de dos líneas.

## 1.3.10

- Copias de Ginyu atrasadas: la skill pregunta si las actualiza y, si aceptas, las reemplaza conservando su nombre. Las que tienen cambios propios no se tocan.

## 1.3.9

- Lo nuevo vuelve a Ginyu: además de íconos, la skill propone componentes y cambios. Pregunta una sola vez y, si puedes escribir en el repositorio, permite aplicarlo directo.
- Verificador: antes de entregar una vista, la skill la revisa con código y con un agente aparte, y avisa si al migrar se perdió un evento, un campo o una llamada al servidor.
- Al migrar, Ginyu manda en los estilos: se eliminan los que cambian sus componentes, aunque lleven !important, y se lista lo eliminado.
- Las copias de Ginyu de un proyecto se reconocen por su contenido, aunque tengan otro nombre, y se avisa si están atrasadas.
- `gyu-btn-lg` vuelve a ser más alto que el mediano: 34px. Junto a un campo, el botón va sin tamaño.
- Reglas corregidas: eliminar, selectores jqx, íconos existentes, tamaños de botón y grilla que llena la pantalla.

## 1.3.8

- Cambios en tu copia de Ginyu: si editaste ginyu.css o ginyu.js en un proyecto, la skill te muestra las diferencias y, si quieres, las propone a Ginyu como pull request.

## 1.3.7

- Modales: las listas de los combos jqx ya no quedan tapadas.
- Modales: el ícono del título toma el color principal.

## 1.3.6

- Íconos nuevos: con GitHub CLI (`gh`) instalado, la propuesta llega directamente como pull request.

## 1.3.5

- Íconos nuevos: al terminar una vista, si tiene íconos que no están en el catálogo, la skill pregunta si quieres proponerlos para agregarlos a Ginyu.
- Lista desplegable jqx: las opciones quedan separadas de los bordes y el resaltado al pasar el cursor se ve mejor.

## 1.3.4

- Selector de fecha: si no cabe completo ni debajo ni encima del campo (por ejemplo con hora, en un modal bajo), se ajusta para quedar dentro de la ventana en lugar de cortarse.

## 1.3.3

- Los archivos publicados ya no llevan el comentario de versión en la primera línea: actualizar Ginyu no genera conflictos de merge en los proyectos.
- La skill ya no reemplaza los archivos de Ginyu copiados en un proyecto: solo comprueba si están atrasados y avisa. Se actualizan cuando el usuario lo pide.

## 1.3.2

- Selector de fecha: clic en el título (mes y año) para elegir el año en una cuadrícula y luego el mes, sin pasar mes por mes. En la vista de años las flechas saltan de 12 en 12. Respeta `min` y `max`.

## 1.3.1

- Regla nueva: los estados son pills `gyu-badge` + `gyu-theme-*` con solo texto. Sin íconos, y el theme sale del código del estado, no de colores guardados en la base de datos.

## 1.3.0

- Principios de usabilidad (`ux.md`): las 10 heurísticas de Nielsen y 10 leyes de UX como lista de comprobación para diseñar y revisar pantallas.

## 1.2.0

- La skill comprueba que los archivos de Ginyu copiados en tu proyecto estén sincronizados y actualiza los atrasados. Los que se editaron a mano no se sobrescriben sin preguntar.
- Los archivos publicados llevan la versión en un comentario.
- Modo diseño UX/UI: trabaja sobre lo que pidas, en Figma u otra herramienta: diseña, ordena, revisa y prepara para desarrollo. La skill pregunta el modo cuando el pedido no lo deja claro.
- Criterio de diseño y movimiento (`criterio.md`): cuándo animar, curvas y duraciones, rendimiento, accesibilidad, saltos de contenido, datos del peor caso y celular. Adaptado de las skills de Emil Kowalski.
- Los botones se encogen levemente al presionarlos.
- `gyu-desplegable-menu` ya no entra en cascada: aparece de una vez, y el efecto al pasar el mouse solo se aplica con mouse.
- El interruptor y el cambio de contenido de `gyu-tabs` son más rápidos (0.2 s).
- Las transiciones nombran sus propiedades (sin `transition: all`).

## 1.1.9

- `gyuAutocompletar`: lista de sugerencias con el estilo del selector desplegable, con detalle, imagen y resaltado de lo escrito.

## 1.1.8

- Regla nueva: los modales no llevan botón Cancelar ni Cerrar; solo se pone cuando se pide.

## 1.1.7

- El ícono `guardar` es un disquete nuevo, de línea.

## 1.1.6

- `gyu-archivo-img` es negro, como el diseño original del ícono.

## 1.1.5

- `gyu-archivo-img`: ícono de tipo de archivo para imágenes (jpg, png, gif).

## 1.1.4

- El input de hora tiene un ícono de reloj nuevo, de línea.
- Los modales jqxWindow ya no generan scroll en la página: la capa de fondo cubre exactamente la ventana.
- La X de cerrar de `gyu-modal` es un SVG gris que se oscurece al pasar el mouse.
- La línea de `gyu-tabs` se recorta al ancho de la cabecera y se oculta si el tab activo queda fuera de la vista al desplazar los tabs.

## 1.1.3

- `gyu-select-jqx` mide 30px contando el borde, igual que los demás controles.
- `gyu-calendario` da estilo a las vistas con horas (`agendaWeek` y `agendaDay`).

## 1.1.2

- Selector de hora para `<input type="time">`: dos casilleros pequeños de hora y minutos, sin botones; el valor se aplica al escribirlo.
- El input de hora lleva su ícono de reloj sin agregar un SVG.
- Al haber una versión nueva, la skill muestra las novedades antes de preguntar si actualiza.

## 1.1.1

- La skill ya no trae el CSS ni el JS: se toman de la versión publicada.
- Documentación en GitHub Pages y enlaces corregidos.

## 1.1.0

- Los controles miden 30px, definido por `--gyu-alto-input`.
- `gyu-btn-lg` mide 30px.
- El combo tiene un radio de 8px.
