# Órbita Sonora · V.12.16.0

Los vinilos originales de Musiclub son los destinos de descubrimiento. Se conservan `/gashapon`, sus enlaces, filtros de formato, reseñas, cola, descartes y apertura de cápsulas.

## Un destino por release

El vocabulario combina MusicBrainz y la concordancia pública de los 753 estilos de [Zig Zag](https://www.zig-zag.fm/genres), que declara Discogs como origen. Suma 2.473 nombres en esta revisión, sin cifra fija en la interfaz. No se copian mapa, posiciones, colores, audio ni clasificaciones de artista.

House, Post-Punk, Neo Soul, Boom Bap, Ambient y Cumbia abren la órbita. Pop sigue siendo consultable cuando es la clasificación disponible, pero no es una isla inicial ni una familia principal del selector. El orden de descubrimiento antepone estilos específicos a etiquetas paraguas. Nunca rellena una clasificación vacía con Pop ni inventa subgéneros para aparentar variedad.

`primaryReleaseGenres` selecciona un estilo aportado por la fuente, en su orden; si sólo hay etiquetas amplias conserva la primera. Esto no equivale a verificación externa. La normalización de evidencia sigue siendo multivaluada. La migración `20261224155307_single_release_genre.sql` archiva todas las etiquetas originales y su identidad, reduce el género asignado y protege también altas y ediciones posteriores. No combina ediciones ni modifica IDs, tracks, reseñas o notas. No escribe XP ni actividad nueva; las métricas de géneros usan la clasificación asignada. Las fichas sin evidencia de género quedan pendientes, sin etiquetas inventadas. La preparación de sólo lectura del 24 de diciembre abarcó las 2.063 fichas guardadas y 1.011 reseñas: 1.032 listas se reducen a un destino y seis siguen sin evidencia. La concordancia pública encontró 111 vínculos entre 182 páginas de artista; no constituye una verificación externa completa de todas las clasificaciones.

Catálogo, fichas, discografías, búsquedas y descubrimiento usan la misma proyección. Variantes agrupadas conservan el género de su representante. Conectar dos destinos explora la unión de sus discos; cada release sigue teniendo un género. Las afinidades de familia no afirman que un álbum lleve ambas etiquetas.

## Concordancia con Zig Zag

El lector usa sólo el sitemap público de artistas y las fichas públicas con JSON-LD. Un vínculo exige artista, título de edición y año coincidentes: no elimina Deluxe, remaster o bonus para forzar coincidencias. Esas páginas no enumeran todo el catálogo; una ausencia no prueba que un álbum no exista. El vínculo se registra como `listed`, sin tomar géneros del artista o de una canción para clasificar el álbum, ni contar Zig Zag como fuente independiente de Discogs.

`scripts/prepare-primary-genre-audit.mjs` prepara el plan público y `scripts/compare-zigzag-catalog.mjs` contrasta todos los artistas candidatos, con caché y una consulta por vez. Sus informes en `outputs/v12160/` no escriben en producción ni consumen Spotify. La auditoría privada continúa contrastando todo el catálogo, incluyendo géneros ya guardados. Discogs puede buscar un master exacto si falta la relación de MusicBrainz; resultados ambiguos no eligen el primero. Sólo consenso entre fuentes especializadas permite aplicar automáticamente un género principal. Las etiquetas previas permanecen en el archivo privado.

## Recorrido por cuenta

`user_sound_journey_events` conserva visitas, aperturas y reinicios como eventos inmutables. La clave `(user_id,event_id)` hace los reintentos idempotentes. RLS permite leer y añadir sólo eventos propios; visitantes no tienen acceso y los clientes no actualizan ni borran eventos. La función es `security invoker` y no usa metadatos editables para autorizar. El cliente comprueba la cuenta de la respuesta.

La colección guarda todos los géneros explorados; la ruta visible conserva hasta 32 pasos y distingue las cápsulas del recorrido activo del historial de 24 descubrimientos que se conserva al reiniciar. «Nuevo recorrido» reinicia la ruta activa, conservando la colección, reseñas, cola y descartes. No concede XP ni afirma escuchas. Dos dispositivos añaden eventos sin reemplazar el documento del otro. Al volver a la página o recuperar conexión se sincronizan.

La bandeja local por cuenta conserva cambios sin conexión y muestra su estado y un reintento. La sesión anterior se migra sólo a la misma cuenta, nunca de invitado a miembro. Los enlaces compartidos no importan visitas ajenas. Invitados conservan su recorrido en ese navegador y ven cómo continuarlo entre dispositivos.

## Rapidez y compartir

La escena dibuja seis vecinos y dos portadas. El gesto cambia una propiedad CSS por fotograma y conserva el desplazamiento vertical nativo; no hay WebGL ni animación permanente. Aguja, flechas, búsqueda, filtros y cápsulas admiten teclado y movimiento reducido. La biblioteca pagina 24 estilos, sin consultas externas al navegar. Tracklists y editor cargan al reseñar.

El PNG 1080 × 1920 se genera al compartir. Incluye elementos propios, hasta 32 segmentos de color y tres portadas, con respaldo gráfico. Las cifras reflejan la colección completa. El enlace sólo lleva los últimos IDs de género, sin correos, identificadores de cuenta ni comentarios privados.

## Validación y activación

PostgreSQL local verifica aislamiento, permisos, altas, reducción, archivo e integridad de reseñas. Las pruebas del almacén verifican dos dispositivos, reintentos, cierre sin conexión y colección mayor de 32 estilos. Navegador cubre escritorio, móvil, 320 px, compartir, apertura original y ausencia de Pop como isla inicial.

Las dos migraciones se preparan y prueban localmente antes de solicitar publicación. Los informes de sólo lectura no activan los cambios en producción.
