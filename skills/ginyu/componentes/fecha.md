# Fechas y horas

Campos de fecha, fecha y hora, y hora (`gyuFecha`), con la receta del ícono de calendario. Clases con prefijo `gyu-`; índice general en `../componentes.md`.

## Receta: campo de fecha con ícono de calendario

El ícono se define una sola vez por página y se referencia con `<use>`.

```html
<svg width="0" height="0" style="position:absolute;" aria-hidden="true">
    <symbol id="icoCalendario" viewBox="0 0 22 21">
        <path d="M15.75 12.25C16.3023 12.25 16.75 11.8023 16.75 11.25C16.75 10.6977 16.3023 10.25 15.75 10.25C15.1977 10.25 14.75 10.6977 14.75 11.25C14.75 11.8023 15.1977 12.25 15.75 12.25Z" fill="#89909B"/>
        <path d="M15.75 16.25C16.3023 16.25 16.75 15.8023 16.75 15.25C16.75 14.6977 16.3023 14.25 15.75 14.25C15.1977 14.25 14.75 14.6977 14.75 15.25C14.75 15.8023 15.1977 16.25 15.75 16.25Z" fill="#89909B"/>
        <path d="M11.75 11.25C11.75 11.8023 11.3023 12.25 10.75 12.25C10.1977 12.25 9.75 11.8023 9.75 11.25C9.75 10.6977 10.1977 10.25 10.75 10.25C11.3023 10.25 11.75 10.6977 11.75 11.25Z" fill="#89909B"/>
        <path d="M11.75 15.25C11.75 15.8023 11.3023 16.25 10.75 16.25C10.1977 16.25 9.75 15.8023 9.75 15.25C9.75 14.6977 10.1977 14.25 10.75 14.25C11.3023 14.25 11.75 14.6977 11.75 15.25Z" fill="#89909B"/>
        <path d="M5.75 12.25C6.30229 12.25 6.75 11.8023 6.75 11.25C6.75 10.6977 6.30229 10.25 5.75 10.25C5.19772 10.25 4.75 10.6977 4.75 11.25C4.75 11.8023 5.19772 12.25 5.75 12.25Z" fill="#89909B"/>
        <path d="M5.75 16.25C6.30229 16.25 6.75 15.8023 6.75 15.25C6.75 14.6977 6.30229 14.25 5.75 14.25C5.19772 14.25 4.75 14.6977 4.75 15.25C4.75 15.8023 5.19772 16.25 5.75 16.25Z" fill="#89909B"/>
        <path fill-rule="evenodd" clip-rule="evenodd" d="M5.75 0C6.16421 0 6.5 0.33579 6.5 0.75V1.51272C7.162 1.49999 7.89133 1.49999 8.69346 1.5H12.8064C13.6086 1.49999 14.338 1.49999 15 1.51272V0.75C15 0.33579 15.3358 0 15.75 0C16.1642 0 16.5 0.33579 16.5 0.75V1.57709C16.7599 1.59691 17.0061 1.62182 17.239 1.65313C18.4114 1.81076 19.3604 2.14288 20.1088 2.89124C20.8571 3.63961 21.1892 4.58855 21.3469 5.76098C21.5 6.90018 21.5 8.3558 21.5 10.1935V12.3064C21.5 14.1441 21.5 15.5998 21.3469 16.739C21.1892 17.9114 20.8571 18.8604 20.1088 19.6088C19.3604 20.3571 18.4114 20.6892 17.239 20.8469C16.0998 21 14.6442 21 12.8065 21H8.69359C6.85585 21 5.40018 21 4.26098 20.8469C3.08856 20.6892 2.13961 20.3571 1.39124 19.6088C0.64288 18.8604 0.31076 17.9114 0.15314 16.739C-2.96086e-05 15.5998 -1.95468e-05 14.1442 4.53202e-07 12.3064V10.1936C-1.95468e-05 8.3558 -2.96086e-05 6.90019 0.15314 5.76098C0.31076 4.58855 0.64288 3.63961 1.39124 2.89124C2.13961 2.14288 3.08856 1.81076 4.26098 1.65313C4.4939 1.62182 4.74006 1.59691 5 1.57709V0.75C5 0.33579 5.33579 0 5.75 0ZM4.46085 3.13976C3.45476 3.27502 2.87511 3.52869 2.4519 3.9519C2.02869 4.37511 1.77502 4.95476 1.63976 5.96085C1.61685 6.13123 1.5977 6.31061 1.58168 6.5H19.9183C19.9023 6.31061 19.8831 6.13124 19.8602 5.96085C19.725 4.95476 19.4713 4.37511 19.0481 3.9519C18.6249 3.52869 18.0452 3.27502 17.0392 3.13976C16.0115 3.00159 14.6568 3 12.75 3H8.75C6.84318 3 5.48851 3.00159 4.46085 3.13976ZM1.5 10.25C1.5 9.396 1.50032 8.6527 1.51309 8H19.9869C19.9997 8.6527 20 9.396 20 10.25V12.25C20 14.1568 19.9984 15.5115 19.8602 16.5392C19.725 17.5452 19.4713 18.1249 19.0481 18.5481C18.6249 18.9713 18.0452 19.225 17.0392 19.3602C16.0115 19.4984 14.6568 19.5 12.75 19.5H8.75C6.84318 19.5 5.48851 19.4984 4.46085 19.3602C3.45476 19.225 2.87511 18.9713 2.4519 18.5481C2.02869 18.1249 1.77502 17.5452 1.63976 16.5392C1.50159 15.5115 1.5 14.1568 1.5 12.25V10.25Z" fill="#89909B"/>
    </symbol>
</svg>

<div style="position: relative;">
    <input type="date" id="fecha" class="gyu-input" style="padding-right: 42px;">
    <svg style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); width: 18px; height: 17px; pointer-events: none;"><use href="#icoCalendario"></use></svg>
</div>
```

