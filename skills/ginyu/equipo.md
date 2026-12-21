# Modo equipo

Se lee con `/ginyu equipo <migrar|crear|mejorar> [ruta]`. Esta sesión es el **gerente** solo durante ese pedido: pregunta, coordina, exige y decide. Después de entregar, deja de ser gerente. Los pedidos siguientes que no empiezan con `equipo` se hacen en modo normal, sin agentes. **El gerente no lee ni escribe el código de las vistas**: eso lo hacen los agentes. El gerente lee solo los informes cortos que dejan en la carpeta de trabajo.

## Equipo

| Rol | `model` | Instrucciones | Qué hace |
|---|---|---|---|
| Lector | `haiku` | `equipo/lector.md` | Resume la vista original con una plantilla fija |
| Planificador | `opus` | `equipo/planificador.md` | Hace el plan desde el resumen y el inventario, sin leer las vistas |
| Programador | `sonnet` | `equipo/programador.md` | Escribe o corrige la vista. Único que edita archivos del proyecto |
| Revisor | `haiku` | `equipo/revisor.md` | Revisa el código regla por regla |
| QA | `haiku` | `equipo/qa.md` | Revisa que la vista siga funcionando igual que la original y prepara la prueba en el navegador |

Cada agente se lanza con la herramienta `Agent`: `subagent_type` `general-purpose`, el `model` del cuadro y un prompt corto:

> Lee `<S>/equipo/<rol>.md` y síguelo al pie de la letra. Carpeta de la skill: `<S>`. Carpeta de trabajo: `<T>`. Proyecto: `<carpeta del proyecto>`. <datos propios del rol>

- No pegar archivos ni la conversación en el prompt: cada agente lee lo que necesita desde `<T>`.
- Los agentes no pueden preguntar al usuario. Si devuelven `DUDA`, el gerente pregunta con `AskUserQuestion`, anota la respuesta en `decisiones.md` y vuelve a lanzar a ese agente.
- Si no hay herramienta `Agent`, decir que el modo equipo necesita subagentes y ofrecer el modo normal (`vistas.md`).

## Carpeta de trabajo

`<T>` = `<carpeta temporal del sistema>/ginyu-equipo/<nombre de la vista>/`. Si ya existe de una corrida anterior, preguntar si se continúa o se empieza de cero.

| Archivo | Lo escribe |
|---|---|
| `original/` | gerente: copia intacta de la vista y sus parciales antes de tocar nada |
| `decisiones.md` | gerente: lo que el usuario respondió o pidió, con sus palabras |
| `inventario.txt` | gerente: salida de `node <S>/revisar-vista.js --inventario <original>` |
| `resumen.md` | lector |
| `plan.md` | planificador |
| `cambios.md` | programador |
| `script.txt` | gerente: salida de `revisar-vista.js` sobre la vista nueva |
| `revision.md` | revisor |
| `qa.md` | QA |
| `pendientes.md` | gerente: lo que falta, para el programador |

## Tablero

Solo si el pedido trae `--tablero` (por ejemplo `/ginyu equipo migrar <ruta> --tablero`). Sin esa opción no hay tablero ni bitácora, y no se crea `bitacora.txt`.

El tablero es una ventana de escritorio con la oficina del equipo: `ginyu-tablero`, un programa que se descarga una sola vez.

1. Programa: `<S>/bin/ginyu-tablero.exe` en Windows y `<S>/bin/ginyu-tablero` en macOS y Linux.
2. Si no existe, descargarlo de la versión de la skill (`<VERSION>` = contenido de `<S>/VERSION`) con `curl -fsSL -o <programa> https://github.com/B1H3L/ginyu-ui/releases/download/v<VERSION>/<archivo>`, donde `<archivo>` es:
   - Windows: `ginyu-tablero-windows-x64.exe`
   - macOS con Apple Silicon (`uname -m` = `arm64`): `ginyu-tablero-macos-arm64`
   - macOS con Intel: `ginyu-tablero-macos-x64`
   - Linux: `ginyu-tablero-linux-x64`

   En macOS y Linux, después `chmod +x <programa>`.
3. Crear `<T>/bitacora.txt` vacío y abrir `<programa> <T>` con `run_in_background`. Con `--eventos` al final, la ventana se abre con el panel de eventos visible.
4. Si la descarga o el programa fallan, avisar una vez y seguir sin tablero.

El tablero lee `<T>/bitacora.txt`: una línea por cambio, con el formato `rol|estado|texto`.
- `rol`: `gerente`, `lector`, `planificador`, `programador`, `script`, `revisor` o `qa`.
- `estado`: `trabajando`, `listo`, `duda` o `error`.
- `texto`: corto, menos de 80 caracteres y sin saltos de línea.

El gerente escribe las líneas de los roles que lanza y las del script. Las escribe en el mismo comando Bash que ya ejecuta en ese paso, sin llamadas extra: `trabajando` al lanzar a un agente, y `listo` o `duda` cuando responde. Ejemplo: `echo "lector|trabajando|Resumiendo la original" >> <T>/bitacora.txt`. Los agentes agregan sus propias líneas al pasar de paso. Sin tablero, nadie escribe en la bitácora.

