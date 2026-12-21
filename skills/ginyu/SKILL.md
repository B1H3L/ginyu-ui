---
name: ginyu
description: Usar el sistema de diseño Ginyu para desarrollar o para diseñar UX/UI. Desarrollo, al construir o migrar interfaces con clases gyu- (botones, grilla, cabecera, modal, tabs, diálogos, toasts, selector desplegable) o al agregar Ginyu a un proyecto. Diseño, al diseñar, ordenar o revisar pantallas y piezas de UX/UI en Figma u otra herramienta, o pedir recomendaciones de diseño.
argument-hint: "<ruta> <cambio>  |  equipo migrar|crear|mejorar <ruta> [--tablero]  |  vacío = ver opciones"
---

# Ginyu

Sistema de diseño con la lógica de Bootstrap 6 donde Bootstrap ya resolvió el problema (botones con estilo + theme, tamaños) y componentes propios en español donde hace falta (grilla, cabecera, ruta, cuerpo). Prefijo de clases: `gyu-`.

## Versión de la skill (una vez por sesión)

1. Leer `VERSION`, junto a este `SKILL.md`. Si no existe, la local es `0`.
2. Pedir la publicada: `curl -fsSL https://raw.githubusercontent.com/B1H3L/ginyu-ui/main/skills/ginyu/VERSION`. Si falla (sin red), seguir sin avisar.
3. Si la publicada es mayor que la local, leer `actualizacion.md` y seguirlo. Si no, seguir.

## `/ginyu` sin pedido

Si se invoca sin texto, después de revisar la versión y antes de leer otros archivos, preguntar con `AskUserQuestion`, header `Ginyu`, pregunta "¿Qué quieres hacer?", opciones:

| Opción | Descripción | Después |
|---|---|---|
| `Cambio pequeño (Recomendado)` | Una sola sesión, sin agentes; gasta pocos tokens. Uso: `/ginyu <ruta> <cambio>` | Pedir la ruta y el cambio; seguir en modo normal |
| `Equipo: migrar` | Migrar una vista a Ginyu con el equipo de agentes | Pedir la ruta; seguir `equipo.md` |
| `Equipo: crear` | Crear una vista nueva con el equipo | Pedir la ruta; seguir `equipo.md` |
| `Equipo: mejorar` | Revisar una vista ya migrada y corregir lo que falle | Pedir la ruta; seguir `equipo.md` |

En las opciones de equipo, preguntar también si abre el tablero (`--tablero`), con las opciones `Sin tablero` y `Con tablero`. Las opciones de diseño UX/UI se eligen al escribir el pedido («diseña…», «revisa esta pantalla en Figma»).

## Modo equipo

Si el pedido empieza con `equipo` (`/ginyu equipo migrar|crear|mejorar <ruta>`), leer `equipo.md` y seguirlo: esta sesión pasa a ser el gerente de un equipo de agentes **solo para ese pedido**. Al entregar, vuelve al modo normal. Un pedido que no empieza con `equipo` se hace en modo normal, aunque antes en la sesión se haya usado el equipo: no lanzar agentes ni usar la carpeta de trabajo. Si el cambio parece grande, se puede sugerir `/ginyu equipo mejorar`, pero sin lanzarlo. Lo que sigue en este archivo (modos, qué leer) vale para los agentes, no para el gerente. Las instrucciones de cada rol (`equipo/*.md`) las leen los agentes, no esta sesión.

## Modo de trabajo

| Modo | El pedido habla de | Leer primero |
|---|---|---|
| Desarrollo | código, vistas, migrar, CSS, JS, clases `gyu-`, un proyecto | `desarrollo.md` |
| Diseño | diseñar, pantallas, mockups, bocetos, flujos, Figma u otra herramienta, ordenar un archivo, recomendaciones de UX/UI | `diseno.md` |

- Si el pedido ya deja claro el modo, no preguntar. Si no (por ejemplo «ayúdame con esta pantalla»), preguntar con `AskUserQuestion`, header `Modo`, pregunta "¿Vas a trabajar en desarrollo o en diseño UX/UI?", opciones `Desarrollo` y `Diseño UX/UI`.
- Antes de actuar, leer el archivo del modo.
- Recordar la respuesta durante la sesión y cambiar de modo si el usuario lo pide o el pedido pasa claramente al otro.
- Implementar un diseño en código es modo desarrollo.
- En modo diseño, hablar en términos de diseño (componente, variante, variable, frame), sin pedir terminal ni clases a quien diseña.
- En modo desarrollo, una vista creada o migrada no se entrega sin verificarla (`vistas.md`).

## Qué leer según la tarea

Leer solo lo que la tarea necesita, y solo una vez por sesión: no releer lo que ya está en la conversación.

| Tarea | Leer además del archivo del modo |
|---|---|
| Escribir HTML con componentes | `componentes.md` (índice de clases) y, solo del componente que se use, su detalle: |
| · selector desplegable, autocompletado | `componentes/seleccion.md` |
| · fechas y horas | `componentes/fecha.md` |
| · tablas y grillas jqxGrid | `componentes/tablas.md` |
| · diálogos y avisos con `Swal.fire` directo | `componentes/dialogos.md` |
| · calendario | `componentes/calendario.md` |
| Agregar Ginyu a un proyecto, URLs del CSS y JS | `instalacion.md` |
| Crear o migrar una vista | `vistas.md` y `robustez.md` |
| Animaciones, transiciones, `:hover`, revisar movimiento | `movimiento.md` |
| Diseñar o revisar pantallas (UX) | `ux.md`; `robustez.md` si hay estados, datos largos o celular; `movimiento.md` solo si hay animaciones |
| Un ícono | `node icono.js <id o término>`; no leer `iconos.md` ni `iconos.json` completos |
| Copias de Ginyu en un proyecto, proponer cambios | `copias.md` |
| Aportar íconos, componentes o cambios a Ginyu | `aportes.md` |
| Qué hay de nuevo, origen de las reglas | `NOVEDADES.md`, `CREDITOS.md` |

- Si dos archivos chocan, mandan `desarrollo.md` y `diseno.md`.
- `verificador.md` lo lee el subagente verificador, no esta sesión (`vistas.md`).
- Los scripts (`revisar-vista.js`, `cambios-ginyu.js`, `iconos-nuevos.js`, `icono.js`, `actualizar.ps1`, `actualizar.sh`) se ejecutan, no se leen. Su uso está en los archivos de arriba.
- No repetir una comprobación (copias, versión, revisión de la vista) si nada cambió desde que se hizo.
