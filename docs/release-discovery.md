# Releases en descubrimiento

`releaseDiscovery.cjs` se aplica a Catálogo Musical, Tendencias, próximos estrenos, recomendaciones, búsquedas del catálogo y buscador de la navegación. Selecciona la tarjeta con más pistas entre títulos y artistas coincidentes; en empate prefiere evidencia de Spotify y después la ficha del club.

La proyección no actualiza ni fusiona filas de `albums` o `reviews`. El catálogo completo conserva los IDs y todas sus reseñas para perfiles, Leaderboard, XP, detalle e historial. Los contadores de reseñas usan la colección completa; la cantidad de releases visibles usa las tarjetas agrupadas. La tarjeta elegida mantiene sus propias notas, enlaces y tracklist, sin atribuirle una reseña de otra edición.

Deluxe, Remaster y otros calificadores del título permanecen diferenciados, al igual que formatos especiales como conciertos. Si ambas fichas tienen tracklists completos, las grabaciones deben coincidir o la lista menor debe estar contenida en la mayor; se respeta la cantidad de repeticiones de una grabación. Los tracklists incompatibles reciben una marca pública mínima antes de convertirse en tarjetas, para conservar su separación sin enviar canciones ni reseñas al catálogo ligero. Un alias de artista sólo permite asociar créditos que Musiclub ya verificó.

## Referencia editorial de Slayyyter

Record Club sigue entregando `wor$t man in america`, nueve pistas, como entrada semanal. La exclusión de la edición Sony se aplica antes de mostrar resultados externos. Para Tendencias esa referencia se sustituye por el registro comprobado `cb28a97e-7c3d-43fc-94d6-b0f0211442b3`, sólo si conserva el artista Slayyyter, el título combinado y 23 canciones. Se mantienen posición y popularidad de la promoción, con procedencia separada; título, portada, cantidad de pistas y destino vienen de Musiclub.

Sin un registro canónico verificable se omite la entrada excluida, sin inventar una edición. La normalización ocurre después de las cachés de proveedores y también en la interfaz, por lo que futuras sincronizaciones no vuelven a publicar la ficha de nueve pistas. Las URLs históricas y sus reseñas no se borran.
