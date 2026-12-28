# Pinta el disco

Órbita Sonora enlaza a `/pinta-el-disco`. Cada partida elige un release musical publicado del catálogo con portada y un enlace oficial de escucha. Los enlaces abren en otra pestaña y la partida permanece en la actual.

El juego se habilita en ventanas de al menos 760 px con mouse o trackpad. En pantallas táctiles y ventanas estrechas se muestra un aviso. El lienzo cuadrado crece hasta 896 px y la barra de herramientas permanece al costado al desplazarse.

## Lienzo y puntuación

- Fácil genera contornos a partir de la luminancia y los canales de color. El filtro suaviza el ruido, conserva los máximos de gradiente y conecta los contornos fuertes con bordes vecinos por histéresis. La portada respeta sus proporciones y queda dentro de un margen. El relleno usa regiones contiguas asignadas a los colores de la paleta. [Método de detección de contornos](https://docs.opencv.org/4.x/da/d22/tutorial_py_canny.html).
- Difícil deja inspeccionar la imagen antes de abrir el lienzo. Al empezar sólo aparecen la paleta y las herramientas.
- La evaluación corre en el dispositivo sobre una muestra de 64 × 64. La guía vive en un lienzo separado. Un modelo lineal entrenado por pares combina similitud estructural en dos escalas, posición del color, coincidencia de contornos y distribución de color. La cobertura de tinta ajusta la nota de los trazos parciales. El dibujo queda en memoria durante la partida.
- El modelo se calibra con recreaciones sintéticas. La validación compara réplicas aproximadas, versiones con la composición mezclada y portadas ajenas. Es una estimación de semejanza visual y su evaluación sintética no mide desempeño en dibujos humanos.

## Reproducir el entrenamiento

```sh
node scripts/train-cover-drawing.mjs
node --test tests/cover-drawing.test.mjs
npx playwright test cover-drawing
```

El entrenamiento mantiene separadas las portadas de ajuste y validación. Los pesos y el resultado de validación quedan en `src/data/coverDrawingModel.json`.
