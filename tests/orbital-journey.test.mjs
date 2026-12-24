import test from 'node:test';
import assert from 'node:assert/strict';
import {createGenreLibrary} from '../src/utils/genreLibrary.mjs';
import {MAX_GENRE_STEPS,restoreGenreJourney,appendGenreVisit,readSharedJourney,genreJourneyModel,orbitalNeighbours,journeyReleaseCounts} from '../src/utils/orbitalJourney.mjs';
import {ORBITAL_CARD} from '../src/utils/orbitalShare.mjs';

const library=createGenreLibrary([
 {id:'a',genres:['Rock','Pop']},{id:'b',genres:['Rock','Indie Rock']},
 {id:'c',genres:['Jazz']},{id:'d',genres:['Classical']},{id:'e',genres:['Hip-Hop','Pop']},
]);
test('a genre journey preserves the path, coalesces repeated clicks and bounds storage',()=>{
 assert.deepEqual(restoreGenreJourney(['rock','rock',null,'invented','pop','rock']),['rock','pop','rock']);
 assert.deepEqual(appendGenreVisit(['rock'],'rock'),['rock']);
 assert.deepEqual(appendGenreVisit(['rock'],'invented'),['rock']);
 const long=Array.from({length:100},(_,i)=>i%2?'rock':'pop');
 assert.equal(appendGenreVisit(long,'jazz').length,MAX_GENRE_STEPS);
 assert.deepEqual(restoreGenreJourney({id:'rock'}),[]);
});
test('shared journeys only accept bounded registered genre IDs, never arbitrary payloads',()=>{
 assert.deepEqual(readSharedJourney('["rock","unknown","pop"]'),['rock','pop']);
 for(const value of ['[','{"email":"private@example.test"}','x'.repeat(6001),null])assert.deepEqual(readSharedJourney(value),[]);
});
test('the personal vinyl distinguishes distinct genres and families from the number of hops',()=>{
 const model=genreJourneyModel(['rock','pop','rock','aak'],library);
 assert.equal(model.steps.length,4);assert.equal(model.unique.length,3);
 assert.equal(model.families,2); // Unclassified styles do not invent a musical family.
});
test('connected vinyls disclose actual co-occurrence or catalogue-family affinity',()=>{
 const rows=orbitalNeighbours(library,'rock',{mode:'bridge',limit:6});
 assert.equal(new Set(rows.map(row=>row.id)).size,rows.length);
 assert.ok(rows.every(row=>row.id!=='rock'&&library.byId.has(row.id)));
 const pop=rows.find(row=>row.id==='pop');assert.equal(pop.kind,'shared');assert.equal(pop.shared,1);
 assert.match(pop.reason,/1 release comparte/);
 for(const row of rows.filter(row=>row.kind==='family')){assert.equal(row.shared,0);assert.equal(row.shelf,'rock');assert.match(row.reason,/familia/);}
});
test('the needle changes the neighbouring genres and close mode uses explicit review affinities',()=>{
 const close=orbitalNeighbours(library,'rock',{mode:'close',liked:['indie rock'],limit:2});
 assert.equal(close[0].id,'indie rock');
 const far=orbitalNeighbours(library,'rock',{mode:'surprise',limit:2});
 assert.ok(far.every(row=>row.shelf!=='rock'&&row.shared===0&&row.count>0));
 assert.notDeepEqual(close.map(row=>row.id),far.map(row=>row.id));
 assert.ok(far.every(row=>row.reason.includes('sin relación documentada')));
});
test('the first orbit and unrepresented genres remain bounded and never fabricate catalogue counts',()=>{
 const start=orbitalNeighbours(library,null,{limit:6});assert.equal(start.length,6);assert.ok(start.every(row=>row.kind==='start'));assert.deepEqual(start.map(row=>row.id),orbitalNeighbours(createGenreLibrary([]),null,{limit:6}).map(row=>row.id));
 const rows=orbitalNeighbours(createGenreLibrary([]),'aak',{limit:6});assert.equal(rows.length,6);assert.ok(rows.every(row=>row.count===0&&row.shared===0));
});
test('saved and reviewed statuses refer to opened discoveries, including equivalent edition IDs',()=>{
 const history=[{album:{id:'a',edition_member_ids:['a','legacy']}},{album:{id:'b'}},{album:{id:'a'}}];
 // Equivalent IDs belong to the first opened snapshot, rather than being lost by a repeated discovery.
 const unique=history;
 assert.deepEqual(journeyReleaseCounts(unique,[{album_id:'legacy'},{album_id:'unrelated'}],[{listen_later:true,release:{id:'b'}},{listen_later:true,release:{id:'unrelated'}}]),{opened:2,saved:1,reviewed:1});
 assert.deepEqual(journeyReleaseCounts([],[],[]),{opened:0,saved:0,reviewed:0});
});
test('the exported journey has a full story canvas and readable typography with safe margins',()=>{
 assert.deepEqual([ORBITAL_CARD.width,ORBITAL_CARD.height],[1080,1920]);
 assert.ok(ORBITAL_CARD.safe>=64);assert.ok(ORBITAL_CARD.title>=100);assert.ok(ORBITAL_CARD.body>=28);
 assert.ok(ORBITAL_CARD.maximumArtwork<=3);
});
