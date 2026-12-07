export const albums = ['Azul','Rojo','Verde'].map((name,index) => ({
  id:`00000000-0000-4000-8000-00000000000${index+1}`,
  album_name:name, artist_name:'Artista de Prueba', image_url:'/musiclub_logo.png',
  spotify_link:'https://open.spotify.com/album/'+String(index+1).padStart(22,'0'),apple_music_link:'https://music.apple.com/mx/album/fixture/'+(1000+index),
  genres:[['Pop'],['Rock'],['Jazz']][index], release_type:'ALBUM', release_year:2025,
  release_date:'2025-01-01', created_at:'2025-01-01T00:00:00Z', reviews_enabled:true,
  tracks:[{id:`track-${index}`,name:'Canción de prueba',track_number:1}], total_tracks:1,
}));
export const reviews=albums.map((album,index)=>({
  id:`review-${index}`, album_id:album.id, reviewer_name:index===2?'Otra persona actual':'Miembro de Prueba',
  rating_general:8, comment:index===2?'':'Una reseña de prueba.', created_at:`2025-01-0${index+2}T00:00:00Z`,
}));
export const tables={albums, public_reviews:reviews, public_profiles:[], public_cover_ratings:[],record_club_upcoming:[],record_club_trending:[]};
// Private annual preview fixtures: never included in public catalog responses.
tables.profiles=[{id:'00000000-0000-4000-8000-000000000081',name:'Eugenio',email:'eugenioturcott@gmail.com'},{id:'00000000-0000-4000-8000-000000000082',name:'Abel',email:'abel-preview@example.test'}];
tables.reviews=[{id:'annual-abel',album_id:albums[0].id,reviewer_email:'abel-preview@example.test',reviewer_name:'Abel',rating_general:9,track_ratings:{'track-0':9},created_at:'2026-11-01T12:00:00Z',albums:{...albums[0],release_year:2026}}];
tables.pool_rooms=[{id:'00000000-0000-4000-8000-000000000000',name:'Musiclub · Sala del club',description:'Un espacio público para escuchar juntos.',visibility:'public',owner_id:null,created_at:'2026-10-26T00:00:00Z'}];
tables.pool_room_members=[];
tables.seasons=[{id:'fixture-season',room_id:tables.pool_rooms[0].id,season_number:1,name:'Primera escucha',description:'Un Pool de esta sala.',is_active:true,is_open:false,appearance:{},max_releases:null}];
tables.public_pool_entries=[];
tables.seasons[0].season_number=2;
tables.seasons.push({id:'fixture-past-season',room_id:tables.pool_rooms[0].id,season_number:1,name:'El origen del club',description:'Nuestra primera escucha compartida.',is_active:false,is_open:false,appearance:{},start_date:'2025-01-01',end_date:'2025-02-01'});
tables.public_pool_entries.push({id:'past-entry',season_id:'fixture-past-season',album_id:albums[0].id,status:'GRADUADO',created_at:'2025-01-01T00:00:00Z',nominated_by:'Miembro de Prueba'});

tables.artist_discographies=[{slug:'artista-de-prueba',name:'Artista de Prueba',refresh_after:'2099-01-01T00:00:00Z',checked_at:'2026-10-20T00:00:00Z',profile:{source:'OFFICIAL',artist:{name:'Artista de Prueba',image:'/musiclub_logo.png',genres:['Pop']},providers:{DEEZER:{status:'ok'}},discography:[{id:'deezer_fixture',name:'Edición compartida oficial',artists:['Artista de Prueba'],release_type:'ALBUM',releaseDate:'2025-02-01',releaseYear:2025,image:'/musiclub_logo.png',sources:[{provider:'DEEZER',id:'fixture'},{provider:'APPLE',id:'fixture-apple'}]}]}}];

tables.record_club_upcoming=[{id:'upcoming-fixture',slug:'artista-proximo-estreno-oficial',artist_slug:'artista-proximo',artist_name:'Artista Próximo',album_name:'Estreno oficial',release_type:'ALBUM',release_date:'2099-01-01',image_url:'/musiclub_logo.png',tracks:[],total_tracks:10}];

