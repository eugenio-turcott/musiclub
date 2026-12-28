# Pintudisco

El juego vive en `/pintudisco`. Los recorridos compartidos de Órbita Sonora y el descubrimiento de Pools siguen en `/orbita-sonora/archivo`, junto al progreso guardado de las cuentas.

El campo distribuye hasta 200 portadas por la ventana. El sorteo rota entre formatos y admite géneros, niveles y Azar. El navegador carga miniaturas por tandas mientras el vinilo muestra el avance. El arte completo se pide al capturar para comprobar el nivel de la portada y preparar la partida. La selección por nivel usa estimaciones de las miniaturas que el proveedor permite analizar.

La partida se habilita a partir de 760 px con mouse o trackpad. La mesa se distribuye a lo ancho con herramientas, lienzo y portada original. El lienzo conserva las proporciones y el encuadre completo. El zoom de 50 a 300 % mantiene las coordenadas del dibujo.

## Calco y escucha

Fácil muestra el calco y habilita el relleno. Difícil abre un lienzo en blanco con la portada de referencia al lado. Las fichas ofrecen Spotify, Apple Music, YouTube Music y Deezer. Cuando falta el enlace de una edición en alguna plataforma, el botón abre la búsqueda del artista y el título.

El calco híbrido crea máscaras automáticamente a partir del contraste local y los colores del marco. Una rama para portadas de tinta conserva trazos y figuras pequeñas de alto contraste. El grafo OKLab mantiene las fronteras de las máscaras y genera regiones cerradas. El trazo y el relleno se proyectan de la misma geometría. Los detalles finos se añaden con una diferencia de gaussianas extendida y se pueden activar desde el lienzo. [Segmentación por grafos](https://www.cs.cornell.edu/~dph/papers/seg-ijcv.pdf), [XDoG](https://www.cs.princeton.edu/courses/archive/spring16/cos426/papers/Winnemoeller12.pdf).

La paleta extrae hasta 96 tonos representativos junto con los dominantes y los neutros del lienzo. Las historias se generan en el navegador en PNG de 1080 × 1920 y muestran el dibujo, la portada, el modo y la nota.

## Recompensas

| Complejidad de la portada | XP base |
| --- | ---: |
| Nivel 1 | 500 |
| Nivel 2 | 100 |
| Nivel 3 | 2 000 |

| Modo | XP base |
| --- | ---: |
| Fácil | 1 000 |
| Difícil | 5 000 |

La recompensa entera es `(XP del nivel + XP del modo) × nota / 100`. Una portada de Nivel 1 en Fácil con 85 obtiene 1 275 XP. La nota combina formas, color y composición. Para guardar XP, el servidor compara una muestra del dibujo con la portada de la partida y acredita una sola vez por partida completada. Mi Perfil y el Leaderboard consultan el total de partidas completadas. La muestra se usa para calificar en el momento.

El evaluador usa muestras de 64 × 64, similitud estructural a dos escalas, coincidencia de contornos y distribución espacial y global de color. La cobertura de tinta ajusta la nota de los dibujos parciales. Se calibró con recreaciones sintéticas y su nota estima el parecido visual.

Aplica `supabase/migrations/20261228180000_pintudisco_xp.sql` en el entorno de destino antes de habilitar la acreditación. Las cuentas pueden leer sus partidas y el desglose público usa exclusivamente los totales de partidas completadas.

## Validación

```sh
node scripts/train-cover-drawing.mjs
node --test tests/cover-drawing.test.mjs
npx playwright test cover-drawing
```

El entrenamiento separa las portadas de ajuste y validación. Los pesos y el resultado se guardan en `src/data/coverDrawingModel.json`.
