import test from 'node:test';
import assert from 'node:assert/strict';
import {appleAudioTrackCount} from '../src/utils/appleAudioTracks.mjs';
const songs=Array.from({length:6},(_,i)=>({trackNumber:i+1,discNumber:1,discCount:1,trackCount:6}));
test('the audio list excludes a booklet counted in the collection metadata',()=>{
  assert.equal(appleAudioTrackCount(songs,7),6);
  assert.equal(appleAudioTrackCount(songs,6),6);
});
test('truncated, duplicate-position or contradictory responses cannot masquerade as complete audio',()=>{
  assert.equal(appleAudioTrackCount(songs.slice(0,5),7),7);
  assert.equal(appleAudioTrackCount([...songs.slice(0,5),songs[0]],7),7);
  assert.equal(appleAudioTrackCount(songs.map((t,i)=>({...t,trackCount:i?6:8})),7),7);
  assert.equal(appleAudioTrackCount([],7),7);
  assert.equal(appleAudioTrackCount(songs.map(({discCount,...t})=>t),7),7,'Missing disc metadata cannot prove that a lower count is complete');
});
test('all discs must be sequential in a complete multi-disc edition',()=>{
  const two=songs.map((t,i)=>({...t,discNumber:i<3?1:2,discCount:2,trackNumber:i%3+1}));
  assert.equal(appleAudioTrackCount(two,7),6);
  assert.equal(appleAudioTrackCount(two.map(t=>({...t,trackCount:3,discCount:2})),7),6);
  assert.equal(appleAudioTrackCount(two.slice(0,3).map(t=>({...t,trackCount:3,discCount:2})),7),7);
  assert.equal(appleAudioTrackCount(two.filter(t=>t.discNumber===2).map(t=>({...t,trackCount:3})),7),7);
  assert.equal(appleAudioTrackCount(two.map((t,i)=>i===4?{...t,trackNumber:7}:t),7),7);
});
