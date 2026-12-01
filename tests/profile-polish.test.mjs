import {test} from 'node:test';
import assert from 'node:assert/strict';
import {classifyReviews,groupTierItems,defaultTierSelection,toggleTierSelection,getTierFromScore} from '../src/utils/tierList.mjs';
import {ALL_BADGE_DESCRIPTORS,BADGE_ICONS,LEVEL_ICONS,badgeIcon,badgePresentation} from '../src/utils/badgeIcons.mjs';
import {profileCardLayout,badgeTileLayout} from '../src/utils/shareCardLayout.mjs';
import {BADGES_GUIDE_DATA} from '../src/utils/badgeSystem.js';
import {badgeGlyph} from '../src/utils/badgeArtwork.mjs';
import glyphBounds from '../src/utils/badgeGlyphBounds.cjs';
import artwork from '../src/utils/interfaceArtwork.cjs';
import {buildTourExamples} from '../src/utils/tourExamples.mjs';
import {ownsReview} from '../src/utils/shareOwnership.mjs';
test('share options require ownership and never fall back to a matching name when the account differs',()=>{
 const user={id:'mine',name:'Nombre',email:'mine@example.test'};
 assert.equal(ownsReview({user_id:'someone-else',reviewer_name:'Nombre'},user),false);
 assert.equal(ownsReview({reviewer_email:'other@example.test',reviewer_name:'Nombre'},user),false);
 assert.equal(ownsReview({user_id:'mine'},user),true);assert.equal(ownsReview({reviewer_email:user.email},user),true);assert.equal(ownsReview({reviewer_name:'Nombre'},null),false);
});
test('every badge and level has a distinct native drawing in the ranking and guides',()=>{
 const badges=ALL_BADGE_DESCRIPTORS.map(b=>badgeIcon(b));assert.equal(new Set(badges).size,ALL_BADGE_DESCRIPTORS.length);
 const bodies=[...Object.values(BADGE_ICONS),...Object.values(LEVEL_ICONS)].map(icon=>{assert.ok(artwork.ICON_BODIES[icon],icon);return artwork.ICON_BODIES[icon].replace(/\s+/g,'');});assert.equal(new Set(bodies).size,bodies.length);
 for(const b of ALL_BADGE_DESCRIPTORS)assert.equal(badgeIcon({title:b.name}),BADGE_ICONS[b.id]);
});

test('sparse badge metadata preserves tier, requirement, XP and Grammy family in guides and sharing',()=>{
 const planet=badgePresentation({id:'tracks_t6',tier:undefined});
 assert.equal(planet.name,'Enciclopedia Sonora');assert.equal(planet.numeral,'VI');assert.equal(planet.xp,850);assert.match(planet.requirement,/1,000 pistas/);assert.equal(planet.ink,'#ffffff');
 for(const cat of BADGES_GUIDE_DATA){for(const raw of [...(cat.items||[]),...(cat.groups||[]).flatMap(g=>g.tiers)]){
  const b=badgePresentation(raw);assert.ok(b.id,b.name);assert.ok(b.numeral,b.name);assert.ok(b.requirement.length>10,b.name);assert.ok(Number.isFinite(b.xp));
 }}
 for(const raw of ALL_BADGE_DESCRIPTORS.filter(b=>b.type==='event')){
  const b=badgePresentation({id:raw.id,type:undefined,material:undefined,level:undefined});
  assert.equal(b.event,true);assert.equal(b.material,raw.material);assert.equal(b.numeral,['I','II','III','IV'][raw.level-1]);assert.equal(b.xp,0);assert.equal(b.icon,raw.icon);
 }
});

