import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readAnnualResponse} from '../src/services/annualRequest.mjs';
import {createAnnualReleaseReader,buildReleaseAnnual,annualActivityStats,reviewsInYear} from '../src/utils/annualRecap.mjs';

test('an HTML gateway failure retries once and returns the actual annual JSON',async()=>{
  let calls=0;
  const data={viewerId:'me',selection:[],yearbook:{},personal:{name:'Mi edición'}};
  const result=await readAnnualResponse('/api/annual/2026',{wait:async()=>{},fetcher:async(url,options)=>{
    calls++;assert.equal(url,'/api/annual/2026');assert.equal(options.headers.Accept,'application/json');assert.ok(options.signal);
    return calls===1?new Response('<!DOCTYPE html><h1>Worker error</h1>',{status:503,headers:{'content-type':'text/html'}}):Response.json(data);
  }});
  assert.equal(calls,2);assert.deepEqual(result,data);
});

test('HTML, malformed JSON and internal error text never become the visible error',async()=>{
  for(const response of [
    ()=>new Response('<!DOCTYPE html>private-provider-detail',{status:500}),
    ()=>new Response('<!DOCTYPE html>',{status:200,headers:{'content-type':'application/json'}}),
    ()=>Response.json({error:'SyntaxError private-provider-detail'},{status:503}),
  ]){
    let calls=0;
    await assert.rejects(readAnnualResponse('/test',{fetcher:async()=>{calls++;return response();},wait:async()=>{}}),error=>{
      assert.match(error.message,/No pudimos cargar Musiclub 2026/);assert.doesNotMatch(error.message,/SyntaxError|DOCTYPE|private-provider/);return true;
    });assert.ok(calls<=2);
  }
  await assert.rejects(readAnnualResponse('/test',{fetcher:async()=>Response.json({}),validate:data=>Array.isArray(data.selection)}),/No pudimos cargar/);
});

test('unauthorized and rate-limited requests do not retry or expose server details',async()=>{
  for(const [status,message] of [[401,/sesión venció/],[403,/no está disponible/],[429,/Espera un momento/]]){
    let calls=0;
    await assert.rejects(readAnnualResponse('/test',{fetcher:async()=>{calls++;return Response.json({error:'internal'},{status});}}),message);
    assert.equal(calls,1);
  }
});

test('network stalls time out, retry only once and remain recoverable',async()=>{
  let calls=0;
  await assert.rejects(readAnnualResponse('/test',{timeoutMs:5,wait:async()=>{},fetcher:async(url,{signal})=>{
    calls++;return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(new Error('private network detail')),{once:true}));
  }}),/No pudimos cargar Musiclub 2026/);
  assert.equal(calls,2);
});

test('annual cards index dates once, preserve equivalent editions and match the full statistics',()=>{
  const now=Date.parse('2026-12-23T18:00:00Z'),album={id:'a',edition_member_ids:['a','a-clean'],tracks:[{id:'t',name:'Canción',duration_ms:200000}],total_tracks:1};
  let dateReads=0;
  const reviews=Array.from({length:1000},(_,i)=>({id:'r'+i,album_id:i%2?'a':'a-clean',reviewer_name:'Persona '+i%10,rating_general:i%2?8:10,track_ratings:{t:i%2?8:10},favorite_track:'t',comment:i%2?'Comentario':'',created_at:{toString(){dateReads++;return '2026-10-10T12:00:00Z';}}}));
  const reader=createAnnualReleaseReader({reviews},{now});
  for(let i=0;i<100;i++)reader({...album,id:'view'+i});
  assert.ok(dateReads<=reviews.length*2,'Date conversion must not scan all reviews again for each card');
  const result=reader(album),stats=annualActivityStats(reviewsInYear(reviews,2026,now),[album]);
  assert.deepEqual(result,{reviewCount:1000,memberCount:10,meanScore:stats.meanScore,trackCount:1,trackRatingCount:stats.trackCount,commentCount:stats.commentCount,favoriteTrack:stats.favoriteTracks[0],trackMean:stats.trackMean});
  assert.deepEqual(result,buildReleaseAnnual({reviews},album,{now}));assert.equal(reader(album),result);
  assert.equal(reader(undefined).reviewCount,0);
});
