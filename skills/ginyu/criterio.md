# Criterio de diseño y movimiento

Reglas para lo que cada vista agrega por su cuenta (su `<style>`, su JS, su HTML) y para los componentes nuevos de Ginyu. Los componentes publicados de Ginyu se usan como vienen: si alguno incumple una de estas reglas, se avisa al usuario y no se sobrescribe en la vista.

Las reglas de `desarrollo.md` y `diseno.md` mandan sobre este archivo. Adaptado de las skills de Emil Kowalski (ver `CREDITOS.md`).

## Índice

1. ¿Debe animarse?
2. Curvas y duraciones
3. Cómo animar
4. Rendimiento
5. Accesibilidad y puntero
6. Varios elementos a la vez
7. Saltos de contenido
8. Datos del peor caso
9. Celular
10. Detalles
11. Revisar una animación

## 1. ¿Debe animarse?

Se decide antes de escribir código.

| Frecuencia de uso | Decisión |
|---|---|
| Atajos de teclado, acciones de 100 o más veces al día | Sin animación |
| Decenas de veces al día (hover, navegar listas) | Quitarla o dejarla casi imperceptible |
| Ocasional (modales, paneles, avisos) | Animación normal |
| Rara o primera vez (bienvenida, logro) | Puede tener un toque especial |

- Toda animación necesita un propósito: respuesta a una acción, mostrar de dónde viene algo, indicar un estado o evitar un cambio brusco. «Se ve bonito» no basta en algo que se ve seguido.
- Los datos que el usuario está leyendo o usando (grillas, montos, gráficos) no se mueven por adorno.
- En un sistema de gestión el movimiento es corto y sobrio. Ante la duda, no animar.
- Si el usuario pide una animación que no pasa este filtro, decírselo y proponer la alternativa sin movimiento.

## 2. Curvas y duraciones

| Situación | Curva |
|---|---|
| Algo entra o sale | `cubic-bezier(0.23, 1, 0.32, 1)` (ease-out fuerte) |
| Algo se mueve o transforma en pantalla | `cubic-bezier(0.77, 0, 0.175, 1)` (ease-in-out fuerte) |
| Panel lateral o cajón | `cubic-bezier(0.32, 0.72, 0, 1)` |
| Hover o cambio de color | `ease` |
| Movimiento constante (barra de progreso) | `linear` |

Nunca `ease-in` en la interfaz: arranca lento justo cuando el usuario está mirando.

| Elemento | Duración |
|---|---|
| Respuesta al presionar un botón | 100 a 160 ms |
| Tooltips y popovers pequeños | 125 a 200 ms |
| Desplegables y selectores | 150 a 250 ms |
| Modales y paneles | 200 a 500 ms |

Lo demás no pasa de 300 ms. La salida es más rápida que la entrada. Si el proyecto ya tiene sus variables de curva o duración, usarlas y no crear otras.

## 3. Cómo animar

- Nunca desde `scale(0)`: empezar en `scale(0.95)` con `opacity: 0`.
- Desplegables, menús y popovers crecen desde el control que los abre (`transform-origin`). Los modales son la excepción: van centrados.
- Botón presionado: `transform: scale(0.97)` en `:active`, entre 0.95 y 0.98.
- Lo que se puede disparar rápido (avisos, interruptores, abrir y cerrar) usa `transition`, no `@keyframes`: la transición se puede interrumpir y los keyframes vuelven a empezar.
- Acción deliberada lenta y respuesta rápida. Ejemplo: mantener presionado para confirmar dura 2 s con `linear` y al soltar vuelve en 200 ms.
- Lo que entra por un lado sale por el mismo lado.
- Preferir `translate` en porcentajes: se refieren al tamaño del propio elemento.
- Un cruce entre dos estados que se ve doble se puede suavizar con `filter: blur(2px)` durante la transición.
- Usar la herramienta más simple: `transition` de CSS, luego `@keyframes`, luego `element.animate()`. No instalar una librería para un fundido.

## 4. Rendimiento

- Animar `transform` y `opacity`. No animar `width`, `height`, `top`, `left`, `margin` ni `padding`. Excepciones: `clip-path` y la altura de un acordeón.
- Nunca `transition: all` ni `transition: 0.3s` sin propiedad: se nombran las propiedades.
- Para mover un elemento que se arrastra, cambiar su `transform` directamente, no una variable CSS del contenedor (recalcula todos los hijos).
- `blur()` animado: menos de 20 px.
- `will-change: transform` solo después de ver el salto o la caída de cuadros.
- Un movimiento que ocurre mientras la página carga datos va en CSS, no en JavaScript.

