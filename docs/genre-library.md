# Órbita Sonora · V.13.0.1

La dirección de Órbita Sonora es `/orbita-sonora`. Los enlaces anteriores a `/gashapon` y `/gacha` redirigen con sus parámetros de género, Pool o recorrido. El tablero conserva los filtros, la cola, los descartes y la apertura de cápsulas.

Prensa tu vinilo muestra una tornamesa con tres surcos. Arrastrar la aguja permite ver fragmentos de portadas y abre una cápsula al soltarla. También se puede tocar un surco o usar sus botones con el teclado. El botón de prensar aparece al revelar una cápsula de un género que todavía no forma parte de la edición.

La cápsula revelada muestra el vinilo y la portada como pieza principal, con las acciones de prensar y reseñar junto a los datos del release. En móvil se apilan el arte y la ficha. Los servicios de escucha y las acciones de biblioteca ocupan su propia zona al pie.

Mi vinilo guarda el prensado parcial o completo y la colección de géneros. Tres géneros distintos habilitan la historia de la edición. Empezar otro recorrido conserva la edición y los géneros guardados. La edición terminada permite seguir abriendo cápsulas.

Aplicar `supabase/migrations/20261228153431_vinyl_press.sql` antes de publicar la V.13.0.0. La función del recorrido admite eventos de prensado con los permisos privados existentes. La sincronización ordena los eventos por fecha e identificador y conserva los primeros tres géneros distintos al reunir actividad de varios dispositivos.

## Un destino por release

El vocabulario combina MusicBrainz y la concordancia pública de los 753 estilos de [Zig Zag](https://www.zig-zag.fm/genres), que declara Discogs como origen. Suma 2.473 nombres en esta revisión, sin cifra fija en la interfaz. No se copian mapa, posiciones, colores, audio ni clasificaciones de artista.

La aguja ofrece hasta tres releases, con preferencia por géneros distintos que falten en la edición. Pop sigue siendo consultable cuando es la clasificación disponible. El sistema nunca rellena una clasificación vacía con Pop ni inventa subgéneros para aparentar variedad.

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

El tablero muestra tres próximos géneros y un vinilo central. Elegir un destino actualiza el tablero y registra el género en el recorrido. El botón de cambiar opciones y el gesto horizontal muestran otros destinos, mientras el desplazamiento vertical sigue siendo nativo. El azar busca estilos con discos y favorece los que faltan en la colección. Desde el tablero se puede abrir una cápsula o elegir el disco mostrado. Géneros, Mi vinilo y Ajustes abren paneles independientes. Los filtros de formato, afinidad, puentes y descartes siguen en Ajustes. La biblioteca pagina 24 estilos y el recorrido no consulta proveedores externos. El tracklist y el editor cargan al reseñar.

El PNG 1080 × 1920 se genera al compartir. Incluye elementos propios, hasta 32 segmentos de color y tres portadas, con respaldo gráfico. Las cifras reflejan la colección completa. El enlace sólo lleva los últimos IDs de género, sin correos, identificadores de cuenta ni comentarios privados.

## Validación y activación

PostgreSQL local verifica aislamiento, permisos, altas, reducción, archivo e integridad de reseñas. Las pruebas del almacén verifican dos dispositivos, reintentos, cierre sin conexión y colección mayor de 32 estilos. Navegador cubre los saltos, la colección por cuenta, la apertura original, el panel de géneros y los controles en una pantalla de 320 px.

El tablero reutiliza la clasificación del catálogo y los recorridos guardados de cada cuenta.