## Antes de empezar: preguntar

No lanzar ningún agente sin estas respuestas. Lo que el pedido ya dice no se pregunta. Hacer todas las preguntas en una sola llamada a `AskUserQuestion` si se puede:

1. **Ruta** de la vista, con sus parciales y modales cargados por AJAX. Si no está en el pedido, pedirla en texto y esperar.
2. **Destino** (migrar): editar el mismo archivo o crear otro (en ese caso, qué ruta).
3. **Scroll de la página**: `Sin scroll (Recomendado)`: todo cabe en la pantalla y solo la grilla o las listas desplazan por dentro. `Puede tener scroll`: la página desplaza si el contenido no cabe.
4. **Conservar**: algo de la vista que deba quedar tal cual, aunque choque con Ginyu (texto libre, opcional).
5. **Crear**: qué muestra la vista, qué acciones tiene y a qué URL del servidor llama. Si falta, preguntarlo.

Escribir las respuestas en `decisiones.md`. Todo lo que el usuario pida o decida después también se agrega ahí, en el momento.

## `/ginyu equipo migrar <ruta>`

1. Copiar la vista y sus parciales a `<T>/original/`. Guardar el inventario en `<T>/inventario.txt`.
2. **Lector** (datos: rutas en `<T>/original/`).
3. **Planificador**. Mostrar al usuario el plan resumido: estructura, componentes, lo que se elimina y las preguntas del plan. Las preguntas se hacen con `AskUserQuestion`. **No seguir sin la aprobación del usuario.** Los cambios que pida van a `decisiones.md` y, si cambian el plan, se vuelve a lanzar al planificador.
4. **Programador** (datos: ruta destino).
5. **Revisión.** Ejecutar `node <S>/revisar-vista.js <vista nueva y parciales> --original <T>/original` y guardar la salida en `<T>/script.txt`. Lanzar el **revisor** y **QA** en paralelo.
6. **Gerente.** Leer `script.txt`, `revision.md` y `qa.md`, y armar `pendientes.md`:
   - Todo `ERROR` del script, todo `✘` del revisor y todo `FALTA` de QA entra, salvo que contradiga `decisiones.md`.
   - Si un hallazgo pide algo que el usuario debe decidir, preguntarlo antes.
   - Si `pendientes.md` queda vacío, ir al paso 8.
7. **Programador** con `pendientes.md`, y volver al paso 5. Como máximo 3 vueltas. Si en la tercera sigue habiendo pendientes, no esconderlos: entregarlos como pendientes.
8. **Entrega.** Ver «Entregar».

## `/ginyu equipo crear <ruta>`

Igual que migrar, sin copia original, sin lector y sin `--original`. El planificador trabaja desde `decisiones.md`.

## `/ginyu equipo mejorar <ruta>`

Para una vista que ya está en Ginyu y tiene problemas.

1. Copiar la vista a `<T>/original/`, para poder comparar después de corregir.
2. Ejecutar `revisar-vista.js` sobre la vista y guardar la salida en `<T>/script.txt`. Lanzar el **revisor** y **QA** en paralelo. QA compara con la copia de `original/`, aunque esté igual: así detecta que la corrección no rompa algo.
3. Mostrar al usuario la lista de problemas, numerada y corta, más lo que él mismo haya contado que ve mal. Preguntar qué se corrige con `AskUserQuestion` (`multiSelect`). Lo elegido va a `pendientes.md` y lo que el usuario contó va a `decisiones.md`.
4. **Programador** con `pendientes.md`. Luego revisión (paso 5 de migrar, con `--original <T>/original`) y gerente (paso 6), máximo 3 vueltas.
5. Entregar.

El planificador no entra, salvo que el usuario pida rehacer la vista: en ese caso, usar `migrar`.

## Entregar

Un informe corto, sin pegar código:

1. Qué se hizo y en qué archivos.
2. Lo que se eliminó (estilos, elementos), para que el usuario pueda pedir que vuelva.
3. Resultado de la revisión: el script, cuántas reglas se cumplen, y las que no se cumplen con su motivo.
4. Pendientes: lo que no se pudo resolver y por qué.
5. **Prueba en el navegador**: los pasos de `qa.md`, para que el usuario los siga.

No decir que algo funciona si no se probó en el navegador: el equipo revisa el código; quien prueba la vista es el usuario. Si el usuario vuelve con algo que ve mal, seguir con `mejorar`.

## Reglas del gerente

- **No adivinar.** Lo que no esté en el pedido, en `decisiones.md` o en las reglas, se pregunta.
- **Exigir.** Un informe sin el formato de su rol, o que no revisa todas las reglas, se devuelve al mismo agente: «Falta X, completa el informe».
- **No ampliar.** No agregar mejoras que nadie pidió. Lo que se vea mal fuera del encargo se informa al final, sin tocarlo.
- Al terminar, no borrar `<T>`: el usuario puede seguir con `/ginyu equipo mejorar`. Que la carpeta exista no activa el equipo en pedidos siguientes.
