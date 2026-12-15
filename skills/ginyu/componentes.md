# Componentes de Ginyu

Todas las clases llevan el prefijo `gyu-`.

## Layout

| Clase | Uso |
|---|---|
| `gyu-pagina` | Contenedor de la vista: columna flex de alto `100vh - 90px` (`--gyu-pagina-resta`). |
| `gyu-cabecera` | Cabecera azul marino con un `<h4>` y un `gyu-ruta`. |
| `gyu-ruta`, `gyu-ruta-sep` | Ruta de navegación blanca dentro de la cabecera, y su separador. |
| `gyu-cuerpo` | Caja gris que ocupa el resto de la página. |
| `gyu-pestana` | Contenido de una pestaña. |
| `gyu-panel`, `gyu-panel-tabs` | Panel y su variante para tabs. |
| `gyu-seccion` | Título de sección. |
| `gyu-separador` | Línea horizontal (`<hr>`). |
| `gyu-scroll` | Scrollbar fino. |
| `gyu-fila` | Columna en móvil, fila desde 768px. |
| `gyu-chip` | Cuadro de ícono de 38px. |

## Tarjetas y listados

`gyu-listado` (`-cabecera`, `-titulo`, `-acciones`, `-cuerpo`), `gyu-tarjeta` (`-titulo`, `-cuerpo`), `gyu-aviso` (`-icono`, `-texto`), `gyu-opcion` (`-info`, `-icono`, `-titulo`, `-subtitulo`), `gyu-tabla-caja`.

`gyu-aviso` ya mide `width: 100%`: no ponerle margen horizontal (genera scroll horizontal), solo `margin: 0 0 Npx`. `gyu-opcion` es la tarjeta con ícono, título, subtítulo y un `gyu-switch` a la derecha.

## Botones

| Eje | Clases |
|---|---|
| Estilo | `gyu-btn-solid`, `gyu-btn-outline`, `gyu-btn-subtle`, `gyu-btn-text`, `gyu-btn-link` |
| Theme | `gyu-theme-{primary, secondary, success, danger, warning, info, accent, inverse}` |
| Tamaño | `gyu-btn-xs`, `gyu-btn-sm`, `gyu-btn-lg` |
| Forma | `gyu-btn-icon` |

`gyu-btn` solo es una base con aspecto de solid primary. `gyu-theme-*` también colorea `gyu-badge`.

Variables por botón: `--gyu-btn-min-height`, `--gyu-btn-padding-x`, `--gyu-btn-font-size`, `--gyu-btn-border-radius`, `--gyu-btn-gap`, `--gyu-btn-disabled-opacity`.

## Datos

| Clase | Uso |
|---|---|
| `gyu-tabla`, `gyu-tabla-centro` | Tabla HTML para filas con controles (combos, botones). Receta en `componentes/tablas.md`. |
| `gyu-grilla` | Sobre el `<div>` de una jqxGrid. Variantes `gyu-grilla-sin-lineas`, `gyu-grilla-arbol`. |
| `gyu-vacio`, `-titulo`, `-desc` | Estado vacío de una grilla. |
| `gyu-buscar`, `gyu-buscar-icono`, `gyu-buscar-izq` | Buscador con ícono. |
| `gyu-conteo` | Contador de registros. |
| `gyu-badge` + `gyu-theme-*` | Etiqueta de estado. Solo texto, sin ícono; el theme sale del código del estado. |
| `gyu-archivo` + `-pdf`, `-xls`, `-doc`, `-img`, `-otros` | Ícono de tipo de archivo. |

## Formularios

