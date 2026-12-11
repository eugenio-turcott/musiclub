import test from 'node:test';
import assert from 'node:assert/strict';
import {audibleChapterTracks,netflixCompletePerformance} from '../scripts/lib/official-spoken-contents.mjs';
import {reviewCriteriaFor,REVIEW_CRITERIA} from '../src/utils/reviewCriteria.mjs';
import contents from '../src/utils/releaseContent.cjs';
import cards from '../src/utils/catalogCards.cjs';
import tracklists from '../src/utils/releaseTracks.cjs';
import {hasCompleteNamedTracks} from '../src/services/releaseTrackRepair.mjs';
import scoring from '../src/utils/releaseScoring.cjs';
import audit from '../docs/data/spoken-contents-20261211.json' with {type:'json'};
import {adaptSpokenSchema} from '../src/utils/spokenSchema.mjs';
import {spokenContentRepairSql} from '../scripts/lib/spoken-content-repair-sql.mjs';
import {PGlite} from '@electric-sql/pglite';
import {getReleaseTypeCategory,getCommunityTopAlbum} from '../src/utils/ratingUtils.js';

const dolly=audit.patches.find(p=>p.artist_name==='Dolly Parton');
function edition(){return {asin:'B0F34P5J6W',expectedTitle:'Star of the Show',expectedAuthor:'Dolly Parton',expectedPublisher:'Random House Audio',expectedNarrators:['Dolly Parton'],
 book:{product:{asin:'B0F34P5J6W',title:'Star of the Show',authors:[{name:'Dolly Parton'}],narrators:[{name:'Dolly Parton'}],publisher_name:'Random House Audio',language:'english',format_type:'unabridged',runtime_length_min:429}},
 metadata:{content_metadata:{chapter_info:{is_accurate:true,runtime_length_ms:25763042,chapters:dolly.tracks.map(t=>({title:t.name,length_ms:t.duration_ms,start_offset_ms:t.start_offset_ms}))}}}};}

test('official chapters cover the exact recording and retain provider names, offsets, credits and stable IDs',()=>{
 const tracks=audibleChapterTracks(edition());assert.equal(tracks.length,12);
 assert.deepEqual(tracks.map(t=>[t.id,t.name,t.duration_ms]),dolly.tracks.map(t=>[t.id,t.name,t.duration_ms]));
 assert.equal(tracks.at(-1).name,'Credits');assert.equal(tracks.reduce((s,t)=>s+t.duration_ms,0),25763042);
});

test('a translated, differently narrated/published edition or partial timeline cannot replace the original',()=>{
 for(const alter of [x=>x.book.product.title='Other book',x=>x.book.product.language='german',x=>x.book.product.narrators=[{name:'Other narrator'}],x=>x.book.product.format_type='abridged',x=>x.book.product.publisher_name='Other publisher',x=>x.book.product.authors=[{name:'Other author'}],x=>x.metadata.content_metadata.chapter_info.chapters.pop(),x=>x.metadata.content_metadata.chapter_info.chapters[1].start_offset_ms++,x=>x.metadata.content_metadata.chapter_info.is_accurate=false]){
  const x=edition();alter(x);assert.throws(()=>audibleChapterTracks(x));
 }
});

test('a complete official special is one performance; its trailer never becomes a recording or duration',()=>{
 const document={'@type':'Movie',name:'Wanda Sykes: Legacy',url:'https://www.netflix.com/title/81743118',actors:[{name:'Wanda Sykes'}],trailer:{'@type':'VideoObject',duration:'PT1M9S',name:'Trailer'}};
 const request={document,titleId:'81743118',expectedName:'Wanda Sykes: Legacy',expectedPerformer:'Wanda Sykes'};
 const tracks=netflixCompletePerformance(request);assert.equal(tracks.length,1);assert.equal(tracks[0].name,document.name);assert.equal(tracks[0].duration_ms,0);
 assert.equal(tracks[0].recording_kind,'complete_performance');assert.equal(scoring.isSingleTrackRelease({tracks,total_tracks:1}),true);
 assert.throws(()=>netflixCompletePerformance({...request,document:document.trailer}));assert.throws(()=>netflixCompletePerformance({...request,document:{...document,url:'https://example.com/title/81743118'}}));
});

