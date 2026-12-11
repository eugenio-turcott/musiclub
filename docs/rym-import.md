# Historial de Rate Your Music · V.12.7.5

En **Mi Perfil → Historial de RYM**, cada cuenta puede subir el CSV original (UTF-8, hasta 2 MB y 2,000 filas), revisar coincidencias y confirmar. No se solicita la contraseña de RYM. El archivo de una persona nunca se importa automáticamente en la cuenta de un administrador.

## Qué se conserva

La nota exportada ya usa 1–10. Se guardan artista, título, año de lanzamiento si está disponible, título y texto de la reseña y el identificador del release en RYM. No se inventan notas por canción, criterios, favorita, ánimo o fecha original de la reseña. `Release_Date` identifica el lanzamiento; `imported_at` identifica la importación y nunca una escucha.

Se aceptan BOM, CRLF, comillas escapadas, comas y saltos de línea dentro de las reseñas. Las entidades HTML se decodifican como texto y React las presenta sin ejecutar HTML. Las filas sin nota se omiten y se informa su cantidad. Un ID repetido con datos contradictorios requiere corregir el archivo.

## Coincidencias y pendientes

La propuesta automática exige artista y título completos coincidentes, año compatible y una sola edición candidata. El catálogo existente conserva su verificación y prioridad de Spotify. No se eliminan sufijos Deluxe o Remix para forzar una coincidencia. Las coincidencias ambiguas, años distintos y múltiples IDs de RYM apuntando a un mismo release se dejan para revisión. La persona puede buscar otra edición en Musiclub.

Un release que aún no está en el catálogo se conserva como **pendiente privado**. La persona puede agregarlo mediante el catálogo existente y volver a buscar, o vincularlo después desde su historial. Si dos ediciones de origen se asignan a un mismo release, la segunda se conserva privada en lugar de perder su nota. No se crean fichas vacías para completar una importación.

## Aislamiento de la actividad

`rym_imports` guarda borradores y resultados privados. `rym_reviews` guarda el historial confirmado, con propietario, origen e identidad independientes. La importación no escribe reseñas nativas. Todo el historial permanece privado, incluso las filas vinculadas; ya no se publica una sección separada en releases o perfiles. Las vinculadas sin reseña nativa generan notificaciones de **Completa tu reseña**. Las no vinculadas generan un único aviso para revisar coincidencias. La fecha de cada aviso es su primera entrega, nunca el año del release ni la fecha de importación.

Al abrir el editor se precarga únicamente Calificación General. Si el release tiene exactamente una canción verificada, se precarga sólo esa canción. No se rellenan los seis criterios, otros tracks, favorita ni ánimo. Se conserva el comentario original, respetando un borrador local existente y sin sobrescribir notas guardadas. La publicación exige completar y confirmar el formulario normal; entonces desaparece el pendiente, incluso si se completó una edición canónica equivalente.

Una reseña completada y publicada cuenta en el Leaderboard, sus métricas, insignias y XP igual que las demás reseñas publicadas. Importar o abrir el borrador por sí solo no suma XP: el Leaderboard consulta `public_reviews`, nunca las valoraciones pendientes de `rym_reviews`. Se conserva `reviews.is_historical=true` como procedencia. Desde V.12.9.0, las completadas y publicadas durante 2026 sí cuentan en la actividad y ranking anual; las valoraciones pendientes siguen excluidas. Se usa la fecha de publicación de Musiclub, no la fecha de importación ni una fecha original inventada. El total de XP del club mostrado en Musiclub 2026 se mantiene sincronizado con el Leaderboard. Un trigger con permisos del invocador deriva el origen desde la cuenta autenticada y su historial vinculado; el cliente no puede inventarlo ni eliminarlo al editar. Las reseñas nativas anteriores conservan su origen y todos sus datos.

La confirmación es una transacción con bloqueo por cuenta. Vuelve a comprobar las reseñas actuales, también en aliases del mismo release, y conserva la nativa. Las claves `(user_id, file_hash)`, `(user_id, source_release_id)` y `(user_id, album_id)` evitan duplicados al repetir un archivo o una confirmación. El servidor guarda el contenido analizado; la confirmación sólo recibe la elección de release y la decisión de omitir cada fila, no notas o textos modificados desde el navegador.

