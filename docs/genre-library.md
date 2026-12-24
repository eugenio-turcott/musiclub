# Órbita Sonora · V.12.14.0

La viniloteca sustituye la máquina y el mapa de Gashapon por los vinilos originales de los géneros de Musiclub. La dirección `/gashapon` y sus enlaces de Pool, género y rutas compartidas se conservan para no romper accesos existentes. Los puntos de entrada muestran Órbita Sonora.

## Una colección completa

El vocabulario procede de `genreCatalog.cjs`: 2.259 géneros y estilos en la revisión inicial, sin una cifra fija en la interfaz. La colección no se limita a los géneros presentes en los releases. Los que aún no tienen discos se pueden consultar y seleccionar, pero no generan recomendaciones falsas.

La búsqueda recorre todos los nombres, alias y familias, prioriza la coincidencia exacta y tolera acentos. Disponibilidad, familia, orden y paginación se combinan; sólo se dibujan 24 vinilos por página. No se ocultan géneros detrás de un límite de resultados ni se cargan miles de SVG simultáneamente.

## Cruces con significado

Seleccionar un vinilo filtra por su etiqueta real. Cruzarlo con otro exige que el mismo release tenga ambas etiquetas. Las conexiones con un contador «en común» proceden de la coocurrencia en releases; una afinidad de familia se distingue como tal. No se cambian géneros, tracklists, ediciones ni reseñas. Las familias son un apoyo de exploración, no una afirmación de linaje histórico o análisis acústico.

Los contadores y cruces respetan el alcance del Pool, formatos, pendientes y descartes del usuario. Se pueden compartir `genero` y `cruce` sin registrar escuchas o actividad de quien abre el enlace. Un género sin resultados conserva su vinilo y explica la ausencia; la acción de descubrir queda desactivada.

## El momento de descubrir

Se conserva `GashaponReveal` y su apertura de cápsula. Desaparecen la máquina, su manivela y sus sonidos previos; una preparación breve conduce a la misma apertura. Se mantienen la comprobación de descartes antes de seleccionar, aislamiento por cuenta, foco del modal, Escape, carga del tracklist sólo al reseñar y restauración del historial de sesión. Los datos existentes de cola y descartes no se migran ni se eliminan.

La barra de selección permite abrir un descubrimiento mientras se explora la colección. Los controles, las tarjetas y la tipografía se adaptan a pantallas pequeñas. El movimiento se limita a interacciones y a la apertura; se respeta `prefers-reduced-motion`.

## Validación

Las pruebas de `sound-routes.test.mjs` cubren el vocabulario completo, géneros sin discos, búsquedas con alias, intersecciones reales e integridad de los releases. Las pruebas de navegador de Órbita Sonora comprueban la búsqueda, selección, cruce, pantallas compactas y la apertura existente. La auditoría privada de MusicBrainz y Discogs continúa independientemente; recorrer la viniloteca no hace consultas a proveedores ni suma XP.