// Historical variant rows remain readable, while the public catalogue groups them with the standard release.
tables.albums.push({...albums[0],id:'clean-variant-fixture',album_name:'Azul (Clean)',tracks:[{id:'clean-track',name:'Canción de prueba',track_number:1}]});
tables.public_reviews.push({...reviews[0],id:'clean-variant-review',album_id:'clean-variant-fixture',reviewer_name:'Otra persona',comment:'Reseña de la variante limpia.',created_at:'2025-01-01T00:00:00Z'});

tables.artist_discographies.push({slug:'the-weeknd',name:'the weeknd',refresh_after:'2099-01-01',updated_at:'2026-10-01',profile:{source:'OFFICIAL',artist:{name:'the weeknd',genres:['Pop']},discography:[{id:'deezer_weeknd_fixture',name:'Starboy',artists:['The Weeknd'],release_type:'ALBUM',releaseDate:'2016-11-25',image:'/musiclub_logo.png',sources:[{provider:'DEEZER',id:'weeknd_fixture'},{provider:'APPLE',id:'weeknd_apple_fixture'}]}]}});

for(const review of tables.public_reviews.filter(review=>[albums[0].id,'clean-variant-fixture'].includes(review.album_id))) review.feeling='intrigado';

albums[0].tracks.push({id:'qa-second',name:'Segunda canción',track_number:2},{id:'qa-third',name:'Tercera canción',track_number:3});
albums[0].total_tracks=3;
Object.assign(reviews[0],{rating_produccion:5,rating_composicion:4,rating_letras:3,rating_originalidad:4,rating_cohesion:5,rating_replay:4,track_ratings:{'qa-third':9,'track-0':9,'qa-second':10},favorite_track:'qa-second'});
// A lone perfect score must never displace an album with two community reviews.
reviews[2].rating_general=10;

// Rankings use registered public profiles, including people with no reviews.
tables.grammy_events=[{id:'grammys-2027',status:'open',published_at:'2026-11-17T00:00:00Z',source_url:'https://www.grammy.com/'}];
tables.grammy_nominees=[0,1].map(i=>({id:`20000000-0000-4000-8000-00000000000${i+1}`,event_id:'grammys-2027',category_id:'album-of-the-year',title:albums[i].album_name,artist:albums[i].artist_name,image_url:albums[i].image_url,albums:albums[i],spotify_url:'https://open.spotify.com/album/fixture',apple_music_url:'https://music.apple.com/album/fixture',youtube_url:'https://music.youtube.com/watch?v=fixture',deezer_url:'https://www.deezer.com/album/fixture'}));
for(const [index,name] of [...new Set(tables.public_reviews.map(r=>r.reviewer_name).filter(Boolean))].entries()) tables.public_profiles.push({id:`registered-fixture-${index}`,name,avatar_url:null,role:"user"});

// A real content timestamp must survive aggregation and reach the server-rendered release metadata.
albums[0].public_content_updated_at='2026-11-12T18:00:00Z';

// Exercise unassociated release discovery and person categories, even with a catalog association.
tables.grammy_nominees.push({id:'20000000-0000-4000-8000-000000000003',event_id:'grammys-2027',category_id:'song-of-the-year',title:'Canción sin ficha',artist:'Artista de Prueba'},{id:'20000000-0000-4000-8000-000000000004',event_id:'grammys-2027',category_id:'producer-of-the-year-non-classical',title:'Creador de Prueba',albums:albums[0]});

