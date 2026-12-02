import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeOfficialReleases,collectOfficialArtist} from '../src/services/officialArtistCatalog.mjs';
import {hydrateArtistReleaseConflicts} from '../src/services/artistReleaseVerification.mjs';
import {attachClubReleases} from '../src/utils/discographyIdentity.mjs';
import {sameEditionRecordings,resolveReleaseType} from '../src/utils/releaseClassification.mjs';
import editions from '../src/utils/releaseEditions.cjs';
import {loadStoredArtist,refreshStoredArtist} from '../src/services/artistDiscographyStore.mjs';
const tracks=prefix=>Array.from({length:7},(_,i)=>({id:prefix+i,name:'Recording '+i,duration_ms:120000+i*1000,disc_number:1,track_number:i+1}));
const release=(provider,kind,extra={})=>({id:provider,name:'Same Work',artists:['Artist'],source:provider,release_type:kind,totalTracks:7,releaseDate:'2023-04-13',tracks:tracks(provider),sources:[{provider,id:provider}],...extra});

test('type-only disagreements share one edition after comparing every ordered recording, preserving provider variants',()=>{
 const rows=[release('SPOTIFY','ALBUM'),release('DEEZER','EP'),release('APPLE','EP')];
 const before=JSON.stringify(rows),merged=mergeOfficialReleases([],rows,{artistName:'Artist'});
 assert.equal(merged.length,1);assert.equal(merged[0].release_type,'EP');assert.equal(merged[0].source,'SPOTIFY');assert.equal(merged[0].sources.length,3);
 assert.equal(merged[0].editionVariants.length,3);assert.deepEqual(merged[0].editionVariants.map(r=>r.release_type),['ALBUM','EP','EP']);assert.equal(JSON.stringify(rows),before);
 assert.deepEqual(mergeOfficialReleases(merged,[],{artistName:'Artist'}),merged);
});

test('different editions, recordings, dates, track order and incomplete lists remain separate',()=>{
 const base=release('SPOTIFY','ALBUM');
 for(const extra of [
  {name:'Same Work (Deluxe)'},{name:'Same Work (2023 Remaster)'},{name:'Same Work (Japanese Edition)'},
  {tracks:tracks('d').slice(0,6),totalTracks:6},{tracks:tracks('d').map((t,i)=>i===2?{...t,name:t.name+' (Live)'}:t)},
  {tracks:tracks('d').toReversed()},{releaseDate:'2024-04-13'},
  {tracks:tracks('d').map((t,i)=>i===2?{...t,duration_ms:t.duration_ms+30000}:t)},
  {tracks:tracks('d').map((t,i)=>i===2?{...t,disc_number:2,track_number:1}:t)},
  {tracks:tracks('d').map(t=>({...t,duration_ms:0}))},{tracks:[]},{totalTracks:null},
 ]){
  const candidate=release('DEEZER','EP',extra);
  assert.equal(sameEditionRecordings(base,candidate),false,JSON.stringify(extra));
  assert.equal(mergeOfficialReleases([],[base,candidate],{artistName:'Artist'}).length,2,JSON.stringify(extra));
 }
 assert.equal(sameEditionRecordings(base,release('DEEZER','EP',{artists:['Someone Else']})),false);
 assert.equal(sameEditionRecordings({...base,explicit:true},release('DEEZER','EP',{explicit:false})),false);
 const a={...base,tracks:base.tracks.map(t=>({...t,isrc:'ISRC-A'}))},b=release('DEEZER','EP',{tracks:tracks('d').map(t=>({...t,isrc:'ISRC-B'}))});assert.equal(sameEditionRecordings(a,b),false);
});

test('ambiguous same-type rows cannot bridge a verified cross-type group on subsequent grouping or refresh',()=>{
 const rows=[release('SPOTIFY','ALBUM'),release('DEEZER','EP'),release('APPLE','EP',{tracks:[]})];
 const merged=mergeOfficialReleases([],rows,{artistName:'Artist'});assert.equal(merged.length,2);
 assert.equal(editions.groupReleaseEditions(merged).length,2);
 assert.equal(mergeOfficialReleases(merged,[],{artistName:'Artist'}).length,2);
});

