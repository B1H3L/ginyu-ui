# Aportes a Ginyu

Se lee al terminar de crear o migrar una vista, o cuando el usuario pide proponer íconos, componentes o cambios.

## Aportar a Ginyu lo nuevo

Al terminar de crear o migrar una vista, después de verificarla, revisar qué apareció que Ginyu no tiene:

1. **Íconos** que no están en el catálogo (ver «Proponer íconos nuevos» más abajo).
2. **Cambios en la copia de Ginyu** del proyecto, incluidos los hechos en esta sesión: ejecutar de nuevo `cambios-ginyu.js revisar` (ver `copias.md`).
3. **Diseños nuevos**: piezas visuales de la vista que no están en `componentes.md` ni en `componentes/` y servirían en otras vistas o proyectos (una línea de tiempo, una tarjeta de resumen, un selector propio). No son diseños nuevos los ajustes de layout, lo que solo tiene sentido en esa pantalla ni lo que ya resuelve una clase de Ginyu. Ver «Proponer componentes nuevos» más abajo.

Si no hay nada, no decir nada. Si hay algo, preguntar **una sola vez** con `AskUserQuestion`, con todo junto:

- Ejecutar antes `node <carpeta de la skill>/cambios-ginyu.js quien`. `propietario` indica si la sesión de `gh` puede escribir en el repositorio de Ginyu.
- Pregunta 1, `multiSelect`, header `Aportes`: qué enviar a Ginyu, una opción por cada cosa nueva, diciendo que se publica en un repositorio público sin nombres ni datos del proyecto.
- Pregunta 2, header `Envío`. Si es `propietario`: `Como pull request (Recomendado)`, `Aplicar directo en main` y `No enviar`. Si no: `Como pull request` y `No enviar`.

Con `Aplicar directo en main`, agregar `--directo` al comando `proponer`. Hace commit en `main`, pero no publica versión: los proyectos lo reciben cuando se publique. Después, en una copia local del repositorio de Ginyu hay que hacer `git pull`. No usar `--directo` sin que el usuario lo haya elegido en esta pregunta, ni publicar una versión sin que la pida.

## Proponer componentes nuevos

1. Escribir el diseño como componente de Ginyu: `nombre` en minúsculas (sin `gyu-`), todas sus clases bajo `.gyu-<nombre>`, colores y medidas con las variables `--gyu-*`, movimiento según `movimiento.md`, y sin textos, datos ni nombres del proyecto.
2. Guardar en una carpeta temporal un `propuesta.json` con `{ "titulo", "descripcion", "componentes": [{ "nombre", "uso", "css", "ejemplo" }] }`. `uso` dice para qué sirve; `ejemplo` es el HTML mínimo. Puede llevar también `cambios`.
3. Comprobar con `node <carpeta de la skill>/cambios-ginyu.js proponer <ruta>/propuesta.json --probar` y mostrar el CSS al usuario.
4. Enviar según lo elegido en «Aportar a Ginyu lo nuevo». Se crean `src/css/_<nombre>.css`, su línea en `src/css/index.txt` y su sección en `componentes/nuevos.md` (el índice `componentes.md` no crece).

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
