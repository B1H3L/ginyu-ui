# Diálogos y avisos

Clases de `Swalert`, `Swal.fire` directo y `GinyuToast`. Clases con prefijo `gyu-`; índice general en `../componentes.md`.

## Clases de diálogos y avisos

Las genera `Swalert` y `GinyuToast`; no se escriben a mano. Solo se usan cuando se llama a `Swal.fire` directo (cuenta regresiva, formulario con `preConfirm`).

| Clase | Uso |
|---|---|
| `gyu-dialogo-fondo`, `gyu-dialogo`, `gyu-dialogo-cerrar` | Contenedor, ventana y botón cerrar. |
| `gyu-dialogo-cuerpo` | Contenido: `gyu-dialogo-icono` (`-primary`), `gyu-dialogo-titulo`, `gyu-dialogo-texto`. |
| `gyu-dialogo-acciones` (`-completo`) | Fila de botones. |
| `gyu-toast-success`, `gyu-toast-danger`, `gyu-toast-warning` | Avisos de `GinyuToast`. |

```js
Swal.fire({
    html: '<div class="gyu-dialogo-cuerpo"><h3 class="gyu-dialogo-titulo">Título</h3><p class="gyu-dialogo-texto">Texto</p></div>',
    showCancelButton: true,
    reverseButtons: true,
    buttonsStyling: false,
    customClass: {
        container: 'gyu-dialogo-fondo',
        popup: 'gyu-dialogo',
        confirmButton: 'gyu-btn-solid gyu-btn-lg',
        cancelButton: 'gyu-btn-outline gyu-theme-secondary gyu-btn-lg',
        actions: 'gyu-dialogo-acciones',
        closeButton: 'gyu-dialogo-cerrar'
    }
});
```