test('all badge drawings have measured square optical bounds and event ornaments belong to their trophy SVG',()=>{
 for(const raw of ALL_BADGE_DESCRIPTORS){const b=badgePresentation(raw),g=badgeGlyph(b);assert.ok(Object.hasOwn(glyphBounds,(b.event?'event:':'')+b.icon),b.id);assert.equal(g.viewBox[2],g.viewBox[3]);assert.ok(g.viewBox.every(Number.isFinite));assert.ok(g.viewBox[2]>3);if(b.event){assert.match(g.body,/data-grammy-detail=/);assert.ok(g.body.includes(b.icon));assert.doesNotMatch(g.body,/background|#111321/);}}
});

test('shared badge tiles stay square, inside their region and aligned left in all five export formats',()=>{
 for(const [W,H] of [[1080,1920],[1080,1350],[1080,1080],[1600,900],[720,960]]){
  const L=profileCardLayout(W,H),b=L.badges,heading=Math.min(W*.021,b.h*.10),area={...b,y:b.y+heading*1.8,h:b.h-heading*1.8};
  for(let count=1;count<=L.badgeLimit;count++){
   const tiles=badgeTileLayout(area,count,L.gap*.55);assert.equal(tiles[0].x,area.x);assert.equal(tiles[0].y,area.y);
   for(const tile of tiles){assert.ok(tile.size>40);assert.ok(tile.x+tile.size<=area.x+area.w+.01);assert.ok(tile.y+tile.size<=area.y+area.h+.01);}
   for(let i=0;i<tiles.length;i++)for(let j=i+1;j<tiles.length;j++){const a=tiles[i],b=tiles[j];assert.ok(a.x+a.size<=b.x||b.x+b.size<=a.x||a.y+a.size<=b.y||b.y+b.size<=a.y);}
  }
 }
 assert.deepEqual(badgeTileLayout({x:0,y:0,w:100,h:100},0),[]);
});
test('public member tier lists use nested release metadata and cannot exceed ten selected releases',()=>{
 const reviews=Array.from({length:14},(_,i)=>({id:'review-'+i,album_id:'album-'+i,rating_general:10,albums:{id:'album-'+i,album_name:'Release '+i,artist_name:'Artista real',image_url:'/cover-'+i+'.png'}}));
 const items=classifyReviews(reviews);assert.equal(items[0].artista,'Artista real');assert.ok(items.every(i=>i.album.startsWith('Release ')&&i.imagen.startsWith('/cover-')));
 const groups=groupTierItems(items),selected=defaultTierSelection(groups);assert.equal(selected.S.length,10);
 assert.equal(toggleTierSelection(selected,'S',items[12].reviewId),selected);
 const reduced=toggleTierSelection(selected,'S',selected.S[0]),changed=toggleTierSelection(reduced,'S',items[12].reviewId);assert.equal(changed.S.length,10);assert.ok(changed.S.includes(items[12].reviewId));
 assert.equal(getTierFromScore(9.49),'A');assert.equal(getTierFromScore(9.5),'S');
});
test('guide examples copy real public records and exclude private data',()=>{
 const album={id:'a',album_name:'Disco existente',artist_name:'Artista existente',image_url:'/real.png',tracks:[{id:'t',name:'Canción existente',track_number:1}],genres:['Rock']};
 const review={id:'r',album_id:'a',reviewer_name:'Miembro existente',reviewer_email:'private@example.test',rating_general:8,track_ratings:{t:9},comment:'Texto real'};
 const example=buildTourExamples({albums:[album],reviews:[review]});assert.equal(example.records[0].album,album.album_name);assert.equal(example.review.comment,review.comment);assert.equal(example.trackRows[0].name,'Canción existente');assert.equal(JSON.stringify(example).includes('private@example.test'),false);assert.equal(buildTourExamples({albums:[],reviews:[]}).records.length,0);
});

test('the guide retains every real track in tracklist order, preserves legacy keys and leaves unrated tracks empty',()=>{
 const tracks=Array.from({length:6},(_,i)=>({id:'id-'+i,id_aliases:['old-'+i],name:'Canción '+(i+1)}));
 const album={id:'a',album_name:'Release real',artist_name:'Artista',image_url:'/real.png',tracks};
 const review={album_id:'a',track_ratings:{'old-0':7,'Canción 3':10},favorite_track:'Canción 3'};
 const {trackRows}=buildTourExamples({albums:[album],reviews:[review]});
 assert.equal(trackRows.length,6);assert.deepEqual(trackRows.map(t=>t.index),[0,1,2,3,4,5]);
 assert.equal(trackRows[0].key,'old-0');assert.equal(trackRows[0].score,7);
 assert.equal(trackRows[2].score,10);assert.equal(trackRows[2].isFavorite,true);
 assert.equal(trackRows[5].score,null);assert.equal(trackRows[5].name,'Canción 6');
});
