# Rutas Sonoras · V.12.13.0

Gashapon combina una máquina compacta con un mapa de descubrimiento. Sus tres modalidades permiten encontrar afinidades, cruzar entre familias musicales o buscar una sorpresa. Las conexiones explican géneros, artista, sello o país/época que constan en el catálogo; son recomendaciones editoriales, no un análisis acústico.

Una búsqueda permite elegir un disco de partida. Los filtros de género, formato y pendientes están plegados; respetan el alcance del Pool, los descartes y las ediciones existentes. El recorrido de cápsulas abiertas se conserva durante la sesión, separado por cuenta. Un enlace compartido aporta contexto para explorar sin registrar escuchas, reseñas o XP del destinatario.

## Carga y accesibilidad

El navegador recibe tarjetas sin tracklists, comentarios ni correos. Las afinidades personales usan una ruta autenticada sin caché compartida y se vacían al cambiar de cuenta. El mapa dibuja como máximo 64 discos: filtrar o buscar permite llegar al resto. No hay WebGL, simulación continua ni consultas a proveedores por giro. Las miniaturas de Spotify usan su tamaño pequeño.

El tracklist y el editor existente se cargan al pulsar «Reseñar», conservando la lógica de puntuación. Se mantienen foco, teclado, Escape, bloqueo de fondo y aislamiento por cuenta. Las animaciones respetan `prefers-reduced-motion`.

## Auditoría completa y reversible

El diagnóstico inicial de sólo lectura incluyó 2.062 fichas: 6 sin género, 1.025 con uno solo y 1.168 con etiquetas amplias. Una etiqueta amplia no es necesariamente incorrecta. Estas cifras describen el diagnóstico, no un total fijo de producto.

`npm run genres:audit:routes` genera `outputs/v12130/genre-baseline.json`. `--verify=N` contrasta una muestra sin consultar Spotify ni escribir en la base de datos. La primera muestra encontró MusicBrainz saturado (HTTP 503). La repetición del 23 de diciembre obtuvo evidencia parcial para una ficha y dejó once en pausa por indisponibilidad de la fuente: no se aplicaron clasificaciones. El diagnóstico completo no equivale a haber terminado la verificación externa de todo el catálogo.

La migración `20261223220821_sound_routes_genre_audit.sql`, activada con autorización del propietario el 23 de diciembre de 2026, prepara una cola privada para **todos** los releases, incluso los ya clasificados. Su primera carga incluyó 2.062 fichas. La comprobación posterior conservó exactamente las 1.011 reseñas existentes y confirmó que las tres tablas y funciones no permiten acceso a visitantes ni a usuarios autenticados. El trabajo continuo funciona así:

1. El cron de cinco minutos incorpora fichas nuevas y toma dos pendientes por lote. Un bloqueo y arrendamientos persistentes evitan trabajadores simultáneos y recuperan lotes interrumpidos.
2. MusicBrainz contrasta título y crédito del artista, usando IDs cuando existen. Una búsqueda ambigua no elige el primer resultado. Sus relaciones verificadas permiten consultar el release/master de Discogs.
3. Las dos fuentes especializadas deben coincidir para marcar una propuesta como verificada. Las etiquetas de artista y las coincidencias sin identidad confirmada no son evidencia del release. Los estilos desconocidos se registran para revisión, sin inventar etiquetas.
4. Evidencia, propuesta y géneros anteriores quedan guardados. Los desacuerdos conservan la clasificación actual. Sólo el consenso verificado entre ambas fuentes especializadas permite actualizar los géneros automáticamente, comparando primero la identidad y clasificación vigentes.
5. Administración → Géneros permite inspeccionar la evidencia, volver a contrastar pendientes, aceptar propuestas verificadas que sigan pendientes y recuperar la clasificación previa. Una operación atómica compara el estado actual antes de actualizar únicamente `albums.genres`.

Tablas y funciones no conceden acceso a `anon` ni `authenticated`: sólo al servidor con rol de servicio, después de validar administrador o cron. No se alteran reseñas, IDs, canciones, notas, importaciones ni historial de XP.

## Fuentes y pausas

Las dos claves de aplicación de Discogs se guardaron el 23 de diciembre de 2026 en **Production → Runtime variables and secrets** del Worker `musiclub`, en la cuenta de Musiclub. Cloudflare confirmó ambas como **Secret · Value encrypted**. No se copiaron al repositorio ni a archivos locales. La publicación de V.12.13.0 conecta estas credenciales con la cola privada; guardar las claves por sí solo no acredita una consulta autenticada satisfactoria. Los estados y la evidencia del panel administrativo permiten comprobar las respuestas reales y las pausas de cada proveedor.

- MusicBrainz: mínimo 1,25 segundos entre consultas. Se respetan `Retry-After`, HTTP 429 y HTTP 503. Los fallos temporales no agotan intentos; el cron espera durante una pausa global.
- Discogs: IDs de relaciones verificadas. La comprobación real devolvió HTTP 401 también en fichas individuales: se requiere autenticación. Se prefieren `DISCOGS_CONSUMER_KEY` y `DISCOGS_CONSUMER_SECRET`, únicamente en configuración privada, porque autentican la aplicación sin acceder a colecciones privadas, pedidos ni datos de una cuenta. `DISCOGS_TOKEN` se admite por compatibilidad, pero no es necesario generar un token personal. La creación de la aplicación exige aceptar expresamente las condiciones de la API. La cola conserva todos los releases sin consumir consultas ni intentos hasta conectar esa fuente. No se fuerza el acceso ni se sustituye con scraping.
- Caché: las consultas de Discogs caducan a las seis horas y sólo conservan identidad, géneros y estilos; no almacenan imágenes, datos de usuarios ni datos del mercado. MusicBrainz conserva respuestas válidas 30 días y no encontrados un día. Lotes y consultas tienen límites de tiempo.
- Spotify conserva su prioridad para identidad, edición y tracklist; esta auditoría no consume su cuota. La evidencia parcial necesita revisión editorial.

## Validación

`tests/sound-routes.test.mjs` comprueba afinidades, azar sobre todo el pool, ediciones, restauración, consenso, caché, pausas y migración reversible en PostgreSQL local. `tests/browser/sound-routes.spec.mjs` comprueba el contrato de lectura de las rutas históricas. `tests/browser/orbital-journey.spec.mjs` comprueba las redirecciones hacia Pintudisco y Pool Musical.

## Evolución V.12.16.0

La biblioteca y el guardado por cuenta se documentan en [Órbita Sonora](genre-library.md). Las etiquetas archivadas permanecen multivaluadas como evidencia, mientras que el destino asignado a cada release es único. La comprobación automática propone también un solo género. El bloqueo de MusicBrainz ya no impide consultar Discogs si esa fuente está disponible; sólo una pausa simultánea detiene el lote completo. Sin relación verificada, una búsqueda de master exige título y crédito exactos y descarta ambigüedades. Zig Zag aporta vínculos públicos comprobados por artista, título y año, nunca otra votación independiente de los mismos datos de Discogs ni etiquetas de artista aplicadas a todos sus álbumes. No se consulta su API privada.

La migración nueva conserva el archivo de clasificaciones y vuelve a poner todos los releases en revisión, sin declarar completa la auditoría externa. Los informes de preparación son de sólo lectura y no activan cambios en producción.