test('format evidence uses one vote per platform with Spotify priority, excluding its generic container when EP is explicit',()=>{
 const explicit=release('SPOTIFY','EP'),other=['DEEZER','APPLE','MUSICBRAINZ'].map(p=>release(p,'ALBUM'));
 assert.equal(resolveReleaseType([explicit,...other]).kind,'EP');
 assert.equal(resolveReleaseType([release('APPLE','ALBUM'),release('DEEZER','EP'),release('MUSICBRAINZ','EP')]).kind,'EP');
 assert.equal(resolveReleaseType([release('SPOTIFY','ALBUM'),release('APPLE','ALBUM'),release('DEEZER','EP'),release('MUSICBRAINZ','EP')]).kind,'EP');
 assert.equal(resolveReleaseType([release('SPOTIFY','ALBUM'),release('DEEZER','ALBUM'),...Array.from({length:20},()=>release('APPLE','EP'))]).kind,'ALBUM');
});

test('matching the club preserves its original review-bearing ID, route type, tracks and reviews',()=>{
 const spotify=release('SPOTIFY','ALBUM',{sources:[{provider:'SPOTIFY',id:'a'.repeat(22)}]}),deezer=release('DEEZER','EP',{tracks:[],sources:[{provider:'DEEZER',id:'123'}]});
 const club={id:'club-original',album_name:'Same Work',artist_name:'Artist',release_type:'EP',release_date:'2023-04-13',total_tracks:7,tracks:tracks('club'),other_link:'https://www.deezer.com/album/123',reviews:[{id:'original-review',album_id:'club-original',rating_general:10}],review_count:1};
 const before=JSON.stringify(club),rows=editions.groupReleaseEditions(attachClubReleases([spotify,deezer],[club]));
 assert.equal(rows.length,1);assert.equal(rows[0].clubAlbumId,'club-original');assert.deepEqual(rows[0].clubAlbumIds,['club-original']);assert.equal(rows[0].spotify_link,'https://open.spotify.com/album/'+'a'.repeat(22));assert.equal(JSON.stringify(club),before);
 const aliased=attachClubReleases([spotify,deezer],[{...club,edition_member_ids:['historical-id',club.id]}]);assert.equal(aliased[0].clubAlbumId,club.id);assert.ok(aliased[0].clubAlbumIds.includes('historical-id'));
});

test('conflict enrichment compares complete provider tracklists and retains separate records when verification fails',async()=>{
 const spotify=release('SPOTIFY','ALBUM'),deezer=release('DEEZER','EP',{tracks:[],sources:[{provider:'DEEZER',id:'123'}]});let calls=0;
 const fetcher=async url=>{calls++;assert.equal(url,'https://api.deezer.com/album/123');return {ok:true,json:async()=>({id:123,title:'Same Work',nb_tracks:7,record_type:'ep',tracks:{data:tracks('dz').map((t,i)=>({id:i+1,title:t.name,duration:t.duration_ms/1000,track_position:i+1}))}})};};
 const verified=await hydrateArtistReleaseConflicts([spotify,deezer],{artistName:'Artist',fetcher});assert.equal(calls,1);assert.equal(verified.verified,1);assert.equal(mergeOfficialReleases([],verified.releases,{artistName:'Artist'}).length,1);
 const unavailable=await hydrateArtistReleaseConflicts([spotify,deezer],{artistName:'Artist',fetcher:async()=>({ok:false,status:503})});assert.equal(unavailable.unavailable,1);assert.equal(mergeOfficialReleases([],unavailable.releases,{artistName:'Artist'}).length,2);
});

test('fresh provider labels cannot collapse different recordings after both labels become Album',async()=>{
 const spotify=release('SPOTIFY','ALBUM'),deezer=release('DEEZER','EP',{tracks:[],sources:[{provider:'DEEZER',id:'123'}]});
 const result=await hydrateArtistReleaseConflicts([spotify,deezer],{artistName:'Artist',fetcher:async()=>({ok:true,json:async()=>({id:123,title:'Same Work',nb_tracks:7,record_type:'album',tracks:{data:tracks('dz').map((t,i)=>({id:i+1,title:'Different '+t.name,duration:t.duration_ms/1000}))}})})});
 assert.equal(result.releases[1].release_type,'ALBUM');
 const merged=mergeOfficialReleases([],result.releases,{artistName:'Artist'});assert.equal(merged.length,2);assert.equal(editions.groupReleaseEditions(merged).length,2);
});

