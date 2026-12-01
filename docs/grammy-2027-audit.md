# Auditoría de Grammy 2027 · V.12.4.0

Revisión del 1 de diciembre de 2026. Este documento conserva el alcance de las correcciones autorizadas y su procedimiento de verificación. La versión pública y los conteos de la base permiten comprobar su aplicación.

## Qué se revisó

Se revisaron las 526 nominaciones (451 obras únicas y 23 nominaciones personales). Se contrastaron título, créditos, versión, portada y destino con Spotify, Apple, Deezer, la lista de la Recording Academy y fuentes oficiales de artistas, sellos y distribuidores. Una coincidencia de título no basta para cambiar una grabación.

El archivo público `scripts/data/grammy-2027-v1240.json` conserva la evidencia por nominado y separa:

- 495 nominaciones con obra musical verificada.
- 6 obras de narración/comedia con identidad y portada oficiales verificadas. No se inventan capítulos ni pistas cuando el distribuidor no publica ese detalle.
- 23 retratos de personas revisados, con cuatro imágenes locales corregidas.
- 2 documentales sin edición sonora independiente verificada; llevan a su página oficial.

No contiene usuarios, correos, votos, calificaciones individuales ni credenciales.

## Correcciones preparadas

498 filas de nominados reciben una corrección de asociación, portada o enlace. Cambian 128 destinos de escucha; se preparan 49 releases completos con imagen, género reconocido y colores extraídos de su portada, 26 listas antes vacías y 23 portadas de fichas existentes. Se completa un tracklist parcial conservando el identificador de la grabación que ya existía.

Los UUID de los nominados se conservan: las predicciones y resultados siguen apuntando al mismo candidato. No se actualizan reseñas ni notas. Se reutilizan las fichas de Live At Jazz At Lincoln Center y Paper Doll (Live) para evitar URLs duplicadas. Las pistas agregadas se guardan por disco y en el orden publicado por la fuente.

Casos que requieren distinguir la grabación:

- **Dracula (with JENNIE)** conserva la versión con JENNIE; no se sustituye por la grabación original de Deadbeat.
- **You Without Me**, de Brandi Carlile, usa Returning To Myself. La canción homónima de Who Believes In Angels? tiene otro ISRC.
- **WHERE IS MY HUSBAND!**, en grabación remezclada, corresponde al remix de David Guetta y Hypaton con RAYE.
- **The Man on the Run**, audiolibro de Audible con Paul McCartney y Morgan Neville, se distingue de la banda sonora de la película.
- **Coloring Book**, de Weezer, es la caja física de seis LP y 60 pistas; no es el álbum homónimo de Chance the Rapper. El tracklist y el arte proceden del sello.
- Para las películas de Billie Eilish, McCartney y Elvis se comprobaron ediciones sonoras publicadas. Lilith Fair y Earth, Wind & Fire conservan un enlace audiovisual oficial.

## Aplicación y comprobación

Antes de aplicar los datos, la migración `20261201170912_release_format_identity.sql` amplía la identidad única a título, artista y formato. La restricción anterior impedía registrar los álbumes Your Favorite Toy, Masks Off y Returning To Myself porque ya existían sus sencillos homónimos. La migración conserva los UUID, las pistas y las reseñas; no renombra ni fusiona las fichas. Las búsquedas, los importadores y las rutas públicas también distinguen el formato.

Preparar la transacción sin conectarse a la base:

```sh
node scripts/prepare-grammy-corrections.mjs scripts/data/grammy-2027-v1240.json tmp/grammy-v1240-corrections.sql
```

La transacción valida las asociaciones previas, las identidades de los releases nuevos y las portadas/listas que se van a cambiar. Se detiene si cambiaron desde la auditoría. Completa listas vacías sin sustituir grabaciones existentes; la ampliación explícita conserva todos los IDs previos. No es un script de reimportación recurrente ni debe ejecutarse ignorando sus comprobaciones.

