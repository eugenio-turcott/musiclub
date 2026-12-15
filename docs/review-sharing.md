# Compartir una reseña

La tarjeta y el vídeo usan el mismo modelo público y el mismo dibujo Canvas. La calificación sigue usando `getWeightedReviewScore`; no se guardan ni modifican reseñas al exportar. Se conservan las reglas de una pista: sólo su nota, sin criterios ni favorita. Los criterios ausentes no se inventan. El nombre del autor es público; correos y datos privados no se incorporan.

El vídeo incluye todas las pistas calificadas, ordenadas por nota y luego por tracklist, con su número original. Las páginas duran 3.4 segundos, cada criterio con nombre dura 1.45 segundos, la transición dura un segundo y el cierre cinco segundos. Un disco largo añade páginas en vez de omitir canciones. La portada queda fija y el vinilo gira detrás de ella.

La vista previa y la grabación reutilizan los recursos ya cargados. La grabación usa `canvas.captureStream(30)` y `MediaRecorder` sin audio, cámara, micrófono ni grabación de pantalla. Se prefiere MP4/H.264 cuando `isTypeSupported` lo admite; se ofrece WebM/VP8 como alternativa con su extensión real. El archivo se prepara primero para mantener el gesto del usuario al compartir después. Si la plataforma no admite compartir archivos se descarga. Un navegador sin codificador conserva PNG y copiar imagen.

Cerrar el diálogo, cancelar o cambiar el diseño libera la grabación; cambiar de pestaña la interrumpe con un aviso en lugar de exportar cuadros congelados. Los recursos de la transmisión y las URL temporales se liberan. El vídeo tarda aproximadamente su propia duración en prepararse. No hay conversión en servidor, subida de archivos, cambios de base de datos ni audio musical agregado.

Validación: `tests/review-story.test.mjs`, `tests/browser/review-story.spec.mjs` y la prueba existente de cinco proporciones en `tests/browser/community-experience.spec.mjs`. El navegador de pruebas usa cuentas y una base local ficticia.
