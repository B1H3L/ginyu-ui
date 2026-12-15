# Copias de Ginyu en un proyecto

Se lee cuando `cambios-ginyu.js buscar` devuelve copias, o cuando el usuario quiere proponer cambios a Ginyu.

## Comprobar las copias del proyecto

Actualizar la skill no cambia los archivos de Ginyu copiados en un proyecto. Se comparan y, si están atrasados, se pregunta antes de actualizarlos. Al empezar a trabajar en un proyecto (una vez por sesión y después de revisar la versión de la skill), comprobarlos:

1. Ejecutar `node <carpeta de la skill>/cambios-ginyu.js buscar <carpeta del proyecto>`. Reconoce las copias por su contenido, tengan el nombre que tengan (`ginyu.css`, `ginyu-global.css`, `estilos.css`…). Si devuelve una lista vacía, no hacer nada.
2. Ejecutar `node <carpeta de la skill>/cambios-ginyu.js revisar <cada ruta devuelta>`. Compara cada copia con las versiones publicadas, sin contar los fines de línea, y no escribe nada en el proyecto.
3. Sin Node: buscar los archivos `.css` que definan `--gyu-alto-input` y los `.js` que definan `fn.gyuSeleccion`, fuera de `node_modules`, y compararlos con los de «Archivos publicados» (`instalacion.md`) usando `diff -q --strip-trailing-cr`.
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
5. Preguntar según `aportes.md`, una opción por cambio con su resumen. Si los cambios se detectan al empezar a trabajar, se hace la misma pregunta en ese momento.
6. Para los elegidos, guardar en una carpeta temporal un `propuesta.json` con `{ "titulo", "descripcion", "cambios": [{ "archivo", "antes", "despues" }] }`. El título y la descripción dicen qué mejora y por qué, sin nombres del proyecto ni del cliente. Copiar `archivo`, `antes` y `despues` tal como los devolvió `revisar`.
7. Ejecutar `node <carpeta de la skill>/cambios-ginyu.js proponer <ruta>/propuesta.json` y mostrar al usuario lo que responda. Con GitHub CLI (`gh`) y sesión iniciada, crea un pull request (desde un fork en su cuenta si no puede escribir en el repositorio). Sin él, entrega un enlace para enviar la propuesta como issue: no decir que se envió. Con `--probar` solo comprueba que los cambios se aplican, sin enviar nada.
8. No volver a preguntar por los mismos cambios en la sesión.

Los cambios se proponen sobre `src/`, nunca sobre `dist/`. Proponer un cambio no lo agrega a Ginyu: solo el responsable de Ginyu puede aceptarlo, y el proyecto lo recibe con la próxima versión.
