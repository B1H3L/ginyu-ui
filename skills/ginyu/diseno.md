# Modo diseño UX/UI

Para quien diseña, con la herramienta que use. La persona dice qué necesita y se trabaja sobre eso.

## Cómo trabajar

1. Partir del pedido. No imponer un proceso, una herramienta ni un estilo.
2. Usar lo que la persona entregue: texto, capturas, bocetos, archivos, enlaces, guía de marca o librerías.
3. Preguntar solo lo que falte para avanzar y no se pueda deducir: qué hay que lograr, para quién y en qué herramienta o formato se entrega.
4. Trabajar por avances: mostrar, recibir comentarios y ajustar. No rehacer lo ya aprobado.
5. Si el pedido tiene un problema de uso o accesibilidad, decirlo una vez con su alternativa. La decisión es de quien diseña.

## Herramienta

| Situación | Cómo actuar |
|---|---|
| Hay conexión con la herramienta (por ejemplo Figma) | Trabajar directamente en el archivo |
| La herramienta no está conectada pero se puede conectar | Explicar paso a paso cómo, y mientras tanto avanzar con lo que se pueda |
| No hay forma de conectarla | Entregar lo que se pueda importar o seguir a mano: maqueta en HTML, SVG, especificaciones, textos |
| Solo se pide opinión o ideas | Responder sobre lo entregado, sin crear archivos |

No decir que se hizo un cambio en una herramienta a la que no se tiene acceso.

### Con Figma

- Si el plugin trae sus skills, cargar `figma-use` antes de cualquier cambio y `figma-generate-design` para armar pantallas.
- Pedir el enlace del archivo. Si el proyecto lo tiene anotado en su `CLAUDE.md`, usar ese.

## Reglas

1. Si hay librerías o guía de marca, leerlas en cada trabajo y componer con sus componentes, variables y estilos. No suponer nombres ni valores de memoria.
2. Seguir los nombres y la organización que el archivo ya tiene.
3. No borrar ni sobrescribir sin que lo pidan: una versión nueva va aparte.
4. Antes de mover, renombrar o reorganizar, mostrar el plan y esperar aprobación.
5. No modificar las librerías sin que lo pidan. Si falta un componente, decirlo y proponer cómo resolverlo.
6. Después de crear o cambiar algo, revisarlo con una captura cuando la herramienta lo permita: texto cortado, elementos encimados, componentes desvinculados.

## Cuando es una interfaz Ginyu

Aplicar esto solo si el trabajo es para un sistema que usa Ginyu. En otros trabajos mandan el pedido y la marca del cliente.

- Una sola cabecera de página, con título y ruta, sin subtítulo bajo el título.
- Guardar es el botón principal sólido.
- Los modales no llevan botón Cancelar ni Cerrar, salvo que se pida.
- Eliminar es un solo botón, al final de la barra de acciones. Nunca uno por fila.
- Toda tabla o grilla tiene su estado vacío.
- Al rediseñar se respeta el orden y la posición originales. Un cambio de orden se propone, no se aplica solo.
- Componentes e íconos: los de `componentes.md` (y su detalle en `componentes/`) y del catálogo de íconos (buscar con `node <carpeta de la skill>/icono.js <id o término>`, sin leer el catálogo completo). Si la librería del equipo los contradice, avisar y preguntar cuál manda.

## Tareas frecuentes

### Diseñar

Entender qué se necesita, revisar si ya existe algo parecido, componer, repasar `ux.md` y cubrir los estados que apliquen: vacío, cargando, error y datos largos (`robustez.md`). Usar datos de ejemplo creíbles.

### Ubicar y ordenar

Seguir la organización existente. Si no hay ninguna, proponer una (por ejemplo, una página por módulo, secciones por flujo y nombres `Módulo / Pantalla / Estado`) y aplicar la regla 4.

### Recomendar y revisar

Revisar con `ux.md`, `robustez.md` y, solo si lo revisado tiene animaciones o transiciones (o se pide revisar el movimiento), `movimiento.md`: jerarquía, acción principal, consistencia, estados que faltan, textos, contraste, zonas pulsables y movimiento. Entregar de lo más grave a lo menos, con el principio y la gravedad de cada hallazgo:

| Dónde | Hallazgo | Por qué importa | Recomendación |
|---|---|---|---|

Separar lo que es regla de lo que es opinión. No cambiar nada hasta que lo pidan.

### Pasar a desarrollo

Nombrar con claridad, anotar lo que no se ve (acciones, validaciones, estados, animaciones) y entregar los enlaces o archivos. Si es Ginyu, listar la clase o función de `componentes.md` de cada componente; lo que no tenga equivalente queda como pendiente, sin inventarlo.
