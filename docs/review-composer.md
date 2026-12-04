# Formulario de reseñas · V.12.5.4

`ReviewSystem` sigue siendo responsable del estado, los borradores por cuenta, los permisos, las escalas, la validación y el envío. `ReviewComposer` presenta los controles y recibe las mismas respuestas y funciones; no escribe reseñas por su cuenta.

- Canciones, Criterios y Resumen comparten una fila. Las acciones anterior y siguiente quedan juntas, también en móvil.
- La lista de canciones muestra nombre, disco, calificación y favorita en escritorio. En móvil se transforma en un selector con grupos por disco, sin cambiar los índices globales ni los identificadores usados para guardar notas.
- Los botones muestran las notas seleccionadas. Las respuestas pendientes permanecen vacías y el deslizador cerrado no añade una nota al borrador.
- Cada criterio conserva su escala: seis pilares de 1 a 5 y calificación general de 1 a 10. Se mantiene el promedio ponderado existente.
- Los releases con una sola pista omiten criterios y favorita. El borrador, la edición y el envío usan la calificación de esa canción.
- La ficha del release contiene un solo marco para el formulario. Las reseñas de la comunidad permanecen en su sección de la ficha.
- El resumen conserva favoritos, ánimo, comentario, validación y reinicio del borrador, con menos contenido repetido.

Las pruebas de navegador de `review-composer`, `review-draft`, `single-track-reviews` y `release-experience` comprueban el envío completo, edición, recuperación, reinicio, notas reutilizadas, discos y distribución en escritorio y móvil con datos ficticios. Nunca publican reseñas en Musiclub.
