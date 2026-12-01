import test from 'node:test';
import assert from 'node:assert/strict';
import {grammyListeningRelease,presentGrammyNominees} from '../src/utils/grammyMappings.mjs';
import {suggestedReleases,releaseRelationship} from '../src/utils/relatedReleases.mjs';
import {grammyGamification} from '../src/utils/grammyRewards.mjs';
import {grammyCorrectionSql} from '../scripts/lib/grammy-correction-sql.mjs';
import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
import {grammyViewingLink} from '../src/data/grammyViewingLinks.mjs';
import {grammyListeningProgress} from '../src/utils/grammyListening.mjs';
import identity from '../src/utils/catalogReleaseIdentity.cjs';
import lookup from '../src/utils/publicReleaseLookup.cjs';
const track={id:'recording',name:'Mi canción',isrc:'TEST123',duration_ms:180000};
const single={id:'single',album_name:'Mi canción',artist_name:'Artista',release_type:'SENCILLO',total_tracks:1,tracks:[track]};
const album={id:'album',album_name:'El álbum',artist_name:'Artista',release_type:'ALBUM',release_date:'2026-01-01',tracks:[track,{id:'other',name:'Otra'}]};
const deluxe={...album,id:'deluxe',album_name:'El álbum (Deluxe)',release_date:'2026-03-01',tracks:[...album.tracks,{id:'bonus',name:'Bonus'}]};
const nominee={id:'nominee',title:'Mi canción',artist:'Artista',album_id:'single',albums:single,image_url:'single-cover.jpg'};

test('song listening destination prefers its standard album while keeping the nominated artwork and ballot identity',()=>{
 const [n]=presentGrammyNominees([{...nominee,category_id:'song'}],[{id:'song',kind:'song'}],[single,deluxe,album]);
 assert.equal(n.album_id,'album');assert.equal(n.albums.id,'album');assert.equal(n.id,nominee.id);assert.equal(n.image_url,'single-cover.jpg');
 assert.equal(grammyListeningRelease(nominee,{kind:'song'},[single]).id,'single');
});
test('album nominations and people cannot be replaced by a same-title song',()=>{
 assert.equal(grammyListeningRelease({...nominee,title:album.album_name,albums:album},{kind:'album'},[deluxe,album]).id,'album');
 assert.equal(grammyListeningRelease(nominee,{kind:'person'},[album]),null);
 const wrong={...album,id:'wrong',artist_name:'Homónimo'};
 assert.equal(grammyListeningRelease(nominee,{kind:'song'},[wrong,single]).id,'single');
});
test('a remix never routes to the original recording through a title-only match',()=>{
 const remix={...single,album_name:'Mi canción (Remix)',tracks:[{...track,id:'remix',name:'Mi canción (Remix)',isrc:'REMIX456'}]};
 assert.equal(grammyListeningRelease({...nominee,title:remix.album_name,albums:remix},{kind:'song'},[album,remix]).id,'single');
});
test('a nominated featured recording cannot be substituted by the original album version',()=>{
 const original={...track,name:'Mi canción',isrc:'ORIGINAL'},feature={...track,id:'feature',name:'Mi canción (with Invitada)',isrc:'FEATURE'};
 const nominated={...single,tracks:[feature,original],total_tracks:2};
 const originalAlbum={...album,tracks:[original]};
 assert.equal(grammyListeningRelease({...nominee,albums:nominated},{kind:'song'},[nominated,originalAlbum]).id,'single');
});
test('same artist and same song title do not resolve an ambiguous recording without evidence',()=>{
 const empty={...single,tracks:[],total_tracks:null};
 const first={...album,id:'first',tracks:[{...track,isrc:'ONE'}]},second={...album,id:'second',album_name:'Otro álbum',tracks:[{...track,isrc:'TWO'}]};
 assert.equal(grammyListeningRelease({...nominee,albums:empty},{kind:'song'},[empty,first,second]).id,empty.id);
});
test('suggestions relate recordings and editions without recommending an entire artist discography',()=>{
 const unrelated={...album,id:'unrelated',album_name:'Otro álbum',tracks:[{id:'different',name:'Otra distinta'}]};
 const wrongArtist={...single,id:'homonym',artist_name:'Otra persona'};
 const result=suggestedReleases(album,[album,single,deluxe,unrelated,wrongArtist]);
 assert.deepEqual(new Set(result.map(r=>r.id)),new Set(['single','deluxe']));
 assert.equal(releaseRelationship(album,unrelated),null);assert.equal(releaseRelationship(album,wrongArtist),null);
});
test('repeated recordings do not inflate a related release match',()=>{
 const a={...album,tracks:[track,track]},b={...album,id:'b',album_name:'Otra obra',tracks:[track,{id:'no',name:'No',isrc:'OTHER'}]};
 assert.equal(releaseRelationship(a,b),null);
});
test('a documentary without an audio release gets its official destination instead of a fictitious musical release',()=>{
 const n={id:'440a3b4a-1610-41ee-8c05-4db2950ba581',category_id:'best-music-film',title:'Lilith Fair'},c={id:'best-music-film',kind:'song'};
 assert.match(grammyViewingLink(n,c).url,/hulu\.com\/movie/);
 assert.equal(grammyViewingLink({...n,album_id:'published-soundtrack'},c),null);
 assert.equal(grammyListeningProgress([n],[c]).totalReleases,0);
});
test('badge thresholds and combined gem conditions use confirmed results with AND, never predictions',()=>{
 const names=p=>new Set(grammyGamification(p).badges.map(b=>b.material));
 assert.deepEqual([...names({correct_count:1,normal_correct:1})],['Madera']);
 assert.ok(!names({correct_count:9}).has('Bronce'));assert.ok(names({correct_count:10}).has('Bronce'));
 assert.ok(!names({correct_count:24}).has('Plata'));assert.ok(names({correct_count:25}).has('Plata'));
 assert.ok(!names({correct_count:49}).has('Oro'));assert.ok(names({correct_count:50}).has('Oro'));
 assert.ok(names({new_correct:1}).has('Zafiro'));assert.ok(names({general_correct:2}).has('Esmeralda'));
 assert.ok(!names({new_correct:1,general_correct:1}).has('Rubí'));assert.ok(names({new_correct:1,general_correct:2}).has('Rubí'));
 for(const p of [{new_correct:5,general_correct:5},{new_correct:4,general_correct:6}])assert.ok(!names(p).has('Diamante'));
 assert.ok(names({new_correct:5,general_correct:6}).has('Diamante'));
 assert.equal(grammyGamification({predictions:100}).badges.length,0);
});

