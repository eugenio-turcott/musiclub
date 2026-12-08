import test from 'node:test';
import assert from 'node:assert/strict';
import {readRYMPreview} from '../src/server/rymPreview.mjs';
const user={id:'member',email:'member@example.test'};
const entry={id:'import',user_id:user.id,album_id:'alias',rating:8,review_title:'Mi recuerdo',review_text:'Mis palabras'};
const album={id:'album',edition_member_ids:['album','alias'],album_name:'Un disco',artist_name:'Artista',image_url:'/cover.jpg',tracks:[{id:'t1',name:'Primera',disc_number:1,track_number:1},{id:'t2',name:'Segunda',disc_number:2,track_number:1}],total_tracks:2};
function database(entries=[entry],reviews=[]){
 const calls=[];return {calls,from(table){calls.push(table);const predicates=[];
  const query={select(){return query;},eq(key,value){predicates.push([key,value]);return query;},order(){return query;},
   maybeSingle:async()=>({data:entries.find(row=>predicates.every(([k,v])=>row[k]===v))||null}),
   range:async(from,to)=>({data:(table==='rym_reviews'?entries:reviews).filter(row=>predicates.every(([k,v])=>row[k]===v)).slice(from,to+1)})};
  return query;
 }};
}
test('an administrative preview reads only the selected member and returns a minimal General-only snapshot without writing',async()=>{
 const db=database(),before=structuredClone(entry);
 const preview=await readRYMPreview(db,user,[album],entry.id);
 assert.deepEqual(preview,{sourceId:'import',title:'Un disco',artist:'Artista',image:'/cover.jpg',single:false,general:8,comment:'Mi recuerdo\n\nMis palabras',totalTracks:2,tracks:[{number:1,disc:1,name:'Primera',rating:null},{number:1,disc:2,name:'Segunda',rating:null}]});
 assert.deepEqual(entry,before);assert.deepEqual(db.calls,['rym_reviews','rym_reviews','reviews']);
 assert.equal('user_id' in preview,false);assert.equal('reviewer_email' in preview,false);assert.equal('ratings' in preview,false);
});
test('another member cannot be previewed by reusing a source ID; missing, unlinked and completed rows remain protected',async()=>{
 await assert.rejects(readRYMPreview(database(),{id:'another',email:'other@example.test'},[album],entry.id),e=>e.status===404);
 await assert.rejects(readRYMPreview(database([{...entry,album_id:null}]),user,[album],entry.id),e=>e.status===409);
 await assert.rejects(readRYMPreview(database([entry],[{id:'native',album_id:'album',reviewer_email:user.email}]),user,[album],entry.id),e=>e.status===409);
});
test('the one-track exception has no General and applies the imported note only to that song',async()=>{
 const preview=await readRYMPreview(database(),user,[{...album,tracks:[album.tracks[0]],total_tracks:1}],entry.id);
 assert.equal(preview.single,true);assert.equal(preview.general,null);assert.equal(preview.tracks[0].rating,8);
 const partial=await readRYMPreview(database(),user,[{...album,tracks:[album.tracks[0]],total_tracks:12}],entry.id);
 assert.equal(partial.single,false);assert.equal(partial.general,8);assert.equal(partial.tracks[0].rating,null);
});
test('a preview query error is surfaced without falling back to another account or exposing raw database errors',async()=>{
 const db={from(){const query={select:()=>query,eq:()=>query,maybeSingle:async()=>({error:new Error('private database detail')})};return query;}};
 await assert.rejects(readRYMPreview(db,user,[album],entry.id),e=>e.status===503&&!e.message.includes('private database'));
});