Una simulación local con los metadatos públicos conservó los 526 candidatos y 526 referencias de votos de prueba, sin asociaciones rotas ni destinos sin género. Las pruebas de regresión comprueban ISRC, remixes, colaboraciones, multiplicidad de pistas, integridad de la transacción y requisitos de las insignias. Las comprobaciones de navegador cubren escritorio, celular, predicciones, perfil, compartir, enlaces del pie y Releases Sugeridos.

Tras autorizar publicación: aplicar la migración revisada junto con la actualización de los importadores y desplegar el commit aprobado y comprobar que sus imágenes nuevas estén disponibles. Después, aplicar la transacción revisada una sola vez y verificar los mismos conteos. No crear un GitHub Release para esta versión menor; las novedades públicas se consolidan en V.12.0.0.

## Insignias y presentación

Las ocho insignias llevan el gramófono principal y un símbolo pequeño propio. Se organizan en dos familias (Madera a Oro y Zafiro a Diamante): sólo se activa el nivel más alto alcanzado de cada una, hasta dos insignias por persona. Usan los degradados de las insignias del club, con los tonos propios de cada material, también en el perfil, el ranking, las tarjetas descargadas y los recursos de correo. La XP sigue siendo 100/200/500 según categoría; las insignias no añaden otra bonificación. Sólo cuentan aciertos confirmados, nunca el número de predicciones.

Releases Sugeridos aparece debajo de las reseñas, agrupa ediciones y relaciona grabaciones; compartir artista por sí solo no convierte toda su discografía en una recomendación. La consulta pública se almacena temporalmente y no lee reseñas privadas.

## Fuentes de casos especiales

