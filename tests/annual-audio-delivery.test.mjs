import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {annualAudioResponse,audioByteRange,isAnnualAudioPath} from '../src/cloudflare/annualAudio.mjs';
import {ANNUAL_SOUNDTRACK} from '../src/data/annual2026Soundtrack.mjs';
import {annualSoundtrackTracks,isAnnualMp3,readAnnualSoundtrack,soundtrackKey,trackStorageKey} from '../src/utils/annualSoundtrackConfig.mjs';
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

const uploadedId='a2cb00ea-0363-41a0-abc9-918eb5d5eff2';
const uploadedPath=`/annual/2026/audio/custom/${uploadedId}.mp3`;
const upload={id:uploadedId,title:'Pista de prueba',artist:'Artista de prueba',src:'https://example.test/forged.mp3'};

test('the soundtrack accepts at most five distinct tracks and derives same-origin URLs',async()=>{
  const stored=annualSoundtrackTracks([...ANNUAL_SOUNDTRACK,upload]);
  assert.equal(stored.length,4);
  assert.equal(stored[3].src,uploadedPath);
  assert.equal(annualSoundtrackTracks([...stored,upload]),null);
  assert.equal(annualSoundtrackTracks(Array(6).fill(upload)),null);
  assert.equal(annualSoundtrackTracks([{...upload,id:'../unexpected'}]),null);
  assert.deepEqual(await readAnnualSoundtrack({get:async()=>null}),{version:null,tracks:annualSoundtrackTracks(ANNUAL_SOUNDTRACK)});
  assert.deepEqual(await readAnnualSoundtrack({get:async()=>({etag:'empty',json:async()=>[]})}),{version:'empty',tracks:[]});
});

test('only the published manifest can expose an uploaded MP3 and supports exact byte ranges',async()=>{
  const bytes='0123456789',key=trackStorageKey(uploadedId),calls=[];
  let published=false;
  const bucket={
    head:async requested=>requested===key?{size:bytes.length,httpEtag:'"uploaded"',uploaded:new Date('2026-12-28T12:00:00Z')}:null,
    get:async(requested,options)=>{
      if(requested===soundtrackKey)return {etag:'manifest',json:async()=>published?[upload]:[]};
      calls.push({requested,options});
      const range=options?.range;
      return {body:new Response(range?bytes.slice(range.offset,range.offset+range.length):bytes).body};
    },
  };
  const env={NEXT_INC_CACHE_R2_BUCKET:bucket},file='https://www.musiclub.org'+uploadedPath;
  assert.equal(isAnnualAudioPath(uploadedPath),true);
  assert.equal((await annualAudioResponse(new Request(file),env)).status,404);
  assert.equal(calls.length,0);
  published=true;
  const head=await annualAudioResponse(new Request(file,{method:'HEAD'}),env);
  assert.equal(head.status,200);
  assert.equal(head.headers.get('content-length'),'10');
  assert.equal(calls.length,0);
  const part=await annualAudioResponse(new Request(file,{headers:{Range:'bytes=1-4'}}),env);
  assert.equal(part.status,206);
  assert.equal(part.headers.get('content-range'),'bytes 1-4/10');
  assert.equal(await part.text(),'1234');
  assert.deepEqual(calls,[{requested:key,options:{range:{offset:1,length:4}}}]);
  const invalid=await annualAudioResponse(new Request(file,{headers:{Range:'bytes=99-'}}),env);
  assert.equal(invalid.status,416);
  assert.equal(invalid.headers.get('content-range'),'bytes */10');
});

test('MP3 validation looks for a Layer III frame after an optional ID3 tag',async()=>{
  const frame=new Uint8Array(64);frame.set([0xff,0xfb,0x90,0x64]);
  const tag=new Uint8Array([0x49,0x44,0x33,3,0,0,0,0,0,3,0,0,0]);
  assert.equal(await isAnnualMp3(new Blob([frame])),true);
  assert.equal(await isAnnualMp3(new Blob([tag,frame])),true);
  assert.equal(await isAnnualMp3(new Blob([tag,new Uint8Array(64)])),false);
  assert.equal(await isAnnualMp3(new Blob([frame.slice(0,4)])),false);
  assert.equal(await isAnnualMp3(new Blob(['not an mp3'])),false);
});
