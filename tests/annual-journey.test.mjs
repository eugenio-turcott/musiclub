import {test} from 'node:test';
import assert from 'node:assert/strict';
import {annualSpotifyEntity,annualStopIndex} from '../src/utils/annualJourney.mjs';
test('annual soundtrack accepts exact Spotify music entities, without guessing searches or editions',()=>{
 const id='1234567890123456789012';
 assert.equal(annualSpotifyEntity(`https://open.spotify.com/intl-es/album/${id}?si=abc`).uri,`spotify:album:${id}`);
 assert.equal(annualSpotifyEntity(`https://open.spotify.com/track/${id}`).url,`https://open.spotify.com/track/${id}`);
 for(const url of [null,'javascript:alert(1)',`http://open.spotify.com/album/${id}`,`https://open.spotify.com.evil.test/album/${id}`,'https://open.spotify.com/search/Popstar',`https://open.spotify.com/artist/${id}`,'https://open.spotify.com/album/short'])assert.equal(annualSpotifyEntity(url),null);
});
test('chapter arrows follow native page positions and account for the overlaid header',()=>{
 const stops=[{top:0},{top:800},{top:1900},{top:3100}];
 assert.equal(annualStopIndex(stops,0,64),0);assert.equal(annualStopIndex(stops,736,64),1);
 assert.equal(annualStopIndex(stops,1200,64),1);assert.equal(annualStopIndex(stops,1836,64),2);
 assert.equal(annualStopIndex(stops,4000,64),3);
});
