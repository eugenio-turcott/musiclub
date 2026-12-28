# Pintudisco

Pintudisco ocupa el acceso principal de Órbita Sonora en `/pintudisco`. Las rutas generales anteriores redirigen al juego. Los recorridos compartidos y el descubrimiento de Pools siguen funcionando en `/orbita-sonora/archivo`, que conserva el progreso de las cuentas.

Cada partida elige un release musical publicado del catálogo con portada y un enlace de escucha a su edición. Se muestran los enlaces guardados y válidos de Spotify, Apple Music, YouTube Music y Deezer. Abren en otra pestaña.

El juego se habilita en ventanas de al menos 760 px con mouse o trackpad. En pantallas táctiles y ventanas estrechas se muestra un aviso. El lienzo cuadrado crece hasta 896 px y la barra de herramientas permanece al costado al desplazarse.

## Lienzo y puntuación

- Fácil genera trazos principales y secundarios en dos escalas a partir de la luminancia y los canales de color. La portada respeta sus proporciones y queda dentro de un margen. El relleno suaviza los bordes de regiones contiguas. [Método de detección de contornos](https://docs.opencv.org/4.x/da/d22/tutorial_py_canny.html).
- La paleta agrupa los colores de la portada y extrae hasta 96 tonos representativos, además de los dominantes y los neutros del lienzo. El gotero permite elegir tonos en Fácil y guardar muestras de la portada durante la vista previa de Difícil.
- La historia de 1080 × 1920 reúne el dibujo y la portada original lado a lado. Incluye la calificación, el modo y el release. Se crea en el dispositivo como PNG y usa el menú nativo de compartir cuando está disponible.
- La evaluación corre en el dispositivo sobre una muestra de 64 × 64. La guía vive en un lienzo separado. Un modelo lineal entrenado por pares combina similitud estructural en dos escalas, posición del color, coincidencia de contornos y distribución de color. La cobertura de tinta ajusta la nota de los trazos parciales. El dibujo queda en memoria durante la partida.
- El modelo se calibra con recreaciones sintéticas. La validación compara réplicas aproximadas, versiones con la composición mezclada y portadas ajenas. Es una estimación de semejanza visual y su evaluación sintética no mide desempeño en dibujos humanos.

## Reproducir el entrenamiento

```sh
node scripts/train-cover-drawing.mjs
node --test tests/cover-drawing.test.mjs
npx playwright test cover-drawing
```

El entrenamiento mantiene separadas las portadas de ajuste y validación. Los pesos y el resultado de validación quedan en `src/data/coverDrawingModel.json`.
