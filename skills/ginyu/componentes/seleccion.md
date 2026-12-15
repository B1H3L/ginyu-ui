# Selector desplegable y autocompletado

Selector desplegable (`gyuSeleccion`) y autocompletado (`gyuAutocompletar`). Clases con prefijo `gyu-`; índice general en `../componentes.md`.

## Selector desplegable

Sustituye un `<select>` por un panel con buscador. Con `multiple` agrega casillas y las acciones Todos y Limpiar.

```js
$('#estado').gyuSeleccion({ placeholder: 'Todos', ancho: '260px' });
```

Opciones: `placeholder`, `ancho`, `textoTodos`, `textoSeleccionados` (`{count}`), `maxItemsRotulo`, `buscadorPlaceholder`, `umbralBuscador`. Dispara `change` en el `<select>`. El `<select>` oculto sigue siendo la fuente: si cambias opciones, valor (`val()`) o `disabled` por código, llama `$('#estado').trigger('gyu.actualizar')`. Tras un reset de formulario hazlo dentro de un `setTimeout`. Imagen por opción: `<option data-imagen="url">`.

El panel mide siempre lo mismo que el combo (sin `min-width`) y, al abrirse, se dibuja en `body` con posición fija: se muestra por encima de modales y sidebars sin recortarse, se abre hacia arriba si abajo no cabe y se cierra solo si el combo se oculta o se quita del DOM. Si el código oculta o muestra el `<select>` (`.hide()`, `.show()`), no sirve: el combo es el `div.gyu-seleccion` que lo envuelve. Envolver el `<select>` en un `div` propio y alternar ese `div`. Si el `<select>` lleva `<option value="">Seleccionar</option>` y además `placeholder`, el texto sale duplicado: dejar solo el `placeholder`, o la opción vacía si el valor vacío debe poder elegirse.

## Autocompletado

Lista de sugerencias bajo un input, con el estilo del selector desplegable. No necesita jQuery UI.

```js
$('#buscar').gyuAutocompletar({
    origen: libros,
    campoTexto: 'titulo',
    campoDetalle: 'autor',
    alSeleccionar: function (libro) { abrir(libro.id); }
});
```

`origen` es un arreglo (de textos u objetos; filtra sin distinguir tildes por texto y detalle) o una función `(termino, responder)` para buscar en el servidor; `responder` recibe el arreglo. Opciones: `campoTexto` (`texto`), `campoDetalle` (`detalle`), `campoImagen` (`imagen`), `imagenRespaldo`, `minimo` (1), `espera` (100 ms), `limite` (50 sugerencias), `clase` (clase extra del panel) y `alSeleccionar(item)`. Escapa el texto de los datos. El panel mide lo mismo que el input y se dibuja en `body`. Teclado: flechas, Enter y Escape; Enter sobre una sugerencia cancela el evento (`event.isDefaultPrevented()`). `.gyuAutocompletar('cerrar')` lo cierra. La imagen mide 32×32; se cambia con `--gyu-ac-imagen-ancho` y `--gyu-ac-imagen-alto` en la clase pasada en `clase`.
