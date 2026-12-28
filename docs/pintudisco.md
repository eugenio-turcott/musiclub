# Pintudisco

Pintudisco ocupa el acceso principal de Órbita Sonora en `/pintudisco`. Las rutas generales anteriores redirigen al juego. Los recorridos compartidos y el descubrimiento de Pools siguen funcionando en `/orbita-sonora/archivo`, que conserva el progreso de las cuentas.

Cada partida elige un release musical publicado del catálogo con portada y un enlace de escucha a su edición. Se muestran los enlaces guardados y válidos de Spotify, Apple Music, YouTube Music y Deezer. Abren en otra pestaña.

El juego se habilita en ventanas de al menos 760 px con mouse o trackpad. En pantallas táctiles y ventanas estrechas se muestra un aviso. El lienzo conserva las proporciones completas de la portada, sin margen, con un máximo de 896 px en su lado mayor a escala base. El zoom de 50 a 300 % cambia la vista y conserva las coordenadas del dibujo. La portada de referencia se muestra al costado durante Fácil y se esconde al dibujar en Difícil.

## Lienzo y puntuación

- Fácil segmenta los colores en OKLab con un grafo de vecinos. Los límites compartidos se convierten en polígonos cerrados por sus bordes o por el borde de la portada. El calco traza las fronteras entre zonas y el relleno pinta esos mismos polígonos. Los detalles opcionales usan el detector de contornos en una capa independiente. [Segmentación por grafos](https://www.cs.cornell.edu/~dph/papers/seg-ijcv.pdf) · [Detección de contornos](https://docs.opencv.org/4.x/da/d22/tutorial_py_canny.html).
- El vinilo de carga avanza al completar las etapas del sorteo, descarga, decodificación, paleta y, en Fácil, segmentación en un Web Worker. Si el servidor declara el tamaño de la portada, la descarga también actualiza el porcentaje según los bytes recibidos.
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
