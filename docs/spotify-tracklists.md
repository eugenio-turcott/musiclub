# Tracklists paginados de Spotify

Los detalles de un álbum pueden incluir sólo las primeras 50 pistas. `collectSpotifyAlbumTracks` recorre las páginas restantes del mismo ID de edición, conserva el orden, los IDs y los discos y exige completar el total declarado. Si falta `next`, utiliza el desplazamiento ya recibido y ese total; un álbum completo no genera consultas adicionales.

Una página vacía, repetida, de otra edición o con errores no se guarda como tracklist completo. Un 429 se detiene sin reintentos y conserva el mecanismo compartido de espera de Spotify. El importador devuelve un resultado incompleto en lugar de sustituirlo por un embed parcial. La misma regla se usa al buscar, importar desde una discografía, consultar sólo las pistas y sincronizar el catálogo automáticamente.

En V.12.10.0 se verificó la edición `7mpy8j9XiGZILJ4VCWSrPQ`, House of LION BABE (Deluxe): 59 pistas en cinco discos de 8, 14, 16, 13 y 8. Se añadieron las nueve posiciones faltantes conservando los 50 IDs existentes. El álbum original de 14 canciones y su reseña permanecen separados. La copia previa y la evidencia oficial son archivos de auditoría privados del entorno, fuera de Git.

Pruebas: `tests/spotify-album-tracks.test.mjs` y `tests/browser/spotify-long-release.spec.mjs`. El contenido y las reseñas de producción no se usan como fixtures de escritura.
