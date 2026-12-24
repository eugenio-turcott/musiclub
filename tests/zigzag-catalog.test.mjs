import test from 'node:test';
import assert from 'node:assert/strict';
import {zigzagArtistIndex,zigzagArtistDocument,findZigzagRelease} from '../src/utils/zigzagCatalog.mjs';
import {collectGenreEvidence} from '../src/services/genreAuditSources.mjs';
import {evaluateGenreEvidence} from '../src/utils/genreAudit.mjs';

test('the public sitemap accepts only artist pages on Zig Zag, never private API or other domains',()=>{
 const data=zigzagArtistIndex('<loc>https://www.zig-zag.fm/artist/808/daft-punk</loc><loc>https://other.test/artist/1/daft-punk</loc><loc>https://www.zig-zag.fm/api/private</loc>');
 assert.deepEqual(data,{artists:{'daft-punk':['https://www.zig-zag.fm/artist/808/daft-punk']}});
});
test('album links require artist, exact edition title and year; artist styles never become album evidence',async()=>{
 const entity={'@type':'MusicGroup',name:'Daft Punk',genre:['House','Electro'],album:[{'@type':'MusicAlbum',name:'Discovery',datePublished:'2001',byArtist:[{name:'Daft Punk'}]}]};
 const doc=zigzagArtistDocument(`<script type="application/ld+json">${JSON.stringify(entity)}</script>`);
 assert.ok(!('genres' in doc));assert.ok(!('genres' in doc.albums[0]));
 const read=async(_provider,url)=>url.endsWith('.xml')?{artists:{'daft-punk':['https://www.zig-zag.fm/artist/808/daft-punk']}}:doc;
 const release={album_name:'Discovery',artist_name:'Daft Punk',release_year:2001};
 const match=await findZigzagRelease(release,read);assert.equal(match.status,'listed');assert.deepEqual(match.genres,[]);
 for(const change of [{album_name:'Discovery (Deluxe)'},{album_name:'Discovery (Remastered)'},{release_year:2021},{artist_name:'Other Artist'}])assert.equal(await findZigzagRelease({...release,...change},read),null);
 assert.equal(evaluateGenreEvidence({...release,genres:['Pop']},[match]).status,'unmatched');
});
test('Discogs can provide a checked release candidate while MusicBrainz is unavailable, without Spotify or artist-tag fallback',async()=>{
 const calls=[],album={id:'release',album_name:'Exact Album',artist_name:'Artist',genres:['Pop']};
 const evidence=await collectGenreEvidence(album,async(provider,url)=>{
  calls.push({provider,url});if(provider==='MUSICBRAINZ')throw new Error('temporarily unavailable');
  if(provider==='ZIGZAG')return {artists:{}};
  if(url.includes('/database/search'))return {results:[{id:123,type:'master',title:'Artist - Exact Album'}]};
  return {title:'Exact Album',artists:[{name:'Artist'}],styles:['Synth-pop'],genres:['Electronic']};
 });
 const found=evidence.find(row=>row.provider==='DISCOGS');assert.equal(found.match,'exact');assert.ok(found.genres.includes('Synth-pop'));
 assert.equal(evaluateGenreEvidence(album,evidence).status,'review');assert.ok(calls.every(call=>!call.url.includes('spotify')));
});
test('ambiguous Discogs masters and Deluxe mismatches never select the first result',async()=>{
 for(const rows of [[{id:1,type:'master',title:'Artist - Title (Deluxe)'}],[{id:1,type:'master',title:'Artist - Title'},{id:2,type:'master',title:'Artist - Title'}]]){
  let details=0;const result=await collectGenreEvidence({album_name:'Title',artist_name:'Artist'},async(provider,url)=>{
   if(provider==='MUSICBRAINZ')return {'release-groups':[]};if(provider==='ZIGZAG')return {artists:{}};
   if(url.includes('/database/search'))return {results:rows};details++;return {};
  });assert.equal(details,0);assert.ok(result.every(row=>row.match!=='exact'));
 }
});