## Acceso y despliegue

Las rutas privadas verifican la sesión en el servidor y derivan el propietario de ella. La cabecera de cuenta detecta cambios de sesión durante una subida. RLS protege todo el historial por propietario. La vista pública de RYM tiene los permisos revocados y su ruta anterior devuelve 410 sin datos. `/api/imports/rym/pending` requiere sesión y no permite consultar a otro miembro; sólo el contexto administrativo verificado puede acceder a un destinatario. Los procedimientos usan `SECURITY INVOKER`; el flujo personal no utiliza credenciales administrativas.

Aplicar `supabase/migrations/20261208170137_rym_history_import.sql` antes de publicar la interfaz. La migración no modifica datos existentes ni sus políticas. Ejecutar `node --test tests/rym-import.test.mjs`, las comprobaciones críticas, la compilación y las pruebas de navegador del importador. El CSV real compartido para el diagnóstico no se incluye en el repositorio ni se importa durante las pruebas.

## Importación asistida por un administrador

En el mismo Historial de RYM, un administrador puede seleccionar **Importar para → Jean** (o cualquier integrante). La sesión del administrador se mantiene. El selector, el encabezado y la confirmación nombran la cuenta destinataria. Cambiarla reinicia la revisión y su autorización; un CSV no se confirma automáticamente.

Cada petición con `X-Musiclub-RYM-Target` vuelve a verificar al administrador con la sesión real y la lista configurada en el servidor, nunca con `user_metadata` o un rol editable. `X-Musiclub-Account` sigue identificando al actor. El servidor resuelve ID y correo del destinatario mediante Auth Admin; no acepta esos datos desde el CSV ni desde el formulario. Los usuarios normales conservan las mismas políticas de propietario.

La conexión de servicio sólo existe en el servidor, después de autorizar. Los procedimientos administrativos son `SECURITY INVOKER` y están revocados para `PUBLIC`, `anon` y `authenticated`; sólo los ejecuta `service_role`. Conservan el bloqueo por destinatario, la comprobación de reseñas nativas y la idempotencia del flujo personal. `prepared_by` identifica al administrador que prepara un borrador y no se puede insertar desde una sesión normal. `rym_admin_actions`, protegida y sin acceso de miembros o visitantes, registra actor, destinatario, operación, resultado y fecha de confirmaciones y vinculaciones. Ningún procedimiento cambia las reseñas nativas, el XP ni la actividad anual.

Aplicar también `supabase/migrations/20261208180516_rym_admin_import.sql` antes de habilitar esta vista. No se sube ni se confirma el archivo real de Jean durante las pruebas: se usan datos sintéticos y una base aislada.

## Conversión de importaciones existentes en pendientes

Aplicar `supabase/migrations/20261208185701_rym_pending_reviews.sql` antes de desplegar V.12.7.2. No se vuelve a importar el CSV ni se eliminan filas: el estado pendiente/completado se deriva de las reseñas nativas y del catálogo. La migración añade el marcador histórico y cierra el acceso público de RYM. Validar privacidad, edición canónica, precarga, reseñas nativas intactas y ausencia de XP por importar y ausencia de actividad anual por la importación pendiente.


## V.12.9.0 · Pendientes reversibles

Aplicar `supabase/migrations/20261211170000_v1290_rym_archive.sql` antes de desplegar. Añade únicamente `archived_at` y su permiso de actualización al propietario, conservando RLS. `/api/imports/rym/archive` verifica cuenta, sesión y destino administrativo; no escribe reseñas, notas ni XP. Archivar oculta la valoración de pendientes/notificaciones; restaurar recupera su estado derivado. Completar una reseña ya la retira automáticamente por edición canónica. «Todas» conserva el historial y «Archivadas» permite restaurarlo. El servidor pagina después de filtrar para evitar páginas vacías y no envía notas de otras personas.
