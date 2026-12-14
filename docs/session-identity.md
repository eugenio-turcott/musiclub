# Identidad, regreso de sesión y edición móvil

El perfil de Musiclub es la fuente de nombre, foto y gustos. Google identifica la cuenta y sólo aporta valores iniciales si una consulta por ID confirma que todavía no existe el perfil. Un error de consulta no permite escribir; la creación usa `ignoreDuplicates` y vuelve a leer para conservar cualquier perfil creado simultáneamente por otra pestaña.

La caché visual se acepta después de confirmar la sesión y únicamente para su mismo ID y correo. Los errores se pueden reintentar sin sustituir el perfil por metadatos del proveedor. Guardar Configuración exige recibir la fila actualizada; no declara éxito si no se guardó. Las lecturas anteriores al guardado se invalidan.

El regreso de OAuth guarda temporalmente ruta, filtros y ancla en `sessionStorage`. El callback continúa en la raíz ya admitida por Supabase. Se consume una sola vez al volver, caduca en quince minutos y acepta exclusivamente rutas del mismo origen. Una renovación de token en otra página no lo consume antes de salir hacia Google.

Al regresar se muestra un aviso breve antes del primer pintado, evitando el destello de Inicio. En cuanto Supabase acepta la sesión, Next restaura la ruta sin recargar el documento ni esperar el perfil. La lectura del perfil sigue en segundo plano con las mismas protecciones; un segundo evento de sesión no retira el aviso mientras navega. Sin destino válido o sin sesión, Inicio se muestra normalmente.

## Atribución pública

La migración `v1291_public_review_identity` añade a la proyección pública de reseñas el ID público del perfil, resolviendo el correo en el servidor. El correo sigue siendo nulo y las tablas privadas conservan sus permisos. La vista mantiene el modelo de proyección pública de V9.6 y su barrera de seguridad: intencionalmente permite leer sólo sus columnas públicas mediante el propietario, sin permitir escrituras ni dar acceso a las tablas base. Una coincidencia ambigua no asigna un ID. Un trigger también rechaza las actualizaciones por POST con fusión de duplicados de clientes antiguos; los guardados explícitos por PATCH siguen funcionando, sin cambiar los permisos de las cuentas.

El Leaderboard ya admite ese ID; así no depende de que el alias actual coincida con el nombre histórico de la reseña. La migración no cambia reseñas, notas, cuentas ni reglas de XP. La recuperación puntual de un perfil debe usar evidencia de la información anterior y conservar todos sus demás campos.

El resumen personal consulta la tabla privada con `PRIVATE_REVIEW_FIELDS`, sin el `user_id` calculado exclusivo de la vista pública. Ambas proyecciones se comprueban contra PostgreSQL para que la atribución pública no interrumpa la edición personal.

## Móvil

Por debajo de 761 px, mural, adelanto y tarjeta personal usan flujo vertical. El alto del texto no depende de una transición entre capas absolutas. Los controles conservan espacio, los capítulos tienen anclas reales y las animaciones decorativas no bloquean el desplazamiento.

## Validación

`tests/auth-profile.test.mjs` cubre errores, conflictos de creación, caché de otra cuenta y regresos de OAuth. `tests/public-review-identity.test.mjs` comprueba la proyección en PostgreSQL local, la atribución y la privacidad. Las pruebas de navegador verifican reintentos, Configuración, rutas originales y pantallas móviles cortas y altas sin usar cuentas reales.
