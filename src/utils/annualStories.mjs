import {getWeightedReviewScore,splitArtists,EMOTIONS} from './ratingUtils.js';
import {displayScore} from './displayScore.mjs';
const quantity=n=>Number(n||0).toLocaleString('es-MX');
const average=rows=>{const scores=rows.map(getWeightedReviewScore).filter(Number.isFinite);return scores.length?displayScore((scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(2)):'—';};
const byCount=map=>[...map].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'es'));

export function annualChapterMoment(personal,page){
 const genre=personal.genres?.[0]?.name||'Pop';
 if(page===1){const albums=personal.topAlbums||personal.topReleases;return {id:'releases',label:'Tus álbumes',eyebrow:'MIS MEJORES ÁLBUMES',title:'Álbumes que se quedaron conmigo.',body:albums.slice(0,3).map(r=>r.title).join(' · '),cover:albums[0]?.image,genre,icon:'disc',metrics:[{value:quantity(personal.albumCount??albums.length),label:'álbumes reseñados'},{value:displayScore(personal.meanScore?.toFixed(2))||'—',label:'mi nota media ponderada de todos los releases'}]};}
 if(page===2)return {id:'genres',label:'Tus géneros',eyebrow:'MI MAPA MUSICAL',title:genre+' fue parte de mi año.',body:`Exploré ${personal.genreCount} géneros a través de mis reseñas. Cada disco abrió otra puerta.`,genre,icon:'headphones',metrics:[{value:quantity(personal.genreCount),label:'géneros explorados'},{value:quantity(personal.artistCount),label:'artistas en mis reseñas'}],details:personal.genres.slice(0,4).map(g=>({label:g.name,value:g.count}))};
 if(page===3)return {id:'months',label:'Mes a mes',eyebrow:'MI AÑO, MES A MES',title:'Siempre hubo otra escucha.',body:`Compartí reseñas en ${personal.activeDays} días diferentes. Mi mejor racha fue de ${personal.longestStreak} días seguidos.`,genre,icon:'calendar',metrics:[{value:quantity(personal.activeDays),label:'días con reseñas'},{value:quantity(personal.longestStreak),label:'días de mejor racha'}]};
 if(page===4)return personal.narrative?.find(s=>s.id==='artist')||null;
 return null;
}

