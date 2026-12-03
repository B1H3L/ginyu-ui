# Principios de usabilidad

Lista de comprobación para diseñar y revisar pantallas, en ambos modos. No hace falta para un cambio de código que no toque lo que el usuario ve o hace.

Las reglas de `desarrollo.md` y `diseno.md` mandan sobre este archivo.

## Heurísticas de Nielsen

| # | Heurística | Comprobar |
|---|---|---|
| H1 | Estado visible del sistema | Cada acción muestra que está en proceso y cómo terminó. Un botón no se puede enviar dos veces mientras espera |
| H2 | Lenguaje del mundo real | Los textos usan las palabras del negocio del usuario, sin nombres de tablas, códigos ni jerga técnica |
| H3 | Control y libertad | Se puede salir de un modal o un paso sin consecuencias, y deshacer o confirmar lo que no tiene vuelta |
| H4 | Consistencia y estándares | La misma acción se llama, se ve y está en el mismo lugar en todas las pantallas |
| H5 | Prevención de errores | Los campos limitan lo que se puede ingresar, se valida antes de guardar y lo destructivo pide confirmación |
| H6 | Reconocer antes que recordar | Las opciones y los datos necesarios están a la vista: no hay que memorizar algo de una pantalla para usarlo en otra |
| H7 | Flexibilidad y eficiencia | Quien usa la pantalla a diario tiene un camino corto (teclado, valores por defecto, acciones sobre varios) sin complicar al nuevo |
| H8 | Diseño minimalista | Todo lo visible sirve para la tarea. Lo secundario se oculta o se quita |
| H9 | Recuperarse de errores | El mensaje dice qué pasó y cómo resolverlo, junto al campo afectado, sin culpar y sin borrar lo ya escrito |
| H10 | Ayuda | Lo que no se entiende solo tiene una explicación breve en el mismo lugar |

## Leyes de UX

| Ley | Idea | Comprobar |
|---|---|---|
| Fitts | Cuesta más pulsar lo pequeño y lejano | La acción principal es grande y está cerca de donde se trabaja. Los botones de solo ícono no quedan pegados, sobre todo eliminar |
| Hick | Más opciones, más tiempo para decidir | Menús y barras de acciones agrupados; lo poco usado, aparte |
| Jakob | El usuario espera lo que ya conoce de otros sistemas | Tablas, formularios, búsquedas e íconos se comportan como siempre |
| Proximidad | Lo que está junto se lee como relacionado | La etiqueta pegada a su campo; más espacio entre grupos que dentro de ellos |
| Región común | Lo que comparte un contorno se lee como grupo | Tarjetas y secciones solo para agrupar de verdad |
| Similitud | Lo que se parece se cree que hace lo mismo | Un mismo estilo para una misma función; enlaces y botones se distinguen del texto |
| Von Restorff | Destaca lo que es distinto | Una sola acción principal por vista. Si todo resalta, nada resalta |
| Posición serial | Se recuerda mejor lo primero y lo último | Lo importante al inicio o al final de listas, menús y barras |
| Tesler | La complejidad no desaparece: la carga alguien | El sistema calcula, completa y formatea lo que puede, en lugar de pedírselo al usuario |
| Doherty | La respuesta debe sentirse inmediata (cerca de 400 ms) | Si algo tarda más, mostrar progreso o un esqueleto del contenido |

## Cómo usarlo

- Al diseñar: repasar las dos tablas antes de entregar.
- Al revisar: cada hallazgo indica su principio (por ejemplo H5 o Fitts) y su gravedad.

| Gravedad | Significa |
|---|---|
| Alta | Impide la tarea o provoca pérdida de datos |
| Media | Confunde o hace más lento el trabajo |
| Baja | Detalle de acabado |

- Reportar solo lo que se ve en la pantalla revisada, no recorrer la lista dando una observación por principio.
- Separar el incumplimiento claro de la opinión. Lo que solo se sabe probando con usuarios, decirlo así.
- Estos principios no cambian las reglas de Ginyu: en los modales, la X ya es la salida que pide H3.

## Para leer más

- Leyes de UX, de Jon Yablonski: https://lawsofux.com/
- Las 10 heurísticas de Nielsen y cómo aplicarlas, de Cris Busquets: https://uifrommars.com/10-reglas-heuristicas-como-aplicarlas/