test('new artist collection verifies conflicts before returning a profile for persistence',async()=>{
 const fetcher=async url=>{
  if(url.includes('api.deezer.com/artist/1'))return {ok:true,json:async()=>url.includes('/albums')?{data:[{id:123,title:'Same Work',record_type:'ep',nb_tracks:7}]}:{id:1,name:'Artist'}};
  if(url.includes('api.deezer.com/album/123'))return {ok:true,json:async()=>({id:123,title:'Same Work',record_type:'ep',nb_tracks:7,cover_xl:'cover',tracks:{data:tracks('dz').map((t,i)=>({id:i+1,title:t.name,duration:t.duration_ms/1000}))}})};
  if(url.includes('itunes.apple.com/lookup'))return {ok:true,json:async()=>url.includes('entity=song')?{results:[{wrapperType:'collection',collectionId:456,collectionName:'Same Work',trackCount:7},...tracks('apple').map((t,i)=>({wrapperType:'track',collectionId:456,trackId:i,trackName:t.name,trackTimeMillis:t.duration_ms,trackNumber:i+1}))]}:{results:[{wrapperType:'collection',collectionId:456,collectionName:'Same Work',artistId:2,artistName:'Artist',trackCount:7,releaseDate:'2023-04-13'}]}};
  throw Error('Unavailable');
 };
 const profile=await collectOfficialArtist('Artist',{env:{},knownIds:{deezer:'1',apple:'2'},fetcher});
 assert.equal(profile.success,true);assert.equal(profile.classificationVerification.version,1);assert.equal(profile.discography.length,1);assert.equal(profile.discography[0].release_type,'EP');assert.equal(profile.discography[0].tracks.length,7);
});

test('one-track format disagreements can unify, but their homonymous multi-track album stays separate',()=>{
 const a=release('SPOTIFY','SENCILLO',{totalTracks:1,tracks:tracks('s').slice(0,1)}),b=release('DEEZER','ALBUM',{totalTracks:1,tracks:tracks('d').slice(0,1)});
 const rows=mergeOfficialReleases([],[a,b,release('APPLE','ALBUM')],{artistName:'Artist'});
 assert.equal(rows.length,2);assert.equal(rows.find(r=>r.totalTracks===1).release_type,'SENCILLO');assert.equal(rows.find(r=>r.totalTracks===7).release_type,'ALBUM');
 const x={...a,tracks:[{id:'1',name:'Track',duration_ms:0}]},y={...b,tracks:[{id:'1',name:'Track',duration_ms:0}]};assert.equal(sameEditionRecordings(x,y),false,'numeric IDs from different platforms are not recording evidence');
});

test('legacy conflict profiles schedule verification and a new artist saves its verified provider variants',async()=>{
 const old={artist:{name:'Artist'},discography:[release('SPOTIFY','ALBUM'),release('DEEZER','EP')]};let scheduled;
 const db={from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{profile:old,refresh_after:'2099-01-01'}})})})})};
 await loadStoredArtist(db,'artist',{canDiscover:true,refresh:async()=>{},schedule:task=>scheduled=task});assert.equal(typeof scheduled,'function');
 const collected={success:true,...old,discography:mergeOfficialReleases([],old.discography,{artistName:'Artist'}),providers:{SPOTIFY:{status:'ok'},DEEZER:{status:'ok'}},classificationVerification:{version:1,unavailable:0}};let patch;
 const saving={rpc:async()=>({data:true}),from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:null})}),ilike:async()=>({data:[]})}),update:value=>{patch=value;return {eq:async()=>({})};}})};
 await refreshStoredArtist(saving,'artist','Artist',{collect:async()=>collected});
 assert.equal(patch.profile.discography.length,1);assert.equal(patch.profile.discography[0].editionVariants.length,2);assert.equal(patch.profile.classificationVerification.version,1);
});