- [Lista oficial de los Grammy 2027](https://www.grammy.com/awards/69th-annual-grammy-awards-2027/).
- [Audible: The Man on the Run](https://www.audible.com/pd/The-Man-on-the-Run-Audiobook/B0GSS9X2DC).
- [Interscope: Coloring Book Box Set](https://interscope.com/products/coloring-book-box-set-limited-edition).
- [Missy Mazzoli: grabaciones oficiales](https://missymazzoli.com/recordings/).
- [Sandbox Percussion: Re(new)al](https://sandboxpercussion.com/renewal/).
- [Netflix: Wanda Sykes, Legacy](https://www.netflix.com/title/81743118).
- [SUNY Purchase: Silas Brown](https://www.purchase.edu/live/profiles/260-silas-brown).
- [League of American Orchestras: foto acreditada de Dmitriy Lipay, página 5](https://americanorchestras.org/wp-content/uploads/2021/02/Sounds-from-a-Distance.pdf).
- [GQ México: Edgar Barrera](https://www.gq.com.mx/articulo/edgar-barrera-entrevista-sobre-musica-en-espanol-y-latina-en-el-mundo).
- [Spotify: Joybeth Taylor](https://open.spotify.com/artist/5Hws5OqB0gupVazTLo81ib).

Las demás pruebas de correspondencia se conservan junto a cada UUID en el archivo de correcciones. No confundir una página homónima antigua de la Academia con evidencia de una grabación actual.

## Corrección de la revisión de imágenes · 1 de diciembre

La comprobación inicial no detectó todas las imágenes incorrectas. La segunda revisión incluye las **526 nominaciones y sus 478 combinaciones distintas de título e imagen**, también las que ya tenían imagen. No basta una URL que cargue o una ficha de la Academia que use la foto del artista.

El registro `scripts/data/grammy-2027-artwork-20261201.json` conserva la imagen anterior, la imagen revisada y la fuente por nominado. Se descargaron y revisaron visualmente las 478 imágenes; todas respondieron y pudieron decodificarse. Se renovaron 423 respuestas de metadatos de Spotify. Al recibir su límite de consultas se detuvo la consulta: las demás correspondencias usan la evidencia de plataformas ya guardada ese mismo día y la comprobación de artistas, sellos y distribuidores. No se presenta ese límite como una verificación nueva que no ocurrió.

Se corrigen **19 imágenes de nominaciones**: 17 que usaban imágenes de perfil (en ocasiones el perfil mostraba otro disco), además de Bring Your Love y Danceteria, que mostraban arte de paquetes de remezclas pese a nominar la grabación original. Se corrigen también 15 portadas de fichas que conservaban esas imágenes. Las 17 imágenes de fuentes editoriales quedan guardadas en `public/grammys/2027/artwork/`, con procedencia, dimensiones y huella del archivo en el registro. Las portadas se conservan completas; las imágenes horizontales llevan espacio alrededor para evitar recortar el arte dentro de la tarjeta cuadrada.

**Berghain conserva LUX**, por confirmación del usuario y porque coincide con la portada del sencillo oficial de ROSALÍA, Björk y Yves Tumor en Spotify y Cover Art Archive. Se corrigen sus tres enlaces de YouTube: la búsqueda antigua mencionaba a enesti rosalia y Lil Barberi, otros artistas con una obra homónima. Ahora apuntan al videoclip de RosaliaVEVO. Esto no cambia su álbum de escucha ni la identidad de los nominados.

Fuentes de las sustituciones:

- [25x25, Sō Percussion](https://sopercussion.bandcamp.com/album/25x25).
- [Mosaic Records, Classic V-Disc #284](https://www.mosaicrecords.com/product/classic-v-disc-big-band-jazz-sessions-limited-edition-box-set-284-10-cds/).
- [Anna Clyne, Abstractions / Color Field](https://www.annaclyne.com/abstractions).
- [Albany Records, Renewal / Orbital](https://www.albanyrecords.com/catalog/troy2018/).
- [Nonesuch, Limina / Violin Concerto](https://www.nonesuch.com/albums/limina).
- [Haydn, edición Decca 4871270](https://www.horizonsmusic.co.uk/products/antal-dorati-haydn-the-complete-decca-recordings-41cd-box-set).
- [The Crossing y Ted Hearne, Farming](https://www.farming.crossingchoir.org/).
- [Gustavo Dudamel, Life Is a Dream / My Fatherland](https://www.gustavodudamel.com/album/life-is-a-dream).
- [Paper Pianos / Support Refugees](https://www.paperpianos.com/album).
- [Black Swan, Ma Rainey BSCD-44](https://blackswanrecords.org/).
- [Polskie Radio, caja de seis discos de Tomasz Stańko](https://sklep.polskieradio.pl/pl/p/Tomasz-Stanko-Polish-Radio-Sessions-1970-1991-BOX-6-CD/1437).
- [John Lennon, Power To The People](https://www.johnlennon.com/music/albums/power-to-the-people/).
- [Bob Dylan, Bootleg Series Vol.18](https://www.bobdylan.com/news/the-bootleg-series-vol-18-bob-dylans-bootleg-series-volume-18-through-the-open-window-1956-1963-to-be-released-october-31/).
- [Reference Recordings, To Awaken the Sleeper / breathe-burn](https://referencerecordings.com/recording/to-awaken-the-sleeper/).
- Netflix: [Trevor Noah](https://www.netflix.com/title/82079393), [Dave Chappelle](https://www.netflix.com/title/82662593).
- [HBO Max, documental de Earth, Wind & Fire](https://www.hbomax.com/us/es/movie/6c778069-cfd5-402e-b8a1-01b423a5971f).

Preparación sin conexión de escritura a la base:

```sh
node scripts/prepare-grammy-artwork-corrections.mjs scripts/data/grammy-2027-artwork-20261201.json tmp/grammy-artwork-corrections.sql
```

El comando comprueba cobertura, fuentes, archivos, dimensiones y huellas. La transacción sólo modifica imágenes, sus paletas y los tres enlaces de video indicados. Se detiene si una imagen o crédito cambió desde la revisión. Publicar y comprobar los archivos antes de aplicarla. Los UUID, álbumes asociados, pistas, reseñas, predicciones y resultados permanecen intactos. No volver a ejecutar la transacción inicial de V.12.4.0 para aplicar estas correcciones.
