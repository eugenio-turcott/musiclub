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

Las pruebas de navegador de `review-composer`, `review-draft`, `single-track-reviews` y `release-experience` comprueban el envío completo, edición, recuperación, reinicio, notas reutilizadas, discos y distribución en escritorio y móvil con datos ficticios. Nunca publican reseñas en Musiclub.