test('catalog corrections preserve ballots and existing recordings, and stop on an association changed since audit',async()=>{
 const db=new PGlite(),old='00000000-0000-4000-8000-000000000001',next='00000000-0000-4000-8000-000000000002',nom='10000000-0000-4000-8000-000000000001';
 const plan={eventId:'grammys-2027',albums:[{id:next,album_name:"L'álbum",artist_name:'Artista',release_type:'ALBUM',release_date:'2026-01-01',release_year:2026,total_tracks:1,tracks:[track],genres:['Pop'],image_url:'https://example.test/cover.jpg'}],tracklists:[{id:old,total_tracks:1,tracks:[{...track,name:'Reemplazo indebido'}]}],nominees:[{id:nom,before_album_id:old,album_id:next,image_url:'https://example.test/single.jpg',spotify_url:null,apple_music_url:null,youtube_url:null,deezer_url:null}]};
 try{
  await db.exec(`create table albums(id uuid primary key,album_name text,artist_name text,release_type text,release_date date,release_year int,total_tracks int,tracks jsonb,genres text[],image_url text,spotify_link text,apple_music_link text,other_link text,reviews_enabled bool,dominant_colors text[],palette_image_url text);create table grammy_nominees(id uuid primary key,event_id text,album_id uuid references albums(id),image_url text,spotify_url text,apple_music_url text,youtube_url text,deezer_url text);create table grammy_predictions(nominee_id uuid references grammy_nominees(id));`);
  await db.query('insert into albums(id,tracks) values($1,$2)',[old,JSON.stringify([track])]);await db.query('insert into grammy_nominees(id,event_id,album_id) values($1,$2,$3)',[nom,'grammys-2027',old]);await db.query('insert into grammy_predictions values($1)',[nom]);
  await db.exec(grammyCorrectionSql(plan));
  assert.equal((await db.query('select album_id from grammy_nominees')).rows[0].album_id,next);
  assert.equal((await db.query('select count(*)::int n from grammy_predictions')).rows[0].n,1);
  assert.deepEqual((await db.query('select tracks from albums where id=$1',[old])).rows[0].tracks,[track]);
  await assert.rejects(db.exec(grammyCorrectionSql(plan)),/asociación cambió/);
 }finally{await db.close();}
});

