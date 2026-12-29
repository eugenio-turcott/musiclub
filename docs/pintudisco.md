# Pintadisco

El juego vive en `/pintadisco`. Las rutas anteriores redirigen y conservan el filtro de género. El campo distribuye hasta 200 portadas que se desplazan por la ventana. El cursor o el teclado permiten enfocar cada portada antes de atraparla. El vinilo de carga muestra el progreso mientras se preparan las miniaturas y la partida. El juego se habilita desde 760 px con mouse o trackpad.

## Paleta y modos

La extracción muestrea la portada completa, agrupa tonos cercanos en Oklab y conserva hasta 96 colores representativos. Los niveles se calculan con los colores de la imagen: Nivel 1 hasta 10, Nivel 2 de 11 a 50 y Nivel 3 desde 51. Al capturar, el servidor verifica la paleta con la portada original.

Las zonas adicionales se concentran donde hay variaciones de color que la primera división deja sin representar. El algoritmo compara el error perceptual de las propuestas y conserva la que mejor mantiene el color y las transiciones de la portada. Una zona pequeña en el diagnóstico cubre menos de 0.1 % del muestreo, con un mínimo de cuatro píxeles.

- **Fácil** propone pintura por números. Surco crea una zona por color, Doble surco duplica el número de zonas y Microsurco lo triplica. Las fronteras siguen la forma y las transiciones de la imagen. La paleta conserva los mismos números y colores en las tres variantes. La única guía opcional es Blanco y negro.
- **Medio** conserva el pincel, el relleno y el gotero. Añade un lápiz de ancho fijo. Blanco y negro y Máscaras guiadas + zonas + tinta se pueden superponer y tienen controles de intensidad independientes.
- **Difícil** abre el lienzo en blanco con la portada de referencia visible.

El lienzo mantiene el encuadre completo y el zoom va de 50 % a 300 %. «Lienzo pintado» mide la cobertura del dibujo y se actualiza al rellenar, pintar, borrar o deshacer. La opacidad del dibujo y las guías sólo ajustan la vista. La historia PNG de 1080 × 1920 muestra el dibujo, la portada, el modo y la nota. Los cuatro enlaces de escucha conservan las fichas verificadas. Cuando falta alguno, ofrecen una búsqueda por título y artista.

## Recompensas

| Nivel de portada | XP base | Surco | Doble surco | Microsurco | Medio | Difícil |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 500 | 750 | 1 000 | 1 500 | 3 500 | 6 500 |
| 2 | 1 000 | 1 250 | 1 500 | 2 000 | 4 000 | 7 000 |
| 3 | 2 000 | 2 250 | 2 500 | 3 000 | 5 000 | 8 000 |

Las columnas de los modos muestran la XP total con nota de 100. Los bonos respectivos son 250, 500, 1 000, 3 000 y 6 000. La partida acredita `(XP del nivel + XP del modo) × nota / 100`, redondeada al entero más cercano. El servidor mide forma, color y composición y acredita cada partida completada una vez. La XP se ve en Mi Perfil, dentro de Insignias y Niveles, y suma al Leaderboard. Las partidas iniciadas con las reglas anteriores conservan su fórmula.

## Preparación diaria

Aplica `supabase/migrations/20261229174612_pintadisco_modes_and_guides.sql` antes de desplegar V.13.7.0. El workflow `.github/workflows/pintadisco-guides.yml` ejecuta una tanda de hasta 120 portadas cuando cambia su configuración o se incorpora una fuente de carátulas. También se puede iniciar manualmente y se vuelve a ejecutar cada día a las 09:41 UTC con un límite de 800 portadas. Usa las credenciales privadas configuradas para el catálogo y da prioridad a los errores cuya fuente ya es compatible, a las portadas pendientes y a las preparadas con un algoritmo anterior. Reintenta los otros errores al cabo de tres días y revisa las fuentes completadas después de 30 días. La huella del archivo permite reutilizar resultados iguales.

Cada portada preparada tiene cinco vistas WebP y un mapa JSON para el juego. El trabajo guarda las métricas frente al original para cada vista y cada reconstrucción en color. El porcentaje de la lista de administración corresponde a la reconstrucción en color de Microsurco. El botón de porcentaje abre el desglose, y los botones de guía abren una comparación visual. La vista se encuentra en Administración, en Guías de Pintadisco. Las fuentes que no se puedan preparar se registran en la lista. El navegador conserva la preparación local mientras llega una guía válida al almacenamiento.

## Validación

```sh
node --test tests/cover-drawing.test.mjs
npx playwright test cover-drawing orbital-journey
```

`scripts/train-cover-drawing.mjs` mantiene el evaluador de parecido en `src/data/coverDrawingModel.json`.
