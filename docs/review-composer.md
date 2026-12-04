# Formulario de reseñas · V.12.5.4

`ReviewSystem` sigue siendo responsable del estado, los borradores por cuenta, los permisos, las escalas, la validación y el envío. `ReviewComposer` presenta los controles y recibe las mismas respuestas y funciones; no escribe reseñas por su cuenta.

- Canciones, Criterios y Resumen comparten una fila. Las acciones anterior y siguiente quedan juntas, también en móvil.
- La lista de canciones muestra nombre, disco, calificación y favorita en escritorio. En móvil se transforma en un selector con grupos por disco, sin cambiar los índices globales ni los identificadores usados para guardar notas.
- Los botones muestran las notas seleccionadas. Las respuestas pendientes permanecen vacías y el deslizador cerrado no añade una nota al borrador.
- Cada criterio conserva su escala: seis pilares de 1 a 5 y calificación general de 1 a 10. Se mantiene el promedio ponderado existente.
- Los releases con una sola pista omiten criterios y favorita. El borrador, la edición y el envío usan la calificación de esa canción.
- La ficha del release contiene un solo marco para el formulario. Las reseñas de la comunidad permanecen en su sección de la ficha.
- El resumen destaca la nota ponderada junto a la portada y un vinilo decorativo. Canciones y criterios tienen accesos a su posición exacta; las estrellas de favorita forman parte de la misma lista de canciones. Los listados largos empiezan con tres pistas y permiten desplegar todas.
- Las notas incompletas muestran una calificación provisional y enlaces a la primera canción o criterio pendiente. El botón de publicación conserva la validación existente. El ánimo mantiene su sugerencia por nota, la selección manual y el comentario opcional; el reinicio sigue pidiendo confirmación.
- El editor no duplica las reseñas de la comunidad. La prueba de caché comprueba la reseña registrada, la sección pública y la reutilización de lecturas al enfocar, cerrar y volver a abrir el panel.
- El editor y la reseña registrada conservan el degradado azul del club. Los siete criterios usan los mismos colores de `REVIEW_CRITERIA` en navegación, calificación, resumen y vista guardada, con íconos de 28–34 px. La selección de ánimo usa rostros de 64 px en escritorio y 56 px en móvil; la vista guardada usa 64 px.
- El resumen presenta los criterios y el ánimo a todo el ancho, seguidos de canciones y comentario. `ReviewReceipt` presenta la reseña guardada con portada, nota ponderada, comentario y favorita; las notas de canciones se despliegan bajo demanda. Comparte los mismos cálculos y manejadores de edición y Story, sin crear otra ruta de guardado.

Las pruebas de navegador de `review-composer`, `review-draft`, `single-track-reviews` y `release-experience` comprueban el envío completo, edición, recuperación, reinicio, notas reutilizadas, discos y distribución en escritorio y móvil con datos ficticios. Nunca publican reseñas en Musiclub.
