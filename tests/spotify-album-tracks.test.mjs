import test from 'node:test';
import assert from 'node:assert/strict';
import {collectSpotifyAlbumTracks,spotifyTrackRows} from '../src/utils/spotifyAlbumTracks.cjs';
import {getAlbumDetails,getAlbumTracksById} from '../src/services/spotifyApi.js';
const id='7mpy8j9XiGZILJ4VCWSrPQ',base=`https://api.spotify.com/v1/albums/${id}/tracks`;
const songs=Array.from({length:59},(_,i)=>({id:`track-${i}`,name:`Grabación ${i+1}`,duration_ms:180000,track_number:i<50?i+1:i-49,disc_number:i<50?1:2}));
const first={items:songs.slice(0,50),total:59,offset:0,next:`${base}?offset=50&limit=50&market=MX`};
test('59-track editions retrieve exactly one remaining page and retain IDs, discs and positions',async()=>{
 const calls=[];const tracks=await collectSpotifyAlbumTracks(id,first,{fetcher:async(url)=>{calls.push(url);return Response.json({items:songs.slice(50),total:59,offset:50,next:null});}});
 assert.deepEqual(calls,[first.next]);assert.deepEqual(tracks,songs);
 assert.deepEqual(spotifyTrackRows(tracks).slice(50).map(t=>[t.id,t.disc_number,t.track_number]),songs.slice(50).map(t=>[t.id,t.disc_number,t.track_number]));
});
test('complete pages make no extra requests; a missing next link uses the verified declared total',async()=>{
 let calls=0;const fetcher=async url=>{calls++;assert.equal(url,first.next);return Response.json({items:songs.slice(50),offset:50,total:59,next:null});};
 assert.equal((await collectSpotifyAlbumTracks(id,{...first,items:songs,next:null},{fetcher})).length,59);assert.equal(calls,0);
 assert.equal((await collectSpotifyAlbumTracks(id,{...first,next:null},{fetcher})).length,59);assert.equal(calls,1);
});
for(const failure of ['empty','error','wrong-offset','changed-total','rate-limit'])test(`partial lists are rejected without retries after ${failure}`,async()=>{
 let calls=0;const fetcher=async()=>{calls++;return failure==='rate-limit'?new Response('{}',{status:429,headers:{'Retry-After':'3600'}}):Response.json(failure==='empty'?{items:[]}:failure==='error'?{error:{status:503}}:{items:songs.slice(50),offset:failure==='wrong-offset'?0:50,total:failure==='changed-total'?60:59});};
 await assert.rejects(collectSpotifyAlbumTracks(id,first,{fetcher}),error=>error.code==='INCOMPLETE_SPOTIFY_TRACKLIST');assert.equal(calls,1);
});
test('pagination refuses another album, host or repeated page before disclosing authorization',async()=>{
 for(const next of ['https://wrong.test/x',`https://api.spotify.com/v1/albums/${'a'.repeat(22)}/tracks?offset=50&limit=50`,`${base}?offset=0&limit=50`]){
  let calls=0;await assert.rejects(collectSpotifyAlbumTracks(id,{...first,next},{fetcher:async()=>{calls++;}}));assert.equal(calls,0);
 }
});
test('repeated recordings retain separate tracklist positions',async()=>{
 const rows=[songs[0],{...songs[0],track_number:2}];assert.equal((await collectSpotifyAlbumTracks(id,{items:rows,total:2,next:null})).length,2);
});
test('album details and track-only imports both page through the browser proxy, without leaking credentials',async t=>{
 const previous=Object.getOwnPropertyDescriptor(globalThis,'window');Object.defineProperty(globalThis,'window',{value:{},configurable:true});t.after(()=>{if(previous)Object.defineProperty(globalThis,'window',previous);else delete globalThis.window;});const requests=[];
 t.mock.method(globalThis,'fetch',async url=>{
  requests.push(String(url));const path=new URL(String(url),'https://www.musiclub.org').searchParams.get('path');
  if(path===`/v1/albums/${id}`)return Response.json({id,name:'House of LION BABE (Deluxe)',total_tracks:59,artists:[{id:'artist',name:'LION BABE'}],genres:['House'],images:[],release_date:'2026-12-12',album_type:'album',tracks:first});
  if(path?.includes('offset=50'))return Response.json({items:songs.slice(50),offset:50,total:59,next:null});
  return Response.json(first);
 });
 const details=await getAlbumDetails(id);assert.equal(details.success,true);assert.equal(details.album.totalTracks,59);assert.equal(details.album.tracks.length,59);assert.equal(details.album.tracks.at(-1).disc_number,2);
 const result=await getAlbumTracksById(id);assert.equal(result.success,true);assert.equal(result.tracks.length,59);assert.equal(requests.length,4);assert.ok(requests.every(url=>url.startsWith('/api/spotify?path=')));
});
test('a rate-limited remaining page cannot turn into a successful partial embed',async t=>{
 const previous=Object.getOwnPropertyDescriptor(globalThis,'window');Object.defineProperty(globalThis,'window',{value:{},configurable:true});t.after(()=>{if(previous)Object.defineProperty(globalThis,'window',previous);else delete globalThis.window;});let calls=0;
 t.mock.method(globalThis,'fetch',async()=>++calls===1?Response.json({id,name:'House of LION BABE (Deluxe)',total_tracks:59,tracks:first}):new Response('{}',{status:429,headers:{'Retry-After':'3600'}}));
 const result=await getAlbumDetails(id);assert.equal(result.success,false);assert.equal(result.incomplete,true);assert.equal(calls,2);assert.equal(result.album,undefined);
});