// Stories describe published reviews. They never estimate streams, listening time or location.
export function buildAnnualNarrative(rows,albums,personal,{firstReview}={}){
 if(!rows.length)return [];
 const index=new Map(albums.flatMap(a=>(a.edition_member_ids||[a.id]).map(id=>[id,a]))),album=r=>index.get(r.album_id)||r.albums||{};
 const first=firstReview||[...rows].sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at))||String(a.id).localeCompare(String(b.id)))[0],opening=album(first);
 const firstDate=new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'long',timeZone:'America/Mexico_City'}).format(new Date(first.created_at));
 const stories=[{id:'intro',label:'Tu primera reseña',eyebrow:'ASÍ EMPEZÓ TU AÑO',title:opening.album_name||'Tu primera escucha',body:`El ${firstDate} abriste tu año de reseñas con ${opening.artist_name||'una nueva escucha'}. Un disco fue el principio de todo.`,cover:opening.image_url||null,genre:opening.genres?.[0]||'Pop',icon:'disc',metrics:[{value:firstDate,label:'primera reseña de 2026'},{value:average([first]),label:'tu nota ponderada'}]}];
 const favorite=personal.artists?.[0],loyal=favorite?.count>=2&&favorite.count/rows.length>=.35,explorer=personal.genreCount>=8&&rows.length>=5,writer=personal.commentCount/rows.length>=.7&&rows.length>=3;
 const identity=rows.length===1?'Un disco. Tu punto de partida.':loyal?'Siempre vuelves a tus favoritos.':explorer?'Tu curiosidad no tiene fronteras.':writer?'Tienes mucho que decir.':'Cada disco, con criterio.';
 stories.push({id:'identity',label:'Tu firma musical',eyebrow:'TU FORMA DE ESTAR EN EL CLUB',title:identity,body:loyal?`${favorite.name} apareció en ${favorite.count} de tus reseñas. Hay artistas con los que la conversación sigue.`:explorer?`${personal.genreCount} géneros y ${personal.artistCount} artistas pasaron por tus notas. Este año seguiste más de un camino.`:writer?`Dejaste palabras en ${personal.commentCount} reseñas. Tus recomendaciones también hicieron sonar al club.`:`${rows.length===1?'Publicaste tu primera reseña':'Compartiste '+quantity(rows.length)+' reseñas'} y pusiste tu propia mirada en cada escucha.`,genre:personal.genres?.[0]?.name||'Pop',icon:loyal?'heart':explorer?'globe':writer?'review':'star',metrics:[{value:quantity(personal.genreCount),label:'géneros explorados'},{value:quantity(personal.commentCount),label:'reseñas con tus palabras'}]});
 if(favorite){
  const artistRows=rows.filter(r=>splitArtists(album(r).artist_name||'').some(a=>a.name.toLowerCase()===favorite.name.toLowerCase())),best=[...artistRows].sort((a,b)=>(getWeightedReviewScore(b)??-1)-(getWeightedReviewScore(a)??-1)||String(a.id).localeCompare(String(b.id)))[0];
  stories.push({id:'artist',label:'Tu artista en primera fila',eyebrow:'TU TARJETA DE ARTISTA',title:favorite.name,body:`${favorite.count} ${favorite.count===1?'release llevó':'releases llevaron'} su nombre en tus reseñas. ${favorite.count===1?'Una voz que fue parte de tu año.':'Una voz a la que volviste, disco por disco.'}`,cover:best?album(best).image_url:null,genre:personal.genres?.[0]?.name||'Rock',icon:'mic',metrics:[{value:quantity(favorite.count),label:'releases que reseñaste'},{value:average(artistRows),label:'tu nota media para este artista'}]});
 }
 const eras=new Map();let dated=0;
 for(const r of rows){const a=album(r),year=Number(a.release_year||String(a.release_date||'').slice(0,4));if(Number.isInteger(year)&&year>=1900&&year<=2026){const decade=String(Math.floor(year/10)*10);eras.set(decade,(eras.get(decade)||0)+1);dated++;}}
 const decades=byCount(eras);
 if(decades.length){const top=decades[0];stories.push({id:'eras',label:'Tus épocas',eyebrow:'UN VIAJE ENTRE DISCOS',title:`Tu año también vivió en los ${top.name}.`,body:`${top.count} de tus ${dated} releases con año conocido salieron en esa década. ${decades.length>1?'Recorriste '+decades.length+' décadas, a tu manera.':'Cada año tiene más de una forma de volver.'}`,genre:personal.genres?.[0]?.name||'Indie',icon:'calendar',metrics:[{value:quantity(decades.length),label:'décadas en tus reseñas'},{value:quantity(top.count),label:'releases de los '+top.name}],details:decades.slice(0,5).map(d=>({label:d.name,value:d.count}))});}
 const moods=new Map();for(const r of rows)if(EMOTIONS.some(e=>e.id===r.feeling))moods.set(r.feeling,(moods.get(r.feeling)||0)+1);
 const feelings=byCount(moods);
 if(feelings.length){const top=feelings[0],emotion=EMOTIONS.find(e=>e.id===top.name),ties=feelings.filter(f=>f.count===top.count);stories.push({id:'mood',label:'La emoción del año',eyebrow:'ASÍ LO SENTISTE',title:ties.length>1?'Tu año tuvo más de una emoción.':emotion.label,body:ties.length>1?`${ties.map(t=>EMOTIONS.find(e=>e.id===t.name).label.split(' / ')[0]).join(' y ')} compartieron el primer lugar entre los ánimos que elegiste.`:`Elegiste este ánimo en ${top.count} ${top.count===1?'reseña':'reseñas'}. Así describiste lo que te hicieron sentir esos discos.`,genre:personal.genres?.[0]?.name||'Pop',icon:'heart',feeling:top.name,metrics:[{value:quantity([...moods.values()].reduce((a,b)=>a+b,0)),label:'reseñas con ánimo elegido'},{value:quantity(feelings.length),label:'emociones distintas'}]});}
 if(personal.longestStreak>=2)stories.push({id:'streak',label:'Tu mejor racha',eyebrow:'UN DISCO LLEVÓ A OTRO',title:`${personal.longestStreak} días seguidos con algo que decir.`,body:`Tu mejor racha de reseñas fue de ${personal.longestStreak} días. Entre todos los caminos del año, también encontraste el de volver.`,genre:personal.genres?.[0]?.name||'Pop',icon:'flame',metrics:[{value:quantity(personal.activeDays),label:'días con reseñas'},{value:quantity(personal.reviewCount),label:'releases en tu año'}]});
 return stories;
}
