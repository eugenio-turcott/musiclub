import {test} from 'node:test';
import assert from 'node:assert/strict';
import {annualYouTubeEntity,annualStopIndex} from '../src/utils/annualJourney.mjs';
import {annualVideoForRelease} from '../src/utils/annualVideo.mjs';
import {buildPersonalAnnual} from '../src/utils/annualRecap.mjs';
import {buildAnnualYearbook} from '../src/utils/annualYearbook.mjs';
import snapshot from '../src/server/annual2026Global.json' with {type:'json'};
test('YouTube accepts concrete video and playlist links, rejecting searches and lookalike hosts',()=>{
 const id='Zh4t2TaeA38';
 for(const url of [`https://youtu.be/${id}?si=a`,`https://www.youtube.com/watch?v=${id}`,`https://www.youtube-nocookie.com/embed/${id}`,`https://music.youtube.com/watch?v=${id}`])assert.equal(annualYouTubeEntity(url).id,id);
 assert.equal(annualYouTubeEntity('https://music.youtube.com/playlist?list=OLAK5uy_1234567890123456').type,'playlist');
 for(const url of [null,'javascript:alert(1)',`http://www.youtube.com/watch?v=${id}`,`https://www.youtube.com.evil.test/watch?v=${id}`,'https://www.youtube.com/results?search_query=Popstar','https://www.youtube.com/watch?v=short',`https://user@youtube.com/watch?v=${id}`,'https://youtube.com/playlist?list=RD1234567890123456'])assert.equal(annualYouTubeEntity(url),null);
});
test('favorite track takes priority over the album video, without silently changing editions or artists',()=>{
 const release={album_name:'Popstar',artist_name:'Tinashe',youtube_link:'https://youtu.be/11111111111',tracks:[{id:'recording',name:'Mi favorita',youtube_link:'https://youtu.be/22222222222'}]};
 assert.equal(annualVideoForRelease(release,{favorite:'Mi favorita'}).id,'22222222222');
 assert.equal(annualVideoForRelease(release,{favorite:'Mi favorita'}).isFavorite,true);
 const curated=annualVideoForRelease(release,{favorite:'Melatonin'});assert.equal(curated.id,'Zh4t2TaeA38');assert.equal(curated.isFavorite,true);
 const fallback=annualVideoForRelease(release,{favorite:'Sin vídeo'});assert.equal(fallback.isFavorite,false);assert.equal(fallback.title,'Melatonin');
 assert.equal(annualVideoForRelease({title:'Popstar (Deluxe)',artist:'Tinashe'}),null);
 assert.equal(annualVideoForRelease({title:'Popstar',artist:'Otro artista'}),null);
 assert.equal(annualVideoForRelease({title:'Autosmile',artist:'@'}).id,'RUkIRiSQtK8');
});
test('a favorite single is reused only with the same artist and recording, not merely the same title',()=>{
 const track={name:'Favorita',isrc:'GBABC1234567'},release={album_name:'Álbum',artist_name:'Artista',tracks:[track]};
 const single={artist_name:'Artista',tracks:[{...track}],youtube_link:'https://youtu.be/22222222222'};
 assert.equal(annualVideoForRelease(release,{favorite:'Favorita',albums:[single]}).isFavorite,true);
 assert.equal(annualVideoForRelease(release,{favorite:'Favorita',albums:[{...single,tracks:[{name:'Favorita',isrc:'DIFFERENT'}]}]}),null);
 assert.equal(annualVideoForRelease(release,{favorite:'Favorita',albums:[{...single,artist_name:'Otro'}]}),null);
 assert.equal(annualVideoForRelease(release,{favorite:'Favorita',albums:[{...single,tracks:[{name:'Favorita'}]}]}),null);
});
test('personal and community snapshots keep the favorite video and preserve review statistics',()=>{
 const album={id:'album',album_name:'Popstar',artist_name:'Tinashe',release_type:'ALBUM',release_year:2026,tracks:[{id:'song',name:'Melatonin'}]};
 const review={id:'review',album_id:'album',rating_general:9,track_ratings:{song:10},favorite_track:'song',created_at:'2026-11-01T12:00:00Z'};
 const personal=buildPersonalAnnual([review],[album],{now:Date.parse('2026-12-23')});
 assert.equal(personal.albumRanking.releases[0].video.isFavorite,true);assert.equal(personal.reviewCount,1);
 const snapshot={releases:[],groups:{}};
 const club=buildAnnualYearbook({albums:[album],reviews:[review]},snapshot,{now:Date.parse('2026-12-23')});
 assert.equal(club.clubRanking[0].video.isFavorite,true);assert.equal(club.clubRanking[0].stats.reviewCount,1);
});
test('each of the twenty critical albums has its own concrete YouTube reference',()=>{
 const albums=buildAnnualYearbook(null,snapshot).albums;
 assert.equal(albums.length,20);assert.equal(new Set(albums.map(r=>r.video?.id)).size,20);
 for(const release of albums){assert.equal(release.video.artist,release.artist);assert.equal(annualYouTubeEntity(release.video.url)?.type,'video');}
});
test('chapter arrows follow native page positions and account for the overlaid header',()=>{
 const stops=[{top:0},{top:800},{top:1900},{top:3100}];
 assert.equal(annualStopIndex(stops,0,64),0);assert.equal(annualStopIndex(stops,736,64),1);
 assert.equal(annualStopIndex(stops,1200,64),1);assert.equal(annualStopIndex(stops,1836,64),2);
 assert.equal(annualStopIndex(stops,4000,64),3);
});
