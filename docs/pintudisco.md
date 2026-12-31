# Pintadisco

El juego vive en `/pintadisco`. Las rutas anteriores redirigen y conservan el filtro de género. El campo toma una muestra de hasta 200 portadas jugables con al menos una reseña pública. El cursor o el teclado permiten enfocar cada portada antes de atraparla. Busca por título o artista para añadir al campo cualquier portada jugable del catálogo. El vinilo de carga muestra el progreso mientras se preparan las miniaturas y la partida. El juego se habilita desde 760 px con mouse o trackpad.

La captura dura 3.6 segundos. La cápsula gira durante el lanzamiento y revela la portada antes de abrir el selector. El selector muestra el vinilo con la frase «Elige un modo» alrededor del sello del club. Las tarjetas son verdes para Fácil, azules para Medio, rosas para Difícil y rojas para Extremo. Fácil y Medio muestran sus tres variantes dentro de la misma tarjeta. Con movimiento reducido se abre directamente el selector y su vinilo se queda quieto.

## Paleta y modos

La extracción muestrea la portada completa, agrupa tonos cercanos en Oklab y conserva hasta 96 colores representativos. Los niveles se calculan con los colores de la imagen: Nivel 1 hasta 10, Nivel 2 de 11 a 50 y Nivel 3 desde 51. Al capturar, el servidor verifica la paleta con la portada original.

Las zonas adicionales se concentran donde hay variaciones de color que la primera división deja sin representar. El algoritmo compara el error perceptual de las propuestas y conserva la que mejor mantiene el color y las transiciones de la portada. Una zona pequeña en el diagnóstico cubre menos de 0.1 % del muestreo, con un mínimo de cuatro píxeles.

- **Fácil** propone pintura por números. Surco, Doble surco y Microsurco multiplican el tamaño de la paleta por 10, 20 y 30 para calcular el total de zonas. El mapa usa una muestra de 176 × 176 px. Las fronteras siguen las formas y las transiciones de la imagen. La paleta conserva los mismos números y colores en las tres variantes. La guía opcional es Blanco y negro.
- **Medio** propone pixel art con tres cuadrículas. Se puede arrastrar el puntero para pintar celdas del número seleccionado y deshacer todo el trazo. Cada celda usa el tono de la paleta más cercano en Oklab.
  - **Bloques**, 48 × 48 y 2 304 celdas. Usa el promedio del área de cada celda y conserva las masas de color.
  - **Detalle**, 64 × 64 y 4 096 celdas. Mezcla el promedio con un 18 % del color central para definir mejor los bordes.
  - **Precisión**, 96 × 96 y 9 216 celdas. Da un 32 % de peso al centro para conservar más transiciones finas.
- **Difícil** ofrece pincel, relleno, gotero y lápiz de ancho fijo. Blanco y negro y Máscaras guiadas + zonas + tinta se pueden superponer y tienen controles de intensidad independientes.
- **Extremo** abre el lienzo en blanco con la portada de referencia visible.

El lienzo mantiene el encuadre completo. El zoom va de 50 % a 700 % en Fácil y llega a 1 000 % en los otros modos. Los números se dibujan en vectores. Al acercar, las zonas más pequeñas muestran su número junto al cursor. En Fácil y Medio, el borde de cada color mide la proporción de sus zonas rellenadas y se actualiza al borrar o deshacer. «Lienzo pintado» mide la cobertura del dibujo y se actualiza al rellenar, pintar, borrar o deshacer. La opacidad del dibujo y las guías sólo ajustan la vista. La historia PNG de 1080 × 1920 muestra el dibujo, la portada, el modo y la nota. Los cuatro enlaces de escucha conservan las fichas verificadas. Cuando falta alguno, ofrecen una búsqueda por título y artista.

El relleno numerado asigna cada píxel del lienzo a una figura, siguiendo sus fronteras compartidas. La cobertura se calcula con los píxeles que se pintaron. Al rellenar todas las figuras, el lienzo queda al 100 % y el resultado conserva sus colores hasta los bordes.

Fácil muestra toda la paleta y Medio muestra los números con celdas asignadas. Una palomita marca cada número completado. Ese color queda desactivado y vuelve a habilitarse al borrar o deshacer.

Haz doble clic en un color pendiente para ver únicamente las etiquetas de su número. El dibujo y los bordes de las zonas siguen visibles. Repite el doble clic, pulsa Escape o elige «Ver todos» para recuperar todas las etiquetas.

## Partidas guardadas