Todo `<input type="date" class="gyu-input">` usa el selector de fecha de Ginyu (siguiente sección) sin escribir nada más: el JS lo activa al cargar la página y también en el contenido que se inserte después (modales por AJAX).

## Selector de fecha

Calendario desplegable propio. Sustituye al selector nativo de `type="date"`. El valor del input siempre es `yyyy-mm-dd` y al elegir un día se dispara `change`.

| Clase | Uso |
|---|---|
| `gyu-fecha` | Calendario flotante. Lo arma el JS y lo agrega al `body`. |
| `gyu-fecha-compacto` | Variante de 270px, más pequeña (el normal mide 300px). |
| `gyu-fecha-arriba` | Se agrega cuando abre hacia arriba. |
| `gyu-fecha-encabezado`, `gyu-fecha-nav`, `gyu-fecha-titulo` (`-mes`, `-anio`) | Cabecera con mes, año y flechas. Clic en el título: vista de años (flechas de 12 en 12), luego de meses, luego vuelve a días. |
| `gyu-fecha-periodos`, `gyu-fecha-periodo` (`gyu-fecha-anio`, `gyu-fecha-mes`) | Cuadrícula de 3 columnas con años o meses, y cada opción. `gyu-activo` en el título mientras está abierta. |
| `gyu-fecha-dias-semana`, `gyu-fecha-dia-semana` | Fila de días de la semana. |
| `gyu-fecha-cuadricula`, `gyu-fecha-dia` | Cuadrícula y cada día. |
| `gyu-fecha-dia-fuera`, `gyu-fecha-dia-hoy`, `gyu-seleccionado` | Día de otro mes, día actual y día elegido. |
| `gyu-fecha-pie` | Pie con los botones Hoy y Cerrar (`gyu-btn-solid` y `gyu-btn-subtle`). |
| `gyu-fecha-solo-hora` | Selector de `type="time"`: dos casilleros pequeños de hora y minutos, sin botones. |
| `gyu-input-hora` | La agrega el JS al input de hora y le pone el ícono de reloj. |

Las clases las genera el plugin; no se escriben a mano.

```html
<input type="date" id="fecha" class="gyu-input">
<input type="time" id="hora" class="gyu-input">
```

Un `<input type="time" class="gyu-input">` también se activa solo. El valor es `hh:mm` en 24 horas, se escribe con los casilleros o en el propio input, se aplica al momento y dispara `change`. Se cierra al hacer clic fuera o con Enter o Escape. El ícono de reloj lo pone el CSS: no hace falta agregar un SVG.

Un `<input type="date" class="gyu-input">` se activa solo, con la fecha en `yyyy-mm-dd`, respetando sus atributos `min`, `max`, `readonly` y `disabled`. Con `data-gyu-fecha` (en un `type="text"`) se activa al primer clic o foco; `data-gyu-fecha="compact"` da la variante compacta. Para pasar opciones:

```js
$('#fecha').gyuFecha({ size: 'compact', placement: 'auto', firstDay: 1, onSelect: function (texto, fecha) {} });
$('#fecha').gyuFecha('open' | 'close' | 'prevMonth' | 'nextMonth' | 'destroy');
```

Opciones: `size` (`normal` | `compact`), `placement` (`auto` | `top` | `bottom`), `firstDay` (0 = domingo), `closeOnSelect`, `todayText`, `closeText`, `prevText`, `nextText`, `monthsFull`, `weekdaysShort`, `onSelect`, `min`, `max` (objetos `Date`). Al activarse, el plugin pasa el input de `type="date"` o `type="datetime-local"` a `text`. Con `datetime-local` el popover añade casilleros de hora y minutos (flechas ↑ ↓ para ajustar), "Hoy" pasa a "Ahora", "Cerrar" a "Aceptar", no se cierra al elegir día, el valor queda `yyyy-mm-ddThh:mm` y `min`/`max` solo filtran por día. Para leer el valor: `$('#fecha').val()` (`yyyy-mm-dd`, vacío si no hay fecha). Se cierra con Escape, clic fuera, Cerrar o al elegir.