| Clase | Uso |
|---|---|
| `gyu-input`, `gyu-select`, `gyu-textarea`, `gyu-label` | Controles. `gyu-input[type=date]` y `gyu-input[type=datetime-local]` abren el selector de fecha de Ginyu (el de fecha y hora añade hora y minutos); detalle en `componentes/fecha.md`. `gyu-input[type=time]` abre el selector de hora. `readonly` se ve igual que `disabled` (gris). Alto de 30px en `gyu-input`, `gyu-select`, `gyu-select-jqx`, el combo `gyuSeleccion`, `gyu-buscar` y `gyu-conteo`, definido por `--gyu-alto-input`. `gyu-btn-lg` también mide 30px, pero con letra y relleno mayores: no va junto a estos campos. |
| `gyu-select-jqx` | jqxDropDownButton con aspecto de select. |
| `gyu-check-lista`, `gyu-check`, `gyu-check-input`, `gyu-check-card`, `gyu-check-indicador` | Casillas tipo tarjeta. |
| `gyu-switch`, `gyu-switch-slider`, `gyu-switch-compact`, `gyu-switch-celda` | Interruptor. |
| `gyu-media-tabs`, `gyu-media-tab`, `gyu-media-tab-activo`, `gyu-dropzone` | Pestañas de medios y zona de subida. |

## Contenedores flotantes

| Clase | Uso |
|---|---|
| `gyu-modal` | Se agrega con `addClass` a un jqxWindow. `gyu-modal-titulo` para el título con ícono. |
| `gyu-sidebar-fondo`, `gyu-sidebar` (`-cabecera`, `-cuerpo`, `-fila`, `-pie`) | Panel lateral. Se abre con `gyu-sidebar-abierto`. |
| `gyu-menu`, `gyu-menu-item` | Menú de acciones. |
| `gyu-desplegable`, `gyu-desplegable-menu` | Menú que aparece en un solo movimiento desde arriba. |
| `gyu-tabs`, `gyu-tabs-linea`, `gyu-fade-in` | Estilo para jqxTabs. |
| `gyu-auth-error`, `gyu-auth-error-icono` | Pantalla de acceso denegado. Usa `gyu-dialogo-titulo` y `gyu-dialogo-texto` para el texto. |

## JS

| API | Qué hace |
|---|---|
| `Swalert.confirmDelete`, `.confirmInfo`, `.info`, `.error` | Diálogos. Devuelven una promesa con `isConfirmed`. Con `Swal.fire` directo, ver `componentes/dialogos.md`. Opciones: `title`, `text`, `confirmButtonText`, `cancelButtonText`. |
| `GinyuAlert` | Alias de `Swalert`. |
| `GinyuToast.success`, `.error`, `.warning`, `.info` | Avisos: `(mensaje, título)`. |
| `GinyuTabs.habilitar('#tabs')` | Línea deslizante y animación para jqxTabs. |
| `$(grilla).ginyuEmptyState({ badge, cardInfo, titulo, subtitulo, top })` | Estado vacío automático. `GinyuGrilla.actualizar(grilla)` lo vuelve a evaluar. |
| `$(grilla).ginyuActualizarEmptyState()` | Vuelve a evaluar el estado vacío de esa grilla. |
| `$(grilla).ginyuProtegerScrollbars()` | Evita seleccionar filas al arrastrar el scrollbar. |
| Opción `loader: '#boton'` en `$.ajax` | Bloquea el botón durante la petición. Más `textoCargando`, `spinner`, `liberarEnExito`. |

## Detalle por componente

Leer solo el archivo del componente que se va a usar. Estas clases y funciones no están arriba:

| Archivo | Clases y API |
|---|---|
| `componentes/calendario.md` | `gyu-calendario` y `gyu-calendario-*` (FullCalendar 1.6). |
| `componentes/seleccion.md` | `gyuSeleccion` (selector desplegable, `gyu-seleccion`) y `gyuAutocompletar`. |
| `componentes/fecha.md` | Campos `type="date"`, `datetime-local` y `time`, `gyuFecha`, `gyu-fecha`, `gyu-fecha-*`, `gyu-input-hora` y la receta del ícono de calendario. |
| `componentes/tablas.md` | Tabla con controles (`gyu-tabla`) y grilla jqxGrid que llena la pantalla. |
| `componentes/dialogos.md` | `gyu-dialogo`, `gyu-dialogo-*` y `gyu-toast-*`, para `Swal.fire` directo. |
| `componentes/nuevos.md` | Componentes agregados por propuestas. Si no está el que se busca arriba, mirar aquí. |

## Ayudantes de espaciado

`gyu-px-0`, `gyu-px-1`, `gyu-py-1`, `gyu-pb-1`, `gyu-pb-2`, `gyu-pb-3` (1, 2 y 3 rem).
