# Pintudisco

El juego vive en `/pintudisco`. Los enlaces del juego anterior abren Pintudisco y conservan el filtro de género si lo traían. Los enlaces a una temporada abren Pool Musical. Las propuestas se consultan en la propia sala. Mi Perfil muestra Escuchar más tarde; los antiguos descartes quedan en el historial de datos.

El campo distribuye hasta 200 portadas que se desplazan por la ventana. Al acercarte con el cursor a una, se amplía con el título y el artista mientras las vecinas se apartan. Al capturarla, la cápsula y la portada se encuentran en el centro de la pantalla y dejan paso a la elección de dificultad. Puedes usar Tab para ver una portada y Enter para capturarla. El campo respeta la preferencia de movimiento reducido. El navegador carga miniaturas por tandas mientras el vinilo muestra el avance. El arte completo se pide al capturar para comprobar el nivel con la portada original.

La partida se habilita a partir de 760 px con mouse o trackpad. La mesa se distribuye a lo ancho con herramientas, lienzo y portada original. El lienzo conserva las proporciones y el encuadre completo. El zoom de 50 a 300 % mantiene las coordenadas del dibujo.

## Guía y escucha

Fácil permite activar por separado «Blanco y negro» y «Máscaras guiadas + zonas + tinta». Puedes superponer las dos guías u ocultarlas. El contorno de la segunda sale de las mismas zonas cerradas que usa el bote de pintura, y la tinta fina recupera detalles de la portada. El control de intensidad ajusta las guías visibles. Difícil abre un lienzo en blanco con la portada de referencia al lado. La historia descargable incluye esa portada en ambos modos.

En ambos modos, «Opacidad del dibujo» ajusta cómo se ve la pintura sobre el fondo. «Lienzo pintado», al lado de «Cambiar dificultad», muestra la proporción del lienzo cubierta por tinta. Se actualiza al pintar, rellenar, borrar y deshacer. Los ajustes de vista quedan fuera del porcentaje, la calificación y la imagen compartida.

El círculo del cursor indica el grosor del pincel o la goma al nivel de zoom actual. En Fácil, rellena dentro de un contorno cerrado que dibujaste o usa las zonas de la portada. El gotero toma colores directamente de la portada de referencia. Las fichas ofrecen Spotify, Apple Music, YouTube Music y Deezer. Si falta un enlace de la edición, se abre una búsqueda por artista y título.

La paleta extrae hasta 96 tonos representativos junto con los dominantes y los neutros del lienzo. Las historias se generan en el navegador en PNG de 1080 × 1920 y muestran el dibujo, la portada, el modo y la nota.

## Recompensas

| Complejidad de la portada | XP base |
| --- | ---: |
| Nivel 1 | 500 |
| Nivel 2 | 1 000 |
| Nivel 3 | 2 000 |

| Modo | XP base |
| --- | ---: |
| Fácil | 1 000 |
| Difícil | 5 000 |

La recompensa entera es `(XP del nivel + XP del modo) × nota / 100`. Una portada de Nivel 1 en Fácil con 85 obtiene 1 275 XP. La nota combina formas, color y composición. Para guardar XP, el servidor compara una muestra del dibujo con la portada de la partida y acredita una sola vez por partida completada. Cada partida cerrada aporta al Leaderboard. En Mi Perfil, abre Insignias & Niveles y busca la tarjeta Pintudisco dentro de Puntuación de Club. El contador del juego abre esa tarjeta. La muestra se usa para calificar en el momento.

El evaluador usa muestras de 64 × 64, similitud estructural a dos escalas, coincidencia de contornos y distribución espacial y global de color. La cobertura de tinta ajusta la nota de los dibujos parciales. Se calibró con recreaciones sintéticas y su nota estima el parecido visual.

Aplica `supabase/migrations/20261228180000_pintudisco_xp.sql` en el entorno de destino antes de habilitar la acreditación. Las cuentas pueden leer sus partidas y el desglose público usa exclusivamente los totales de partidas completadas.

## Validación

```sh
node scripts/train-cover-drawing.mjs
node --test tests/cover-drawing.test.mjs
npx playwright test cover-drawing
```

El entrenamiento separa las portadas de ajuste y validación. Los pesos y el resultado se guardan en `src/data/coverDrawingModel.json`.
