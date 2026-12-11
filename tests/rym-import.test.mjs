import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {parseRYMCSV,previewRYMEntries,rymCandidates,rymText,RYM_MAX_BYTES} from '../src/utils/rymImport.mjs';
import {validateRYMChoices,boundedImportBody,rymAccountMatches} from '../src/server/rymImport.mjs';
import {resolveRYMContext,rymRPCContext} from '../src/server/rymImportAccess.mjs';
import {buildPersonalAnnual} from '../src/utils/annualRecap.mjs';
import {calculateUserGamification} from '../src/utils/badgeSystem.js';
import {rymPendingReviews,rymDraftSeed,mergeRYMDraft,rymHistoryPage} from '../src/utils/rymPending.mjs';
const header='RYM Album, First Name,Last Name,First Name localized, Last Name localized,Title,Release_Date,Rating,Ownership,Purchase Date,Media Type, Review, Review Title';
const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
const csv=rows=>'\uFEFF'+header+'\r\n'+rows.map(r=>r.map(quote).join(',')).join('\r\n');
const input=(id='1',title='Disco',rating='8',review='',artist='Artista')=>[id,'',artist,'','',title,'2024',rating,'n','','',review,review?'Mis palabras':''];
const album=(id,title='Disco',extra={})=>({id,album_name:title,artist_name:'Artista',release_year:2024,release_type:'ALBUM',spotify_link:'https://open.spotify.com/album/verified',...extra});

test('RYM CSV preserves quoted commas, escaped quotes, multiline writing, Unicode and its existing 1–10 scale',()=>{
 const text=csv([input('1','Disco, "uno"','8','Línea uno\r\nLínea dos, con "comillas".'),['2','Fiona','Apple','','','Tidal','1996','10','n','','','',''],input('3','A &amp; B','1','<script>text only</script>','Érika &amp; José')]);
 const p=parseRYMCSV(text);assert.equal(p.total,3);assert.equal(p.written,2);assert.equal(p.entries[0].title,'Disco, "uno"');assert.equal(p.entries[0].review,'Línea uno\r\nLínea dos, con "comillas".');assert.deepEqual(p.entries.map(r=>r.rating),[8,10,1]);assert.equal(p.entries[1].artist,'Fiona Apple');assert.equal(p.entries[2].artist,'Érika & José');assert.equal(p.entries[2].review,'<script>text only</script>');assert.equal(rymText('&#x1f3b5; &#241;'),'🎵 ñ');assert.equal('reviewedAt' in p.entries[0],false);
});
test('the parser skips unrated/wishlist rows and identical repetitions, without merging conflicting source editions',()=>{
 const p=parseRYMCSV(csv([input('1'),input('1'),input('2','No calificado',''),input('3','Deseado','0'),input('4','Edición',9)]));assert.equal(p.total,2);assert.equal(p.unrated,2);assert.equal(p.repeated,1);
 assert.throws(()=>parseRYMCSV(csv([input('1'),input('1','Otro')])),/datos distintos/);
 for(const text of ['bad,columns\na,b',header+'\n"unclosed',csv([input('1','Disco',11)]),csv([input('1','Disco','4.5')]),csv([input('not-an-id')]),header+'\n1,short'])assert.throws(()=>parseRYMCSV(text));
 assert.throws(()=>parseRYMCSV('x'.repeat(RYM_MAX_BYTES+1)),/2 MB/);assert.throws(()=>parseRYMCSV(csv(Array.from({length:2001},(_,i)=>input(String(i+1))))),/2000/);
});
test('matching keeps the exact artist, edition and year; ambiguous editions need confirmation',()=>{
 const entry=parseRYMCSV(csv([input()])).entries[0];
 const albums=[album('standard'),album('deluxe','Disco (Deluxe)'),album('wrong-artist','Disco',{artist_name:'Otra persona'}),album('old','Disco',{release_year:1995}),album('remix','Disco (Remixes)')];
 let row=previewRYMEntries([entry],albums)[0];assert.equal(row.albumId,'standard');assert.equal(row.status,'matched');assert.ok(!row.candidates.some(c=>c.id==='wrong-artist'));
 row=previewRYMEntries([{...entry,title:'Disco (Deluxe)'}],albums)[0];assert.equal(row.albumId,'deluxe');
 row=previewRYMEntries([entry],[...albums,album('different-edition')])[0];assert.equal(row.albumId,null);assert.equal(row.status,'review');
 assert.equal(rymCandidates(entry,[album('a','Disco',{spotify_link:null}),album('b')])[0].id,'b');
});
test('the preview preserves native reviews and alias editions, and retains unmatched source records privately',()=>{
 const entries=parseRYMCSV(csv([input('1'),input('2','Ausente'),input('3','Importado')])).entries,albums=[album('standard','Disco',{edition_member_ids:['standard','alias']}),album('imported','Importado')];
 const p=previewRYMEntries(entries,albums,[{album_id:'alias'}],[{source_release_id:'3',album_id:'imported'}]);assert.equal(p[0].status,'preserved');assert.equal(p[1].status,'unmatched');assert.equal(p[1].albumId,null);assert.equal(p[2].status,'imported');
 const editions=previewRYMEntries([{...entries[0]},{...entries[0],sourceId:'4'}],albums);assert.ok(editions.every(r=>r.status==='review'&&r.albumId===null));
 const occupied=previewRYMEntries([entries[0]],albums,[],[{source_release_id:'other',album_id:'standard'}])[0];assert.equal(occupied.status,'review');assert.equal(occupied.albumId,null);
});
test('upload and confirmation bounds reject forged choices, invalid encodings, oversized streams and account changes',async()=>{
 const id='00000000-0000-4000-8000-000000000001';const valid={batchId:id,choices:[{sourceId:'1',albumId:id,skip:false,user_id:'foreign',rating:10}]};assert.deepEqual(validateRYMChoices(valid),[{sourceId:'1',albumId:id,skip:false}]);
 for(const v of [{...valid,batchId:'x'},{...valid,choices:[{sourceId:'1',albumId:'wrong',skip:false}]},{...valid,choices:[{sourceId:'1',albumId:null}]},{...valid,choices:[...valid.choices,...valid.choices]}])assert.throws(()=>validateRYMChoices(v));
 assert.equal(await boundedImportBody(new Request('http://localhost',{method:'POST',body:'hello'}),6),'hello');await assert.rejects(boundedImportBody(new Request('http://localhost',{method:'POST',body:'hello'}),4),/límite/);await assert.rejects(boundedImportBody(new Request('http://localhost',{method:'POST',body:new Uint8Array([0xff])})),/UTF-8/);
 assert.equal(rymAccountMatches(new Request('http://localhost',{headers:{'X-Musiclub-Account':'other'}}),{id}),false);
});

