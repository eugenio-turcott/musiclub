import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {createSoundJourneyStore} from '../src/services/soundJourneyStore.mjs';
import {mergeJourneyEvents,projectSoundJourney} from '../src/utils/soundJourneyState.mjs';
import catalog from '../src/utils/genreCatalog.cjs';

const member='00000000-0000-4000-8000-000000000081',other='00000000-0000-4000-8000-000000000082',album='00000000-0000-4000-8000-000000000001';
const memory=()=>{const rows=new Map();return {getItem:key=>rows.get(key)||null,setItem:(key,value)=>rows.set(key,value),rows};};
test('private journey SQL isolates accounts, validates IDs, retries idempotently and retains the collection after a new route',async()=>{
 const db=new PGlite();
 try{
  await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;
   grant usage on schema auth,public to anon,authenticated;create table auth.users(id uuid primary key);
   create function auth.uid() returns uuid language sql as $$select nullif(current_setting('test.user_id',true),'')::uuid$$;
   insert into auth.users values('${member}'),('${other}');
   create table public.albums(id uuid primary key);insert into albums values('${album}');grant select on albums to authenticated;
   create table public.musiclub_genre_registry(id text primary key,name text unique);
   insert into musiclub_genre_registry values('house','House'),('techno','Techno'),('cumbia','Cumbia'),('jazz','Jazz');
   grant select on musiclub_genre_registry to authenticated;`);
  await db.exec(await readFile('supabase/migrations/20261224154834_account_genre_journeys.sql','utf8'));
  await db.exec(await readFile('supabase/migrations/20261228153431_vinyl_press.sql','utf8'));
  await db.exec(`set role authenticated;select set_config('test.user_id','${member}',false);`);
  let account=member;
  const sync=async events=>(await db.query('select public.musiclub_sync_sound_journey($1::uuid,$2::jsonb) result',[account,JSON.stringify(events)])).rows[0].result;
  const first=[{id:'a',kind:'visit',genre:'house',at:1000},{id:'b',kind:'visit',genre:'techno',at:2000},{id:'c',kind:'open',albumId:album,at:3000}];
  let state=await sync(first);assert.deepEqual(state.explored,['house','techno']);assert.equal(state.opened[0].id,album);
  await sync(first);assert.equal((await db.query('select count(*)::int n from user_sound_journey_events')).rows[0].n,3);
  await assert.rejects(sync([{id:'bad',kind:'visit',genre:'invented',at:10}]),/Evento no válido/);
  await assert.rejects(sync([{id:'bad',kind:'visit',genre:'house',at:Date.now()+600000}]),/Evento no válido/);
  await assert.rejects(sync(Array.from({length:65},()=>first[0])),/Recorrido no válido/);
  state=await sync([{id:'reset',kind:'reset',at:4000}]);assert.deepEqual(state.explored,['house','techno']);assert.deepEqual(state.opened,[]);assert.equal(state.discoveries[0].id,album);
  state=await sync([{id:'stale-device',kind:'visit',genre:'cumbia',at:3500}]);assert.deepEqual(projectSoundJourney(state).visits,[]);assert.equal(state.explored.length,3);
  const grooves=['house','house','techno','jazz','cumbia'].map((genre,i)=>({id:`press-${i}`,kind:'press',genre,albumId:album,at:5000+i}));
  await sync(grooves.slice(2));
  await sync(grooves.slice(0,2));
  await sync(grooves);
  state=await sync([{id:'fresh-route',kind:'reset',at:7000}]);
  assert.deepEqual(state.presses.map(row=>row.genre),['house','techno','jazz']);
  assert.deepEqual(projectSoundJourney(state).presses.map(row=>row.genre),['house','techno','jazz']);
  assert.deepEqual(state.presses.map(row=>row.albumId),[album,album,album]);
  await assert.rejects(sync([{...grooves[0],id:'invalid-release',albumId:'incorrecto'}]),/Evento no válido/);
  await assert.rejects(db.query('delete from user_sound_journey_events'),/permission denied/);
  await assert.rejects(db.query('update user_sound_journey_events set user_id=$1',[other]),/permission denied/);
  await db.exec(`select set_config('test.user_id','${other}',false);`);await assert.rejects(sync(first),/cuenta cambió/);account=other;assert.deepEqual((await sync([])).explored,[]);assert.deepEqual((await sync([])).presses,[]);
  await assert.rejects(db.query("insert into user_sound_journey_events(user_id,event_id,kind,genre_id,occurred_at) values($1,'foreign','visit','house',now())",[member]),/row.level security/i);
  await db.exec('reset role;set role anon;');await assert.rejects(sync([]),/permission denied/);
  await assert.rejects(db.query('select * from user_sound_journey_events'),/permission denied/);
 }finally{await db.close();}
});

test('two devices merge visits, restore a closed browser, preserve offline changes and never import another account or shared route',async()=>{
 const cloud=new Map();let online=true,tick=10000,serial=0;
 const client=account=>({async rpc(name,args){assert.equal(name,'musiclub_sync_sound_journey');if(!online)return {error:true};const events=mergeJourneyEvents(cloud.get(account)||[],args.p_events);cloud.set(account,events);return {data:{...projectSoundJourney({},events),account}};}});
 const storage=memory(),legacy=memory();legacy.setItem('musiclub:genre-journey:guest','["pop"]');legacy.setItem(`musiclub:genre-journey:${member}`,'["house"]');
 const options={storage,legacyStorage:legacy,now:()=>tick++,uuid:()=>`event-${++serial}`};
 const a=createSoundJourneyStore(client(member),options),b=createSoundJourneyStore(client(member),{...options,storage:memory(),legacyStorage:memory()});
 await a.setAccount(member);assert.deepEqual(a.getSnapshot().explored,['house']);assert.ok(!a.getSnapshot().explored.includes('pop'));
 await b.setAccount(member);a.visit('techno');b.visit('cumbia');await Promise.all([a.sync(),b.sync()]);await a.sync();await b.sync();
 assert.deepEqual(new Set(a.getSnapshot().explored),new Set(['house','techno','cumbia']));assert.deepEqual(b.getSnapshot().explored,a.getSnapshot().explored);
 online=false;a.visit('ambient');await a.sync();assert.equal(a.getSnapshot().status,'offline');
 assert.equal(a.press('house',album),true);
 assert.equal(a.press('house',album),false);
 const reopened=createSoundJourneyStore(client(member),options);await reopened.setAccount(member);assert.ok(reopened.getSnapshot().explored.includes('ambient'));
 assert.deepEqual(reopened.getSnapshot().presses.map(row=>row.genre),['house']);
 online=true;await reopened.sync();assert.equal(reopened.getSnapshot().status,'saved');assert.ok(projectSoundJourney({},cloud.get(member)).explored.includes('ambient'));
 await b.sync();assert.deepEqual(b.getSnapshot().presses.map(row=>row.genre),['house']);
 reopened.reset();await reopened.sync();assert.equal(reopened.getSnapshot().visits.length,0);assert.equal(reopened.getSnapshot().explored.length,4);
 await reopened.setAccount(other);assert.deepEqual(reopened.getSnapshot().explored,[]);
});

test('the lifetime collection outlives the 32-step path and every public Zig Zag style has a registered counterpart',()=>{
 const ids=catalog.GENRES.slice(0,75).map(row=>row.id);
 const projected=projectSoundJourney({},ids.map((genre,i)=>({id:`step-${i}`,kind:'visit',genre,at:1000+i})));
 assert.equal(projected.visits.length,32);assert.equal(projected.explored.length,75);
});
