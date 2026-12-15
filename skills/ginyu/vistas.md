# Crear o migrar una vista

Se lee al crear o migrar una vista. Las reglas numeradas están en `desarrollo.md`.

## Estructura de una vista

```html
<div class="gyu-pagina">
    <div class="gyu-cabecera">
        <h4>Título</h4>
        <div class="gyu-ruta">
            <span>Módulo</span>
            <span class="gyu-ruta-sep">&gt;</span>
            <span>Sección</span>
        </div>
    </div>
    <div class="gyu-cuerpo">
        <!-- barra de acciones, grilla -->
    </div>
</div>
```

## Migrar una vista existente

1. Cargar el CSS y el JS de Ginyu en la vista (`instalacion.md`).
2. Envolver el contenido en `gyu-pagina` > `gyu-cabecera` + `gyu-cuerpo`.
3. Reemplazar los botones, formularios, tablas, modales y alertas por sus equivalentes de `componentes.md`.
4. Aplicar la regla 16 de `desarrollo.md` y «Estilos al migrar» (más abajo): eliminar los estilos que Ginyu ya cubre, dejar solo lo que Ginyu no da y anotar lo eliminado para listarlo al final.
5. Respetar el orden y la posición originales de los elementos (regla 18).
6. Comprobar que toda clase `gyu-*` usada exista en el `ginyu.css` publicado (descargarlo a una carpeta temporal desde la URL de «Archivos publicados» de `instalacion.md`). Sin red, comprobarla contra `componentes.md` y `componentes/`.
7. Comprobar que cada jqxGrid de la vista y de sus parciales llama a `ginyuEmptyState` y que no quedó ningún vacío propio (regla 19).
8. Comprobar que el botón eliminar quedó al final de la barra de acciones y que no queda ninguna columna con un ícono eliminar por fila, salvo que el usuario haya decidido no cambiarlo (regla 20).
9. Revisar la vista con datos del peor caso y saltos de contenido (`robustez.md`) y decir al usuario lo que haya que decidir o probar en un teléfono.
10. Verificar la vista (ver «Verificar antes de entregar» más abajo).
11. Buscar lo nuevo para Ginyu: ejecutar `node <carpeta de la skill>/iconos-nuevos.js buscar <vista y parciales>` (íconos fuera del catálogo; sin Node, omitir), considerar si la copia de Ginyu del proyecto tiene cambios propios (regla 23) y si la vista trae piezas visuales reutilizables que `componentes.md` no tiene (no cuentan los ajustes de layout ni lo que solo sirve en esa pantalla). Si hay algo, leer `aportes.md` y seguirlo; si no hay nada, no leerlo ni decir nada.

## Verificar antes de entregar

Obligatorio al crear o migrar una vista:

1. Ejecutar `node <carpeta de la skill>/revisar-vista.js <vista y sus parciales> --original <vista original>` (sin `--original` si es nueva) y corregir los `ERROR`. Antes de migrar, conservar la original: si se edita el mismo archivo, copiarla primero a una carpeta temporal.
2. Lanzar un subagente nuevo (herramienta `Agent`, sin heredar esta conversación) que siga `verificador.md`, pasándole las rutas nuevas, las originales, la carpeta de la skill y lo que el usuario ya decidió. Si no hay subagentes, seguir `verificador.md` uno mismo, releyendo los archivos.
3. Si responde `CORREGIR`, arreglar y volver a verificar, como máximo 3 vueltas. Lo que quede se le dice al usuario.
4. Al entregar, decir el resultado, lo que se eliminó, las decisiones pendientes y qué probar en el navegador. No decir que está verificado si no se ejecutó.

En un cambio pequeño basta el paso 1 sobre los archivos tocados. Los hallazgos de partes que no se tocaron se informan, no se corrigen sin preguntar.

## Estilos al migrar

Complementa la regla 16 de `desarrollo.md`:

- Lo que queda en un `<style>` va al inicio de la vista, en su mismo orden. Los selectores que apuntaban a elementos reemplazados pasan a la clase nueva; las clases propias conservan su nombre.
- Si el proyecto necesita otro color o medida en todo el sistema, se redefine la variable `--gyu-*` en `:root` (regla 6), no vista por vista. Si a Ginyu le falta algo que se repite, proponerlo (ver `copias.md`).

## Eliminar al migrar

Complementa la regla 20 de `desarrollo.md`. Si la vista tiene eliminar por fila o eliminar antes de agregar, preguntar con `AskUserQuestion`: "Esta vista tiene eliminar por fila / eliminar antes de agregar. Debe quedar un solo botón eliminar al final, con selección por fila o checkbox. ¿Lo cambio?". Lo mismo vale para el controlador o la acción si hay que adaptarlos (recibir varios ids, eliminar por lote, devolver el resultado): se explica el cambio y se pregunta antes de tocarlo.
