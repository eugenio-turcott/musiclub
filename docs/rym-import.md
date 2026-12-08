# Historial de Rate Your Music · V.12.7.0

En **Mi Perfil → Historial de RYM**, cada cuenta puede subir el CSV original (UTF-8, hasta 2 MB y 2,000 filas), revisar coincidencias y confirmar. No se solicita la contraseña de RYM. El archivo de una persona nunca se importa automáticamente en la cuenta de un administrador.

## Qué se conserva

La nota exportada ya usa 1–10. Se guardan artista, título, año de lanzamiento si está disponible, título y texto de la reseña y el identificador del release en RYM. No se inventan notas por canción, criterios, favorita, ánimo o fecha original de la reseña. `Release_Date` identifica el lanzamiento; `imported_at` identifica la importación y nunca una escucha.

Se aceptan BOM, CRLF, comillas escapadas, comas y saltos de línea dentro de las reseñas. Las entidades HTML se decodifican como texto y React las presenta sin ejecutar HTML. Las filas sin nota se omiten y se informa su cantidad. Un ID repetido con datos contradictorios requiere corregir el archivo.

## Coincidencias y pendientes

La propuesta automática exige artista y título completos coincidentes, año compatible y una sola edición candidata. El catálogo existente conserva su verificación y prioridad de Spotify. No se eliminan sufijos Deluxe o Remix para forzar una coincidencia. Las coincidencias ambiguas, años distintos y múltiples IDs de RYM apuntando a un mismo release se dejan para revisión. La persona puede buscar otra edición en Musiclub.

Un release que aún no está en el catálogo se conserva como **pendiente privado**. La persona puede agregarlo mediante el catálogo existente y volver a buscar, o vincularlo después desde su historial. Si dos ediciones de origen se asignan a un mismo release, la segunda se conserva privada en lugar de perder su nota. No se crean fichas vacías para completar una importación.

## Aislamiento de la actividad

`rym_imports` guarda borradores y resultados privados. `rym_reviews` guarda el historial confirmado, con propietario, origen e identidad independientes. **Nunca se insertan ni actualizan filas en `reviews` o `public_reviews`.** Por ello no cambian XP, insignias, récords, Pools, continuación de reseñas, estadísticas de actividad, selección anual, participación ni ranking de Musiclub 2026. Las notas históricas se muestran en una sección propia y no se incorporan a la media del club.

La confirmación es una transacción con bloqueo por cuenta. Vuelve a comprobar las reseñas actuales, también en aliases del mismo release, y conserva la nativa. Las claves `(user_id, file_hash)`, `(user_id, source_release_id)` y `(user_id, album_id)` evitan duplicados al repetir un archivo o una confirmación. El servidor guarda el contenido analizado; la confirmación sólo recibe la elección de release y la decisión de omitir cada fila, no notas o textos modificados desde el navegador.

## Acceso y despliegue

Las rutas privadas verifican la sesión en el servidor y derivan el propietario de ella. La cabecera de cuenta detecta cambios de sesión durante una subida. RLS protege borradores y pendientes; la vista pública sólo presenta filas vinculadas y campos de autor y reseña, sin correo, hash, archivo o fecha de importación. Los procedimientos usan `SECURITY INVOKER`; no existe una escritura con credenciales administrativas para importar por otra persona.

Aplicar `supabase/migrations/20261208170137_rym_history_import.sql` antes de publicar la interfaz. La migración no modifica datos existentes ni sus políticas. Ejecutar `node --test tests/rym-import.test.mjs`, las comprobaciones críticas, la compilación y las pruebas de navegador del importador. El CSV real compartido para el diagnóstico no se incluye en el repositorio ni se importa durante las pruebas.
