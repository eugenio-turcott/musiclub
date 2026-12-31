// src/data/patchNotesData.js
/**
 * Musiclub Patch Notes & Historial de Actualizaciones Oficial
 * Registro completo de novedades, mejoras y funciones amigables para todo público
 * y sincronización con el historial del club.
 */

export const GITHUB_REPO_OWNER = 'eugenio-turcott';
export const GITHUB_REPO_NAME = 'musiclub';
export const GITHUB_COMMITS_API = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/commits?per_page=100`;

export const CURATED_PATCH_NOTES = [
  {version:'V.13.9.1',title:'Una nueva captura en Pintadisco',date:'2026-12-31',sha:'',associatedShas:[],tag:'Pintadisco',summary:'Atrapa portadas con una cápsula más grande y pinta en cuadrículas de hasta 96 × 96.',changes:[{type:'design',title:'Lanzamiento de 3.6 segundos',description:'La cápsula de Musiclub gira al atrapar la portada y la revela al final de la animación.'},{type:'design',title:'Vinilo y selector de cuatro colores',description:'El vinilo gira junto a la portada elegida. Los modos comparten el mismo diseño y Fácil y Medio mantienen sus tres variantes.'},{type:'improvement',title:'Cuadrículas y recompensas de Medio',description:'Bloques sube a 48 × 48 con 1,500 XP de modo, Detalle a 64 × 64 con 2,000 XP y Precisión a 96 × 96 con 3,000 XP. Las partidas anteriores conservan su cuadrícula y su recompensa.'}]},
  {version:'V.13.9.0',title:'Pixel art y cuatro formas de pintar',date:'2026-12-31',sha:'',associatedShas:[],tag:'Pintadisco',summary:'Elige modo en un tablero de cuatro tarjetas, pinta con más detalle y sigue tu tiempo.',changes:[{type:'feature',title:'Medio en pixel art',description:'Pinta cuadrículas de 32 × 32, 48 × 48 y 64 × 64. Arrastra para recorrer varias celdas del número seleccionado.'},{type:'improvement',title:'Cronómetro y nuevas guías',description:'Fácil gana densidades ×10, ×20 y ×30. Fácil y Medio califican la cobertura y el ritmo. El zoom llega al 700% en Fácil y al 1000% en los demás modos.'},{type:'design',title:'Nuevo selector de dificultad',description:'La portada capturada aparece junto al nivel de colores y los modos se distribuyen en dos filas. La cápsula usa el logo del club.'}]},
  {version:'V.13.8.2',title:'Cambia de dificultad al retomar tu dibujo',date:'2026-12-30',sha:'',associatedShas:[],tag:'Pintadisco',summary:'El selector de dificultad vuelve a abrir tras retomar una portada desde Mi Perfil.',changes:[{type:'fix',title:'Cambiar dificultad desde una partida guardada',description:'El selector muestra el nivel de la portada retomada y permite elegir otro modo. El progreso y la XP de la partida guardada se conservan.'}]},
  {version:'V.13.8.1',title:'Los dibujos del club llegan al museo',date:'2026-12-30',sha:'',associatedShas:[],tag:'Pintadisco',summary:'Exhibe tus dibujos y vuelve a pintar tus partidas terminadas.',changes:[{type:'feature',title:'Dibujos hechos por integrantes',description:'Cada integrante puede exhibir sus dibujos en el Museo 3D con su nombre, la nota y el modo.'},{type:'improvement',title:'Volver a pintar desde Mi Perfil',description:'Retoma el lienzo hasta donde lo dejaste o arranca en blanco en una partida sin dibujo. La nueva nota se guarda y la XP original se conserva.'}]},
  {version:'V.13.8.0',title:'El Museo de Pintadisco',date:'2026-12-30',sha:'',associatedShas:[],tag:'Pintadisco',summary:'Recorre las portadas pintadas por el club, consulta tu historial y encuentra tu próxima portada.',changes:[{type:'feature',title:'Museo 3D',description:'Recorre una galería de los releases pintados y consulta cuántas partidas ha calificado el club.'},{type:'feature',title:'Busca tu próxima portada',description:'Añade al campo cualquier portada jugable del catálogo. La selección aleatoria se nutre de releases con reseñas publicadas.'},{type:'fix',title:'El historial detrás de tu XP',description:'Desde el total de XP, abre Mis partidas y recupera las calificaciones anteriores aunque el dibujo original no se haya guardado.'}]},
  {version:'V.13.7.7',title:'Un número a la vez',date:'2026-12-30',sha:'',associatedShas:[],tag:'Pintadisco',summary:'Aísla los números en el lienzo y abre el resumen con la calificación definitiva.',changes:[{type:'improvement',title:'Aislar números con doble clic',description:'Haz doble clic en un color pendiente para mostrar sólo su número. Recupera todas las etiquetas con Ver todos o Escape.'},{type:'fix',title:'La nota definitiva desde el inicio',description:'Un vinilo indica que la portada se está calificando. El resumen se abre cuando están listas la nota y, con sesión iniciada, la XP.'}]},
  {version:'V.13.7.6',title:'Los colores completados quedan a la vista',date:'2026-12-30',sha:'',associatedShas:[],tag:'Pintadisco',summary:'Consulta la paleta completa, los números terminados y el avance del lienzo.',changes:[{type:'improvement',title:'Paleta abierta y colores completados',description:'Los números terminados muestran una palomita y se desactivan. Más colores queda siempre abierto.'},{type:'design',title:'Avance del lienzo más legible',description:'El porcentaje aparece debajo de Lienzo pintado con un tamaño mayor.'}]},
  {version:'V.13.7.5',title:'Tus portadas, listas para continuar',date:'2026-12-30',sha:'',associatedShas:[],tag:'Pintadisco',summary:'Retoma tus dibujos desde Mi Perfil y pinta el lienzo completo, incluidos los bordes entre figuras.',changes:[{type:'feature',title:'Mis partidas de Pintadisco',description:'Mi Perfil muestra una miniatura del dibujo, el modo y el avance. Continúa en otro dispositivo con tu cuenta.'},{type:'fix',title:'Lienzos al 100%',description:'Cada píxel pertenece a una figura. Al llenar todas las zonas, el dibujo queda completo hasta los bordes.'}]},
  {version:'V.13.7.4',title:'Cada color muestra su avance',date:'2026-12-30',sha:'',associatedShas:[],tag:'Pintadisco',summary:'Sigue el progreso por color, amplía el lienzo al 500% y pinta guías de ×5, ×15 y ×25.',changes:[{type:'feature',title:'Progreso de los colores numerados',description:'El borde de cada color se llena a medida que completas sus zonas con el número correcto.'},{type:'improvement',title:'Números nítidos al ampliar',description:'Las etiquetas vectoriales se mantienen definidas hasta el 500%. Las zonas pequeñas muestran su número junto al cursor.'},{type:'improvement',title:'Surco, Doble surco y Microsurco',description:'Los tres tableros generan 5, 15 y 25 zonas por color.'}]},
  {version:'V.13.7.3',title:'Más detalle en Pintadisco',date:'2026-12-29',sha:'',associatedShas:[],tag:'Pintadisco',summary:'Pinta tableros más densos y verifica la conexión de Administración con GitHub Actions.',changes:[{type:'improvement',title:'Surco, Doble surco y Microsurco',description:'Los tres tableros generan 5, 10 y 15 zonas por color.'},{type:'feature',title:'Prueba de conexión',description:'El laboratorio puede comprobar el inicio de una ejecución en GitHub Actions antes de aplicar ajustes al catálogo.'}]},
  {version:'V.13.7.2',title:'Laboratorio de guías de Pintadisco',date:'2026-12-29',sha:'',associatedShas:[],tag:'Pintadisco',summary:'Prueba los parámetros de dibujo en una portada antes de aplicarlos al catálogo.',changes:[{type:'feature',title:'Pruebas de guías',description:'Ajusta máscaras, blanco y negro o pintura por números y compara la prueba con el original o la guía guardada.'},{type:'improvement',title:'Tandas de preparación',description:'Guarda una configuración en Administración para que GitHub Actions prepare las nuevas guías y registre el progreso.'}]},
  {version:'V.13.7.1',title:'Guías más detalladas en Pintadisco',date:'2026-12-29',sha:'',associatedShas:[],tag:'Pintadisco',summary:'Pinta con más zonas y consulta cómo se generó cada guía.',changes:[{type:'feature',title:'Surco, Doble surco y Microsurco',description:'Los tres tableros tienen 3, 6 y 9 zonas por cada color de la paleta.'},{type:'improvement',title:'Máscaras, zonas y tinta',description:'Los contornos de color y luminancia guían las zonas cerradas y la tinta fina.'},{type:'design',title:'Administración',description:'Menú lateral común y guías con filtros, zoom y parámetros del algoritmo.'}]},
  {version:'V.13.7.0',title:'Pintadisco y pintura por números',date:'2026-12-29',sha:'',associatedShas:[],tag:'Pintadisco',summary:'Elige cuánto detalle pintar y descubre el nivel de cada portada según su paleta.',changes:[{type:'feature',title:'Pintura por números',description:'Surco, Doble surco y Microsurco conservan la misma paleta y dividen la portada donde sus formas y colores necesitan más detalle.'},{type:'feature',title:'Modo Medio',description:'Calca con un lápiz de grosor fijo y ajusta cada guía por separado.'},{type:'improvement',title:'Guías preparadas',description:'Las guías se preparan a diario. Desde Administración se pueden revisar las vistas y su parecido con la portada original.'}]},
  {version:'V.13.6.2',title:'1,000 XP base en el Nivel 2 de Pintudisco',date:'2026-12-29',sha:'',associatedShas:[],tag:'Pintudisco',summary:'Las portadas de Nivel 2 aportan 1,000 XP base al calcular la recompensa de una partida.',changes:[{type:'fix',title:'Nivel 2',description:'La XP de la partida sigue siendo la suma del nivel y del modo, multiplicada por el porcentaje de parecido.'}]},
  {version:'V.13.6.1',title:'La barra del recorrido, a un toque',date:'2026-12-28',sha:'',associatedShas:[],tag:'Edición anual',summary:'Musiclub 2026 abre con la barra inferior oculta. El ojo en la esquina inferior izquierda la muestra y vuelve a ocultarla.',changes:[{type:'design',title:'Más espacio para el recorrido',description:'Activa las flechas con el ojo cuando las necesites y vuelve a tocarlo para recuperar el espacio de la barra.'}]},
  {version:'V.13.6.0',title:'Ya puedes recorrer Musiclub 2026',date:'2026-12-28',sha:'',associatedShas:[],tag:'Edición anual',tagColor:'from-pink-300 to-lime-300',summary:'Estrenamos la edición anual con un mural durante la carga, portadas que se abren al tocar y la cuenta regresiva de los veinte discos de la crítica.',changes:[{type:'design',title:'Tu ranking y el del club en celular',description:'Toca una portada para abrir sus detalles. El puesto se ve directamente sobre el disco.'},{type:'improvement',title:'El mundo y el podio',description:'Explora los discos de la crítica del 20 al 1. El podio pone al primer lugar a la izquierda y da a cada posición su propio tamaño.'},{type:'feature',title:'Música del recorrido',description:'La administración de Musiclub 2026 puede elegir hasta cinco MP3 desde su panel.'},{type:'improvement',title:'Guías independientes en Pintudisco',description:'Enciende por separado el blanco y negro y la guía de máscaras, zonas y tinta.'}]},
  {version:'V.13.5.2',title:'Capas y progreso en Pintudisco',date:'2026-12-28',sha:'',associatedShas:[],tag:'Pintudisco',tagColor:'from-pink-300 to-lime-300',authorName:'Eugenio Turcott',summary:'Ajusta la opacidad de tu pintura, elige cómo calcar y consulta cuánto llevas pintado.',changes:[{type:'improvement',title:'Opacidad del dibujo',description:'Haz tu pintura translúcida para ver el fondo. El ajuste sólo afecta a la vista del lienzo.'},{type:'feature',title:'Máscaras guiadas, zonas y tinta',description:'Cambia entre la fotografía en blanco y negro y una guía que combina zonas cerradas con líneas finas. Puedes ocultar ambas con el ojo.'},{type:'design',title:'Porcentaje del lienzo pintado',description:'Consulta el avance junto a Cambiar dificultad. Se actualiza al pintar, rellenar, borrar o deshacer.'}]},
  {version:'V.13.5.1',title:'Pinceles precisos y cápsulas en movimiento',date:'2026-12-28',sha:'',associatedShas:[],tag:'Pintudisco',tagColor:'from-pink-300 to-lime-300',authorName:'Eugenio Turcott',summary:'Pinta con el tono elegido, rellena tus propios bordes y toma colores de la portada. Las portadas se desplazan más y el atrape crece en pantalla.',changes:[{type:'improvement',title:'El color que eliges',description:'La guía queda debajo de la pintura. El cursor muestra el tamaño del pincel, y el gotero toma el color de la portada original.'},{type:'improvement',title:'Tus trazos también delimitan el relleno',description:'Cierra una forma con el pincel y usa el bote dentro de ella.'},{type:'design',title:'Un atrape a pantalla completa',description:'La cápsula viaja hacia la portada y la captura en el centro. Los discos recorren distancias mayores por el campo.'},{type:'improvement',title:'Tu XP de Pintudisco a la vista',description:'El contador del juego enlaza con su tarjeta en Mi Perfil. Los enlaces de la experiencia anterior abren Pintudisco o su Pool, y la cola se consulta en Escuchar más tarde.'}]},
  {version:'V.13.5.0',title:'Portadas a flote',date:'2026-12-28',sha:'',associatedShas:[],tag:'Pintudisco',tagColor:'from-pink-300 to-lime-300',authorName:'Eugenio Turcott',summary:'Las portadas flotan y te muestran su nombre y artista al acercarte. El modo Fácil usa una guía fotográfica en blanco y negro.',changes:[{type:'design',title:'Encuentra el disco antes de atraparlo',description:'Acércate a una portada para ampliarla. Las vecinas se apartan mientras apuntas con la cápsula.'},{type:'improvement',title:'Colorea sobre la foto original',description:'Fácil conserva luces, sombras y texturas de la portada. Ajusta la intensidad de la guía mientras pintas.'}]},
  {version:'V.13.4.0',title:'Un campo abierto para Pintudisco',date:'2026-12-28',sha:'',associatedShas:[],tag:'Pintudisco',tagColor:'from-pink-300 to-lime-300',authorName:'Eugenio Turcott',summary:'Explora hasta 200 portadas que esquivan el cursor y captura un disco para pintarlo.',changes:[{type:'design',title:'Portadas por toda la pantalla',description:'El campo llena la ventana con hasta 200 portadas. El vinilo muestra la carga y la cápsula anima el atrape.'},{type:'improvement',title:'Un calco híbrido',description:'Las máscaras automáticas definen zonas cerradas que se pueden rellenar. Activa los detalles finos cuando quieras dibujar texturas.'},{type:'design',title:'La portada siempre a la vista',description:'Fácil y Difícil muestran el original al lado del lienzo. La mesa aprovecha el ancho y ofrece los cuatro accesos de escucha.'}]},
  {version:'V.13.3.0',title:'Captura una portada en Pintudisco',date:'2026-12-28',sha:'',associatedShas:[],tag:'Pintudisco',tagColor:'from-pink-300 to-lime-300',authorName:'Eugenio Turcott',summary:'Atrapa una portada, elige cómo pintarla y suma XP con el resultado.',changes:[{type:'feature',title:'Tu próxima portada sale del campo',description:'Lanza la cápsula a cualquier portada o usa Azar. Cada portada muestra su nivel de complejidad antes de elegir Fácil o Difícil.'},{type:'improvement',title:'Siluetas a tu medida',description:'El calco ajusta el detalle al nivel de la portada. Puedes activar los trazos finos y una capa opcional de contornos con IA.'},{type:'feature',title:'Tu dibujo suma al club',description:'La XP del nivel y del modo se multiplica por tu parecido con el original. El resultado se refleja en tu cuenta y el Leaderboard.'}]},
  {version:'V.13.2.1',title:'Pintudisco de borde a borde',date:'2026-12-28',sha:'',associatedShas:[],tag:'Portadas',tagColor:'from-pink-300 to-lime-300',authorName:'Eugenio Turcott',summary:'El calco y el relleno usan las mismas zonas cerradas. El lienzo se ajusta a la ventana y ocupa toda la portada.',changes:[{type:'improvement',title:'Contornos que se pueden colorear',description:'Las siluetas parten de las mismas zonas que rellena el juego. Activa los detalles finos cuando los necesites.'},{type:'design',title:'Tu mesa de dibujo',description:'La ficha de escucha queda junto al título. La portada de referencia, la paleta y los íconos van al costado, con zoom en el lienzo.'},{type:'feature',title:'Un vinilo que muestra el progreso',description:'El disco se llena al avanzar el sorteo, la descarga de la portada y la preparación de la partida.'}]},
  {version:'V.13.2.0',title:'Pintudisco',date:'2026-12-28',sha:'',associatedShas:[],tag:'Portadas',tagColor:'from-pink-300 to-lime-300',authorName:'Eugenio Turcott',summary:'Pintudisco toma el lugar de Órbita Sonora en Musiclub. Recrea una portada en PC y comparte tu resultado.',changes:[{type:'feature',title:'Tu dibujo en stories',description:'Descarga una historia vertical con tu dibujo, la portada original, tu calificación y el modo que jugaste.'},{type:'design',title:'Más color y mejores contornos',description:'Una paleta extendida, un gotero y líneas en dos escalas hacen más fácil pintar la portada.'},{type:'improvement',title:'Escucha la edición del reto',description:'Los iconos de plataforma abren los enlaces directos disponibles para el release.'}]},
  {version:'V.13.1.0',title:'Pinta el disco',date:'2026-12-28',sha:'',associatedShas:[],tag:'Órbita Sonora',tagColor:'from-pink-300 to-lime-300',authorName:'Eugenio Turcott',summary:'Escucha un disco al azar y recrea su portada en computadora con los colores del release.',changes:[{type:'feature',title:'Dos formas de dibujar',description:'Colorea sobre un calco en Fácil o memoriza la portada y empieza con un lienzo limpio en Difícil.'},{type:'feature',title:'Compara las portadas',description:'Compara tu dibujo con el original y recibe una puntuación de parecido visual en formas, color y composición.'},{type:'design',title:'Un lienzo amplio en computadora',description:'El tablero crece hasta 896 px y mantiene las herramientas al costado. En celular aparece un aviso de disponibilidad.'}]},
  {version:'V.13.0.1',title:'La cápsula en primer plano',date:'2026-12-28',sha:'',associatedShas:[],tag:'Órbita Sonora',tagColor:'from-pink-300 to-lime-300',authorName:'Eugenio Turcott',summary:'La cápsula de Órbita Sonora da más espacio a la portada, al vinilo y a sus acciones.',changes:[{type:'design',title:'Una revelación más grande',description:'La portada y el vinilo crecen en móvil y escritorio. Prensar y reseñar están junto a la información del release, con iconos más grandes.'},{type:'improvement',title:'El release tiene el protagonismo',description:'Desaparece el recuadro que explicaba el cruce de géneros. Los servicios de escucha, la cola y el descarte quedan agrupados al pie.'}]},
  {version:'V.13.0.0',title:'Prensa tu vinilo',date:'2026-12-28',sha:'',associatedShas:[],tag:'Órbita Sonora',tagColor:'from-pink-300 to-lime-300',authorName:'Eugenio Turcott',summary:'Una tornamesa, tres surcos y una edición hecha con tus descubrimientos.',changes:[{type:'feature',title:'La aguja descubre los discos',description:'Arrastra la aguja para ver fragmentos de portadas o toca un surco. La cápsula conserva su apertura animada y te muestra el release y su género.'},{type:'feature',title:'Tres géneros en una edición',description:'Elige qué prensar. Cada género colorea un surco y, al completar los tres, puedes compartir el vinilo y las portadas que lo acompañan.'},{type:'improvement',title:'Tu prensado sigue contigo',description:'Mi vinilo conserva los surcos de una edición empezada o terminada y sincroniza el avance cuando vuelves a tu cuenta. Las reseñas y los descubrimientos anteriores siguen disponibles.'}]},
  {version:'V.12.17.1',title:'Cada género cae en Mi vinilo',date:'2026-12-28',sha:'',associatedShas:[],tag:'Órbita Sonora',tagColor:'from-lime-300 to-cyan-300',authorName:'Eugenio Turcott',summary:'Los vinilos responden al gesto y cada género nuevo anima su llegada a tu colección.',changes:[{type:'design',title:'Desliza los vinilos',description:'Los discos se desplazan y giran con el dedo. Al soltar, el tablero encaja en las siguientes opciones.'},{type:'feature',title:'Tu colección, en movimiento',description:'Cada género que exploras por primera vez vuela hasta Mi vinilo y enciende el contador. El recorrido se guarda al elegirlo.'},{type:'improvement',title:'Una dirección para Órbita Sonora',description:'Órbita Sonora estrena /orbita-sonora. Los enlaces anteriores redirigen conservando su destino compartido.'}]},
  {"version":"V.12.17.0","title":"Tres vinilos. Tú eliges el salto.","date":"2026-12-28","sha":"","associatedShas":[],"tag":"Órbita Sonora","tagColor":"from-lime-300 to-cyan-300","authorName":"Eugenio Turcott","summary":"Órbita Sonora se convierte en un tablero de descubrimiento para jugar con géneros y vinilos.","changes":[{"type":"design","title":"Tu próximo salto está a un toque","description":"Cada turno ofrece tres géneros. Cambia las opciones con un botón o desliza entre los vinilos. El tablero actualiza el destino y el azar favorece estilos por explorar."},{"type":"improvement","title":"Tu colección en un solo lugar","description":"Mi vinilo reúne los géneros explorados, las cápsulas abiertas y la imagen para compartir. La viniloteca y los ajustes se abren desde el tablero cuando los necesitas."},{"type":"fix","title":"Cada cápsula muestra su propio género","description":"En una selección que conecta dos géneros, la cápsula refleja el estilo real del release revelado."}]},
  {version:'V.12.16.1',title:'Todo el año cabe mejor',date:'2026-12-24',sha:'',associatedShas:[],tag:'Musiclub 2026',tagColor:'from-pink-300 to-cyan-300',authorName:'Eugenio Turcott',summary:'El recorrido anual adapta sus portadas, datos y listas al espacio real de cada pantalla.',changes:[{type:'design',title:'El disco y su historia, juntos',description:'Los rankings personales, del club y de la crítica reúnen portada, título y artista en una cabecera compacta para celular. Las notas y acciones conservan su espacio entre la navegación superior e inferior.'},{type:'fix',title:'Tarjetas que se pueden leer',description:'EPs, sencillos, géneros, otros formatos y próximos lanzamientos usan una fila de tarjetas que no se aplastan en columnas. Sus títulos mantienen un ancho legible y el recorrido horizontal es natural.'},{type:'design',title:'Las cifras y las personas en orden',description:'Las tres cifras del club comparten una fila. En celular, el podio presenta primero, segundo y tercer lugar uno debajo de otro, con espacio para sus nombres y puntuaciones.'},{type:'improvement',title:'Más pantalla para tu edición',description:'La altura responde a las barras cambiantes del navegador, el degradado superior deja leer el contenido y los controles inferiores respetan el área segura. Se conservan el audio, las reseñas y los datos personales.'}]},
  {version:'V.12.16.0',title:'Un destino para cada disco. Un viaje que sigue contigo.',date:'2026-12-24',sha:'',associatedShas:[],tag:'Órbita Sonora',tagColor:'from-cyan-300 to-pink-300',authorName:'Eugenio Turcott',summary:'Tu cuenta conserva los géneros explorados y el vinilo personal entre dispositivos. Cada release explora un género principal, con sus etiquetas anteriores protegidas.',changes:[{type:'feature',title:'Tu recorrido continúa',description:'La colección de géneros y las cápsulas abiertas se guardan en tu cuenta. Los cambios sin conexión esperan para sincronizarse y un nuevo recorrido conserva los géneros explorados.'},{type:'improvement',title:'Estilos, no un cajón de Pop',description:'La órbita abre con estilos concretos. Cada disco tiene un género principal; la ausencia de datos queda pendiente y las etiquetas anteriores permanecen en una auditoría reversible.'},{type:'improvement',title:'Concordancias comprobables',description:'El vocabulario reconoce los estilos públicos de Zig Zag y Discogs. Sus vínculos de álbum exigen título, artista y año compatibles, sin confundir Deluxe ni aplicar el género de una canción a todo el álbum.'}]},
  {version:'V.12.15.0',title:'Órbita Sonora: cada salto deja un surco',date:'2026-12-24',sha:'',associatedShas:[],tag:'Descubrimiento',tagColor:'from-pink-300 to-cyan-300',authorName:'Eugenio Turcott',summary:'Un recorrido entre vinilos conectados, una aguja para elegir tu rumbo y una edición personal para compartir.',changes:[{type:'feature',title:'Los vinilos son el viaje',description:'Gira la órbita, lleva otro género al centro y descubre las portadas entre sus conexiones. La búsqueda permite saltar a cualquier estilo y la apertura de cápsulas se conserva.'},{type:'feature',title:'La aguja marca tu rumbo',description:'Elige lo familiar, sonidos vecinos o lo desconocido. Las conexiones explican sus discos compartidos, afinidad de familia o la exploración de otro territorio.'},{type:'design',title:'Tu recorrido, prensado en vinilo',description:'Los géneros visitados dibujan un vinilo único para compartir con las portadas de las cápsulas que abriste. Distingue visitas, cola y reseñas; los recorridos compartidos no se convierten en actividad propia automáticamente.'},{type:'improvement',title:'Pensado para el pulgar',description:'Órbita acotada a seis vinilos, giros táctiles y por teclado, ficha inferior desplegable y desplazamiento vertical nativo. Las animaciones responden a tus acciones y respetan el movimiento reducido; la imagen se prepara sólo al compartir.'}]},
  {version:'V.12.14.0',title:'Órbita Sonora: cada género tiene su vinilo',date:'2026-12-24',sha:'',associatedShas:[],tag:'Descubrimiento',tagColor:'from-pink-300 to-purple-300',authorName:'Eugenio Turcott',summary:'Una viniloteca para explorar todos los géneros y estilos de Musiclub, seguir sus conexiones y descubrir discos con la apertura de cápsulas del club.',changes:[{type:'design',title:'Una colección con identidad propia',description:'Los vinilos de género protagonizan Órbita Sonora. La búsqueda recorre todo el vocabulario registrado, incluso los géneros que todavía no tienen releases, con familias, orden alfabético y navegación por páginas.'},{type:'feature',title:'Cruza dos surcos',description:'Combina dos géneros para encontrar releases que tengan ambas etiquetas. Las conexiones distinguen los discos compartidos de la afinidad de familia, sin inventar clasificaciones.'},{type:'improvement',title:'El descubrimiento conserva su sorpresa',description:'La apertura cinematográfica de cápsulas acompaña tus recomendaciones. Se conservan tu cola, descartes, historial de sesión, enlaces compartidos y editor de reseñas; la colección carga pocos vinilos a la vez y respeta el movimiento reducido.'}]},
  {version:'V.12.13.0',title:'Rutas Sonoras: un disco abre otro camino',date:'2026-12-23',sha:'',associatedShas:[],tag:'Descubrimiento',tagColor:'from-pink-300 to-emerald-300',authorName:'Eugenio Turcott',summary:'Gashapon une su máquina con un mapa de conexiones y recorridos para descubrir música a tu manera.',changes:[{type:'feature',title:'Encuentra tu siguiente disco',description:'Elige cercanía, conexiones o sorpresa, parte de un disco y explora un mapa de géneros. Cada cápsula explica su relación con el recorrido; puedes compartir la ruta y seguir usando tu cola y descartes.'},{type:'improvement',title:'Los géneros, con evidencia',description:'La auditoría incluye todos los releases, también los ya clasificados. Las propuestas contrastan fuentes especializadas, actualizan sólo las coincidencias verificadas y conservan la clasificación anterior para revisión y reversión administrativa, sin alterar canciones ni reseñas.'},{type:'improvement',title:'Explorar sin esperas innecesarias',description:'Tarjetas ligeras, mapa acotado y reseñas cargadas sólo al abrirlas. La máquina y los controles se adaptan al celular, al teclado y a la preferencia de movimiento reducido.'}]},
  {version:'V.12.12.3',title:'Tu año, sin esperas innecesarias',date:'2026-12-23',sha:'',associatedShas:[],tag:'Musiclub 2026',tagColor:'from-cyan-300 to-pink-400',authorName:'Eugenio Turcott',summary:'Musiclub 2026 calcula cada dato una sola vez y recupera las interrupciones temporales sin mostrar errores técnicos.',changes:[{type:'fix',title:'Una carga que se puede recuperar',description:'La edición valida la respuesta del servidor, reintenta una sola vez ante una interrupción temporal y ofrece un aviso claro si hace falta volver a cargar. Las respuestas inesperadas dejan de mostrarse como errores de JSON.'},{type:'improvement',title:'Menos trabajo para preparar tu año',description:'Las reseñas se indexan una vez por release; las fichas evitan cálculos de XP que no utilizan y los resúmenes reutilizan sus resultados. La edición consulta el catálogo sin reconstruir las estadísticas de todas sus fichas. Se conservan rankings, notas, XP, audio y diseño.'}]},
  {version:'V.12.12.2',title:'Tres canciones para nuestro año',date:'2026-12-23',sha:'',associatedShas:[],tag:'Musiclub 2026',authorName:'Eugenio Turcott',summary:'Una banda sonora de tres canciones completas acompaña el recap y la bienvenida se queda fija para navegar con más ligereza.',changes:[{type:'feature',title:'La música continúa contigo',description:'Lovefield de underscores, Care For Somebody (Interlude) de Victoria Monét y Tangerine Fade (Inst.) de Silly Silky suenan completas en orden aleatorio, sin reiniciarse al cambiar de capítulo. La entrega por fragmentos permite que los navegadores compatibles lean sólo la parte necesaria. El encabezado permite pausar y reanudar. La música intenta empezar automáticamente y, si el navegador lo impide, aprovecha la primera interacción compatible, sin mostrar ventanas de permiso.'},{type:'improvement',title:'Una bienvenida sin movimientos que estorben',description:'El logo permanece en su lugar y los vinilos de bienvenida dejan de moverse o fusionarse al deslizar. Se conservan los colores y la composición del club.'},{type:'improvement',title:'Un recorrido más ligero',description:'Se retiran las pantallas y los reproductores de vídeo. La página conserva una sola pista de audio activa, reutiliza sus medidas y deja de observar continuamente los textos que ya aparecieron, manteniendo rankings, reseñas e historias.'}]},
  {version:'V.12.12.1',title:'Un vídeo para cada momento',date:'2026-12-23',sha:'',associatedShas:[],tag:'Musiclub 2026',authorName:'Eugenio Turcott',summary:'YouTube se integra en el recorrido anual, con una pantalla propia y prioridad a la canción favorita.',changes:[{type:'feature',title:'Del disco a su vídeo',description:'Tu ranking, Ranking del club y El mundo enlazan la ficha con un vídeo de YouTube dentro del mismo recorrido. Capítulos, flechas y enlaces permiten avanzar sin ventanas flotantes; portadas y títulos se adaptan al celular y al escritorio.'},{type:'feature',title:'Tu favorita tiene prioridad',description:'Se prefiere el vídeo de la canción favorita de esa reseña o del club cuando existe una coincidencia comprobada. Si no, se usa otro tema del mismo disco o su playlist guardada, conservando artistas y ediciones.'},{type:'improvement',title:'La reproducción acompaña tu ritmo',description:'Sólo se carga el vídeo visible. Empieza sin sonido, permite activarlo y se detiene al cambiar de pantalla o pestaña. Si YouTube no permite reproducirlo, conserva el enlace y la navegación.'}]},
  {version:'V.12.12.0',title:'Tu año, a su ritmo',date:'2026-12-23',sha:'',associatedShas:[],tag:'Musiclub 2026',tagColor:'from-cyan-300 to-pink-400',authorName:'Eugenio Turcott',summary:'El recorrido anual comparte un flujo vertical de capítulos, fichas amplias y música opcional para acompañar cada disco.',changes:[{type:'improvement',title:'Una pantalla para cada disco',description:'Tu ranking, Ranking del club y El mundo se recorren con desplazamiento vertical nativo, sin carriles enormes ni textos encerrados. Portadas, títulos largos, estadísticas y botones mantienen su espacio en celular, tablet y escritorio.'},{type:'feature',title:'Capítulos y flechas para todo el año',description:'El menú permite saltar directamente a rankings, EPs, sencillos, meses, reseñas, listas, géneros y próximos lanzamientos. Las flechas avanzan entre las pantallas reales y el encabezado identifica dónde estás, sin animar todo el camino.'},{type:'feature',title:'El año también se escucha',description:'Un reproductor oficial de Spotify, activado por la persona, acompaña los álbumes con enlaces verificados ya guardados. Cambia con el disco del recorrido, conserva sus controles visibles y se detiene al cerrarlo o abandonar la página, sin consultar la API de catálogo de Spotify.'}]},
  {version:'V.12.11.0',title:'Cuarenta portadas abren nuestro año',date:'2026-12-23',sha:'',associatedShas:[],tag:'Musiclub 2026',authorName:'Eugenio Turcott',summary:'Un inicio más ligero, con portadas pequeñas, un encabezado que se funde con el mural y herramientas administrativas plegadas.',changes:[{type:'design',title:'El año cabe en tu pantalla',description:'Las portadas recorren columnas verticales y se adaptan al ancho: tres en celular y más columnas conforme crece la pantalla, manteniendo las portadas compactas. Conservan la galería, los enlaces y la pausa del movimiento.'},{type:'design',title:'Un encabezado que deja ver la música',description:'Musiclub permanece al centro sobre un degradado. Los capítulos se abren desde un menú en cualquier tamaño y llevan directamente a su sección. La vista administrativa se abre sólo al solicitarla, sin ocupar una fila permanente.'},{type:'feature',title:'El top del año y otras veinte miradas',description:'El mural combina los veinte álbumes de El mundo en veinte discos con otros veinte álbumes representados en los Grammy 2027. Las cuarenta ilustraciones conservan su portada y edición verificadas, sin repetir álbumes.'}]},
  {version:'V.12.10.5',title:'Una carita con espacio propio',date:'2026-12-16',sha:'',associatedShas:[],tag:'Comparte tu escucha',authorName:'Eugenio Turcott',summary:'El cierre de tu reseña muestra sólo la carita del ánimo, fuera de la portada.',changes:[{type:'design',title:'El ánimo se distingue por sí solo',description:'La imagen y el cierre del vídeo colocan una carita grande sin texto ni placa en la esquina superior derecha, separada de la portada, el vinilo, la nota y el resto del contenido en las cinco proporciones. La escena del comentario conserva su composición.'}]},
  {version:'V.12.10.4',title:'Tu ánimo tiene su propio espacio',date:'2026-12-16',sha:'',associatedShas:[],tag:'Comparte tu escucha',authorName:'Eugenio Turcott',summary:'Ánimo más grande y una composición del comentario adaptada a cada formato.',changes:[{type:'design',title:'Una expresión que sí se ve',description:'El rostro y el nombre del estado de ánimo crecen en las imágenes y en el cierre del vídeo, con espacio propio junto a la portada y la nota.'},{type:'design',title:'Palabras y emoción en equilibrio',description:'La escena del comentario organiza el ánimo como protagonista y centra el texto en su área de lectura. Las versiones verticales y horizontales tienen una distribución propia, conservando el comentario completo y sus páginas.'}]},
  {"version":"V.12.10.3","title":"Tu reseña, con tus palabras y tu ánimo","date":"2026-12-16","sha":"","associatedShas":[],"tag":"Perfil y compartir","authorName":"Eugenio Turcott","summary":"El vídeo incorpora tu comentario después de los criterios y las tarjetas conservan el estado de ánimo de tu reseña.","changes":[{"type":"fix","title":"Un nivel con espacio propio","description":"El ícono y el nombre de tu nivel mantienen una separación clara en Mi Perfil y en las vistas de integrantes, también cuando el nombre ocupa más de una línea."},{"type":"feature","title":"Tu comentario entra en escena","description":"Después de los criterios, el vídeo presenta tu comentario completo en páginas legibles y con tiempo de lectura antes de cerrar con tu tarjeta."},{"type":"design","title":"Así se sintió tu escucha","description":"El estado de ánimo aparece con las expresiones originales de Musiclub tanto en vídeo como en imagen, junto al comentario y a la portada de la tarjeta final. Se respeta la elección guardada y se conserva el cálculo habitual cuando no hay una selección."}]},
  {version:'V.12.10.2',title:'Tu portada acompaña cada canción',date:'2026-12-15',sha:'',associatedShas:[],tag:'Comparte tu escucha',authorName:'Eugenio Turcott',summary:'Una miniportada en las canciones, criterios más visibles y notas mejor separadas en cada formato.',changes:[{type:'design',title:'La portada, siempre presente',description:'Una portada pequeña permanece arriba a la derecha al recorrer las canciones, sin reiniciar su entrada entre páginas ni invadir el texto.'},{type:'design',title:'Criterios con más presencia',description:'Los íconos crecen en sus escenas y en la tarjeta final. Las notas bajan conservando su tamaño, con distribución revisada en las cinco proporciones.'}]},
  {"version":"V.12.10.1","title":"Cada movimiento, en su lugar","date":"2026-12-15","sha":"","associatedShas":[],"tag":"Comparte tu escucha","authorName":"Eugenio Turcott","summary":"Transiciones locales y tamaños adaptados en los cinco formatos para compartir tu reseña.","changes":[{"type":"improvement","title":"Sólo se mueve lo que cambia","description":"El encabezado, la identidad del release y el autor se mantienen estables entre páginas y criterios. Los cambios enlazan su contenido y los íconos se integran en la tarjeta final sin reiniciar toda la composición."},{"type":"fix","title":"Espacio para cada proporción","description":"Historia, publicación, cuadrada, horizontal y compacta ajustan las letras y los espacios según sus dimensiones. Los títulos extensos conservan una zona propia para que artista, favorita, calificaciones y criterios se mantengan separados."}]},
  {"version":"V.12.10.0","title":"Tu reseña cobra movimiento","date":"2026-12-15","sha":"","associatedShas":[],"tag":"Comparte tu escucha","authorName":"Eugenio Turcott","summary":"Una tarjeta más grande y legible, con vídeo animado de tus canciones, criterios y vinilo.","changes":[{"type":"fix","title":"Tracklists completos, también después de la pista 50","description":"House of LION BABE (Deluxe) recupera sus 59 canciones y cinco discos desde la edición exacta de Spotify. Las importaciones y sincronizaciones leen las páginas restantes y no aceptan un tracklist parcial; se conservan las pistas y reseñas existentes."},{"type":"improvement","title":"Una tarjeta con más presencia","description":"Portada, texto, nota e íconos más grandes, con los colores originales del club y el diseño completo en cinco proporciones."},{"type":"feature","title":"Tus notas, en tres actos","description":"El vídeo presenta todas las canciones calificadas, muestra cada criterio por su nombre y termina en tu tarjeta con el vinilo girando. Los releases de una pista conservan su lógica sin criterios ni favorita."},{"type":"feature","title":"Prepara, revisa y comparte","description":"Vista previa animada, exportación nativa a MP4 cuando el navegador lo permite o WebM como alternativa, progreso y cancelación. Se conservan las opciones PNG y copiar imagen, sin cámara, micrófono ni publicaciones automáticas."}]},
  {version:'V.12.9.3',title:'El mismo release, una sola tarjeta',date:'2026-12-14',sha:'',associatedShas:[],tag:'Catálogo y búsqueda',authorName:'Eugenio Turcott',summary:'Catálogo, Tendencias y buscadores comparten la selección del release con más pistas. La promoción de Slayyyter abre la edición de 23 canciones.',changes:[{type:'fix',title:'Duplicados bajo la misma regla',description:'Los títulos y artistas coincidentes muestran la ficha con más pistas. Deluxe, remasterizaciones, grabaciones distintas y otros artistas siguen separados. Las fichas, reseñas, notas y cálculos de XP originales se conservan.'},{type:'fix',title:'Slayyyter también en Tendencias',description:'La referencia semanal de nueve pistas se resuelve a WOR$T GIRL IN AMERICA / wor$t man in america, con sus 23 canciones, portada y enlace correctos. La edición Sony sigue fuera del descubrimiento aunque un proveedor vuelva a enviarla.'},{type:'improvement',title:'Búsqueda coherente entre plataformas',description:'Los resultados de Musiclub, Spotify, Deezer y Apple se comparan antes de mostrarse; una ficha pequeña ya guardada no oculta un release externo con más canciones ni recibe sus reseñas por error.'}]},
  {version:'V.12.9.2',title:'Una discografía más clara',date:'2026-12-14',sha:'',associatedShas:[],tag:'Discografías',authorName:'Eugenio Turcott',summary:'Cada artista muestra una sola tarjeta por título idéntico, conservando la de más canciones. Álbumes abre la discografía y Todos queda al final.',changes:[{type:'fix',title:'El release con más pistas',description:'Al combinar las fuentes oficiales y Musiclub, los títulos idénticos se presentan una sola vez, eligiendo el de más canciones y manteniendo intactas las fichas, enlaces y reseñas originales. Los nombres de ediciones diferentes siguen separados.'},{type:'design',title:'Primero, los álbumes',description:'Las páginas de artista abren con Álbumes seleccionado. Después aparecen EPs, Sencillos y Compilaciones; Todos queda al final y el buscador conserva su espacio en celular.'}]},
  {"version": "V.12.9.1", "title": "Tu identidad y tu lugar en el club", "date": "2026-12-14", "sha": "", "associatedShas": [], "tag": "Perfil y Musiclub 2026", "authorName": "Eugenio Turcott", "summary": "Tu alias y foto se conservan al iniciar sesión. Las reseñas mantienen su vínculo con tu cuenta y el resumen móvil se recorre con más claridad.", "changes": [{"type": "fix", "title": "Un perfil que se conserva", "description": "Los errores al consultar tu perfil ya no permiten sobrescribirlo con datos de Google. El Leaderboard identifica a cada integrante por su cuenta, aunque cambie su nombre, sin publicar correos."}, {"type": "fix", "title": "Vuelve a donde estabas", "description": "El inicio de sesión conserva la página, sus filtros y la sección abierta, también en Catálogo, Pool y Musiclub 2026."}, {"type": "design", "title": "El adelanto, paso a paso", "description": "En celular el mural, el adelanto y la edición personal se presentan en secciones verticales separadas, con navegación visible y sin capas superpuestas al deslizar."}]},
  {"version": "V.12.9.0", "title": "Tu año, a tu medida", "date": "2026-12-11", "sha": "", "associatedShas": [], "tag": "Musiclub 2026", "authorName": "Eugenio Turcott", "summary": "Un recorrido móvil más ligero, historias legibles y una nueva biblioteca de crítica. Tu historial de RYM conserva sus notas y cuenta cuando completas tus reseñas.", "changes": [{"type": "feature", "title": "Pendientes bajo tu control", "description": "Las valoraciones de RYM se pueden archivar y restaurar sin borrar sus notas. Las reseñas ya publicadas salen de pendientes automáticamente. Las completadas en 2026 participan en la edición anual; importar por sí solo no suma XP ni actividad."}, {"type": "design", "title": "Una edición que cabe en tu pantalla", "description": "En móvil, tu ranking usa tarjetas navegables y el del club una lista desplegable. La bienvenida calcula menos posiciones al desplazar y el mural se pausa fuera de pantalla."}, {"type": "design", "title": "Historias para ver y compartir", "description": "Todas las historias amplían sus letras, reservan espacio para sus portadas y muestran completo el encabezado y el pie en los cinco formatos. Tus épocas utiliza portadas de formatos distintos de sencillos."}, {"type": "improvement", "title": "Veinte discos desde la crítica", "description": "El panorama estrena una biblioteca editorial ordenada por consenso de listas anuales de crítica, con fuente y fecha de corte. Doce meses de música se organiza en cuatro trimestres con lanzamientos verificados; diciembre cierra con NITROUS."}]},
  {version:'V.12.8.1',title:'Más formas de dejar tu huella',date:'2026-12-11',sha:'',associatedShas:[],tag:'XP y comunidad',tagColor:'from-cyan-300 to-fuchsia-400',authorName:'Eugenio Turcott',summary:'La XP se presenta con vinilos, colores por formato y puntos enteros. Ocho coronas adicionales reconocen distintas formas de participar.',changes:[{type:'design',title:'Tu actividad, de un vistazo',description:'La distribución de XP estrena tarjetas compactas por formato, con colores, vinilos e información desplegable. El total se redondea al entero más cercano y los desgloses coinciden en perfiles, Leaderboard e historias.'},{type:'feature',title:'Dieciocho coronas para el club',description:'Se añaden seis récords por formato y dos por porcentaje de comentarios y tracklists completos, desde cinco reseñas. Todas las personas empatadas comparten la corona y su bono, sin condiciones por nombre.'},{type:'improvement',title:'Un club global',description:'Se retiran las referencias visibles a una ciudad y se muestran los horarios de eventos en UTC. Las fechas de apertura y envío aprobadas se conservan.'}]},
  {version:'V.12.8.0',title:'Cada escucha encuentra su lugar',date:'2026-12-11',sha:'',associatedShas:[],tag:'XP y comunidad',tagColor:'from-amber-300 to-fuchsia-400',authorName:'Eugenio Turcott',summary:'La XP de todo el historial reconoce el formato de tus reseñas y la duración de las pistas calificadas. Seis coronas nuevas y niveles más graduales acompañan tu progreso.',changes:[{type:'improvement',title:'XP por formato y minutos calificados',description:'Álbumes: 500; EPs: 250; compilaciones y remixes: 100; soundtracks y obras narradas: 75; En Vivo y comedia: 50; sencillos: 25. Cada comentario suma 50 y cada minuto de grabaciones únicas calificadas, 3 XP. Los datos faltantes quedan pendientes, sin estimaciones.'},{type:'feature',title:'Diez formas de conservar una corona',description:'Los récords suman 500 XP mientras se conserven y reconocen también rachas, releases reseñados en un día, grabaciones largas, minutos únicos, artistas y géneros. Los empates comparten el reconocimiento.'},{type:'improvement',title:'Un mismo cálculo para todos',description:'Perfil, Leaderboard y Musiclub 2026 recalculan las contribuciones publicadas, incluidas las anteriores y las completadas desde RYM. Importar por sí solo sigue sin dar XP. Las notas y fechas se conservan.'},{type:'improvement',title:'Niveles con un recorrido más largo',description:'Los umbrales de los niveles de perfil aumentan ocho veces. Las metas y bonos de las insignias progresivas, las recompensas Grammy y los premios pendientes de Musiclub 2026 se conservan.'}]},
  {version:'V.12.7.8',title:'Cada obra, en su formato',date:'2026-12-11',sha:'',associatedShas:[],tag:'Catálogo',tagColor:'from-cyan-300 to-violet-400',authorName:'Eugenio Turcott',summary:'Los audiolibros y experiencias narradas muestran sus capítulos oficiales. Los especiales de comedia se distinguen como obras completas, sin inventar segmentos.',changes:[{type:'fix',title:'Ocho fichas con contenido verificado',description:'Se recuperaron 88 capítulos oficiales de cinco obras narradas y los enlaces de tres especiales completos. Se conservaron sus fichas, reseñas y notas. Life is Beautiful espera su tracklist oficial.'},{type:'improvement',title:'Reseñar según el formato',description:'Los capítulos conservan el orden y duración de su edición. Las obras narradas usan criterios de voz, texto y estructura; los especiales continuos tienen una sola nota general, sin favorita ni criterios.'},{type:'improvement',title:'Fuentes y ediciones claras',description:'Las páginas enlazan a Audible o Netflix y distinguen audiolibros, experiencias sonoras y comedia del catálogo musical. La revisión no hizo consultas a Spotify.'}]},
  {version:'V.12.7.7',title:'También los símbolos tienen su disco',date:'2026-12-11',sha:'',associatedShas:[],tag:'Catálogo',tagColor:'from-cyan-300 to-pink-400',authorName:'Eugenio Turcott',summary:'Los títulos formados por símbolos abren su propia ficha y continúa la recuperación de los tracklists antiguos, sin cambiar sus reseñas.',changes:[{type:'fix',title:'Un enlace propio para «?»',description:'El álbum de XXXTENTACION conserva sus 18 canciones y se abre desde su discografía y su enlace anterior. Los títulos formados por símbolos distintos mantienen identidades distintas.'},{type:'improvement',title:'Verificar cada grabación y cada disco',description:'Se contrastan las 56 fichas vacías antiguas con las fuentes disponibles. La evidencia identifica por separado las recuperaciones, los tracklists anunciados de próximos estrenos y las obras cuya división de audio aún no puede verificarse. Los libretos digitales no se cuentan como canciones.'},{type:'fix',title:'El catálogo puede seguir creciendo',description:'La caché guarda el catálogo en páginas acotadas, conservando todas las grabaciones, portadas y reseñas sin rebasar el límite de una sola entrada.'}]},
  {version:'V.12.7.6',title:'Cada portada, más clara; cada canción, verificada',date:'2026-12-10',sha:'',associatedShas:[],tag:'Catálogo',tagColor:'from-cyan-300 to-pink-400',authorName:'Eugenio Turcott',summary:'Un mismo lenguaje en las tarjetas del catálogo, las tendencias y las discografías, con tracklists recuperados sin tocar las reseñas.',changes:[{type:'improvement',title:'Tres géneros y todos los demás',description:'Las tarjetas muestran hasta tres vinilos de género y un +N para los restantes. Un degradado inferior compartido mantiene legibles el año, las canciones y el contador de reseñas de Musiclub.'},{type:'fix',title:'Completar las fichas sin canciones',description:'Cuando una consulta verificada encuentra las canciones de una ficha vacía, se completa ese mismo release, conservando su identidad y sus reseñas. Las nuevas altas y los planes de nominaciones no aceptan tracklists vacíos.'},{type:'fix',title:'Verificar antes de recuperar',description:'La auditoría recupera 254 canciones en 47 fichas mediante sus fuentes verificadas. Las ediciones aún sin un tracklist confirmable se mantienen identificadas para revisión, sin inventar canciones ni confundirlas con versiones ampliadas.'}]},
  {version:'V.12.7.5',title:'Completar tu reseña también cuenta',date:'2026-12-09',sha:'',associatedShas:[],tag:'Leaderboard',tagColor:'from-cyan-300 to-pink-400',authorName:'Eugenio Turcott',summary:'Las reseñas que completas y publicas en Musiclub cuentan en el Leaderboard y otorgan XP, aunque comenzaran con una valoración importada de RYM.',changes:[{type:'fix',title:'Tus reseñas publicadas, sin exclusiones por origen',description:'Se incluyen sus reseñas, tracks, comentarios, promedios, insignias y XP en los cálculos del club. El mismo cambio aplica al perfil y al total de XP mostrado en la edición anual.'},{type:'improvement',title:'Importar sigue sin dar XP',description:'Las valoraciones del CSV permanecen privadas y pendientes hasta completar y confirmar el formulario. No se convierten automáticamente en reseñas ni generan XP por subir el archivo.'},{type:'improvement',title:'El historial no inventa escuchas del año',description:'Las reseñas completadas conservan su origen histórico y quedan fuera de los conteos de escuchas, rankings personales y actividad nueva de Musiclub 2026.'}]},
  {version:'V.12.7.4',title:'El flyer abre la edición de 23 canciones',date:'2026-12-09',sha:'',associatedShas:[],tag:'Catálogo',tagColor:'from-cyan-300 to-pink-400',authorName:'Eugenio Turcott',summary:'En el radar enlaza directamente a WOR$T GIRL IN AMERICA / wor$t man in america de Slayyyter.',changes:[{type:'fix',title:'La edición elegida, desde ambos enlaces',description:'Tanto el flyer como Ver release abren la edición conjunta de 23 canciones. La edición original y la conjunta conservan sus fichas y reseñas por separado.'},{type:'improvement',title:'Sin la edición independiente de Sony en las listas',description:'La ficha independiente de 9 canciones se excluye del catálogo, la discografía y las sugerencias públicas, conservando su registro y acceso directo. No se fusionan ni eliminan ediciones o reseñas.'}]},
  {version:'V.12.7.3',title:'Sus pendientes, sin tocar sus notas',date:'2026-12-08',sha:'',associatedShas:[],tag:'Historial de RYM',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'El administrador puede previsualizar las reseñas importadas pendientes de cualquier integrante sin entrar en su sesión ni modificar datos.',changes:[{type:'feature',title:'Vista previa de sólo lectura',description:'Desde el historial administrativo, abre una pendiente para ver su General importado, los seis criterios sin completar, el tracklist por disco y las palabras originales. Los releases de una canción muestran la nota en su único track.'},{type:'improvement',title:'Consulta privada y segura',description:'La vista verifica al administrador y al integrante seleccionado, no abre el editor ni crea borradores, y carece de controles de edición o guardado. Las reseñas existentes, el XP y la actividad anual se conservan.'},{type:'fix',title:'El catálogo vuelve a caber en caché',description:'La compresión sin pérdida del catálogo crecido reduce su tamaño para volver a caber en la caché de Next.js, sin eliminar portadas, canciones ni reseñas.'}]},
  {version:'V.12.7.2',title:'Tu historial, listo para completar',date:'2026-12-08',sha:'',associatedShas:[],tag:'Historial de RYM',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'Las valoraciones de RYM se convierten en pendientes privados, sin publicarse antes de completar la reseña.',changes:[{type:'fix',title:'La nota se aplica donde corresponde',description:'La nota importada precarga sólo Calificación General; si hay una única canción verificada, se aplica a ese track. Los demás criterios y canciones quedan por calificar y se respetan avances guardados.'},{type:'feature',title:'Completa desde tus notificaciones',description:'Cada release vinculado pendiente tiene su aviso y abre el editor. Los registros sin coincidencia permanecen privados para vincularlos después. El pendiente desaparece al confirmar la reseña.'},{type:'improvement',title:'Historia privada y actividad protegida',description:'Se elimina la sección pública de RYM. Las importaciones existentes se conservan y su origen histórico sigue excluido de XP y Musiclub 2026, incluso al completar o editar la reseña.'}]},
  {version:'V.12.7.1',title:'Acompañar el historial de otro miembro',date:'2026-12-08',sha:'',associatedShas:[],tag:'Historial de RYM',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'Los administradores pueden preparar y confirmar un CSV para otro integrante desde el importador, con la cuenta seleccionada siempre visible.',changes:[{type:'feature',title:'Importar para Jean y otros integrantes',description:'El perfil del administrador permite elegir para quién es el archivo. La vista se reinicia al cambiar de cuenta y exige confirmar expresamente el destinatario antes de guardar.'},{type:'improvement',title:'La sesión y las reseñas conservan su dueño',description:'La sesión del administrador permanece intacta. Las coincidencias se calculan contra las reseñas del integrante elegido, conservando sus valoraciones actuales y excluyendo el historial importado del XP y Musiclub 2026.'},{type:'fix',title:'Permisos y registro de cada intervención',description:'El servidor verifica al administrador y resuelve la cuenta de destino sin aceptar identidades del archivo. La preparación, confirmación y vinculación quedan identificadas y las funciones administrativas no pueden ejecutarse desde una sesión normal.'}]},
  {version:'V.12.7.0',title:'Tu historia también viene contigo',date:'2026-12-08',sha:'',associatedShas:[],tag:'Historial de RYM',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'Importa tu CSV de Rate Your Music desde tu perfil, revisa las coincidencias y conserva lo que ya reseñaste en Musiclub.',changes:[{type:'feature',title:'Tu CSV, tu cuenta, tus decisiones',description:'El nuevo Historial de RYM permite subir el archivo, revisar cada coincidencia y confirmar las valoraciones. Las ediciones dudosas requieren revisión; los releases sin vincular se conservan como pendientes privados.'},{type:'improvement',title:'Cada nota conserva su origen',description:'Se trasladan la nota de 1 a 10 y los textos originales, sin inventar criterios, canciones favoritas, estados de ánimo ni fechas de escucha. Las valoraciones vinculadas tienen un espacio propio en perfiles y releases, separado de la puntuación del club.'},{type:'fix',title:'Tu actividad de Musiclub sigue intacta',description:'La importación no modifica reseñas actuales, no duplica registros al repetirse y no suma XP, insignias ni actividad a Musiclub 2026. Los pendientes pueden vincularse más adelante con la misma protección.'}]},
  {version:'V.12.6.3',title:'Tus puntos y tus portadas, completos',date:'2026-12-08',sha:'',associatedShas:[],tag:'Musiclub 2026',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'El XP total coincide con tu perfil y el Leaderboard, y las historias recuperan las portadas disponibles.',changes:[{type:'fix',title:'El mismo XP, con su contexto',description:'Tu edición incluye el XP total del club, con actividad, insignias, récords y Grammy, y distingue el subtotal de actividad de 2026. El podio y tu puntuación parten del mismo cálculo, también en la vista administrativa.'},{type:'fix',title:'Portadas que llegan a tu historia',description:'Las portadas de Deezer se cargan desde su fuente oficial para compartir; las cargas fallidas pueden volver a intentarse. Si una imagen no está disponible, su funda conserva el título del release.'}]},
  {version:'V.12.6.2',title:'Cada historia tiene su propio lado',date:'2026-12-08',sha:'',associatedShas:[],tag:'Musiclub 2026',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'Historias con composiciones propias y portadas que cuentan lo que reseñaste.',changes:[{type:'design',title:'Un diseño para cada recuerdo',description:'La primera reseña se convierte en una funda de disco; la firma musical abre un mapa de portadas; las décadas recorren una línea del tiempo; el artista ocupa su primera fila; las emociones giran entre discos y la racha sigue una secuencia de escuchas. Las imágenes para compartir también cambian de composición.'},{type:'improvement',title:'Portadas con contexto',description:'Las historias seleccionan releases que reseñaste de cada género, década, artista, emoción o día de tu racha. Las portadas no se rellenan con los mismos discos mejor calificados cuando no corresponden.'},{type:'design',title:'Más aire en el panorama global',description:'El texto del álbum elegido se separa de la portada y su vinilo, conservando la distribución móvil.'},{type:'fix',title:'Slayyyter, con sus ediciones correctas',description:'wor$t man in america conserva sus nueve canciones y recupera los nombres oficiales. La edición conjunta se identifica como álbum, con nueve pistas en el Disco 1 y catorce en el Disco 2. Se conservan IDs y reseñas; ambos formatos siguen separados.'}]},
  {"version":"V.12.6.1","title":"Veinte discos, muchas formas de vivir el año","date":"2026-12-07","sha":"","associatedShas":[],"tag":"Musiclub 2026","tagColor":"from-purple-500 to-pink-500","authorName":"Eugenio Turcott","summary":"Una edición con tres recorridos distintos, historias gráficas y selecciones musicales renovadas.","changes":[{"type":"design","title":"Tres formas de recorrer los discos","description":"Tu ranking mantiene su recorrido horizontal; el del club se convierte en una pila vertical de discos y el panorama global abre un mosaico de portadas para explorar."},{"type":"design","title":"Historias con más Musiclub","description":"Los recuerdos para compartir estrenan titulares grandes, collages de portadas, vinilos, colores y gráficos. La composición se adapta a cada historia y formato."},{"type":"improvement","title":"Una edición que se mueve contigo","description":"Textos, cifras y gráficas aparecen con un ritmo moderado. Los accesos de capítulos saltan directamente a su destino y la fusión ocurre en el logo superior."},{"type":"feature","title":"Nuevas escuchas, nuevas voces","description":"Las reseñas escritas rotan en cada carga conservando los autores y sin repetir releases. Las listas globales y de crítica muestran discos distintos, y las playlists se ordenan por sus Me gusta."},{"type":"improvement","title":"Lo mejor del año y la siguiente escucha","description":"Los EPs y sencillos se seleccionan por valoración, noviembre incorpora Pirouette y diciembre cierra con NITROUS. El calendario de 2027 suma los álbumes de Julien Baker y beabadoobee, verificados y añadidos al catálogo con portada y géneros."},{"type":"fix","title":"Tus álbumes, con su nombre","description":"El capítulo personal Tus álbumes reúne álbumes y conserva la actividad completa del resto de tus reseñas en las estadísticas."}]},
  {version:'V.12.6.0',title:'Un año con tu propia voz',date:'2026-12-07',sha:'',associatedShas:[],tag:'Musiclub 2026',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'Más historias personales, un podio de la comunidad y recuerdos preparados para compartir.',changes:[{type:'feature',title:'Tu año tiene más de una historia',description:'La primera reseña, tu firma musical, la tarjeta de tu artista principal, tus décadas, los ánimos que elegiste y tu mejor racha dan otra forma de recorrer el año. Cada historia nace de tus reseñas; los datos insuficientes no generan resultados inventados.'},{type:'feature',title:'Las personas detrás del club',description:'El top 5 del Leaderboard tiene una sección propia: los tres primeros puestos ocupan el podio y los lugares cuatro y cinco reciben una mención honorífica. Mantiene la clasificación general por XP del club.'},{type:'improvement',title:'Un recuerdo para cada historia',description:'Las historias personales, los capítulos del resumen, los puestos de los rankings y el podio se pueden preparar como imágenes en formato Historia, publicación, cuadrado, horizontal o compacto, con los vinilos y colores de Musiclub.'},{type:'design',title:'Un encuentro que se convierte en música',description:'Los elementos de bienvenida se acercan con el desplazamiento y se funden en la corchea del club, con un destello y pequeñas partículas. Los titulares aparecen por palabras y las transiciones respetan la pausa y el movimiento reducido.'},{type:'design',title:'De tu criterio al del club',description:'Un interludio separa el ranking personal de los favoritos de la comunidad. Los tres rankings comparten escala tipográfica y una distribución móvil con portadas más grandes, datos compactos y espacio para leer.'},{type:'fix',title:'Cada capítulo en su sitio',description:'Los accesos al club y al resto de capítulos eliminan la franja de la sección anterior. La navegación conserva las reglas de participación: bienvenida sin reseñas, edición sin ranking con una y ranking personal desde dos.'}]},
  {version:'V.12.5.6',title:'Una edición que también es tu club',date:'2026-12-07',sha:'',associatedShas:[],tag:'Musiclub 2026',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'Vistas previas por integrante y una bienvenida adaptada a la participación de cada persona.',changes:[{type:'improvement',title:'Ver el año como un miembro',description:'Un selector exclusivo para administradores permite consultar el saludo, ranking personal, estadísticas y tarjetas de todos los integrantes. La sesión del administrador se conserva y la vista se identifica como sólo lectura.'},{type:'design',title:'Tu próxima escucha también cuenta',description:'Quienes no publicaron reseñas en 2026 reciben una bienvenida con los vinilos del club, una invitación a explorar y reseñar, y la opción de recorrer la edición. El mensaje también se puede comprobar en la vista de administrador.'},{type:'improvement',title:'Un recorrido según tu participación',description:'Con una sola reseña se muestra el resto de la edición sin ranking personal. Desde dos reseñas se incluye también el ranking y su acceso en el menú. El año personal sigue reuniendo la actividad disponible.'},{type:'improvement',title:'Cada edición conserva su identidad',description:'El acceso se valida en el servidor, incluso después de publicar el resumen anual. Los datos se mantienen separados al cambiar de persona y no se permite compartir el resumen ajeno desde la vista previa. Antes del estreno, cada cuenta sólo puede consultar si tiene participación, sin abrir los datos privados del resumen.'}]},
  {version:'V.12.5.5',title:'Cada nota en su lugar',date:'2026-12-04',sha:'',associatedShas:[],tag:'Reseñas',tagColor:'from-cyan-500 to-blue-500',authorName:'Eugenio Turcott',summary:'Criterios mejor distribuidos en móvil, canciones numeradas y una forma más limpia de mostrar el diez.',changes:[{type:'design',title:'Tres, tres y General',description:'En pantallas compactas, los seis criterios ocupan dos filas de tres. General tiene una fila completa debajo, tanto en el resumen como en tu reseña registrada. La nota ponderada queda alineada a la derecha.'},{type:'improvement',title:'Las canciones, con su lugar en el disco',description:'Las notas de tu reseña registrada se ordenan de mayor a menor. Los empates respetan el tracklist, mostrando el número de pista y el disco cuando hay más de uno; se conservan la favorita y las referencias entre plataformas.'},{type:'improvement',title:'Un diez sin decimales',description:'Las calificaciones perfectas se muestran como 10 en las fichas, catálogo, perfiles, rankings, resumen anual y tarjetas para compartir. Los cálculos y la precisión del resto de las notas se mantienen.'}]},
  {version:'V.12.5.4',title:'Tu reseña, más cerca',date:'2026-12-04',sha:'',associatedShas:[],tag:'Reseñas',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'Un espacio de reseña más compacto, con pasos claros y controles adaptados a cada pantalla.',changes:[{type:'design',title:'Más música, menos espacio ocupado',description:'La portada y los datos del release comparten una cabecera pequeña. Canciones, Criterios y Resumen quedan en una sola fila; los botones Anterior y Siguiente comparten el pie de cada paso.'},{type:'improvement',title:'Recorre el disco a tu ritmo',description:'En escritorio puedes saltar entre canciones desde una lista con sus nombres, discos, notas y favorita. En celular, un selector compacto conserva el mismo orden y las divisiones de Disco 1, Disco 2 y siguientes.'},{type:'design',title:'Una nota clara, sin respuestas automáticas',description:'Las notas pendientes muestran un guion hasta que eliges tu calificación. Los criterios mantienen sus escalas y el deslizador se abre sólo cuando lo necesitas. El resumen y la reseña guardada conservan el fondo azul del club y los siete colores de los criterios. Los íconos crecen y el ánimo se elige con rostros de mayor tamaño. Criterios y vibra tienen una fila propia, con accesos directos a notas pendientes. La reseña registrada reúne portada, nota ponderada y comentario; las calificaciones de canciones se despliegan al consultarlas.'},{type:'improvement',title:'El mismo cuidado al guardar',description:'Se conservan el cálculo ponderado, las validaciones, los favoritos, las calificaciones reutilizadas y el progreso exacto del borrador. Los releases de una sola canción siguen sin criterios ni favorita.'}]},
  {version:'V.12.5.3',title:'Una edición, una misma ficha',date:'2026-12-02',sha:'',associatedShas:[],tag:'Discografías',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'Las discografías contrastan sus pistas antes de resolver diferencias de tipo entre plataformas y mantienen los enlaces a las reseñas del club.',changes:[{type:'fix',title:'El tipo no crea otra edición',description:'Una diferencia entre Álbum, EP o Sencillo se resuelve sólo al verificar la lista completa, el orden y la identidad de sus grabaciones. Se separan los cambios de pistas, duración, disco, fecha y las ediciones Deluxe, remasterizadas o regionales que sí son distintas.'},{type:'improvement',title:'Clasificación contrastada',description:'Spotify mantiene su prioridad en la identidad, portada y pistas. Sus contenedores generales de álbum y sencillo se contrastan con las etiquetas específicas del resto de fuentes; cada plataforma cuenta una sola vez y la evidencia se conserva.'},{type:'fix',title:'Tus reseñas conservan su lugar',description:'Las coincidencias se enlazan al registro existente de Musiclub, manteniendo sus identificadores, canciones y reseñas. Los casos incompletos se conservan por separado hasta poder verificarlos.'},{type:'improvement',title:'Validación al guardar y actualizar artistas',description:'Los artistas nuevos verifican las diferencias antes de guardarse. Las discografías existentes se revisan al visitarlas y mediante lotes de mantenimiento, conservando la última información si una fuente falla.'}]},

  {version:'V.12.5.2',title:'Cada elemento en su lugar',date:'2026-12-01',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'El recorrido del inicio respeta la navbar y el mural de Musiclub 2026 mantiene el mismo espacio entre todas sus piezas.',changes:[{type:'fix',title:'El menú, debajo de la navbar',description:'El recorrido mide la navegación principal y adapta su posición al cambiar de tamaño. Sus tres pasos quedan visibles sin ocultarse detrás del encabezado.'},{type:'improvement',title:'Cada paso comienza arriba',description:'Los textos de Reseñar, Descubrir y Compartir se alinean al inicio de su demostración en lugar de centrarse verticalmente.'},{type:'fix',title:'Tres filas, un mismo ritmo',description:'Las ilustraciones de Musiclub 2026 conservan una separación uniforme, incluso en la fila con menos releases y en las uniones del movimiento. Las veinte obras siguen disponibles en su galería.'}]},

  {version:'V.12.5.1',title:'Insignias que se mueven contigo',date:'2026-12-01',sha:'',associatedShas:[],tag:'Insignias',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'Nombres y niveles al pasar el cursor, una colección en movimiento en el inicio y un leaderboard más limpio.',changes:[{type:'improvement',title:'Cada insignia, a la misma escala',description:'Reducimos ligeramente las piezas y normalizamos los márgenes de sus dibujos. Al pasar el cursor o enfocarlas aparece su nombre y nivel; al pulsarlas se mantienen los detalles completos.'},{type:'improvement',title:'El distintivo forma parte del Grammy',description:'Cada material integra su figura propia en la parte posterior de la bocina del trofeo, con un tamaño más visible. El mismo dibujo se utiliza al compartir.'},{type:'improvement',title:'Una colección en movimiento',description:'La Homepage recorre las insignias en filas animadas. La pieza más cercana al cursor crece y las demás ceden espacio. El movimiento se pausa al interactuar, fuera de pantalla y al activar movimiento reducido; puedes explorarlas con teclado o deslizando en móvil.'},{type:'improvement',title:'Un podio y una guía más claros',description:'Retiramos el vinilo y las insignias del Podio de Honor y oscurecemos sus símbolos. El listado muestra las insignias expandidas por defecto en escritorio y una en móvil. La guía permite recorrer cada colección en una sola fila con flechas.'}]},

  {version:'V.12.5.0',title:'Una colección de insignias, con más personalidad',date:'2026-12-01',sha:'',associatedShas:[],tag:'Insignias',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'Las insignias ganan espacio para su dibujo: piezas cuadradas, degradados del club y su nivel en una esquina. Pulsa cualquiera para conocer sus detalles.',changes:[{type:'improvement',title:'El ícono es el protagonista',description:'Perfiles propios y de miembros, leaderboard, guía, recorrido y Grammy 2027 comparten insignias sin etiquetas visibles. Cada pieza conserva su figura, contraste y degradado, con un numeral de nivel o el #1 de los récords. Las de Grammy mantienen el gramófono y su distintivo pequeño.'},{type:'feature',title:'Cada logro tiene su ficha',description:'Al pulsar una insignia se muestran su nombre, nivel, requisito y XP; las activas también muestran el avance disponible. La ficha se puede recorrer con teclado y cerrar con Escape, volviendo al mismo punto incluso desde un perfil o una guía abiertos.'},{type:'improvement',title:'Explora la colección desde el inicio',description:'La Homepage estrena una vitrina con movimiento sutil y filtros por pistas, reseñas, comentarios, dieces, estilo, récords y Grammy. Las piezas se adaptan a cada pantalla y respetan la pausa de animaciones y la preferencia de movimiento reducido.'},{type:'improvement',title:'También en las tarjetas para compartir',description:'Los cinco formatos y tres temas del perfil exportan las nuevas piezas cuadradas con íconos grandes y niveles discretos, sin estirar el dibujo ni repetir nombres.'},{type:'fix',title:'Mantenimiento comprobado',description:'Actualizamos dependencias auxiliares de compilación y verificamos el mantenimiento automático junto con la nueva colección de insignias.'}]},

  {"version":"V.12.4.0","title":"Cada nominado, su música","date":"2026-12-01","sha":"","associatedShas":[],"tag":"Grammy 2027","authorName":"Eugenio Turcott","summary":"Grammy 2027 distingue la obra nominada del álbum para escucharla, estrena dos familias de insignias y conecta los releases con sus ediciones y sencillos.","changes":[{"type":"fix","title":"Enlaces al álbum que corresponde","description":"Las canciones enlazan al álbum que incluye la grabación nominada, con preferencia por su edición original. Los remixes conservan su versión y las portadas representan la obra nominada. Los álbumes y sencillos homónimos se guardan y abren por separado, conservando sus pistas y reseñas."},{"type":"feature","title":"Releases Sugeridos","description":"Debajo de las reseñas aparecen ediciones ampliadas, sencillos, remixes y otros releases relacionados por grabaciones o edición, con enlaces directos a sus fichas."},{"type":"feature","title":"Ocho formas de acertar","description":"Madera, Bronce, Plata y Oro reconocen 1, 10, 25 y 50 aciertos. Zafiro, Esmeralda, Rubí y Diamante premian categorías nuevas y Campo General. Conservas únicamente el nivel más alto de cada una de las dos familias, hasta dos insignias del evento. Todas llevan el gramófono principal y una figura pequeña propia, con los degradados del club y los tonos de cada material, también al compartir. No duplican la XP."},{"type":"improvement","title":"Personas y controles bien presentados","description":"Se revisan los retratos de los creadores y se reorganizan los enlaces oficiales y la administración para que se adapten a celular y escritorio."}]},
  {"version":"V.12.3.7","title":"Una canción, sin elegir favorita","date":"2026-12-01","sha":"","associatedShas":[],"tag":"Reseñas","authorName":"Eugenio Turcott","summary":"Los releases de una sola pista dejan de ofrecer o asignar una canción favorita.","changes":[{"type":"fix","title":"Sin favorita cuando sólo hay una canción","description":"Se retira el botón de favorita al calificar cualquier release de una sola pista. El resumen y el guardado tampoco la eligen automáticamente, incluso al recuperar un borrador o editar una reseña anterior."},{"type":"improvement","title":"La misma regla al compartir","description":"Las reseñas, sus listas de canciones, el perfil y las tarjetas para compartir omiten las marcas de favorita de estos releases. Los álbumes de varias canciones conservan su selección."},{"type":"improvement","title":"Mantenimiento de bibliotecas","description":"Actualizaciones compatibles de las bibliotecas de navegación y publicación resuelven las alertas detectadas durante la verificación de esta versión."}]},
  {"version":"V.12.3.6","title":"Cada aviso, su fecha","date":"2026-11-27","sha":"","associatedShas":[],"tag":"Notificaciones","authorName":"Eugenio Turcott","summary":"Las notificaciones muestran cuándo se entregaron en Musiclub, con una fecha que se conserva al actualizar y entre dispositivos.","changes":[{"type":"fix","title":"La fecha pertenece al aviso","description":"Las invitaciones a completar reseñas y los avisos de estreno dejan de usar la fecha de la reseña, del release o de su incorporación. Cada cuenta conserva una fecha de entrega independiente, sin renovarla al recargar."},{"type":"fix","title":"Un ganador, un mismo aviso","description":"Actualizar la ficha del álbum ganador no genera una notificación nueva. La identidad del aviso corresponde a la entrada ganadora del Pool."}]},
  {"version":"V.12.3.5","title":"Cada edición, su nota","date":"2026-11-26","sha":"","associatedShas":[],"tag":"Catálogo y reseñas","authorName":"Eugenio Turcott","summary":"Discografías contrastadas con Spotify, una sola nota para releases de una canción y más conexiones entre álbumes y sencillos.","changes":[{"type":"fix","title":"Discografías sin fichas repetidas","description":"El club y las fuentes usan la misma identidad al agrupar ediciones. Spotify conserva prioridad en portada, fecha y pistas; se incluyen sus colaboraciones y los sencillos que faltaban de Tinashe. Al abrirlos se mantienen los créditos reales y una edición completa de Spotify no se sustituye por otra de MusicBrainz. Si la API falla, las páginas oficiales permiten verificar una copia parcial sin reemplazar el historial completo."},{"type":"feature","title":"Una canción, una calificación","description":"Todo release con exactamente una pista usa su nota del 1 al 10 como calificación general. El formulario, resumen, ficha y tarjeta para compartir dejan de pedir o mostrar criterios para esos releases. El guardado también valida esta regla."},{"type":"feature","title":"Del álbum a sus sencillos","description":"Tus canciones calificadas permiten descubrir e invitarte a reseñar sus releases individuales, incluso fuera del club, después de comprobar que contienen una sola pista y la misma grabación. Las búsquedas avanzan por lotes para cubrir todo el álbum."},{"type":"improvement","title":"Grammy dentro de Comunidad","description":"El anuncio superior se retira. Grammy 2027 queda debajo de Musiclub 2026 en Comunidad, tanto en escritorio como en móvil, y conserva su acceso desde la página principal."}]},
  {"version":"V.12.3.4","title":"Los artistas que ya suenan contigo","date":"2026-11-26","sha":"","associatedShas":[],"tag":"Grammy 2027","authorName":"Eugenio Turcott","summary":"Tus reseñas también reconocen a los artistas nominados, aunque el disco que escuchaste no esté nominado.","changes":[{"type":"feature","title":"Tus artistas, en dorado","description":"Las tarjetas de artistas nominados muestran el borde dorado si reseñaste al menos un release acreditado a ellos en Musiclub, de cualquier año. También se reconocen colaboraciones, conservando la identidad de los grupos."},{"type":"improvement","title":"Un recorrido más completo","description":"Artistas explorados incluye las nominaciones personales y reconoce reseñas de obras anteriores sin duplicar artistas ni marcar otros releases como reseñados. Cada cuenta conserva su propio avance."}]},
  {"version":"V.12.3.3","title":"Cada release, en su lugar","date":"2026-11-26","sha":"","associatedShas":[],"tag":"Catálogo y Grammy","authorName":"Eugenio Turcott","summary":"Fichas y ediciones mejor verificadas, un recorrido personal por los Grammy y recomendaciones que descubren álbumes fuera del catálogo.","changes":[{"type":"fix","title":"Identidades y ediciones correctas","description":"Se corrige expectations y se auditan los enlaces del catálogo. La discografía contrasta título, artistas, tipo y pistas antes de asociar una ficha, prioriza la edición de Spotify y evita mostrar variantes exclusivas sin corroboración."},{"type":"feature","title":"Completa también lo que falta en el club","description":"Las recomendaciones buscan fuera de Musiclub y sólo incorporan ediciones completas después de comprobar canciones compartidas. Se mantiene la excepción de sencillos y la prioridad del álbum normal sobre el Deluxe."},{"type":"design","title":"Grammy, con tu recorrido","description":"El trofeo dorado se comparte con la homepage. La página cuenta releases reseñados y artistas explorados sin duplicar nominaciones; las personas muestran su nombre una sola vez y desaparece el filtro de todas las categorías."},{"type":"fix","title":"Veinte portadas de 2026","description":"El mural usa veinte álbumes distintos de 2026 con portadas verificadas y representación en las categorías Grammy. Se sustituyen las referencias de otros años."},{"type":"design","title":"El color llega hasta arriba","description":"Las atmósferas de releases y artistas cubren toda la página, con respaldo negro sólido para aislar el anuncio dorado."}]},
  {"version":"V.12.3.2","title":"Nuestro año, más cerca","date":"2026-11-26","sha":"","associatedShas":[],"tag":"Musiclub 2026","authorName":"Eugenio Turcott","summary":"La edición anual prepara su estreno del 28 de diciembre con veinte nuevas piezas, estadísticas más claras y un aviso para guardar.","changes":[{"type":"design","title":"Veinte proyectos, una colección","description":"El mural reúne veinte proyectos destacados en las nominaciones Grammy 2027 con ilustraciones cuadradas y las portadas del álbum como referencia. La colección también está guardada en Canva."},{"type":"improvement","title":"Un recorrido anual más claro","description":"EPs y sencillos se ordenan por calificación externa. Doce meses de música presenta un calendario completo y adaptable. Las reseñas visibles tienen comentario, conservando las estadísticas de todas las personas."},{"type":"improvement","title":"Tu actividad tiene significado","description":"Las cifras personales explican tus hábitos de reseña y destacan logros derivados de tu actividad. Se reducen espacios vacíos sin acortar el recorrido de los rankings."},{"type":"feature","title":"Guarda tu aviso","description":"La edición abre el 28 de diciembre de 2026 a las 18:00 UTC. El adelanto permite guardar o cancelar el aviso en la cuenta."},{"type":"fix","title":"Portadas y fichas consistentes","description":"Las próximas ediciones de Kacey Musgraves y CHVRCHES muestran sus portadas digitales, sin montajes del producto. Las nuevas piezas del mural enlazan con fichas completas del catálogo."},{"type":"design","title":"Una transición completa","description":"El tocadiscos funde vinilo, metadatos, calificación y ánimo al mismo tiempo. Los fondos de las fichas respetan la navegación; las discografías muestran primero lo más reciente. Musiclub 2026 y Grammy 2027 tienen acceso destacado después de las cifras de la homepage."}]},
  {"version":"V.12.3.1","title":"El color de tu próxima escucha","date":"2026-11-26","sha":"","associatedShas":[],"tag":"Musiclub","authorName":"Eugenio Turcott","summary":"Colores desde la primera visita, discografías con relevancia 70/30 y portadas para mirar de cerca.","changes":[{"type":"fix","title":"Colores desde el primer momento","description":"La primera visita a una nueva ficha calcula y guarda hasta cinco colores de la portada o la foto del artista, sin esperar al siguiente proceso programado. Los fondos animados tienen mayor presencia y respetan la preferencia de reducir movimiento."},{"type":"improvement","title":"Discografías con relevancia 70/30","description":"Spotify aporta el 70% del orden y las demás plataformas comparten el 30% restante. Se contrastan las fuentes disponibles y los enlaces de cada release; una sola fuente ya no oculta su ficha. La información técnica desaparece de la vista pública."},{"type":"design","title":"Artistas y portadas más cerca","description":"Retratos cuadrados y un fondo más definido en los banners. Las portadas de las fichas se pueden ampliar con una lupa, cerrar con Escape y explorar sin salir de la página."},{"type":"design","title":"Más música, menos espacio ocupado","description":"Reviews de Miembros, Leaderboard y Portadas comparten encabezados compactos. La galería da mayor espacio al arte y conserva sus herramientas de calificación."},{"type":"fix","title":"Una experiencia más consistente","description":"Los botones A la cola tienen un hover amarillo suave en toda la plataforma. La página principal comparte el fondo del catálogo y el tocadiscos separa la estrella y la nota también en móvil."}]},
  {"version":"V.12.3.0","title":"Tus canciones conectan tus próximas reseñas","date":"2026-11-25","sha":"","associatedShas":[],"tag":"Musiclub","authorName":"Eugenio Turcott","summary":"Reseñas relacionadas, tracklists por disco y páginas con los colores de su música.","changes":[{"type":"feature","title":"Continúa desde lo que ya calificaste","description":"Las notificaciones encuentran cinco o más grabaciones compartidas entre tus reseñas y otro release. Los sencillos permiten comenzar con una canción; primero se propone el álbum normal y luego el Deluxe. Puedes reutilizar tus notas de canciones, conservando tus cambios y dejando los criterios por responder."},{"type":"improvement","title":"Disco 1, Disco 2","description":"Los releases con varios discos muestran sus divisiones en la ficha y durante la reseña, manteniendo el orden y las calificaciones de cada pista."},{"type":"design","title":"Los colores de cada portada","description":"Guardamos hasta cinco colores predominantes por portada y foto de artista. Un fondo animado y tenue acompaña la página, con una versión sin movimiento para quienes lo prefieran."},{"type":"improvement","title":"Discografías confirmadas","description":"Las páginas de artista muestran releases verificados en al menos dos plataformas. Las entradas pendientes se conservan para futuras comprobaciones."},{"type":"design","title":"Un banner para cada artista","description":"La fotografía, los vinilos de Musiclub, los géneros y las estadísticas del club dan forma a una nueva cabecera adaptable."},{"type":"fix","title":"Carga completa y visible","description":"El indicador de carga crece y aparece por debajo de la navegación al cambiar de página."},{"type":"improvement","title":"Una versión por página","description":"Las novedades amplían sus detalles y presentan una sola versión mayor completa por página, con búsqueda y filtros."},{"type":"design","title":"Un catálogo más directo","description":"Las portadas aparecen antes. Tendencias, el catálogo completo, los próximos estrenos y las recomendaciones se exploran por separado."},{"type":"fix","title":"Tocadiscos en pantallas pequeñas","description":"Separamos la calificación, el ánimo, el género y la velocidad del vinilo para evitar textos e íconos apretados."}]},
  {"version":"V.12.2.6","title":"LUX y su edición Complete Works","date":"2026-11-24","sha":"","associatedShas":[],"tag":"Catálogo","authorName":"Eugenio Turcott","summary":"Cada edición de LUX conserva su portada, fecha, canciones y enlaces oficiales.","changes":[{"type":"fix","title":"Ediciones de Rosalía corregidas","description":"LUX recupera las 15 pistas de su edición digital de 2025. Complete Works conserva sus 18 pistas de 2026 y los nominados Grammy abren sus enlaces directos."},{"type":"fix","title":"Tracklists completos protegidos","description":"Más canciones en una fuente secundaria no sustituyen un álbum publicado y completo. Los detalles de Spotify y Deezer vuelven a comprobar la edición tras la búsqueda."}]},
  {"version":"V.12.2.5","title":"Alineación de las piezas gráficas","date":"2026-11-24","sha":"","associatedShas":[],"tag":"Diseño","authorName":"Eugenio Turcott","summary":"Los gráficos del README conservan la transparencia del logo y alinean cada rótulo con su elemento.","changes":[{"type":"fix","title":"Logo sin línea inferior","description":"El relleno de exportación es transparente y conserva completo el símbolo de Musiclub."},{"type":"design","title":"Rótulos centrados en sus piezas","description":"Los nombres de los ocho géneros se centran bajo sus vinilos. También se ajustan los rótulos de la tornamesa y de las tarjetas Grammy y 2026."}]},
  {"version":"V.12.2.4","title":"Versiones y repositorio de Musiclub","date":"2026-11-24","sha":"","associatedShas":[],"tag":"Musiclub","authorName":"Eugenio Turcott","summary":"Las novedades se reúnen por versión mayor y la documentación incorpora los elementos gráficos actuales del club.","changes":[{"type":"improvement","title":"Un resumen por etapa","description":"Las versiones menores dejan de aparecer como publicaciones independientes. Los filtros incluyen todas las versiones mayores."},{"type":"improvement","title":"Documentación visual y publicaciones","description":"El README se mantiene con cada cambio; los releases oficiales se reservan para versiones mayores y los registros de publicación se conectan con Cloudflare."}]},
  {"version":"V.12.2.2","title":"Una próxima escucha con su portada","date":"2026-11-19","sha":"","associatedShas":[],"tag":"Musiclub 2026","tagColor":"from-sky-200 to-violet-300","authorName":"Eugenio Turcott","summary":"Life is Beautiful se suma al catálogo y a los próximos lanzamientos de la edición anual.","changes":[{"type":"improvement","title":"Life is Beautiful","description":"El próximo álbum de Nine Vicious tiene portada de 1000 × 1000 px, clasificación Hip-Hop y enlace directo a su ficha."}]},
  {"version":"V.12.2.1","title":"Las portadas y los releases, dentro de Musiclub","date":"2026-11-19","sha":"","associatedShas":[],"tag":"Musiclub 2026","tagColor":"from-lime-200 to-rose-300","authorName":"Eugenio Turcott","summary":"Una bienvenida abre el recorrido. Las portadas ganan calidad y los releases del resumen y de Grammy se conectan con sus fichas del catálogo.","changes":[{"type":"improvement","title":"Antes de comenzar","description":"La bienvenida aparece después del mural. Los géneros de fondo se adaptan a nombres largos, con más espacio entre letras y R&B escrito correctamente."},{"type":"fix","title":"Portadas reales y enlaces directos","description":"Los álbumes, EPs, sencillos y demás selecciones visibles tienen portada verificada, géneros y ficha propia. Las 498 nominaciones musicales quedan enlazadas al catálogo, conservando los créditos técnicos en la actividad Grammy."},{"type":"improvement","title":"Los géneros más reseñados en el club","description":"La sección reúne releases según las reseñas de Musiclub y su género principal, sin repetir un disco entre grupos. Los vinilos giran cuando están visibles y respetan los controles de movimiento."}]},
  {"version":"V.12.2.0","title":"El año del club y el panorama global","date":"2026-11-19","sha":"","associatedShas":[],"tag":"Musiclub 2026","tagColor":"from-amber-300 to-rose-300","authorName":"Eugenio Turcott","summary":"El ranking del club abre la edición anual. Después, el panorama global se encuentra con nuestras reseñas y todas las voces de la comunidad.","changes":[{"type":"improvement","title":"Musiclub va primero","description":"El primer ranking se calcula con las notas reales del club. Los releases avanzan del puesto 20 al 1 e incluyen reseñas, tracks y favoritas."},{"type":"feature","title":"El año fuera y dentro del club","description":"Álbumes, EPs, sencillos, meses, listas, géneros, categorías y próximos lanzamientos combinan cifras verificadas de AOTY con estadísticas de Musiclub. Las escalas y la fecha de corte permanecen identificadas."},{"type":"feature","title":"Todas las personas que reseñaron","description":"Cada participante tiene una reseña del año en la edición. Los releases no se repiten; cuando varias personas sólo comparten el mismo disco, sus opiniones se reúnen en su tarjeta."}]},
  {"version":"V.12.1.11","title":"El ranking del año, en horizontal","date":"2026-11-19","sha":"","associatedShas":[],"tag":"Musiclub 2026","tagColor":"from-rose-300 to-amber-200","authorName":"Eugenio Turcott","summary":"Los releases avanzan del puesto 20 al 1 al bajar. El club y tu edición personal incorporan más estadísticas del año.","changes":[{"type":"improvement","title":"Un recorrido horizontal por el ranking","description":"El desplazamiento vertical mueve la colección horizontalmente. Puedes regresar o avanzar con los controles; cada release muestra su nota del club, reseñas, tracks calificados y canción favorita registrada."},{"type":"feature","title":"Más datos del club y de tu año","description":"La actividad mensual, distribución de notas, géneros, días activos y notas perfectas amplían el resumen. Tu edición personal desglosa la XP y muestra palabras escritas, mediana y promedio de tracks."},{"type":"improvement","title":"Una presentación más limpia","description":"Las referencias dejan de mostrarse en los capítulos y las tarjetas de releases."}]},
  {"version":"V.12.1.10","title":"La U vuelve a la portada de underscores","date":"2026-11-19","sha":"","associatedShas":[],"tag":"Musiclub 2026","tagColor":"from-cyan-200 to-amber-200","authorName":"Eugenio Turcott","summary":"Se recupera el contorno de la U que desaparecía al convertir las líneas finas de la portada en planos de color.","changes":[{"type":"fix","title":"El símbolo principal permanece visible","description":"La U conserva su posición y proporción sobre el cartel blanco, con un contorno protegido por encima de los planos cubistas. La corrección aparece en el mural, la ampliación y la descarga."}]},
  {"version":"V.12.1.9","title":"Recortes irregulares en las veinte composiciones","date":"2026-11-19","sha":"","associatedShas":[],"tag":"Musiclub 2026","tagColor":"from-rose-300 to-amber-200","authorName":"Eugenio Turcott","summary":"El mural reemplaza la cuadrícula uniforme por planos inclinados de tamaños distintos y recortes superpuestos.","changes":[{"type":"improvement","title":"Una composición distinta para cada portada","description":"Los planos se distribuyen según las formas y el detalle de cada imagen. Hay fragmentos amplios, recortes pequeños y superposiciones; los rasgos siguen apoyándose en la capa detallada."},{"type":"improvement","title":"Las veinte piezas en todos los tamaños","description":"Se actualizan las vistas ligeras del mural, las ampliaciones y las descargas cuadradas de 1200 × 1200."}]},
  {"version":"V.12.1.8","title":"Más planos cuadrados y mejor contraste","date":"2026-11-19","sha":"","associatedShas":[],"tag":"Musiclub 2026","tagColor":"from-rose-300 to-cyan-200","authorName":"Eugenio Turcott","summary":"Las veinte composiciones suman planos cuadrados y rectangulares sin perder el detalle de los rostros. Los íconos mantienen su color y cambian de intensidad según el fondo.","changes":[{"type":"improvement","title":"Cuadrados con detalle","description":"Los planos de cuatro lados refuerzan el cubismo, con menor intensidad en ojos, manos y contornos para conservar los rasgos."},{"type":"fix","title":"Íconos que se distinguen del fondo","description":"Las tarjetas pastel usan tonos más profundos; los paneles oscuros, tonos luminosos. Se revisan también las tarjetas personales, los controles, la galería y el estudio para compartir."}]},
  {"version":"V.12.1.7","title":"Más detalle y volumen en las portadas cubistas","date":"2026-11-18","sha":"","associatedShas":[],"tag":"Musiclub 2026","tagColor":"from-rose-300 to-amber-200","authorName":"Eugenio Turcott","summary":"Las veinte composiciones recuperan los rostros, expresiones, manos y objetos de sus portadas con un cubismo más detallado y una paleta más rica.","changes":[{"type":"improvement","title":"Portadas más reconocibles","description":"Las piezas parten de las portadas originales y conservan muchos más detalles. Los planos geométricos incluyen matices de luz y sombra para recuperar volumen."},{"type":"improvement","title":"La misma edición en todos los tamaños","description":"Se renuevan las vistas del mural, las ampliaciones y las descargas cuadradas de 1200 × 1200."}]},
{"version":"V.12.1.6","title":"Un mural cubista y una nueva edición del año","date":"2026-11-18","sha":"","associatedShas":[],"tag":"Musiclub 2026","tagColor":"from-rose-300 to-amber-200","authorName":"Eugenio Turcott","summary":"Veinte portadas con planos cubistas y una misma dirección visual. El Próximamente reúne el año del club y tu resumen sobre el mismo mural animado.","changes":[{"type":"improvement","title":"Próximamente sobre el mural","description":"Las dos composiciones usan gráficos de Musiclub, sin portadas repetidas en primer plano. Puedes recorrerlas al deslizar y probar los vinilos de géneros."},{"type":"improvement","title":"Géneros y fechas","description":"La colección se agrupa automáticamente por género y ordena los releases por fecha dentro de cada grupo. Los nombres de fondo y los íconos ganan presencia."},{"type":"improvement","title":"Más álbumes del club","description":"Los destacados aceptan desde una reseña y muestran hasta dieciséis álbumes con su cantidad de opiniones."},{"type":"improvement","title":"Tu resumen para guardar","description":"Las tarjetas personales y los cinco formatos para compartir incorporan vinilos, surcos, íconos y el logo de Musiclub."}]},
  {version:'V.12.1.5',title:'Veinte releases y un Próximamente sobre el mural',date:'2026-11-18',sha:'',associatedShas:[],tag:'Musiclub 2026',tagColor:'from-amber-300 to-rose-300',authorName:'Eugenio Turcott',summary:'La edición anual estrena veinte composiciones de planos triangulares, recortes y textura de papel. El Próximamente aparece al deslizar sobre el mismo fondo animado.',changes:[{type:'improvement',title:'Collage angular para veinte releases',description:'Cada pieza conserva los elementos de su portada, con siluetas, fondos, luces y sombras compuestos para esta edición. Todas son cuadradas y se pueden ampliar o descargar a 1200 × 1200.'},{type:'feature',title:'El mural permanece detrás',description:'Al bajar, el fondo se mantiene en su sitio mientras aparece el Próximamente. Las bandas siguen moviéndose y puedes abrir las fundas del adelanto sin cambiar de pantalla.'},{type:'improvement',title:'Movimiento con control',description:'La transición funciona con rueda, gestos, teclado y enlaces de capítulos. Respeta la pausa y el movimiento reducido, y no añade consultas al recorrer el mural.'}]},
  {version:'V.12.1.4',title:'Quince releases, más detalle en el arte',date:'2026-11-18',sha:'',associatedShas:[],tag:'Musiclub 2026',tagColor:'from-rose-300 to-amber-200',authorName:'Eugenio Turcott',summary:'La apertura amplía su colección a quince releases con un tratamiento pictórico de sus portadas, más detalle y formas orgánicas.',changes:[{type:'improvement',title:'Rostros y escenas reconocibles',description:'Las reinterpretaciones conservan los elementos de cada portada con pinceladas, lápiz, sombras y textura de papel. Es un tratamiento digital de las imágenes originales.'},{type:'feature',title:'Seis discos más en el mural',description:'Se suman underscores, Dry Cleaning, Neurosis, Rawayana, Vince Staples y Angine de Poitrine. Cada disco aparece en una sola banda del mural.'},{type:'improvement',title:'Cuadradas y listas para descargar',description:'Las quince piezas mantienen el formato 1:1. El mural carga vistas WebP ligeras; al ampliar se muestra el detalle y se puede descargar un PNG de 1200 × 1200.'}]},
  {version:'V.12.1.3',title:'Nueve releases, nueve ilustraciones cuadradas',date:'2026-11-18',sha:'',associatedShas:[],tag:'Arte de Musiclub 2026',tagColor:'from-pink-300 to-cyan-300',authorName:'Eugenio Turcott',summary:'La apertura presenta nueve interpretaciones de releases incluidos en el resumen, todas en formato 1:1 y con un estilo de collage propio.',changes:[{type:'improvement',title:'Cada ilustración corresponde a un release',description:'Las nueve piezas reinterpretan elementos de portadas reales de la selección. Al ampliar una se identifica su título y artista.'},{type:'improvement',title:'Formato cuadrado, también al descargar',description:'Los nueve originales son SVG de 600 × 600 y conservan sus proporciones en la apertura, la galería y la descarga.'},{type:'improvement',title:'Bandas de arte con identidad Musiclub',description:'El collage de papel, los surcos de vinilo y la paleta del club reemplazan las estampas con marco. Las bandas horizontales se alternan sin poner texto sobre la apertura.'}]},
  {version:'V.12.1.2',title:'Una entrada hecha de ilustraciones',date:'2026-11-18',sha:'',associatedShas:[],tag:'Arte y edición anual',tagColor:'from-rose-300 to-amber-200',authorName:'Eugenio Turcott',summary:'Musiclub 2026 abre con un mural de nueve piezas vectoriales originales, sin títulos ni explicaciones sobre las ilustraciones.',changes:[{type:'feature',title:'Un mural para explorar',description:'Las columnas de ilustraciones se desplazan en distintas direcciones. Al tocar una pieza puedes verla completa, recorrer la serie y descargar su archivo SVG.'},{type:'improvement',title:'Primero el arte, después el año',description:'La apertura ocupa toda la pantalla, con el símbolo de Musiclub y controles discretos. La navegación por capítulos y el adelanto aparecen al bajar. El movimiento se puede pausar y respeta las preferencias de accesibilidad.'},{type:'fix',title:'Portadas sin franja inferior',description:'Se retiró la banda de Musiclub / 2026 de las fundas para dejar la imagen completa, tanto en el adelanto como en la colección.'}]},
  {version:'V.12.1.1',title:'Musiclub 2026, un disco a la vez',date:'2026-11-18',sha:'',associatedShas:[],tag:'Edición anual',tagColor:'from-pink-300 to-emerald-200',authorName:'Eugenio Turcott',summary:'La edición anual estrena navegación propia, escenas al deslizar y un adelanto público interactivo.',changes:[{type:'improvement',title:'Un recorrido por escenas',description:'Cada release tiene una presentación grande con portada, vinilo y referencias. Las escenas se acomodan al bajar y los capítulos largos conservan su desplazamiento natural, también en celular.'},{type:'feature',title:'Un adelanto antes del estreno',description:'Próximamente muestra tres discos reales. Puedes cambiar de portada, sacar el vinilo de su funda y explorar los diseños de géneros sin abrir la colección privada ni consultar datos adicionales.'},{type:'improvement',title:'Navegación de la edición anual',description:'Una barra propia reúne capítulos, avance, pausa de movimiento y regreso al club. Se adapta a celulares y respeta la preferencia de movimiento reducido.'}]},
  {version:'V.12.1.0',title:'Estamos preparando Musiclub 2026',date:'2026-11-18',sha:'',associatedShas:[],tag:'Edición anual',tagColor:'from-pink-300 to-amber-200',authorName:'Eugenio Turcott',summary:'El año en música estrena una presentación pública de Próximamente y una vista previa para administradores.',changes:[{type:'feature',title:'Una edición anual con identidad de Musiclub',description:'Portadas oficiales, fundas de vinilo, tipografía del club y capítulos para explorar la selección del año y las reseñas de la comunidad.'},{type:'feature',title:'Mi 2026, contado por tus reseñas',description:'Un resumen propio de releases, artistas, géneros, tracks, notas y actividad mensual, con cinco formatos para compartir y tres ediciones visuales.'},{type:'improvement',title:'Referencias y contextos a la vista',description:'La selección inicial considera crítica, listas editoriales, conversaciones y nominaciones, distinguiendo cada tipo de reconocimiento. Su contenido completo permanece en vista previa privada.'},{type:'improvement',title:'Preparación sin consultas al navegar',description:'Portadas oficiales optimizadas y consultas agrupadas. Los filtros, capítulos y temas reutilizan los datos cargados, sin consultar fuentes externas durante la interacción.'}]},
  {version:'V.12.0.9',title:'Retoma tu reseña justo donde la dejaste',date:'2026-11-18',sha:'',associatedShas:[],tag:'Reseñas',tagColor:'from-cyan-300 to-pink-400',authorName:'Eugenio Turcott',summary:'Los borradores conservan tus notas y el paso exacto, sin rellenar criterios que todavía no calificaste.',changes:[{type:'fix',title:'Los criterios pendientes no tienen nota',description:'El formulario deja de asignar 3/5 y 5/10 automáticamente. Solo una selección tuya cuenta como calificación y el envío requiere completar los criterios y tracks.'},{type:'fix',title:'Vuelve al track o criterio donde te detuviste',description:'Se restaura la posición sin sobrescribir el borrador durante la carga ni los cambios de sesión. Cada cuenta conserva su propio borrador por release.'},{type:'fix',title:'Compatibilidad con borradores anteriores',description:'Se recuperan tus tracks, comentarios y posición. Las notas predeterminadas antiguas quedan pendientes de confirmar, conservando las puntuaciones distintas de esos valores.'}]},
  {version:'V.12.0.8',title:'Géneros recuperados también desde el catálogo',date:'2026-11-18',sha:'',associatedShas:[],tag:'Catálogo',tagColor:'from-cyan-300 to-pink-400',authorName:'Eugenio Turcott',summary:'Las rutas de importación comparten la recuperación de géneros y reconocen la misma grabación clásica aunque cambien sus créditos entre plataformas.',changes:[{type:'fix',title:'Abrir y reseñar sin clasificar a mano',description:'Ver en Musiclub desde el catálogo utiliza la misma recuperación de géneros que el buscador superior y las importaciones de releases.'},{type:'fix',title:'La edición correcta, también en música clásica',description:'Se conserva el UPC de Spotify y se compara con el de Deezer normalizando los ceros iniciales. Así se recupera el género oficial aunque compositor e intérpretes estén ordenados o escritos de otra forma, manteniendo las pistas de la edición seleccionada.'},{type:'fix',title:'Parche de seguridad del framework',description:'Actualización compatible a Next.js 16.4.5 para corregir los avisos de seguridad publicados por sus mantenedores.'},{type:'fix',title:'La predicción guardada termina de cargar al abrir una categoría',description:'La selección se actualiza si los datos personales llegan después de abrir la categoría, sin borrar cambios locales al navegar por el diálogo.'}]},
  {version:'V.12.0.7',title:'Grammys editables y tus reseñas a la vista',date:'2026-11-16',sha:'',associatedShas:[],tag:'Grammy 2027',tagColor:'from-amber-200 to-yellow-500',authorName:'Eugenio Turcott',summary:'Administra los nominados y explora sus releases con tus reseñas identificadas en dorado.',changes:[{type:'feature',title:'Edición completa desde el Panel de Admin',description:'Actualiza nombres, imágenes, enlaces, asociaciones con el catálogo, categorías, fechas y fuente oficial. Las predicciones conservan su nominado al editarlo.'},{type:'feature',title:'Tus releases reseñados llevan borde dorado',description:'Reconoce los releases que ya calificaste con tu cuenta. Cada nominado a un release incluye Escuchar y calificar; si aún no tiene ficha asociada, abre su búsqueda en el catálogo. Las categorías de artistas no muestran este enlace.'},{type:'fix',title:'Recordatorios finalizados fuera de la página',description:'Después del cierre de recordatorios desaparecen los controles y el mensaje de suscripción, también al abrir una categoría sin nominados.'}]},
  {version:'V.12.0.6',title:'Promedios consistentes y más XP por canción',date:'2026-11-12',sha:'',associatedShas:[],tag:'Reseñas y XP',tagColor:'from-cyan-300 to-pink-400',authorName:'Eugenio Turcott',summary:'La reseña muestra su promedio ponderado también al iniciar sesión y cada track calificado suma 5 XP.',changes:[{type:'fix',title:'Tu promedio no cambia al cargar tu reseña',description:'Las tarjetas de Reseñas de la Comunidad calculan el mismo promedio de canciones, criterios y calificación general que Tu Review Registrada. El criterio General conserva su nota independiente.'},{type:'improvement',title:'5 XP por cada track evaluado',description:'La nueva cantidad se aplica también a las canciones calificadas anteriormente. Los totales, niveles, leaderboard, tarjetas para compartir y explicaciones usan la misma regla.'}]},
  {version:'V.12.0.5',title:'Cada reseña prepara su ficha para Google',date:'2026-11-12',sha:'',associatedShas:[],tag:'Publicación',tagColor:'from-cyan-300 to-pink-400',authorName:'Eugenio Turcott',summary:'Comprobaciones automáticas, registro y reintentos para las fichas públicas y sus sitemaps.',changes:[{type:'feature',title:'La publicación continúa aunque cierres la pestaña',description:'Guardar, editar o eliminar una reseña registra una comprobación desde la base de datos. Cada cinco minutos se procesan los pendientes, agrupados por release, con reintentos si falla el acceso.'},{type:'feature',title:'Un registro de publicación en administración',description:'Puedes ver fichas pendientes, verificadas y por revisar, consultar su sitemap o reintentar fallos. Verificado significa que la ficha y el sitemap coinciden; Google sigue decidiendo cuándo rastrear e indexar.'},{type:'fix',title:'Fechas y sitemaps coherentes con las reseñas',description:'Las ediciones actualizan la fecha real de la ficha. La comprobación respeta la dirección oficial, los formatos y las variantes agrupadas; si ya no hay reseñas, verifica la exclusión del sitemap.'}]},
  {version:'V.12.0.4',title:'Tus recordatorios de Grammy, confirmados',date:'2026-11-12',sha:'',associatedShas:[],tag:'Grammy 2027',tagColor:'from-amber-200 to-yellow-500',authorName:'Eugenio Turcott',summary:'Confirmación al activar y un único recordatorio el domingo por la tarde, con los diseños dorados del club.',changes:[{type:'fix',title:'Confirmación al activar Notificarme',description:'Tu suscripción envía su confirmación y permite cancelarla desde la actividad. El panel de administración consulta las entregas y envía las confirmaciones anteriores pendientes sin duplicarlas.'},{type:'improvement',title:'16 de noviembre, a las 01:00 UTC',description:'El aviso previo a las nominaciones queda programado para ese horario, exclusivamente para suscriptores activos. No se envía un tercer correo al publicar nominados. Los dos diseños incorporan imágenes nativas adjuntas y conservan su lectura en celular.'}]},
  {version:'V.12.0.3',title:'Un anuncio completamente dorado',date:'2026-11-12',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-amber-200 to-yellow-500',authorName:'Eugenio Turcott',summary:'La barra de Grammy 2027 utiliza únicamente tonos de oro.',changes:[{type:'improvement',title:'Oro de extremo a extremo',description:'El anuncio superior lleva un degradado metálico animado sin morados ni rosados, con letras e íconos en oro oscuro para mantener la lectura sobre el fondo dorado.'}]},
  {version:'V.12.0.2',title:'Dorado en movimiento y tornamesa alineada',date:'2026-11-12',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-amber-200 to-yellow-500',authorName:'Eugenio Turcott',summary:'Brillos dorados más naturales y una consola alineada con la portada del release.',changes:[{type:'improvement',title:'Brillo dorado sin cortes en el fondo',description:'El anuncio superior lleva un degradado animado. Grammy 2027 y el gramófono reflejan un brillo suave; la pregunta queda más cerca del título y el fondo se desvanece sin bordes rectangulares. El hover de recordatorios conserva el degradado y aparece gradualmente. Las animaciones respetan la pausa y la preferencia de reducir movimiento.'},{type:'fix',title:'La portada marca los límites de la consola',description:'El género queda sobre la esquina superior derecha de la portada. La calificación empieza en su borde izquierdo y la línea de sonido ocupa exactamente su ancho, con ajustes propios para celular.'}]},
  {version:'V.12.0.1',title:'Grammy 2027, edición dorada',date:'2026-11-11',sha:'',associatedShas:[],tag:'Grammy 2027',tagColor:'from-amber-200 to-yellow-500',authorName:'Eugenio Turcott',summary:'Vinilos para cada categoría, más detalles dorados y recompensas por tus predicciones acertadas.',changes:[{type:'improvement',title:'El dorado comparte escenario con Musiclub',description:'Grammy 2027 crece y se viste completamente de oro. Cada símbolo de categoría aparece dentro de un vinilo nativo, incluidos los campos de producción, empaque e histórico.'},{type:'feature',title:'Tus aciertos suman XP',description:'Cada ganador oficial que hayas predicho suma 100 XP en categorías normales, 200 XP en las nuevas o 500 XP en Campo General. La administración verifica los resultados después de la ceremonia y del cierre; cada acierto se acredita una sola vez.'},{type:'feature',title:'Cuatro insignias doradas exclusivas',description:'Primer gramófono, Oído de oro, Nuevas voces de oro y Campo General perfecto reconocen tus aciertos con el gramófono dorado. Se integran al Leaderboard, los perfiles y las tarjetas para compartir, sin duplicar la XP de las categorías.'}]},
  {version:'V.12.0.0',title:'Los Grammy se escuchan en Musiclub',date:'2026-11-11',sha:'',associatedShas:[],tag:'Actividad del club',tagColor:'from-amber-300 to-pink-400',authorName:'Eugenio Turcott',summary:'Preparamos las 100 categorías de los Grammy 2027 para escuchar, calificar y predecir en comunidad.',changes:[{type:'feature',title:'Campo General y cinco novedades al frente',description:'Una nueva página animada reúne los 12 campos, vinilos de géneros, íconos exclusivos, buscador y categorías opcionales organizadas por relevancia. Un anuncio sobre la navegación recuerda las nominaciones del 16 de noviembre.'},{type:'feature',title:'Recordatorios por correo, sólo si los activas',description:'Notificarme guarda tu preferencia de forma privada y permite cancelarla. Un proceso programado prepara un aviso antes del anuncio y otro cuando estén publicados los nominados, con registro de entrega para evitar duplicados.'},{type:'feature',title:'Predicciones listas para el anuncio oficial',description:'La actividad permite elegir un nominado por categoría y cambiar la predicción hasta el cierre. Los nominados se importan y verifican desde la administración; la fecha por sí sola no abre la votación. Escuchar y calificar enlaza al release de Musiclub cuando está asociado.'}]},
  {version:'V.11.1.16',title:'Portadas alineadas a la izquierda',date:'2026-11-11',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-400 to-cyan-400',authorName:'Eugenio Turcott',summary:'La tarjeta de tiers alinea todas sus portadas a la izquierda.',changes:[{type:'fix',title:'Una misma alineación en todos los tiers',description:'Las portadas empiezan a la izquierda en los cinco formatos para compartir, también cuando hay pocas o la última fila queda incompleta.'}]},
  {version:'V.11.1.15',title:'Perfiles compactos y tiers completos',date:'2026-11-11',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-400 to-cyan-400',authorName:'Eugenio Turcott',summary:'Tarjetas de perfil mejor organizadas y todos tus tiers en una sola imagen.',changes:[{type:'fix',title:'Cada bloque de tu perfil tiene su espacio',description:'Compactamos la identidad, favoritos, XP, insignias y géneros con una distribución propia para cada tamaño. La XP es amarilla en los temas oscuros y conserva su contraste en Edición en papel.'},{type:'improvement',title:'Tu tier list en una sola lámina',description:'Los seis tiers se comparten juntos en cualquiera de los cinco formatos, usando únicamente las portadas seleccionadas, hasta diez por tier. Quitamos los nombres de releases, artistas y las páginas separadas de la exportación.'}]},
  {version:'V.11.1.14',title:'Tu perfil en cada formato',date:'2026-11-11',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-400 to-cyan-400',authorName:'Eugenio Turcott',summary:'Tarjetas de perfil con vinilos, XP e insignias, y una navegación de ancho uniforme.',changes:[{type:'improvement',title:'Perfil musical para compartir',description:'Los cinco formatos incorporan los vinilos de tus géneros con sus nombres, tu XP real, nivel e insignias destacadas. Cada formato tiene su propia distribución y el logo conserva su imagen completa. La vista previa de Configuración consulta el progreso una vez al abrirse y lo reutiliza al cambiar de tamaño o tema.'},{type:'fix',title:'La misma navbar en todas las páginas',description:'La navegación se muestra una sola vez en el diseño global, con un ancho máximo de 1.280 píxeles y ajustes para celular. Su tamaño deja de depender del contenedor de cada sección y sus menús conservan su posición durante la navegación.'}]},
  {version:'V.11.1.13',title:'Íconos con trazos más ligeros',date:'2026-11-11',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-400 to-cyan-400',authorName:'Eugenio Turcott',summary:'Reducimos ligeramente el grosor de los íconos para distinguir mejor sus detalles.',changes:[{type:'improvement',title:'Trazo más fino en todo el club',description:'Los íconos de la interfaz, criterios, insignias, estados de ánimo y tarjetas para compartir usan líneas más ligeras. También se actualizan los 2.224 símbolos de géneros, sus vinilos y las descargas PNG y SVG de administración. Las nuevas rutas de imágenes evitan conservar el grosor anterior en caché y mantienen compatibles los enlaces anteriores.'}]},
  {version:'V.11.1.12',title:'Catálogo de vinilos para administración',date:'2026-11-11',sha:'',associatedShas:[],tag:'Administración',tagColor:'from-cyan-400 to-pink-500',authorName:'Eugenio Turcott',summary:'Todos los vinilos de géneros reunidos para consultar y descargar.',changes:[{type:'feature',title:'Galería completa de géneros',description:'La administración incorpora un catálogo visual con buscador, páginas y vista ampliada de los 2.224 vinilos. Cada diseño se puede descargar en PNG transparente o SVG editable. La galería utiliza archivos estáticos y no consulta álbumes ni reseñas al abrirla directamente.'}]},
  {version:'V.11.1.11',title:'Descubrimiento variado y navegación más ligera',date:'2026-11-11',sha:'',associatedShas:[],tag:'Rendimiento y descubrimiento',tagColor:'from-cyan-400 to-pink-400',authorName:'Eugenio Turcott',summary:'Gashapon elige entre todo el catálogo y la navegación conserva la página actual mientras prepara la siguiente.',changes:[{type:'fix',title:'Tres releases y tres vinilos diferentes',description:'La demostración incluye releases con y sin reseñas de todo el catálogo. Cada grupo usa registros distintos, prioriza géneros diferentes y conserva tres diseños de vinilo únicos.'},{type:'improvement',title:'Navegar sin una pantalla de espera',description:'La página actual y su encabezado siguen visibles mientras abre el destino, con una línea de progreso discreta. Los enlaces preparan su contenido al mostrar intención de abrirlos, sin precargar todas las tarjetas.'},{type:'improvement',title:'Menos datos y portadas más ligeras',description:'El catálogo transmite cada tracklist una sola vez y la landing evita repetirlos en sus ejemplos. Las portadas de Spotify utilizan tamaños disponibles según la pantalla y la tornamesa prepara sólo las imágenes cercanas al disco actual.'},{type:'improvement',title:'Animaciones cuando hacen falta',description:'Los carruseles de insignias completan sus elementos al acercarse a su sección; las lecturas propias de cada sección usan un indicador compacto.'}]},
  {version:'V.11.1.10',title:'Tornamesa y ejemplos mejor acomodados',date:'2026-11-11',sha:'',associatedShas:[],tag:'Diseño e interacción',tagColor:'from-pink-400 to-cyan-400',authorName:'Eugenio Turcott',summary:'Una consola más clara, tres vinilos en Gashapon y transiciones suaves entre los formatos para compartir.',changes:[{type:'improvement',title:'Calificación, ánimo y barra de escucha juntos',description:'La nota aumenta de tamaño junto al ánimo y la barra animada se extiende debajo. El estéreo pasa a la esquina superior y el género queda bajo la portada, sin contador. Los accesos a Pools, Gashapon y las demostraciones sustituyen la fila de discos.'},{type:'improvement',title:'Tres ejemplos de Gashapon',description:'La demostración abre tres vinilos con releases reales distintos, reutilizando los ejemplos ya cargados y pausándose fuera de pantalla.'},{type:'fix',title:'Story y Horizontal sin saltos',description:'Los dos formatos mantienen su propia composición y se alternan con un fundido y cambio gradual de altura. El texto y las imágenes conservan sus proporciones, incluso al cambiar de formato varias veces seguidas.'}]},
  {version:'V.11.1.9',title:'Portadas completas en la tornamesa',date:'2026-11-11',sha:'',associatedShas:[],tag:'Diseño e interacción',tagColor:'from-pink-400 to-cyan-400',authorName:'Eugenio Turcott',summary:'La tornamesa recorre diez releases con transiciones suaves, portadas completas y sus géneros principales.',changes:[{type:'improvement',title:'Cada portada ocupa su recuadro',description:'Título y artista aparecen al pasar el cursor o usar el teclado; en celular permanecen visibles. El género principal acompaña la imagen.'},{type:'improvement',title:'Diez discos con fundidos automáticos',description:'El recorrido sustituye las flechas y reutiliza los releases ya cargados. Se pausa al leer la portada, salir de pantalla o detener las animaciones.'},{type:'improvement',title:'Controles más despejados',description:'El ánimo ocupa el lugar de FX y la calificación gana espacio a su izquierda. Los efectos breves se activan al interactuar, sin botón adicional ni reproducción de canciones. Se retiró el texto sobre el giro y la aguja.'}]},
  {version:'V.11.1.8',title:'Cada edición con sus canciones y reseñas',date:'2026-11-11',sha:'',associatedShas:[],tag:'Releases y reseñas',tagColor:'from-cyan-400 to-pink-400',authorName:'Eugenio Turcott',summary:'Las ediciones ampliadas y remasterizadas conservan su propio tracklist para mostrar correctamente canciones evaluadas y favoritas.',changes:[{type:'fix',title:'MOTOMAMI y MOTOMAMI + por separado',description:'La edición de 24 canciones ya no utiliza el tracklist de 16. Las reseñas de MOTOMAMI + recuperan los nombres de sus canciones y favoritas, incluida CHIRI.'},{type:'fix',title:'Ediciones remasterizadas y de aniversario',description:'Amor Prohibido (Remasterizado 2024/30th Anniversary), de Selena, conserva sus 10 pistas y sus tres reseñas, separadas de la edición original.'},{type:'fix',title:'Auditoría de canciones y favoritas',description:'Se comprobaron 522 releases, 449 reseñas y sus referencias a canciones. La corrección resuelve las cuatro reseñas afectadas sin modificar calificaciones, comentarios ni datos originales.'}]},
  {version:'V.11.1.7',title:'Artistas bien separados en cada release',date:'2026-11-09',sha:'',associatedShas:[],tag:'Catálogo y fichas',tagColor:'from-cyan-400 to-pink-400',authorName:'Eugenio Turcott',summary:'Los dúos se muestran con & y las colaboraciones de tres o más artistas con comas, conservando los enlaces a cada discografía.',changes:[{type:'fix',title:'Una regla para fichas y tarjetas',description:'Dos artistas aparecen como Artista & Artista. Tres o más aparecen como Artista, Artista, Artista en el catálogo, las fichas y las secciones que comparten estos enlaces.'},{type:'fix',title:'Espacios y separadores visibles',description:'Los nombres ya no se pegan entre sí en las tarjetas compactas. Se conserva la identidad de las bandas con puntuación propia y cada artista mantiene su enlace individual.'},{type:'fix',title:'Créditos importados sin nombres pegados',description:'La importación de MusicBrainz separa cada nombre acreditado aunque falte la frase de unión. También se repararon los créditos guardados de Before the World Blows.'}]},
  {version:'V.11.1.6',title:'Géneros automáticos en releases compartidos',date:'2026-11-09',sha:'',associatedShas:[],tag:'Búsqueda y géneros',tagColor:'from-cyan-400 to-pink-400',authorName:'Eugenio Turcott',summary:'El buscador recupera los géneros de colaboraciones leyendo los créditos completos del release. Ya no pide seleccionar un género manualmente.',changes:[{type:'fix',title:'Créditos completos antes de descartar un resultado',description:'Algunas búsquedas de Deezer muestran sólo al primer artista. Musiclub consulta la ficha de la edición y verifica todos los artistas principales antes de recuperar sus géneros.'},{type:'fix',title:'Colaboraciones con comas o ampersand',description:'Los mismos artistas acreditados con comas, & o and ya se reconocen entre proveedores, manteniendo la validación del título y de la edición.'},{type:'fix',title:'Sin clasificación manual',description:'Se retiró el selector de género del buscador. La recuperación es automática y conserva las canciones y la portada de la edición elegida.'}]},
  {version:'V.11.1.5',title:'Íconos más visibles y búsquedas sin bloqueos',date:'2026-11-09',sha:'',associatedShas:[],tag:'Diseño y búsqueda',tagColor:'from-cyan-400 to-pink-400',authorName:'Eugenio Turcott',summary:'Íconos más grandes en la landing y una forma directa de completar el género de un release nuevo desde el buscador.',changes:[{type:'improvement',title:'Íconos con más presencia',description:'Estadísticas, ejemplos, criterios, plataformas, XP y controles del tocadiscos usan íconos más grandes, adaptados a escritorio y celular.'},{type:'fix',title:'Continuar cuando falta el género',description:'Si las fuentes no traen un género reconocido, puedes elegir uno de los existentes para abrir el release. Se conservan la portada y las canciones, sin repetir las consultas anteriores.'},{type:'fix',title:'Avisos y resultados de la búsqueda actual',description:'Los avisos dejan de parecer cargas permanentes y desaparecen al cambiar o cerrar la búsqueda. Las respuestas antiguas ya no reemplazan la consulta actual.'}]},
  {version:'V.11.1.4',title:'Cada función, su color',date:'2026-11-06',sha:'',associatedShas:[],tag:'Diseño e íconos',tagColor:'from-cyan-400 to-pink-400',authorName:'Eugenio Turcott',summary:'Íconos con colores propios en la portada y en cada capítulo de la guía, y géneros mejor ubicados en el release recomendado.',changes:[{type:'improvement',title:'Una paleta variada por función',description:'Navegación de ejemplos, estadísticas, XP, acciones y capítulos de la guía usan colores propios para sus íconos, sin heredar todos el mismo gris o rosa.'},{type:'improvement',title:'Géneros en la esquina de la portada',description:'Los vinilos de género del release recomendado de la hora aparecen arriba a la derecha de su imagen, separados del tipo de release.'},{type:'fix',title:'Colores que conservan su significado',description:'Los criterios mantienen sus colores oficiales, las insignias conservan el contraste blanco o negro y las plataformas sus logos originales.'}]},
  {version:'V.11.1.3',title:'Animaciones compactas y títulos completos',date:'2026-11-06',sha:'',associatedShas:[],tag:'Diseño y guía',tagColor:'from-pink-400 to-cyan-400',authorName:'Eugenio Turcott',summary:'Tocadiscos derecho, Gashapon reducido y una guía con calificación de canciones dentro de la reseña.',changes:[{type:'improvement',title:'Tocadiscos sin inclinación',description:'El equipo queda derecho y conserva el giro completo y la aguja interactiva. Retiramos el rótulo MUEVE LA AGUJA.'},{type:'improvement',title:'Sólo el vinilo de Gashapon',description:'Descubrir utiliza una animación compacta que abre cápsulas con releases reales. No muestra paneles, filtros ni el texto de demostración; el ciclo se pausa fuera de pantalla.'},{type:'improvement',title:'Califica los tracks en la guía',description:'El ejemplo de reseña incluye el tracklist completo, notas de 1 a 10 y selección de favorita. Los cambios actualizan la nota simulada y nunca se publican.'},{type:'fix',title:'Espacio para cada letra',description:'Protegemos los bordes de los títulos y degradados para que las letras y acentos no se recorten, conservando los puntos suspensivos de las tarjetas.'}]},
  {version:'V.11.1.2',title:'Un tocadiscos más real, el estilo de Musiclub',date:'2026-11-06',sha:'',associatedShas:[],tag:'Diseño y descubrimiento',tagColor:'from-pink-400 to-violet-400',authorName:'Eugenio Turcott',summary:'Tornamesa horizontal, tipografía oficial, cápsulas de Gashapon y una explicación clara de la XP.',changes:[{type:'improvement',title:'Tocadiscos horizontal en perspectiva',description:'El plato, la aguja, el contrapeso y las patas dan forma al equipo. El vinilo completo, incluido su centro, gira desde el inicio; los discos se eligen debajo y todos los textos usan la tipografía oficial.'},{type:'improvement',title:'Regresa el encabezado del club',description:'En MUSICLUB, descubre, califica y debate cada release. Recuperamos el mensaje y la descripción originales.'},{type:'improvement',title:'Prueba Gashapon en la portada',description:'Descubrir muestra cápsulas con releases reales, selección de género y apertura interactiva. Es una demostración local que no consulta ni guarda datos nuevos.'},{type:'improvement',title:'Cómo funciona tu Score XP',description:'Explicamos los puntos por reseñas, comentarios y tracks, las recompensas de cada tier, los bonos por récords y la progresión de los dieciséis niveles.'}]},
  {"version":"V.11.1.1","title":"Todo en la tornamesa","date":"2026-11-06","sha":"","associatedShas":[],"tag":"Diseño e interacción","tagColor":"from-pink-400 to-teal-400","authorName":"Eugenio Turcott","summary":"La pantalla, los discos, la calificación y el estado de ánimo forman parte del mismo equipo.","changes":[{"type":"improvement","title":"Pantalla digital integrada","description":"El release aparece sobre la tornamesa con su portada y artista. La calificación y la cara del ánimo ocupan el panel inferior del equipo y las miniaturas se eligen en su propio compartimento."},{"type":"improvement","title":"Aguja, giro y destellos","description":"Mueve la aguja con clic, teclado o arrastre para girar el disco. El botón FX permite pequeños efectos sonoros sintetizados, apagados por defecto."},{"type":"fix","title":"Sin fragmentos musicales ni consultas de audio","description":"Retiramos la reproducción de canciones y sus servicios externos. Las interacciones usan únicamente los datos ya cargados y los efectos no descargan archivos."}]},
  {"version":"V.11.1.0","title":"Pon la aguja. Descubre otro disco.","date":"2026-11-06","sha":"","associatedShas":[],"tag":"Música y exploración","tagColor":"from-pink-400 to-cyan-400","authorName":"Eugenio Turcott","summary":"Escucha muestras de las canciones top del club, explora diez releases aleatorios y descubre cada género con su propia identidad.","changes":[{"type":"feature","title":"Una tornamesa que puedes escuchar","description":"El reproductor queda completamente visible. Pulsa o arrastra la aguja para escuchar o pausar una muestra de la canción top del release, si el proveedor dispone de ella. Los datos se muestran debajo del equipo."},{"type":"improvement","title":"Diez ejemplos distintos por visita","description":"Releases con reseñas de todo el catálogo participan en cada demostración. Cambia entre diez ejemplos de reseñas, cápsulas y tarjetas sin consultar nuevamente la base de datos."},{"type":"improvement","title":"Explora cada género","description":"Los vinilos de inicio abren páginas renovadas con destacados de la comunidad, vinilos interactivos, búsqueda y filtros locales."},{"type":"improvement","title":"Más espacio para ver cada detalle","description":"Ampliamos textos e íconos de las demostraciones y mostramos todas las insignias en tres filas que se deslizan en sentidos alternados. Las imágenes de En el radar se actualizan desde el diseño de Canva."}]},
  {version:'V.11.0.0',title:'Musiclub en movimiento',date:'2026-11-06',sha:'',associatedShas:[],tag:'Nueva landing',tagColor:'from-pink-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Una nueva presentación del club con sus propios vinilos, portadas, cápsulas e insignias.',changes:[{type:'improvement',title:'Una tornamesa para descubrir Musiclub',description:'Nueva apertura con profundidad, vinilos por género, releases reales y acceso directo al catálogo. Elige un disco o cambia el vinilo sin volver a consultar los datos.'},{type:'improvement',title:'Prueba cómo funciona el club',description:'Escenas interactivas de criterios, estados de ánimo, cápsulas, Máquina Musical y tarjetas para compartir. Las demostraciones sólo modifican su vista previa.'},{type:'improvement',title:'Animaciones que se adaptan a ti',description:'Composición específica para celular y escritorio, navegación fija entre escenas y movimiento que se detiene fuera de pantalla. Puedes pausar las animaciones y se respeta la preferencia de reducir movimiento.'},{type:'improvement',title:'Recursos gráficos de Musiclub',description:'Reutilizamos los vinilos por género, las expresiones de ánimo, las insignias, los logos de streaming y las portadas del club para mantener una identidad propia.'},{type:'fix',title:'El catálogo sigue creciendo sin perder su caché',description:'Compactamos la instantánea pública del servidor para que su tamaño no supere el límite de caché y eliminamos la rotación que volvía a renderizar todo el inicio cada pocos segundos.'}]},
  {"version":"V.10.9.0","title":"Guía con datos reales y perfiles más claros","date":"2026-11-04","sha":"","associatedShas":[],"tag":"Comunidad","tagColor":"from-purple-400 to-pink-500","authorName":"Eugenio Turcott","summary":"Actualizamos la Máquina Musical, las demostraciones, las insignias y las herramientas para compartir tu música.","changes":[{"type":"improvement","title":"Máquina Musical con un máximo de 5 % por antigüedad","description":"Unificamos el nombre en la interfaz y explicamos los pesos de selección en el FAQ con negritas y ejemplos gráficos."},{"type":"improvement","title":"Guía con información del club","description":"Portadas, pistas, reseñas y perfiles públicos reales, con controles que sólo modifican su copia de demostración. Navegación lateral fija y títulos directos."},{"type":"fix","title":"Tier lists con los datos correctos","description":"Recuperamos nombres y portadas de las reseñas de los miembros, permitimos elegir hasta diez releases por tier y compartimos selecciones propias en tarjetas paginadas legibles."},{"type":"improvement","title":"Insignias y XP detallados","description":"Cada insignia tiene una figura distinta. El perfil desglosa actividad, tiers y récords, muestra los dieciséis niveles y ordena las metas sin saturación de texto."},{"type":"improvement","title":"Buzón y perfiles","description":"Rediseñamos la recomendación de canciones con selección accesible de destinatario y logos de streaming. Ampliamos el avatar y limitamos compartir al contenido propio."},{"type":"improvement","title":"Tarjetas con mejor jerarquía","description":"Acercamos el artista al título y colocamos la canción favorita debajo, conservando formatos y estilos."}]},
  {version:'V.10.8.0',title:'Tu música, en todas partes',date:'2026-11-04',sha:'',associatedShas:[],tag:'Comunidad y diseño',tagColor:'from-cyan-400 to-pink-500',authorName:'Eugenio Turcott',summary:'Una guía viva del club, perfiles unificados y nuevas piezas para compartir tu música.',changes:[{type:'improvement',title:'Un estudio para compartir',description:'Reseñas y perfiles se exportan como historia, publicación vertical, cuadrada, horizontal o compacta. Nuevas composiciones, menos texto y una identidad visual de Musiclub.'},{type:'improvement',title:'El mismo perfil para toda la comunidad',description:'Los perfiles del Leaderboard comparten el diseño de Mi Perfil y muestran reseñas, insignias y estadísticas. Recomendar Canción permanece disponible.'},{type:'improvement',title:'Más recorrido por delante',description:'Dieciséis niveles y nuevas metas de insignias amplían la progresión sin borrar los logros existentes. El Leaderboard incluye todos los perfiles registrados.'},{type:'improvement',title:'Musiclub por dentro',description:'La nueva guía reúne todos los rincones del club con controles, animaciones y ejemplos simulados que no publican datos. El inicio y el FAQ conectan directamente con sus capítulos.'},{type:'fix',title:'Reseñas compactas y colores consistentes',description:'Los criterios comparten sus colores entre fichas, reseñas, perfiles y exportaciones. El panel de valoración usa tarjetas compactas y evita volver a consultar las reviews al cambiar de pestaña.'},{type:'fix',title:'Cargas por sección',description:'Los vinilos acompañan paneles de carga acotados, con navegación visible mientras se abre el contenido.'}]},
  {version:'V.10.7.0',title:'Pools con identidad propia',date:'2026-11-04',sha:'',associatedShas:[],tag:'Diseño y Pool',tagColor:'from-pink-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Cargas con vinilos, enlaces propios para cada Pool y una experiencia musical más limpia.',changes:[{type:'improvement',title:'Un vinilo mientras llega la música',description:'Las cargas muestran un vinilo de nuestra colección al azar y un mensaje según el destino, sin adelantar una plantilla vacía.'},{type:'improvement',title:'El Pool ocupa el primer lugar',description:'Simplificamos la cabecera, coordinamos sus vinilos y colocamos las plataformas bajo la portada del ganador. Todos los Pools públicos aparecen en la navegación, incluidos los cerrados.'},{type:'improvement',title:'Máquina Musical y cápsulas',description:'La palanca es el único control del sorteo. Cada propuesta abre una vista animada de su cápsula con pausas al abrir y cerrar.'},{type:'improvement',title:'Códigos propios',description:'Quien administra cada Pool puede generar un código estable de doce letras y números en mayúsculas. Los enlaces antiguos siguen funcionando y las salas privadas conservan sus permisos.'},{type:'fix',title:'Navegación y recuperación de correos',description:'Evitamos el salto al directorio al salir de una sala. Los avisos fallidos pueden reenviarse de forma explícita sin repetir los ya enviados.'}]},
  {version:'V.10.6.0',title:'Una nueva Máquina Musical y menos esperas',date:'2026-11-04',sha:'',associatedShas:[],tag:'Mejoras',tagColor:'from-pink-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Renovamos la Máquina Musical del Pool y reducimos las consultas repetidas al navegar.',changes:[{type:'improvement',title:'Tira de la palanca',description:'Tres carretes, una palanca y nuevas animaciones adaptadas al móvil y al movimiento reducido. Cada giro realiza una sola selección y guarda un único ganador.'},{type:'fix',title:'Avisos del Pool con confirmación',description:'La elección y la graduación comprueban el resultado del correo. Un fallo se muestra al administrador y no repite la acción. Las imágenes opcionales dejan de bloquear el envío.'},{type:'improvement',title:'Lecturas compartidas y fichas más ligeras',description:'Compartimos la sesión, agrupamos las interacciones de reseñas y reutilizamos los datos recientes de cada sala. Las fichas consultan sólo sus releases y reseñas; eliminamos las recargas periódicas del Pool y las notificaciones.'}]},
  {version:'V.10.5.2',title:'Criterios con colores consistentes',date:'2026-11-03',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Los íconos del desglose de criterios usan el mismo color inicial que sus barras.',changes:[{type:'fix',title:'Íconos y barras coordinados',description:'Corregimos los siete íconos del desglose de criterios en las fichas de releases para que coincidan con el color de sus respectivas barras, incluida la calificación general.'}]},
  {version:'V.10.5.1',title:'Publicidad temporalmente en pausa',date:'2026-11-02',sha:'',associatedShas:[],tag:'Musiclub',tagColor:'from-pink-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Desactivamos todos los anuncios del sitio hasta una futura reactivación.',changes:[{type:'improvement',title:'Navegación sin anuncios',description:'Se retiran banners, laterales y anuncios nativos de todas las páginas, sin dejar espacios vacíos. Los permisos guardados no activan publicidad durante la pausa. Conservamos la configuración para reactivarla cuando el propietario lo solicite.'}]},
  {version:'V.10.5.0',title:'Publicidad entre secciones y a los lados',date:'2026-11-02',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Distribuimos más formatos de Adsterra dentro del contenido y añadimos laterales para escritorio amplio.',changes:[{type:'improvement',title:'Más puntos visibles durante la navegación',description:'Inicio, Catálogo y fichas de releases incorporan banners compactos, rectangulares y anuncios nativos entre sus bloques. Las demás páginas públicas añaden posiciones dentro del contenido.'},{type:'improvement',title:'Laterales sin tapar el sitio',description:'En pantallas desde 1720 px, los banners verticales ocupan los márgenes exteriores. Se ocultan al reducir la pantalla y nunca se colocan sobre el menú ni las tarjetas.'},{type:'improvement',title:'Variedad de formatos sin repetir unidades',description:'Cada página reserva una sola instancia de cada unidad publicitaria y elige tamaños que quepan completos. Se conservan la carga diferida, las preferencias de privacidad y la ausencia de refrescos automáticos. Adcash sigue desactivado.'}]},
  {version:'V.10.4.5',title:'Adcash en pausa, sin espacios vacíos',date:'2026-11-02',sha:'',associatedShas:[],tag:'Publicidad',tagColor:'from-pink-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Retiramos los espacios de Adcash mientras el sitio no tenga aprobación, conservando los banners de Adsterra.',changes:[{type:'improvement',title:'Sólo el proveedor activo',description:'Inicio y las páginas públicas dejan de cargar la biblioteca y los contenedores de Adcash. Se mantienen las ubicaciones adaptables de Adsterra, las preferencias de privacidad y el aviso para quienes requieren permiso previo. Los textos de publicidad reflejan qué proveedor está activo.'}]},
  {version:'V.10.4.4',title:'Entrega de banners en un origen separado',date:'2026-11-02',sha:'',associatedShas:[],tag:'Corrección',tagColor:'from-pink-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Compatibilidad de los banners reales sin darles acceso a la aplicación.',changes:[{type:'fix',title:'Marcos compatibles y separados de Musiclub',description:'Los banners se sirven desde ads.musiclub.org. El proveedor puede preparar sus propios marcos, pero continúa separado del contenido y la sesión de Musiclub, sin permiso para redirigir la página principal. Ese host sólo admite los documentos publicitarios fijos; las demás rutas responden 404.'}]},
  {version:'V.10.4.3',title:'Banners reales y navegación despejada',date:'2026-11-02',sha:'',associatedShas:[],tag:'Corrección',tagColor:'from-pink-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Corregimos el error que detenía los banners reales de Adsterra y retiramos la publicidad flotante sobre el menú.',changes:[{type:'fix',title:'Compatibilidad con el código del proveedor',description:'La configuración de cada banner permite ahora que Adsterra la consuma y la borre sin errores. Las pruebas reproducen el comportamiento que fallaba en producción, manteniendo los tamaños adaptables y el aislamiento de los anuncios.'},{type:'improvement',title:'Anuncios dentro de sus espacios',description:'Retiramos Social Bar porque se superponía a la navegación. Conservamos los banners horizontales, verticales y nativos en sus ubicaciones, sin Popunder/Onclick ni Smartlink.'}]},
  {version:'V.10.4.1',title:'Banners visibles desde el inicio',date:'2026-11-02',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Reubicamos el banner horizontal debajo de la navegación y corregimos los formatos que faltaban en Inicio.',changes:[{type:'fix',title:'Publicidad también en Inicio',description:'El footer de Inicio desactivaba involuntariamente los nuevos anuncios de Adsterra. Ahora conserva sus formatos secundarios sin duplicar el banner de Adcash.'},{type:'improvement',title:'Una distribución más visible',description:'El banner horizontal aparece centrado bajo el encabezado, fuera de la navegación fija, con tamaños adecuados para móvil y escritorio. Los anuncios nativos y verticales permanecen separados al final del contenido, sin repetir la misma unidad horizontal ni tapar controles.'}]},
  {version:'V.10.4.0',title:'Publicidad adaptable y comprobaciones corregidas',date:'2026-11-02',sha:'',associatedShas:[],tag:'Musiclub',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Añadimos formatos de Adsterra dentro de la página y corregimos dos fallos de las comprobaciones de publicación.',changes:[{type:'improvement',title:'Anuncios que respetan el espacio',description:'Integramos banners horizontales, rectangulares y verticales según el tamaño de pantalla, anuncios nativos y Social Bar en las páginas públicas. Popunder/Onclick y Smartlink permanecen excluidos. Los anuncios nativos se cargan al acercarse a su posición y los banners no se renuevan al cambiar el tamaño de ventana.'},{type:'improvement',title:'La misma elección para ambos proveedores',description:'Adcash y Adsterra respetan las preferencias de publicidad y la señal de privacidad del navegador. La integración detiene sus scripts al rechazar anuncios o entrar en páginas sin publicidad.'},{type:'fix',title:'Comprobaciones de publicación',description:'Actualizamos las dependencias vulnerables del compilador y corregimos una prueba que confundía las comillas tipográficas de una reseña con una pérdida del comentario.'}]},
  {version:'V.10.3.3',title:'Insignias y enlaces más limpios',date:'2026-11-02',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Los íconos de las insignias comparten su fondo y los enlaces responden sin recuadros blancos.',changes:[{type:'improvement',title:'Íconos integrados en cada insignia',description:'Eliminamos el fondo separado, borde y relieve del ícono. Su color blanco o negro se ajusta al contraste de la insignia en la guía, el Leaderboard y los perfiles.'},{type:'improvement',title:'Hover con color',description:'Quitamos el contorno blanco general al pasar el cursor. Los enlaces de género cambian a rosa y los demás conservan su respuesta de color o brillo. Se mantiene el indicador de foco para navegar con teclado.'}]},
  {version:'V.10.3.2',title:'Insignias y perfiles unificados',date:'2026-10-30',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-amber-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Las insignias comparten emblemas y tiers en la guía, el Leaderboard y los perfiles.',changes:[{type:'improvement',title:'Tus logros, con el mismo diseño',description:'Unificamos las insignias activas y los tiers, sus íconos, colores y nombres en el podio, el ranking, Mi Perfil y el detalle de cada miembro.'},{type:'fix',title:'Géneros favoritos individuales',description:'El Perfil separa las preferencias antiguas como R&B / Soul y Latino / Trap, sin tener que volver a guardarlas en Configuración.'},{type:'improvement',title:'Reseñas con y sin texto',description:'Las reseñas de cada release conservan sus comentarios completos y sus saltos de línea. Cuando una persona sólo dejó calificaciones, se indica que no añadió un comentario escrito.'}]},
  {version:'V.10.3.1',title:'Banners en las páginas del club',date:'2026-10-30',sha:'',associatedShas:[],tag:'Musiclub',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Ampliamos los banners a las páginas públicas y ajustamos cómo se cargan según la ubicación y tu elección.',changes:[{type:'improvement',title:'Publicidad automática en México',description:'Los banners pueden aparecer directamente en México. En las demás ubicaciones mantenemos el permiso previo. Puedes desactivarlos desde el footer; respetamos tus rechazos anteriores y la señal de privacidad del navegador.'},{type:'improvement',title:'Más páginas públicas',description:'Añadimos una posición por página en catálogo, releases, artistas, géneros, reseñas y otras secciones de contenido. La navegación reutiliza la biblioteca publicitaria sin duplicar el banner; los espacios de cuenta, administración y salas privadas no añaden posiciones.'}]},
  {version:'V.10.3.0',title:'Publicidad con tu permiso',date:'2026-10-30',sha:'',associatedShas:[],tag:'Musiclub',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Probamos un único banner publicitario en el inicio, con una elección que puedes cambiar cuando quieras.',changes:[{type:'improvement',title:'Una prueba discreta',description:'Un banner Display de Adcash se carga sólo si lo permites y cabe en tu pantalla. No añadimos ventanas emergentes ni formatos que interrumpan la navegación.'},{type:'improvement',title:'Tú decides',description:'Puedes rechazar los anuncios o retirar tu permiso desde Preferencias de publicidad al final de la página. Actualizamos la información de privacidad para explicar el uso del proveedor.'}]},
  {version:'V.10.2.0',title:'Musiclub en Cloudflare',date:'2026-10-30',sha:'',associatedShas:[],tag:'Infraestructura',tagColor:'from-orange-400 to-pink-500',authorName:'Eugenio Turcott',summary:'Preparamos el nuevo alojamiento de Musiclub, con caché compartida y vinilos servidos como imágenes estáticas.',changes:[{type:'improvement',title:'Nuevo alojamiento',description:'Adaptamos la aplicación a Cloudflare Workers conservando Supabase, las cuentas y las integraciones musicales. La publicación desde GitHub queda limitada a la rama principal.'},{type:'improvement',title:'Vinilos preparados de antemano',description:'Los vinilos de géneros se generan al compilar y se reutilizan al visitar la página o preparar notificaciones, reduciendo el trabajo necesario en cada solicitud.'},{type:'fix',title:'Inicio y configuración protegidos',description:'Eliminamos una página estática antigua que podía ocultar el inicio. La compilación comprueba que los archivos publicados no incorporen las credenciales privadas locales. Actualizamos la información de privacidad para el nuevo proveedor.'}]},
  {version:'V.10.1.1',title:'Cada panel en su espacio',date:'2026-10-28',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-cyan-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Paneles que respetan el encabezado, géneros individuales con búsqueda y un leaderboard de personas con reseñas.',changes:[{type:'fix',title:'Paneles completos al desplazarte',description:'Mi espacio y Vista previa toman la altura real del encabezado y se ajustan al alto disponible. En pantallas bajas, el contenido del panel se puede desplazar; en móvil se conserva la distribución en una columna.'},{type:'improvement',title:'Tus géneros, uno por uno',description:'R&B, Soul, Latino y Trap se seleccionan por separado, incluyendo las preferencias anteriores. ¿Falta alguno? busca géneros y subgéneros existentes en Musiclub y permite añadirlos sin duplicados. Configuración simplifica su encabezado.'},{type:'fix',title:'Una clasificación con aportaciones',description:'El leaderboard, su podio y el conteo de miembros muestran únicamente personas con al menos una reseña.'}]},
  {version:'V.10.1.0',title:'Tu espacio dentro de Musiclub',date:'2026-10-28',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-500 to-cyan-400',authorName:'Eugenio Turcott',summary:'Renovamos Mi Perfil y Configuración y damos más claridad a los íconos y destacados del leaderboard.',changes:[{type:'improvement',title:'Un perfil con identidad musical',description:'Una nueva cabecera reúne tu foto, favoritos, nivel y progreso. La navegación lateral en escritorio y horizontal en móvil mantiene cerca tus reseñas, recomendaciones, listas privadas, buzón e insignias. Las reseñas personales comparten los siete criterios y las canciones ordenadas por nota.'},{type:'improvement',title:'Personaliza con vista previa',description:'Configuración organiza tus datos, gustos y enlaces en secciones. Puedes ver los cambios antes de guardar; los borradores se conservan en ese navegador y se confirma cuándo el perfil quedó actualizado.'},{type:'fix',title:'Insignias y estadísticas más claras',description:'Ampliamos los íconos del leaderboard y de su guía con colores acordes a sus fondos, reemplazamos los emojis visibles y hacemos que el símbolo de XP conserve el amarillo del texto. Más severo sólo aparece a partir de dos reseñas calificadas.'}]},
  {version:'V.10.0.1',title:'Reseñas que conservan su espacio',date:'2026-10-28',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-cyan-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Tarjetas independientes al desplegar canciones, perfiles más visibles y el Top del Club con el mismo criterio en toda la página.',changes:[{type:'fix',title:'Cada reseña a su ritmo',description:'Expandir las canciones evaluadas ya no estira ni reparte el contenido de la tarjeta vecina. El ícono de Cohesión se redibuja con eslabones completos en ambas vistas de reseñas.'},{type:'improvement',title:'Más presencia para quien escribe',description:'La página de Reviews amplía la foto y el nombre de cada persona. En La Voz de la Comunidad el ánimo se muestra sólo con su cara, conservando una etiqueta accesible. Las reseñas extensas del recomendado de la hora terminan con puntos suspensivos.'},{type:'fix',title:'Top del Club unificado',description:'El catálogo elige únicamente álbumes con al menos dos reseñas, ordenados por su puntuación comunitaria. Comparte la regla con el Top Score del inicio.'}]},
  {version:'V.10.0.0',title:'Una nueva forma de leer tus reseñas',date:'2026-10-28',sha:'',associatedShas:[],tag:'Musiclub',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Más presencia para los criterios y emociones, canciones mejor ordenadas y un catálogo revisado.',changes:[{type:'improvement',title:'Los siete criterios, de un vistazo',description:'Las reseñas muestran los seis pilares y General con íconos más grandes. Las portadas ganan espacio y las canciones evaluadas quedan ocultas hasta desplegarlas: primero las notas más altas y, en empates, el orden del tracklist.'},{type:'improvement',title:'Cada emoción tiene su cara',description:'Renovamos las siete expresiones del ánimo en reseñas, formularios y fichas. Un círculo con interrogación identifica los releases aún sin opiniones. General alinea su encabezado a la izquierda y conserva la nota destacada.'},{type:'fix',title:'Pistas y artistas bien identificados',description:'Contrastamos los tracklists publicados y corregimos nombres provisionales y conteos. La actualización conserva los IDs vinculados a las calificaciones y evita mezclar Deluxe con la edición estándar. Los créditos de colaboraciones se separan por comas sin dividir nombres de grupos conocidos.'},{type:'improvement',title:'Un repositorio con el nombre del club',description:'El repositorio oficial pasa a llamarse eugenio-turcott/musiclub. Las tarjetas de propuestas del Pool retiran A la cola, que permanece disponible en el resto del catálogo.'}]},
  {version:'V.9.43.1',title:'Una emoción más visible',date:'2026-10-28',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'El ánimo comunitario gana presencia junto a la calificación.',changes:[{type:'improvement',title:'Caritas y texto más grandes',description:'La carita del ánimo crece hasta 104 px en escritorio y mantiene al menos 76 px en móvil. El nombre de la emoción también aumenta de tamaño; los ánimos mixtos conservan una distribución adaptable.'}]},
  {version:'V.9.43.0',title:'Más claro, más del club',date:'2026-10-28',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Pools pasados con tarjeta propia, un radar automático y el ánimo del release junto a su nota.',changes:[{type:'improvement',title:'Explorar de un vistazo',description:'Los pools cerrados se muestran como tarjetas independientes. El radar avanza con barras de tiempo, sin flechas ni botón de pausa, y los íconos de las acciones del catálogo son más compactos.'},{type:'feature',title:'La emoción de una escucha',description:'La ficha muestra el ánimo más compartido por las reseñas y reconoce los empates como ánimo mixto. Intrigado / Reflexivo tiene una carita propia. El Top Score Comunitario exige un álbum y al menos dos reseñas.'},{type:'improvement',title:'Una navegación compartida',description:'Los géneros colocan su vinilo a la izquierda y comparten el encabezado con Sobre Musiclub, Contacto y Guías, que renuevan su presentación. Redes simplifica su portada, amplía el logo e incluye el repositorio público y ambos enlaces legales. El selector de idiomas del footer conserva un solo globo.'}]},
  {version:'V.9.42.0',title:'El Pool también tiene memoria',date:'2026-10-28',sha:'',associatedShas:[],tag:'Pool',tagColor:'from-purple-500 to-pink-500',authorName:'Eugenio Turcott',summary:'Explora los Pools anteriores, abre tu sala con menos descargas y encuentra etiquetas mejor alineadas.',changes:[{type:'feature',title:'Pools anteriores',description:'Las salas muestran los Pools pasados como cerrados, con sus propuestas y discos elegidos disponibles para explorar. Los borradores futuros quedan fuera del historial.'},{type:'improvement',title:'Menos espera al entrar',description:'Cada Pool carga solo sus releases y reseñas. Se elimina la descarga inicial del catálogo completo y la consulta duplicada de temporadas; la Máquina Musical y el formulario de reseña se descargan al abrirlos.'},{type:'fix',title:'Íconos y texto centrados',description:'Las etiquetas compartidas centran verticalmente el texto con sus íconos, incluidos los estilos visuales de las portadas.'}]},
  {version:'V.9.41.0',title:'Cada ícono en su lugar',date:'2026-10-28',sha:'',associatedShas:[],tag:'Interfaz',tagColor:'from-pink-500 to-cyan-400',authorName:'Eugenio Turcott',summary:'Tamaños consistentes, colores que acompañan a cada superficie y una portada que presenta las salas públicas y privadas.',changes:[{type:'fix',title:'Íconos del mismo tamaño',description:'Ver release y A la cola usan la misma medida. Los bloques de funciones comparten tamaño y toman el acento de su propio fondo.'},{type:'improvement',title:'Contraste y respuesta',description:'Los íconos de los botones acompañan el color legible del texto. Todos los controles cuentan con respuesta al pasar el cursor y al enfocarlos con el teclado.'},{type:'improvement',title:'Descubrir y escuchar juntos',description:'El selector rápido utiliza tres flechas circulares. La portada presenta pools públicos y privados, sin fijar una temporada ni mostrar un estado de propuestas desactualizado.'}]},
  {version:'V.9.40.0',title:'Musiclub recupera el color',date:'2026-10-28',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-500 to-cyan-400',authorName:'Eugenio Turcott',summary:'Íconos con color, dibujos distintos para cada función y una cabecera de release más compacta.',changes:[{type:'improvement',title:'Cada función, su identidad',description:'Pool, Gashapon, configuración y administración ya tienen dibujos diferentes. Los íconos usan colores vivos, rellenos y un grosor coherente.'},{type:'improvement',title:'Tu siguiente reseña, más cerca',description:'Canción Top y Pistas comparten una columna en dos filas. A la cola está junto a Reseñar, con el mismo tamaño de letra.'},{type:'fix',title:'Verificaciones del catálogo',description:'Las pruebas de las acciones de las tarjetas buscan ahora en la tarjeta correspondiente, conservando la comprobación del guardado y de su distribución responsiva.'}]},
  {version:'V.9.39.0',title:'Más espacio para cada escucha',date:'2026-10-28',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Las fichas y tarjetas se reorganizan para explorar, reseñar y guardar releases con más claridad.',changes:[{type:'improvement',title:'Calificaciones de un vistazo',description:'Un medidor circular pasa de rojo a verde según la nota. General ocupa una columna propia junto a los seis criterios.'},{type:'feature',title:'Los sonidos del release',description:'Explora los vinilos de sus géneros junto al tracklist, con desplazamiento interno cuando hay varios.'},{type:'improvement',title:'Tarjetas y perfil más claros',description:'Ver release y A la cola comparten espacio. Tus listas están junto a Para Ti en el perfil y salen del menú de usuario.'},{type:'improvement',title:'Una interfaz con íconos',description:'Íconos vectoriales de grosor uniforme sustituyen los emojis de navegación, formularios y controles. Las reacciones a reseñas conservan sus emojis.'}]},
  {version:'V.9.38.0',title:'Tus próximas escuchas, a tu manera',date:'2026-10-27',sha:'',associatedShas:[],tag:'Descubrimiento',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Guarda releases para después y decide cuáles pueden volver a aparecer en tu Gashapon.',changes:[{type:'feature',title:'Escuchar más tarde',description:'Las fichas incluyen un botón con reloj para guardar o quitar releases. Encuentra tu lista privada en el perfil; se conserva al cambiar de dispositivo.'},{type:'feature',title:'Descartes del Gashapon',description:'Descarta un resultado para excluirlo de tus sorteos. Su historial permanece disponible para reactivarlo cuando quieras, sin afectar al resto del club ni a tu lista de próximas escuchas.'},{type:'improvement',title:'Escucha desde el resultado',description:'El resultado del Gashapon incluye Spotify, Apple Music, YouTube Music y Deezer. Se usan los enlaces disponibles del release y búsquedas por artista y título cuando no hay un enlace directo.'}]},
  {version:'V.9.37.0',title:'Musiclub se mueve más ligero',date:'2026-10-26',sha:'',associatedShas:[],tag:'Rendimiento',tagColor:'from-cyan-500 to-purple-500',authorName:'Eugenio Turcott',summary:'El catálogo carga tarjetas ligeras y cada sección aparece sin esperar a las demás.',changes:[{type:'improvement',title:'Catálogo más ligero',description:'Las listas de canciones y los detalles completos se reservan para la ficha del disco. Los filtros siguen funcionando sobre todo el catálogo.'},{type:'improvement',title:'Navegación preparada al acercarte',description:'Los enlaces se preparan al pasar el cursor o enfocarlos con el teclado, respetando el ahorro de datos.'},{type:'improvement',title:'Animaciones e imágenes eficientes',description:'Los movimientos se pausan fuera de pantalla, las portadas se adaptan a su tamaño y los iconos conservan su diseño con menos trabajo para el navegador.'}]},
  {version:'V.9.36.0',title:'Cada escucha, a su tiempo',date:'2026-10-26',sha:'',associatedShas:[],tag:'Pools y reseñas',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Los ganadores esperan la apertura manual de reseñas y pueden tener una fecha de escucha compartida.',changes:[{type:'fix',title:'Reseñas con apertura manual',description:'Elegir un ganador ya no abre sus reseñas automáticamente. Quien administra el Pool decide cuándo habilitarlas.'},{type:'feature',title:'Fecha y confirmación de reseña',description:'Programa una fecha para el ganador. Si perteneces a un Pool que sigue activo o aún no abre reseñas, verás un aviso antes de reseñar por tu cuenta.'},{type:'improvement',title:'Salas más claras',description:'El directorio muestra el título del Pool y su disco elegido. La cabecera identifica al dueño del Pool.'}]},
  {version:'V.9.35.0',title:'Cada sala. Su propio Pool.',date:'2026-10-26',sha:'',associatedShas:[],tag:'Salas de escucha',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Musiclub reúne las escuchas en salas públicas y privadas, cada una con su propio Pool.',changes:[{type:'feature',title:'Salas públicas y privadas',description:'Descubre una sala pública o crea una privada para tu grupo. Las privadas requieren invitación y solo sus integrantes pueden ver sus propuestas.'},{type:'feature',title:'Un Pool por sala',description:'Cada sala tiene sus propias propuestas, temporadas, disco elegido e historial. Abrir, cerrar o cambiar el Pool de una sala no modifica los de las demás.'},{type:'improvement',title:'Tu historial permanece',description:'La sala pública original conserva las propuestas y el historial que ya tenía Musiclub.'},{type:'improvement',title:'Invitaciones bajo tu control',description:'Quien administra una sala puede crear o revocar invitaciones. Las reseñas del catálogo siguen siendo públicas y se distingue de la privacidad de la sala.'}]},
  {version:'V.9.34.0',title:'Ayuda clara, documentación actual y acceso coherente',date:'2026-10-23',sha:'',associatedShas:[],tag:'Calidad',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Revisamos la navegación y los controles del sitio, actualizamos la documentación y damos una función clara a cada página de ayuda.',changes:[{type:'fix',title:'La sesión debe seguir vigente',description:'Un perfil guardado en el navegador deja de mostrarse como autenticado cuando no existe una sesión válida.'},{type:'improvement',title:'Ayuda sin repetir contenidos',description:'La FAQ resuelve dudas prácticas del Pool y la cuenta; las guías reúnen la metodología y los consejos de escucha. Sobre Musiclub se centra en el proyecto y las fuentes, y el footer distingue cada recurso.'},{type:'improvement',title:'Acceso con nuestra identidad',description:'La ventana de inicio de sesión muestra la nota musical de Musiclub en lugar del emoji genérico.'},{type:'improvement',title:'README y revisión del proyecto',description:'Documentamos la arquitectura Next.js, instalación, variables, pruebas, migraciones y límites reales de la revisión. Las guías incorporan acceso a la navegación del footer.'}]},
  {version:'V.9.33.0',title:'Una cápsula por persona, con edición propia',date:'2026-10-23',sha:'',associatedShas:[],tag:'Pool Musical',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'El Pool usa los nombres actuales del perfil y permite cambiar tu propuesta sin ocupar otro lugar.',changes:[{type:'feature',title:'Edita tu cápsula',description:'Cambia el release o la nota mientras siga en espera y las propuestas estén abiertas, incluso con cupo completo. Conserva su lugar y las reseñas existentes.'},{type:'fix',title:'Una propuesta por temporada',description:'La base de datos impide nuevas cápsulas repetidas de la misma persona. El historial anterior se conserva.'},{type:'fix',title:'Tu nombre del club',description:'Las propuestas muestran el nombre y avatar actuales del perfil, igual que las reseñas.'},{type:'improvement',title:'Una cabecera más equilibrada',description:'La imagen del Pool acompaña las cifras y el vinilo tiene el mismo espacio hacia arriba y hacia la derecha. La composición se adapta a móviles.'}]},
  {version:'V.9.32.0',title:'Personas distintas, nombres oficiales y cápsulas corregidas',date:'2026-10-22',sha:'',associatedShas:[],tag:'Correcciones',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'El inicio reúne las últimas reseñas de tres personas diferentes y los artistas conservan su nombre oficial.',changes:[{type:'fix',title:'Las últimas voces del club',description:'Se elige la reseña más reciente de cada persona y se muestran hasta tres autores distintos, desde la carga inicial.'},{type:'fix',title:'Nombres como aparecen oficialmente',description:'El nombre del artista se obtiene de sus créditos oficiales y se corrigen las copias anteriores guardadas desde la URL.'},{type:'fix',title:'Depósito de cápsulas',description:'El estado del Pool se guarda en su entrada, sin intentar escribir una columna inexistente en álbumes. Los géneros se buscan automáticamente en otra fuente antes de pedir ayuda al miembro.'},{type:'improvement',title:'Comprobaciones de búsqueda precisas',description:'La prueba distingue la búsqueda del catálogo de las consultas de tendencias y verifica ambos comportamientos.'}]},
  {version:'V.9.31.1',title:'Reseñas recientes y edición de temporadas',date:'2026-10-22',sha:'',associatedShas:[],tag:'Reseñas',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'La Voz de la Comunidad muestra las tres reseñas más recientes en el mismo orden que el feed público.',changes:[{type:'fix',title:'Orden por fecha de publicación',description:'El inicio deja de priorizar comentarios largos o autores diferentes. Muestra las últimas tres publicaciones desde la carga inicial, incluso si son breves o de la misma persona.'},{type:'fix',title:'Editar el nombre de una temporada',description:'La fecha de fin opcional vacía se guarda correctamente. Cambiar un emoji o el nombre deja de provocar un error de fecha.'}]},
  {version:'V.9.31.0',title:'Tus nuevos diseños en el radar',date:'2026-10-22',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Los tres banners de Canva estrenan un carrusel que se adapta a cada pantalla.',changes:[{type:'improvement',title:'Un radar más visual',description:'Nuevos diseños de Tinashe, Slayyyter y LION BABE, sin los encabezados anteriores. Flechas, indicadores y deslizamiento táctil para explorar cada release.'},{type:'improvement',title:'Movimiento a tu ritmo',description:'Cambio automático al mirar el carrusel, pausa al interactuar y respeto a la preferencia de reducir movimiento. Las imágenes se muestran completas en móvil y escritorio.'}]},
  {version:'V.9.30.0',title:'Nuevos descubrimientos en el radar',date:'2026-10-21',sha:'',associatedShas:[],tag:'Descubrir',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Las selecciones de los administradores estrenan espacio y el catálogo busca en Spotify cuando no hay coincidencias dentro del club.',changes:[{type:'feature',title:'En el radar de Musiclub',description:'Tres banners originales presentan Tendencia del Mes, Próximo Estreno y Release Underground, con el logo del club y fotografías de los artistas diferentes a las portadas.'},{type:'improvement',title:'Spotify amplía tu búsqueda',description:'Cuando no hay coincidencias internas, el catálogo muestra resultados de Spotify con su origen visible y sin calificaciones del club. Puedes abrir su ficha en Musiclub al iniciar sesión.'},{type:'improvement',title:'Filtros más despejados',description:'Retiramos el acceso a Pool Musical de la barra de filtros del catálogo.'}]},
  {version:'V.9.29.1',title:'El disco gira, su identidad permanece',date:'2026-10-21',sha:'',associatedShas:[],tag:'Géneros',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'El centro del vinilo queda fijo, el giro continúa al soltarlo y el visor permite ajustar su velocidad.',changes:[{type:'fix',title:'Centro fijo y giro continuo',description:'Solo gira el disco exterior. Al terminar de manipularlo, retoma el giro automático sin pulsar ningún botón.'},{type:'improvement',title:'Controles más discretos',description:'Sustituimos los controles de zoom por velocidad, retiramos la pausa y el giro con flechas. El acceso al visor deja de mostrar una etiqueta junto al vinilo; el acercamiento sigue disponible con rueda o pellizco.'}]},
  {version:'V.9.29.0',title:'Los vinilos de cada género cobran vida',date:'2026-10-21',sha:'',associatedShas:[],tag:'Géneros',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Toca el vinilo de un género para explorarlo en grande, girarlo y acercarte a sus detalles.',changes:[{type:'feature',title:'Un visor para jugar con el disco',description:'Gira el vinilo con el mouse o el dedo y suéltalo con inercia. Usa el zoom, la rueda o un pellizco para acercarte; también puedes activar o pausar el giro automático.'},{type:'improvement',title:'Cómodo en móvil y con teclado',description:'El visor se adapta a pantallas pequeñas, permite girar con las flechas y devuelve el foco al cerrar. Respeta la preferencia de movimiento reducido.'}]},
  {version:'V.9.28.0',title:'Una composición diferente para cada género',date:'2026-10-21',sha:'',associatedShas:[],tag:'Géneros',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Las 2,220 identidades combinan figuras y detalles exclusivos, sin depender del color o del borde para distinguirse.',changes:[{type:'fix',title:'Variaciones sin combinaciones repetidas',description:'Comprobamos todas las composiciones y sus imágenes en blanco y negro a 32 y 64 píxeles. El borde decorativo es el mismo en todos los géneros.'},{type:'improvement',title:'Control estable de géneros nuevos',description:'El mantenimiento conserva las asignaciones existentes y reserva una combinación disponible para cada nueva entrada antes de publicarla.'}]},
  {version:'V.9.27.1',title:'Figuras más cercanas a cada estilo',date:'2026-10-21',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Afinamos las asociaciones de varios estilos para evitar instrumentos demasiado generales.',changes:[{type:'fix',title:'Más precisión y control',description:'Bhangra incorpora un dhol; Afroswing se vincula visualmente con hip-hop. Las excepciones de cada género quedan en un registro común y se actualizan también en los correos.'}]},
  {version:'V.9.27.0',title:'Una figura para cada sonido',date:'2026-10-21',sha:'',associatedShas:[],tag:'Diseño',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Rediseñamos las figuras de los géneros con un trazo uniforme y una biblioteca común de instrumentos y objetos.',changes:[{type:'improvement',title:'Una biblioteca coherente',description:'169 figuras comparten grosor, proporciones y terminaciones. Los 2,220 géneros del registro tienen una asignación visual.'},{type:'improvement',title:'Variantes reconocibles',description:'Los subgéneros conservan su figura principal y añaden detalles relacionados: lunas, relojes de arena, partituras y otros elementos.'},{type:'fix',title:'Consistencia en todo el club',description:'Los centros se actualizan en catálogo, Gashapon, Pool y correos, conservando los colores y la animación de los vinilos.'}]},
  {version:'V.9.26.0',title:'Las voces del club al frente',date:'2026-10-21',sha:'',associatedShas:[],tag:'Comunidad',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Destacamos las reseñas originales y añadimos información del proyecto, contacto y privacidad publicitaria.',changes:[{type:'fix',title:'La recomendación de la hora centrada',description:'En móvil y tablet, la portada, el título, el artista y las acciones se alinean al centro.'},{type:'improvement',title:'Opiniones propias más visibles',description:'Las reseñas escritas de los miembros tienen más presencia en el inicio. Las fichas pendientes siguen en el catálogo, pero esperan a recibir aportaciones antes de ofrecerse a los buscadores.'},{type:'improvement',title:'Transparencia y contacto',description:'Publicamos Sobre Musiclub, el contacto de soporte y la información de privacidad. Retiramos el enlace para apoyar haciendo clic en publicidad; la verificación de AdSense usa metadatos y ads.txt, sin cargar anuncios en todas las pantallas.'}]} ,
  {version:'V.9.25.0',title:'Descubre los discos de tu Pool',date:'2026-10-21',sha:'',associatedShas:[],tag:'Pool',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'El vinilo de la cabecera se ve más claro y los enlaces del Pool abren el Gashapon con sus propios releases.',changes:[{type:'improvement',title:'Un vinilo con más presencia',description:'Aumentamos su visibilidad conservando la lectura del título y las reglas.'},{type:'improvement',title:'Gashapon de la temporada',description:'Los enlaces del Pool incluyen solo sus propuestas activas, disco elegido e historial. Los filtros de género y formato respetan esa selección, con una opción para volver al catálogo completo.'}]} ,
  {version:'V.9.24.1',title:'Cada detalle en su lugar dentro del Pool',date:'2026-10-20',sha:'',associatedShas:[],tag:'Pool',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'En escritorio, la imagen o GIF ocupa la esquina inferior derecha y las estadísticas se agrupan a la izquierda.',changes:[{type:'improvement',title:'Vinilo despejado y cifras juntas',description:'La imagen deja libre el vinilo superior y acompaña la franja inferior. Los tres indicadores quedan próximos entre sí; el móvil conserva su distribución compacta.'}]} ,
  {version:'V.9.24.0',title:'Un Pool con identidad y espacio para la música',date:'2026-10-20',sha:'',associatedShas:[],tag:'Pool',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Una sola cabecera para el nombre y las reglas, imágenes pequeñas y controles que se adaptan al móvil.',changes:[{type:'improvement',title:'Sin repetir el nombre',description:'El nombre aparece una sola vez en la cabecera. La temporada, el estado y las cifras acompañan sin repetir el título ni la fecha.'},{type:'improvement',title:'Personalización más clara',description:'La imagen o GIF se muestra completa como un detalle pequeño, con tres tamaños y opción de quitarla. El vinilo queda como acento de fondo y la vista previa comparte el diseño real.'}]} ,
  {version:'V.9.23.2',title:'Enlaces anteriores hacia la ficha unificada',date:'2026-10-20',sha:'',associatedShas:[],tag:'Catálogo',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Los enlaces antiguos por título e ID reconocen las variantes agrupadas sin confundir artistas diferentes.',changes:[{type:'fix',title:'Compatibilidad con las direcciones anteriores',description:'La búsqueda de fichas reconoce los IDs originales y evita tratar las variantes de una misma obra como títulos ambiguos. Se conserva la desambiguación entre artistas distintos.'}]},
  {version:'V.9.23.1',title:'Tu reseña en la ficha unificada',date:'2026-10-20',sha:'',associatedShas:[],tag:'Catálogo',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Las fichas unificadas reconocen tus reseñas guardadas en cualquiera de sus variantes anteriores.',changes:[{type:'fix',title:'Reseñas anteriores reconocidas',description:'Al abrir la ficha se recuperan tus reseñas de las variantes agrupadas, conservando los permisos y el registro original al editarlas. Verificamos el conteo conjunto y la redirección de enlaces antiguos.'}]},
  {version:'V.9.23.0',title:'Un lanzamiento, una ficha; deluxe por separado',date:'2026-10-20',sha:'',associatedShas:[],tag:'Catálogo',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Las variantes limpias, explícitas y regionales se agrupan bajo el lanzamiento; las deluxe conservan su entrada propia.',changes:[{type:'improvement',title:'La misma regla en todo Musiclub',description:'Artistas, catálogo, recomendaciones, géneros, búsqueda, portadas y Gashapon comparten la agrupación. Se conservan las fuentes originales y las variantes como metadatos, sin multiplicar las tarjetas.'},{type:'fix',title:'Reseñas y enlaces anteriores conservados',description:'Las fichas del club reúnen las reseñas de sus variantes, mantienen los registros originales y permiten abrir los enlaces anteriores desde la ficha unificada. Las ediciones deluxe permanecen separadas.'}]},
  {version:'V.9.22.1',title:'Reparación de metadatos con reintentos',date:'2026-10-20',sha:'',associatedShas:[],tag:'Artistas',tagColor:'from-cyan-400 to-purple-500',authorName:'Eugenio Turcott',summary:'La reparación espacia las consultas y reintenta cuando la fuente oficial aplica su límite de solicitudes.',changes:[{type:'fix',title:'Recuperar los datos pendientes',description:'Controlamos el ritmo de consultas a Deezer y esperamos antes de reintentar una respuesta por cuota, conservando los metadatos ya verificados.'}]},
  {version:'V.9.22.0',title:'Discografías más completas y consistentes',date:'2026-10-20',sha:'',associatedShas:[],tag:'Artistas',tagColor:'from-cyan-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Reparamos metadatos incompletos y mejoramos la unión entre plataformas sin perder ediciones ni datos válidos.',changes:[{type:'fix',title:'Datos que se conservan',description:'Una respuesta incompleta ya no borra conteos de pistas, fechas o portadas. El mantenimiento recupera datos mediante los IDs oficiales guardados y registra lo que no puede verificar.'},{type:'improvement',title:'Ediciones y fuentes oficiales',description:'La unión reconoce coincidencias inequívocas entre plataformas, conserva variantes limpias, explícitas, deluxe y barcodes distintos, y guarda los géneros que cada proveedor entrega para el release.'},{type:'improvement',title:'Carga desde Musiclub y revisión móvil',description:'Los IDs guardados evitan nuevas búsquedas por nombre. Añadimos comprobaciones de navegación y ancho a 360 píxeles para catálogo, artistas, Gashapon y Pool; el menú anuncia correctamente cuándo se puede cerrar.'}]},
  {version:'V.9.21.6',title:'Géneros arriba en En Rotación & Tendencias',date:'2026-10-20',sha:'',associatedShas:[],tag:'Catálogo',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Las tarjetas de la página principal colocan los géneros en la esquina superior de la portada.',changes:[{type:'improvement',title:'Una portada más despejada',description:'Retiramos la etiqueta de tipo de release en En Rotación & Tendencias y subimos los vinilos de género a esa posición, conservando las calificaciones y las reseñas.'}]},
  {version:'V.9.21.5',title:'Géneros en la parte superior de las portadas',date:'2026-10-20',sha:'',associatedShas:[],tag:'Catálogo',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'Los géneros suben a la esquina superior en las recomendaciones y el explorador del catálogo.',changes:[{type:'improvement',title:'Portadas más limpias',description:'Quitamos la etiqueta de formato del explorador para dejar espacio a los géneros. El botón indica si vas a abrir un álbum, EP, sencillo u otro tipo de release.'}]},
  {version:'V.9.21.4',title:'BIBI y las identidades de artistas',date:'2026-10-20',sha:'',associatedShas:[],tag:'Artistas',tagColor:'from-cyan-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Los enlaces oficiales de los releases conocidos permiten reconocer al artista correcto aunque existan muchos homónimos.',changes:[{type:'fix',title:'Identificación desde el release oficial',description:'Verificamos título y créditos del release antes de usar su ID de artista. La comprobación ya no descarta nombres con más de seis coincidencias; revisa sus catálogos con consultas controladas y guarda los identificadores verificados.'}]},
  {version:'V.9.21.3',title:'Discografías de artistas con el mismo nombre',date:'2026-10-20',sha:'',associatedShas:[],tag:'Artistas',tagColor:'from-cyan-400 to-purple-500',authorName:'Eugenio Turcott',summary:'La coincidencia con releases conocidos permite identificar al artista correcto entre homónimos y guardar su discografía oficial.',changes:[{type:'fix',title:'Tinashe y otros nombres compartidos',description:'Comparamos los catálogos oficiales con los releases del club antes de elegir un artista. Guardamos sus identificadores para las siguientes actualizaciones, sin elegir por popularidad ni mezclar discografías.'}]},
  {version:'V.9.21.2',title:'Artistas nuevos guardados al descubrirlos',date:'2026-10-20',sha:'',associatedShas:[],tag:'Artistas',tagColor:'from-cyan-400 to-purple-500',authorName:'Eugenio Turcott',summary:'La primera visita a un artista nuevo consulta las fuentes oficiales, guarda la discografía y la lee desde Musiclub.',changes:[{type:'fix',title:'Primero nuestra base de datos',description:'Los artistas existentes se leen directamente de Musiclub. Los nuevos se verifican, guardan y vuelven a consultar desde la base de datos; los releases locales permanecen disponibles durante las actualizaciones en segundo plano.'}]},
  {version:'V.9.21.1',title:'Artistas de próximos estrenos',date:'2026-10-20',sha:'',associatedShas:[],tag:'Artistas',tagColor:'from-cyan-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Los artistas que todavía solo tienen un próximo estreno también abren desde los datos locales del club.',changes:[{type:'fix',title:'Próximos estrenos incluidos en la discografía',description:'El mantenimiento reconoce los artistas de estrenos anticipados y conserva su ficha mientras prepara los catálogos oficiales. Las direcciones de artistas desconocidos no generan actualizaciones externas.'}]},
  {version:'V.9.21.0',title:'Discografías oficiales guardadas en Musiclub',date:'2026-10-20',sha:'',associatedShas:[],tag:'Artistas',tagColor:'from-cyan-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Las páginas de artista leen una discografía persistente y comparan las fuentes oficiales sin hacerte esperar al abrir.',changes:[{type:'improvement',title:'Spotify, Deezer y Apple Music',description:'Comparamos catálogos oficiales, conservamos la procedencia de cada release y recorremos las páginas disponibles. Ediciones Deluxe, directos, remixes y otras versiones mantienen su identidad.'},{type:'fix',title:'La página abre desde Musiclub',description:'La discografía se guarda en la base de datos y se actualiza en segundo plano. Los releases del club y sus reseñas permanecen visibles aunque una fuente externa falle.'},{type:'improvement',title:'Actualizaciones protegidas',description:'El mantenimiento conserva los releases verificados anteriormente, evita actualizaciones simultáneas y distingue la cobertura parcial de una discografía vacía.'}]},
  {version:'V.9.20.3',title:'Releases nuevos disponibles al instante',date:'2026-10-20',sha:'',associatedShas:[],tag:'Catálogo',tagColor:'from-cyan-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Las fichas verifican los releases nuevos antes de mostrar una página no encontrada.',changes:[{type:'fix',title:'Sin espera por la copia del catálogo',description:'Cuando una edición todavía no aparece en la copia temporal del catálogo, consultamos sus datos públicos actuales. Los releases recién registrados abren su ficha de inmediato, manteniendo la distinción entre ediciones y artistas.'}]},
  {version:'V.9.20.2',title:'Sesión antes de registrar un release',date:'2026-10-20',sha:'',associatedShas:[],tag:'Buscador',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'El buscador solicita iniciar sesión antes de agregar un release nuevo, conservando la consulta pública de los existentes.',changes:[{type:'fix',title:'Sin errores de permisos al buscar sin sesión',description:'Abrir un resultado remoto sin sesión muestra el acceso al club antes de intentar registrarlo. La edición Deluxe conserva la consulta de géneros de respaldo.'}]},
  {version:'V.9.20.1',title:'Ediciones Deluxe desde el buscador',date:'2026-10-20',sha:'',associatedShas:[],tag:'Catálogo',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'El buscador completa los géneros con una fuente de respaldo que coincide con la edición seleccionada.',changes:[{type:'fix',title:'Abrir releases sin géneros en Spotify',description:'Si la fuente omite los géneros, buscamos la misma edición y artista en Deezer antes de registrar el release. Conservamos las pistas y la identidad del lanzamiento seleccionado.'},{type:'fix',title:'Enlaces completos y errores claros',description:'El buscador incluye al artista en la dirección de la ficha. Si las fuentes no permiten verificar un género, explica el problema sin registrar un release sin clasificar.'}]},
  {version:'V.9.20.0',title:'Tus calificaciones, ligadas a tu cuenta',date:'2026-10-20',sha:'',associatedShas:[],tag:'Calidad',tagColor:'from-pink-500 to-cyan-400',authorName:'Eugenio Turcott',summary:'Portadas reconoce las calificaciones por la cuenta autenticada y confirma los cambios con la base de datos.',changes:[{type:'fix',title:'Calificaciones propias sin confusiones de nombres',description:'Dos miembros con el mismo nombre conservan sus propias calificaciones. Los votos antiguos se reconocen mediante la lectura privada de la cuenta, y cambiar de sesión descarta respuestas anteriores.'},{type:'fix',title:'Guardados y eliminaciones confirmados',description:'La página informa si no pudo guardar o eliminar una nota; ya no presenta una copia exclusiva del navegador como una publicación en la comunidad.'},{type:'improvement',title:'Más comprobaciones antes de publicar',description:'Agregamos pruebas de identidad, fallos de conexión y navegación de Portadas y el catálogo en escritorio y móvil, con datos de prueba separados del club.'},{type:'fix',title:'Fuentes de géneros del release correcto',description:'El enriquecimiento exige coincidencia del título y el artista en MusicBrainz antes de incorporar metadatos. Una coincidencia parcial no sustituye otro disco ni otra edición.'}]},
  {version:'V.9.19.1',title:'Portadas sin cambios inesperados',date:'2026-10-20',sha:'',associatedShas:[],tag:'Portadas',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'La galería conserva la portada seleccionada mientras calificas y navegas.',changes:[{type:'fix',title:'Selección estable al calificar portadas',description:'Corregimos el rebarajado continuo que cambiaba el release y reiniciaba la imagen y el formulario. El orden cambia al entrar o al pulsar Rebarajar. El enlace a la ficha incluye al artista para abrir el release correcto.'}]},
  {version:'V.9.19.0',title:'Los géneros acompañan cada descubrimiento',date:'2026-10-20',sha:'',associatedShas:[],tag:'Catálogo',tagColor:'from-cyan-400 to-purple-500',authorName:'Eugenio Turcott',summary:'Los vinilos de género aparecen sobre las portadas del catálogo y la página principal, con los géneros reales de cada release.',changes:[{type:'improvement',title:'Íconos de género en las portadas',description:'Una fila compacta reúne los géneros en Más Recomendados por la Comunidad, el Explorador de Catálogo y Colección, el recomendado de la hora y En Rotación & Tendencias. Conserva las calificaciones y las etiquetas de formato; si hay más de tres géneros, un contador permite mantener la portada despejada.'}]},
  {version:'V.9.18.1',title:'Vista previa de cápsulas con el release del catálogo',date:'2026-10-19',sha:'',associatedShas:[],tag:'Pool Musical',tagColor:'from-pink-500 to-purple-500',authorName:'Eugenio Turcott',summary:'La demostración del depósito usa la portada y el nombre del release del catálogo, junto con el avatar del miembro.',changes:[{type:'fix',title:'Portada real en la demostración',description:'La vista previa del administrador reconoce los nombres e imágenes del catálogo cargado y conserva el género principal del release.'}]},
  {
    version: 'V.9.18.0', title: 'Deposita tu cápsula en el Pool', date: '2026-10-19', sha: '', associatedShas: [], tag: 'Pool Musical', tagColor: 'from-pink-500 to-purple-500', authorName: 'Eugenio Turcott',
    summary: 'Cápsulas con el género del release y la firma de quien lo propone, cupos opcionales y una identidad visual propia para cada Pool.',
    changes: [
      {type:'improvement',title:'Tu release entra en una cápsula',description:'La portada y tu avatar entran al vinilo, el centro gira en sentido contrario para sellarse y la cápsula se deposita cuando el registro queda confirmado. Si no tienes foto, aparece tu inicial.'},
      {type:'improvement',title:'Los primeros registros ocupan el cupo',description:'Cada Pool puede tener un límite opcional de releases, validado en la base de datos incluso ante envíos simultáneos. Graduar un disco no libera su lugar.'},
      {type:'improvement',title:'Una identidad para cada Pool',description:'Personaliza la cabecera con colores sólidos o degradados, título, presentación, un vinilo Musiclub o de género y una imagen o GIF opcional. Incluye vista previa.'},
      {type:'fix',title:'Navegación sin elementos encimados',description:'El menú compacto se mantiene en tablets y pantallas intermedias; la navegación completa aparece cuando hay espacio suficiente.'}
    ]
  },
  {
    version: 'V.9.17.0', title: 'Pools con dinámica propia y control manual', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Pool Musical',
    tagColor: 'from-pink-500 to-cyan-400', authorName: 'Eugenio Turcott',
    summary: 'Cada Pool conserva sus propuestas y reglas. El administrador decide cuándo abrir las propuestas y cuándo permitir, pausar o cerrar las reseñas.',
    changes: [
      { type: 'improvement', title: 'Diez dinámicas para descubrir música en grupo', description: 'El administrador puede preparar un Pool cerrado con una de las diez ideas creativas o escribir sus propias reglas. La activación y apertura son manuales.' },
      { type: 'fix', title: 'Propuestas asociadas al Pool correcto', description: 'La búsqueda reúne Musiclub, Spotify y MusicBrainz. Las nominaciones se guardan de forma conjunta con el release, evitando duplicados en el mismo Pool y registros incompletos cuando las propuestas están cerradas.' },
      { type: 'fix', title: 'Los cierres se respetan en todo el club', description: 'El estado se guarda en la base de datos. Las fichas, el Gashapon y los formularios respetan la pausa de reseñas, y la base de datos impide guardar o editar una reseña cerrada.' },
      { type: 'fix', title: 'Historial y notas de toda la comunidad', description: 'El Pool muestra los promedios públicos del club y deja de mezclar temporadas o recuperar candidatos ajenos cuando un Pool está vacío.' },
    ],
  },
  {
    version: 'V.9.16.0', title: 'Discografías, estrenos y correos con identidad musical', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Catálogo y correos',
    tagColor: 'from-cyan-400 to-pink-500', authorName: 'Eugenio Turcott',
    summary: 'Tendencias utiliza los géneros del catálogo, las fichas anticipadas muestran las pistas disponibles y las discografías conservan los datos del club.',
    changes: [
      { type: 'fix', title: 'Géneros reales en Tendencias', description: 'Se retiran las categorías fijas y sus etiquetas genéricas. Los filtros e íconos se construyen con los géneros registrados de cada release.' },
      { type: 'fix', title: 'Tracklists antes del estreno', description: 'Las fichas precargadas recuperan las pistas anunciadas desde la fuente del estreno, distinguiendo las posiciones con título pendiente.' },
      { type: 'fix', title: 'Discografías resistentes a fallos de Spotify', description: 'MusicBrainz proporciona los lanzamientos del artista y se cruzan con Musiclub para mostrar su pertenencia al club, notas y reseñas.' },
      { type: 'improvement', title: 'Correos con el vinilo de su género', description: 'Los avisos utilizan el primer género del release, imágenes compatibles con correo, bordes redondeados y logos de plataformas.' },
      { type: 'improvement', title: 'Cabeceras de género más compactas', description: 'Se reduce el espacio vertical conservando el vinilo, la jerarquía visual y la adaptación a móviles.' },
    ],
  },
  {
    version: 'V.9.15.3', title: 'Giro visible del vinilo de Musiclub', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Diseño',
    tagColor: 'from-pink-500 to-purple-500', authorName: 'Eugenio Turcott',
    summary: 'Se corrige el recorte del centro fijo para que no tape el movimiento exterior del disco.',
    changes: [
      { type: 'fix', title: 'El exterior vuelve a verse girar', description: 'La capa fija muestra únicamente el centro con el logo. La parte exterior queda visible y gira de forma independiente en todos los vinilos de Musiclub.' },
    ],
  },
  {
    version: 'V.9.15.2', title: 'El vinilo gira, el logo permanece derecho', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Diseño',
    tagColor: 'from-pink-500 to-purple-500', authorName: 'Eugenio Turcott',
    summary: 'Los discos de Musiclub mantienen su centro fijo y alineado mientras gira la parte exterior.',
    changes: [
      { type: 'fix', title: 'Un movimiento consistente en todo el club', description: 'El inicio, Pool, encabezado, pie y las demás secciones comparten un vinilo con el logo centrado y siempre derecho. Se respeta la preferencia de movimiento reducido.' },
    ],
  },
  {
    version: 'V.9.15.1', title: 'Indicaciones claras en la reseña del club', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Reseñas',
    tagColor: 'from-pink-500 to-purple-500', authorName: 'Eugenio Turcott',
    summary: 'Los botones numéricos de cada canción se presentan como una selección de calificación dentro de la reseña completa.',
    changes: [
      { type: 'fix', title: 'Una indicación sin confusiones', description: 'Se sustituye la etiqueta antigua de calificación rápida por Elige una calificación. Los botones siguen siendo parte del análisis canción por canción del club.' },
    ],
  },
  {
    version: 'V.9.15.0', title: 'La reseña completa del club, sin atajos', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Reseñas e interacción',
    tagColor: 'from-pink-500 to-purple-500', authorName: 'Eugenio Turcott',
    summary: 'Se retira la valoración rápida y queda únicamente el formulario de reseña completa del club. Los controles interactivos comparten el cursor de mano.',
    changes: [
      { type: 'fix', title: 'Un solo formato para participar', description: 'Las fichas, el Gashapon, las recomendaciones y la edición de reseñas utilizan el análisis completo. Se actualizan las guías y los borradores no pueden reactivar el formato retirado.' },
      { type: 'improvement', title: 'Controles que se reconocen al pasar el cursor', description: 'Botones, filtros, pestañas y selectores usan el cursor de mano. Los controles deshabilitados indican que no están disponibles; los campos de texto conservan su cursor de escritura.' },
    ],
  },
  {
    version: 'V.9.14.0', title: 'Familias musicales con figuras propias', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Géneros',
    tagColor: 'from-purple-500 via-pink-500 to-amber-400', authorName: 'Eugenio Turcott',
    summary: 'Cada género tiene un centro de vinilo propio. Los subgéneros conservan la figura de su familia con variaciones y detalles que los distinguen.',
    changes: [
      { type: 'improvement', title: 'Variaciones dentro de cada familia', description: 'Metal y sus subgéneros comparten una figura reconocible, con modificadores como luna, calavera, atmósfera o reloj de arena. Los géneros sin una familia identificada tienen un emblema abstracto individual.' },
      { type: 'improvement', title: 'Identidades que crecen con el registro', description: 'Los géneros reconocidos reciben colores y figura automáticamente al incorporarse al catálogo, incluidos los que aún no tienen lanzamientos.' },
    ],
  },
  {
    version: 'V.9.13.3', title: 'Una combinación de colores para cada género', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Diseño',
    tagColor: 'from-cyan-400 via-purple-500 to-pink-500', authorName: 'Eugenio Turcott',
    summary: 'Los géneros tienen combinaciones de colores propias, sin repetir la misma paleta entre géneros distintos.',
    changes: [
      { type: 'fix', title: 'Identidades de color únicas', description: 'El catálogo, las etiquetas y las páginas individuales comparten los colores de cada género. Se comprueba que los 2220 géneros y categorías tengan combinaciones diferentes; las ediciones aleatorias del Gashapon se mantienen.' },
    ],
  },
  {
    version: 'V.9.13.2', title: 'Discos con más personalidad en cada género', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Diseño',
    tagColor: 'from-amber-400 to-pink-500', authorName: 'Eugenio Turcott',
    summary: 'Las tarjetas de las páginas de género adoptan el estilo de los recomendados del club.',
    changes: [
      { type: 'improvement', title: 'Reseñas y canciones destacadas a la vista', description: 'Las tarjetas con reseñas muestran la calificación, el número de reseñas y la canción destacada cuando existe. Los lanzamientos sin reseñas conservan su portada, año y acceso a la ficha, sin calificaciones ni contadores vacíos.' },
    ],
  },
  {
    version: 'V.9.13.1', title: 'Cada género tiene su propia atmósfera', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Diseño',
    tagColor: 'from-teal-400 via-purple-500 to-pink-500', authorName: 'Eugenio Turcott',
    summary: 'Una nueva cabecera para las páginas de género, con el vinilo como protagonista y luces que acompañan sus colores.',
    changes: [
      { type: 'improvement', title: 'Más carácter, menos espacio vacío', description: 'Título destacado, acceso al Gashapon y vinilo en una composición adaptable a escritorio y móvil. El disco flota suavemente y su exterior gira, con el símbolo fijo y respeto por la preferencia de reducir movimiento.' },
    ],
  },
  {
    version: 'V.9.13.0', title: 'Gashapon Musical: elige tu vinilo', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Gashapon',
    tagColor: 'from-cyan-400 via-purple-500 to-pink-500', authorName: 'Eugenio Turcott',
    summary: 'El Gashapon estrena filtros visuales con vinilos que puedes pulsar para elegir un género.',
    changes: [
      { type: 'improvement', title: 'Géneros para explorar de un vistazo', description: 'Tarjetas con vinilos grandes, búsqueda y una vista ampliable de géneros. Cada selección filtra la máquina y conserva el enlace a su página.' },
      { type: 'improvement', title: 'Vinilos protagonistas', description: 'Las páginas de género muestran un vinilo más grande. Su exterior gira suavemente mientras el símbolo permanece fijo; la animación respeta la preferencia de reducir movimiento.' },
    ],
  },
  {
    version: 'V.9.12.2', title: 'La portada muestra categorías con contenido', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Inicio',
    tagColor: 'from-pink-500 to-purple-500', authorName: 'Eugenio Turcott',
    summary: 'Pool Activo se oculta en las tendencias de inicio cuando no tiene lanzamientos.',
    changes: [
      { type: 'fix', title: 'Sin pestañas de Pool vacías', description: 'Si el Pool Activo está vacío, la portada muestra Top Obras Maestras como selección inicial. La pestaña del Pool vuelve a aparecer cuando hay lanzamientos activos.' },
    ],
  },
  {
    version: 'V.9.12.1', title: 'Vinilos y halos bien centrados', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Diseño',
    tagColor: 'from-teal-400 via-purple-500 to-pink-500', authorName: 'Eugenio Turcott',
    summary: 'El disco, su símbolo y el halo comparten el mismo centro durante la apertura del Gashapon.',
    changes: [
      { type: 'fix', title: 'Un solo eje para la apertura', description: 'El vinilo gira sobre su centro real. El halo acompaña su movimiento y queda alineado con el disco y la portada revelada.' },
      { type: 'fix', title: 'Sin círculos duplicados', description: 'Se retira la sombra desplazada del dibujo y el borde exterior de la tarjeta que parecía un segundo disco.' },
    ],
  },
  {
    version: 'V.9.12.0', title: 'Vinilos con ediciones de color', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Diseño',
    tagColor: 'from-teal-400 via-purple-500 to-pink-500', authorName: 'Eugenio Turcott',
    summary: '24 ediciones de vinilos con colores y acabados diferentes, disponibles para cualquier género.',
    changes: [
      { type: 'improvement', title: 'Cada giro tiene su edición', description: 'Degradados, mármol, salpicaduras, bicolores y acabados translúcidos. Incluso al elegir un solo género, las cápsulas conservan colores distintos.' },
      { type: 'improvement', title: 'Brillos que acompañan al vinilo', description: 'La luz y el destello combinan con la edición obtenida. El centro oscuro conserva el símbolo del género y la animación de apertura.' },
      { type: 'improvement', title: 'El mismo disco en cada paso', description: 'La edición se conserva entre la bandeja, la apertura y el historial. Los íconos del resto de Musiclub también estrenan vinilos de colores.' },
    ],
  },
  {
    version: 'V.9.11.0', title: 'El vinilo abre tu próxima escucha', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Gashapon',
    tagColor: 'from-pink-500 via-purple-600 to-indigo-600', authorName: 'Eugenio Turcott',
    summary: 'Una nueva cápsula de vinilo convierte el símbolo de cada género en la apertura de tu siguiente lanzamiento.',
    changes: [
      { type: 'improvement', title: 'Giro, expansión y revelación', description: 'Toca el disco para hacerlo girar. El centro con el símbolo del género se expande y desvanece; un destello suave da paso a la portada del lanzamiento.' },
      { type: 'improvement', title: 'Una escena continua', description: 'El disco permanece mientras aparece la portada. Las cápsulas de la máquina y la bandeja utilizan la misma identidad de vinilos.' },
      { type: 'fix', title: 'Apertura consistente y accesible', description: 'Se evitan aperturas duplicadas y resultados de giros anteriores. La apertura funciona con teclado y respeta la preferencia de reducir movimiento.' },
    ],
  },
  {
    version: 'V.9.10.2', title: 'Una identidad para cada género en todo Musiclub', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Géneros',
    tagColor: 'from-purple-500 via-indigo-600 to-cyan-600', authorName: 'Eugenio Turcott',
    summary: 'Los símbolos de los géneros se comparten entre Para Ti, Gashapon, catálogo, fichas y perfiles. Cada género tiene su propia página con los lanzamientos del club.',
    changes: [
      { type: 'improvement', title: 'Cápsulas con el símbolo de su género', description: 'La cúpula, la cápsula ganada, su apertura y el historial utilizan los mismos vinilos que el resto de Musiclub.' },
      { type: 'improvement', title: 'Íconos coherentes en las etiquetas', description: 'Álbumes, artistas, búsquedas, tendencias, perfiles y preferencias comparten los mismos símbolos y nombres musicales.' },
      { type: 'improvement', title: 'Páginas individuales de géneros', description: 'Explora los lanzamientos reales de cada género y abre el Gashapon con ese filtro. Las páginas con contenido se incluyen en el sitemap; los géneros sin lanzamientos no se indexan.' },
    ],
  },
  {
    version: 'V.9.10.1', title: 'Tus géneros e íconos dentro de Para Ti', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Diseño y géneros',
    tagColor: 'from-purple-500 via-indigo-600 to-cyan-600', authorName: 'Eugenio Turcott',
    summary: 'Los géneros y sus vinilos se integran en la misma vista de recomendaciones, conservando el diseño y las tarjetas originales.',
    changes: [
      { type: 'improvement', title: 'Símbolos por familia musical', description: 'Cada familia tiene un símbolo propio; los subgéneros relacionados pueden compartirlo. Los géneros sin una familia reconocida reciben un sello individual.' },
      { type: 'improvement', title: 'Géneros a la vista', description: 'Seis géneros con sus íconos aparecen sobre las sugerencias. Puedes desplegar el resto, buscar uno y tocarlo para filtrar las tarjetas.' },
      { type: 'fix', title: 'Filtros y pantallas pequeñas', description: 'El género se aplica antes de seleccionar las recomendaciones destacadas. Los contadores reflejan el filtro activo; los paneles se adaptan a pantallas estrechas.' },
    ],
  },
  {
    version: 'V.9.10.0', title: 'Tu diseño de siempre, con géneros musicales', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Para Ti',
    tagColor: 'from-purple-500 via-indigo-600 to-cyan-600', authorName: 'Eugenio Turcott',
    summary: 'Para Ti conserva su diseño original: pestañas, tarjetas compactas y detalles. El análisis por géneros se integra en esos mismos espacios.',
    changes: [
      { type: 'improvement', title: 'ADN musical por géneros', description: 'Desde diez lanzamientos calificados, el resumen y el desglose muestran los géneros que escuchas y cómo los valoras. Seis aparecen inicialmente; puedes desplegar los demás.' },
      { type: 'improvement', title: 'Gráficos con identidad Musiclub', description: 'Vinilos pequeños inspirados en el logotipo y la paleta de Musiclub identifican los géneros dentro de los paneles existentes.' },
      { type: 'fix', title: 'Tarjetas y navegación originales', description: 'Se conservan las portadas laterales, los botones de calificación y detalle, y las pestañas Para Ti, Tu ADN Musical y Nuevos Descubrimientos. La selección comunitaria sigue disponible antes de alcanzar diez calificaciones.' },
    ],
  },
  {
    version: 'V.9.9.0', title: 'Para Ti aprende de tus géneros', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Recomendaciones',
    tagColor: 'from-purple-500 via-indigo-600 to-cyan-600', authorName: 'Eugenio Turcott',
    summary: 'Con diez lanzamientos distintos calificados, tus géneros y valoraciones orientan las recomendaciones. Antes de llegar, descubre las selecciones de la comunidad.',
    changes: [
      { type: 'improvement', title: 'Análisis de tus géneros escuchados', description: 'Se muestran cuántos lanzamientos calificaste de cada género y tu promedio. Se priorizan los géneros que disfrutas con más constancia y se excluyen los discos ya calificados.' },
      { type: 'improvement', title: 'Selecciones del club desde el primer día', description: 'Sin sesión o con menos de diez lanzamientos, hay recomendaciones basadas en las valoraciones y el número de reseñas. Puedes explorar los más reseñados y los de buena crítica.' },
      { type: 'fix', title: 'Búsqueda a la altura del Explorador', description: 'La búsqueda desde el inicio sitúa el encabezado del Explorador arriba para ver años, buscador, filtros y resultados.' },
    ],
  },
  {
    version: 'V.9.8.0', title: 'Descubre lanzamientos por género', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Gashapon y catálogo',
    tagColor: 'from-purple-500 via-indigo-600 to-cyan-600', authorName: 'Eugenio Turcott',
    summary: 'Cada género tiene su cápsula en el Gashapon. Explora géneros y subgéneros musicales vinculados al catálogo del club.',
    changes: [
      { type: 'improvement', title: 'Gashapon por géneros', description: 'Filtra el sorteo por género. Todas las cápsulas muestran el mismo tipo cuando eliges uno. Los géneros sin lanzamientos indican su disponibilidad y no sortean otro género.' },
      { type: 'improvement', title: 'Clasificación musical ampliada', description: 'Registro de 2.215 géneros de MusicBrainz y cinco categorías de proveedores. Los nombres equivalentes se consolidan, se conservan subgéneros específicos y se rechazan códigos y etiquetas ajenos a la música.' },
      { type: 'fix', title: 'Buscar desde la portada', description: 'La búsqueda del inicio desplaza la pantalla al buscador del catálogo. Se sustituyeron las iniciales superpuestas junto al mensaje de la comunidad.' },
    ],
  },
  {
    version: 'V.9.7.5', title: 'Menos carga al entrar y una primera valoración más fácil', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Rendimiento y accesibilidad',
    tagColor: 'from-purple-500 via-indigo-600 to-cyan-600', authorName: 'Eugenio Turcott',
    summary: 'La portada aplaza el formulario y las tarjetas para compartir hasta que los necesitas. Puedes preparar tu valoración del recomendado antes de iniciar sesión.',
    changes: [
      { type: 'improvement', title: 'Código e imágenes ajustados a su uso', description: 'El formulario de portada y el generador de tarjetas se cargan al abrirse. Los avatares de la portada solicitan tamaños acordes a su presentación y se optimizan dos fuentes externas utilizadas por la comunidad.' },
      { type: 'improvement', title: 'Primero prepara tu opinión', description: 'La llamada para calificar el recomendado permite abrir el formulario sin iniciar sesión; el acceso con Google se solicita al publicar.' },
      { type: 'fix', title: 'Inicio de sesión accesible con teclado', description: 'La ventana identifica su título, mantiene el foco dentro, admite Escape y devuelve el foco al control que la abrió.' },
      { type: 'security', title: 'Catálogo sin datos personales de ejemplo', description: 'Se retiró la lista de álbumes de ejemplo que contenía correos incrustados. Si falla la conexión se conserva la última lista real y se informa del error.' },
    ],
  },
  {
    version: 'V.9.7.4', title: 'Título principal del Gashapon', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Accesibilidad',
    tagColor: 'from-purple-500 via-indigo-600 to-cyan-600', authorName: 'Eugenio Turcott',
    summary: 'La cabecera del Gashapon se identifica como el título principal de la página.',
    changes: [{ type: 'fix', title: 'Jerarquía de encabezados', description: 'El título existente utiliza un encabezado principal para facilitar la navegación por encabezados y describir la página desde su HTML inicial.' }],
  },
  {
    version: 'V.9.7.3', title: 'Fichas con nombres en otros alfabetos', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Correcciones',
    tagColor: 'from-purple-500 via-indigo-600 to-cyan-600', authorName: 'Eugenio Turcott',
    summary: 'Las fichas musicales reconocen direcciones codificadas y redirigen de forma compatible con HTTP cuando el artista utiliza otros alfabetos.',
    changes: [{ type: 'fix', title: 'Direcciones Unicode', description: 'Se decodifican los identificadores de las rutas antes de buscar álbumes y artistas, y se codifican los destinos de las redirecciones. Esto evita errores en direcciones antiguas como la del álbum 1190 de Аигел.' }],
  },
  {
    version: 'V.9.7.2', title: 'Comprobación segura del correo', date: '2026-10-19',
    sha: '', associatedShas: [], tag: 'Mantenimiento',
    tagColor: 'from-purple-500 via-indigo-600 to-cyan-600', authorName: 'Eugenio Turcott',
    summary: 'El correo exige una conexión cifrada y dispone de una comprobación manual de autenticación sin enviar mensajes.',
    changes: [{ type: 'security', title: 'Verificación SMTP sin envíos', description: 'La administración puede validar las credenciales de Brevo y comprobar la presencia de la configuración diaria sin mostrar claves ni enviar correos. Esta comprobación no acredita la entrega en los buzones.' }],
  },
  {
    version: 'V.9.7.1', title: 'Comprobación privada de la renovación de claves', date: '2026-10-16',
    sha: '', associatedShas: [], tag: 'Mantenimiento',
    tagColor: 'from-purple-500 via-indigo-600 to-cyan-600', authorName: 'Eugenio Turcott',
    summary: 'Una comprobación manual de solo lectura permite validar las claves nuevas de Supabase y el aislamiento de los datos antes de retirar las credenciales anteriores.',
    changes: [{ type: 'security', title: 'Verificación sin publicar claves ni registros', description: 'El flujo de administración comprueba la lectura pública, el acceso reservado al servidor y el aislamiento de reseñas, perfiles y entregas. No modifica datos ni envía correos. La revocación de claves antiguas sigue siendo un paso separado.' }],
  },
  {
    version: 'V.9.7', title: 'Una primera reseña más fácil y mejor seguimiento del club', date: '2026-10-16',
    sha: '', associatedShas: [], tag: 'Experiencia y mantenimiento',
    tagColor: 'from-pink-500 via-purple-600 to-cyan-600', authorName: 'Eugenio Turcott',
    summary: 'Búsqueda visible, guías para empezar y medición de visitas con controles de privacidad. La opción de valoración breve introducida en esta versión fue retirada en V.9.15.0; el club utiliza la reseña completa.',
    changes: [
      { type: 'feature', title: 'Historial: formato breve retirado', description: 'Esta versión incorporó un formato de nota general y comentario. Fue retirado en V.9.15.0 para mantener únicamente la reseña completa del club.' },
      { type: 'feature', title: 'Busca y aprende cómo participar', description: 'La portada incluye una búsqueda directa y tres guías explican las notas, la primera reseña y el descubrimiento en comunidad.' },
      { type: 'improvement', title: 'Menos descargas al abrir la portada', description: 'La selección inicial se entrega desde el servidor, las portadas principales utilizan imágenes adaptadas y los enlaces evitan precargar fichas completas sin necesidad.' },
      { type: 'feature', title: 'Visitas y participación con privacidad', description: 'Vercel mide visitas y carga sin eventos personalizados de pago. Se excluyen páginas privadas y parámetros; puedes desactivar la medición. El panel de administración resume actividad y personas que vuelven a reseñar.' },
      { type: 'fix', title: 'Avisos protegidos frente a reintentos', description: 'Una reserva persistente evita que clics repetidos o ejecuciones simultáneas envíen el mismo aviso varias veces. Los envíos inciertos quedan para revisión antes de intentar reenviarlos.' },
      { type: 'improvement', title: 'Mantenimiento y dependencias', description: 'Se actualizaron dependencias y se añadieron comprobaciones automáticas para las notas, la privacidad y los envíos. El mantenimiento diario valida su configuración antes de empezar.' },
    ],
  },
  {
    version: 'V.9.6.2',
    title: 'Estadísticas claras en los correos de graduación',
    date: '2026-10-16',
    sha: '', associatedShas: [], tag: 'Correcciones',
    tagColor: 'from-purple-500 via-indigo-600 to-cyan-600', authorName: 'Eugenio Turcott',
    summary: 'Los correos de graduación muestran los seis pilares sobre cinco y los títulos reales de las canciones favoritas, con la misma nota ponderada que la ficha del álbum.',
    changes: [
      { type: 'fix', title: 'Pilares sobre cinco', description: 'Producción, Composición, Letras, Originalidad, Cohesión y Replay Value conservan su escala de 0 a 5. Las notas ausentes se distinguen del cero.' },
      { type: 'fix', title: 'Favoritas con nombres y votos unificados', description: 'Los identificadores de las canciones se convierten a títulos antes de contar votos. Se agrupan las referencias a una misma pista y se omiten identificadores que no pueden resolverse.' },
      { type: 'fix', title: 'La misma nota que en la ficha', description: 'El resumen del correo reutiliza el cálculo ponderado del álbum y enlaza a sus resultados. Si faltan reseñas o hay un error de lectura, no se inventa una calificación.' },
    ],
  },
  {
    version: 'V.9.6.1',
    title: 'Formato estable del catálogo al cargar',
    date: '2026-10-16',
    sha: '', associatedShas: [], tag: 'Estabilidad',
    tagColor: 'from-purple-500 via-indigo-600 to-cyan-600', authorName: 'Eugenio Turcott',
    summary: 'Los contadores y fechas mantienen el mismo formato durante la carga inicial, aunque el navegador y el servidor utilicen configuraciones regionales diferentes.',
    changes: [{ type: 'fix', title: 'Formato regional consistente', description: 'Se utiliza un formato explícito para los contadores del catálogo y las fechas de las fichas, evitando regenerar contenido al iniciar la página.' }],
  },
{
  "version": "V.9.6",
  "title": "Contenido público, navegación canónica y protección de integraciones",
  "date": "2026-10-16",
  "sha": "",
  "associatedShas": [],
  "tag": "Seguridad, SEO y estabilidad",
  "tagColor": "from-purple-500 via-indigo-600 to-cyan-600",
  "authorName": "Eugenio Turcott",
  "summary": "Musiclub entrega contenido musical desde el servidor, unifica las direcciones de sus fichas y actualiza sus sitemaps a partir del catálogo real. Las integraciones privadas se resuelven en el servidor y las operaciones sensibles requieren una sesión válida.",
  "changes": [
    {
      "type": "security",
      "title": "Integraciones y datos públicos protegidos",
      "description": "Las consultas de Spotify utilizan un proxy de servidor; las fichas públicas reciben datos sin correos personales y las notificaciones verifican la identidad y permisos de quien las solicita."
    },
    {
      "type": "improvement",
      "title": "Contenido disponible desde la primera respuesta",
      "description": "Inicio, Catálogo, Reseñas y artistas reciben contenido musical precargado, con enlaces navegables hacia los lanzamientos."
    },
    {
      "type": "fix",
      "title": "Direcciones consistentes y errores reales",
      "description": "Las direcciones anteriores se redirigen a la ficha principal cuando hay una coincidencia inequívoca; las fichas inexistentes devuelven 404. Se conservan los próximos estrenos registrados."
    },
    {
      "type": "improvement",
      "title": "Sitemaps actualizados desde el catálogo real",
      "description": "Los sitemaps consultan registros existentes, excluyen nombres vacíos y duplicados y utilizan fechas reales de contenido."
    },
    {
      "type": "fix",
      "title": "Metadatos y movimiento reducido",
      "description": "Se evita repetir Musiclub en los títulos y duplicar el marcado de las fichas. Las animaciones respetan la preferencia de movimiento reducido."
    }
  ]
},
  {
    "version": "V.9.5",
    "title": "Unificación de IDs de Canciones, Notificaciones de Lanzamientos y Blindaje de Ingesta Streaming",
    "date": "2026-09-25",
    "sha": "950f1a3",
    "associatedShas": [
      "950f1a3"
    ],
    "tag": "Estabilidad, Tracks y Notificaciones 9.5",
    "tagColor": "from-purple-500 via-indigo-600 to-cyan-600",
    "authorName": "Eugenio Turcott",
    "summary": "Una actualización crucial de estabilidad, consistencia de datos y sincronización musical. Se llevó a cabo una auditoría completa en la base de datos para unificar los IDs de canciones entre álbumes y calificaciones comunitarias (reviews), corrigiendo 12 álbumes icónicos sin perder ninguna reseña. Se activó el sistema de notificaciones automáticas (in-app y por correo) para lanzamientos anticipados. Además, se blindó la ingesta de canciones priorizando siempre las versiones oficiales de Spotify/Deezer sobre expansiones de MusicBrainz, y se crearon proxies de servidor para eliminar errores de red y advertencias en el navegador.",
    "changes": [
      {
        "type": "fix",
        "title": "Unificación Total de IDs de Canciones en la Base de Datos",
        "description": "Se detectaron y corrigieron discrepancias históricas de IDs de canciones entre la tabla de 'albums' y las calificaciones de tracks en 'reviews'. Se estandarizaron 12 álbumes con tracks desfasados (incluyendo Dawn FM, 1989, AM, Brat, SOS, Happier Than Ever, Harry's House, emails i can't send, etc.) hacia los IDs canónicos de Spotify, preservando intactas las 228 calificaciones comunitarias existentes."
      },
      {
        "type": "feature",
        "title": "Activación Integral de Notificaciones de Lanzamientos Anticipados",
        "description": "Se perfeccionó el flujo de detección de lanzamientos anticipados: el cron diario ahora identifica con precisión la fecha de estreno del día, disparando las notificaciones en la campana de la plataforma (in-app) y enviando el correo de aviso de estreno con diseño enriquecido para todos los usuarios suscritos en upcoming_notifications."
      },
      {
        "type": "improvement",
        "title": "Prioridad Estricta de Tracklist Streaming (Spotify / Deezer)",
        "description": "Al agregar nuevos lanzamientos a la plataforma, el sistema ahora otorga prioridad absoluta al listado oficial de canciones de Spotify y Deezer (evitando que ediciones extendidas o no oficiales de MusicBrainz inyecten canciones de más, como las 14 canciones oficiales de House of LION BABE en lugar de 20). MusicBrainz se utiliza exclusivamente para códigos de barras, sellos y año de lanzamiento."
      },
      {
        "type": "feature",
        "title": "Scraper de Respaldo Spotify Embed Anti-Cuota (HTTP 429)",
        "description": "Se implementó un mecanismo de respaldo que extrae directamente la información oficial y lista de canciones de Spotify Embed. Si las credenciales de desarrollador de Spotify alcanzan el límite de cuota (HTTP 429), la plataforma sigue obteniendo portadas en máxima resolución e identificadores de canciones sin interrupciones."
      },
      {
        "type": "fix",
        "title": "Rutas Proxy de Servidor para Evitar Bloqueos CORS",
        "description": "Se implementaron las rutas internas /api/spotify/embed y /api/record-club/tracks en el servidor de Next.js. Esto permite que el navegador consulte información y canciones de lanzamientos anticipados y embeds de Spotify de forma fluida, eliminando permanentemente los errores de red 'TypeError: Failed to fetch'."
      },
      {
        "type": "improvement",
        "title": "Blindaje Singleton del Cliente Supabase en Navegador",
        "description": "Se refactorizó la inicialización del cliente de Supabase para utilizar un Singleton global. Esto erradica por completo la advertencia 'Multiple GoTrueClient instances detected' durante la navegación y recarga en caliente de Next.js, garantizando la consistencia del token de sesión."
      }
    ]
  },
  {
    "version": "V.9.4",
    "title": "Sliders Continuos en el Pool y Recomendados, Enriquecimiento de Lanzamientos Anticipados y Navegación Mejorada en Catálogo",
    "date": "2026-09-23",
    "sha": "940a1b2",
    "associatedShas": [
      "940a1b2"
    ],
    "tag": "Sliders, Catálogo y Anticipados 9.4",
    "tagColor": "from-amber-500 via-orange-600 to-rose-700",
    "authorName": "Eugenio Turcott",
    "summary": "Una versión repleta de dinamismo visual y mejoras de navegación. El Historial de Ganadores del Pool y la sección de Más Recomendados por la Comunidad ahora cuentan con un slider infinito continuo cuando superan los 4 lanzamientos, ordenados rigurosamente de mayor a menor calificación. Los Lanzamientos Anticipados ahora incluyen enlace directo a Spotify y un contador inteligente de canciones que consulta Spotify, MusicBrainz y Deezer. Además, la navegación desde los detalles de un disco ahora enfoca directamente el Explorador de Catálogo con scroll suave, y se corrigió la traducción de 'Discografía'.",
    "changes": [
      {
        "type": "feature",
        "title": "Slider Continuo en el Historial de Ganadores del Pool",
        "description": "El Historial de Ganadores del Pool ahora se convierte automáticamente en un slider infinito continuo y fluido cuando hay más de 4 lanzamientos (al estilo de En Rotación & Tendencias de la Landing Page). Los álbumes ganadores están ordenados estrictamente de mayor a menor puntuación y el carrusel se pausa suavemente al pasar el cursor."
      },
      {
        "type": "feature",
        "title": "Slider Continuo y Orden Descendente en Más Recomendados por la Comunidad",
        "description": "La sección de Más Recomendados por la Comunidad en el Catálogo ahora también adopta el diseño de slider continuo al tener más de 4 álbumes recomendados, ordenados de forma descendente por calificación comunitaria verificada."
      },
      {
        "type": "feature",
        "title": "Enlace Directo a Spotify y Conteo Inteligente de Canciones en Lanzamientos Anticipados",
        "description": "Cada tarjeta de lanzamiento anticipado ahora cuenta con acceso directo a Spotify (con búsqueda automática de respaldo). El indicador de canciones muestra la cantidad confirmada de pistas y, si aún no se anuncian, muestra 'Por anunciar' en lugar de '0'. Si ya se encuentran disponibles en Spotify, MusicBrainz o Deezer, se sincronizan y descubren automáticamente."
      },
      {
        "type": "improvement",
        "title": "Navegación Fluida y Enfoque Directo al Explorador de Catálogo",
        "description": "Al hacer clic en un formato o categoría (EPs, Sencillos, Compilaciones, Álbumes, etc.) desde la vista de un release, la página viaja de forma suave directamente hasta el 'Explorador de Catálogo y Colección' con el filtro seleccionado activo."
      },
      {
        "type": "fix",
        "title": "Paginación Inteligente en el Explorador de Catálogo",
        "description": "Se corrigió el desplazamiento al cambiar de página en el catálogo: al hacer clic en otra página (ej. página 2, 3 o siguiente), la vista te sitúa suavemente al inicio del Explorador de Catálogo en lugar de enviarte al tope superior de toda la web."
      },
      {
        "type": "fix",
        "title": "Corrección de Traducción en el Botón de Discografía",
        "description": "Se solucionó el bloqueo en el motor de traducción del navegador que mantenía la palabra 'Discografía' en español al traducir la página de detalle de un release a otros idiomas."
      },
      {
        "type": "feature",
        "title": "Sincronización Diaria Inteligente y Enlace Bidireccional de Tendencias con la Base de Datos",
        "description": "Se perfeccionó el flujo de sincronización diaria entre las tablas record_club_releases, record_club_upcoming y albums. Se resolvió la discrepancia donde álbumes vigentes aparecían catalogados como sencillos de una sola pista a pesar de que el LP completo ya se encontraba disponible en el mercado (como Bass Persuades de MILEY, actualizado a Álbum de 10 canciones). Ahora el sistema re-consulta exactamente cada lanzamiento en múltiples APIs (Spotify, Record Club, MusicBrainz y Deezer), prioriza álbumes completos sobre sencillos y sincroniza de forma bidireccional los metadatos y tracks con la tabla principal de albums."
      },
      {
        "type": "feature",
        "title": "Tracklist Confirmado y Pistas Anunciadas en Releases Anticipados",
        "description": "Los lanzamientos anticipados ahora extraen y exhiben de inmediato su listado de canciones oficial anunciado (por ejemplo, Popstar de Tinashe con sus 5 canciones confirmadas: Too Easy, Melatonin, I’d Rather Be Alone, Crash Out y Pillow Fight, con un total de 14 minutos). Se reemplazó el valor genérico de 0 tracks por el conteo real y se habilitó la visualización completa de canciones y duraciones tanto en el Catálogo como en el Detalle del Álbum."
      },
      {
        "type": "improvement",
        "title": "Navegación Fluida Garantizada Post-Carga de Información",
        "description": "Se perfeccionó el scroll suave hacia el Explorador de Catálogo para que se ejecute una vez que toda la información asíncrona de álbumes, estadísticas y tendencias ha terminado de renderizarse por completo. Esto elimina cualquier salto o desajuste de scroll cuando se viaja desde un formato o link directo (como /catalogo?tipo=EP)."
      },
      {
        "type": "feature",
        "title": "Portadas Clicables en Lanzamientos Anticipados",
        "description": "Ahora hacer clic en la carátula o portada de cualquier lanzamiento anticipado te traslada de inmediato al detalle del release, brindando una experiencia más ágil e interactiva."
      },
      {
        "type": "feature",
        "title": "Diseño Móvil Ultra-Optimizado (Tendencias, Anticipados y Explorador)",
        "description": "En smartphones y pantallas reducidas: Tendencias, Anticipados y el Explorador de Catálogo ahora se despliegan de 1 en 1 hacia abajo con un límite dinámico de 10 lanzamientos por página. Los controles de paginación se reorganizaron con ancho flexible sin desbordes fuera de la pantalla. Además, se integró un botón desplegable de filtros y formato para celular y una barra táctil exclusiva e intuitiva para navegar Años y Décadas sin complicaciones."
      },
      {
        "type": "improvement",
        "title": "Calificaciones del Club y Distintivo NEW Inteligente en Tendencias",
        "description": "En la sección de Tendencias, aquellos lanzamientos que ya cuentan con reseñas comunitarias muestran su calificación dorada en la esquina superior derecha (top-2 right-2). Si el lanzamiento aún no cuenta con reseñas y es un nuevo lanzamiento, se exhibe el distintivo NEW en dicha esquina superior derecha; una vez que reciba reseñas en el club, la calificación toma su lugar de forma prioritaria."
      },
      {
        "type": "improvement",
        "title": "Normalización y Llenado Estricto del 100% de Géneros Musicales en la Base de Datos",
        "description": "Se realizó una auditoría y curación exhaustiva en la tabla de albums: el 100% de los lanzamientos (307/307) cuenta ahora con su lista de géneros musicales completa, precisa y estandarizada a un máximo de 3 géneros canónicos depurados. Se eliminaron etiquetas ruidosas o temporales y se integró un normalizador automático para garantizar la consistencia en todas las sincronizaciones futuras."
      },
      {
        "type": "fix",
        "title": "Depuración de Caché en Releases Anticipados",
        "description": "Se eliminaron definitivamente los 5 lanzamientos fantasma de prueba que persistían en caché (Blossoms, Johnny Marr, Greta Van Fleet, Cordae & Anderson .Paak, Lana Del Rey). La sección ahora se nutre única y exclusivamente de los 50 estrenos confirmados y vigentes de Supabase y Record Club."
      },
      {
        "type": "fix",
        "title": "Saneamiento de Caché en el Explorador de Catálogo y Colección",
        "description": "Se limpiaron los álbumes no indexados o inexistentes que se inyectaban en el catálogo desde feeds externos de tendencias. El Explorador ahora exhibe estrictamente los 307 lanzamientos oficiales que forman parte de la base de datos del club, con conteos exactos y navegación directa a las fichas oficiales."
      }
    ]
  },
  {
    "version": "V.9.3",
    "title": "Perfeccionamiento del Pool Musical, Calificaciones en el Historial y Tendencias Musicales al Día",
    "date": "2026-09-22",
    "sha": "9c3b81a",
    "associatedShas": [
      "9c3b81a"
    ],
    "tag": "Mejoras de Experiencia y Pool 9.3",
    "tagColor": "from-emerald-500 via-teal-600 to-cyan-700",
    "authorName": "Eugenio Turcott",
    "summary": "Una actualización pensada en hacer tu experiencia mucho más clara y placentera. Ahora el Historial de Ganadores del Pool te muestra de un vistazo la calificación final de la comunidad directamente sobre la portada. Además, el ganador de la semana cuenta con botones directos para escucharlo en Spotify, Apple Music, YouTube Music o Deezer. Las Tendencias ahora muestran exactamente la cantidad real de canciones de cada disco y responden al instante al querer reseñarlas.",
    "changes": [
      {
        "type": "feature",
        "title": "Calificación Visible en el Historial de Ganadores del Pool",
        "description": "Ahora, al explorar la lista de álbumes que han triunfado en semanas pasadas, verás una insignia con la calificación final que le otorgó la comunidad en la esquina de cada portada, facilitando descubrir los discos mejor evaluados por el club."
      },
      {
        "type": "feature",
        "title": "Escucha Directa en tu Plataforma Favorita para el Ganador del Pool",
        "description": "El álbum ganador de la semana ahora incluye accesos directos con sus logotipos oficiales a Spotify, Apple Music, YouTube Music y Deezer, para que puedas ponerlo a sonar con un solo clic en la aplicación que prefieras."
      },
      {
        "type": "improvement",
        "title": "Indicador Claro de Nominaciones Cerradas en el Pool",
        "description": "Si la ronda de propuestas de la semana ha concluido, el botón para nominar álbumes se atenúa de forma clara y elegante, evitando confusiones y mostrando con precisión cuándo se abrirá la siguiente oportunidad."
      },
      {
        "type": "fix",
        "title": "Graduación Fluida de los Discos Ganadores",
        "description": "Se resolvió el detalle que impedía cerrar y archivar con normalidad la semana de escucha del disco ganador, asegurando que sus notas y reseñas pasen al salón de la fama del club sin pausas."
      },
      {
        "type": "improvement",
        "title": "Conteo Preciso de Canciones en Lanzamientos Populares",
        "description": "Se perfeccionó la información de cada disco en la sección de Tendencias: ahora verás siempre el número exacto de pistas que contiene cada producción, distinguiendo con claridad entre canciones individuales, EPs y álbumes completos."
      },
      {
        "type": "improvement",
        "title": "Apertura Instantánea al Reseñar Lanzamientos en Tendencia",
        "description": "Se corrigió el mensaje de espera en las tarjetas de lanzamientos populares para que los botones respondan al instante y puedas pasar directamente a escuchar, calificar y escribir tu opinión sin demoras."
      },
      {
        "type": "performance",
        "title": "Textos y Tipografía Más Rápidos y Definidos",
        "description": "La letra y estilo visual distintivo de Musiclub ahora se encuentran incorporados dentro de la misma aplicación, permitiendo que todas las pantallas y portadas se vean nítidas y abran de forma ultrarrápida desde cualquier dispositivo."
      }
    ]
  },
  {
    "version": "V.9.2",
    "title": "¡Llegan los Correos Oficiales de Musiclub! Avisos de Nuevos Estrenos a Medianoche, Novedades del Pool y Buzón de Canciones",
    "date": "2026-09-22",
    "sha": "b920a1f",
    "associatedShas": [
      "b920a1f"
    ],
    "tag": "Notificaciones Oficiales por Correo 9.2",
    "tagColor": "from-pink-500 via-purple-600 to-indigo-700",
    "authorName": "Eugenio Turcott",
    "summary": "Gran actualización con el nuevo sistema de correos oficiales de Musiclub bajo nuestro dominio oficial. Ahora puedes activar recordatorios para tus álbumes más esperados y recibir un aviso especial a las 12:00 AM del día de su estreno. Además, entérate al instante de cada ganador semanal del Pool, recibe el resumen con las calificaciones de la comunidad cuando un disco se gradúa, y envía recomendaciones directas de canciones a tus amigos con un hermoso diseño de postal y enlaces directos a Spotify, Apple Music, YouTube Music y Deezer.",
    "changes": [
      {
        "type": "feature",
        "title": "Correos Oficiales desde @musiclub.org con Máxima Seguridad",
        "description": "Lanzamiento del servicio oficial de correos autenticados bajo el dominio musiclub.org. Cuenta con sellos oficiales de seguridad y verificación para garantizar que cada mensaje llegue directamente a tu bandeja principal de entrada y puedas respondernos directamente si tienes cualquier duda."
      },
      {
        "type": "design",
        "title": "Diseño Exclusivo con la Paleta Oficial y Disco de Vinilo",
        "description": "Plantillas visuales construidas con los colores oficiales de Musiclub: Rosa pastel (#FFDBE6), Rosa vibrante (#F57FA2), Lavanda (#56408B), Púrpura (#5A2D7C) y Azul noche (#171433). Cada correo incluye un hermoso disco de vinilo con reflejos de audio y portada que le da un toque retro y elegante."
      },
      {
        "type": "feature",
        "title": "Imágenes Nítidas y Portadas que Siempre Cargan al Instante",
        "description": "Tanto el logo de Musiclub como las portadas de los álbumes viajan integrados directamente dentro del mensaje. Esto asegura que Gmail, Apple Mail y cualquier aplicación de correo muestren las carátulas con la mayor nitidez sin imágenes rotas ni pantallas de carga."
      },
      {
        "type": "feature",
        "title": "Avisos de Estrenos: Confirmación Inmediata y Alerta a Medianoche (12:00 AM)",
        "description": "Activa recordatorios para los discos más esperados: recibirás una confirmación inmediata al pulsar el botón de notificación y un segundo aviso especial a las 12:00 AM exactas del día de estreno para que seas de los primeros en escucharlo."
      },
      {
        "type": "feature",
        "title": "Anuncio del Ganador Semanal del Pool para Toda la Comunidad",
        "description": "Cada vez que la Máquina Musical o la comunidad elige un nuevo disco ganador de la semana en el Pool, todos los miembros reciben una notificación con la portada, el usuario que lo nominó y enlaces a Spotify, Apple Music, YouTube Music y Deezer para comenzar la semana oficial de escucha."
      },
      {
        "type": "feature",
        "title": "Boletín de Graduación con las Calificaciones del Álbum",
        "description": "Al terminar la semana de escucha, enviamos un boletín especial con la nota final otorgada por el club, total de reseñas recibidas, desglose de las 6 notas de producción (Producción, Composición, Letras, Originalidad, Cohesión y Replay Value) y las canciones favoritas de los miembros."
      },
      {
        "type": "feature",
        "title": "Buzón Postal de Canciones con Dedicatoria y Formato de Postal",
        "description": "Sorprende a tus amigos del club recomendándoles canciones: el mensaje llega con un hermoso formato de tarjeta postal, tu dedicatoria personalizada y accesos directos para escuchar la canción en su plataforma de música favorita."
      },
      {
        "type": "feature",
        "title": "Correos Adaptados a Tu Idioma (Español, Inglés, Portugués y Francés)",
        "description": "Todos los correos de Musiclub detectan automáticamente el idioma de cada usuario para ofrecer una experiencia cercana y personalizada a melómanos de cualquier parte del mundo."
      },
      {
        "type": "feature",
        "title": "Novedades Explicadas de Forma Clara y para Todo Público",
        "description": "A partir de ahora, cada actualización y mejora de la plataforma se redacta en un lenguaje sencillo, cálido y enfocado en la música y la experiencia de usuario, dejando atrás tecnicismos innecesarios."
      },
      {
        "type": "fix",
        "title": "Buscador de Amigos Más Cómodo en el Buzón de Recomendaciones",
        "description": "Mejoramos la selección de destinatarios para recomendar música: ahora puedes buscar a cualquier miembro por su nombre, seleccionarlo con un toque y limpiar la selección fácilmente con el nuevo botón de cierre."
      }
    ]
  },
  {
    "version": "V.9.1",
    "title": "Catálogo Musical Perfeccionado: Más Canciones Reales, Portadas en Alta Definición y Datos Exactos de Cada Disco",
    "date": "2026-09-21",
    "sha": "a910f2c",
    "associatedShas": [
      "a910f2c"
    ],
    "tag": "Catálogo y Lanzamientos 9.1",
    "tagColor": "from-emerald-400 via-cyan-500 to-blue-600",
    "authorName": "Eugenio Turcott",
    "summary": "Actualizamos nuestra gran biblioteca de música para que cada álbum, sencillo o EP tenga su lista real y completa de canciones, portadas oficiales en máxima resolución y fechas exactas. Ahora puedes consultar con total precisión las pistas de tus lanzamientos favoritos y disfrutarlos al instante en todas tus plataformas de streaming preferidas.",
    "changes": [
      {
        "type": "feature",
        "title": "Servicio Centralizado de Enriquecimiento Canónico de 21 Columnas (buscador inteligente de música)",
        "description": "Se implementó un servicio centralizado que orquesta la consulta cruzada a Spotify, la biblioteca mundial de música y Deezer para construir y persistir en la base de datos de la biblioteca musical las 21 columnas exactas de cada álbum: id, album_name, artist_name, image_url, spotify_link, youtube_link, apple_music_link, other_link, created_at, tracks, spotify_verified, reviews_enabled, release_date, release_year, código oficial de lanzamiento, release_type, genres, label, country, barcode y total_tracks."
      },
      {
        "type": "feature",
        "title": "Ingesta On-la plataformack en Ficha de Álbum y Endpoint Serverless (/api/albums/enrich)",
        "description": "Al hacer la plataformack en cualquier tarjeta de la sección \"Tendencias del mes\" en Catálogo, el sistema verifica si el álbum ya existe en la base de datos. Si está ausente, ejecuta en segundo plano el enriquecimiento automático multi-API, lo inserta en la biblioteca musical con todas sus columnas y lo enlaza directamente con su nuevo UUID oficial, habilitando de inmediato el reproductor, tracklist y sistema de reseñas."
      },
      {
        "type": "feature",
        "title": "Sincronización Bidireccional en el Pipeline Diario Global (rutina automática)",
        "description": "Nuevo paso automatizado al final del ciclo de sincronización que actualiza de vuelta la tabla record_club_releases con los conteos de canciones y tipos verificados en la tabla albums, garantizando consistencia absoluta 1:1 entre lo que ve el usuario en el feed de tendencias y la información canónica del catálogo."
      },
      {
        "type": "improvement",
        "title": "Aceleración Anti Rate-Limit de 60s a 1.2s en la Automatización Diaria",
        "description": "Se optimizó el intervalo de pausa preventiva entre adiciones de 60 segundos a 1.2 segundos (1200ms), cumpliendo con la directiva oficial de la biblioteca mundial de música de 1 req/s. Esto redujo el tiempo total de procesamiento diario de más de 90 minutos a únicamente 2 minutos para los 100 lanzamientos."
      },
      {
        "type": "fix",
        "title": "Erradicación del Fallback Artificial de 12 Tracks",
        "description": "Se eliminó el valor por defecto arbitrario de 12 canciones que se aplicaba automáticamente a los lanzamientos de Record Club cuando la API pública no entregaba el conteo de pistas, reemplazándolo por validación cruzada con tracks reales de Spotify y la biblioteca mundial de música."
      },
      {
        "type": "fix",
        "title": "Identificación clara de Sencillos, EPs y Álbumes y Fin de Etiquetas Crudas",
        "description": "Se implementó categorización dinámica: lanzamientos de 1 pista se clasifican estrictamente como SENCILLO (como \"Bass Persuades\" de MILEY o \"Ride Lonesome\" de Beck), de 2 a 6 pistas como EP y de 7 en adelante como ALBUM. Además, se refinó el componente TrendingMonthlySection para no mostrar la cadena cruda en mayúsculas \"ALBUM\" cuando un conteo esté en proceso de carga."
      },
      {
        "type": "fix",
        "title": "Desambiguación Flexible de Títulos (Soporte para Versiones Deluxe y Remasters)",
        "description": "El normalizador ahora filtra automáticamente sufijos entre paréntesis o corchetes como \"(Rare N' Deluxe)\" o \"[Remastered]\", permitiendo que álbumes con títulos expandidos (como \"Detour\" de Kim Petras) hagan match de inmediato con sus registros correspondientes y reciban sus 13 pistas reales."
      },
      {
        "type": "fix",
        "title": "Corrección de Integridad en el Método getAlbumByNameAndArtist de la biblioteca musical",
        "description": "Se añadió el alias getAlbumByNameAndArtist en el la plataformaente de la biblioteca musical apuntando a findAlbum, solucionando una excepción que interrumpía llamadas de creación directa de álbumes."
      }
    ]
  },
  {
    "version": "V.9.0",
    "title": "Radar de Tendencias Musicales Matutino: Los 100 Discos Más Populares del Mundo y Alertas de Estreno",
    "date": "2026-09-18",
    "sha": "d900a1f",
    "associatedShas": [
      "d900a1f"
    ],
    "tag": "Radar de Tendencias y Novedades 9.0",
    "tagColor": "from-amber-400 via-rose-500 to-indigo-600",
    "authorName": "Eugenio Turcott",
    "summary": "Estrenamos el nuevo Radar de Tendencias que actualiza cada mañana el Top 100 de álbumes más escuchados y los 50 próximos estrenos más esperados del planeta. Ahora puedes apartar tus álbumes favoritos para recibir alertas por correo y disfrutar de un nuevo diseño con discos de vinilo gigantes y elegantes que decoran la plataforma.",
    "changes": [
      {
        "type": "feature",
        "title": "Sistema de Notificaciones Inmediatas por Correo para Próximos Estrenos",
        "description": "Se implementó un motor completo de envío de correos electrónicos transaccionales que despacha una confirmación personalizada de inmediato al momento en que el usuario activa una alerta en un lanzamiento anticipado. El correo incluye diseño responsive oscuro con la estética cyberpunk de Musiclub, portada HD del álbum, fecha oficial de estreno, mensaje explicativo del recordatorio y acceso directo con enlace canónico al release."
      },
      {
        "type": "feature",
        "title": "Vinilos de Marca Gigantes de Fondo (Watermark al 25%) y Refuerzo Frontal",
        "description": "Despliegue de los isotipos y vinilos oficiales de Musiclub integrados como marca de agua en gran escala con rotación continua suave (animate-spin-slow) calibrados al 25% de opaimágenes integradas en alta calidadad en 13 vistas clave (Ficha de Álbum, Perfil, Catálogo, Leaderboard, Pool, Gaversiónpon, Patch Notes, FAQ, Reseñas, Configuración, Tier List, Ficha de Artista y Playlists). Se reforzó la opaimágenes integradas en alta calidadad y filtros backdrop-blur de todas las tarjetas y paneles frontales para garantizar máxima nitidez y legibilidad."
      },
      {
        "type": "feature",
        "title": "Automatización Diaria a las 08:00 AM en Segundo Plano",
        "description": "Se configuró un motor de sincronización diario desatendido que se ejecuta cada mañana a las 08:00 AM. Utiliza rutas de ejecución absolutas y sistema automático optimizado que garantiza la carga fiable del entorno y persistencia del estado en la biblioteca musical."
      },
      {
        "type": "feature",
        "title": "Expansión al Top 100 Global de Popularidad & 50 Próximos Estrenos",
        "description": "La consulta del ranking semanal amplía su cobertura a los 100 lanzamientos de mayor impacto mundial, complementada en paralelo con los 50 estrenos anticipados más prometedores con orden cronológico y medidores de anticipación."
      },
      {
        "type": "feature",
        "title": "Estadísticas Globales de Catálogo en Base de Datos",
        "description": "Ingesta y almacenamiento diario de métricas macro del ecosistema musical (+4,127,529 lanzamientos registrados y +3,340,692 artistas y discografías) para consulta instantánea desde la base de datos sin latencia de red."
      },
      {
        "type": "feature",
        "title": "Enlaces Universales Garantizados: Spotify, Apple Music, YouTube Music y Deezer",
        "description": "Se implementó un estándar estricto en la plataforma donde ningún álbum carece de acceso a las 4 grandes plataformas. Tanto la ingesta automática como el buscador manual y las fichas de álbum completan dinámicamente enlaces verificados de búsqueda directa hacia YouTube Music y Apple Music."
      },
      {
        "type": "feature",
        "title": "Ingesta Inteligente al Catálogo con Portadas Oficiales y Tracklists HD",
        "description": "Los lanzamientos en tendencia no registrados en el club son analizados con comparativa anti-duplicados y agregados al catálogo general con carátulas oficiales en alta resolución, conteo y lista completa de canciones, duraciones precisas y metadata canónica."
      },
      {
        "type": "improvement",
        "title": "Protección Preventiva de Cadencia y Control Anti-Saturación",
        "description": "El flujo de ingesta respeta una cadencia preventiva de 1 minuto por álbum agregado, salvaguardando la cuota de peticiones y evitando bloqueos o pantallas de espera y pausas de cargas en los servicios de metadata oficiales."
      },
      {
        "type": "improvement",
        "title": "Actualización Retroactiva de Enlaces en Álbumes Existentes",
        "description": "Se ejecutó una revisión y actualización a todos los álbumes históricos de la base de datos, garantizando que el 100% cuente con sus enlaces operativos a YouTube Music y Apple Music."
      },
      {
        "type": "fix",
        "title": "Ajuste de Pantalla Completa y Cobertura en Modales de Alerta",
        "description": "Se corrigió el padding y posicionamiento del modal de confirmación de estrenos anticipados, asegurando que el fondo desenfocado y oscuro cubra el 100% del viewport sin franjas visibles superiores ni desajustes responsivos."
      }
    ]
  },
  {
    "version": "V.8.12",
    "title": "Identidad Visual Renovada: Discos de Vinilo Giratorios, Carrusel Infinito de Tendencias y Nueva Navegación",
    "date": "2026-09-18",
    "sha": "c812e9b",
    "associatedShas": [
      "c812e9b"
    ],
    "tag": "Identidad y Animaciones",
    "tagColor": "from-pink-500 via-purple-500 to-cyan-500",
    "authorName": "Eugenio Turcott",
    "summary": "Una experiencia mucho más inmersiva y musical: ahora verás vinilos giratorios con movimiento suave en toda la plataforma, un carrusel dinámico e interactivo para descubrir álbumes en tendencia y una tabla de posiciones organizada cómodamente página por página.",
    "changes": [
      {
        "type": "feature",
        "title": "Slider Automático Continuo en \"En Rotación & Tendencias\"",
        "description": "En vez de apilarse hacia abajo en filas múltiples, la sección presenta un slider automático inteligente: si existen hasta 4 lanzamientos (en Pool Activo, Top Obras Maestras o Recientes) permanece en una fila estática limpia y no se mueve; si existen más de 4, se activa el desplazamiento continuo infinito a 60 FPS con halo de desvanecimiento en los bordes, pausa automática al posar el cursor (hover) y botón de control de estado en vivo."
      },
      {
        "type": "feature",
        "title": "Elementos Gráficos de Marca y Vinilos Giratorios Continuos",
        "description": "Se desplegaron los isotipos oficiales musiclub_logo, musiclub_logo_2, musiclub_logo_3, musiclub_logo_4 y musiclub_logo_corchea en AppHeader, Footer, Catálogo Musical, Leaderboard, Pool Comunitario, Patch Notes, FAQ, Playlists, Reseñas, Configuración de Perfil, Ficha de Artista, Ficha de Álbum, Máquina Musical Gaversiónpon y Release de la Hora. Todos los vinilos cuentan con rotación perpetua suave (animate-spin-slow), aura ambiental luminosa y escala responsiva acorde a cada vista."
      },
      {
        "type": "feature",
        "title": "Paginación de 15 Usuarios en Leaderboard de Miembros",
        "description": "El ranking de la comunidad ahora muestra hasta 15 usuarios por página con controles de paginación interactivos (anterior/siguiente y salto directo de página), indicador de rango global (ej. \"Mostrando 1 - 15 de 42 miembros\") y auto-scroll fluido a la cabecera del listado al cambiar de página."
      },
      {
        "type": "improvement",
        "title": "Acceso Directo al Gaversiónpon Arcade en Selector Rápido",
        "description": "El botón de la máquina tragamonedas en el Selector Rápido del Club fue sustituido por un acceso directo al Gaversiónpon Arcade (/gaversiónpon) con vinilo giratorio neón musiclub_logo_3 e isotipo corchea en la cabecera."
      },
      {
        "type": "improvement",
        "title": "Primera Reseña Histórica en Release Recomendado de la Hora",
        "description": "En el componente de Release Recomendado de la Hora, la Reseña Destacada de la Comunidad ahora presenta con precisión cronológica la primera reseña que se registró históricamente en la plataforma para dicho lanzamiento, incluyendo su fecha original de registro."
      },
      {
        "type": "improvement",
        "title": "Aislamiento de la plataformacs en Insignias del Leaderboard",
        "description": "Al hacer la plataformac en el botón \"+N más\" o en las insignias de un usuario en el Leaderboard, la interacción se aísla de forma precisa para abrir la guía detallada de medallas sin activar involuntariamente el modal de perfil de usuario completo."
      },
      {
        "type": "fix",
        "title": "Estabilidad de Hooks en Release Recomendado de la Hora",
        "description": "Se corrigió el orden de ejecución de hooks en HourlyRecommendedRelease, garantizando el cumplimiento riguroso de las Reglas de Hooks de React y erradicando advertencias en la consola."
      }
    ]
  },
  {
    "version": "V.8.11",
    "title": "Nombres de Canciones, Álbumes y Artistas Siempre Fieles y en su Idioma Original",
    "date": "2026-09-18",
    "sha": "a47f920",
    "associatedShas": [
      "a47f920"
    ],
    "tag": "Fidelidad Musical",
    "tagColor": "from-cyan-500 via-teal-500 to-blue-600",
    "authorName": "Eugenio Turcott",
    "summary": "Protegemos la identidad de tu música favorita: ahora los títulos de las canciones, los nombres de los discos y los artistas se mantienen intactos en su idioma original sin traducciones automáticas extrañas de los navegadores.",
    "changes": [
      {
        "type": "feature",
        "title": "Guardián Central y Observador Reactivo de Entidades Intraducibles",
        "description": "Se implementó un sistema de registro global en memoria (registerUntranslatableEntities) y un MutationObserver reactivo de micro-tareas (setupUntranslatableObserver) en translateCrashGuard.js. Cualquier nodo del pantalla generado dinámicamente que coinimágenes integradas en alta calidada con un lanzamiento, artista o usuario registrado recibe de inmediato los atributos translate=\"no\" y las clases notranslate, evitando cualquier mutación por traductores de navegador."
      },
      {
        "type": "improvement",
        "title": "Ingesta Reactiva Centralizada en Hooks useAlbums y useUserReviews",
        "description": "Los hooks globales del catálogo y de reseñas sincronizan automáticamente en tiempo real todos los títulos de lanzamientos (album_name), nombres de artistas (artist_name), nombres de críticos (reviewer_name) y creadores (added_by) en la base de datos de entidades blindadas en cuanto se cargan o actualizan desde la biblioteca musical."
      },
      {
        "type": "security",
        "title": "Blindaje en Detalle de Álbum, Tracklist y Sistema de Calificación",
        "description": "En AlbumDetail y ReviewSystem se blindaron el título principal del release, todos los nombres de pistas en la lista de reproducción, la insignia de canción favorita comunitaria y personal, y los encabezados individuales del wizard de evaluación de canciones."
      },
      {
        "type": "improvement",
        "title": "Blindaje en Tarjetas de Catálogo, Artistas y Secciones Curadas",
        "description": "Se asignaron atributos translate=\"no\" y clases semánticas notranslate, music-title y artist-name en todas las tarjetas del Catálogo (activas, individuales e inactivas en AlbumGrid), enlaces del componente ArtistLinks, directorio de artistas (CatalogArtistsView), y en los 84 lanzamientos semanales, sencillos anticipados y álbumes recomendados de TrendingMonthlySection, AnticipatedSection y RecommendedSection."
      },
      {
        "type": "improvement",
        "title": "Blindaje en Tier List, Máquina Musical Gaversiónpon y Buzón Musical",
        "description": "En el creador de Tier Lists se aseguraron las tarjetas de álbumes y el autor. En la Máquina Musical Gaversiónpon se protegió la cápsula revelada, el historial y el modal cinematográfico. En SongMailbox y SendSongRecommendationModal se blindaron remitentes, destinatarios, nombres de canciones, artistas y resultados de búsqueda de Spotify."
      },
      {
        "type": "improvement",
        "title": "Blindaje en Perfiles de Usuario y Buscadores Universales",
        "description": "Se blindó el nombre de usuario en la barra de navegación superior (AppHeader), menús desplegables, ficha de Mi Perfil (UserProfile) y modal de miembro (MemberProfileModal), incluyendo artistas y álbumes favoritos. Asimismo, el buscador universal del header (HeaderAlbumSearch) y el explorador de álbumes (AlbumSearch) protegen en tiempo real todos los resultados, títulos y pistas sugeridas."
      }
    ]
  },
  {
    "version": "V.8.10",
    "title": "Creador de Listas de Álbumes (Tier List) Rediseñado para Celulares e Historias de Redes Sociales",
    "date": "2026-09-17",
    "sha": "e5c1a89",
    "associatedShas": [
      "e5c1a89"
    ],
    "tag": "Tier Lists en Celular",
    "tagColor": "from-purple-500 via-pink-500 to-rose-500",
    "authorName": "Eugenio Turcott",
    "summary": "Organiza y califica tus álbumes favoritos con el nuevo formato adaptado a la pantalla de tu celular. Perfecto para tomar captura y compartir tus mejores discos en historias de Instagram o con tus amigos del club.",
    "changes": [
      {
        "type": "feature",
        "title": "Límite de Máximo 20 (Top) Releases por Tier",
        "description": "Para erradicar la saturación visual de decenas de carátulas diminutas amontonadas, cada categoría de la Tier List muestra ahora estrictamente hasta los mejores 20 álbumes evaluados (Top 20). Si un tier contiene más de 20 discos, el indicador lateral refleja con transparencia \"Top 20 de X discos\", priorizando la crème de la crème del usuario."
      },
      {
        "type": "improvement",
        "title": "Tipografía Aumentada y de Alta Legibilidad en Pantallas Móviles",
        "description": "Se incrementó significativamente la escala tipográfica en todo el Canvas: el encabezado sube a 32px con subtítulo de 16px; las letras de tier crecen a 58px; los nombres y píldoras de puntuación aumentan a 14px y 13px respectivamente; y el distintivo de calificación en cada carátula pasa a 17px en color oro brillante con sombra de contraste, garantizando una lectura nítida e instantánea en cualquier celular."
      },
      {
        "type": "improvement",
        "title": "Retícula Móvil de 5 Columnas con Portadas de 154px",
        "description": "La bandeja de discos para celular adopta una cuadrícula optimizada de 5 carátulas por fila de 154x154 px cada una. Con el tope de 20 álbumes, cada tier forma una retícula geométrica perfecta de hasta 4 filas completas sin huecos asimétricos, llenando la proporción 19.5:9 de pantallas de teléfono sin franjas negras."
      },
      {
        "type": "fix",
        "title": "Redondeo Estricto Hacia Abajo (Math.floor) en Rangos de Tiers",
        "description": "Se corrigió el problema donde calificaciones con decimales altos (por ejemplo, 9.48 o 9.46) se redondeaban hacia arriba con toFixed(1), mostrando \"★ 9.5\" dentro del Tier MUY BUENOS cuyo rango oficial es 8.5 - 9.4. Ahora, todas las calificaciones se truncan estrictamente hacia abajo al primer decimal (roundDownScore), preservando la coherencia absoluta entre el puntaje impreso y el subtítulo del tier. Las calificaciones perfectas de 10 se formatean limpiamente como \"★ 10\"."
      },
      {
        "type": "fix",
        "title": "Centrado Vertical Matemático de Insignias Laterales en Cada Fila",
        "description": "El bloque de la insignia (letra de tier, nombre en mayúsculas, píldora de rango y contador de discos) se posiciona exactamente en el centro vertical de la fila (rowHeight / 2), eliminando el espacio vacío inferior."
      },
      {
        "type": "feature",
        "title": "Modal versiónreTierListModal Ultra-Responsivo Móvil-First (100dvh)",
        "description": "El modal de compartir Tier List adopta la experiencia móvil fija (100dvh / 430px) de versiónreReviewModal. Incluye cabecera con el Nivel de Melómano del usuario, previsualización interactiva con selector de formato (📱 Celular Story vs 🖥️ Panorámica), botón prominente de Compartir Nativo (Web versiónre API) y accesos directos a Instagram, WhatsApp, TikTok, Threads, X, Facebook y Telegram."
      }
    ]
  },
  {
    "version": "V.8.9",
    "title": "Tarjetas de Reseñas Más Bonitas para Compartir, Nivel de Melómano y Canción Favorita Destacada",
    "date": "2026-09-17",
    "sha": "d3f8a14",
    "associatedShas": [
      "d3f8a14"
    ],
    "tag": "Diseño de Reseñas",
    "tagColor": "from-fuchsia-500 via-pink-500 to-rose-500",
    "authorName": "Eugenio Turcott",
    "summary": "Mejoramos el diseño visual para compartir tus reseñas: las calificaciones ahora lucen más elegantes y centradas, se muestra tu nivel de experiencia en la comunidad y tu canción favorita tiene un lugar de honor en la tarjeta.",
    "changes": [
      {
        "type": "fix",
        "title": "Centrado Milimétrico de la Calificación dentro de su Contenedor",
        "description": "Se corrigió el desfase donde la calificación aparecía empujada hacia la parte inferior del contenedor gradiente. Al aplicar `textBaseline = \"middle\"` y calcular el anclaje exacto en `pillY + pillH / 2`, el puntaje (ej. `★ 9.6 /10` o `★ 10/10`) queda perfectamente centrado en los ejes vertical y horizontal sin sobresalir del borde."
      },
      {
        "type": "fix",
        "title": "Alineación de Fecha a la Retícula Principal e Iconografía Vectorial Limpia",
        "description": "La píldora de fecha superior derecha ahora se acopla con exactitud al límite de 1016px de la retícula general (alineada al divisor, tarjetas y pie de página). Se eliminó el emoji `🗓️` que en WebKit/iOS generaba cajas blancas no renderizadas y desplazaba la métrica de texto, sustituyéndolo por un icono vectorial nativo de calendario y tipografía centrada matemáticamente."
      },
      {
        "type": "feature",
        "title": "Nivel de Melómano y XP Real del Usuario bajo el Nombre de Perfil",
        "description": "El subtítulo del crítico ahora muestra su rango honorífico de gamificación y sus puntos de experiencia reales obtenidos en Estadísticas Detalladas (por ejemplo: \"🪐 Enciclopedia Sonora · 9,450 XP\"). La información se sincroniza en vivo con la tabla de clasificación de la comunidad, reconociendo el estatus y trayectoria del usuario en cada reseña compartida."
      },
      {
        "type": "improvement",
        "title": "Integración Armónica de Canción Favorita en la Tarjeta de Impresiones",
        "description": "Se eliminó la caja amarilla aislada de canción favorita que resultaba visualmente discordante con el estilo oscuro de la Story. El track favorito ahora se posiciona con elegancia dentro de la fila de impresiones del crítico junto a la emoción musical, optimizando el espacio vertical y permitiendo que la reseña respire con una jerarquía impecable y responsiva."
      }
    ]
  },
  {
    "version": "V.8.8",
    "title": "Perfeccionamiento Visual en las Reseñas del Club y Tarjetas de Calificación 10/10",
    "date": "2026-09-17",
    "sha": "b9d4f21",
    "associatedShas": [
      "b9d4f21"
    ],
    "tag": "Elegancia Visual",
    "tagColor": "from-rose-500 via-pink-600 to-purple-600",
    "authorName": "Eugenio Turcott",
    "summary": "Ajustes de diseño para que tus opiniones musicales luzcan impecables: tipografías más legibles, márgenes balanceados y un formato visual claro para lucir tus mejores calificaciones.",
    "changes": [
      {
        "type": "improvement",
        "title": "Encabezado Dinámico por Tipo de Lanzamiento (EP, Compilación, Single, etc.)",
        "description": "El indicador de formato en la parte superior izquierda ahora reconoce de manera automática la naturaleza del disco evaluado, mostrando con exactitud \"CRÍTICA DE ÁLBUM\", \"CRÍTICA DE EP\", \"CRÍTICA DE COMPILACIÓN\", \"CRÍTICA DE SENCILLO\", \"CRÍTICA DE EN VIVO\" o \"CRÍTICA DE SOUNDTRACK\", enriqueciendo el contexto editorial de la Story."
      },
      {
        "type": "improvement",
        "title": "Espaciado Armónico entre Portada y Título (Separación de 36px)",
        "description": "Se recalibró la distancia vertical entre la carátula centrada (415x415 px) y el título del álbum, implementando una separación libre de 36px y anclaje tipográfico superior (top baseline). Esto elimina el efecto de contacto visual donde las letras tocaban directamente la base de la imagen."
      },
      {
        "type": "fix",
        "title": "Centrado Milimétrico en Criterio \"PRODUCCIÓN\" y Normalización Emoji",
        "description": "Se resolvió el bug de renderizado en navegadores WebKit/iOS Safari donde el glifo de consola (🎛️) incluía un selector de variación Unicode (\\uFE0F) que alteraba el cálculo de ancho en el texto centrado, desplazando la etiqueta hacia la derecha. Al normalizar el emoji y establecer alineación vertical media (middle baseline), la caja de Producción queda con la misma simetría y centrado exacto que los otros cinco criterios."
      },
      {
        "type": "fix",
        "title": "Zona Segura para la Fecha Superior y Margen Balanceado en Footer",
        "description": "La píldora con la fecha de la reseña ahora respeta un margen de seguridad derecho de 115px para evitar cortes en pantallas móviles alargadas y prevenir que quede tapada por los botones nativos de Instagram Stories. En el footer, el separador vertical (|) se posiciona con un espaciado equidistante de 18px respecto a musiclub.org y la leyenda de la comunidad."
      },
      {
        "type": "improvement",
        "title": "Formateo Pulido de Calificaciones Perfectas (10/10 en vez de 10.0/10)",
        "description": "Las notas de 10 puntos se formatean de forma natural como \"10/10\" y en la cabecera como \"★ 10\", prescindiendo del decimal redundante (\".0\") en la imagen de la Story, en la vista previa del modal y en los textos predefinidos para redes sociales."
      }
    ]
  },
  {
    "version": "V.8.7",
    "title": "Nueva Experiencia Móvil para Compartir Reseñas en Historias de Redes Sociales",
    "date": "2026-09-17",
    "sha": "a7f3e12",
    "associatedShas": [
      "a7f3e12"
    ],
    "tag": "Historias para Redes",
    "tagColor": "from-pink-500 via-purple-600 to-indigo-600",
    "authorName": "Eugenio Turcott",
    "summary": "Comparte tus opiniones musicales con un solo toque: tarjetas verticales con la portada del disco en grande, resumen de tu nota y botones rápidos para guardar y compartir con tus amigos.",
    "changes": [
      {
        "type": "feature",
        "title": "Arquitectura Celular Nativa y Ultra-Responsiva (100dvh)",
        "description": "Reconstrucción integral del componente versiónreReviewModal orientada primordialmente a teléfonos celulares. El modal aprovecha el 100% de la altura dinámica de pantalla (100dvh) y sustituye los mockups rígidos con marcos gruesos y notches fijos por un contenedor fluido y flexible. La vista previa 9:16 se escala proporcionalmente en tiempo real mediante flex-1 y object-contain, garantizando que el diseño completo (cabecera, preview, selector de temas y barra de acciones) se mantenga visible y accesible en cualquier resolución y modelo de smartphone sin desbordamientos."
      },
      {
        "type": "improvement",
        "title": "Diseño Fijo y Depuración de Controles (Sin Ajustes ni Vinilo 3D)",
        "description": "Se eliminó por completo la sección de \"Ajustes de la Story\" (el checkbox de disco de vinilo 3D y los switches de visibilidad de comentario, pilares y tracks). El diseño ahora es completamente fijo, estándar y editorial, calculando automáticamente y sin fricción la inclusión armónica de los datos reales de la reseña, ofreciendo una experiencia instantánea y sin pasos intermedios."
      },
      {
        "type": "improvement",
        "title": "Canvas 2D 9:16 con Carátula Centrada y Resplandor Temático",
        "description": "El generador gráfico Canvas en 1080x1920 centra la portada del álbum en el eje horizontal (430x430 px) con esquinas redondeadas de 26px, resplandor ambiental temático y borde de acento. Se descartó el trazado de vinilos salientes para otorgar absoluto protagonismo a la carátula, logrando una estética moderna, limpia y de alto impacto para Instagram Stories, WhatsApp Status y TikTok."
      },
      {
        "type": "feature",
        "title": "Barra de Acciones Fija y Carrusel Táctil de Redes Sociales",
        "description": "Se centralizaron todas las vías de difusión en un panel inferior fijo con respeto al safe-area móvil: botón principal prominente \"Compartir Story\" con soporte Web versiónre API nativo de archivos, barra de utilidades (Descargar HD 1080x1920, Copiar Imagen al portapapeles y Copiar Enlace) y una tira horizontal táctil con botones oficiales de marca para Instagram, WhatsApp, TikTok, Threads, X, Facebook, Telegram y Snapchat."
      },
      {
        "type": "feature",
        "title": "Selector Rápido de Temas Estéticos en Píldoras Táctiles",
        "description": "Se integró un selector táctil compacto directamente bajo la vista previa con 4 temas visuales (🌌 Neon, 🖤 Onyx, 💿 Retro, 🔮 Cyber), permitiendo alternar la paleta cromática, gradientes y resplandores de la Story con un solo toque y previsualización reactiva en tiempo real."
      }
    ]
  },
  {
    "version": "V.8.6",
    "title": "Tarjetas de Reseñas para Historias de Celular con Mayor Legibilidad y Elegancia",
    "date": "2026-09-15",
    "sha": "295d584",
    "associatedShas": [
      "295d584"
    ],
    "tag": "Diseño para Celular",
    "tagColor": "from-pink-500 via-purple-500 to-indigo-500",
    "authorName": "Eugenio Turcott",
    "summary": "Nuevo formato vertical estilizado y letras más nítidas para que presumir tus opiniones y descubrimientos musicales en redes sociales sea más fácil y atractivo que nunca.",
    "changes": [
      {
        "type": "feature",
        "title": "Tipografía de Alta Legibilidad y Comentarios Dinámicos (29px–36px)",
        "description": "El tamaño de la tipografía del comentario de la reseña en las Stories 9:16 fue incrementado significativamente, pasando de los 22px anteriores a un rango dinámico de 29px a 36px con interlineado holgado de 41px a 50px según la longitud del texto. Se agregó una comilla estilizada de apertura (“) de 48px y texto blanco de alto contraste sobre fondos oscuros translúimágenes integradas en alta calidados, garantizando una lectura inmediata y cómoda en teléfonos celulares."
      },
      {
        "type": "feature",
        "title": "Distribución Vertical Adaptativa y Centrado Automático",
        "description": "Se eliminaron las coordenadas fijas del lienzo de historias. Un nuevo algoritmo calcula la altura acumulada de las tarjetas visibles (crítico, canción favorita, comentario, 6 pilares, tracks destacados) y aplica un espaciado proporcional (gap adaptativo de 14px a 26px) con centrado vertical en el lienzo de 1080x1920. Esto elimina por completo los huecos muertos y vacíos espaciales cuando se activan o desactivan elementos."
      },
      {
        "type": "improvement",
        "title": "Envoltura Inteligente de Títulos Multi-Línea (48px–52px)",
        "description": "El nombre del lanzamiento ahora cuenta con soporte dinámico de hasta 2 líneas a 48px–52px para títulos largos (hasta 940px de ancho). Se incrementó la tipografía del artista a 32px, la píldora de fecha a 20px, la cabecera a 38px y el dominio canónico de pie de página a 28px."
      },
      {
        "type": "fix",
        "title": "Flex-Wrap en Canciones Destacadas contra Desbordamientos",
        "description": "Se implementó un algoritmo de flujo multi-fila en la sección de canciones destacadas. El sistema mide individualmente el ancho del texto y el badge de puntuación de cada pista, distribuyendo las píldoras en filas continuas sin sobrepasar el ancho de la tarjeta y erradicando cualquier recorte visual en el margen derecho."
      },
      {
        "type": "improvement",
        "title": "Zonas Seguras Calibradas para Instagram, TikTok y WhatsApp",
        "description": "Se optimizaron las distancias de seguridad superior (220px) e inferior (120px) en el lienzo de 1080x1920. Los encabezados, carátula, datos y enlaces de Musiclub se mantienen 100% visibles y libres de solapamiento con los controles de interfaz nativos de Stories y estados móviles."
      },
      {
        "type": "feature",
        "title": "Modal de Compartir 100% Responsivo con Pestañas Móviles",
        "description": "Rediseño responsivo del componente versiónreReviewModal en dispositivos móviles. En pantallas pequeñas se incorpora un control segmentado con pestañas dedicadas: \"📱 Vista Previa Story\" (con mockup de teléfono, selector táctil de temas y acciones directas) y \"⚙️ Ajustes & Redes\" (con switches de personalización y cuadrícula de redes sociales). Mantiene además una barra inferior fija (sticky bottom bar) para compartir o descargar en un solo toque, y preserva la vista de 2 columnas en escritorio."
      }
    ]
  },
  {
    "version": "V.8.5",
    "title": "Gran Renovación del Catálogo de Música: Exploración por Géneros y Perfiles de Artistas Claros",
    "date": "2026-09-11",
    "sha": "85f09cb",
    "associatedShas": [
      "85f09cb",
      "c149eb0",
      "fa720d1",
      "4e58b12"
    ],
    "tag": "Exploración Musical",
    "tagColor": "from-cyan-500 via-pink-500 to-amber-500",
    "authorName": "Eugenio Turcott",
    "summary": "Navegar por la música que amas ahora es más sencillo: explora discos organizados por género musical con páginas fluidas y disfruta de perfiles de artistas ordenados sin confusiones de nombres.",
    "changes": [
      {
        "type": "feature",
        "title": "Navegación Integral del Catálogo (Releases, Artistas, Géneros)",
        "description": "Se implementó una barra superior persistente con pestañas dedicadas para Releases, Artistas y Géneros (omitiendo Labels). Cada pestaña cuenta con sincronización bidireccional en URL (?tab=releases, ?tab=artists, ?tab=genres) y vistas optimizadas tanto en móvil como en escritorio."
      },
      {
        "type": "feature",
        "title": "Paginación Inteligente en la Exploración por Géneros",
        "description": "Se incorporó un sistema de paginación reactivo y autónomo para cada categoría dentro del explorador de géneros. En la vista global de \"Todos los Géneros\", cada bloque limita la muestra a 10 álbumes por página (2 filas de 5), evitando la sobrecarga visual de listas infinitas. En la vista aislada por género, muestra 15 álbumes por página. Incluye controles completos de navegación (primera página, anterior, selector numérico con elipsis, siguiente, última página) y acceso directo \"Ver solo [Género]\"."
      },
      {
        "type": "database",
        "title": "Sincronización Diaria Idempotente en la biblioteca musical (Tendencias y Próximos Releases)",
        "description": "Diseño y despliegue del esquema de tablas en la biblioteca musical para almacenamiento local persistente: record_club_releases (84 lanzamientos semanales en tendencia) y record_club_upcoming (50 lanzamientos anticipados de alta expectativa). Se implementó un control de idempotencia diaria mediante la tabla record_club_sync_state, asegurando una única consulta automática al día (programada a las 04:00 AM) para consultar todo 100% desde la base de datos propia sin saturar servicios externos."
      },
      {
        "type": "feature",
        "title": "Ranking de Expectativa y Selector de Próximos Estrenos (10 vs 50 Releases)",
        "description": "La sección de lanzamientos anticipados ahora muestra badges de popularidad y expectativa (#1 Hype, #2 Hype, etc.) e integra un control interactivo para alternar con fluidez entre el top 10 inicial y la lista extendida de los 50 estrenos confirmados más esperados a nivel global."
      },
      {
        "type": "feature",
        "title": "Tendencias Semanales con Ranking Global de Popularidad (84 Lanzamientos)",
        "description": "Módulo de lanzamientos más destacados de la semana sincronizado con el ranking global oficial, con badges de desempeño (\"🔥 #1 Popularity This Week\", \"Top 3 Global\", \"Tendencia Semanal\"), corte semanal cada viernes y métricas de impacto en vivo."
      },
      {
        "type": "feature",
        "title": "Releases Anticipados con Bloqueo Preventivo de Reseñas",
        "description": "Soporte completo para álbumes y EPs anunciados oficialmente que aún no salen al mercado. Se pueden indexar y explorar en la plataforma con ficha técnica completa y slug canónico, pero sus calificaciones y sistema de reseñas se mantienen bloqueados mediante una directiva estricta hasta su fecha de estreno oficial."
      },
      {
        "type": "feature",
        "title": "Releases Más Recomendados por los Miembros del Club",
        "description": "Nueva sección que filtra y ranquea los álbumes con reseñas y opiniones verificadas en Musiclub, ordenados mediante una función de balance entre puntuación media comunitaria y volumen de críticas."
      },
      {
        "type": "feature",
        "title": "Directorio de Artistas y Desambiguación Multi-Artista en Colaboraciones",
        "description": "Nuevo directorio de artistas con buscador en vivo, filtro alfabético (A-Z, #) y tarjetas con avatares circulares y conteo de lanzamientos. Mediante el nuevo componente ArtistLinks y el algoritmo splitArtists(), colaboraciones complejas como \"piri & tommy, piri, Tommy Villiers\" ahora se descomponen en 3 enlaces individuales e independientes."
      },
      {
        "type": "database",
        "title": "Tabla Canónica de Artistas en la biblioteca musical y Registro de la plataformacs",
        "description": "Creación de la tabla canónica artists en la biblioteca musical con campos de slug, biografía, seguidores, popularidad y la plataformack_count. Cada vez que un usuario interactúa con un enlace de artista, se registra y actualiza la popularidad del perfil en la base de datos."
      },
      {
        "type": "feature",
        "title": "Exploración de Géneros Más Famosos con Recomendaciones Fallback (<5)",
        "description": "Catálogo de los 10 géneros más trascendentes de la música (Pop, Rock, Hip-Hop, Indie, Electrónica, R&B, Latino, Metal, Jazz, Folk). Cuando un género cuenta con menos de 5 lanzamientos en la base de datos, el sistema despliega automáticamente una selección de obras maestras recomendadas listas para reseñar."
      },
      {
        "type": "fix",
        "title": "Resolución Integral de Hydration Mismatch en navegación instantánea",
        "description": "Se erradicó el error de hidratación en /catalogo originado por la lectura prematura de parámetros de URL en el servidor. Se estableció una inicialización determinista de pestañas combinada con sincronización asíncrona post-hidratación en useEffect y un límite de contención con <Suspense>."
      },
      {
        "type": "fix",
        "title": "Filtro Anti-Impostores y Eliminación de Spam IA (Caso Olivia Rodrigo)",
        "description": "Se añadió una lista negra estricta de pistas falsas generadas por IA y títulos publicitarios (bloqueando \"Dunya Will Betray You\" en Olivia Rodrigo y \"Artist Spotlight\"). Se configuró una verificación de autor primario exacto que valida a.id === resolvedArtistId en la el catálogo oficial de Spotify."
      },
      {
        "type": "feature",
        "title": "Formato Canónico de Slugs [Artista]-[Release] y Soporte Deluxe (+)",
        "description": "Estandarización de URLs de álbumes al formato [artista]-[release] (ej. /albumes/rosalia-motomami). Se incorporó normalización para variantes deluxe con el símbolo \"+\" (e.g. MOTOMAMI + se convierte en rosalia-motomami-plus), resolviendo colisiones entre versiones estándar y extendidas."
      }
    ]
  },
  {
    "version": "V.8.4",
    "title": "Explorador de Tendencias del Año y Mejor Búsqueda en la Web",
    "date": "2026-09-10",
    "sha": "029f551",
    "associatedShas": [
      "029f551",
      "1ab480e",
      "e3ffeca",
      "3445764",
      "450d8e2",
      "7f0aaa2"
    ],
    "tag": "Tendencias del Año",
    "tagColor": "from-orange-500 via-amber-500 to-cyan-500",
    "authorName": "Eugenio Turcott",
    "summary": "Descubre los mejores álbumes del año en tiempo real con una interfaz moderna y rápida, facilitando que nuevos amantes de la música encuentren el club desde cualquier buscador.",
    "changes": [
      {
        "type": "feature",
        "title": "Diseño Híbrido del Catálogo en Catálogo (/catalogo)",
        "description": "Transformación visual y funcional del catálogo: nuevo encabezado con cinta de métricas en vivo (4,113,018+ releases disponibles, 2,988,705+ artistas y discografías sincronizadas vía Spotify/la biblioteca mundial de música, conteo de reseñas y top #1 del club), píldoras de navegación segmentada (Tendencias 2026, Calificados en Club, Todo el Catálogo), buscador rápido con botón de limpieza y cuadrícula simétrica de 20 álbumes por página (4 filas × 5 columnas)."
      },
      {
        "type": "feature",
        "title": "Explorador en Vivo de Álbumes Más Famosos y Tendencia de 2026",
        "description": "Se implementó una consulta multi-mercado (Regional MX y Global) a el catálogo oficial de Spotify filtrando estrictamente por año en curso (year:2026). Para superar el límite estricto de 10 resultados de Spotify, el servicio ejecuta peticiones paralelas con offsets de 0 a 70 mediante Promise.all con caché en memoria en el servidor, entregando en menos de 90ms los álbumes más reproduimágenes integradas en alta calidados de 2026 (Karol G, Drake, Olivia Rodrigo, Bruno Mars, BTS, Ariana Grande, Feid, Quevedo, Peso Pluma, etc.)."
      },
      {
        "type": "filter",
        "title": "Filtro Estricto de Calidad (Cero Singles Sueltos)",
        "description": "El feed de tendencias descarta automáticamente singles de 1 a 3 canciones, previews instrumentales y compilaciones genéricas publicitarias (Artist Spotlight). El catálogo presenta exclusivamente LPs completos y EPs de calidad sustancial, garantizando una curaduría musical especializada de máxima calidad."
      },
      {
        "type": "feature",
        "title": "Tarjetas Interactivas y Acción de Reseña On-Demand",
        "description": "Cada tarjeta de álbum cuenta con badges flotantes en vidrio esmerilado con formato (ALBUM, EP), badge resplandeciente \"🔥 Tendencia 2026\" o score comunitario con estrellas. Para álbumes aún no calificados, el botón interactivo \"✍️ Reseñar en Club\" permite iniciar una reseña al instante incorporando el álbum bajo demanda, garantizando que la base de datos se mantenga siempre limpia de spam."
      },
      {
        "type": "optimization",
        "title": "Arquitectura Modular de guías para buscadores de internet Index (SEO Maestro)",
        "description": "Reemplazo del guías para buscadores de internet plano por un guías para buscadores de internet Index maestro (guías para buscadores de internet.xml) compuesto por 4 submódulos independientes: guías para buscadores de internet-core.xml (páginas principales), guías para buscadores de internet-reviews.xml (álbumes con reseñas), guías para buscadores de internet-catalog.xml (catálogo general) y guías para buscadores de internet-artists.xml (perfiles de artistas), indexando más de 560 URLs optimizadas para motores de búsqueda."
      },
      {
        "type": "fix",
        "title": "Blindaje de Base de Datos y Pausa de Ingesta Innecesaria",
        "description": "Se verificó y blindó la tabla de la biblioteca musical conservando intactos los 156 álbumes calificados de la comunidad y pausando rutinas de scraping o ingesta periódica no solicitada. Todo el flujo de nuevos lanzamientos funciona ahora bajo demanda pura."
      },
      {
        "type": "optimization",
        "title": "Alineación de Despliegue en Vercel y Workflow de Releases",
        "description": "Configuración explícita de framework el motor de Musiclub en vercel.json eliminando reglas SPA legadas, y creación de workflow de automatización continua en actualizaciones automáticas continuas para versionado y publicación de releases automáticos."
      }
    ]
  },
  {
    "version": "V.8.3",
    "title": "Perfiles de Artistas Impecables: Discografías Completas y Cero Confusiones de Bandas",
    "date": "2026-09-10",
    "sha": "55efbc2",
    "associatedShas": [
      "55efbc2",
      "ae2daf4"
    ],
    "tag": "Perfiles de Artistas",
    "tagColor": "from-pink-500 via-purple-500 to-indigo-600",
    "authorName": "Eugenio Turcott",
    "summary": "Separamos con precisión artistas que comparten nombres similares y trajimos la discografía oficial completa para que encuentres exactamente la música de tus bandas preferidas.",
    "changes": [
      {
        "type": "fix",
        "title": "Depuración y Exactitud Absoluta en Discografías de Spotify (Caso BENEE)",
        "description": "Se solucionó la aparición de lanzamientos ajenos en la discografía de artistas (como \"Beneefit\", \"Sonayah Benee\" o \"Sebita Benee\" en el perfil de BENEE). Se reestructuró getArtistDiscography() en spotifyApi.js para priorizar la consulta directa al endpoint oficial /v1/artists/{id}/albums con include_groups=album,single,compilation, eliminando coinimágenes integradas en alta calidadencias difusas por subcadenas y garantizando que cada lanzamiento pertenezca estrictamente al artista mediante comprobación exacta de ID y nombre."
      },
      {
        "type": "fix",
        "title": "Resolución Rigurosa de Artistas y Supresión de Falsos Homónimos (Caso BIBI)",
        "description": "Se erradicó el bug de coinimágenes integradas en alta calidadencia laxa en findAlbumsByArtist() que provocaba que consultas de artistas con nombres breves como \"BIBI\" asociaran lanzamientos de artistas diferentes como \"Bibie\" / \"Bibie Clarel\". Se implementó un algoritmo estricto de comparación basado en slugs normalizados y detección precisa de colaboraciones (feat., ft., &, /, x, with)."
      },
      {
        "type": "optimization",
        "title": "Resolución Inteligente de Metadatos y URLs en Rutas de Artista (/artista/[slug])",
        "description": "En ArtistDetail.jsx y en la ruta de servidor de el motor de Musiclub (/artista/[slug]), se preserva la intención original del slug decodificado para la consulta de Spotify y la generación de etiquetas SEO (OpenGraph, Twitter Cards y ficha técnica para buscadores ficha técnica para buscadores), impidiendo que mayúsculas estilizadas (ej. \"BIBI\", \"BENEE\", \"AC/DC\", \"MF DOOM\") sean alteradas por coinimágenes integradas en alta calidadencias locales parciales."
      },
      {
        "type": "feature",
        "title": "Deduplicación Avanzada con Preservación de Ediciones Deluxe",
        "description": "Al clasificar y deduplicar la discografía devuelta por Spotify, si existen versiones estándar y versiones extendidas/deluxe de un mismo título y tipo de lanzamiento, el motor conserva automáticamente la edición con mayor cantidad de canciones, garantizando la colección más completa disponible para la comunidad."
      },
      {
        "type": "feature",
        "title": "Emblema Giratorio de Musiclub en Hero Banner del Artista",
        "description": "Se integró el isotipo oficial musiclub_logo.png en el encabezado principal de cada artista con animación fluida continua (spin-slow), simulando la rotación de un vinilo y aportando identidad visual cyberpunk a la experiencia."
      },
      {
        "type": "feature",
        "title": "Tarjetas de Lanzamiento Interactivas y Acción \"Reseñar en Club\"",
        "description": "Toda la superficie de las tarjetas de discografía ahora es interactiva con cursor y feedback visual. Se actualizó la acción de \"Proponer al Club\" a \"Reseñar en Club\", permitiendo a los miembros abrir directamente el álbum si ya existe o prepararlo instantáneamente para comenzar su reseña con un solo toque."
      },
      {
        "type": "optimization",
        "title": "Purga Integral de Base de Datos y Adopción de Modelo On-Demand",
        "description": "Se depuraron 2,121 lanzamientos residuales sin reseñas en la biblioteca musical para evitar ruido y spam en el catálogo. La base de datos ahora alberga exclusivamente lanzamientos con actividad y reseñas reales de los miembros, adoptando un esquema de ingesta bajo demanda idéntico al estándar de plataformas musicales profesionales."
      },
      {
        "type": "feature",
        "title": "Catálogo Híbrido con Pestaña de \"Tendencias & Novedades\"",
        "description": "Se introdujo en el Catálogo Musical (/catalogo) un selector de vistas dual: \"En el Club\" (con las estadísticas, décadas y calificaciones comunitarias) y \"Tendencias & Novedades\" (lanzamientos frescos obtenidos en tiempo real de Spotify). Permite filtrar por álbumes, EPs y sencillos, buscar en vivo y reseñar cualquier novedad con un solo la plataformac bajo demanda."
      },
      {
        "type": "feature",
        "title": "Caché Rotatorio Resiliente en la biblioteca musical (trending_releases)",
        "description": "Para garantizar cero caídas y alta veloimágenes integradas en alta calidadad ante cortes o límites de cuotas de APIs externas, se diseñó la tabla rotatoria trending_releases en la biblioteca musical respaldada por la ruta Edge /api/trending. Si la API externa experimenta fallas o saturación, el catálogo sirve instantáneamente el último snapshot de respaldo sin interrumpir la navegación."
      }
    ]
  },
  {
    "version": "V.8.2",
    "title": "Biblioteca Expandida a Más de 2,200 Álbumes y Selección de Canciones Favoritas",
    "date": "2026-09-10",
    "sha": "47c6a8e",
    "tag": "Gran Catálogo",
    "tagColor": "from-cyan-500 via-blue-500 to-indigo-600",
    "authorName": "Eugenio Turcott",
    "summary": "Una enorme expansión de música en el club: más de 2,200 álbumes disponibles para reseñar, opción de elegir tu canción favorita de cada disco y herramientas más cómodas para la comunidad.",
    "changes": [
      {
        "type": "fix",
        "title": "Carga Completa del Catálogo Universal (2,277+ Lanzamientos)",
        "description": "Se solucionó la limitación de 1,000 filas de el catálogo de canciones/la biblioteca musical mediante consultas por rangos (.range()), permitiendo que el Centro de Mando cargue y cuantifique la totalidad de los 2,277+ álbumes en el contador de métricas y en la tabla de administración."
      },
      {
        "type": "fix",
        "title": "Resolución Fidedigna de Canción Favorita en Reseñas",
        "description": "En la moderación de reseñas, las canciones favoritas que se guardaron como IDs de Spotify (como \"7oWkK4yK2saversiónqMtcPVXI\" en WILD de KATSEYE) ahora se resuelven y muestran con su nombre de pista real (\"Animal\"), integrando la lista de tracks del álbum y el diccionario de correspondencias conoimágenes integradas en alta calidado."
      },
      {
        "type": "feature",
        "title": "Paginación Completa en el Centro de Mando (AdminPanel)",
        "description": "Nuevo componente reutilizable de paginación con salto dinámico de página, botones con elipsis, selector de filas por página (\"Por pág\"), botones anterior/siguiente y contador de rango (Mostrando X - Y de Z). Se implementó en el Catálogo Universal (25/50/100 filas), en Moderación de Reseñas (10/20/50 filas), en Usuarios & Perfiles (10/20/50 filas), en el Pool Semanal y en la cuadrícula de Temporadas."
      },
      {
        "type": "fix",
        "title": "Sincronización de Conteo de Miembros de la Comunidad (21 Miembros)",
        "description": "Resolución de la disparidad entre los 21 perfiles registrados en la base de datos de la biblioteca musical y los 19 reviewers que se mostraban en la Landing Page y en la tarjeta de Reviewers Únicos. Se actualizó la función getGlobalStats() en la biblioteca musicalla plataformaent.js y las vistas de LandingPage y Reviews para priorizar el censo de perfiles registrados de la comunidad (21) bajo la denominación unificada \"Críticos & Miembros\"."
      }
    ]
  },
  {
    "version": "V.8.1",
    "title": "Nueva Tipografía Oficial Gabarito y Tarjetas de Reseña Mejoradas para Celular",
    "date": "2026-09-10",
    "sha": "HEAD",
    "tag": "Nueva Tipografía",
    "tagColor": "from-pink-500 via-rose-500 to-amber-500",
    "authorName": "Eugenio Turcott",
    "summary": "Musiclub estrena la elegante tipografía Gabarito en toda la web y actualiza sus logotipos oficiales, brindando una lectura más cómoda y una estética moderna en teléfonos móviles.",
    "changes": [
      {
        "type": "fix",
        "title": "Unificación Tipográfica Global con Gabarito",
        "description": "Corrección de clases residuales de \"Stack Sans Notch\" en el Catálogo de Álbumes, Pool Semanal, Panel de Administración y la sección de Estadísticas Detalladas de Perfil (Tier List Maker). La tipografía Gabarito ahora se aplica de forma homogénea y fidedigna en el 100% de las vistas."
      },
      {
        "type": "design",
        "title": "Nueva Plantilla de Review Story 9:16 Adaptada a Celulares",
        "description": "Rediseño completo del generador Canvas de Stories: distribución vertical con márgenes seguros adaptados para pantallas de smartphone (respetando la barra superior y el campo de comentarios inferior de Instagram/TikTok). Incluye carátula con resplandor ambiental, disco de vinilo 3D, badges glassmorphic de puntuación, canción favorita, pilares de evaluación y textos nítidos en Gabarito."
      },
      {
        "type": "feature",
        "title": "Experiencia Móvil Optimizada en Modal de Compartir",
        "description": "Chasis de vista previa responsivo con escalado automático para cualquier resolución de móvil y barra fija inferior (\"Sticky Bottom Bar\") en celular con botones directos para Compartir Nativo y Descargar Story HD en un solo toque."
      },
      {
        "type": "design",
        "title": "Actualización Universal de Logotipos Oficiales",
        "description": "Reemplazo del antiguo recurso provisional por el isotipo oficial de la corchea de Musiclub (/musiclub_logo_corchea.png) con fallback a /musiclub_logo_3.png en las imágenes generadas de Tier List, cabeceras interactivas, plantilla de Stories y metadatos SEO."
      }
    ]
  },
  {
    "version": "V.8.0",
    "title": "Gran Salto en Velocidad: Carga Instantánea de Páginas y Navegación Ultrarrápida",
    "date": "2026-09-10",
    "sha": "HEAD",
    "tag": "Velocidad Instantánea",
    "tagColor": "from-pink-500 via-purple-500 to-indigo-500",
    "authorName": "Eugenio Turcott",
    "summary": "Transformación completa en el motor de la plataforma para que Musiclub abra a la velocidad de la luz. Las páginas cargan al instante, los menús responden con total fluidez y la experiencia musical es más placentera.",
    "changes": [
      {
        "type": "feature",
        "title": "Arquitectura el motor de Musiclub 16 App Router con carga rápida e ISR",
        "description": "Transformación integral desde una SPA a una arquitectura híbrida de alto rendimiento impulsada por navegación instantánea. Cada página de álbum (/albumes/[slug]) y artista (/artista/[slug]) se genera en el servidor con ISR (revalidate de 1 hora), garantizando tiempos de respuesta ultrarrápidos y entrega de HTML pre-renderizado completo en el primer byte."
      },
      {
        "type": "feature",
        "title": "Indexación SEO Avanzada y ficha técnica para buscadores ficha técnica para buscadores Nativo",
        "description": "Generación en servidor de metadatos dinámicos (<title>, meta description, oficial URLs, tarjetas Open Graph con portadas oficiales de alta resolución) e inyección directa en el HTML inicial de scripts ficha técnica para buscadores estructurados (MusicAlbum, MusicGroup, valoraciones comunitarias y tracks con duración y numeración). Ahora validadores como validator.ficha técnica para buscadores y los rastreadores de Googlebot indexan el catálogo musical al 100% de forma inmediata."
      },
      {
        "type": "design",
        "title": "Nueva Identidad Tipográfica Universal: Gabarito",
        "description": "Adopción de la fuente Google Fonts \"Gabarito\" como la tipografía principal y universal de Musiclub. Su diseño geométrico, moderno y con gran legibilidad encaja a la perfección con la estética cyber-punk/neón de la plataforma, optimizada para carga sin parpadeo mediante next/font con display=swap."
      },
      {
        "type": "fix",
        "title": "Blindaje contra Mismatches de Hidratación en Autenticación",
        "description": "Resolución de discrepancias entre el servidor y el la plataformaente causadas por lecturas síncronas de la memoria de tu navegador en tu cuenta conectada, AppHeader y useNotifications. La sesión se hidrata de forma segura post-montaje, preservando la coherencia del pantalla y evitando caídas o advertencias en consola."
      },
      {
        "type": "performance",
        "title": "Generación Dinámica de guías para buscadores de internet con +4,300 URLs",
        "description": "Pipeline automatizado que compila e incluye más de 4,300 URLs indexables en public/guías para buscadores de internet.xml antes de cada compilación de producción, conectando todo el catálogo de lanzamientos directamente a Google Search Console."
      }
    ]
  },
  {
    "version": "V.7.9",
    "title": "Navegación Más Ágil, Fluida y Libre de Anuncios Molestos",
    "date": "2026-09-09",
    "sha": "HEAD",
    "tag": "Navegación Limpia",
    "tagColor": "from-amber-500 via-orange-500 to-red-500",
    "authorName": "Eugenio Turcott",
    "summary": "Aceleramos los tiempos de carga en toda la plataforma y limpiamos la experiencia de navegación para que disfrutes de la música sin interrupciones.",
    "changes": [
      {
        "type": "performance",
        "title": "Optimización Crítica de Veloimágenes integradas en alta calidadad de Carga y Rendimiento",
        "description": "Eliminación del cuello de botella que ralentizaba la web: supresión del bucle de microtareas del MutationObserver en el banner de anuncios, retiro del script síncrono bloqueante de Social Bar, purga de fuentes tipográficas en desuso en el head (dejando Figtree optimizado con display=swap) y migración de la regla CSS de fuentes hacia herencia limpia nativa, restaurando la veloimágenes integradas en alta calidadad de carga instantánea del sitio."
      },
      {
        "type": "fix",
        "title": "Desactivación Preventiva del Banner y Filtrado de Contenido",
        "description": "Desactivación temporal del banner publicitario en la Landing Page y Footer mientras se completan las exclusiones de categorías en la red publicitaria para erradicar anuncios para adultos (18+), citas/dating internacional, alertas engañosas de software y contenido no familiar, manteniendo un entorno 100% seguro, limpio y acorde a la comunidad de Musiclub."
      }
    ]
  },
  {
    "version": "V.7.8",
    "title": "Lectura Cómoda y Navegación 100% Limpia",
    "date": "2026-09-09",
    "sha": "HEAD",
    "tag": "Comodidad Visual",
    "tagColor": "from-emerald-500 via-teal-500 to-cyan-500",
    "authorName": "Eugenio Turcott",
    "summary": "Adoptamos una tipografía más suave y clara para la vista y eliminamos ventanas emergentes para que tu experiencia en el club sea tranquila y disfrutable.",
    "changes": [
      {
        "type": "improvement",
        "title": "Adopción Universal de Tipografía Figtree (Google Fonts)",
        "description": "Implementación de la fuente Figtree (pesos 300 a 900) como la tipografía única y universal para el 100% de la plataforma: encabezados principales, títulos h1-h6, subtítulos, texto corrido, botones, tablas, navegación y componentes interactivos, brindando una experiencia visual de máxima legibilidad, elegancia contemporánea y nitidez en cualquier resolución."
      },
      {
        "type": "fix",
        "title": "Erradicación Definitiva del Formato Popunder (Onla plataformack)",
        "description": "Retiro integral del script de anuncios Popunder para proteger la experiencia del usuario y evitar aperturas de ventanas indeseadas en el navegador. Se garantiza que todas las interacciones (búsquedas, la plataformacs en enlaces, botones o elementos de la interfaz) permanezcan exclusivamente dentro del flujo de la aplicación."
      }
    ]
  },
  {
    "version": "V.7.7",
    "title": "Máquina Gashapon Cinemática y Mejor Clasificación de Géneros Musicales",
    "date": "2026-09-09",
    "sha": "HEAD",
    "tag": "Gashapon Musical",
    "tagColor": "from-pink-500 via-purple-500 to-indigo-500",
    "authorName": "Eugenio Turcott",
    "summary": "Disfruta de una divertida máquina estilo arcade para descubrir discos al azar con efectos visuales emocionantes y un catálogo de música mejor organizado.",
    "changes": [
      {
        "type": "feature",
        "title": "Gaversiónpon Cinemático de Cápsulas a Pantalla Completa",
        "description": "Evolución visual del Gaversiónpon: apertura de cápsulas en un modal cinemático a pantalla completa con backdrop blur oscuro, modelado a gran escala, animaciones de flotación y apertura física, rayos dorados y renderizado centrado libre de recortes o desbordes superiores."
      },
      {
        "type": "improvement",
        "title": "Universalización del Gaversiónpon a Todo el Catálogo",
        "description": "Eliminación de la terminología de Ex-Pool y status individual en el Gaversiónpon: adaptación completa a la arquitectura de release_type (álbumes, singles y EPs), permitiendo que cualquier lanzamiento de la base de datos pueda ser obtenido en la Máquina Musical."
      },
      {
        "type": "feature",
        "title": "Monetización Estratégica con anuncios de apoyo (Modo Claro/Oscuro Blindado)",
        "description": "Integración cuidada de formatos oficiales de anuncios de apoyo (Native Banner colocado estratégicamente entre el Navbar y el Hero de la Landing, Social Bar y Smartlink de apoyo en footer). Incluye blindaje de alto contraste universal que fuerza texto blanco (#f8fafc) sin importar el tema claro/oscuro del dispositivo, MutationObserver reactivo y soporte de la opción onlyImages para modo solo imágenes."
      },
      {
        "type": "improvement",
        "title": "Auto-Sanación Continua de Metadatos (código oficial de lanzamiento & Géneros)",
        "description": "Creación de populateMissingcódigo oficial de lanzamientoAndGenres.mjs e integración en el cron de actualizaciones automáticas continuas (minutos 17 y 47 para evitar cuellos de botella). Consulta rate-limited (1.25s) a la biblioteca mundial de música con backoff exponencial y fallback a Deezer para poblar automáticamente identificadores código oficial de lanzamiento y etiquetas de géneros faltantes."
      },
      {
        "type": "fix",
        "title": "Sincronización de Métricas de Comunidad (Críticos & Reviewers)",
        "description": "Alineación del cálculo de usuarios entre la Landing Page (\"Críticos & Miembros\") y la sección de Reseñas (\"Reviewers Únicos\"). Ambos módulos y el servicio global consultan ahora a los 19 críticos activos que han publicado reseñas, eliminando discrepancias contra perfiles sin actividad."
      },
      {
        "type": "fix",
        "title": "Corrección de Salto Visual en Menú Desplegable de Comunidad",
        "description": "Estabilización de posición y transiciones CSS en el menú dropdown del AppHeader, eliminando el reacomodo tardío de layout al abrirse y garantizando una apertura fluida y perfectamente centrada."
      }
    ]
  },
  {
    "version": "V.7.6",
    "title": "Exploración Continua sin Interrupciones y Música Siempre Disponible en Deezer",
    "date": "2026-09-08",
    "sha": "HEAD",
    "tag": "Música sin Pausas",
    "tagColor": "from-rose-500 via-red-500 to-amber-500",
    "authorName": "Eugenio Turcott",
    "summary": "Garantizamos que puedas navegar y escuchar música de manera continua sin pausas ni pantallas de espera, añadiendo enlaces directos a Deezer para escuchar cada canción.",
    "changes": [
      {
        "type": "security",
        "title": "Tope Estricto de Espera Anti-Freeze en Retry-After",
        "description": "Detección y limitación de tiempos de espera en respuestas HTTP pantallas de espera a un máximo de 5 segundos. Si la el catálogo oficial de Spotify solicita pausas prolongadas (como penalizaciones de miles de segundos), el proceso cancela la espera a 0s y pausa Spotify para esa tanda, previniendo congelamientos indefinidos."
      },
      {
        "type": "feature",
        "title": "Fallback Automático e Instantáneo a la integración con Deezer",
        "description": "Implementación de getDeezerAlbumDetails en rutina automática: cuando Spotify entra en pantallas de espera y pausas de carga o no responde, el sistema conmuta en tiempo real a Deezer para obtener el tracklist oficial completo, duraciones en milisegundos y portada HD sin interrumpir la ejecución."
      },
      {
        "type": "improvement",
        "title": "Pacing Preventivo de Red (250ms)",
        "description": "Ampliación del intervalo entre consultas individuales de álbumes a 250ms, reduciendo la frecuencia en más del 50% y evitando la saturación de cuotas por ventana deslizante en las APIs externas."
      },
      {
        "type": "improvement",
        "title": "Persistencia Garantizada y Blindaje de Inserción",
        "description": "Aseguramiento de que cualquier lote de lanzamientos recolectado antes de una eventualidad de red se procese e inserte directamente en la biblioteca musical, protegiendo el avance del catálogo y actualizando el guías para buscadores de internet canónico."
      }
    ]
  },
  {
    "version": "V.7.5",
    "title": "Actualización Automática y Continua de la Biblioteca Musical",
    "date": "2026-09-08",
    "sha": "HEAD",
    "tag": "Catálogo Siempre Fresco",
    "tagColor": "from-blue-500 via-indigo-500 to-violet-500",
    "authorName": "Eugenio Turcott",
    "summary": "El catálogo de música ahora se actualiza solo en segundo plano, incorporando nuevos lanzamientos y álbumes clásicos para que siempre tengas música fresca para descubrir.",
    "changes": [
      {
        "type": "feature",
        "title": "Migración de Flujo en actualizaciones automáticas continuas a Smart Catalog Seeder",
        "description": "Sustitución definitiva del crawler secuencial de la biblioteca mundial de música por el motor inteligente de siembra en .github/workflows/hourly_la biblioteca mundial de música_ingest.yml, asegurando que cada 30 minutos se ingesten únicamente álbumes populares completos con portadas HD y enlaces oficiales de streaming."
      },
      {
        "type": "improvement",
        "title": "Selector Dinámico de Cuota en Actions (workflow_dispatch)",
        "description": "Inclusión de un parámetro interactivo \"target\" en actualizaciones automáticas continuas para permitir ejecuciones manuales desde la interfaz web de GitHub eligiendo la cantidad de álbumes a sembrar (50, 100, etc.), manteniendo un valor predeterminado de 50 en la ejecución periódica automatizada."
      },
      {
        "type": "improvement",
        "title": "Persistencia de Estado del Seeder en Git",
        "description": "Actualización de la rutina de versionado automático en Actions para mejoraear rutina automática en lugar del antiguo crawler_state.json, conservando el avance continuo de offsets, artistas y décadas sin repeticiones."
      },
      {
        "type": "improvement",
        "title": "Ping Canónico de Indexación",
        "description": "Notificación directa a los motores de búsqueda utilizando la URL canónica estricta https://www.musiclub.org/guías para buscadores de internet.xml para acelerar el rastreo de nuevos lanzamientos."
      }
    ]
  },
  {
    "version": "V.7.4",
    "title": "Crecimiento Inteligente del Catálogo: Novedades del Año, Tendencias y Grandes Clásicos",
    "date": "2026-09-08",
    "sha": "HEAD",
    "tag": "Colección Musical",
    "tagColor": "from-amber-500 via-orange-500 to-rose-500",
    "authorName": "Eugenio Turcott",
    "summary": "Incorporamos una selección balanceada de la mejor música: estrenos recientes, los álbumes más populares del momento y joyas de décadas pasadas con todas sus canciones completas.",
    "changes": [
      {
        "type": "feature",
        "title": "Motor de Siembra Inteligente (Smart Catalog Seeder)",
        "description": "Implementación de rutina automática que orquesta la ingesta de lanzamientos basada en demanda real: 65% novedades y estrenos de 2026, 20% artistas y discos de máxima relevancia y tendencia mundial, y 15% clásicos consagrados por década (70s, 80s, 90s, 2000s, 2010s y 2020s)."
      },
      {
        "type": "improvement",
        "title": "Filtro Estricto de Calidad y Álbumes Completos (Tracks >= 4)",
        "description": "Filtrado obligatorio que descarta sencillos promocionales de 1 a 3 temas, bootlegs, versiones de karaoke, tributos no oficiales y pistas instrumentales caseras, asegurando que cada nuevo registro en Musiclub sea una obra completa con tracklist íntegro, duraciones oficiales y portadas HD."
      },
      {
        "type": "security",
        "title": "Blindaje de Red: Timeouts de 8s, Pacing y Control de Tasa (pantallas de espera)",
        "description": "Incorporación de AbortSignal con timeouts estrictos de 8 segundos en todas las llamadas HTTP hacia Spotify y Deezer, pausas preventivas de 120ms entre peticiones, lectura de cabeceras Retry-After y reintentos exponenciales para garantizar estabilidad continua sin saturar las APIs."
      },
      {
        "type": "feature",
        "title": "Deduplicación Instantánea en Memoria a 0ms",
        "description": "Precarga ultrarrápida del catálogo existente desde la biblioteca musical en un set hash en memoria para evitar colisiones, sobreescrituras innecesarias o desperdicio de cuota de búsqueda."
      },
      {
        "type": "improvement",
        "title": "Comando la plataforma \"npm run seed\" y Conexión al Demonio Periódico",
        "description": "Nuevo comando directo en package.json (npm run seed -- --target=100 --guías para buscadores de internet) y modernización del demonio automático (rutina automática) para mantener la base de datos viva, actualizada y sincronizada cada 30 minutos."
      },
      {
        "type": "improvement",
        "title": "Crecimiento del Catálogo y Expansión del guías para buscadores de internet a 3,660+ URLs",
        "description": "Incorporación exitosa de más de 140 álbumes populares (Kendrick Lamar, Taylor Swift, Pink Floyd, Nirvana, Radiohead, The Weeknd, Dua Lipa, Rosalía, Drake, Bruno Mars, entre otros) elevando la base a 1,815 álbumes y actualizando public/guías para buscadores de internet.xml a 3,666 URLs canónicas indexables."
      }
    ]
  },
  {
    "version": "V.7.3",
    "title": "Dominio Oficial www.musiclub.org y Acceso Más Fácil desde Buscadores",
    "date": "2026-09-08",
    "sha": "HEAD",
    "tag": "Sitio Oficial",
    "tagColor": "from-emerald-500 via-teal-500 to-cyan-500",
    "authorName": "Eugenio Turcott",
    "summary": "Musiclub consolida su presencia oficial en internet bajo su dirección www.musiclub.org, facilitando que nuevos melómanos nos encuentren rápidamente en Google.",
    "changes": [
      {
        "type": "feature",
        "title": "Blindaje Canónico Universal y Normalización de URLs",
        "description": "Eliminación de etiquetas canónicas estáticas en public/index.html y creación de normalización automática en el componente central SEO.jsx para forzar siempre URLs absolutas con www y HTTPS, resolviendo el cuello de botella de \"Página con redirección\" y \"Descubierta: actualmente sin indexar\" en Google Search Console."
      },
      {
        "type": "improvement",
        "title": "Optimización de Metadatos y Rich Snippets para Búsquedas de Reviews",
        "description": "Reestructuración de títulos en AlbumDetail posicionando el nombre del álbum al inicio para consultas como \"{Álbum} Reviews\", metadescripciones dinámicas con puntuación promedio y cantidad de reseñas, y enriquecimiento de ficha técnica para buscadores ficha técnica para buscadores (MusicAlbum, MusicGroup, AggregateRating y Reviews individuales con itemReviewed) para estrellas doradas en Google."
      },
      {
        "type": "feature",
        "title": "Redirección 308 de dominio Vercel (vercel.json) y Doble Capa Defensiva",
        "description": "Configuración de vercel.json con reglas HTTP 308 permanentes para transferir toda la autoridad y tráfico de musiclub-albums.vercel.app y musiclub.org hacia https://www.musiclub.org, preservando el enrutamiento SPA y añadiendo un script de redirección instantánea en el la plataformaente."
      },
      {
        "type": "improvement",
        "title": "Regeneración Masiva de guías para buscadores de internet con 3,370+ URLs Indexables",
        "description": "Paginación exhaustiva en rutina automáticaías para buscadores de internet.js que indexa más de 1,600 álbumes de la base de datos de la biblioteca musical, artistas y rutas estáticas prioritarias incluyendo /portadas y /playlists bajo el dominio canónico oficial."
      },
      {
        "type": "improvement",
        "title": "Metadatos SEO en Vistas Secundarias",
        "description": "Implementación de componentes SEO dedicados con títulos y metadescripciones optimizadas en las páginas de Reseñas (/reviews), Leaderboard (/leaderboard), Playlists (/playlists), Recomendaciones (/recomendaciones) y Gaversiónpon Arcade (/gaversiónpon)."
      }
    ]
  },
  {
    "version": "V.7.2",
    "title": "Tu Música en Todas Partes: Enlaces Garantizados a Spotify, Apple Music, YouTube y Deezer",
    "date": "2026-09-07",
    "sha": "HEAD",
    "tag": "Enlaces Universales",
    "tagColor": "from-purple-500 via-fuchsia-500 to-indigo-500",
    "authorName": "Eugenio Turcott",
    "summary": "Ahora cada álbum del club cuenta con enlaces directos a las 4 plataformas de audio más populares, para que escuches tus discos en tu aplicación favorita con un solo clic.",
    "changes": [
      {
        "type": "feature",
        "title": "Resolución Universal de Deezer (other_link) en la Ingesta de Álbumes",
        "description": "Al registrar o calificar cualquier nuevo álbum desde el buscador global o explorador, el sistema ahora extrae enlaces de Deezer directamente desde las relaciones de la biblioteca mundial de música o genera un enlace canónico de búsqueda inteligente (https://www.deezer.com/search/...), asegurando que other_link nunca quede nulo."
      },
      {
        "type": "improvement",
        "title": "Botón de Deezer Siempre Activo en Álbumes Históricos",
        "description": "En AlbumDetail y HourlyRecommendedRelease, si un álbum existente en la base de datos no contaba previamente con other_link, la interfaz genera automáticamente en tiempo real el enlace de búsqueda de Deezer con el nombre del artista y álbum, garantizando que los 4 reproductores de streaming (Spotify, Apple Music, YouTube y Deezer) estén siempre 100% operativos."
      },
      {
        "type": "improvement",
        "title": "Optimización de Enlaces en createAlbum y Buscadores",
        "description": "Refuerzo en el la plataformaente de la biblioteca musical (createAlbum), HeaderAlbumSearch y AlbumSearch para normalizar y blindar la persistencia de los 4 enlaces de streaming sin penalizar la veloimágenes integradas en alta calidadad de respuesta ni requerir peticiones bloqueantes adicionales."
      }
    ]
  },
  {
    "version": "V.7.1",
    "title": "¡Califica tus Portadas de Discos Favoritas y Recibe Recomendaciones cada Hora!",
    "date": "2026-09-07",
    "sha": "v7.1",
    "tag": "Arte de Portadas",
    "tagColor": "from-amber-500 via-orange-500 to-rose-500",
    "authorName": "Eugenio Turcott",
    "summary": "Llega el calificador de arte de portadas: vota por las carátulas más hermosas de la música, descubre sugerencias musicales que cambian cada hora y disfruta de un menú más ordenado.",
    "changes": [
      {
        "type": "feature",
        "title": "Calificador y Explorador de Portadas de Álbumes (Cover Art Ratings)",
        "description": "Nuevo módulo dedicado en /portadas para evaluar el arte gráfico y visual de las portadas de discos (escala del 1 al 10 con medallas honoríficas de dirección de arte). Incluye etiquetado estético (Fotografía, Ilustración, Minimalista, Psicodélico, Surrealista, Cyberpunk, etc.), podio de mejores carátulas, filtros avanzados y vista modal de detalles visuales."
      },
      {
        "type": "feature",
        "title": "Lanzamiento Recomendado Cada Hora en la Landing Page",
        "description": "Sección dinámica en la página de inicio que rota determinísticamente un álbum del catálogo cada 60 minutos: exhibe su portada en alta definición, la reseña más elocuente de la comunidad, promedio ponderado, enlaces directos a las 4 plataformas de streaming y acceso instantáneo para calificar o debatir."
      },
      {
        "type": "fix",
        "title": "Blindaje Defensivo Crítico en Búsqueda y Detalle de Álbumes (Fix toFixed Crash)",
        "description": "Corrección definitiva al error de renderizado (\"TypeError: Cannot read properties of undefined (reading toFixed)\") que bloqueaba la interfaz al buscar y abrir lanzamientos no calificados o recién indexados. Incorporación de normalizeAlbumData en AlbumDetail, sanitización de preloadedAlbum en HeaderAlbumSearch y refuerzo preventivo en AlbumsCatalog, ReviewSystem y AdminPanel."
      },
      {
        "type": "improvement",
        "title": "Reorganización de la Navegación Superior (Menús Desplegables Agrupados)",
        "description": "La cabecera de la aplicación ahora cuenta con menús desplegables agrupados para \"Descubrir\" y \"Juegos / Dinámicas\", optimizando el espacio y facilitando el acceso rápido a Portadas, Gaversiónpon Machine, Tier Lists, Leaderboard y Catálogo tanto en escritorio como en dispositivos móviles."
      },
      {
        "type": "improvement",
        "title": "guías para buscadores de internet Dinámico Actualizado y Enriquecimiento de Metadatos SEO",
        "description": "Sincronización del generador de guías para buscadores de internet con más de 2,980 rutas indexables en producción, incorporando las nuevas URL canónicas de portadas (/portadas, /calificar-portadas, /portada/:slug) y optimizando el marcado estructurado ficha técnica para buscadores y OpenGraph."
      }
    ]
  },
  {
    "version": "V.7.0",
    "title": "Comunidad Más Viva: Reacciones y Comentarios en Reseñas, y Calificación Instantánea de Discos",
    "date": "2026-09-07",
    "sha": "17ac4cf",
    "tag": "Comunidad Musical",
    "tagColor": "from-fuchsia-600 via-pink-600 to-rose-500",
    "authorName": "Eugenio Turcott",
    "summary": "Interactúa con otros amantes de la música: reacciona a las opiniones de tus compañeros, comenta en hilos de conversación y califica álbumes al instante sin tiempos de espera.",
    "changes": [
      {
        "type": "feature",
        "title": "Interacciones Comunitarias: Reacciones estilo Facebook con Selector de Emojis",
        "description": "Los usuarios ahora pueden reaccionar a las reseñas de los álbumes mediante una barra de reacciones estilo Facebook (Me Gusta, Me Encanta, Me Divierte, Me Sorprende, Me Entristece y No Me Gusta / Dislike) o seleccionar cualquier emoji personalizado a través de un panel interactivo al estilo WhatsApp, con recuentos agrupados en tiempo real y persistencia optimizada."
      },
      {
        "type": "feature",
        "title": "Sistema de Comentarios y Discusión en Reseñas",
        "description": "Integración de hilos de comentarios para cada reseña publicada: permite iniciar debates musicales, responder directamente a otros miembros del club, visualizar avatares de perfil con enlaces interactivos y moderar comentarios propios o como administrador."
      },
      {
        "type": "feature",
        "title": "Rediseño de Perfiles en Leaderboard estilo \"Mi Perfil\"",
        "description": "Al hacer la plataformac en cualquier miembro desde el Leaderboard o listados comunitarios, se abre un perfil enriqueimágenes integradas en alta calidado idéntico a la experiencia de \"Mi Perfil\": portada, biografía, insignias de gamificación (rango, nivel, reputación), estadísticas de calificaciones y acceso a sus álbumes favoritos."
      },
      {
        "type": "improvement",
        "title": "Optimización Extrema de Latencia al Calificar Nuevos Álbumes (0 ms & <100 ms)",
        "description": "Eliminación del cuello de botella de más de 30 segundos al buscar y pulsar \"Calificar\": incorporación de Circuit Breaker y cooldown automático de 60s ante saturaciones (HTTP 503) de la biblioteca mundial de música, timeouts estrictos de 2.5s con AbortController, endpoint granular getAlbumWithFullStats(slug) que previene la descarga masiva de los 1,421 álbumes, y renderizado visual instantáneo con preloadedAlbum en React Router."
      },
      {
        "type": "improvement",
        "title": "Depuración de Pestañas en Mi Perfil",
        "description": "Se eliminó definitivamente la sección \"Por Calificar\" de la vista de perfil de usuario, manteniendo una interfaz más limpia, ágil y enfocada exclusivamente en el contenido y reseñas evaluadas."
      },
      {
        "type": "fix",
        "title": "Corrección Visual en Modales de Compartir y Story Canvas (Threads, Snapchat y Layout)",
        "description": "Actualización de los isotipos vectoriales oficiales de Threads y Snapchat en el modal de compartir review y Tier List. Corrección del margen superior del overlay para cubrir el 100% del viewport sin transparencias indeseadas, y ajuste al renderizado de canciones con títulos extensos en \"Tracks Destacados\" para evitar desbordamientos visuales."
      },
      {
        "type": "fix",
        "title": "Resiliencia CORS en Portadas Externas y Normalización de Estadísticas en Reviews",
        "description": "Soporte de proxies CORS de respaldo para evitar bloqueos al generar las imágenes descargables de reviews con imágenes alojadas en CDNs externos. Corrección y nitidez en el contador global de \"Álbumes Evaluados\" dentro de la sección de Reseñas."
      }
    ]
  },
  {
    "version": "V.6.7",
    "title": "Catálogo Musical Independiente y Mayor Claridad en el Historial de Mejoras",
    "date": "2026-09-04",
    "sha": "HEAD",
    "tag": "Biblioteca Musical",
    "tagColor": "from-emerald-500 via-teal-500 to-cyan-500",
    "authorName": "Eugenio Turcott",
    "summary": "Mejoramos la organización interna de los álbumes para que cualquier miembro pueda reseñar libremente sin dependencias, con un registro de novedades más limpio y fácil de leer.",
    "changes": [
      {
        "type": "refactor",
        "title": "Desacoplamiento Canónico de user_id en la Tabla albums",
        "description": "Se preparó y ejecutó la migración la base de datos para eliminar la columna user_id y la restricción albums_user_id_fkey en la biblioteca del club. Las nominaciones, autoría y estados activos del club quedan centralizados exclusivamente en la tabla pool_entries."
      },
      {
        "type": "fix",
        "title": "Refactorización del Sistema de Notificaciones Comunitarias",
        "description": "Ajuste en useNotifications.js para obtener las reseñas de álbumes propuestos por el usuario a través de pool_entries en lugar de albums.user_id, previniendo excepciones la base de datos de columna inexistente y reflejando con exactitud las nominaciones activas."
      },
      {
        "type": "improvement",
        "title": "Limpieza de Servicios y Mapeos de Estado (useAlbums, poolService, syncPoolGraduates)",
        "description": "Eliminación del campo obsoleto user_id en las transformaciones de useAlbums, la biblioteca musicalla plataformaent y poolService, así como en los scripts de sincronización de álbumes graduados."
      },
      {
        "type": "feature",
        "title": "Filtro Anti-Ruido en Patch Notes (Exclusión de Bots de automatización continua y mejora de Merge)",
        "description": "Integración de un filtro dual en patchNotesData.js y PatchNotes.jsx que oculta automáticamente mejora de github-actions[bot], tareas de ingesta horaria, tags [skip ci], mejora de merge (Merge branch...) y líneas generadas por conflictos de Git (# Conflicts:)."
      },
      {
        "type": "improvement",
        "title": "Motor de Ordenamiento Semántico y Cronológico de Versiones",
        "description": "Nuevo algoritmo de ordenamiento descendente por fecha y versión semántica (Major.Minor.Patch) que combina armónicamente los mejora en vivo de la API de GitHub con las notas de versión curadas de Musiclub."
      }
    ]
  },
  {
    "version": "V.6.6",
    "title": "Buscador de Álbumes Más Rápido y Enlaces a Tus 4 Plataformas Favoritas",
    "date": "2026-09-04",
    "sha": "HEAD",
    "tag": "Búsqueda Rápida",
    "tagColor": "from-violet-500 via-fuchsia-500 to-rose-500",
    "authorName": "Eugenio Turcott",
    "summary": "Busca cualquier álbum con rapidez y accede al instante en Deezer, Apple Music, YouTube Music y Spotify, con datos y portadas que se renuevan constantemente.",
    "changes": [
      {
        "type": "feature",
        "title": "Buscador Musical Híbrido, Invisible y Silencioso",
        "description": "Búsqueda en tiempo real a través de APIs de streaming que guarda directamente la ficha del álbum con metadatos canónicos de la biblioteca mundial de música (código oficial de lanzamiento, tracks, sello, año y formato) y carátulas HD, ocultando de forma transparente cualquier mención a proveedores externos en la interfaz de usuario."
      },
      {
        "type": "feature",
        "title": "Soporte de 4 Plataformas de Streaming y Logos Vectoriales Oficiales",
        "description": "Componente global de logos vectoriales (Spotify, Apple Music, YouTube y Deezer) integrado de extremo a extremo en la ficha del lanzamiento (AlbumDetail), Panel de Administración, Buzón de Canciones, Catálogo de Playlists y Recomendaciones."
      },
      {
        "type": "improvement",
        "title": "Pipeline de Ingesta Automática cada 30 Minutos con Pacing y Timeouts",
        "description": "Se actualizó la frecuencia del cron y workflow a 30 minutos, procesando lotes de 50 álbumes con portadas HD (1000x1000) y pausas de seguridad entre llamadas a APIs para evitar bloqueos por pantallas de espera y pausas de carga."
      },
      {
        "type": "fix",
        "title": "Enriquecimiento Retroactivo de los 262 Lanzamientos en Base de Datos",
        "description": "Se procesó el 100% de los álbumes en la biblioteca musical para completar enlaces a Deezer (other_link), Apple Music, YouTube, verificación Spotify en true y resolución de código oficial de lanzamientos canónicos."
      }
    ]
  },
  {
    "version": "V.6.5",
    "title": "Exploración Cómoda de Grandes Colecciones y Listas Completas de Canciones",
    "date": "2026-09-03",
    "sha": "HEAD",
    "tag": "Grandes Colecciones",
    "tagColor": "from-pink-500 via-rose-500 to-amber-500",
    "authorName": "Eugenio Turcott",
    "summary": "Navega fluidamente por catálogos con cientos de álbumes y reseñas, garantizando que cada disco muestre su lista completa de canciones sin fallas de carga.",
    "changes": [
      {
        "type": "fix",
        "title": "Depuración de Álbumes Fantasma y Restauración de Estadísticas Globales",
        "description": "Se eliminaron con éxito los 1,009 registros vacíos generados sin canciones en la biblioteca musical, reajustando la base de datos a 161 lanzamientos legítimos del club y recalculando de inmediato los contadores del Catálogo (Total Lanzamientos, Total Reseñas, Mejor Calificado y Promedio Global)."
      },
      {
        "type": "fix",
        "title": "Corrección de \"Álbum / Artista\" en Mi Perfil (Mis Reviews)",
        "description": "Ajuste en UserProfile.jsx para enriquecer las reseñas utilizando la relación directa review.albums / review.album cuando el álbum no se encuentre precargado en el mapa local. Las reviews personales ahora muestran siempre el título, artista, portada y canciones reales."
      },
      {
        "type": "fix",
        "title": "Paginación de Consultas la biblioteca musical (Superación del Límite de 1,000 Filas)",
        "description": "Se implementó paginación automática mediante bloques de 1,000 filas (.range()) en getAllAlbumsWithFullStats y en el hook useAlbums. Esto previene que catálogos extensos oculten u omitan los álbumes con reseñas y nominaciones existentes."
      },
      {
        "type": "improvement",
        "title": "Eliminación del Bucle Agresivo de Años en Catálogo (Fin de Errores pantallas de espera y 403 CORS)",
        "description": "Se reestructuró la resolución en segundo plano de años de lanzamiento en AlbumsCatalog.jsx, limitándola a un máximo de 2 elementos por sesión con retardo espaciado de 2 segundos. Se erradican por completo las alertas de cuota excedida (Spotify pantallas de espera) y los bloqueos 403 Forbidden / CORS en Apple Music."
      },
      {
        "type": "feature",
        "title": "Garantía de Canciones en Creación de Álbumes e Ingesta Controlada",
        "description": "Tanto HeaderAlbumSearch como la biblioteca musicalService.createAlbum cuentan ahora con extracción en cascada de tracklists (Spotify -> la biblioteca mundial de música -> iTunes) para asegurar que ningún álbum se cree con canciones vacías ([]). Asimismo, el script de ingesta por lotes y su workflow de actualizaciones automáticas continuas se calibraron a 25 lanzamientos verificados con tracklists completos y filtrado estricto."
      },
      {
        "type": "feature",
        "title": "Paginación Dinámica en \"Mis Reviews\" (Mi Perfil)",
        "description": "Se incorporó paginación interactiva en la pestaña de Mis Reviews de UserProfile.jsx con selector personalizable de elementos por página (10, 20 o 50 reviews), botones de avance/retroceso rápido y desplazamiento suave automático directo al inicio del listado."
      }
    ]
  },
  {
    "version": "V.6.4",
    "title": "Notificaciones del Ganador del Pool y Álbumes Graduados con Honores",
    "date": "2026-09-03",
    "sha": "HEAD",
    "tag": "Pool Semanal",
    "tagColor": "from-emerald-500 via-teal-500 to-cyan-500",
    "authorName": "Eugenio Turcott",
    "summary": "Avisos claros de cada disco elegido por la comunidad para escuchar en la semana y recopilación de los 21 álbumes que ya han culminado su semana oficial en el club.",
    "changes": [
      {
        "type": "fix",
        "title": "Corrección de Notificaciones Globales de Álbum Ganador",
        "description": "Ajuste en la biblioteca musicalService.getCurrentWinner() para consultar exclusivamente la tabla pool_entries por status = \"GANADOR\" en lugar de basarse en reviews_enabled de la tabla albums. Esto elimina las notificaciones erróneas generadas tras la ingesta masiva de álbumes externos y garantiza que solo se anuncie el disco ganador oficial de la semana del club."
      },
      {
        "type": "feature",
        "title": "Sincronización y Graduación de 21 Álbumes Históricos en pool_entries",
        "description": "Comprobación, normalización y registro completo en pool_entries de los 21 álbumes históricos del club (incluyendo Weyes Blood, Judeline, Madonna, Little Jesus, Knocked Loose, Todos mueren en abril, Ashe, Serú Girán, Sampha, DANNA, Silvana Estrada, Tango Astral, Sade y Jane Remover). Los álbumes que no figuraban en el pool fueron integrados como GRADUADOS con sus respectivos campos de autor (nominated_by, user_id, email) y temporada activa."
      },
      {
        "type": "improvement",
        "title": "Buscador y Crawler Musical Resiliente con Fallback Multi-Tier",
        "description": "Incorporación de un Circuit Breaker inteligente en spotifyApi.js que conmuta fluidamente a iTunes Search API y Deezer cuando la el catálogo oficial de Spotify devuelve pantallas de espera (pantallas de espera y pausas de carga). Resolución de portadas HD de hasta 1000x1000, soporte de tracks completo, validación de cabeceras HEAD en Cover Art Archive para evitar imágenes rotas (404) y concatenación precisa de artistas colaboradores con join phrases en la ingesta de la biblioteca mundial de música."
      },
      {
        "type": "improvement",
        "title": "Eliminación Integral de LoadingOverlay y Rediseño Hero Institucional",
        "description": "Limpieza y desacoplamiento de componentes de carga invasivos (LoadingOverlay) en todas las vistas de la aplicación, sustituyéndolos por transiciones fluidas de skeleton y adaptando las páginas de FAQ, Privaimágenes integradas en alta calidadad y Términos a la estética visual moderna y metadatos SEO implementados en Patch Notes."
      }
    ]
  },
  {
    "version": "V.6.3",
    "title": "Mejor Presencia en Google y Mayor Estabilidad en la Plataforma",
    "date": "2026-09-03",
    "sha": "HEAD",
    "tag": "Estabilidad y Presencia",
    "tagColor": "from-cyan-500 via-blue-500 to-indigo-500",
    "authorName": "Eugenio Turcott",
    "summary": "Ajustes para que la página sea más fácil de encontrar en internet y funcione con total solidez para todos los visitantes.",
    "changes": [
      {
        "type": "feature",
        "title": "Meta Description y Metadatos Globales SEO en index.html",
        "description": "Incorporación de meta description oficial, palabras clave, oficial URL y etiquetas Open Graph y Twitter Cards directamente en index.html para una indexación inmediata y previsualizaciones enriqueimágenes integradas en alta calidadas en motores de búsqueda (Google, Bing) y redes sociales."
      },
      {
        "type": "fix",
        "title": "Actualización de actualizaciones automáticas continuas a servidores de alta veloimágenes integradas en alta calidadad",
        "description": "Actualización del sistema automático en el flujo hourly_la biblioteca mundial de música_ingest.yml a servidores de alta veloimágenes integradas en alta calidadad, satisfaciendo los nuevos requerimientos nativos de @la biblioteca musical/la biblioteca musical-js."
      },
      {
        "type": "fix",
        "title": "Blindaje WebSocket y Sesión Ligera en Scripts la plataforma",
        "description": "Implementación de polyfill de WebSocket e inicialización auth.persistSession: false en hourlyla biblioteca mundial de músicaIngestion.mjs, generate-guías para buscadores de internet.js y enrichMissingla biblioteca mundial de música.mjs, garantizando ejecución sin fallos en cualquier entorno de Node."
      }
    ]
  },
  {
    "version": "V.6.2",
    "title": "Llegada Masiva de Álbumes con Portadas Oficiales en Alta Calidad",
    "date": "2026-09-03",
    "sha": "HEAD",
    "tag": "Catálogo Masivo",
    "tagColor": "from-pink-500 via-purple-500 to-cyan-400",
    "authorName": "Eugenio Turcott",
    "summary": "El club se llena de música: miles de discos añadidos automáticamente con sus portadas oficiales en máxima definición y fichas técnicas completas.",
    "changes": [
      {
        "type": "feature",
        "title": "Arquitectura Híbrida: Portadas Spotify HD + Metadatos Canónicos de la biblioteca mundial de música",
        "description": "Integración transparente e invisible en el flujo de creación de álbumes (createAlbum en la biblioteca musicalla plataformaent.js y enrichAlbumWithla biblioteca mundial de música en la biblioteca mundial de músicaService.js). Al añadir cualquier lanzamiento, la carátula oficial de alta resolución se extrae y preserva siempre desde el CDN de Spotify (i.scdn.co), mientras que el código oficial de lanzamiento canónico, formato normalizado (ALBUM, EP, SENCILLO, COMPILACION, etc.), fecha y año oficial, géneros, discográfica, país, código de barras y listado de pistas se resuelven automáticamente desde la biblioteca mundial de música."
      },
      {
        "type": "feature",
        "title": "Ingesta Horaria Automatizada de 1,000 Álbumes desde la biblioteca mundial de música",
        "description": "Motor de ingesta por lotes (rutina automática biblioteca mundial de músicaIngestion.mjs) que descarga 1,000 nuevos lanzamientos oficiales por hora en bloques de 100, consulta la el catálogo oficial de Spotify para asociar carátulas oficiales en alta calidad y realiza upsert masivo en la biblioteca musical (public.albums) con control de duplicados y cursor persistente en rutina automática"
      },
      {
        "type": "feature",
        "title": "Automatización 24/7 en la Nube con actualizaciones automáticas continuas",
        "description": "Workflow en .github/workflows/hourly_la biblioteca mundial de música_ingest.yml con disparador cron horario (0 * * * *), permisos de escritura para auto-mejora de guías para buscadores de internet y estado del crawler, y notificación instantánea (ping) a motores de búsqueda."
      },
      {
        "type": "improvement",
        "title": "guías para buscadores de internet Dinámico Paginado y Detección Automática para Google",
        "description": "Actualización de rutina automáticaías para buscadores de internet.js con paginación exhaustiva sobre la base de datos de la biblioteca musical (superando el límite de 1,000 filas de el catálogo de canciones) y arquitectura de partición para más de 45,000 URLs con guías para buscadores de internetindex. El guías para buscadores de internet se regenera automáticamente al finalizar cada lote de ingesta para indexación inmediata por Googlebot."
      },
      {
        "type": "improvement",
        "title": "Ajuste de Rastreo en guía para motores de búsqueda",
        "description": "Inclusión de reglas de rastreo explícitas en public/guía para motores de búsqueda para /eps/, /sencillos/, /compilaciones/ y /remixes/, maximizando la cobertura SEO de todos los formatos del catálogo."
      },
      {
        "type": "fix",
        "title": "Blindaje de Traducción en DNA Musical y Espera de Hidratación",
        "description": "Aislamiento estricto (translate=\"no\") en artistas y miembros del club dentro del componente de Recomendaciones, evitando que traductores automáticos alteren nombres propios, y ajuste del temporizador de traducción a 2 segundos en cambios de página y recargas."
      },
      {
        "type": "fix",
        "title": "Sincronización de Avatar de Autor en Reviews Comunitarias",
        "description": "Corrección de sincronización de reviewer_avatar en la tabla reviews, integrando trigger la base de datos de respaldo y fallback visual robusto para garantizar la visualización de avatares en todas las reseñas."
      }
    ]
  },
  {
    "version": "V.6.1",
    "title": "Sostenibilidad de la Plataforma para Seguir Creciendo Juntos",
    "date": "2026-09-03",
    "sha": "HEAD",
    "tag": "Mantenimiento del Club",
    "tagColor": "from-pink-500 via-purple-500 to-cyan-400",
    "authorName": "Eugenio Turcott",
    "summary": "Integración de espacios publicitarios respetuosos para apoyar el mantenimiento de los servidores del club sin afectar tu experiencia de navegación.",
    "changes": [
      {
        "type": "feature",
        "title": "Tag de Anuncios de anuncios de sostenimiento",
        "description": "Incorporación del tag de anuncios de anuncios de sostenimiento en el archivo index.html para permitir la monetización de la plataforma a través de publiimágenes integradas en alta calidadad."
      }
    ]
  },
  {
    "version": "V.6.0",
    "title": "Portadas en Alta Definición, Disco de Vinilo Interactivo y Nuevas Vistas Musicales",
    "date": "2026-09-01",
    "sha": "HEAD",
    "tag": "Vinilo y Portadas HD",
    "tagColor": "from-pink-500 via-purple-500 to-cyan-400",
    "authorName": "Eugenio Turcott",
    "summary": "Una experiencia visual cautivadora: disfruta de un disco de vinilo interactivo, portadas en calidad de estudio y una mejor distinción entre sencillos, EPs y álbumes de larga duración.",
    "changes": [
      {
        "type": "feature",
        "title": "Enrutamiento Semántico y Breadcrumbs por Formato de Release (/catalogo, /eps, /sencillos, /remixes, /compilaciones, /albumes)",
        "description": "Migración de la ruta general a /catalogo y diferenciación de URLs dinámicas para cada tipo de lanzamiento según su formato: /eps/:slug (e.g. /eps/FIRE-ON-MARZZ), /sencillos/:slug, /remixes/:slug, /compilaciones/:slug y /albumes/:slug. Las fichas técnicas ahora muestran breadcrumbs dinámicos contextualizados con el formato exacto del disco (ej. Inicio / EPs / FIRE ON MARZZ)."
      },
      {
        "type": "feature",
        "title": "Portadas de Alta Definición y Renderizado Ultrarrápido vía portadas en alta definición de Spotify",
        "description": "Integración directa con el CDN oficial de Spotify (i.scdn.co) para todas las portadas de la discografía, pool semanal, catálogo y perfiles, logrando tiempos de carga inmediatos y consistencia visual uniforme en todas las resoluciones."
      },
      {
        "type": "improvement",
        "title": "Vinilo Interactivo en Hero con Microinteracción Invertida",
        "description": "Alineación y centrado del disco de vinilo sobre la portada en el Hero interactivo. Se perfeccionó el comportamiento de animación para responder exclusivamente al cursor sobre el vinilo, permitiendo que el hover deslice e inserte el vinilo suavemente dentro de su funda."
      },
      {
        "type": "feature",
        "title": "Blindaje Estricto de Traducción Lingüística en Entidades Musicales y Miembros",
        "description": "Protección universal con translate=\"no\" y clases semánticas (.notranslate, .music-title, .artist-name, .username-tag, .track-name) respaldada por un MutationObserver en tiempo real. Garantiza que los nombres de lanzamientos, artistas, canciones evaluadas y miembros nunca sean alterados por Google Translate ni traductores de navegador, mientras que el resto de la interfaz y reseñas se traducen fluidamente."
      },
      {
        "type": "improvement",
        "title": "guías para buscadores de internet Dinámico con 554 URLs Canónicas y Pipeline Automatizado",
        "description": "Actualización del generador rutina automáticaías para buscadores de internet.js para clasificar automáticamente las 554 rutas de lanzamientos de la plataforma de acuerdo con su tipo de formato (/eps/..., /sencillos/..., etc.) y regeneración automática antes de cada compilación de producción."
      }
    ]
  },
  {
    "version": "V.5.9",
    "title": "Musiclub para Todo el Mundo: Soporte en 10 Idiomas con Nombres Musicales Intactos",
    "date": "2026-08-31",
    "sha": "HEAD",
    "tag": "Idiomas del Mundo",
    "tagColor": "from-purple-500 via-pink-500 to-cyan-400",
    "authorName": "Eugenio Turcott",
    "summary": "La plataforma ahora habla tu idioma: traduce la interfaz a 10 idiomas distintos manteniendo siempre los nombres de canciones y artistas en su lengua original, con una nueva pantalla de página no encontrada.",
    "changes": [
      {
        "type": "feature",
        "title": "Traductor Multi-Idioma Global en Tiempo Real",
        "description": "Integración de LanguageSelector en el Header y Footer con soporte para 10 idiomas (Español, Inglés, Portugués, Francés, Alemán, Italiano, Japonés, Coreano, Chino y Ruso). Traduce al instante la plataforma completa con diseño neón personalizado, detección de idioma y persistencia."
      },
      {
        "type": "feature",
        "title": "Aislamiento Inteligente de Metadatos Musicales y Usuarios",
        "description": "Implementación de protecciones granulares (translate=\"no\" y .notranslate) en títulos de álbumes (e.g. Marchita, Mon Laferte Vol. 1), artistas, nombres de canciones y nombres de usuarios en podios, cuadrículas, catálogo y reseñas, permitiendo traducir las etiquetas de interfaz (\"Añadido por:\", \"canciones\", \"Ganador\", \"reviews\") sin alterar los nombres propios originales."
      },
      {
        "type": "feature",
        "title": "Página 404 \"Pista Fuera de Órbita\" & Enrutamiento Universal",
        "description": "Diseño interactivo con estética visual cyberpunk/neón de Musiclub, animación de disco de vinilo en rotación holográfica, accesos rápidos (Inicio, Álbumes, Leaderboard, Gaversiónpon) y enrutamiento catch-all universal (* y /404)."
      },
      {
        "type": "improvement",
        "title": "Archivo guía para motores de búsqueda Estandarizado para musiclub.org",
        "description": "Generación del archivo guía para motores de búsqueda en public/ configurando rastreo universal para Googlebot y buscadores internacionales, protección de rutas privadas y referencia al guías para buscadores de internet.xml canónico."
      },
      {
        "type": "fix",
        "title": "Corrección de Repetición Visual del Fondo",
        "description": "Ajuste en la capa del fondo de la aplicación (fixed inset-0 con background-repeat: no-repeat y cover) eliminando el efecto de mosaico y corte en scrolls largos y pantallas de alta resolución."
      }
    ]
  },
  {
    "version": "V.5.8",
    "title": "Ajustes y Estabilidad en el Nuevo Dominio Oficial musiclub.org",
    "date": "2026-08-31",
    "sha": "HEAD",
    "tag": "Hogar Oficial",
    "tagColor": "from-purple-500 via-pink-500 to-cyan-400",
    "authorName": "Eugenio Turcott",
    "summary": "Afinación de detalles internos para asegurar que todo funcione a la perfección en nuestra nueva dirección oficial musiclub.org.",
    "changes": [
      {
        "type": "improvement",
        "title": "Ajustes de Compatibilidad con musiclub.org",
        "description": "Modificaciones en los archivos de configuración y rutas de la aplicación para asegurar la compatibilidad total con el nuevo dominio musiclub.org y la resolución correcta de URLs en entornos locales y de previsualización."
      }
    ]
  },
  {
    "version": "V.5.7",
    "title": "Catálogo en Crecimiento Continuo con Búsqueda Instantánea de Discos",
    "date": "2026-08-31",
    "sha": "4b25e4e",
    "tag": "Búsqueda Instantánea",
    "tagColor": "from-rose-500 via-pink-500 to-cyan-400",
    "authorName": "Eugenio Turcott",
    "summary": "Encuentra cualquier álbum al momento con portadas y datos oficiales, haciendo que Musiclub sea más visible y accesible para nuevos miembros en la web.",
    "changes": [
      {
        "type": "feature",
        "title": "Resolución On-Demand de Álbumes con Spotify & Programmatic SEO",
        "description": "Capaimágenes integradas en alta calidadad para navegar y consultar cualquier álbum del mundo por su URL (e.g. /albumes/sour). Si el disco no existe en la base de datos de Musiclub, el sistema lo resuelve en milisegundos desde Spotify con su portada HD, tracklist oficial y metadatos, y lo registra automáticamente en la biblioteca musical en cuanto un usuario lo califica."
      },
      {
        "type": "feature",
        "title": "Curaduría de Álbumes Populares & guías para buscadores de internet Expandido a 540+ URLs",
        "description": "Incorporación de popularMusicData.js con los discos y artistas más emblemáticos de la música global y actualización del guías para buscadores de internet.xml a más de 540 URLs canónicas para indexación masiva en Google."
      },
      {
        "type": "improvement",
        "title": "Auto-Registro en Base de Datos al Calificar",
        "description": "Optimización en ReviewSystem.jsx para registrar álbumes resueltos on-demand de forma automática e inmediata en la biblioteca musical al momento de emitir la primera calificación."
      }
    ]
  },
  {
    "version": "V.5.6",
    "title": "Estreno del Dominio Oficial musiclub.org y Pie de Página Global",
    "date": "2026-08-31",
    "sha": "36bf50e",
    "tag": "Gran Estreno",
    "tagColor": "from-rose-500 via-pink-500 to-cyan-400",
    "authorName": "Eugenio Turcott",
    "summary": "Celebramos la llegada a nuestra casa definitiva musiclub.org con un pie de página renovado, inicio de sesión fluido con Google y navegación optimizada.",
    "changes": [
      {
        "type": "feature",
        "title": "Lanzamiento del dominio Oficial musiclub.org & guías para buscadores de internet",
        "description": "Migración completa de la plataforma hacia su dominio propio https://musiclub.org, incluyendo guías para buscadores de internet.xml regenerado con más de 250 rutas canónicas indexables, guía para motores de búsqueda actualizado y metaetiquetas OpenGraph/SEO oficiales."
      },
      {
        "type": "feature",
        "title": "Footer Global Universal en Todas las Páginas",
        "description": "Incorporación del componente Footer universal con enlaces rápidos, navegación por secciones, créditos, copyright y accesos legales en el 100% de las vistas (Inicio, Álbumes, Detalle de Álbum, Artistas, Leaderboard, Playlists, Reviews, Recomendaciones, Perfil, Configuración, Gaversiónpon, Patch Notes, FAQ, Privaimágenes integradas en alta calidadad, Términos y Panel Admin)."
      },
      {
        "type": "improvement",
        "title": "Redirección Dinámica de Autenticación con Google (OAuth)",
        "description": "Actualización del flujo de inicio de sesión en tu cuenta conectada.js para resolver de forma automática y transparente la URL de retorno (window.location.origin) en el nuevo dominio musiclub.org, preservando al mismo tiempo la compatibilidad en entornos locales y de previsualización."
      },
      {
        "type": "fix",
        "title": "Depuración y Optimización de el catálogo oficial de Spotify (Error 403)",
        "description": "Eliminación de llamadas directas y obsoletas a top-tracks restringidas por los nuevos tokens de la plataformaente de Spotify, optimizando la carga de discografía del artista de forma fluida y sin advertencias en consola."
      },
      {
        "type": "fix",
        "title": "Corrección de Margen Superior en Vista de Artista",
        "description": "Reestructuración del componente SEO y Header en ArtistDetail.jsx, eliminando el espaciado superior no deseado generado por las utilidades de diseño para que coinimágenes integradas en alta calidada perfectamente con el resto de la aplicación."
      }
    ]
  },
  {
    "version": "V.5.5",
    "title": "Páginas Oficiales de Artistas, Discografías Completas y Edición de Perfil",
    "date": "2026-08-28",
    "sha": "d19af4e",
    "tag": "Discografías de Artistas",
    "tagColor": "from-pink-500 via-rose-500 to-amber-500",
    "authorName": "Eugenio Turcott",
    "summary": "Explora la discografía completa de tus artistas favoritos con páginas dedicadas, personaliza los datos de tu perfil y presume cuántas reseñas has compartido en el podio del club.",
    "changes": [
      {
        "type": "feature",
        "title": "Página de Perfil de Artista y Discografía Spotify Completa",
        "description": "Nueva vista dedicada (/artista/:artistName) con navegación por pestañas (Todos, Álbumes, EPs, Sencillos y Compilaciones), contadores dinámicos, año de lanzamiento, géneros musicales oficiales y filtros rápidos de lanzamientos."
      },
      {
        "type": "feature",
        "title": "Schema SEO de Reviews e Indexación para Google (ficha técnica para buscadores)",
        "description": "Implementación de datos estructurados ficha técnica para buscadores para MusicAlbum con aggregateRating, reviewCount, ratingValue y reviews detalladas de la comunidad para resultados enriqueimágenes integradas en alta calidados (Rich Snippets) en Google Search estilo Album of the Year."
      },
      {
        "type": "feature",
        "title": "Edición de Reviews Directa desde \"Mi Perfil\"",
        "description": "Capaimágenes integradas en alta calidadad para editar calificaciones, reseñas y notas de canciones directamente desde la sección \"Mis Reviews\" en el perfil de usuario con una interfaz modal limpia y sin elementos distractores."
      },
      {
        "type": "improvement",
        "title": "Contador de Reviews en Tarjetas Traseras del Podio y Carrusel",
        "description": "En el podio de Rankings & Estadísticas de la pantalla principal, las tarjetas traseras (flip 3D) de los puestos #1, #2 y #3, así como las del carrusel (#4 al #10), ahora muestran el total de reseñas de la comunidad (🎧 X reviews)."
      },
      {
        "type": "improvement",
        "title": "Homogeneización del Ancho Global y Header",
        "description": "Estandarización del ancho de contenedor (max-w-7xl) en todas las vistas (Configuración, Catálogo, Perfiles, etc.) para mantener un espaciado idéntico y evitar menús apeñuscados en el Header."
      },
      {
        "type": "fix",
        "title": "Modales Globales con React Portals (Login y Editor de Reviews)",
        "description": "Migración de los modales de Inicio de Sesión y Editor de Reviews a React Portals montados directamente en document.body (z-[99999]), eliminando problemas de desplazamiento causados por transforms CSS del contenedor padre."
      },
      {
        "type": "fix",
        "title": "Depuración Visual en Encabezado de Artista",
        "description": "Eliminación de caracteres numéricos residuales en el nombre del artista y limpieza del banner promocional en la vista de artista."
      }
    ]
  },
  {
    "version": "V.5.4",
    "title": "Creador de Listas de Álbumes (Tier Lists) y Filtro por Años y Décadas",
    "date": "2026-08-25",
    "sha": "8f410de",
    "tag": "Tier Lists y Décadas",
    "tagColor": "from-pink-500 via-purple-500 to-indigo-500",
    "authorName": "Eugenio Turcott",
    "summary": "Arma tus listas de álbumes preferidos con nuestro nuevo creador de Tier Lists descargable en imagen y viaja en el tiempo explorando la mejor música por años y décadas.",
    "changes": [
      {
        "type": "feature",
        "title": "SF Tiers Tier List Maker Automático en Mi Perfil",
        "description": "Generador automático de Tier Lists basado en las calificaciones personales del usuario en 6 niveles: S (GOD TIER / OBRAS MAESTRAS, 9.5-10.0), A (EXCELENTES, 8.5-9.4), B (MUY BUENOS, 7.5-8.4), C (BUENOS, 6.5-7.4), D (REGULARES, 5.0-6.4) y F (DECEPCIONANTES, < 4.9 morada). Incluye modo lista vertical optimizado para móviles."
      },
      {
        "type": "feature",
        "title": "Exportación de Tier List a Imagen HD (PNG)",
        "description": "Botón para generar y descargar instantáneamente una imagen en alta resolución con tipografía Stack Sans Notch, branding oficial de Musiclub, avatar del usuario y formato listo para compartir en redes sociales."
      },
      {
        "type": "feature",
        "title": "Filtro por Años y Décadas estilo AlbumOfTheYear.org",
        "description": "Barra de navegación interactiva en la página de Álbumes con selector de décadas (2020s a 1950s), flechas de navegación ‹ y ›, carril cronológico de años (2020 a 2026), filtrado en tiempo real e insignias con conteo de álbumes por año."
      },
      {
        "type": "feature",
        "title": "Metadatos Oficiales de Lanzamiento de Spotify",
        "description": "Incorporación permanente de release_date y release_year en la base de datos de la biblioteca musical, backfill del 100% de los álbumes del catálogo y resolución automática para todos los nuevos álbumes agregados."
      },
      {
        "type": "improvement",
        "title": "Reorganización del Panel de Notificaciones",
        "description": "Rediseño del buzón en el Header con eliminación de filtros redundantes y reubicación ergonómica de los controles de marcar como leído, eliminar y cerrar justo debajo del título."
      },
      {
        "type": "improvement",
        "title": "Actualización del Nivel de Melómano",
        "description": "Ajuste y sincronización de los rangos de Melómano y estadísticas detalladas del perfil de usuario."
      },
      {
        "type": "fix",
        "title": "Portadas Robustas con Fallback SVG Nativo",
        "description": "Reemplazo de placeholders externos por un componente visual SVG nativo sin dependencias de red, garantizando carga inmediata de portadas en caso de fallos de enlace."
      }
    ]
  },
  {
    "version": "V.5.3",
    "title": "Conteo Preciso de Álbumes Postulados y Mejoras en el Historial",
    "date": "2026-08-21",
    "sha": "9dc64ac",
    "tag": "Estadísticas del Club",
    "tagColor": "from-blue-500 via-indigo-500 to-purple-500",
    "authorName": "Eugenio Turcott",
    "summary": "Tu podio de reseñadores ahora refleja con exactitud cuántos álbumes has nominado a la comunidad, junto con mejoras visuales en las notas de actualización.",
    "changes": [
      {
        "type": "fix",
        "title": "Conteo Preciso de Álbumes Postulados por Miembro en Podio",
        "description": "Corrección en getTopReviewersManual y la biblioteca musicalService.getTopReviewers para contabilizar fielmente los álbumes agregados o propuestos por cada usuario (added_by y added_by_email) en lugar de contar únicamente los álbumes reseñados."
      },
      {
        "type": "improvement",
        "title": "Sincronización Optimizada de mejora de GitHub en Patch Notes",
        "description": "Actualización del endpoint de GitHub mejora API aumentando la paginación a 100 resultados por consulta, estandarización de la rama principal a master y depuración de indicadores de versión en producción."
      }
    ]
  },
  {
    "version": "V.5.2",
    "title": "Navegación Cómoda en Notas de Actualización y Nueva Identidad Musiclub",
    "date": "2026-08-21",
    "sha": "63592ee",
    "tag": "Nueva Identidad",
    "tagColor": "from-blue-500 to-indigo-500",
    "authorName": "Eugenio Turcott",
    "summary": "Explora el historial del club página por página de forma ordenada, con desplazamiento suave restaurado y la nueva imagen de marca de Musiclub.",
    "changes": [
      {
        "type": "feature",
        "title": "Paginación Interactiva en Patch Notes",
        "description": "Paginación fluida de 6 versiones por página con botones anterior/siguiente, números de página con resplandor activo y filtros rápidos por versión (V5.x a V0.x)."
      },
      {
        "type": "feature",
        "title": "Restablecimiento Global de Scroll (ScrollToTop)",
        "description": "Componente en la raíz del Router que restablece inmediatamente el scroll de la ventana al principio (top: 0, left: 0) al hacer la plataformac en enlaces del footer o navegar entre páginas."
      },
      {
        "type": "improvement",
        "title": "Actualización Integral de la Documentación (README.md)",
        "description": "Documentación renovada a la versión v5.2.0 con árbol de archivos, tabla completa de 14 rutas, fórmulas matemáticas y guía de instalación."
      },
      {
        "type": "improvement",
        "title": "Estandarización de Marca «Musiclub»",
        "description": "Ajuste de todas las referencias de marca y texto en la aplicación con la c en minúscula."
      }
    ]
  },
  {
    "version": "V.5.1",
    "title": "Máquina Gashapon de Discos, Buzón de Recomendaciones y Buscador Directo",
    "date": "2026-08-21",
    "sha": "e97e9c0",
    "tag": "Gashapon y Recomendaciones",
    "tagColor": "from-pink-500 to-rose-500",
    "authorName": "Eugenio Turcott",
    "summary": "¡Llegan nuevas formas de disfrutar la música! Diviértete con la máquina Gashapon para desbloquear discos sorpresa y recomienda canciones directamente a tus amigos del club.",
    "changes": [
      {
        "type": "feature",
        "title": "Máquina Gaversiónpon Arcade 3D Independiente",
        "description": "Se separó el Gaversiónpon a su propia página dedicada (/gaversiónpon) con una cúpula de cristal con más de 18 cápsulas esféricas multicolor con física vibrante, manivela 3D y selección aleatoria de álbumes individuales."
      },
      {
        "type": "feature",
        "title": "Buzón Social de Recomendaciones de Canciones",
        "description": "Buzón privado en el perfil de usuario para intercambiar y recomendar exclusivamente canciones entre miembros, con dedicatorias, vista previa de Spotify y notificaciones en tiempo real respaldadas en la biblioteca musical."
      },
      {
        "type": "feature",
        "title": "Buscador Global Directo en Header",
        "description": "Campo de búsqueda directo integrado en la barra de navegación y en el menú móvil (sin necesidad de abrir popups para buscar). Muestra resultados en vivo mientras se escribe, soporte de teclado y calificación directa."
      },
      {
        "type": "feature",
        "title": "Página de Patch Notes y Sincronización con GitHub",
        "description": "Historial completo de versiones y mejora sincronizado en tiempo real con la rama principal de GitHub, con filtros de versión y buscador de novedades."
      },
      {
        "type": "improvement",
        "title": "Diseño 100% Responsivo en Header y Banner de Proponer",
        "description": "Alineación de navegación fluida evitando solapamientos y banner \"¿Tienes un álbum en mente? +50 XP\" adaptado para pantallas móviles de 320px a 480px."
      },
      {
        "type": "fix",
        "title": "Corrección de Tarjetas 3D Flip (Puestos 4 al 10 en Rankings)",
        "description": "Se corrigió la rotación inicial de la cara frontal en CSS para que las portadas, insignias y puntuaciones se muestren de inmediato sin necesidad de hacer la plataformac primero."
      }
    ]
  },
  {
    "version": "V.5.0",
    "title": "Recomendaciones Personalizadas «Para Ti» y Playlists Oficiales del Club",
    "date": "2026-08-20",
    "sha": "82b3976",
    "tag": "Para Ti y Playlists",
    "tagColor": "from-purple-500 to-indigo-500",
    "authorName": "Eugenio Turcott",
    "summary": "Descubre álbumes recomendados a tu gusto con el nuevo motor de afinidad musical «Para Ti» y disfruta de listas de reproducción armadas con las opiniones de la comunidad.",
    "changes": [
      {
        "type": "feature",
        "title": "Sección de Recomendaciones \"Para Ti\" (RecommendationsPage)",
        "description": "Algoritmo inteligente de recomendación que analiza tus calificaciones y preferencias para sugerirte joyas del catálogo del club."
      },
      {
        "type": "feature",
        "title": "Explorador y Generador de Playlists (PlaylistsPage)",
        "description": "Creación de listas de reproducción temáticas con las mejores canciones votadas y exportación a Spotify."
      },
      {
        "type": "feature",
        "title": "Emociones y Sentimientos en Reseñas",
        "description": "Selector de sensaciones emocionales (Mindblown, Sad, Chill, Hype, etc.) respaldado en la biblioteca musical."
      },
      {
        "type": "improvement",
        "title": "Motor de Deduplicación Robusta de Álbumes",
        "description": "Algoritmo para prevenir discos duplicados validando Spotify Album IDs y similitud de títulos."
      }
    ]
  },
  {
    "version": "V.4.4",
    "title": "Medallas e Insignias para Miembros Activos y Calificaciones Ponderadas",
    "date": "2026-08-19",
    "sha": "0e7edac",
    "tag": "Insignias y Medallas",
    "tagColor": "from-purple-500 to-indigo-500",
    "authorName": "Eugenio Turcott",
    "summary": "Desbloquea medallas e insignias especiales por tu pasión y actividad en el club, con un cálculo más justo y representativo para los promedios de calificación.",
    "changes": [
      {
        "type": "feature",
        "title": "Sistema de Insignias y Medallas (Badge System)",
        "description": "Creación del motor de insignias por hitos: crítico prolífico, descubridor de joyas, géneros explorados y constancia semanal."
      },
      {
        "type": "improvement",
        "title": "Balanceo de Fórmulas Ponderadas",
        "description": "Ajuste en el algoritmo de cálculo general para equilibrar las notas de canciones individuales con los 6 criterios técnicos."
      },
      {
        "type": "improvement",
        "title": "Optimización de Carga en Catálogo y Perfiles",
        "description": "Mejoras en el rendimiento de consultas a la biblioteca musical y estados reactivos en UserProfile y AlbumsCatalog."
      }
    ]
  },
  {
    "version": "V.4.3",
    "title": "Centro de Ayuda Interactivo, Preguntas Frecuentes y Secciones Informativas",
    "date": "2026-08-17",
    "sha": "13f86bc",
    "tag": "Centro de Ayuda",
    "tagColor": "from-amber-500 to-orange-500",
    "authorName": "Eugenio Turcott",
    "summary": "Añadimos un centro de ayuda completo con respuestas a las dudas más comunes sobre el club, las reseñas y el funcionamiento de la plataforma.",
    "changes": [
      {
        "type": "feature",
        "title": "Página de Preguntas Frecuentes (FAQ) con Buscador",
        "description": "Guía completa con 8 categorías sobre dinámica del club, Máquina Musical, puntuación técnica, insignias y catálogo de Spotify."
      },
      {
        "type": "feature",
        "title": "Páginas Legales y Footer Dinámico",
        "description": "Integración de páginas dedicadas de Política de Privaimágenes integradas en alta calidadad y Términos de Servicio accesibles desde el pie de página."
      },
      {
        "type": "improvement",
        "title": "Refactorización de Utilidades de Calificación (ratingUtils.js)",
        "description": "Modularización y pruebas de utilidades para formateo de promedios y cálculo de bonificaciones."
      }
    ]
  },
  {
    "version": "V.4.2",
    "title": "Animaciones Más Suaves y Efectos Especiales en la Máquina Musical Musical",
    "date": "2026-08-17",
    "sha": "057a3e5",
    "tag": "Animaciones Arcade",
    "tagColor": "from-cyan-500 to-blue-500",
    "authorName": "Eugenio Turcott",
    "summary": "La máquina tragamonedas de álbumes ahora gira con una desaceleración más realista y efectos visuales emocionantes al elegir tu próximo disco.",
    "changes": [
      {
        "type": "improvement",
        "title": "Física Cinemática de Desaceleración",
        "description": "Curvas de transición bezier personalizadas para detener los carretes secuencialmente con mayor realismo."
      },
      {
        "type": "improvement",
        "title": "Sincronización de Probabilidad Ponderada por Antigüedad",
        "description": "Ajuste fino del algoritmo para otorgar hasta +40% de probabilidad justa a discos antiguos en lista de espera."
      }
    ]
  },
  {
    "version": "V.4.1",
    "title": "Tabla de Posiciones y Podio Comunitario Mucho Más Rápidos",
    "date": "2026-08-17",
    "sha": "637dc3a",
    "tag": "Podio Ultrarrápido",
    "tagColor": "from-emerald-500 to-teal-500",
    "authorName": "Eugenio Turcott",
    "summary": "El podio de reseñadores y la tabla de posiciones ahora cargan al instante para que veas en tiempo real quién lidera las opiniones del club.",
    "changes": [
      {
        "type": "improvement",
        "title": "Queries Agregadas de Alto Rendimiento",
        "description": "Optimización de búsqueda en la biblioteca en la biblioteca musical para contabilizar reviews, propuestas y XP sin cuello de botella."
      },
      {
        "type": "fix",
        "title": "Estabilidad de Carga en Leaderboard",
        "description": "Manejo de estados de carga y skeletons para evitar parpadeos visuales al ordenar miembros por XP."
      }
    ]
  },
  {
    "version": "V.4.0",
    "title": "Reseñas Detalladas en 6 Criterios Musicales y Calificación Canción por Canción",
    "date": "2026-08-17",
    "sha": "a4cd19d",
    "tag": "Reseñas en 6 Dimensiones",
    "tagColor": "from-purple-500 to-pink-500",
    "authorName": "Eugenio Turcott",
    "summary": "Un gran salto para los melómanos: evalúa cada disco según sus 6 notas clave (Producción, Composición, Letras, Originalidad, Cohesión y Replay Value) y califica cada canción individualmente.",
    "changes": [
      {
        "type": "feature",
        "title": "Evaluación Técnica en 6 Dimensiones",
        "description": "Sliders reactivos para Producción, Composición, Letras, Originalidad, Cohesión y Replay Value con escala visual."
      },
      {
        "type": "feature",
        "title": "Calificación Pista por Pista (Track Ratings)",
        "description": "Puntuación individual para cada canción del álbum sincronizada con el tracklist oficial de Spotify."
      },
      {
        "type": "feature",
        "title": "Nuevas Páginas de Navegación",
        "description": "Creación de rutas y componentes dedicados: LeaderboardPage, ProfilePage, SettingsPage y AlbumsPage."
      },
      {
        "type": "database",
        "title": "Migración la base de datos de Calificaciones por Pista",
        "description": "Ejecución del script update_track_ratings.la base de datos para almacenar ratings en formato JSONB estructurado."
      }
    ]
  },
  {
    "version": "V.3.5",
    "title": "Galería de Álbumes Más Clara y Visualmente Atractiva",
    "date": "2026-08-14",
    "sha": "1393d04",
    "tag": "Galería de Música",
    "tagColor": "from-pink-500 to-rose-500",
    "authorName": "Eugenio Turcott",
    "summary": "Mejoras en la cuadrícula de álbumes: carátulas más definidas, etiquetas de estado llamativas y una visualización más cómoda de tu colección.",
    "changes": [
      {
        "type": "improvement",
        "title": "Renderizado de Portadas en AlbumGrid",
        "description": "Optimización de carga diferida (lazy loading) y placeholders elegantes para portadas de Spotify."
      },
      {
        "type": "improvement",
        "title": "Filtros Rápidos en Cuadrícula",
        "description": "Selector visual entre álbumes del Pool activo, Álbumes Individuales y Ganadores anteriores."
      }
    ]
  },
  {
    "version": "V.3.4",
    "title": "Buscador de Álbumes con Spotify y Podio Dorado de Ganadores",
    "date": "2026-08-14",
    "sha": "0a10bf9",
    "tag": "Podio Dorado",
    "tagColor": "from-amber-500 to-yellow-500",
    "authorName": "Eugenio Turcott",
    "summary": "Encuentra cualquier álbum de Spotify para agregarlo al club con un buscador rápido y celebra a los miembros destacados con un podio dorado en los rankings.",
    "changes": [
      {
        "type": "feature",
        "title": "Buscador de Álbumes con el catálogo oficial de Spotify (AlbumSearch)",
        "description": "Búsqueda en tiempo real de álbumes, artistas y años de lanzamiento con autocompletado y carátulas HD."
      },
      {
        "type": "feature",
        "title": "Podio Visual de Campeones (#1, #2 y #3)",
        "description": "Efectos dorados, plateados y de bronce con animaciones de resplandor para los discos mejor evaluados."
      }
    ]
  },
  {
    "version": "V.3.3",
    "title": "Herramientas de Organización y Destacado del Álbum Semanal",
    "date": "2026-08-12",
    "sha": "5e77b19",
    "tag": "Álbum de la Semana",
    "tagColor": "from-blue-500 to-indigo-500",
    "authorName": "Eugenio Turcott",
    "summary": "Mejoras para coordinar las actividades del club y una tarjeta especial para lucir con orgullo el álbum ganador de cada semana.",
    "changes": [
      {
        "type": "feature",
        "title": "Panel de Administración (AdminPanel)",
        "description": "Herramientas de moderador para activar, desactivar o remover álbumes del catálogo."
      },
      {
        "type": "feature",
        "title": "Modal de Ganador Integrado (WinnerDisplay)",
        "description": "Presentación destacada con botón de reproducción en Spotify y acceso rápido a reseñas."
      }
    ]
  },
  {
    "version": "V.3.2",
    "title": "Muro Comunitario de Reseñas: Descubre lo que Opina el Club",
    "date": "2026-08-05",
    "sha": "8b1933f",
    "tag": "Muro de Opiniones",
    "tagColor": "from-purple-500 to-violet-500",
    "authorName": "Eugenio Turcott",
    "summary": "Estrenamos una página dedicada para explorar todas las opiniones, notas y comentarios compartidos por los miembros sobre sus discos favoritos.",
    "changes": [
      {
        "type": "feature",
        "title": "Feed de Reseñas en Vivo (ReviewsPage)",
        "description": "Muro interactivo con las últimas reseñas enviadas por los miembros, comentarios y puntuaciones."
      },
      {
        "type": "improvement",
        "title": "Navegación en AppHeader",
        "description": "Acceso directo a la sección de Reviews desde la barra superior."
      }
    ]
  },
  {
    "version": "V.3.1",
    "title": "Navegación Fluida y Carga Inmediata de Álbumes",
    "date": "2026-08-05",
    "sha": "e7cff71",
    "tag": "Fluidez Total",
    "tagColor": "from-teal-500 to-emerald-500",
    "authorName": "Eugenio Turcott",
    "summary": "La plataforma ahora guarda y actualiza tus álbumes al instante en pantalla sin parpadeos ni recargas molestas.",
    "changes": [
      {
        "type": "improvement",
        "title": "Custom Hook useAlbums",
        "description": "Centralización de queries de la biblioteca musical, filtrado de estados y refresco automático tras calificar."
      },
      {
        "type": "feature",
        "title": "Marcado de Álbumes Inactivos",
        "description": "Función para archivar álbumes que ya concluyeron su ciclo de votación."
      }
    ]
  },
  {
    "version": "V.3.0",
    "title": "La Gran Máquina Musical Tragamonedas Musical con 3 Carretes Estilo Arcade",
    "date": "2026-08-04",
    "sha": "aeed2a0",
    "tag": "Máquina Musical Arcade 3D",
    "tagColor": "from-yellow-500 to-amber-600",
    "authorName": "Eugenio Turcott",
    "summary": "¡Una forma divertida de elegir qué escuchar! Estrenamos la icónica máquina tragamonedas de 3 carretes con animaciones mecánicas y sonido para descubrir discos al azar.",
    "changes": [
      {
        "type": "feature",
        "title": "Slot Machine Cyberpunk con 3 Carretes",
        "description": "Animación de giro secuencial de 3 carretes con blur de movimiento y efectos sonoros de neón."
      },
      {
        "type": "feature",
        "title": "Modal de Victoria con Lluvia de Confetti",
        "description": "Celebración inmersiva en pantalla completa al revelarse el álbum ganador."
      },
      {
        "type": "improvement",
        "title": "Integración Directa con el catálogo oficial de Spotify",
        "description": "Recuperación de enlaces oficiales de reproducción y arte de portada en alta definición."
      }
    ]
  },
  {
    "version": "V.2.4",
    "title": "Diseño Adaptable a Todo Tipo de Pantallas y Celulares",
    "date": "2026-08-03",
    "sha": "6ae63b0",
    "tag": "Diseño Responsivo",
    "tagColor": "from-blue-500 to-cyan-500",
    "authorName": "eugenio-turcott",
    "summary": "Ajustamos los tamaños y espacios de la plataforma para que Musiclub se vea impecable tanto en computadoras de escritorio como en tablets y celulares.",
    "changes": [
      {
        "type": "fix",
        "title": "Alineación de Contenedores en App.js",
        "description": "Corrección de márgenes y paddings en la vista general de la aplicación."
      }
    ]
  },
  {
    "version": "V.2.3",
    "title": "Tu Sesión Siempre Activa sin Cierres Inesperados",
    "date": "2026-08-03",
    "sha": "5311170",
    "tag": "Cuentas Seguras",
    "tagColor": "from-indigo-500 to-purple-500",
    "authorName": "eugenio-turcott",
    "summary": "Mejoramos el sistema de conexión para que tu cuenta permanezca iniciada de forma segura y no tengas que escribir tu contraseña constantemente.",
    "changes": [
      {
        "type": "improvement",
        "title": "Gestión de Sesión en tu cuenta conectada.js",
        "description": "Sincronización del estado de autenticación con onAuthStateChange de la biblioteca musical."
      }
    ]
  },
  {
    "version": "V.2.2",
    "title": "Tu Foto de Perfil y Menú de Usuario en la Barra Superior",
    "date": "2026-08-03",
    "sha": "b5de2ea",
    "tag": "Perfil de Usuario",
    "tagColor": "from-pink-500 to-rose-500",
    "authorName": "eugenio-turcott",
    "summary": "Ahora puedes ver tu avatar de Google, tu nombre de melómano y un menú rápido para acceder a tu perfil o cerrar sesión con comodidad.",
    "changes": [
      {
        "type": "feature",
        "title": "Perfil en AppHeader",
        "description": "Visualización de la foto de perfil del usuario autenticidado y menú desplegable de acciones."
      }
    ]
  },
  {
    "version": "V.2.1",
    "title": "Estética Neón Cyberpunk y Herramientas del Club",
    "date": "2026-08-03",
    "sha": "6575810",
    "tag": "Estilo Cyberpunk",
    "tagColor": "from-purple-500 to-indigo-500",
    "authorName": "Eugenio Turcott",
    "summary": "Musiclub estrena su atmósfera visual distintiva con tonos oscuros, detalles neón y paneles especiales para coordinar la música del club.",
    "changes": [
      {
        "type": "feature",
        "title": "Tema Visual Cyberpunk en global.css",
        "description": "Fondo de cuadrícula cibernética, efectos de neón rosa/violeta y scrollbars personalizados."
      },
      {
        "type": "feature",
        "title": "Ruta de Administración (/admin)",
        "description": "Acceso protegido para moderación de álbumes y usuarios administradores."
      }
    ]
  },
  {
    "version": "V.2.0",
    "title": "Inicio de Sesión Fácil y Seguro con tu Cuenta de Google",
    "date": "2026-08-03",
    "sha": "0ea399a",
    "tag": "Cuentas con Google",
    "tagColor": "from-blue-600 to-indigo-600",
    "authorName": "Eugenio Turcott",
    "summary": "Damos la bienvenida a las cuentas oficiales: ahora puedes registrarte e iniciar sesión con un solo clic usando tu cuenta de Google para guardar tus reseñas para siempre.",
    "changes": [
      {
        "type": "feature",
        "title": "inicio de sesión seguro con Google 2.0 con la biblioteca musical",
        "description": "Inicio de sesión con un solo la plataformac, almacenamiento de perfiles de usuario y roles de permisos."
      },
      {
        "type": "feature",
        "title": "Protección de Reseñas y Propuestas",
        "description": "Vinculación de cada reseña y propuesta musical a la cuenta autenticidada del usuario."
      }
    ]
  },
  {
    "version": "V.1.9",
    "title": "Verificación Oficial de la Web en Google",
    "date": "2026-08-03",
    "sha": "98fbe1b",
    "tag": "Presencia en Google",
    "tagColor": "from-emerald-500 to-teal-500",
    "authorName": "Eugenio Turcott",
    "summary": "Pasos oficiales para que Musiclub comience a aparecer en los resultados de búsqueda de Google y sea fácil de encontrar para nuevos miembros.",
    "changes": [
      {
        "type": "improvement",
        "title": "Google Search Console Verification",
        "description": "Inclusión del archivo de validación pública para monitoreo de indexación web."
      }
    ]
  },
  {
    "version": "V.1.8",
    "title": "Acceso Seguro Garantizado al Iniciar Sesión con Google",
    "date": "2026-08-03",
    "sha": "e3f7a2a",
    "tag": "Seguridad en Acceso",
    "tagColor": "from-blue-500 to-cyan-500",
    "authorName": "Eugenio Turcott",
    "summary": "Configuración de seguridad para que el acceso con tu cuenta de Google sea confiable, rápido y seguro en todo momento.",
    "changes": [
      {
        "type": "improvement",
        "title": "Consentimiento OAuth en Producción",
        "description": "Configuración de credenciales seguras para el flujo de autorización OAuth."
      }
    ]
  },
  {
    "version": "V.1.7",
    "title": "Previsualizaciones Hermosas al Compartir Enlaces en Redes Sociales",
    "date": "2026-08-03",
    "sha": "fc52da7",
    "tag": "Enlaces en Redes",
    "tagColor": "from-pink-500 to-purple-500",
    "authorName": "Eugenio Turcott",
    "summary": "Al compartir enlaces de Musiclub en WhatsApp, Discord o Twitter, ahora aparecerán con títulos, descripción y la portada del álbum en grande.",
    "changes": [
      {
        "type": "feature",
        "title": "Componente SEO (SEO.jsx)",
        "description": "Generación dinámica de Open Graph meta tags, títulos y descripción del club musical."
      }
    ]
  },
  {
    "version": "V.1.6",
    "title": "Mensajes de Ayuda Claros al Iniciar Sesión",
    "date": "2026-08-03",
    "sha": "89fcf1e",
    "tag": "Ayuda al Usuario",
    "tagColor": "from-amber-500 to-red-500",
    "authorName": "Eugenio Turcott",
    "summary": "Mejoramos la atención a los usuarios con avisos amigables en caso de escribir mal una contraseña o requerir ayuda para entrar.",
    "changes": [
      {
        "type": "fix",
        "title": "Control de Errores de Inicio de Sesión",
        "description": "Notificaciones amigables cuando se cancela el flujo de inicio de sesión seguro con Google."
      }
    ]
  },
  {
    "version": "V.1.5",
    "title": "Ventana de Entrada al Club y Primeras Guías de Convivencia",
    "date": "2026-08-03",
    "sha": "623b94e",
    "tag": "Bienvenida al Club",
    "tagColor": "from-purple-500 to-pink-500",
    "authorName": "Eugenio Turcott",
    "summary": "Diseñamos una ventana cómoda para iniciar sesión con Google o correo y publicamos los términos y políticas para cuidar a nuestra comunidad.",
    "changes": [
      {
        "type": "feature",
        "title": "LoginModal con Diseño Cyberpunk",
        "description": "Ventana emergente estilizada con botón directo de Google Login y soporte de email."
      },
      {
        "type": "feature",
        "title": "Estructura Legal Inicial",
        "description": "Primer borrador de PrivacyPolicy y TermsOfService en el pie de página."
      }
    ]
  },
  {
    "version": "V.1.4",
    "title": "Mayor Rapidez al Mostrar el Catálogo de Álbumes",
    "date": "2026-08-02",
    "sha": "d1c106c",
    "tag": "Carga de Álbumes",
    "tagColor": "from-emerald-500 to-teal-500",
    "authorName": "eugenio-turcott",
    "summary": "Mejoramos la velocidad con la que se muestran todos los discos del club para que puedas explorar la colección en menos de un segundo.",
    "changes": [
      {
        "type": "improvement",
        "title": "Optimización de la plataformaente la biblioteca musical",
        "description": "Uso de transacciones limpias y control de reconexiones en la biblioteca musicalla plataformaent.js."
      }
    ]
  },
  {
    "version": "V.1.3",
    "title": "Tabla de Posiciones de los Álbumes Mejor Calificados",
    "date": "2026-08-02",
    "sha": "f361173",
    "tag": "Top de Álbumes",
    "tagColor": "from-amber-500 to-yellow-500",
    "authorName": "eugenio-turcott",
    "summary": "Calculamos en tiempo real el promedio histórico de cada disco para coronar a las mejores obras musicales según los votos del club.",
    "changes": [
      {
        "type": "feature",
        "title": "Tabla de Rankings en Tiempo Real",
        "description": "Ordenamiento reactivo por puntuación general y distinción entre pool e individuales."
      }
    ]
  },
  {
    "version": "V.1.2",
    "title": "Mudanza de los Registros Históricos a la Nueva Biblioteca del Club",
    "date": "2026-08-02",
    "sha": "45f810a",
    "tag": "Biblioteca Permanente",
    "tagColor": "from-teal-500 to-cyan-500",
    "authorName": "eugenio-turcott",
    "summary": "Traspasamos todas las reseñas, álbumes y notas de las antiguas hojas de cálculo a la nueva base de datos permanente de Musiclub.",
    "changes": [
      {
        "type": "database",
        "title": "Scripts de Migración (migrateAlbums / migrateReviews)",
        "description": "Migración automatizada de registros históricos manteniendo la integridad de fechas y puntuaciones."
      },
      {
        "type": "database",
        "title": "Esquema Relacional Inicial en la biblioteca musical",
        "description": "Tablas relacionales albums y reviews con llaves foráneas y restricciones."
      }
    ]
  },
  {
    "version": "V.1.1",
    "title": "Mejoras de Estabilidad y Puesta a Punto de la Plataforma",
    "date": "2026-07-26",
    "sha": "7d916c7",
    "tag": "Estabilidad y Ajustes",
    "tagColor": "from-gray-500 to-slate-600",
    "authorName": "Eugenio Turcott",
    "summary": "Actualización de las herramientas internas para garantizar un funcionamiento fluido, moderno y sin fallos.",
    "changes": [
      {
        "type": "improvement",
        "title": "Optimización de Dependencias",
        "description": "Limpieza de paquetes innecesarios en package.json."
      }
    ]
  },
  {
    "version": "V.1.0",
    "title": "¡El Nacimiento Oficial de Musiclub! Nuestra Gran Comunidad Musical en la Web",
    "date": "2026-07-26",
    "sha": "f88f4c3",
    "tag": "Lanzamiento Oficial",
    "tagColor": "from-emerald-500 to-green-600",
    "authorName": "eugenio-turcott",
    "summary": "El comienzo de una gran aventura: Musiclub da el salto de una hoja de cálculo a una plataforma web completa con catálogo de Spotify, reseñas de la comunidad y Máquina Musical.",
    "changes": [
      {
        "type": "feature",
        "title": "Conexión con la biblioteca musical y el catálogo oficial de Spotify",
        "description": "Búsqueda en catálogo oficial de Spotify y persistencia de propuestas y votos en la biblioteca musical."
      },
      {
        "type": "feature",
        "title": "Primer Sistema de Reseñas y Puntuación",
        "description": "Formulario para calificar discos y almacenar comentarios de los miembros."
      },
      {
        "type": "feature",
        "title": "Slot Machine y Cuadrícula de Discos",
        "description": "Interfaz gráfica inicial para sorteo de discos y visualización en tarjetas."
      }
    ]
  },
  {
    "version": "V.0.2",
    "title": "La Primera Máquina Musical Musical y Galería Experimental de Álbumes",
    "date": "2026-07-15",
    "sha": "1e9261b",
    "tag": "Primeros Pasos",
    "tagColor": "from-amber-600 to-orange-600",
    "authorName": "Eugenio Turcott",
    "summary": "Los primeros experimentos del club: una Máquina Musical circular giratoria para sortear discos y una galería sencilla para ver las carátulas de la música.",
    "changes": [
      {
        "type": "feature",
        "title": "Prototipo de Máquina Musical Circular SVG (Wheel.jsx)",
        "description": "Rueda gráfica con segmentos divididos por álbum y animación de rotación."
      },
      {
        "type": "feature",
        "title": "Modal Emergente de Ganador (WinnerPopup.jsx)",
        "description": "Ventana básica para mostrar el disco resultante del giro."
      }
    ]
  },
  {
    "version": "V.0.1",
    "title": "Primer Bosquejo Visual de lo que Sería Musiclub",
    "date": "2026-07-14",
    "sha": "7b3c16d",
    "tag": "Primer Bosquejo",
    "tagColor": "from-blue-600 to-indigo-600",
    "authorName": "Eugenio Turcott",
    "summary": "El primer diseño visual del club en pantalla conectando las opiniones de los primeros miembros fundadores.",
    "changes": [
      {
        "type": "feature",
        "title": "Configuración de diseño visual estilizado y Estilos Base",
        "description": "Estructura de fuentes, colores oscuros y componentes iniciales de UI."
      },
      {
        "type": "feature",
        "title": "Primer Boceto de la Máquina Musical Musical",
        "description": "Maquetación de la Máquina Musical de discos para las reuniones del club."
      }
    ]
  },
  {
    "version": "V.0.0",
    "title": "La Primera Semilla de Musiclub: El Comienzo del Sueño Melómano",
    "date": "2026-07-14",
    "sha": "a0c6933",
    "tag": "El Origen",
    "tagColor": "from-gray-600 to-slate-700",
    "authorName": "Eugenio Turcott",
    "summary": "Creación del proyecto original y primeros pasos de código para construir la casa digital de los amantes de la música.",
    "changes": [
      {
        "type": "feature",
        "title": "Setup Inicial con los cimientos de la plataforma",
        "description": "Configuración del entorno de desarrollo, gitignore, package.json y estructura base."
      }
    ]
  }
];

export function mergeGithubCommitsWithCuratedNotes(githubCommits = []) {
  if (!githubCommits || githubCommits.length === 0) {
    return CURATED_PATCH_NOTES;
  }

  const enrichedList = [];
  const processedKeys = new Set();

  githubCommits.forEach((ghCommit) => {
    const authorLogin = (ghCommit.author?.login || '').toLowerCase();
    const commitAuthorName = (ghCommit.commit?.author?.name || '').toLowerCase();
    const committerName = (ghCommit.commit?.committer?.name || '').toLowerCase();
    const committerLogin = (ghCommit.committer?.login || '').toLowerCase();
    const message = ghCommit.commit?.message || '';

    // 1. Ignorar commits automáticos de bots (GitHub Actions bot, Dependabot, workflows, etc.)
    const isBot =
      authorLogin.includes('bot') ||
      authorLogin.includes('github-actions') ||
      commitAuthorName.includes('bot') ||
      commitAuthorName.includes('github-actions') ||
      committerLogin.includes('bot') ||
      committerName.includes('github-actions');

    // 2. Ignorar commits de mantenimiento recurrente o sincronización CI/CD
    const isAutomatedRoutine =
      /automated hourly|hourly catalog ingestion|sitemap update|\[skip ci\]|chore\(deps\)|dependabot/i.test(message) ||
      message.toLowerCase().startsWith('chore: automated');

    // 3. Ignorar commits de Merge y resolución de conflictos de ramas de Git
    const isMergeOrConflict =
      /^merge\s/i.test(message.trim()) ||
      message.toLowerCase().includes('merge branch') ||
      message.toLowerCase().includes('merge pull request') ||
      message.toLowerCase().includes('merge remote-tracking') ||
      /#\s*conflicts:/i.test(message) ||
      /conflicts:\s*#/i.test(message);

    if (isBot || isAutomatedRoutine || isMergeOrConflict) {
      return; // No mostrar tareas automáticas, bots ni merges en las Patch Notes
    }

    const sha = ghCommit.sha?.substring(0, 7) || '';
    const fullSha = ghCommit.sha || '';
    const date = ghCommit.commit?.author?.date
      ? ghCommit.commit.author.date.substring(0, 10)
      : new Date().toISOString().substring(0, 10);
    const authorName =
      ghCommit.commit?.author?.name ||
      ghCommit.author?.login ||
      'Eugenio Turcott';
    const authorAvatar = ghCommit.author?.avatar_url || null;
    const commitUrl =
      ghCommit.html_url ||
      `https://github.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/commit/${fullSha}`;

    // Buscar coincidencia de versión en mensaje ej "Slot Machine Álbumes - V.5.2" o "Slot Machine Álbumes - V.5.1"
    const versionMatch = message.match(/V\.?\s?(\d+\.\d+(\.\d+)?)/i);
    const versionKey = versionMatch ? `V.${versionMatch[1]}` : null;

    // Buscar en notas curadas por SHA corto, por associatedShas o por versión semántica
    const curated = CURATED_PATCH_NOTES.find(
      (n) =>
        (n.sha && (sha.startsWith(n.sha) || n.sha.startsWith(sha))) ||
        (n.associatedShas &&
          n.associatedShas.some((s) => sha.startsWith(s) || s.startsWith(sha))) ||
        (versionKey && n.version.toLowerCase() === versionKey.toLowerCase())
    );

    if (curated) {
      const matchKey = curated.version;
      if (!processedKeys.has(matchKey)) {
        processedKeys.add(matchKey);
        enrichedList.push({
          ...curated,
          sha: curated.sha || sha,
          fullSha: fullSha || curated.fullSha,
          authorName: curated.authorName || authorName,
          authorAvatar: authorAvatar || curated.authorAvatar,
          commitUrl:
            curated.commitUrl ||
            `https://github.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/commit/${curated.sha || sha}`,
          rawMessage: message,
          isFromGithub: true,
        });
      }
    }
    // IMPORTANTE: Los commits individuales intermedios que no son una versión oficial
    // NO se muestran como pseudo-versiones ('v7f0aaa2'). Se consolidan en su versión oficial.
  });

  // Agregar cualquier nota curada que aún no haya sido devuelta por la API
  const pendingCurated = [];
  CURATED_PATCH_NOTES.forEach((curated) => {
    if (!processedKeys.has(curated.version)) {
      pendingCurated.push({
        ...curated,
        commitUrl:
          curated.commitUrl ||
          `https://github.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/commit/${curated.sha || 'HEAD'}`,
        isFromGithub: false,
      });
    }
  });

  const combined = [...pendingCurated, ...enrichedList];

  // Ordenar de forma descendente por fecha y por versión semántica
  combined.sort((a, b) => {
    const dateComp = (b.date || '').localeCompare(a.date || '');
    if (dateComp !== 0) return dateComp;

    const vMatchA = (a.version || '').match(/V\.?(\d+)\.(\d+)(?:\.(\d+))?/i);
    const vMatchB = (b.version || '').match(/V\.?(\d+)\.(\d+)(?:\.(\d+))?/i);
    if (vMatchA && vMatchB) {
      const major = parseInt(vMatchB[1], 10) - parseInt(vMatchA[1], 10);
      if (major !== 0) return major;
      const minor = parseInt(vMatchB[2], 10) - parseInt(vMatchA[2], 10);
      if (minor !== 0) return minor;
      return parseInt(vMatchB[3] || '0', 10) - parseInt(vMatchA[3] || '0', 10);
    }
    return 0;
  });

  return combined;
}
