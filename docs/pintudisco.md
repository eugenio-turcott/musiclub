# Pintadisco

El juego vive en `/pintadisco`. Las rutas anteriores redirigen y conservan el filtro de género. El campo toma una muestra de hasta 200 portadas jugables con al menos una reseña pública. El cursor o el teclado permiten enfocar cada portada antes de atraparla. Busca por título o artista para añadir al campo cualquier portada jugable del catálogo. El vinilo de carga muestra el progreso mientras se preparan las miniaturas y la partida. El juego se habilita desde 760 px con mouse o trackpad.

## Paleta y modos

La extracción muestrea la portada completa, agrupa tonos cercanos en Oklab y conserva hasta 96 colores representativos. Los niveles se calculan con los colores de la imagen: Nivel 1 hasta 10, Nivel 2 de 11 a 50 y Nivel 3 desde 51. Al capturar, el servidor verifica la paleta con la portada original.

Las zonas adicionales se concentran donde hay variaciones de color que la primera división deja sin representar. El algoritmo compara el error perceptual de las propuestas y conserva la que mejor mantiene el color y las transiciones de la portada. Una zona pequeña en el diagnóstico cubre menos de 0.1 % del muestreo, con un mínimo de cuatro píxeles.

- **Fácil** propone pintura por números. Surco, Doble surco y Microsurco multiplican el tamaño de la paleta por 5, 15 y 25 para calcular el total de zonas. El mapa usa una muestra de 176 × 176 px. Las fronteras siguen las formas y las transiciones de la imagen. La paleta conserva los mismos números y colores en las tres variantes. La guía opcional es Blanco y negro.
- **Medio** conserva el pincel, el relleno y el gotero. Añade un lápiz de ancho fijo. Blanco y negro y Máscaras guiadas + zonas + tinta se pueden superponer y tienen controles de intensidad independientes.
- **Difícil** abre el lienzo en blanco con la portada de referencia visible.

El lienzo mantiene el encuadre completo y el zoom va de 50 % a 500 %. Los números se dibujan en vectores. Al acercar, las zonas más pequeñas muestran su número junto al cursor. En Fácil, el borde de cada color mide la proporción de sus zonas rellenadas con el número correcto y se actualiza al repintar o deshacer. «Lienzo pintado» mide la cobertura del dibujo y se actualiza al rellenar, pintar, borrar o deshacer. La opacidad del dibujo y las guías sólo ajustan la vista. La historia PNG de 1080 × 1920 muestra el dibujo, la portada, el modo y la nota. Los cuatro enlaces de escucha conservan las fichas verificadas. Cuando falta alguno, ofrecen una búsqueda por título y artista.

El relleno numerado asigna cada píxel del lienzo a una figura, siguiendo sus fronteras compartidas. La cobertura se calcula con los píxeles que se pintaron. Al rellenar todas las figuras, el lienzo queda al 100 % y el resultado conserva sus colores hasta los bordes.

La paleta muestra siempre todos sus colores. En Fácil, una palomita marca cada número cuyas figuras están pintadas correctamente. Ese color queda desactivado y vuelve a habilitarse si una de sus figuras queda pendiente al deshacer o repintar.

Haz doble clic en un color pendiente para ver únicamente las etiquetas de su número. El dibujo y los bordes de las zonas siguen visibles. Repite el doble clic, pulsa Escape o elige «Ver todos» para recuperar todas las etiquetas.

## Partidas guardadas

Con sesión iniciada, Pintadisco guarda el dibujo, su avance y una miniatura privada en **Mi Perfil → Pintadisco**. Las partidas abiertas se pueden retomar en computadora. Las zonas de Fácil se conservan con la paleta y la geometría de la partida, aunque la guía del catálogo se regenere. El dibujo libre se guarda como PNG. Sólo la calificación de una partida puede acreditar XP.

«Calificar mi portada» muestra un vinilo de carga mientras se compara el dibujo con la portada. El resumen se abre con la nota definitiva y, si hay una sesión iniciada, con la XP acreditada por el servidor. Si falla la calificación, se puede reintentar con el mismo dibujo y la misma partida.

Pulsa tu XP de Pintadisco para abrir la pestaña de partidas en Mi Perfil. Las partidas anteriores al guardado de dibujos muestran la calificación, la XP y la portada original si está disponible. El historial usa los resultados ya registrados en la cuenta.

«Editar dibujo» abre una partida terminada con su lienzo y avance guardados. En Fácil, usa «Borrar zona» para volver a pintar una figura ya completada. «Empezar a pintar» abre en blanco una partida antigua que sólo conservaba la nota, con el modo equivalente actual. El antiguo Fácil corresponde a Medio. La edición se guarda sobre la misma partida y puede recibir una nota nueva. La XP sigue siendo la de la primera calificación. Si el dibujo estaba en el Museo, guardar cambios lo retira hasta que termines y vuelvas a exhibirlo.

«Cambiar dificultad» vuelve a abrir el selector de la misma portada. El progreso se guarda por modo, así que puedes retomarlo desde Mi Perfil.

El juego conserva una copia local mientras se sincroniza. Mi Perfil muestra las copias de ese dispositivo y permite reintentar la sincronización. Si se edita el mismo dibujo en dos dispositivos, la versión más reciente de la cuenta se conserva y la copia local se puede continuar por separado. Aplica `supabase/migrations/20261230142800_pintadisco_drawings.sql` antes de publicar el guardado de partidas.

## Museo

