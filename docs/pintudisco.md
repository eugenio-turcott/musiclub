# Pintadisco

El juego vive en `/pintadisco`. Las rutas anteriores redirigen y conservan el filtro de género. El campo distribuye hasta 200 portadas que se desplazan por la ventana. El cursor o el teclado permiten enfocar cada portada antes de atraparla. El vinilo de carga muestra el progreso mientras se preparan las miniaturas y la partida. El juego se habilita desde 760 px con mouse o trackpad.

## Paleta y modos

La extracción muestrea la portada completa, agrupa tonos cercanos en Oklab y conserva hasta 96 colores representativos. Los niveles se calculan con los colores de la imagen: Nivel 1 hasta 10, Nivel 2 de 11 a 50 y Nivel 3 desde 51. Al capturar, el servidor verifica la paleta con la portada original.

Las zonas adicionales se concentran donde hay variaciones de color que la primera división deja sin representar. El algoritmo compara el error perceptual de las propuestas y conserva la que mejor mantiene el color y las transiciones de la portada. Una zona pequeña en el diagnóstico cubre menos de 0.1 % del muestreo, con un mínimo de cuatro píxeles.

- **Fácil** propone pintura por números. Surco crea tres zonas por color, Doble surco seis y Microsurco nueve. El mapa usa una muestra de 176 × 176 px. Las fronteras siguen las formas y las transiciones de la imagen. La paleta conserva los mismos números y colores en las tres variantes. La guía opcional es Blanco y negro.
- **Medio** conserva el pincel, el relleno y el gotero. Añade un lápiz de ancho fijo. Blanco y negro y Máscaras guiadas + zonas + tinta se pueden superponer y tienen controles de intensidad independientes.
- **Difícil** abre el lienzo en blanco con la portada de referencia visible.

El lienzo mantiene el encuadre completo y el zoom va de 50 % a 300 %. «Lienzo pintado» mide la cobertura del dibujo y se actualiza al rellenar, pintar, borrar o deshacer. La opacidad del dibujo y las guías sólo ajustan la vista. La historia PNG de 1080 × 1920 muestra el dibujo, la portada, el modo y la nota. Los cuatro enlaces de escucha conservan las fichas verificadas. Cuando falta alguno, ofrecen una búsqueda por título y artista.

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

## Validación

```sh
node --test tests/cover-drawing.test.mjs
npx playwright test cover-drawing admin-vinyls orbital-journey
```

`scripts/train-cover-drawing.mjs` mantiene el evaluador de parecido en `src/data/coverDrawingModel.json`.
