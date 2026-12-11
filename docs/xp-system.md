# XP e historial · V.12.8.1

La puntuación se reconstruye desde las reseñas publicadas para todos los perfiles registrados. No se reescriben notas, fechas ni comentarios y no se conceden saldos incrementales que puedan duplicarse al actualizar una página o editar una reseña. Perfil, Leaderboard y Musiclub 2026 comparten la misma función de actividad.

## Reglas

| Formato reseñado | XP |
| --- | ---: |
| Álbum | 500 |
| EP | 250 |
| Compilación o remix | 100 |
| Soundtrack, audiolibro o experiencia sonora | 75 |
| En Vivo o especial de comedia | 50 |
| Sencillo | 25 |

Cada reseña con comentario añade 50 XP una vez. Cada minuto de una grabación calificada añade 3 XP. Se suman los milisegundos conocidos antes de redondear al entero más cercano (0.5 sube) y las partidas del perfil se concilian con ese total. Ejemplo: un álbum de doce canciones de cuatro minutos, con comentario, da **694 XP**.

Se resuelven los identificadores, alias oficiales, nombres inequívocos e índices del tracklist. Calificaciones vacías, booleanos, cero y valores fuera de 1–10 no aportan actividad. La misma grabación no multiplica minutos al aparecer en otra edición: se contrastan ISRC, IDs oficiales y título/intérprete/duración. ISRC distintos mantienen grabaciones distintas aunque coincidan título y duración. Las ediciones conservan sus propias reseñas y su recompensa por formato.

Una duración ausente o una referencia ambigua queda pendiente, sin un valor supuesto. El perfil muestra esa cantidad; al completarse el dato del catálogo, el cálculo incorpora la duración correspondiente. Un formato desconocido también queda señalado. No se consulta Spotify ni otra plataforma durante el cálculo. Estos minutos describen **grabaciones calificadas**, no reproducción ni escucha comprobada.

## Coronas dinámicas

Cada máximo positivo concede **500 XP por récord** mientras se conserve. Hay 18 récords. Los empates comparten corona y recompensa; perderla retira su bonificación. No se acumula XP por cada día que se conserve ni por recuperar la misma corona.

Se mantienen los récords de reseñas, pistas calificadas, reseñas con comentario y reseñas con algún diez. Se añaden:

| Insignia | Métrica |
| --- | --- |
| Constancia imparable | Mayor racha histórica de días consecutivos publicando reseñas |
| Maratón del club | Más releases distintos reseñados en un día |
| Escucha sin límites | Grabación de mayor duración conocida calificada |
| Archivo sonoro | Mayor duración acumulada de grabaciones únicas calificadas |
| Radar de artistas | Más artistas distintos reseñados |
| Sin fronteras | Más géneros distintos en releases reseñados |

Desde V.12.8.1 se añaden seis coronas por cantidad de álbumes, EPs, compilaciones/remixes, soundtracks/obras narradas, En Vivo/comedia y sencillos. Otras dos comparan el porcentaje entero de reseñas con comentario y de tracklists completamente calificados; exigen al menos cinco releases publicados. El porcentaje se redondea hacia abajo para no tratar un historial incompleto como 100%. Todas las personas empatadas comparten el reconocimiento, sin seleccionar un integrante por nombre.

Los días se calculan en **America/Mexico_City**, usando la primera fecha de publicación disponible de cada contribución. Editar una reseña no crea otro día activo. Se usan fechas históricas existentes, sin sustituirlas por el día del recálculo. No hay corona por liderar la propia XP del club. La lectura del Leaderboard recorre todas las páginas de datos; no se detiene en el límite de filas de la API.

## Niveles e insignias

Por decisión del usuario, se conservan **todos los requisitos de actividad y bonos de las insignias progresivas** y sus criterios de personalidad. Sólo se multiplican por ocho los umbrales de los 16 niveles de perfil. El segundo comienza en 2,000 XP y el último en 2,400,000 XP; los nombres y diseños se conservan. La XP se recalcula y el nivel se determina con la nueva escala, por lo que el número de nivel puede variar.

## RYM y eventos

Las importaciones pendientes permanecen privadas en `rym_reviews` y no generan XP. Las reseñas completadas y publicadas en Musiclub sí cuentan, también cuando conservan su origen histórico; desde V.12.9.0 participan en la actividad anual si se publicaron en ese año. El total del club y el subtotal de actividad anual tienen ámbitos distintos y se identifican como tales.

Grammy mantiene **100 / 200 / 500 XP** por acierto normal / nuevo / Campo General, sin bonos adicionales por sus insignias. Los premios de Musiclub 2026 siguen pendientes de concesión: **5,000 / 2,500 / 1,000 / 500 / 500 XP** para los cinco primeros lugares. Esta versión no concede esos premios anticipadamente.

## Verificación

La revisión de referencias públicas incluye Homepage, resultados y propuestas del buscador, ambas vistas de cápsulas de Gashapon, buzón de canciones, FAQ, simulador de los 16 niveles, Leaderboard y sus perfiles públicos, perfil propio, desglose de insignias, Musiclub 2026 y las tarjetas para compartir. Gashapon muestra la XP base del formato al publicar, no una recompensa fija; importar o recomendar una canción no promete XP. Los totales y el progreso restante usan el mismo formato numérico, y las novedades públicas consolidadas incorporan este cambio. Las notas de versiones históricas conservan su contexto original.

La simulación de sólo lectura alcanzó a los 36 integrantes y no encontró formatos sin clasificación. Identificó 33 valoraciones sin duración disponible, repartidas entre cuatro releases; no se estimaron sus minutos. La actividad sigue cambiando mientras los miembros publican: una simulación no congela el ranking ni sustituye sus datos.

La versión base pasó 426 pruebas de lógica y 22 comprobaciones de escritorio/celular. Cubren formatos y aliases, redondeo, edición de reseñas, duplicados entre ediciones, diferencias de ISRC, recuperación posterior de una duración, rachas y límites de día, empates/pérdida de coronas, RYM, límites anuales, requisitos de insignias conservados, premios de eventos y lectura paginada. La comprobación visual valida las partidas de XP, las recompensas Grammy y los requisitos del perfil, la guía y la Homepage.

Los rótulos públicos ya no mencionan una ciudad. Las fechas de eventos se muestran en UTC, conservando los instantes de publicación y envío previamente aprobados; la agrupación histórica de días no cambia para no reescribir rachas.

Validación V.12.8.1: 429 pruebas de lógica y 10 comprobaciones en escritorio/celular. Una simulación pública de sólo lectura del 11 de diciembre, con 36 integrantes y la misma asociación de cuentas que el Leaderboard, amplía de 3 a 16 las personas con alguna corona. Es una instantánea del cálculo, no una concesión almacenada ni un ranking congelado.
