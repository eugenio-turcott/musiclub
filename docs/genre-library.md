# Órbita Sonora · V.12.15.0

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

## Un viaje entre vinilos

El explorador presenta seis géneros alrededor de un vinilo central y hasta dos portadas elegibles. Llevar otro género al centro reordena únicamente esa escena. Arrastrar horizontalmente o usar las flechas gira la órbita; `touch-action: pan-y` conserva el desplazamiento vertical nativo. Durante el gesto se modifica una propiedad CSS por fotograma, sin recalcular el catálogo ni actualizar React en cada movimiento. No hay cámara, WebGL ni bucle de animación permanente.

La aguja es un control de rango accesible de tres posiciones conectado a los modos existentes de recomendación. También cambia los géneros que se ofrecen alrededor: conexiones del catálogo, afinidades respaldadas por las reseñas publicadas y otros territorios. Los vecinos indican si comparten releases, pertenecen a la misma familia o son una exploración sin relación documentada. No se afirma influencia histórica ni semejanza acústica. Los géneros con releases disponibles se priorizan al explorar lejos; todos los estilos siguen accesibles mediante búsqueda y colección.

En móvil, la ficha inferior permite desplegar conexiones y discos conservando el espacio del vinilo. La acción de descubrir permanece disponible. En escritorio, la misma ficha se presenta junto a la escena. La búsqueda de salto abarca todo el vocabulario con seis resultados como máximo; no consulta proveedores.

## Un vinilo personal para compartir

`orbitalJourney.mjs` conserva hasta 32 pasos con IDs registrados, elimina clics consecutivos repetidos y distingue pasos, géneros únicos y familias clasificadas. La sesión se guarda por cuenta en `sessionStorage`; cambiar de cuenta separa los recorridos. No se lee ni se escribe una sesión de invitado mientras aún se está resolviendo la identidad. Un nuevo recorrido reinicia sus marcas y su fecha de inicio, conservando la cola, las reseñas, los descartes y el historial de cápsulas existente.

Las portadas y los contadores del vinilo personal proceden de las cápsulas efectivamente abiertas desde ese inicio. Guardados y reseñados se contrastan con las preferencias y reseñas del usuario, admitiendo IDs de ediciones equivalentes. Visitar un género no representa escuchar un disco y no genera XP ni escrituras en la base. El enlace `viaje` transporta únicamente los IDs de los géneros: la persona que lo abre elige por dónde empezar sin importar visitas ajenas a su historial.

La imagen 1080 × 1920 se prepara al abrir el diálogo de compartir mediante un módulo diferido. Usa los colores del recorrido, los elementos propios de Musiclub y hasta tres portadas de descubrimientos reales; cuando aún no se abrió ninguna cápsula emplea los vinilos de los géneros visitados. Los fallos de imagen tienen un respaldo gráfico. Permite compartir mediante el menú del dispositivo, descargar PNG y copiar el recorrido. No incorpora correos, IDs de cuenta, comentarios privados ni otros datos administrativos.
