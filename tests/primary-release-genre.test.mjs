import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
import catalog from '../src/utils/genreCatalog.cjs';
import vocabulary from '../src/data/discogsStyleVocabulary.json' with {type:'json'};
import {createGenreLibrary,filterGenreCrossing} from '../src/utils/genreLibrary.mjs';
import {orbitalNeighbours} from '../src/utils/orbitalJourney.mjs';

test('specific supplied styles precede broad umbrellas; absence never becomes Pop and editions stay separate',()=>{
 assert.deepEqual(catalog.primaryReleaseGenres(['Pop','Alternativo','Synth-pop']),['Synth-Pop']);
 assert.deepEqual(catalog.primaryReleaseGenres(['Pop','R&B','Neo Soul']),['Neo Soul']);
 assert.deepEqual(catalog.primaryReleaseGenres([]),[]);assert.deepEqual(catalog.primaryReleaseGenres(['unknown']),[]);
 const rows=[{id:'standard',genres:['Pop','House']},{id:'deluxe',genres:['Pop','House']},{id:'jazz',genres:['Jazz']}];
 assert.deepEqual(filterGenreCrossing(rows,'house','jazz').map(r=>r.id),['standard','deluxe','jazz']);
 const library=createGenreLibrary(rows);assert.equal(library.counts.get('pop'),undefined);assert.equal(library.counts.get('house'),2);
 assert.equal(library.connections.get('house').size,0);
 assert.ok(!orbitalNeighbours(library,null,{limit:6}).some(row=>row.id==='pop'));
 for(const row of vocabulary.styles)assert.ok(catalog.genreKey(row.name),row.name);
});

test('database guard covers existing and future writes, archives source tags and leaves IDs, tracks and reviews intact',async()=>{
 const db=new PGlite(),id='00000000-0000-4000-8000-000000000001',next='00000000-0000-4000-8000-000000000002';
 try{
  await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
   create table musiclub_genre_registry(id text primary key,name text unique);grant select on musiclub_genre_registry to authenticated,anon;
   create table albums(id uuid primary key,album_name text,artist_name text,mbid text,genres text[],tracks jsonb,release_year integer);
   create table reviews(id integer primary key,album_id uuid references albums(id),rating numeric);
   insert into albums(id,album_name,artist_name,mbid,genres,tracks) values('${id}','An album','An artist',null,array['Pop','Synth-Pop'],'[{"name":"Track"}]');
   insert into reviews values(1,'${id}',9);
   insert into albums(id,album_name,artist_name,release_year,genres,tracks) values('013a76bd-051a-42e4-9039-afd8f2343749','Swimming','Mac Miller',2018,array['Hip-Hop'],'[]'),('02c82b31-9679-4bb2-9f1e-2ee827e16394','MTV Unplugged In New York (Deluxe)','Nirvana',1994,array['Rock'],'[]');`);
  await db.exec(await readFile('supabase/migrations/20261223220821_sound_routes_genre_audit.sql','utf8'));
  await db.exec(await readFile('supabase/migrations/20261224155307_single_release_genre.sql','utf8'));
  assert.deepEqual((await db.query('select genres from albums where id=$1',[id])).rows[0].genres,['Synth-Pop']);
  const linked=(await db.query('select album_id,status from musiclub_genre_catalog_links')).rows;assert.deepEqual(linked,[{album_id:'013a76bd-051a-42e4-9039-afd8f2343749',status:'listed'}]);
  assert.deepEqual((await db.query("select supplied_genres from musiclub_private.release_genre_history where reason like '12.16%'")).rows[0].supplied_genres,['Pop','Synth-Pop']);
  await db.query("insert into albums(id,album_name,artist_name,mbid,genres,tracks) values($1,'Another','Artist',null,array['Rock','Post-Punk'],'[]')",[next]);
  assert.deepEqual((await db.query('select genres from albums where id=$1',[next])).rows[0].genres,['Post-Punk']);
  await db.query("update albums set genres=array['Pop','House'] where id=$1",[next]);
  assert.deepEqual((await db.query('select genres from albums where id=$1',[next])).rows[0].genres,['House']);
  assert.equal((await db.query('select count(*)::int n from albums')).rows[0].n,4);
  assert.equal((await db.query('select rating from reviews')).rows[0].rating,'9');
  assert.deepEqual((await db.query('select tracks from albums where id=$1',[id])).rows[0].tracks,[{name:'Track'}]);
  await db.exec('set role authenticated;');
  await assert.rejects(db.query('select * from musiclub_private.release_genre_history'),/permission denied/);
 }finally{await db.close();}
});
