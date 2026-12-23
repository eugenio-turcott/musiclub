import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {annualAudioResponse,audioByteRange,isAnnualAudioPath} from '../src/cloudflare/annualAudio.mjs';
import {ANNUAL_SOUNDTRACK} from '../src/data/annual2026Soundtrack.mjs';
const url='https://www.musiclub.org'+ANNUAL_SOUNDTRACK[0].src;
function assets({status=200}={}){
  const calls=[];
  return {calls,ASSETS:{fetch:async request=>{calls.push(request);return new Response(status!==200||request.method==='HEAD'?null:'0123456789',{status,headers:{'content-type':'audio/mpeg','content-length':'10',etag:'"current"','last-modified':'Wed, 23 Dec 2026 12:00:00 GMT','cache-control':'public,max-age=31536000,immutable'}});}}};
}
test('single audio ranges handle initial, open, suffix and bounded requests',()=>{
  for(const [header,expected] of [['bytes=0-1',{start:0,end:1}],['bytes=3-',{start:3,end:9}],['bytes=-3',{start:7,end:9}],['bytes=0-999',{start:0,end:9}],['bytes=-99',{start:0,end:9}]])assert.deepEqual(audioByteRange(header,10),expected);
  for(const header of ['bytes=10-','bytes=4-3','bytes=-0','bytes=-','bytes=oops','bytes=9007199254740993-'])assert.equal(audioByteRange(header,10).invalid,true);
  for(const header of [null,'items=0-1','bytes=0-1,4-5'])assert.equal(audioByteRange(header,10),null);
});
test('asset bindings that ignore ranges are adapted to exact 206 bytes with validators and length',async()=>{
  const env=assets(),response=await annualAudioResponse(new Request(url,{headers:{Range:'bytes=3-5'}}),env);
  assert.equal(response.status,206);assert.equal(await response.text(),'345');assert.equal(response.headers.get('content-range'),'bytes 3-5/10');assert.equal(response.headers.get('content-length'),'3');assert.equal(response.headers.get('accept-ranges'),'bytes');assert.equal(response.headers.get('etag'),'"current"');assert.equal(env.calls[0].headers.has('range'),false);
});
test('full and HEAD responses keep the complete file metadata and immutable cache',async()=>{
  const env=assets(),full=await annualAudioResponse(new Request(url),env);assert.equal(full.status,200);assert.equal(await full.text(),'0123456789');assert.match(full.headers.get('cache-control'),/immutable/);
  const head=await annualAudioResponse(new Request(url,{method:'HEAD',headers:{Range:'bytes=0-1'}}),env);assert.equal(head.status,200);assert.equal(head.headers.get('content-length'),'10');assert.equal(await head.text(),'');
});
test('invalid ranges return 416 without caching an error as the asset',async()=>{
  const response=await annualAudioResponse(new Request(url,{headers:{Range:'bytes=100-'}}),assets());assert.equal(response.status,416);assert.equal(response.headers.get('content-range'),'bytes */10');assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(await response.text(),'');
});
test('If-Range respects strong tags and dates while stale validators receive the complete file',async()=>{
  for(const validator of ['"current"','Wed, 23 Dec 2026 13:00:00 GMT']){const r=await annualAudioResponse(new Request(url,{headers:{Range:'bytes=-2','If-Range':validator}}),assets());assert.equal(r.status,206);assert.equal(await r.text(),'89');}
  for(const validator of ['"old"','W/"current"','Wed, 23 Dec 2026 11:00:00 GMT','invalid']){const r=await annualAudioResponse(new Request(url,{headers:{Range:'bytes=-2','If-Range':validator}}),assets());assert.equal(r.status,200);assert.equal(await r.text(),'0123456789');}
});
test('prefix requests cancel the asset stream without buffering the whole song',async()=>{
  let pulls=0,cancelled=false;const body=new ReadableStream({pull(c){pulls++;c.enqueue(new Uint8Array(64));},cancel(){cancelled=true;}});
  const env={ASSETS:{fetch:async()=>new Response(body,{headers:{'content-length':'64000'}})}};
  const r=await annualAudioResponse(new Request(url,{headers:{Range:'bytes=0-2'}}),env);assert.equal((await r.arrayBuffer()).byteLength,3);assert.equal(cancelled,true);assert.ok(pulls<4);
});
test('missing assets and conditional responses stay unchanged and only known songs use the worker route',async()=>{
  for(const status of [304,404])assert.equal((await annualAudioResponse(new Request(url),assets({status}))).status,status);
  assert.equal((await annualAudioResponse(new Request(url,{method:'POST'}),assets())).status,405);
  for(const t of ANNUAL_SOUNDTRACK)assert.equal(isAnnualAudioPath(t.src),true);
  assert.equal(isAnnualAudioPath('/annual/2026/audio/other.mp3'),false);assert.equal(isAnnualAudioPath('/api/version'),false);
  const config=JSON.parse(fs.readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8'));assert.ok(config.assets.run_worker_first.includes('/annual/2026/audio/*'));
});