El Museo 3D en `/pintadisco/museo` presenta los dibujos que los integrantes eligen exhibir. Muestra la nota, el modo y el nombre público del autor. Funciona con botones, flechas del teclado y gestos táctiles. Desde Mi Perfil, cada integrante puede exhibir un dibujo calificado y retirarlo cuando quiera. Aplica `supabase/migrations/20261230184934_pintadisco_member_exhibits.sql` después de la migración del historial y antes de publicar esta versión.

## Contornos de Medio

El detector mide gradientes de luminancia y crominancia. Usa el percentil 79 de los máximos de Sobel, con un mínimo de 22. El umbral débil es 48 % del fuerte y requiere conexión con un borde fuerte. Se descartan trazos desconectados de menos de cinco píxeles. La capa de detalle usa el percentil 62 y un mínimo de 15.

El mapa de relleno se analiza a 320, 352 o 384 px según el nivel. El límite de unión se ajusta al contraste de cada portada, dentro de 3.5 a 9 unidades de Oklab escaladas. Las uniones dan un peso de 74 % al contraste original y se penalizan en los bordes confirmados. Los fragmentos por debajo de la escala de dibujo se absorben por su unión más débil. Los trazos finos permanecen en la capa de tinta.

## Recompensas

| Nivel de portada | XP base | Surco | Doble surco | Microsurco | Medio | Difícil |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 500 | 750 | 1 000 | 1 500 | 3 500 | 6 500 |
| 2 | 1 000 | 1 250 | 1 500 | 2 000 | 4 000 | 7 000 |
| 3 | 2 000 | 2 250 | 2 500 | 3 000 | 5 000 | 8 000 |

Las columnas de los modos muestran la XP total con nota de 100. Los bonos respectivos son 250, 500, 1 000, 3 000 y 6 000. La partida acredita `(XP del nivel + XP del modo) × nota / 100`, redondeada al entero más cercano. El servidor mide forma, color y composición y acredita cada partida completada una vez. La XP se ve en Mi Perfil, dentro de Insignias y Niveles, y suma al Leaderboard. Las partidas iniciadas con las reglas anteriores conservan su fórmula.

## Preparación diaria

Aplica `supabase/migrations/20261229174612_pintadisco_modes_and_guides.sql` en entornos que aún carezcan de las tablas de guías. El workflow `.github/workflows/pintadisco-guides.yml` ejecuta una tanda de hasta 120 portadas cuando cambian sus parámetros o fuentes. También se puede iniciar manualmente y se vuelve a ejecutar cada día a las 09:41 UTC con un límite de 800 portadas. Da prioridad a los errores cuya fuente ya es compatible, a las portadas pendientes y a las preparadas con un algoritmo anterior. Reintenta los otros errores al cabo de tres días y revisa las fuentes completadas después de 30 días. La huella del archivo permite reutilizar resultados iguales.

Cada portada preparada tiene cinco vistas WebP y un mapa JSON para el juego. El trabajo guarda las métricas frente al original para cada vista, los umbrales efectivos de la máscara y las reconstrucciones a color. En Administración → Guías de Pintadisco, el porcentaje de la lista corresponde a la reconstrucción a color de Microsurco. Consulta los parámetros, aplica los filtros y amplía las vistas comparadas hasta 300 %. Durante la regeneración, el administrador puede consultar guías de versiones anteriores y el juego calcula localmente las guías de la versión vigente.

## Laboratorio de guías

Aplica también `supabase/migrations/20261229204000_pintadisco_guide_profiles.sql` antes de desplegar el laboratorio. Abre **Administración → Guías de Pintadisco**, busca una portada y pulsa **Probar**. La vista permite regular contraste, sombras, umbrales de tinta, escala de las zonas, peso de bordes y color, y tamaño de los números. Las pruebas se ejecutan en el navegador y muestran los umbrales que resultaron para esa portada. Cuando hay una guía preparada, la prueba usa su paleta oficial. El trazado y la compresión pueden dar pequeñas diferencias respecto al WebP de GitHub Actions. Las pruebas usan ×5, ×15 y ×25 y muestran la densidad anterior junto a las guías pendientes de regenerar.

El botón **Guardar y enviar a GitHub Actions** crea una revisión privada con la cuenta responsable y una nota opcional. La tarea toma la última revisión, guarda archivos con su versión, informa del progreso y conserva las guías anteriores hasta disponer de las nuevas. Si una portada falla, el filtro **Requieren revisión** muestra el motivo. Las pruebas locales no crean revisiones ni tareas. Si dos administradores guardan a la vez, se acepta la primera revisión y el segundo puede volver a abrir el laboratorio para ver los cambios.

Para solicitar la ejecución al guardar, configura `PINTADISCO_GITHUB_TOKEN` como secreto del Worker de Musiclub. Restringe la credencial al repositorio `eugenio-turcott/musiclub` con permiso de escritura en Actions. Deja el secreto fuera del cliente y del repositorio. Si falta el secreto o GitHub rechaza la solicitud, la revisión queda disponible para la siguiente ejecución diaria. [Permisos de workflow dispatch](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event)

Con la credencial guardada, el botón **Probar conexión con GitHub Actions** inicia una ejecución de comprobación independiente de las tandas que generan guías. Abre el enlace que devuelve el laboratorio para verificar que el trabajo concluyó.

## Validación

```sh
node --test tests/cover-drawing.test.mjs
npx playwright test cover-drawing admin-vinyls orbital-journey
```

`scripts/train-cover-drawing.mjs` mantiene el evaluador de parecido en `src/data/coverDrawingModel.json`.