test('eight original UUIDs have official content while Life is Beautiful remains outside the repair plan',()=>{
 assert.equal(audit.patches.length,8);assert.equal(new Set(audit.patches.map(p=>p.id)).size,8);assert.ok(audit.patches.every(hasCompleteNamedTracks));
 assert.equal(audit.patches.flatMap(p=>p.tracks).length,91);assert.equal(audit.pending.length,1);assert.equal(audit.pending[0].album_name,'Life is Beautiful');assert.equal(audit.spotifyApiRequests,0);
 for(const p of audit.patches){const info=contents.releaseContent(p);assert.ok(info.nonMusic);assert.ok(info.source);assert.equal(tracklists.shouldRefreshTracklist(p,{tracks:[{id:'wrong',name:'Wrong expanded music album'}],total_tracks:15,release_type:'ALBUM'}),false);}
});

test('spoken labels and lightweight cards retain format without changing music or score fields and scales',()=>{
 assert.equal(contents.releaseContent(dolly).singular,'capítulo');assert.equal(cards.catalogCard(dolly).content_kind,'audiobook');assert.equal(cards.catalogCard(dolly).tracks,undefined);
 const comedy=audit.patches.find(p=>p.artist_name==='Wanda Sykes');assert.equal(contents.releaseContent(cards.catalogCard(comedy)).continuous,true);
 assert.equal(reviewCriteriaFor(dolly)[1][1],'Narración e interpretación');assert.deepEqual(reviewCriteriaFor(dolly).map(c=>[c[0],c[3]]),REVIEW_CRITERIA.map(c=>[c[0],c[3]]));
 assert.equal(reviewCriteriaFor({tracks:[{id:'music',name:'A song'}]}),REVIEW_CRITERIA);assert.equal(contents.releaseContent(null).nonMusic,false);
 assert.equal(contents.releaseContent({tracks:[{content_kind:'audiobook',source_url:'javascript:alert(1)'}]}).source,null);
});

test('narrated releases have their own catalogue format and schema instead of becoming music albums in rankings',()=>{
 const music={id:'music',release_type:'ALBUM',review_count:2,final_rating:9};
 assert.equal(getCommunityTopAlbum([{...dolly,review_count:20,final_rating:10},music]),music);
 assert.equal(getReleaseTypeCategory('AUDIOLIBRO').type,'AUDIOLIBRO');
 const schema=adaptSpokenSchema({'@type':'MusicAlbum',name:dolly.album_name,numTracks:12,track:[{'@type':'MusicRecording'}],byArtist:{name:'Dolly Parton'}},dolly);
 assert.equal(schema['@type'],'Audiobook');assert.equal(schema.hasPart.length,12);assert.equal(schema.track,undefined);assert.equal(schema.numTracks,undefined);
 assert.equal(schema.readBy[0].name,'Dolly Parton');assert.equal(schema.duration,'PT25763S');
 const comedy=audit.patches.find(p=>p.artist_name==='Wanda Sykes');const special=adaptSpokenSchema({'@type':'MusicAlbum'},comedy);assert.equal(special['@type'],'Movie');assert.equal(special.duration,undefined);
});

test('the guarded update preserves UUIDs, reviews and imported notes, and refuses to replace an existing edition',async()=>{
 const db=new PGlite();
 try{
  await db.exec('create table albums(id uuid primary key,album_name text,artist_name text,tracks jsonb,total_tracks int,release_type text,release_date text,release_year int);create table reviews(id int,album_id uuid references albums(id),rating_general numeric);create table rym_reviews(id int,album_id uuid references albums(id),rating numeric);');
  for(const p of audit.patches)await db.query('insert into albums values($1,$2,$3,$4,null,$5,null,null)',[p.id,p.album_name,p.artist_name,'[]',p.previous_release_type]);
  await db.query('insert into reviews values(1,$1,9.5);',[dolly.id]);await db.query('insert into rym_reviews values(1,$1,8.5);',[dolly.id]);
  const before=await db.query('select * from reviews');const imports=await db.query('select * from rym_reviews');
  await db.exec(spokenContentRepairSql(audit.patches));
  assert.deepEqual((await db.query('select * from reviews')).rows,before.rows);assert.deepEqual((await db.query('select * from rym_reviews')).rows,imports.rows);
  assert.equal((await db.query('select sum(jsonb_array_length(tracks)) as n from albums')).rows[0].n,91);
  assert.equal((await db.query('select release_type from albums where id=$1',[dolly.id])).rows[0].release_type,'AUDIOLIBRO');
  await assert.rejects(db.exec(spokenContentRepairSql(audit.patches)),/changed since/);
 }finally{await db.close();}
});
