# Recorrido de Musiclub 2026

V.12.12.0 adapta el flujo observado en [Record Club 2025](https://record.club/2025): entrada visual, introducción, discos individuales y capítulos accesibles desde cualquier punto. Conserva el contenido, las identidades de edición y los cálculos de Musiclub.

- Un único `main` conserva el desplazamiento vertical nativo en todos los tamaños. Las fichas crecen con el texto; no hay un carril de desplazamiento artificial ni paneles con scroll interno.
- Cada pantalla tiene un destino estable. Las flechas siguen su posición real, considerando el encabezado. El menú salta de inmediato al capítulo sin reproducir las animaciones del camino.
- La barra inferior de flechas comienza oculta. El botón con el ojo, abajo a la izquierda, la muestra u oculta. Al ocultarla, el contenido recupera el espacio de la barra.
- El observador mide posiciones cuando cambia el tamaño o el contenido; el scroll sólo actualiza el destino activo una vez por fotograma. Se respeta la pausa de movimiento y la preferencia de movimiento reducido.
- En celular se apilan portada, identidad, estadísticas y acciones. Los meses usan filas legibles y el resumen personal no fija una altura que pueda recortar sus datos.

## Música

El sonido está apagado al abrir la edición y no se carga ningún recurso de Spotify hasta pulsar el control de música. Se usa la [iFrame API oficial](https://developer.spotify.com/documentation/embeds/references/iframe-api), con un solo reproductor visible. Sus controles permanecen disponibles para reproducir o pausar. No se copia, descarga ni separa el audio del servicio.

Sólo se admiten URLs HTTPS verificadas de álbumes o tracks de `open.spotify.com`. La consulta anual incluye el enlace existente del catálogo. No se buscan nuevas coincidencias ni se utilizan credenciales o consultas de la Web API. Si una ficha no tiene enlace, no se inventa una asociación: continúa el último disco cargado, identificado en el reproductor.

El cambio de disco usa `loadEntity`; el navegador o Spotify pueden exigir pulsar reproducir. La disponibilidad y duración de reproducción dependen de Spotify y de la sesión de cada persona. Al ocultar la pestaña se pausa; cerrar el reproductor o salir de la página destruye el controlador. Si Spotify no está disponible se conserva el enlace oficial como alternativa.

## Validación

Las pruebas cubren destinos sin saltos intermedios, títulos largos, las tres colecciones en 320/390/667/768/1280 px, conservación de estadísticas y acceso a las acciones. El contrato del reproductor se comprueba con una simulación local: consentimiento previo, entidad correcta al cambiar de disco y destrucción al apagarlo. Las pruebas locales nunca escriben en producción.
