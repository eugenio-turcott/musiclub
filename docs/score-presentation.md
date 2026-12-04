# Presentación de calificaciones · V.12.5.5

`displayScore` normaliza únicamente la etiqueta de un diez perfecto: `10.00`, `10.0` y `10` se presentan como `10`. Cada superficie conserva su precisión para las demás notas. No modifica notas almacenadas, redondeos del algoritmo, ordenamientos ni ponderaciones.

El formato se comparte en fichas, reseñas, catálogo y géneros, artistas, recomendaciones, perfiles, leaderboard, rankings, inicio, ejemplos interactivos, resumen anual y tarjetas exportadas. Los decimales de geometría y bonus no son calificaciones y se conservan.

En la reseña registrada y el resumen, las pantallas compactas muestran los seis criterios en dos filas de tres; General ocupa la fila inferior completa. En escritorio se conserva la fila de siete. La nota ponderada se alinea a la derecha.

`ReviewReceipt` usa `getSortedTrackRatings`, la misma resolución de IDs, alias y nombres usada en las reseñas de la comunidad. Ordena de mayor a menor nota, con el índice del tracklist como desempate. Muestra el número de pista y, en releases de varios discos, el número de disco. Las referencias sin correspondencia conservan el nombre disponible y muestran un guion en lugar de inventar un número.
