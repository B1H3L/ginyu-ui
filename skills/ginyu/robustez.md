# Robustez de la vista

Reglas de acabado para lo que cada vista agrega por su cuenta (su `<style>`, su HTML) y para los componentes nuevos de Ginyu. Los componentes publicados se usan como vienen: si alguno incumple una, se avisa al usuario y no se sobrescribe en la vista. Adaptado de las skills de Emil Kowalski (ver `CREDITOS.md`).

## 1. Saltos de contenido

El contenido no se mueve si el usuario no lo movió.

- Reservar el espacio antes de que lleguen datos, imágenes o avisos: `width` y `height` en las imágenes, alto mínimo en contenedores que se llenan por AJAX.
- Un mensaje de validación no debe empujar el botón que se va a pulsar.
- Un botón que cambia de texto (Guardar, Guardando…) mantiene su ancho.
- Números que cambian: `font-variant-numeric: tabular-nums`.
- El hover no cambia el peso de la letra ni agrega bordes que muevan lo de al lado.
- No se tapa el salto ocultando, demorando o fundiendo el contenido: se corrige la causa.

## 2. Datos del peor caso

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

## 3. Celular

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

## 4. Detalles

- Interlineado ajustado y `letter-spacing: -0.02em` solo en títulos grandes.
- Texto corrido: `max-width: 65ch`.
- Fechas de más de una semana: mostrar la fecha, no «hace 340 días».
- Plurales correctos: «1 miembro», no «1 miembros».
- Respuesta inmediata: el cambio se ve al presionar, no al soltar ni cuando responde el servidor.
