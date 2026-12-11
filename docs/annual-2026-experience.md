# Musiclub 2026: historias y presentación

La edición adapta recursos descritos en [Wrapped 2026](https://newsroom.spotify.com/2026-12-02/2026-wrapped-user-experience/) y [Listening Receipts](https://newsroom.spotify.com/2026-12-02/wrapped-explained-listening-receipts/): un comienzo personal, tarjetas de artistas, identidad musical, contexto para las cifras y recuerdos para compartir.

En Musiclub, la primera escucha se traduce en primera reseña publicada; las tarjetas de artistas cuentan releases reseñados y notas; el viaje temporal agrupa años de lanzamiento. La firma musical y la emoción del año describen géneros, comentarios, artistas y ánimos elegidos. No se deducen reproducciones, minutos, ubicación, edad ni relaciones personales. La información insuficiente omite una historia.

El podio usa el cálculo de XP y el orden del Leaderboard general existente, no una clasificación anual alternativa. Se serializan únicamente sus cinco primeros perfiles públicos y cifras necesarias. Las vistas administrativas conservan el usuario autenticado y bloquean la exportación de historias personales ajenas; los rankings públicos y el podio sí se pueden preparar como imágenes.

La fusión de la marca se liga al desplazamiento con un solo frame pendiente. Texto y partículas respetan pausa y movimiento reducido. Los tres rankings comparten tipografía; en teléfonos la portada crece y el contenido conserva desplazamiento nativo cuando lo necesita. Los enlaces de capítulos alinean la sección con el borde inferior del encabezado.

En V.12.6.1 los recorridos se diferencian: ranking personal horizontal, cuenta regresiva vertical para el club y mosaico interactivo para el mundo. La fusión sucede en la marca del encabezado. Los enlaces internos saltan de inmediato; los textos y gráficas se revelan con un ritmo de 0.85–1 segundo y respetan pausa y movimiento reducido.

Las voces se vuelven a seleccionar con una semilla por petición. El emparejamiento conserva autores, exige comentario escrito y evita repetir discos cuando existe una asignación completa. Las dos listas globales son disjuntas. Las playlists públicas se ordenan por Me gusta, sin enviar votos ni información de sus autores al navegador.

La selección de diciembre está documentada en [el registro verificado](data/annual-2026-curation-20261207.json). Usa los mejores EPs y sencillos, no el listado de popularidad. El corte de las notas globales anteriores se conserva separado de la revisión editorial del 7 de diciembre. Para regenerar el snapshot base, aplicar después `node scripts/refresh-annual-curation.mjs`. Las nuevas portadas se guardan con resolución real, y cada incorporación al catálogo tiene tracklist oficial, géneros normalizados y colores extraídos de su imagen.

En V.12.6.2 cada historia tiene su propia composición en pantalla y en la exportación: funda inicial, mapa de géneros, abanico del artista, recorrido por décadas, órbita de emociones y secuencia de la racha. Los capítulos de géneros, álbumes y meses tienen gráficos propios. Cada portada se selecciona entre releases reseñados que cumplen el tema; una imagen ausente no se rellena con un disco ajeno. Las estadísticas y las reglas de acceso no cambian.

En V.12.6.3 el XP total del club usa exactamente el cálculo del perfil y el Leaderboard (actividad, insignias, récords y Grammy), consultado en una sola instantánea con el podio. Se distingue del subtotal de actividad de 2026, que sigue contando únicamente las reseñas del año. La respuesta privada sólo añade el desglose de la persona autenticada o de la cuenta resuelta por la vista administrativa; no envía la clasificación completa ni reseñas ajenas. Si la puntuación no está disponible, no se inventa un total a partir del subtotal anual.

Las portadas públicas del CDN de Deezer se cargan directamente con CORS anónimo; si fallan, se intenta el proxy existente. Los errores no se guardan permanentemente. Las fuentes locales y privadas conservan su ruta directa, y una portada inaccesible muestra una funda de Musiclub con el título correcto.


## V.12.9.0 · Biblioteca crítica y recorrido móvil

La [revisión del 11 de diciembre](data/annual-2026-critics-20261211.json) conserva el orden del [consenso de listas anuales de crítica de Record Club](https://record.club/2026/critics/releases/albums). Se contrastaron listas de Pitchfork, Rolling Stone y Lindsay Zoladz; no se contaron agregadores dos veces ni se usaron notas de usuarios para determinar puestos. Es una instantánea provisional, con fuente y método desplegables. Las notas de Musiclub se muestran separadas. Dieciocho destinos están en el catálogo; fata morgana y Somewhere Good enlazan a sus ediciones oficiales en Apple Music mientras no tengan ficha de Musiclub, sin inventar IDs ni tracklists. Las nuevas portadas tienen 640 o 1200 píxeles reales. El script de actualización reaplica ambas revisiones en orden.

El calendario es una selección editorial de doce álbumes, uno por mes, no un premio mensual. Cada fecha coincide con su mes, incluye noviembre y diciembre y conserva NITROUS. Se presenta en cuatro trimestres de portadas.

Móvil usa páginas nativas para el ranking personal y listas desplegables para el club; no convierte veinte discos en una sección de muchas alturas de pantalla. Las posiciones de escenas se miden al cambiar el tamaño/contenido, no en cada frame de scroll; la fusión compleja se reserva al escritorio y el mural se pausa cuando no se ve. El movimiento reducido se respeta.

Las composiciones personales reservan margen para rotaciones, vinilos y sellos. Tus épocas excluye sencillos de las portadas, conservándolos en las cifras de actividad. Las cinco proporciones de exportación (historia, publicación, cuadrada, horizontal y compacta) comparten zonas de composición y tipografía de mayor tamaño. La vista previa conserva su proporción completa: no recorta encabezado ni pie.

Las reseñas completadas desde RYM se incluyen por su fecha de publicación en Musiclub, también en las estadísticas, voces y ranking. Los pendientes privados, borradores, reseñas de otro año y publicaciones futuras no entran. No se reescriben sus notas ni fechas. El XP total del club conserva su ámbito y cálculo compartido.
