# Carga de Musiclub 2026

La edición conserva las tres pistas de audio, el diseño y las reglas de acceso. La respuesta personalizada sigue siendo privada, sin caché compartida entre cuentas.

## Diagnóstico de V.12.12.3

La interfaz intentaba leer JSON sin comprobar la respuesta HTTP. Una página HTML de error del servidor terminaba mostrando `Unexpected token '<'`. La captura confirma esa respuesta inesperada; por sí sola no identifica el error del proveedor que la produjo. La sesión disponible de Cloudflare no permite consultar los registros de esta cuenta.

Con el catálogo público real del 23 de diciembre (2.061 registros, 2.042 fichas agrupadas y 1.011 reseñas), el cálculo anterior del resumen consumió aproximadamente 4,6 segundos de tiempo transcurrido y 5,3 segundos de CPU local. El Worker tiene un presupuesto de CPU de 5 segundos para la solicitud completa. Las medidas locales no sustituyen los registros del servidor, pero identificaron un riesgo concreto de agotar ese presupuesto antes de contar autorización, catálogo y podio.

Los principales costes eran repetir la conversión de fechas para todo el historial por cada ficha y calcular XP, géneros y meses para fichas que sólo muestran su nota. Además, la ruta reconstruía las estadísticas detalladas de todas las entradas del catálogo.

## Corrección

- Un índice de reseñas por release y resultados reutilizados dentro de cada solicitud.
- Estadísticas específicas para las fichas, sin calcular XP que no utilizan. Los resúmenes calculan la XP una sola vez.
- Lectura anual del catálogo con las mismas páginas cacheadas y reglas de ediciones y visibilidad, sin construir estadísticas de detalle para todos sus releases.
- Respuestas JSON ante excepciones recuperables y tiempos por etapa en `Server-Timing`, sin incluir datos de miembros en las cabeceras.
- Validación de contenido y estructura en el navegador, un solo reintento ante fallos temporales y tiempo máximo por intento. Las respuestas 401, 403 y 429 no se reintentan automáticamente.
- Si falla la consulta personal o del catálogo, se ofrece reintentar; no se sustituye el historial por un año vacío ni por el de otra cuenta.

La comparación completa con el resultado anterior conserva selecciones, notas, XP, voces y estadísticas. El audio permanece en el mismo elemento durante la recuperación y al entrar a los capítulos.

## Verificación

Las pruebas de carga cubren HTML del proveedor, JSON incompleto, sesión vencida, límites de solicitudes, interrupciones de red y recuperación manual. La regresión del índice comprueba que las fechas se convierten una sola vez y que las ediciones equivalentes conservan sus reseñas. Las pruebas de navegador comprueban escritorio, móvil, autorización y continuidad del audio.

Los archivos de diagnóstico con los datos públicos y las mediciones locales se guardan fuera del historial del repositorio, en `outputs/`.

Validación realizada: 490 pruebas críticas y 86 casos de escritorio y móvil. La solicitud completa, ejecutada en Workers local con copias del catálogo público y 146 reseñas reasignadas a una identidad ficticia, respondió 200 en 3.865 ms en frío y en 1.324 y 1.139 ms con caché. Las tres respuestas conservaron las 1.011 reseñas del club, la nota y XP personal calculadas y los cinco integrantes del podio. Una consulta personal deliberadamente fallida devolvió JSON 503, sin inventar un historial vacío; la solicitud posterior recuperó las 146 reseñas. Estas medidas no equivalen a latencia de producción ni validan una sesión privada real.
