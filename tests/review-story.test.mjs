import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewStoryModel,reviewStoryTimeline,reviewStoryFrame,reviewCardLayout,reviewVideoMime,reviewCommentPages} from '../src/utils/reviewStory.mjs';

const tracks=Array.from({length:19},(_,i)=>({id:`track-${i}`,name:`Canción ${i+1}`,track_number:i+1}));
const album={album_name:'Un disco',artist_name:'Su artista',total_tracks:19,tracks};
const review={reviewer_name:'Persona',reviewer_email:'private@example.test',rating_general:10,rating_produccion:5,rating_composicion:4,rating_letras:3,rating_originalidad:4,rating_cohesion:5,rating_replay:4,track_ratings:Object.fromEntries(tracks.map((t,i)=>[t.id,i%2?10:8])),favorite_track:'track-1'};

test('review stories keep the existing score and rated-track ordering without exposing private identity',()=>{
 const snapshot=structuredClone(review),model=reviewStoryModel(review,album,{email:'another@example.test'});
 assert.equal(model.criteria.length,7);assert.equal(model.tracks.length,19);
 assert.deepEqual(model.tracks.slice(0,3).map(t=>t.index),[1,3,5]);
 assert.equal(model.favorite,'Canción 2');assert.equal(model.criteria[0].label,'Producción');
 assert.equal(JSON.stringify(model).includes('@example.test'),false);
 assert.deepEqual(review,snapshot);
 assert.ok(model.score>8&&model.score<10);
});
test('the animation includes every rated song before named criteria, collapse and the spinning final card',()=>{
 const model=reviewStoryModel(review,album),timeline=reviewStoryTimeline(model);
 assert.equal(timeline.segments.filter(s=>s.kind==='tracks').length,3);
 assert.equal(timeline.segments.filter(s=>s.kind==='tracks').flatMap(s=>s.rows).length,19);
 assert.deepEqual(timeline.segments.filter(s=>s.kind==='criterion').map(s=>s.criterion.label),model.criteria.map(c=>c.label));
 assert.equal(reviewStoryFrame(timeline,0).kind,'tracks');
 assert.equal(reviewStoryFrame(timeline,timeline.duration).kind,'final');
 assert.deepEqual(timeline.segments.slice(-2).map(s=>s.kind),['collapse','final']);
 assert.equal(timeline.segments.at(-1).end-timeline.segments.at(-1).start,5000);
});
test('one-track releases have no invented criteria or favourite; unrated tracks and missing pillars stay absent',()=>{
 const single=reviewStoryModel({...review,track_ratings:{'track-0':9}}, {...album,total_tracks:1,tracks:tracks.slice(0,1)});
 assert.equal(single.score,9);assert.equal(single.favorite,null);assert.deepEqual(single.criteria,[]);
 assert.deepEqual(reviewStoryTimeline(single).segments.map(s=>s.kind),['tracks','collapse','final']);
 const sparse=reviewStoryModel({rating_general:7,track_ratings:{'track-0':null,'track-1':0,'track-2':11}},album);
 assert.equal(sparse.tracks.length,0);assert.equal(sparse.criteria.length,1);
 assert.equal(reviewStoryTimeline(sparse).segments[0].kind,'criterion');
});
test('scene boundaries retain the actual outgoing content for local transitions',()=>{
 const timeline=reviewStoryTimeline(reviewStoryModel(review,album));
 assert.equal(reviewStoryFrame(timeline,0).previous,null);
 for(let i=1;i<timeline.segments.length;i++){
  const frame=reviewStoryFrame(timeline,timeline.segments[i].start);
  assert.equal(frame.elapsed,0);assert.equal(frame.progress,0);
  assert.deepEqual(frame.previous,timeline.segments[i-1]);
 }
 const collapse=timeline.segments.find(s=>s.kind==='collapse');
 assert.equal(reviewStoryFrame(timeline,collapse.start).previous.criterion.label,'General');
});
test('all export formats retain the complete card and a large consistent criterion row',()=>{
 for(const [W,H] of [[1080,1920],[1080,1350],[1080,1080],[1600,900],[720,960]]){
  const L=reviewCardLayout(W,H);
  assert.ok(L.art.x+L.art.size<=W);assert.ok(L.art.y+L.art.size<H);
  assert.ok(L.score.x+L.score.w<=W);assert.ok(L.score.y+L.score.h<H);
  assert.ok(L.criteria.x+L.criteria.w<=W);assert.ok(L.criteria.y+L.criteria.w/7*1.05<L.footer);
  assert.ok(L.mood.x>=0&&L.mood.y>=0&&L.mood.x+L.mood.size<=W&&L.mood.y+L.mood.size<H);
  const intersects=rect=>Math.min(L.mood.x+L.mood.size,rect.x+rect.w)>Math.max(L.mood.x,rect.x)&&Math.min(L.mood.y+L.mood.size,rect.y+rect.h)>Math.max(L.mood.y,rect.y);
  for(const rect of [{...L.art,w:L.art.size,h:L.art.size},{x:L.art.x+L.art.size*.38,y:L.art.y+L.art.size*.04,w:L.art.size*.85,h:L.art.size*.85},L.score,{...L.text,y:L.text.y-L.text.size*.86,h:L.text.bottom-L.text.y+L.text.size*.86}])assert.equal(intersects(rect),false,'the standalone mood must not cover the release, vinyl, score or title');
  if(L.wide||L.square)assert.ok(L.art.x+L.art.size*1.23<L.text.x,'the vinyl must not overlap the title column');
 }
});
test('MP4 is preferred when supported and WebM stays correctly identified as WebM',()=>{
 assert.equal(reviewVideoMime({isTypeSupported:t=>t==='video/mp4'}),'video/mp4');
 assert.equal(reviewVideoMime({isTypeSupported:t=>t==='video/webm;codecs=vp8'}),'video/webm;codecs=vp8');
 assert.equal(reviewVideoMime({isTypeSupported:()=>false}),null);assert.equal(reviewVideoMime({}),null);
});
test('the selected mood wins over score inference and comments follow all criteria without losing text',()=>{
 const model=reviewStoryModel({...review,feeling:'Nostálgico / Melancólico',comment:'  Un disco con historia.  '},album);
 assert.equal(model.mood.id,'melancolico');assert.equal(model.comment,'Un disco con historia.');
 const timeline=reviewStoryTimeline(model),kinds=timeline.segments.map(s=>s.kind);
 assert.ok(kinds.lastIndexOf('criterion')<kinds.indexOf('comment'));
 assert.ok(kinds.lastIndexOf('comment')<kinds.indexOf('collapse'));
 assert.equal(timeline.segments.find(s=>s.kind==='comment').lines.join(' '),model.comment);
 const fallback=reviewStoryModel(review,album);assert.ok(fallback.mood?.id);
 for(const [width,height] of [[1080,1920],[1080,1350],[1080,1080],[1600,900],[720,960]]){
  const text=('Una opinión que merece leerse completa. '+ 'Á'.repeat(90)+' ').repeat(20);
  const pages=reviewCommentPages(text,{width,height});assert.ok(pages.length>1);
  assert.equal(pages.flat().join('').replace(/\s/g,''),text.replace(/\s/g,''));
 }
 const single=reviewStoryModel({...review,feeling:'intrigado',comment:'Mi canción.',track_ratings:{'track-0':9}}, {...album,total_tracks:1,tracks:tracks.slice(0,1)});
 assert.deepEqual(reviewStoryTimeline(single).segments.map(s=>s.kind),['tracks','comment','collapse','final']);
 assert.equal(single.mood.id,'intrigado');assert.equal(single.score,9);
 assert.equal(reviewStoryModel({},{}).mood,null);
});