## 5. Accesibilidad y puntero

Van junto con la animación, no después.

```css
@media (prefers-reduced-motion: reduce) {
    /* quitar desplazamientos y escalas; los fundidos y cambios de color se mantienen */
}
@media (hover: hover) and (pointer: fine) {
    /* aquí van los :hover */
}
```

Movimiento reducido significa menos y más suave, no cero.

## 6. Varios elementos a la vez

- Una sola entrada por contenedor: si el panel entra deslizando, su contenido ya está ahí.
- Sin escalonado en menús, filas, pestañas ni en nada que se use muchas veces al día.
- Si se escalona (momentos poco frecuentes): 30 a 80 ms entre elementos, retrasos no uniformes y menos de 300 ms en total.
- Lo que está visible ya se puede pulsar: una animación nunca bloquea.
- Al cerrar, todo sale junto y más rápido que al entrar.

## 7. Saltos de contenido

El contenido no se mueve si el usuario no lo movió.

- Reservar el espacio antes de que lleguen datos, imágenes o avisos: `width` y `height` en las imágenes, alto mínimo en contenedores que se llenan por AJAX.
- Un mensaje de validación no debe empujar el botón que se va a pulsar.
- Un botón que cambia de texto (Guardar, Guardando…) mantiene su ancho.
- Números que cambian: `font-variant-numeric: tabular-nums`.
- El hover no cambia el peso de la letra ni agrega bordes que muevan lo de al lado.
- No se tapa el salto ocultando, demorando o fundiendo el contenido: se corrige la causa.

## 8. Datos del peor caso

Antes de entregar una vista, revisar cada valor que muestra con datos reales difíciles:

| Caso | Corrección usual |
|---|---|
| Nombre o razón social muy larga | `min-width: 0` en la columna de texto; decidir si corta o baja de línea |
| Correo o URL sin espacios | `overflow-wrap: anywhere` |
| Ícono o avatar aplastado | `flex-shrink: 0` |
| Botón o menú empujado fuera | `flex-shrink: 0` en la acción |
| Texto cortado con `…` | Dar forma de ver el texto completo (`title`) |
| Montos, números y fechas | Nunca cortarlos |
| 0, 1 y miles de registros | Estado vacío, singular correcto, paginación |
| Campo opcional vacío | Omitir la línea, sin guiones huérfanos |

Usar valores creíbles o el límite real del campo en la base de datos, no texto sin sentido. Cuando haya más de una solución válida, preguntar al usuario.

## 9. Celular

Cuando la vista se use en celular:

| Síntoma | Solución |
|---|---|
| El hover se queda pegado al tocar | `@media (hover: hover) and (pointer: fine)` |
| El alto queda mal por la barra del navegador | `100dvh` |
| La página hace zoom al tocar un campo | Letra de 16 px en campos con `@media (pointer: coarse)` |
| El toque se siente lento | `:active` visible y `touch-action: manipulation` |
| El scroll de un panel arrastra la página | `overscroll-behavior: contain` |
| Contenido bajo el notch | `viewport-fit=cover` y `env(safe-area-inset-*)` |
| Mantener presionado selecciona el texto de un botón | `user-select: none` solo en controles |

Nunca desactivar el zoom (`user-scalable=no`, `maximum-scale=1`). Estos problemas no aparecen en el emulador del navegador: decir al usuario qué falta probar en un teléfono real.

## 10. Detalles

- Interlineado ajustado y `letter-spacing: -0.02em` solo en títulos grandes.
- Texto corrido: `max-width: 65ch`.
- Fechas de más de una semana: mostrar la fecha, no «hace 340 días».
- Plurales correctos: «1 miembro», no «1 miembros».
- Respuesta inmediata: el cambio se ve al presionar, no al soltar ni cuando responde el servidor.

## 11. Revisar una animación

Cuando el usuario pida revisar animaciones, entregar una tabla `| Antes | Después | Por qué |`, una fila por hallazgo, con `archivo:línea`. Buscar: `transition: all`, `scale(0)`, `ease-in`, duraciones de más de 300 ms fuera de modales y paneles, animación en acciones de teclado, `transform-origin: center` en desplegables, `:hover` con movimiento sin media query y falta de `prefers-reduced-motion`. La mejor corrección suele ser, en este orden: quitar la animación, reducirla, cambiar la curva, hacerla interrumpible.

Lo que solo se juzga viendo (la sensación de la curva, un escalonado) se dice así: probar a 2 a 5 veces la duración en el panel Animations de DevTools.
