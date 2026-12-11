import test from 'node:test';
import assert from 'node:assert/strict';
import {hasCompleteNamedTracks,completeEmptyTracklist} from '../src/services/releaseTrackRepair.mjs';
import {emptyTrackRepairSql} from '../scripts/lib/empty-track-repair-sql.mjs';
import audit from '../docs/data/empty-tracklists-20261210.json' with {type:'json'};
import followup from '../docs/data/empty-tracklists-20261211.json' with {type:'json'};
import {PGlite} from '@electric-sql/pglite';

const empty={id:'release-id',album_name:'Original',artist_name:'Artist',tracks:[]};
const complete={...empty,total_tracks:1,tracks:[{id:'recording-id',name:'Real recording'}]};
function database(saved) {
  const calls=[];
  const query={eq:(...args)=>(calls.push(['eq',...args]),query),is:(...args)=>(calls.push(['is',...args]),query),select:()=>query,maybeSingle:async()=>({data:saved,error:null})};
  return {calls,from:table=>({update:payload=>(calls.push([table,payload]),query)})};
}
test('only a complete list of named recordings qualifies for repair',()=>{
  assert.equal(hasCompleteNamedTracks(complete),true);
  for(const tracks of [[],null,[{name:'No identity'}],[{id:'1',name:'Track 1'}]]) assert.equal(hasCompleteNamedTracks({...complete,tracks}),false);
  assert.equal(hasCompleteNamedTracks({...complete,total_tracks:2}),false);
  assert.equal(hasCompleteNamedTracks({...complete,tracks:[{id:'7DaLKhSP0YlBa3z3fp6xTq',name:'Song 3'}]}),true,'Real numbered titles with Spotify recording IDs remain reviewable');
  assert.equal(hasCompleteNamedTracks({...complete,tracks:[{id:'7DaLKhSP0YlBa3z3fp6xTq',name:''}]}),false);
});
test('filling an empty release preserves UUID and reviews and guards against concurrent changes',async()=>{
  const saved={...empty,...complete,id:empty.id};const db=database(saved);
  assert.equal(await completeEmptyTracklist(db,empty,complete),saved);
  assert.deepEqual(db.calls,[['albums',{tracks:complete.tracks,total_tracks:1}],['eq','id','release-id'],['eq','tracks','[]']]);
  const concurrent=database(null);
  assert.equal(await completeEmptyTracklist(concurrent,empty,complete),empty);
});
test('complete editions, mismatched identities and different sizes are never overwritten',async()=>{
  for(const [existing,incoming] of [[complete,complete],[empty,{...complete,album_name:'Original (Deluxe)'}],[empty,{...complete,artist_name:'Other Artist'}],[{...empty,total_tracks:2},complete],[{...empty,spotify_link:'one'},{...complete,spotify_link:'two'}]]) {
    const db=database(null);assert.equal(await completeEmptyTracklist(db,existing,incoming),existing);assert.equal(db.calls.length,0);
  }
});
test('every prepared recovery has full named recordings and an evidence URL',()=>{
  assert.equal(audit.patches.length+audit.pending.length,audit.emptyBefore);
  assert.equal(new Set([...audit.patches,...audit.pending].map(p=>p.id)).size,audit.emptyBefore);
  assert.ok(audit.patches.every(hasCompleteNamedTracks));
  assert.doesNotThrow(()=>emptyTrackRepairSql(audit.patches));
  assert.throws(()=>emptyTrackRepairSql([{...audit.patches[0],tracks:[],total_tracks:0}]));
});

test('the follow-up accounts for all old empty releases, preserves complete discs and identifies announced tracks',()=>{
  assert.equal(followup.emptyBefore,56);
  assert.equal(followup.patches.length+followup.pending.length,56);
  assert.equal(new Set([...followup.patches,...followup.pending].map(p=>p.id)).size,56);
  assert.ok(followup.patches.every(hasCompleteNamedTracks));
  assert.ok(followup.pending.every(p=>p.reason&&p.evidence_url));
  assert.doesNotThrow(()=>emptyTrackRepairSql(followup.patches));
  for(const release of followup.patches){
    assert.equal(new Set(release.tracks.map(t=>t.id)).size,release.total_tracks);
    const discs=new Map();for(const t of release.tracks){if(!discs.has(t.disc_number))discs.set(t.disc_number,[]);discs.get(t.disc_number).push(t.track_number);}
    for(const positions of discs.values())assert.deepEqual(positions,[...positions].map((_,i)=>i+1),release.album_name);
    if(release.source.recordingStatus==='announced-upcoming')assert.ok(release.tracks.every(t=>t.recording_status==='announced'&&t.duration_ms===0));
  }
  assert.equal(followup.patches.find(p=>p.album_name==='Haydn: The Complete Decca Recordings').tracks.at(-1).disc_number,41);
  assert.equal(followup.patches.find(p=>p.album_name==='Power To The People').tracks.at(-1).disc_number,9,'Blu-ray discs do not become audio tracks');
});
test('the repair transaction keeps every note and refuses a changed edition',async()=>{
  const db=new PGlite(),p=audit.patches[0];
  try {
    await db.exec('create table albums(id uuid primary key,album_name text,artist_name text,tracks jsonb,total_tracks int);create table reviews(id int primary key,album_id uuid references albums(id),rating_general numeric,track_ratings jsonb);');
    await db.query('insert into albums values($1,$2,$3,$4,null)',[p.id,p.album_name,p.artist_name,'[]']);
    await db.query('insert into reviews values(1,$1,9,$2)',[p.id,'{}']);
    const before=(await db.query('select * from reviews')).rows;
    await db.exec(emptyTrackRepairSql([p]));
    assert.deepEqual((await db.query('select * from reviews')).rows,before);
    assert.equal((await db.query('select total_tracks from albums')).rows[0].total_tracks,p.tracks.length);
    await assert.rejects(db.exec(emptyTrackRepairSql([p])),/changed since the audit/);
  } finally {await db.close();}
});
