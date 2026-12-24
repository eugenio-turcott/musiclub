import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {createSoundIndex,buildSoundCandidates,drawSoundCandidate,buildSoundMap,restoreSoundRoute,routeConnection} from '../src/utils/soundRoutes.mjs';
import {genreAuditBaseline,evaluateGenreEvidence,genreAuditSummary} from '../src/utils/genreAudit.mjs';
import {createGenreSourceReader,collectGenreEvidence,discogsAuthorization,hasDiscogsCredentials} from '../src/services/genreAuditSources.mjs';
import {processGenreAudit} from '../src/services/genreAuditWorker.mjs';
import {createGenreLibrary,searchGenreLibrary,filterGenreCrossing,relatedLibraryGenres} from '../src/utils/genreLibrary.mjs';
import genreCatalog from '../src/utils/genreCatalog.cjs';
const album=(id,genres=['Rock'],extra={})=>({id,album_name:`Disco ${id}`,artist_name:`Artista ${id}`,release_type:'ALBUM',genres,...extra});
const evidence=(provider,genres,extra={})=>({provider,genres,status:'ok',match:'exact',scope:'release',...extra});
test('the vinyl library includes the whole registered vocabulary, including styles with no local releases',()=>{
 const library=createGenreLibrary([album('a',['Rock','Pop']),album('b',['Rock'])]);
 assert.equal(library.rows.length,genreCatalog.GENRES.length);assert.ok(library.rows.length>2000);
 assert.equal(library.byId.get('rock').count,2);assert.equal(library.byId.get('aak').count,0);
 assert.equal(searchGenreLibrary(library).length,genreCatalog.GENRES.length);assert.equal(searchGenreLibrary(library,{availableOnly:true}).length,1);
 assert.equal(searchGenreLibrary(library,{query:'clasica'})[0].id,'classical');
 assert.equal(searchGenreLibrary(library,{query:'género inexistente total'}).length,0);
});
test('connecting destinations explores their union with one primary genre and never mutates a release',()=>{
 const rows=[album('a',['Pop','Rock']),album('b',['Rock']),album('c',['Jazz'])],snapshot=JSON.stringify(rows);
 assert.deepEqual(filterGenreCrossing(rows,'pop','rock').map(row=>row.id),['a','b']);
 assert.deepEqual(filterGenreCrossing(rows,'pop','jazz').map(row=>row.id),['a','c']);assert.equal(JSON.stringify(rows),snapshot);
 const library=createGenreLibrary(rows),related=relatedLibraryGenres(library,'rock');
 assert.ok(related.every(row=>row.shared===0&&row.kind==='family'));
 assert.ok(relatedLibraryGenres(library,'aak').every(row=>row.kind!=='shared'));
});
test('routes preserve distinct editions, ignore archived releases and retain unknown genres without inventing labels',()=>{
 const rows=[album('a'),album('b',['Pop'],{album_name:'Disco a',artist_name:'Artista a'}),album('c',['Rock'],{album_name:'Disco a (Deluxe)',artist_name:'Artista a'}),album('d',[]),album('932194e9-f030-4f95-b107-dc310f1fa2df')];
 const index=createSoundIndex(rows);assert.equal(index.entries.length,3);assert.ok(index.byId.has('a'));assert.ok(index.byId.has('b'));assert.ok(index.byId.has('c'));assert.deepEqual(index.byId.get('d').genres,[]);
});
test('eligible pools, recent route and explicit seed control discovery without excluding the only available release',()=>{
 const index=createSoundIndex([album('a'),album('b'),album('c',['Jazz'])]);
 assert.deepEqual(buildSoundCandidates(index,{allowedIds:['b']}).map(e=>e.album.id),['b']);
 assert.deepEqual(buildSoundCandidates(index,{anchorId:'a',visited:['b']}).map(e=>e.album.id),['c']);
 assert.equal(buildSoundCandidates(index,{anchorId:'a',allowedIds:['a']})[0].album.id,'a');
 assert.equal(buildSoundCandidates(index,{allowedIds:[]}).length,0);
});
test('close and surprise rank differently and explain a real shared genre',()=>{
 const index=createSoundIndex([album('a'),album('b'),album('c',['Classical'])]);
 const close=buildSoundCandidates(index,{anchorId:'a',mode:'close'}),surprise=buildSoundCandidates(index,{anchorId:'a',mode:'surprise'});
 assert.equal(close[0].album.id,'b');assert.equal(close[0].connection.kind,'genre');assert.match(close[0].connection.reason,/Rock/);assert.equal(surprise[0].album.id,'c');
});
test('personalization accepts equivalent-edition reviews and does not invent personal listening facts',()=>{
 const index=createSoundIndex([album('a'),album('b'),album('c',['Jazz'])]);index.byId.get('a').album.edition_member_ids=['a','old'];
 const results=buildSoundCandidates(index,{reviews:[{album_id:'old',rating_general:9}],mode:'close'});
 assert.match(results[0].connection.reason,/afinidad con tus reseñas/);
 assert.doesNotMatch(routeConnection(null,index.entries[0]).reason,/escuchaste|favorito/i);
});
test('all equally ranked releases can be drawn, beyond the first 32 results',()=>{
 const candidates=buildSoundCandidates(createSoundIndex(Array.from({length:100},(_,i)=>album(`id${i}`))),{mode:'close'});
 const ids=new Set(Array.from({length:100},(_,i)=>drawSoundCandidate(candidates,()=>(i+.5)/100).album.id));assert.equal(ids.size,100);assert.equal(drawSoundCandidate([]),null);
});
test('map size stays bounded and route restoration ignores malformed, duplicate and missing IDs',()=>{
 const index=createSoundIndex(Array.from({length:500},(_,i)=>album(`id${i}`,i%2?['Jazz']:['Rock']))),map=buildSoundMap(buildSoundCandidates(index));
 assert.ok(map.nodes.length<=64);assert.ok(map.nodes.every(n=>Number.isFinite(n.x)&&Number.isFinite(n.y)));assert.equal(map.islands.length,2);
 assert.deepEqual(restoreSoundRoute([{id:'id1',at:1},{id:'absent'},{id:'id1',at:2},null],index),[{id:'id1',at:2}]);
});
test('genre baseline audits populated classifications as well as missing metadata',()=>{
 const rows=[genreAuditBaseline(album('a')),genreAuditBaseline(album('b',[])),genreAuditBaseline(album('c',['invented-label']))];
 const report=genreAuditSummary(rows);assert.equal(report.releases,3);assert.equal(report.queued,3);assert.equal(report.missing,1);assert.equal(report.unknown,1);assert.equal(report.broad,1);
});
test('two independent experts are required; duplicate evidence and artist genres never verify a proposal',()=>{
 const row=album('a',['Pop']);
 assert.equal(evaluateGenreEvidence(row,[evidence('MUSICBRAINZ',['Indie Pop']),evidence('MUSICBRAINZ',['Indie Pop'])]).status,'review');
 assert.equal(evaluateGenreEvidence(row,[evidence('MUSICBRAINZ',['Indie Pop']),evidence('APPLE',['Indie Pop'])]).status,'review');
 assert.equal(evaluateGenreEvidence(row,[evidence('MUSICBRAINZ',['Indie Pop']),evidence('DISCOGS',['Indie Pop'],{scope:'artist'})]).status,'review');
 const verified=evaluateGenreEvidence(row,[evidence('MUSICBRAINZ',['Indie Pop']),evidence('DISCOGS',['Indie Pop'])]);assert.equal(verified.status,'verified');assert.ok(verified.proposed.includes('Indie Pop'));assert.deepEqual(verified.before,['Pop']);assert.deepEqual(row.genres,['Pop']);
 const corrected=evaluateGenreEvidence(row,[evidence('MUSICBRAINZ',['Jazz']),evidence('DISCOGS',['Jazz'])]);assert.deepEqual(corrected.proposed,['Jazz']);assert.deepEqual(corrected.before,['Pop']);
});
test('conflicting sources and title mismatches cannot automatically replace a classification',()=>{
 assert.equal(evaluateGenreEvidence(album('a'),[evidence('MUSICBRAINZ',['Rock']),evidence('DISCOGS',['Classical'])]).status,'conflict');
 assert.equal(evaluateGenreEvidence(album('a'),[evidence('DISCOGS',['Pop'],{match:'unconfirmed'})]).status,'unmatched');
});
function cacheDb(){const cache=new Map(),state=new Map();return {cache,state,from(table){const target=table.includes('source_cache')?cache:state;return {select(){return this;},eq(key,value){this.key=value;return this;},async maybeSingle(){return {data:target.get(this.key)||null};},async upsert(row){target.set(row.key||row.provider,row);return {};}};}};}
test('Discogs prefers application credentials, with no personal account authorization or secrets in URLs',()=>{
 assert.equal(discogsAuthorization({DISCOGS_CONSUMER_KEY:'application-key',DISCOGS_CONSUMER_SECRET:'private-secret',DISCOGS_TOKEN:'legacy-token'}),'Discogs key=application-key, secret=private-secret');
 assert.equal(hasDiscogsCredentials({DISCOGS_CONSUMER_KEY:'application-key'}),false);assert.equal(hasDiscogsCredentials({}),false);assert.equal(discogsAuthorization({DISCOGS_TOKEN:' legacy-token '}),'Discogs token=legacy-token');
});
test('Discogs cache excludes images, marketplace and user data and expires within six hours',async()=>{
 const db=cacheDb(),read=createGenreSourceReader({db,now:()=>10000,fetcher:async()=>Response.json({id:42,title:'Release',artists:[{id:1,name:'Artist',thumbnail_url:'restricted-image'}],genres:['Rock'],styles:['Art Rock'],images:[{uri:'restricted'}],lowest_price:42,community:{have:100},tracklist:[{title:'Unused'}]})});
 const result=await read('DISCOGS','https://api.discogs.com/masters/42');assert.deepEqual(Object.keys(result).sort(),['artists','genres','id','styles','title']);
 const cached=[...db.cache.values()][0];assert.equal(Date.parse(cached.expires_at)-10000,6*3600000);assert.equal(cached.key,'DISCOGS:https://api.discogs.com/masters/42');assert.deepEqual(result.artists,[{id:1,name:'Artist'}]);
});
test('source reader caches repeated requests and spaces MusicBrainz calls across persisted provider clocks',async()=>{
 let time=10000,calls=0;const waits=[],db=cacheDb(),read=createGenreSourceReader({db,now:()=>time,sleep:async ms=>{waits.push(ms);time+=ms;},fetcher:async()=>{calls++;return Response.json({title:'A'});}});
 await read('MUSICBRAINZ','https://musicbrainz.org/ws/2/test');await read('MUSICBRAINZ','https://musicbrainz.org/ws/2/test');await read('MUSICBRAINZ','https://musicbrainz.org/ws/2/other');assert.equal(calls,2);assert.deepEqual(waits,[1250]);
});
test('rate-limit responses create a durable cooldown and do not retry aggressively',async()=>{
 let calls=0;const db=cacheDb(),read=createGenreSourceReader({db,now:()=>10000,fetcher:async()=>{calls++;return new Response('',{status:429,headers:{'Retry-After':'120'}});}});
 await assert.rejects(read('MUSICBRAINZ','a'),/temporalmente/);await assert.rejects(read('MUSICBRAINZ','b'),/temporalmente/);assert.equal(calls,1);assert.equal(Date.parse(db.state.get('MUSICBRAINZ').next_at),130000);
});
test('release matching obtains Discogs styles through a verified MusicBrainz relationship, never artist tags',async()=>{
 const release=album('a',['Pop'],{album_name:'Exact Album',artist_name:'Artist'}),calls=[];
 const read=async(provider,url)=>{calls.push(url);if(url.includes('/release-group?'))return {'release-groups':[{id:'group',title:'Exact Album','artist-credit':[{name:'Artist'}]}]};if(provider==='MUSICBRAINZ')return {title:'Exact Album','artist-credit':[{name:'Artist'}],genres:[{name:'Art Pop',count:2}],relations:[{url:{resource:'https://www.discogs.com/master/123-Exact-Album'}}]};return {title:'Exact Album',artists:[{name:'Artist'}],genres:['Pop'],styles:['Art Pop']};};
 const result=await collectGenreEvidence(release,read);assert.equal(calls.filter(url=>!url.includes('zig-zag.fm')).length,3);assert.equal(result.find(s=>s.provider==='DISCOGS').match,'exact');assert.equal(evaluateGenreEvidence(release,result).status,'verified');
});
test('ambiguous exact-title search results stay unresolved rather than picking the first edition',async()=>{
 const row=album('a'),result=await collectGenreEvidence(row,async()=>({'release-groups':[1,2].map(id=>({id,title:row.album_name,'artist-credit':[{name:row.artist_name}]}))}));assert.equal(result[0].status,'ambiguous');assert.equal(evaluateGenreEvidence(row,result).status,'unmatched');
});
function workerDb({changed=false,paused=false}={}){
 const original=album('00000000-0000-4000-8000-000000000001'),row={...original,mbid:null,...(changed?{album_name:'Corrected identity'}:{})};
 const calls=[],writes=[],db={calls,writes,async rpc(name,args){calls.push({name,args});return {data:name==='musiclub_seed_genre_audit'?0:name==='musiclub_claim_genre_audit'?[{album_id:row.id,before_genres:['Rock'],attempts:3,identity_snapshot:{title:original.album_name,artist:original.artist_name,mbid:null}}]:true};},from(table){let update;return {select(){return update?Promise.resolve({data:[{album_id:row.id}]}):this;},eq(){return this;},async maybeSingle(){return {data:table==='albums'?row:table==='musiclub_genre_provider_state'&&paused?{next_at:'2099-01-01T00:00:00Z'}:null};},update(value){update=value;writes.push({table,value});return this;}};}};
 return db;
}
test('worker automatically applies only independently verified changes through the reversible genre-only RPC',async()=>{
 const db=workerDb(),result=await processGenreAudit(db,{providerReady:true,collectEvidence:async()=>[evidence('MUSICBRAINZ',['Art Rock']),evidence('DISCOGS',['Art Rock'])]});
 assert.equal(result.results[0].status,'applied');assert.equal(result.results[0].applied,true);assert.equal(db.calls.filter(c=>c.name==='musiclub_apply_genre_audit').length,1);assert.ok(db.writes.every(w=>w.table==='musiclub_genre_audit'));
});
test('worker keeps conflicting and partial classifications as proposals, without applying them',async()=>{
 for(const sources of [[evidence('MUSICBRAINZ',['Jazz'])],[evidence('MUSICBRAINZ',['Rock']),evidence('DISCOGS',['Classical'])]]){
  const db=workerDb(),result=await processGenreAudit(db,{providerReady:true,collectEvidence:async()=>sources});assert.equal(result.results[0].applied,false);assert.equal(db.calls.some(c=>c.name==='musiclub_apply_genre_audit'),false);
 }
});
test('worker rechecks identity before consulting sources and never applies stale classifications',async()=>{
 const db=workerDb({changed:true});let read=false;
 const result=await processGenreAudit(db,{providerReady:true,collectEvidence:async()=>{read=true;return [];}});assert.equal(read,false);assert.equal(result.results[0].status,'stale');assert.equal(db.calls.some(c=>c.name==='musiclub_apply_genre_audit'),false);
});
test('provider outages retain the verification budget and preserve every classification',async()=>{
 const db=workerDb(),result=await processGenreAudit(db,{providerReady:true,now:()=>10000,collectEvidence:async()=>{throw Object.assign(new Error('Busy'),{until:900000});}});
 assert.equal(result.results[0].status,'unmatched');assert.equal(db.writes[0].value.attempts,2);assert.ok(Date.parse(db.writes[0].value.retry_at)>=900000);assert.equal(db.calls.some(c=>c.name==='musiclub_apply_genre_audit'),false);
});
test('global provider cooldown prevents claiming jobs or making additional source calls',async()=>{
 const db=workerDb({paused:true}),result=await processGenreAudit(db,{providerReady:true});assert.equal(result.checked,0);assert.equal(result.pausedUntil,'2099-01-01T00:00:00Z');assert.deepEqual(db.calls.map(c=>c.name),['musiclub_seed_genre_audit']);assert.equal(db.writes.length,0);
});
test('missing Discogs connection queues every release without wasting requests or verification attempts',async()=>{
 const db=workerDb(),result=await processGenreAudit(db,{providerReady:false});assert.equal(result.blocked,'discogs-connection');assert.equal(result.checked,0);assert.deepEqual(db.calls.map(c=>c.name),['musiclub_seed_genre_audit']);assert.equal(db.writes.length,0);
});
test('private SQL queue includes all records, serializes source work, applies genre-only changes and safely reverses them',async()=>{
 const db=new PGlite(),id='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';
 try{
  await db.exec("create role anon;create role authenticated;create role service_role bypassrls;create table public.albums(id uuid primary key,genres text[],album_name text default 'Title',artist_name text default 'Artist',mbid text);create table public.reviews(id integer primary key,rating numeric);insert into reviews values(1,9);");
  await db.query("insert into albums(id,genres) values($1,'{Rock}'),($2,'{}')",[id,other]);
  await db.exec(await readFile('supabase/migrations/20261223220821_sound_routes_genre_audit.sql','utf8'));
  assert.equal((await db.query('select count(*)::int n from musiclub_genre_audit')).rows[0].n,2);
  const token='00000000-0000-4000-8000-000000000099';
  assert.equal((await db.query('select * from musiclub_claim_genre_audit($1,1)',[token])).rows.length,1);
  assert.equal((await db.query('select * from musiclub_claim_genre_audit($1,1)',[id])).rows.length,0);
  await db.exec("update musiclub_genre_audit set lease_until=now()-interval '1 second' where status='processing'");
  assert.equal((await db.query('select * from musiclub_claim_genre_audit($1,1)',[id])).rows.length,1);
  assert.equal((await db.query("select has_table_privilege('authenticated','musiclub_genre_audit','select') allowed")).rows[0].allowed,false);
  assert.equal((await db.query("select has_function_privilege('anon','musiclub_apply_genre_audit(uuid,boolean)','execute') allowed")).rows[0].allowed,false);
  await db.query("update musiclub_genre_audit set status='verified',proposed_genres='{Art Rock}' where album_id=$1",[id]);
  assert.equal((await db.query('select musiclub_apply_genre_audit($1) ok',[id])).rows[0].ok,true);assert.deepEqual((await db.query('select genres from albums where id=$1',[id])).rows[0].genres,['Art Rock']);
  assert.equal((await db.query('select musiclub_apply_genre_audit($1,true) ok',[id])).rows[0].ok,true);assert.deepEqual((await db.query('select genres from albums where id=$1',[id])).rows[0].genres,['Rock']);
  await db.query("update musiclub_genre_audit set status='verified' where album_id=$1",[id]);await db.query("update albums set album_name='Corrected title' where id=$1",[id]);
  assert.equal((await db.query('select musiclub_apply_genre_audit($1) ok',[id])).rows[0].ok,false);
  await db.query("update musiclub_genre_audit set status='verified' where album_id=$1;",[id]);await db.query("update albums set genres='{Jazz}' where id=$1",[id]);
  assert.equal((await db.query('select musiclub_apply_genre_audit($1) ok',[id])).rows[0].ok,false);assert.equal((await db.query('select rating from reviews')).rows[0].rating,'9');
 }finally{await db.close();}
});