// One verified artist can have a featured work whose primary credit is someone else.
tables.artist_discographies.push({slug:'tinashe-de-prueba',name:'Tinashe de Prueba',refresh_after:'2099-01-01',profile:{source:'OFFICIAL',artist:{name:'Tinashe de Prueba',genres:['Pop'],image:'/musiclub_logo.png'},discography:[
 {id:'1234567890123456789012',name:'Quantum Baby',artists:['Artista Principal'],release_type:'ALBUM',releaseDate:'2024-08-16',totalTracks:8,image:'/musiclub_logo.png',genres:['Pop'],mbid:'11111111-1111-4111-8111-111111111111',sources:[{provider:'SPOTIFY',id:'1234567890123456789012',url:'https://open.spotify.com/album/1234567890123456789012'}]},
 {id:'itunes_quantum_test',name:'QUANTUM BABY',artists:['Tinashe de Prueba'],release_type:'ALBUM',releaseDate:'2024-08-16',totalTracks:10,image:'/musiclub_logo_3.png',sources:[{provider:'APPLE',id:'123'},{provider:'DEEZER',id:'456'}]}
]}});

// Same recordings with different provider format labels; true editions stay distinct.
const formatTracks=Array.from({length:7},(_,i)=>({id:'format-track-'+i,name:'Grabación '+i,duration_ms:120000+i*1000,disc_number:1,track_number:i+1}));
tables.artist_discographies.push({slug:'formatos-verificados',name:'Formatos Verificados',refresh_after:'2099-01-01',profile:{source:'OFFICIAL',classificationVerification:{version:1,unavailable:0},artist:{name:'Formatos Verificados',image:'/musiclub_logo.png',genres:['Pop']},discography:[
 {id:'format-spotify',name:'Una misma obra',artists:['Formatos Verificados'],source:'SPOTIFY',release_type:'ALBUM',releaseDate:'2025-01-01',totalTracks:7,tracks:formatTracks,image:'/musiclub_logo.png',sources:[{provider:'SPOTIFY',id:'f'.repeat(22)}]},
 {id:'format-apple',name:'Una misma obra - EP',artists:['Formatos Verificados'],source:'APPLE',release_type:'EP',releaseDate:'2025-01-01',totalTracks:7,tracks:formatTracks,image:'/musiclub_logo.png',sources:[{provider:'APPLE',id:'777'}]},
 {id:'format-single',name:'Una misma obra',artists:['Formatos Verificados'],source:'SPOTIFY',release_type:'SENCILLO',releaseDate:'2025-01-01',totalTracks:1,tracks:formatTracks.slice(0,1),image:'/musiclub_logo.png',sources:[{provider:'SPOTIFY',id:'g'.repeat(22)}]},
 {id:'format-remaster',name:'Una misma obra (2026 Remaster)',artists:['Formatos Verificados'],source:'SPOTIFY',release_type:'ALBUM',releaseDate:'2026-01-01',totalTracks:7,tracks:formatTracks,image:'/musiclub_logo.png',sources:[{provider:'SPOTIFY',id:'h'.repeat(22)}]},
]}});

// Single-provider editions remain visible with lower weighted relevance.
tables.artist_discographies[0].profile.discography.push({id:'itunes_only_fixture',name:'Sólo Apple sin verificar',artists:['Artista de Prueba'],release_type:'ALBUM',releaseDate:'2025-03-01',image:'/musiclub_logo.png',sources:[{provider:'APPLE',id:'only-fixture'}]});

// Disc grouping and stored palettes are exercised on the existing release.
albums[0].tracks[2].disc_number=2;
albums[0].dominant_colors=['#2878c0','#db477b'];albums[0].palette_image_url=albums[0].image_url;
tables.artist_discographies[0].dominant_colors=['#3a536f','#c14c79'];tables.artist_discographies[0].palette_image_url='/musiclub_logo.png';

// First-visit artist palette generation has no precomputed color fixture.
tables.artist_discographies.push({slug:"artista-color",name:"Artista Color",refresh_after:"2099-01-01",profile:{source:"OFFICIAL",artist:{name:"Artista Color",image:"/musiclub_logo.png",genres:["Pop"]},discography:[{id:"color-release",name:"Color",release_type:"ALBUM",sources:[{provider:"APPLE",id:"123"}]}]}});