const one='00000000-0000-4000-8000-000000000001',two='00000000-0000-4000-8000-000000000002',base='10000000-0000-4000-8000-000000000001',alias='10000000-0000-4000-8000-000000000002',other='10000000-0000-4000-8000-000000000003';
test('RYM pending reviews respect canonical completion and never turn an album rating into track or criterion scores',()=>{
 const release=album(base,'Disco',{edition_member_ids:[base,alias],tracks:[{id:'t1'},{id:'t2'}],total_tracks:2});
 const source={id:'source',album_id:alias,rating:9,review_title:'Recuerdo',review_text:'Mis palabras'};
 const state=rymPendingReviews([source,{id:'unlinked'}],[release],[]);
 assert.equal(state.unlinked,1);assert.equal(state.pending.length,1);assert.match(state.pending[0].link,/\?review=1$/);
 assert.equal(state.pending[0].id,'continue-review:rym:source');
 const seed=rymDraftSeed(state.pending[0],release);
 assert.deepEqual(seed.ratings,{general:9});assert.deepEqual(seed.trackRatings,{});assert.equal(seed.comment,'Recuerdo\n\nMis palabras');
 assert.deepEqual(mergeRYMDraft({ratings:{general:7,produccion:4},trackRatings:{t1:8},comment:''},seed),{ratings:{general:7,produccion:4},trackRatings:{t1:8},comment:''});
 const done=rymPendingReviews([source],[release],[{album_id:base}]);assert.equal(done.pending.length,0);assert.ok(done.completed.has('source'));
 assert.equal(rymDraftSeed({rating:11},release),null);
});
test('only a verified one-track release seeds the track itself, without general criteria, mood or favorite',()=>{
 const release=album(base,'Única',{tracks:[{id:'only',name:'Única'}],total_tracks:1});
 const seed=rymDraftSeed({rating:8},release);assert.deepEqual(seed.ratings,{});assert.deepEqual(seed.trackRatings,{only:8});assert.equal(seed.single,true);
 assert.equal('favoriteTrack' in seed,false);assert.equal('feeling' in seed,false);
 assert.deepEqual(rymDraftSeed({rating:8},{...release,total_tracks:12}).ratings,{general:8});
});
async function setup(){const db=new PGlite();await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('email',current_setting('request.jwt.claim.email',true))$$;grant usage on schema auth to anon,authenticated;grant execute on function auth.uid(),auth.jwt() to anon,authenticated;
 create table profiles(id uuid primary key,name text,email text,avatar_url text);create view public_profiles as select id,name,avatar_url from profiles;grant select on public_profiles to anon,authenticated;
 create table albums(id uuid primary key,album_name text,artist_name text,canonical_album_id uuid);grant select on albums to anon,authenticated;
 create table reviews(id uuid primary key,album_id uuid,reviewer_email text,reviewer_name text,rating_general int,comment text,track_ratings jsonb,created_at timestamptz);alter table reviews enable row level security;grant select on reviews to authenticated;create policy native_own_read on reviews for select to authenticated using(lower(reviewer_email)=lower(auth.jwt()->>'email'));
 insert into auth.users values('${one}'),('${two}');insert into profiles values('${one}','Ana','ana@example.test',null),('${two}','Beto','beto@example.test',null);
 insert into albums values('${base}','Disco','Artista',null),('${alias}','Disco','Artista','${base}'),('${other}','Otro','Artista',null);
 insert into reviews values('${one}','${alias}','ana@example.test','Ana',9,'Nativa intacta','{"t":9}','2026-08-01T12:00:00Z');`);
 await db.exec(await readFile(new URL('../supabase/migrations/20261208170137_rym_history_import.sql',import.meta.url),'utf8'));return db;}
async function asUser(db,id=one){await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.email',$2,false)",[id,id===one?'ana@example.test':'beto@example.test']);await db.exec('set role authenticated');}
async function batch(db,entries,hash='a'){return (await db.query('insert into rym_imports(user_id,file_hash,entries) values(auth.uid(),$1,$2::jsonb) returning id',[hash.repeat(64),JSON.stringify(entries)])).rows[0].id;}
async function confirm(db,id,choices){return (await db.query('select musiclub_confirm_rym_import($1,$2::jsonb) result',[id,JSON.stringify(choices)])).rows[0].result;}

test('atomic confirmation preserves native and alias reviews; imported history does not alter annual activity, XP or native scores',async()=>{
 const db=await setup();try{await asUser(db);const before=(await db.query('select * from reviews')).rows,entries=parseRYMCSV(csv([input('1'),input('2','Otro'),input('3','Sin vincular')])).entries,id=await batch(db,entries);
 const choices=[{sourceId:'1',albumId:base,skip:false},{sourceId:'2',albumId:other,skip:false},{sourceId:'3',albumId:null,skip:false}];const result=await confirm(db,id,choices);assert.deepEqual(result,{imported:2,linked:1,pending:1,preserved:1,duplicates:0,skipped:0});assert.deepEqual(await confirm(db,id,choices),result);assert.equal((await db.query('select * from rym_reviews')).rows.length,2);assert.deepEqual((await db.query('select * from reviews')).rows,before);
 const now=Date.parse('2026-12-09'),beforeAnnual=buildPersonalAnnual(before,[],{now}),afterAnnual=buildPersonalAnnual((await db.query('select * from reviews')).rows,[],{now});assert.deepEqual(afterAnnual,beforeAnnual);
 const g=rows=>calculateUserGamification({reviews:rows,review_count:rows.length,total_tracks_rated:1,avg_score:9}).totalXp;assert.equal(g(before),g((await db.query('select * from reviews')).rows));
}finally{await db.close();}});
test('private drafts and pending rows stay with their owner, while public history exposes only linked presentation fields',async()=>{
 const db=await setup();try{await asUser(db);const entries=parseRYMCSV(csv([input('1','Otro'),input('2','Pendiente')])).entries,id=await batch(db,entries);await confirm(db,id,[{sourceId:'1',albumId:other,skip:false},{sourceId:'2',albumId:null,skip:false}]);await asUser(db,two);assert.equal((await db.query('select * from rym_imports')).rows.length,0);assert.equal((await db.query('select * from rym_reviews where album_id is null')).rows.length,0);await assert.rejects(confirm(db,id,[]),/no permitida/);
 await assert.rejects(db.query('insert into rym_imports(user_id,file_hash,entries) values($1,$2,$3::jsonb)',[one,'b'.repeat(64),JSON.stringify(entries)]),/row-level security/);
 await db.exec('reset role;set role anon');const pub=(await db.query('select * from public_rym_reviews')).rows;assert.equal(pub.length,1);assert.equal(pub[0].reviewer_name,'Ana');assert.ok(!('imported_at' in pub[0]));assert.ok(!('email' in pub[0]));assert.equal((await db.query('select id from rym_reviews where album_id is null')).rows.length,0);await assert.rejects(db.query('select batch_id,imported_at from rym_reviews'),/permission denied/);await assert.rejects(db.query('select * from rym_imports'),/permission denied/);await assert.rejects(db.query('select musiclub_confirm_rym_import($1,$2::jsonb)',[id,'[]']),/permission denied/);
}finally{await db.close();}});
test('confirmation is all-or-nothing, checks every source row, and keeps distinct source editions as private pending history',async()=>{
 const db=await setup();try{await asUser(db);const entries=parseRYMCSV(csv([input('1','Otro'),input('2','Otra edición')])).entries,id=await batch(db,entries);
 await assert.rejects(confirm(db,id,[{sourceId:'1',albumId:other,skip:false}]),/selección/i);await assert.rejects(confirm(db,id,[{sourceId:'wrong',albumId:other,skip:false},{sourceId:'2',albumId:null,skip:false}]),/selección/i);await assert.rejects(confirm(db,id,[{sourceId:'1',albumId:other,skip:false},{sourceId:'2',albumId:'ffffffff-ffff-ffff-ffff-ffffffffffff',skip:false}]),/no existe/);assert.equal((await db.query('select * from rym_reviews')).rows.length,0);
 const result=await confirm(db,id,[{sourceId:'1',albumId:other,skip:false},{sourceId:'2',albumId:other,skip:false}]);assert.equal(result.imported,2);assert.equal(result.linked,1);assert.equal(result.pending,1);
 const next=await batch(db,entries,'b');assert.equal((await confirm(db,next,[{sourceId:'1',albumId:other,skip:false},{sourceId:'2',albumId:null,skip:false}])).duplicates,2);
}finally{await db.close();}});
test('linking later preserves current native reviews, rejects foreign ownership and never overwrites another imported rating',async()=>{
 const db=await setup();try{await asUser(db);const entries=parseRYMCSV(csv([input('1','Pendiente'),input('2','Otro')])).entries,id=await batch(db,entries);await confirm(db,id,[{sourceId:'1',albumId:null,skip:false},{sourceId:'2',albumId:other,skip:false}]);const row=(await db.query("select id from rym_reviews where source_release_id='1'")).rows[0].id;
 const link=async a=>(await db.query('select musiclub_link_rym_review($1,$2) result',[row,a])).rows[0].result;
 assert.equal((await link(base)).status,'preserved');assert.equal((await link(other)).status,'duplicate');assert.equal((await db.query('select album_id from rym_reviews where id=$1',[row])).rows[0].album_id,null);
 await asUser(db,two);await assert.rejects(link(other),/no permitida/);await asUser(db);await db.exec("reset role;insert into albums values('10000000-0000-4000-8000-000000000004','Ahora disponible','Artista',null);");await asUser(db);assert.equal((await link('10000000-0000-4000-8000-000000000004')).status,'linked');assert.equal((await db.query('select rating from rym_reviews where id=$1',[row])).rows[0].rating,8);await assert.rejects(db.query('update rym_reviews set rating=10 where id=$1',[row]),/permission denied/);
}finally{await db.close();}});


test('administrative context requires a verified administrator and resolves the target through the server only',async()=>{
 const actor={id:one,email:'eugenioturcott@gmail.com'},target={id:two,email:'beto@example.test'};let privilegedReads=0;
 const db={auth:{admin:{getUserById:async id=>{privilegedReads++;assert.equal(id,two);return {data:{user:target}};}}}};
 const request=(targetId=two,account=one)=>new Request('http://localhost',{headers:{'X-Musiclub-Account':account,'X-Musiclub-RYM-Target':targetId}});
 const auth={user:actor,db:{personal:true}};
 const ctx=await resolveRYMContext(request(),auth,()=>db);assert.equal(ctx.db,db);assert.equal(ctx.user,target);assert.deepEqual(rymRPCContext(ctx),{p_target:two,p_target_email:target.email,p_actor:one});
 const calls=privilegedReads;
 await assert.rejects(resolveRYMContext(request(),{user:{id:one,email:'ordinary@example.test',user_metadata:{role:'admin'}},db:{}},()=>{throw new Error('must not create service client');}),e=>e.status===403);
 await assert.rejects(resolveRYMContext(request(two,'another-account'),auth,()=>db),e=>e.status===409);
 await assert.rejects(resolveRYMContext(request('bad-id'),auth,()=>db),e=>e.status===400);
 assert.equal(privilegedReads,calls);
 const own=await resolveRYMContext(new Request('http://localhost'),auth,()=>{throw new Error('No elevated connection for own account');});assert.equal(own.db,auth.db);assert.deepEqual(rymRPCContext(own),{});
 await assert.rejects(resolveRYMContext(request(),auth,()=>({auth:{admin:{getUserById:async()=>({error:new Error('not found')})}}})),e=>e.status===404);
});

async function adminSetup(){const db=await setup();await db.exec('create role service_role bypassrls;grant usage on schema public to service_role;grant select on albums,reviews to service_role;');await db.exec(await readFile(new URL('../supabase/migrations/20261208180516_rym_admin_import.sql',import.meta.url),'utf8'));return db;}
async function adminBatch(db,entries,target=two){await db.exec('reset role;set role service_role');return (await db.query('insert into rym_imports(user_id,file_hash,entries,prepared_by) values($1,$2,$3::jsonb,$4) returning id',[target,'c'.repeat(64),JSON.stringify(entries),one])).rows[0].id;}
async function adminConfirm(db,id,choices,target=two){return (await db.query('select musiclub_admin_confirm_rym_import($1,$2::jsonb,$3,$4,$5) result',[id,JSON.stringify(choices),target,target===two?'beto@example.test':'ana@example.test',one])).rows[0].result;}

test('an admin import writes only the selected account, preserves its native reviews, and records the real actor atomically',async()=>{
 const db=await adminSetup();try{
 await db.exec(`insert into reviews values('${two}','${alias}','beto@example.test','Beto',8,'También nativa','{}','2026-09-01T12:00:00Z');`);const before=(await db.query('select * from reviews order by id')).rows;
 const entries=parseRYMCSV(csv([input('1'),input('2','Otro',9),input('3','Pendiente',7)])).entries,id=await adminBatch(db,entries),choices=[{sourceId:'1',albumId:base,skip:false},{sourceId:'2',albumId:other,skip:false},{sourceId:'3',albumId:null,skip:false}];
 const result=await adminConfirm(db,id,choices);assert.deepEqual(result,{imported:2,linked:1,pending:1,preserved:1,duplicates:0,skipped:0});assert.deepEqual(await adminConfirm(db,id,choices),result);
 const rows=(await db.query('select user_id,rating from rym_reviews order by rating')).rows;assert.deepEqual(rows.map(r=>r.user_id),[two,two]);assert.deepEqual(rows.map(r=>r.rating),[7,9]);
 const actions=(await db.query('select actor_id,target_id,action from rym_admin_actions')).rows;assert.deepEqual(actions,[{actor_id:one,target_id:two,action:'confirm'}]);assert.equal((await db.query('select prepared_by from rym_imports where id=$1',[id])).rows[0].prepared_by,one);
 await db.exec('reset role');assert.deepEqual((await db.query('select * from reviews order by id')).rows,before);
 await asUser(db,two);assert.equal((await db.query('select id from rym_reviews where user_id=auth.uid()')).rows.length,2);await assert.rejects(db.query('select * from rym_admin_actions'),/permission denied/);
 await asUser(db);assert.equal((await db.query('select id from rym_reviews where album_id is null')).rows.length,0);
 }finally{await db.close();}
});

test('member and anonymous roles cannot call administrative RPCs, forge the upload actor or see the administrative audit',async()=>{
 const db=await adminSetup();try{await asUser(db);
 await assert.rejects(db.query('select musiclub_admin_confirm_rym_import($1,$2::jsonb,$3,$4,$5)',[one,'[]',two,'beto@example.test',one]),/permission denied/);
 await assert.rejects(db.query('insert into rym_imports(user_id,file_hash,entries,prepared_by) values($1,$2,$3::jsonb,$4)',[one,'d'.repeat(64),JSON.stringify(parseRYMCSV(csv([input()])).entries),two]),/permission denied/);
 const id=await batch(db,parseRYMCSV(csv([input('1','Otro')])).entries);assert.equal((await confirm(db,id,[{sourceId:'1',albumId:other,skip:false}])).imported,1);
 await db.exec('reset role;set role anon');await assert.rejects(db.query('select musiclub_admin_link_rym_review($1,$2,$3,$4,$5)',[one,base,two,'beto@example.test',one]),/permission denied/);await assert.rejects(db.query('select * from rym_admin_actions'),/permission denied/);
 }finally{await db.close();}
});

test('administrative confirmation and linking reject a different target and preserve existing native or imported ratings',async()=>{
 const db=await adminSetup();try{const entries=parseRYMCSV(csv([input('1','Otro'),input('2','Pendiente')])).entries,id=await adminBatch(db,entries),choices=[{sourceId:'1',albumId:other,skip:false},{sourceId:'2',albumId:null,skip:false}];
 await assert.rejects(adminConfirm(db,id,choices,one),/no permitida/);assert.equal((await db.query('select id from rym_reviews')).rows.length,0);
 await adminConfirm(db,id,choices);const row=(await db.query("select id from rym_reviews where source_release_id='2'")).rows[0].id;
 const link=async(target=two,albumId=other)=>(await db.query('select musiclub_admin_link_rym_review($1,$2,$3,$4,$5) result',[row,albumId,target,'beto@example.test',one])).rows[0].result;
 await assert.rejects(link(one),/no permitida/);assert.equal((await link()).status,'duplicate');
 await db.exec(`reset role;insert into albums values('10000000-0000-4000-8000-000000000005','Disponible','Artista',null);set role service_role;`);
 assert.equal((await link(two,'10000000-0000-4000-8000-000000000005')).status,'linked');assert.equal((await db.query('select count(*)::int n from rym_admin_actions')).rows[0].n,2);
 }finally{await db.close();}
});

async function pendingSetup(){
 const db=await adminSetup();await db.exec(`reset role;
 alter table reviews add column rating_produccion int,add column rating_composicion int,add column rating_letras int,add column rating_originalidad int,add column rating_cohesion int,add column rating_replay int,add column feeling text,add column favorite_track text,add column reviewer_avatar text;
 grant insert,update on reviews to authenticated;
 create policy own_insert on reviews for insert to authenticated with check(lower(reviewer_email)=lower(auth.jwt()->>'email'));
 create policy own_update on reviews for update to authenticated using(lower(reviewer_email)=lower(auth.jwt()->>'email')) with check(lower(reviewer_email)=lower(auth.jwt()->>'email'));
 `);await db.exec(await readFile(new URL('../supabase/migrations/20261208185701_rym_pending_reviews.sql',import.meta.url),'utf8'));return db;
}
test('the pending migration closes public RYM history, retains owner access and never changes existing native reviews',async()=>{
 const db=await pendingSetup();try{
 await asUser(db);const entries=parseRYMCSV(csv([input('1','Otro')])).entries,id=await batch(db,entries);await confirm(db,id,[{sourceId:'1',albumId:other,skip:false}]);
 assert.equal((await db.query('select * from rym_reviews')).rows.length,1);
 const native=(await db.query('select * from reviews')).rows[0];assert.equal(native.comment,'Nativa intacta');assert.equal(native.is_historical,false);assert.equal(native.rating_general,9);
 await asUser(db,two);assert.equal((await db.query('select id from rym_reviews')).rows.length,0);await assert.rejects(db.query('select * from public_rym_reviews'),/permission denied/);
 await db.exec('reset role;set role anon');await assert.rejects(db.query('select id from rym_reviews'),/permission denied/);await assert.rejects(db.query('select * from public_rym_reviews'),/permission denied/);
 }finally{await db.close();}
});
test('explicit completion retains historical origin, earns published-review XP and counts in its Musiclub publication year',async()=>{
 const db=await pendingSetup();try{
 await asUser(db,two);const entries=parseRYMCSV(csv([input('1')])).entries,id=await batch(db,entries);await confirm(db,id,[{sourceId:'1',albumId:alias,skip:false}]);
 await db.query(`insert into reviews(id,album_id,reviewer_email,reviewer_name,rating_general,track_ratings,created_at,is_historical) values($1,$2,'beto@example.test','Beto',9,'{"t":8}','2026-12-08',false)`,[two,base]);
 let row=(await db.query('select * from reviews')).rows[0];assert.equal(row.is_historical,true);
 await db.query('update reviews set is_historical=false,rating_general=8 where id=$1',[two]);row=(await db.query('select * from reviews')).rows[0];assert.equal(row.is_historical,true);assert.equal(row.rating_general,8);
 row.albums={id:row.album_id,release_type:'SENCILLO',tracks:[{id:'t',name:'Tema',duration_ms:180000}]};
 const before=calculateUserGamification({reviews:[],review_count:0,total_tracks_rated:0}).totalXp;
 assert.equal(calculateUserGamification({reviews:[row],review_count:1,total_tracks_rated:1,avg_score:8}).activityXp,34);
 assert.ok(calculateUserGamification({reviews:[row],review_count:1,total_tracks_rated:1,avg_score:8}).totalXp>before);
 assert.equal(buildPersonalAnnual([row],[],{now:Date.parse('2026-12-09')}).reviewCount,1);
 const release=album(base,'Disco',{edition_member_ids:[base,alias]});assert.equal(rymPendingReviews((await db.query('select * from rym_reviews')).rows,[release],[row]).pending.length,0);
 await db.query(`insert into reviews(id,album_id,reviewer_email,reviewer_name,is_historical) values($1,$2,'beto@example.test','Beto',true)`,[other,other]);
 const fresh=(await db.query('select * from reviews where id=$1',[other])).rows[0];assert.equal(fresh.is_historical,false);
 await db.query('update reviews set is_historical=true where id=$1',[other]);assert.equal((await db.query('select is_historical from reviews where id=$1',[other])).rows[0].is_historical,false);
 }finally{await db.close();}
});


test('archiving is reversible, private to the owner, and preserves source ratings and published reviews',async()=>{
 const db=await pendingSetup();try{
 await db.exec(await readFile(new URL('../supabase/migrations/20261211170000_v1290_rym_archive.sql',import.meta.url),'utf8'));
 await asUser(db,two);const entries=parseRYMCSV(csv([input('1')])).entries,id=await batch(db,entries);await confirm(db,id,[{sourceId:'1',albumId:alias,skip:false}]);
 const before=(await db.query('select * from rym_reviews')).rows[0],native=(await db.query('select * from reviews')).rows;
 await db.query('update rym_reviews set archived_at=now() where id=$1',[before.id]);const archived=(await db.query('select * from rym_reviews')).rows[0];assert.ok(archived.archived_at);assert.equal(archived.rating,before.rating);
 assert.equal(rymPendingReviews([archived],[album(alias)],[]).pending.length,0);
 await asUser(db,one);assert.equal((await db.query('select * from rym_reviews where id=$1',[before.id])).rows.length,0);assert.equal((await db.query('update rym_reviews set archived_at=null where id=$1 returning id',[before.id])).rows.length,0);
 await asUser(db,two);await db.query('update rym_reviews set archived_at=null where id=$1',[before.id]);assert.deepEqual((await db.query('select * from rym_reviews')).rows[0],before);assert.deepEqual((await db.query('select * from reviews')).rows,native);
 }finally{await db.close();}
});


test('private history filters before pagination, retains unlinked entries and recovers a page after archiving its last item',()=>{
 const entries=Array.from({length:28},(_,i)=>({id:String(i).padStart(2,'0'),rating:8,album_id:i?base:null,imported_at:'2026-12-01',archived_at:i===1?'2026-12-11':null})),completed=new Set(['02']);
 const first=rymHistoryPage(entries,completed);assert.equal(first.total,26);assert.equal(first.entries.length,25);assert.equal(first.entries[0].album_id,null);assert.ok(!first.entries.some(r=>['01','02'].includes(r.id)));
 const last=rymHistoryPage(entries,completed,{page:1});assert.equal(last.entries.length,1);last.entries[0].archived_at='2026-12-11';const next=rymHistoryPage(entries,completed,{page:1});assert.equal(next.page,0);assert.equal(next.entries.length,25);
 assert.equal(rymHistoryPage(entries,completed,{view:'archived'}).total,2);assert.equal(rymHistoryPage(entries,completed,{view:'all'}).total,28);assert.ok(entries.every(r=>r.rating===8));
});
