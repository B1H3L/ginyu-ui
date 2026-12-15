# Tablas y grillas

Tabla HTML con controles y grilla jqxGrid que llena la pantalla. Clases con prefijo `gyu-`; índice general en `../componentes.md`.

## Receta: tabla con controles

Para listados editables que no caben en una jqxGrid. El contenedor lleva `gyu-tabla` y define su alto; la cabecera queda fija y solo hay scroll vertical. En las celdas, `<strong>` es el texto principal y `<small>` la línea de apoyo. La fila marcada lleva `gyu-seleccionado`. Sin filas, mostrar `gyu-vacio` en lugar de la tabla.

```html
<div class="gyu-tabla gyu-scroll" style="max-height: 360px;">
    <table>
        <thead>
            <tr>
                <th class="gyu-tabla-centro" style="width: 48px;"><input type="checkbox" aria-label="Todos"></th>
                <th>Empleado</th>
                <th style="width: 30%;">Supervisor</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td class="gyu-tabla-centro"><input type="checkbox"></td>
                <td><strong>Nombre del empleado</strong><small>E000001 · Profesor</small></td>
                <td><select class="gyu-select"></select></td>
            </tr>
        </tbody>
    </table>
</div>
```

## Receta: grilla que llena la pantalla

La altura de la jqxGrid sigue al espacio libre con un `ResizeObserver`.

```html
<div class="gyu-cuerpo">
    <div id="contenedorGrilla" style="position: relative; flex: 1 1 0; min-height: 300px;">
        <div id="grilla" class="gyu-grilla"></div>
    </div>
</div>
```

```js
$('#grilla').jqxGrid({ width: '100%', height: 300, /* ... */ });

var $contenedor = $('#contenedorGrilla');
function ajustar() {
    var alto = Math.floor($contenedor.height());
    if (alto > 0) $('#grilla').jqxGrid({ height: alto });
}
new ResizeObserver(ajustar).observe($contenedor[0]);
ajustar();

$('#grilla').ginyuEmptyState({ titulo: 'No hay datos para mostrar', subtitulo: 'Sin resultados.', top: 70 });
```

`top` es el alto de la cabecera de la grilla (70 sin fila de filtros, unos 100 con ella).
