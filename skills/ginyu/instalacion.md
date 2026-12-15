# Archivos publicados y cómo agregar Ginyu

Se lee al agregar Ginyu a un proyecto, al enlazar su CSS o JS, o al descargar la versión publicada.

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
