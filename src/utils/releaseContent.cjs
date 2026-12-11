// The recording carries its format and official provenance alongside its ID.
// Existing musical editions and their routes retain their original semantics.
function releaseContent(release={}) {
 release=release||{};
 const first=release.tracks?.[0],kind=release.content_kind||first?.content_kind||({AUDIOLIBRO:'audiobook',COMEDIA:'comedy',EXPERIENCIA_SONORA:'audio_experience'})[release.release_type]||'music';
 const narrated=['audiobook','audio_experience'].includes(kind),continuous=kind==='comedy'&&(first?.recording_kind==='complete_performance'||release.content_structure==='continuous');
 const nonMusic=narrated||kind==='comedy';
 const singular=narrated?'capítulo':continuous?'grabación':'canción';
 const plural=narrated?'capítulos':continuous?'grabaciones':'canciones';
 let source=null;
 try {const url=new URL(first?.source_url);if(url.protocol==='https:'&&['www.audible.com','api.audible.com','www.netflix.com'].includes(url.hostname))source={url:url.href,provider:url.hostname.endsWith('audible.com')?'Audible':'Netflix'};}catch{}
 return {kind,nonMusic,narrated,continuous,singular,plural,icon:nonMusic?'headphones':'music',
   label:kind==='audiobook'?'Audiolibro':kind==='audio_experience'?'Experiencia sonora':kind==='comedy'?'Especial de comedia':null,
   listTitle:narrated?'Capítulos y calificaciones':continuous?'Especial completo':'Tracklist y Puntuación por Canción',source};
}
module.exports={releaseContent};