Con sesión iniciada, Pintadisco guarda el dibujo, su avance y una miniatura privada en **Mi Perfil → Pintadisco**. Las partidas abiertas se pueden retomar en computadora. Las zonas de Fácil se conservan con la paleta y la geometría de la partida, aunque la guía del catálogo se regenere. El dibujo libre se guarda como PNG. Sólo la calificación de una partida puede acreditar XP.

«Calificar mi portada» muestra un vinilo de carga mientras se calcula la nota. El resumen se abre con la nota definitiva y, si hay una sesión iniciada, con la XP acreditada por el servidor. Si falla la calificación, se puede reintentar con el mismo dibujo y la misma partida.

Pulsa tu XP de Pintadisco para abrir la pestaña de partidas en Mi Perfil. Las partidas anteriores al guardado de dibujos muestran la calificación, la XP y la portada original si está disponible. El historial usa los resultados ya registrados en la cuenta.

«Editar dibujo» abre una partida terminada con su lienzo y avance guardados. En Fácil y Medio, usa «Borrar zona» para volver a pintar una figura o celda ya completada. «Empezar a pintar» abre en blanco una partida antigua que sólo conservaba la nota, con el modo equivalente actual. La edición se guarda sobre la misma partida y puede recibir una nota nueva. La cuenta conserva la XP acreditada a esa partida. Si el dibujo estaba en el Museo, guardar cambios lo retira hasta que termines y vuelvas a exhibirlo.

«Cambiar dificultad» vuelve a abrir el selector de la misma portada. El progreso se guarda por modo, así que puedes retomarlo desde Mi Perfil.

El juego conserva una copia local mientras se sincroniza. Mi Perfil muestra las copias de ese dispositivo y permite reintentar la sincronización. Si se edita el mismo dibujo en dos dispositivos, la versión más reciente de la cuenta se conserva y la copia local se puede continuar por separado. Aplica `supabase/migrations/20261230142800_pintadisco_drawings.sql` antes de publicar el guardado de partidas.

## Museo

El Museo 3D en `/pintadisco/museo` presenta los dibujos que los integrantes eligen exhibir. Muestra la nota, el modo y el nombre público del autor. Funciona con botones, flechas del teclado y gestos táctiles. Desde Mi Perfil, cada integrante puede exhibir un dibujo calificado y retirarlo cuando quiera. Aplica `supabase/migrations/20261230184934_pintadisco_member_exhibits.sql` después de la migración del historial y antes de publicar esta versión.

## Contornos de Difícil

El detector mide gradientes de luminancia y crominancia. Usa el percentil 79 de los máximos de Sobel, con un mínimo de 22. El umbral débil es 48 % del fuerte y requiere conexión con un borde fuerte. Se descartan trazos desconectados de menos de cinco píxeles. La capa de detalle usa el percentil 62 y un mínimo de 15.

El mapa de relleno se analiza a 320, 352 o 384 px según el nivel. El límite de unión se ajusta al contraste de cada portada, dentro de 3.5 a 9 unidades de Oklab escaladas. Las uniones dan un peso de 74 % al contraste original y se penalizan en los bordes confirmados. Los fragmentos por debajo de la escala de dibujo se absorben por su unión más débil. Los trazos finos permanecen en la capa de tinta.

## Recompensas

| Nivel de portada | XP base | Surco | Doble surco | Microsurco | Bloques | Detalle | Precisión | Difícil | Extremo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 500 | 750 | 1 000 | 1 500 | 2 000 | 2 500 | 3 500 | 6 500 | 10 500 |
| 2 | 1 000 | 1 250 | 1 500 | 2 000 | 2 500 | 3 000 | 4 000 | 7 000 | 11 000 |
| 3 | 2 000 | 2 250 | 2 500 | 3 000 | 3 500 | 4 000 | 5 000 | 8 000 | 12 000 |

Las columnas de los modos muestran la XP total con nota de 100. Los bonos de Fácil son 250, 500 y 1 000 XP. Los de Medio son 1 500, 2 000 y 3 000 XP. Difícil da 6 000 XP y Extremo da 10 000 XP. La partida acredita `(XP del nivel + XP del modo) × nota / 100`, redondeada al entero más cercano, una vez por partida. La XP se ve en Mi Perfil y suma al Leaderboard.

El cronómetro de una partida nueva corre desde que el lienzo está disponible, incluso al salir y continuar. Fácil tiene un objetivo de 2.5 segundos por zona y un mínimo de 90 segundos. Los objetivos de Medio son 25, 45 y 100 minutos. Hasta el objetivo, la nota equivale a la cobertura. Al superarlo, la nota es `cobertura × (0.70 + 0.30 × tiempo objetivo / tiempo transcurrido)`. Difícil y Extremo califican forma, color y composición.

