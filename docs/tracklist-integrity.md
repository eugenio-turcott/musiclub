# Integridad de tracklists · V.12.7.7

La auditoría del 10 de diciembre de 2026 partió de 1,694 releases: 103 tenían `tracks: []`. No se utilizaron contadores supuestos ni canciones de otras ediciones para rellenarlos.

- Las 47 recuperaciones verificadas, con 254 grabaciones, fueron autorizadas y aplicadas en producción en V.12.7.6. Conservaron sus UUID, reseñas e importaciones.
- 56 fichas requieren más verificación; incluyen próximos lanzamientos, obras con créditos abreviados y ediciones sin una lista completa confirmada. El manifiesto conserva cada pendiente; no se afirma que estén resueltos.
- No se modifican reseñas, importaciones, notas, XP ni fechas de actividad.

El [manifiesto de evidencia](data/empty-tracklists-20261210.json) contiene títulos, fuentes, canciones y pendientes. Los IDs de grabación oficiales se mantienen; para los dos tracklists publicados sólo por el sello/compositor se utilizan IDs locales estables.

## Segunda revisión · 11 de diciembre

Las 56 fichas restantes se crearon el 19 de noviembre; no son nuevas altas. El [nuevo manifiesto](data/empty-tracklists-20261211.json) documenta 47 recuperaciones aplicadas y verificadas (2,187 entradas de audio/tracklist) y nueve casos que aún no tienen una división completa verificable. Incluye 19 títulos anunciados de *Polesden Lacey*, cuyo estreno sigue siendo el 22 de enero de 2027: no se inventan duraciones ni IDs de streaming.

Se contrastaron las obras nominadas con sus intérpretes, ya que varios créditos del registro inicial enumeraban compositores y productores. Las cajas conservan sus números de disco; los libretos digitales y los discos Blu-ray no se convierten en canciones. Los cinco audiolibros/experiencias narradas y los tres títulos de comedia pendientes no se rellenan con capítulos o extractos inventados. *Life is Beautiful* permanece pendiente de un tracklist oficial completo. La comprobación posterior registra nueve fichas vacías, con las mismas 722 reseñas y 452 importaciones, verificadas por firma de contenido antes y después. Las fuentes y motivos individuales están en el manifiesto; conservar una ficha pendiente no significa que esté resuelta.

Spotify devolvió HTTP 429 durante esta revisión. Se detuvieron inmediatamente sus consultas y se respetó la pausa indicada, usando las fuentes públicas de Apple Music, MusicBrainz, sellos y tiendas oficiales para continuar sin insistir en esa API.

El álbum *?* de XXXTENTACION ya tenía sus 18 grabaciones. La pérdida del signo en el slug producía un enlace con sólo el artista: ahora tiene `/albumes/xxxtentacion-question-mark`, mantiene el UUID y acepta el enlace antiguo sólo cuando es inequívoco. Otros títulos de símbolos no se agrupan entre sí.

El catálogo público comprimido ya superaba 2 MB antes de estas recuperaciones. La lectura se guarda ahora por páginas de 250 filas comprimidas y se ensambla por petición; las rutas comparten esas páginas y su invalidación `catalog`. No se elimina contenido para reducir el tamaño. La colección ligera sigue usando sus tarjetas sin tracklists ni cuerpos de reseñas.

## Causa y prevención

Las altas aceptaban listas vacías y la búsqueda de un release existente podía devolver esa lista aunque la nueva consulta trajera canciones. `completeEmptyTracklist` completa únicamente una lista vacía, comprobando título, artista, cantidad conocida y enlace de Spotify, mediante una actualización condicionada al estado leído. Una edición con canciones nunca se sobrescribe por esta vía.

`createAlbum`, `enrichAndInsertAlbum` y los planes de nominaciones rechazan altas sin grabaciones identificadas. Los títulos numéricos reales con ID oficial de Spotify, como *Song 3*, siguen admitidos. Las fichas existentes sin información muestran «Tracklist por verificar», sin presentar un cero como cantidad confirmada.

## Volver a contrastar pendientes

1. Consultar las fichas vacías con `tracks:audit` y exportar sólo los releases pendientes a un arreglo JSON.
2. Ejecutar `npm run tracks:prepare-repairs -- entrada.json outputs/tracklist-repairs.json`. Es una preparación de sólo lectura, con caché por release y consultas secuenciales. Prioriza Spotify, contrasta identidad y cantidad, y detiene sus consultas a Spotify ante errores de disponibilidad o límite. Después consulta Apple Music y Deezer.
3. Revisar manualmente las coincidencias y las diferencias de edición. No reducir la exigencia de identidad para forzar coincidencias. Respuestas parciales permanecen pendientes.
4. Preparar la transacción con `emptyTrackRepairSql`. Sus condiciones abortan si una ficha cambió desde la auditoría. Verificar las filas corregidas y las reseñas antes y después; el módulo no conecta a ninguna base de datos por sí mismo.

No ejecutar nuevamente el manifiesto histórico sobre fichas ya corregidas: su protección rechazará la operación. Preparar otro manifiesto con el estado actual.
