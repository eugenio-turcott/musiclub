import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {annualStopIndex} from '../src/utils/annualJourney.mjs';
import {annualSoundtrackOrder} from '../src/utils/annualSoundtrack.mjs';
import {ANNUAL_SOUNDTRACK} from '../src/data/annual2026Soundtrack.mjs';

test('the soundtrack contains exactly the three complete supplied MP3 files',()=>{
 assert.deepEqual(ANNUAL_SOUNDTRACK.map(t=>[t.title,t.artist]),[['Lovefield','underscores'],['Care For Somebody (Interlude)','Victoria Monét'],['Tangerine Fade (Inst.)','Silly Silky']]);
 for(const track of ANNUAL_SOUNDTRACK){const bytes=fs.readFileSync(new URL('../public'+track.src,import.meta.url));assert.equal(bytes.length,track.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),track.sha256);assert.ok(track.src.includes(track.sha256.slice(0,12)));}
});
test('every song is eligible to start and every shuffled cycle plays all three once',()=>{
 const starts=new Set();for(let seed=0;seed<60;seed++){let n=Math.imul(seed+1,2654435761)>>>0;const random=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};const order=annualSoundtrackOrder(3,null,random);assert.deepEqual([...order].sort(),[0,1,2]);starts.add(order[0]);}assert.equal(starts.size,3);
});
test('consecutive shuffled cycles do not repeat the last song at the boundary',()=>{
 for(const last of [0,1,2])for(const value of [0,.2,.5,.999]){const order=annualSoundtrackOrder(3,last,()=>value);assert.notEqual(order[0],last);assert.equal(new Set(order).size,3);}
 assert.deepEqual(annualSoundtrackOrder(0),[]);assert.deepEqual(annualSoundtrackOrder(1,0),[0]);
});

test('chapter arrows follow native page positions and account for the overlaid header',()=>{
 const stops=[{top:0},{top:800},{top:1900},{top:3100}];
 assert.equal(annualStopIndex(stops,0,64),0);assert.equal(annualStopIndex(stops,736,64),1);
 assert.equal(annualStopIndex(stops,1200,64),1);assert.equal(annualStopIndex(stops,1836,64),2);
 assert.equal(annualStopIndex(stops,4000,64),3);
});
