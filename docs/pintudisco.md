# Pintudisco

El juego vive en `/pintudisco`. Los recorridos compartidos de Órbita Sonora y el descubrimiento de Pools siguen en `/orbita-sonora/archivo`, junto al progreso guardado de las cuentas.

El campo sortea hasta 18 portadas de releases publicados con una imagen disponible y al menos un enlace directo de escucha. El sorteo rota entre los formatos disponibles. Se carga por tandas en computadora y se puede filtrar por nivel antes de lanzar la cápsula. Azar elige entre las portadas disponibles con el filtro activo.

La partida se habilita a partir de 760 px con mouse o trackpad. El lienzo cubre toda la portada y conserva su proporción con un máximo de 896 px en el lado mayor. El zoom de 50 a 300 % conserva las coordenadas del dibujo. El vinilo de progreso muestra las etapas de descarga, apertura de la imagen, paleta y segmentación en Fácil.

## Complejidad y calco

La clasificación estima el trabajo de dibujar una portada a partir de la densidad de bordes, su distribución y la textura. Usa la imagen a 64 × 64 y tres rangos calibrados con portadas del catálogo. Fácil y Difícil son decisiones aparte. Fácil muestra el calco y habilita el relleno. Difícil muestra la referencia hasta que empieza el dibujo de memoria.

El calco base segmenta en OKLab con un grafo de vecinos. El nivel ajusta la resolución y el tamaño mínimo de las zonas para conservar detalles en portadas más complejas. El contorno y el relleno comparten la geometría de cada zona cerrada. Los detalles finos se pueden activar de forma independiente. La capa neuronal usa TEED para detectar contornos, adelgaza la salida y retira los trazos superpuestos a las uniones del relleno. [Segmentación por grafos](https://www.cs.cornell.edu/~dph/papers/seg-ijcv.pdf), [Detección de contornos](https://docs.opencv.org/4.x/da/d22/tutorial_py_canny.html).

La paleta extrae hasta 96 tonos representativos, además de los dominantes y los neutros del lienzo. El gotero permite elegir colores durante Fácil y guardar tonos durante la vista previa de Difícil. Las historias se generan en el navegador en PNG de 1080 × 1920 y muestran el dibujo, la portada, el modo y la nota.

TEED aporta un detector de bordes ligero de 58 mil parámetros. El navegador carga ONNX Runtime cuando se pide la capa y ejecuta el modelo en un Worker. ControlNet se evaluó como referencia para las opciones de bordes y line art que condicionan un modelo de generación de imágenes. La arquitectura del juego necesita conservar coordenadas y zonas de la portada al colorear. [TEED](https://arxiv.org/abs/2308.06468), [ControlNet 1.1](https://github.com/lllyasviel/ControlNet-v1-1-nightly), [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/env-flags-and-session-options.html).

El [modelo ONNX fijado a una revisión](https://huggingface.co/Shaboomi/teed-onnx/tree/21b62020eba372c54ef1d9c07f9a3eb8adc364ab) y su licencia MIT se sirven desde `public/pintudisco-model`. `scripts/prepare-pintudisco-runtime.mjs` prepara los recursos WASM de la versión de ONNX Runtime fijada en npm.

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