Antes de publicar la V.13.9.0, aplica `supabase/migrations/20261231151702_pintadisco_pixel_modes_and_xp.sql`. La migración conserva la geometría, los dibujos y las notas históricas. Recalcula la XP de las partidas de Fácil ya acreditadas con un tiempo estimado del 125 % del objetivo anterior. Usa la cobertura guardada cuando corresponde a la partida original y la nota anterior como estimación cuando se desconoce la cobertura. Registra la XP previa para auditoría.

Antes de publicar la V.13.9.1, aplica `supabase/migrations/20261231163816_pintadisco_larger_pixel_rounds.sql`. Las nuevas cuadrículas y recompensas se aplican a las nuevas partidas de Medio. Las anteriores se pueden retomar desde Mi Perfil con su cuadrícula, tiempo y fórmula de XP originales.

## Preparación diaria

Aplica `supabase/migrations/20261229174612_pintadisco_modes_and_guides.sql` en entornos que aún carezcan de las tablas de guías. El workflow `.github/workflows/pintadisco-guides.yml` ejecuta una tanda de hasta 120 portadas cuando cambian sus parámetros o fuentes. También se puede iniciar manualmente y se vuelve a ejecutar cada día a las 09:41 UTC con un límite de 800 portadas. Da prioridad a los errores cuya fuente ya es compatible, a las portadas pendientes y a las preparadas con un algoritmo anterior. Reintenta los otros errores al cabo de tres días y revisa las fuentes completadas después de 30 días. La huella del archivo permite reutilizar resultados iguales.

Cada portada preparada tiene ocho vistas WebP y un mapa JSON para el juego. El trabajo guarda las métricas frente al original para cada vista, los umbrales efectivos de la máscara y las reconstrucciones a color. En Administración → Guías de Pintadisco, el porcentaje de la lista corresponde a la reconstrucción a color de Microsurco. Consulta los parámetros, aplica los filtros y amplía las vistas comparadas hasta 300 %. Durante la regeneración, el administrador puede consultar guías de versiones anteriores y el juego calcula localmente las guías de la versión vigente.

## Laboratorio de guías

Aplica también `supabase/migrations/20261229204000_pintadisco_guide_profiles.sql` antes de desplegar el laboratorio. Abre **Administración → Guías de Pintadisco**, busca una portada y pulsa **Probar**. La vista permite regular contraste, sombras, umbrales de tinta, escala de las zonas, peso de bordes y color, y tamaño de los números. Las pruebas se ejecutan en el navegador y muestran los umbrales que resultaron para esa portada. Cuando hay una guía preparada, la prueba usa su paleta oficial. El trazado y la compresión pueden dar pequeñas diferencias respecto al WebP de GitHub Actions. Las pruebas incluyen ×10, ×20, ×30 y las tres cuadrículas de Medio.

El botón **Guardar y enviar a GitHub Actions** crea una revisión privada con la cuenta responsable y una nota opcional. La tarea toma la última revisión, guarda archivos con su versión, informa del progreso y conserva las guías anteriores hasta disponer de las nuevas. Si una portada falla, el filtro **Requieren revisión** muestra el motivo. Las pruebas locales no crean revisiones ni tareas. Si dos administradores guardan a la vez, se acepta la primera revisión y el segundo puede volver a abrir el laboratorio para ver los cambios.

Para solicitar la ejecución al guardar, configura `PINTADISCO_GITHUB_TOKEN` como secreto del Worker de Musiclub. Restringe la credencial al repositorio `eugenio-turcott/musiclub` con permiso de escritura en Actions. Deja el secreto fuera del cliente y del repositorio. Si falta el secreto o GitHub rechaza la solicitud, la revisión queda disponible para la siguiente ejecución diaria. [Permisos de workflow dispatch](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event)

Con la credencial guardada, el botón **Probar conexión con GitHub Actions** inicia una ejecución de comprobación independiente de las tandas que generan guías. Abre el enlace que devuelve el laboratorio para verificar que el trabajo concluyó.

## Validación

```sh
node --test tests/cover-drawing.test.mjs
npx playwright test cover-drawing admin-vinyls orbital-journey
```

`scripts/train-cover-drawing.mjs` mantiene el evaluador de parecido en `src/data/coverDrawingModel.json`.
