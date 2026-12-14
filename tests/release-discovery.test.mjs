import test from 'node:test';
import assert from 'node:assert/strict';
import discovery from '../src/utils/releaseDiscovery.cjs';
import cards from '../src/utils/catalogCards.cjs';
const make=(id,count,extra={})=>({id,album_name:'Image (Grimes Special)',artist_name:'Magdalena Bay',release_type:'SENCILLO',total_tracks:count,...extra});
const combined={id:'cb28a97e-7c3d-43fc-94d6-b0f0211442b3',album_name:'WOR$T GIRL IN AMERICA / wor$t man in america',artist_name:'Slayyyter',release_type:'ALBUM',total_tracks:23,image_url:'correct.jpg',spotify_link:'https://open.spotify.com/album/'+ 'c'.repeat(22),review_count:2};
const wrong={id:'record-club-nine',album_name:'wor$t man in america',artist_name:'Slayyyter',release_type:'ALBUM',total_tracks:9,trending_rank:3,popularity_raw:302,slug:'slayyyter-wor-t-man-in-america'};

test('catalogue and remote rows choose the whole larger release, preserving stored review records and edition metadata',()=>{
 const rows=[make('one',1,{review_count:3,final_rating:8,tracks:[{name:'Image',isrc:'A'}]}),make('two',2,{review_count:1,final_rating:9,tracks:[{name:'Image',isrc:'A'},{name:'Image (Grimes Remix)',isrc:'B'}]})];
 const before=structuredClone(rows);
 for(const order of [rows,[...rows].reverse()]){const result=discovery.collapseReleaseDiscovery(order);assert.equal(result.length,1);assert.equal(result[0].id,'two');assert.equal(result[0].review_count,1);assert.equal(result[0].final_rating,9);assert.deepEqual(result[0].tracks,rows[1].tracks);}
 const stored=discovery.collapseReleaseDiscovery(rows,{keepAll:true});assert.equal(stored.length,2);assert.equal(stored.reduce((sum,row)=>sum+row.review_count,0),4);assert.deepEqual(rows,before);
});
test('different artists, named editions, live recordings and genuinely different complete tracklists remain distinct after card serialization',()=>{
 const rows=[make('original',1,{tracks:[{name:'Image',isrc:'A'}]}),make('other-edition',2,{tracks:[{name:'Otro tema',isrc:'X'},{name:'Otro remix',isrc:'Y'}]}),make('deluxe',3,{album_name:'Image (Grimes Special) (Deluxe)'}),make('remaster',2,{album_name:'Image (Grimes Special) (2026 Remaster)'}),make('live',1,{release_type:'EN VIVO'}),make('other-artist',2,{artist_name:'Otra persona'})];
 assert.equal(discovery.collapseReleaseDiscovery(rows).length,6);
 const projected=cards.catalogCards(discovery.collapseReleaseDiscovery(rows,{keepAll:true}));
 assert.equal(discovery.collapseReleaseDiscovery(projected).length,6);
 assert.deepEqual(discovery.collapseReleaseDiscovery(discovery.collapseReleaseDiscovery(projected)),discovery.collapseReleaseDiscovery(projected));
});
test('header search does not discard a larger external edition just because a smaller release already belongs to the club',()=>{
 const smaller=make('club',1,{review_count:4,final_rating:8});
 const remote={id:'spotify',name:'Image (Grimes Special)',artists:['Magdalena Bay'],totalTracks:2,release_type:'SENCILLO',source:'SPOTIFY',image:'two.jpg'};
 const results=discovery.combineSearchReleases([smaller],[remote],[smaller]);assert.equal(results.length,1);assert.equal(results[0].id,'spotify');assert.equal(results[0].type,'SPOTIFY');assert.equal(results[0].rawRemoteAlbum.totalTracks,2);assert.equal(results[0].rawClubAlbum,undefined);assert.equal(smaller.review_count,4);
 const larger=make('club-two',2,{review_count:3});const clubResult=discovery.combineSearchReleases([larger],[remote],[larger]);assert.equal(clubResult.length,1);assert.equal(clubResult[0].type,'CLUB');assert.equal(clubResult[0].reviewCount,3);
 assert.equal(discovery.findDiscoveryClubRelease(remote,[smaller]),undefined);
 assert.equal(discovery.findDiscoveryClubRelease(remote,[smaller,larger]).id,larger.id);
});
test('verified alternate credits resolve to the same club release, without grouping unrelated artists',()=>{
 const club=make('club',2,{artist_aliases:['Crédito alternativo'],review_count:2});
 const external={id:'external',name:club.album_name,artists:['Crédito alternativo'],totalTracks:2,release_type:'SENCILLO'};
 assert.equal(discovery.combineSearchReleases([club],[external],[club]).length,1);
 assert.equal(discovery.combineSearchReleases([club],[{...external,artists:['Alguien diferente']}],[club]).length,2);
});
test('weekly Slayyyter data resolves to the verified 23-track club record while keeping its rank and excluding the independent nine-track edition',()=>{
 const original={...combined,id:'original',album_name:'WOR$T GIRL IN AMERICA',total_tracks:14};
 const rows=[wrong,original],before=structuredClone(rows),result=discovery.presentTrendingReleases(rows,[combined,original]);
 assert.equal(result.length,2);assert.equal(result[0].id,combined.id);assert.equal(result[0].total_tracks,23);assert.equal(result[0].album_name,combined.album_name);assert.equal(result[0].trending_rank,3);assert.equal(result[0].popularity_raw,302);assert.equal(result[0].image_url,'correct.jpg');assert.equal(result[0].slug,'slayyyter-wor-t-girl-in-america-wor-t-man-in-america');assert.equal(result[0].clubAlbumId,combined.id);assert.deepEqual(rows,before);
 assert.deepEqual(discovery.presentTrendingReleases([wrong],[]),[],'do not fabricate a 23-track release when the canonical record cannot be verified');
 assert.deepEqual(discovery.collapseReleaseDiscovery([wrong]),[]);
 assert.equal(discovery.combineSearchReleases([],[{name:wrong.album_name,artist:'Slayyyter',totalTracks:9}],[combined])[0].rawClubAlbum.id,combined.id);
});