test('the reviewed correction manifest has complete unique releases and an evidence trail for every nominee',async()=>{
 const p=JSON.parse(await readFile(new URL('../scripts/data/grammy-2027-v1240.json',import.meta.url),'utf8'));
 assert.equal(p.audit.length,p.checked);assert.equal(new Set(p.audit.map(n=>n.id)).size,p.checked);
 for(const a of p.albums){assert.ok(a.genres.length&&a.image_url);assert.equal(a.total_tracks,a.tracks.length);assert.ok(a.dominant_colors?.length);}
 for(const n of p.audit)assert.ok(n.status==='portrait-checked'||n.sources.length,n.title);
 for(const e of p.extensions)for(const old of e.before_tracks)assert.ok(e.tracks.some(t=>t.id===old.id),old.id);
 assert.doesNotThrow(()=>grammyCorrectionSql(p));
 const privateKeys=new Set(['email','user_id','reviewer_email','access_token','refresh_token']);
 function inspect(o){if(!o||typeof o!=='object')return;for(const [key,value]of Object.entries(o)){assert.ok(!privateKeys.has(key),key);inspect(value);}}
 inspect(p);
});

test('an explicit tracklist completion cannot drop an existing rated recording',()=>{
 assert.throws(()=>grammyCorrectionSql({eventId:'grammys-2027',nominees:[],albums:[],extensions:[{id:'00000000-0000-4000-8000-000000000001',before_tracks:[track],tracks:[{...track,id:'replacement'}],total_tracks:1}]}),/conservar todas las grabaciones/);
});

test('same-title albums and singles resolve by format, including a stale index and old UUID links',async()=>{
 const one={...single,id:'single-id',album_name:'Homónimo',spotify_link:'https://open.spotify.com/album/single'},many={...album,id:'album-id',album_name:'Homónimo',spotify_link:'https://open.spotify.com/album/album'};
 assert.equal(identity.selectExactRelease([one,many],{release_type:'ALBUM'}).id,many.id);
 assert.equal(identity.selectExactRelease([many,one],{release_type:'SENCILLO'}).id,one.id);
 assert.equal(identity.selectExactRelease([one,many],{}),null);
 assert.equal(identity.selectExactRelease([one],{release_type:'ALBUM'}),null);
 assert.equal(identity.selectExactRelease([one],{release_type:'ALBUM',spotify_link:one.spotify_link}).id,one.id);
 const slug='artista-homonimo',fresh=async()=>[one,many];
 assert.equal((await lookup.resolvePublicRelease(slug,[one,many],fresh,'albumes')).album.id,many.id);
 assert.equal((await lookup.resolvePublicRelease(slug,[many,one],fresh,'sencillos')).album.id,one.id);
 assert.equal((await lookup.resolvePublicRelease(slug,[one],fresh,'albumes')).album.id,many.id);
 assert.equal((await lookup.resolvePublicRelease(one.id,[one,many],fresh,'albumes')).album.id,one.id);
});

test('the catalog constraint separates release formats without moving existing reviews',async()=>{
 const db=new PGlite();try{
  await db.exec("create table albums(id int primary key,album_name text,artist_name text,release_type text,unique(album_name,artist_name));alter table albums rename constraint albums_album_name_artist_name_key to unique_album_artist;create table reviews(album_id int references albums(id));insert into albums values(1,'Homónimo','Artista','SENCILLO');insert into reviews values(1);");
  await db.exec(await readFile(new URL('../supabase/migrations/20261201170912_release_format_identity.sql',import.meta.url),'utf8'));
  await db.exec("insert into albums values(2,'Homónimo','Artista','ALBUM');");
  assert.equal((await db.query('select album_id from reviews')).rows[0].album_id,1);
  await assert.rejects(db.exec("insert into albums values(3,'Homónimo','Artista','ALBUM')"),/unique_album_artist/);
  await db.exec("insert into albums values(4,'Sin formato','Artista',null)");await assert.rejects(db.exec("insert into albums values(5,'Sin formato','Artista',null)"),/unique_album_artist/);
 }finally{await db.close();}
});
