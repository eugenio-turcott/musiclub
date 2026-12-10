# Integridad de tracklists · V.12.7.6

La auditoría del 10 de diciembre de 2026 partió de 1,694 releases: 103 tenían `tracks: []`. No se utilizaron contadores supuestos ni canciones de otras ediciones para rellenarlos.

- 47 recuperaciones verificadas y preparadas, con 254 grabaciones, conservan sus UUID. Su aplicación en producción requiere la aprobación explícita solicitada por la revisión automática; no se han guardado todavía.
- 56 fichas requieren más verificación; incluyen próximos lanzamientos, obras con créditos abreviados y ediciones sin una lista completa confirmada. El manifiesto conserva cada pendiente; no se afirma que estén resueltos.
- No se modifican reseñas, importaciones, notas, XP ni fechas de actividad.

El [manifiesto de evidencia](data/empty-tracklists-20261210.json) contiene títulos, fuentes, canciones y pendientes. Los IDs de grabación oficiales se mantienen; para los dos tracklists publicados sólo por el sello/compositor se utilizan IDs locales estables.

## Causa y prevención

Las altas aceptaban listas vacías y la búsqueda de un release existente podía devolver esa lista aunque la nueva consulta trajera canciones. `completeEmptyTracklist` completa únicamente una lista vacía, comprobando título, artista, cantidad conocida y enlace de Spotify, mediante una actualización condicionada al estado leído. Una edición con canciones nunca se sobrescribe por esta vía.

`createAlbum`, `enrichAndInsertAlbum` y los planes de nominaciones rechazan altas sin grabaciones identificadas. Los títulos numéricos reales con ID oficial de Spotify, como *Song 3*, siguen admitidos. Las fichas existentes sin información muestran «Tracklist por verificar», sin presentar un cero como cantidad confirmada.

## Volver a contrastar pendientes

1. Consultar las fichas vacías con `tracks:audit` y exportar sólo los releases pendientes a un arreglo JSON.
2. Ejecutar `npm run tracks:prepare-repairs -- entrada.json outputs/tracklist-repairs.json`. Es una preparación de sólo lectura, con caché por release y consultas secuenciales. Prioriza Spotify, contrasta identidad y cantidad, y detiene sus consultas a Spotify ante errores de disponibilidad o límite. Después consulta Apple Music y Deezer.
3. Revisar manualmente las coincidencias y las diferencias de edición. No reducir la exigencia de identidad para forzar coincidencias. Respuestas parciales permanecen pendientes.
4. Preparar la transacción con `emptyTrackRepairSql`. Sus condiciones abortan si una ficha cambió desde la auditoría. Verificar las filas corregidas y las reseñas antes y después; el módulo no conecta a ninguna base de datos por sí mismo.

No ejecutar nuevamente el manifiesto histórico sobre fichas ya corregidas: su protección rechazará la operación. Preparar otro manifiesto con el estado actual.
