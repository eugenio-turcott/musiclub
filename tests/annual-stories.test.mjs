import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPersonalAnnual} from '../src/utils/annualRecap.mjs';
import {annualChapterMoment} from '../src/utils/annualStories.mjs';
import {annualMomentArtwork} from '../src/utils/annualStoryVisuals.mjs';
const now=Date.parse('2026-12-07T15:00:00Z');
const albums=Array.from({length:8},(_,i)=>({id:'a'+i,album_name:'Disco '+i,artist_name:i<3?'Artista favorito':'Artista '+i,image_url:'/cover-'+i+'.webp',release_type:'ALBUM',release_year:i%2?1995:2026,genres:['Pop','Rock'],tracks:[{id:'t',name:'Pista'}]}));
const reviews=albums.map((a,i)=>({id:'r'+i,album_id:a.id,created_at:`2026-11-${String(i+1).padStart(2,'0')}T12:00:00Z`,rating_general:8+i/10,track_ratings:{t:8},comment:'Una reseña.',feeling:i%2?'relajado':'inspirado'}));
test('annual stories describe the actual first review, artist, decades, chosen moods and streak',()=>{
 const p=buildPersonalAnnual(reviews,albums,{now,name:'Ana'}),stories=new Map(p.narrative.map(s=>[s.id,s]));
 assert.equal(stories.size,6);assert.equal(stories.get('intro').title,'Disco 0');assert.equal(stories.get('intro').cover,'/cover-0.webp');
 assert.match(stories.get('identity').title,/favoritos/);assert.equal(stories.get('artist').title,'Artista favorito');assert.equal(stories.get('artist').metrics[0].value,'3');
 assert.deepEqual(stories.get('eras').details,[{label:'1990',value:4},{label:'2020',value:4}]);
 assert.match(stories.get('mood').body,/compartieron el primer lugar/);assert.match(stories.get('streak').title,/8 días/);
 assert.ok(p.narrative.every(s=>s.metrics.length===2&&!JSON.stringify(s).includes('minutos escuchados')));
 for(let page=1;page<=4;page++)assert.ok(annualChapterMoment(p,page));assert.equal(annualChapterMoment(p,0),null);
});
test('a single review has a modest identity, and missing metadata does not invent stories',()=>{
 const a={...albums[0],release_year:null,release_date:null,artist_name:'',genres:[]};
 const p=buildPersonalAnnual([{...reviews[0],feeling:'not-a-feeling'}],[a],{now});
 assert.deepEqual(p.narrative.map(s=>s.id),['intro','identity']);assert.match(p.narrative[1].title,/punto de partida/);
 assert.deepEqual(buildPersonalAnnual([],[],{now}).narrative,[]);
});
test('the first review stays chronological when a later review replaces the same edition, with future data excluded',()=>{
 const first={...reviews[0],id:'original',created_at:'2026-07-07T23:00:00Z'},later={...first,id:'later',created_at:'2026-12-01T00:00:00Z'},future={...reviews[1],created_at:'2027-01-01T12:00:00Z'};
 const p=buildPersonalAnnual([later,future,first],albums,{now});assert.equal(p.reviewCount,1);assert.equal(p.narrative[0].metrics[0].value,'7 de julio');
});

test('story sleeves belong to the genre, decade, artist, mood and actual streak they describe',()=>{
 const releases=Array.from({length:15},(_,i)=>({...albums[i%8],id:'visual-'+i,album_name:'Visual '+i,artist_name:i<4?'Cabecera':'Artista '+i,genres:[['Pop','Rock','Jazz','Metal','Indie'][i%5]],release_year:[1976,1988,1995,2003,2011,2026][i%6],image_url:'/visual-'+i+'.webp'}));
 const rows=releases.map((a,i)=>({...reviews[i%8],id:'v'+i,album_id:a.id,created_at:`2026-11-${String(i+1).padStart(2,'0')}T12:00:00Z`,feeling:i%3?'relajado':'inspirado'}));
 const unrelated={...releases[0],id:'unreviewed',image_url:'/unreviewed.webp'},p=buildPersonalAnnual(rows,[...releases,unrelated],{now}),stories=new Map(p.narrative.map(s=>[s.id,s]));
 assert.equal(new Set(p.visuals.genres.map(a=>a.id)).size,p.visuals.genres.length);
 for(const a of p.visuals.genres)assert.ok(a.genres.includes(a.label));
 for(const a of stories.get('eras').artwork)assert.equal(Math.floor(a.year/10)*10,Number(a.label));
 assert.ok(stories.get('artist').artwork.every(a=>a.artist==='Cabecera'));
 assert.ok(stories.get('mood').artwork.every(a=>a.feeling===stories.get('mood').feeling));
 assert.deepEqual(p.visuals.streak.map(a=>a.day),Array.from({length:6},(_,i)=>`2026-11-${String(i+1).padStart(2,'0')}`));
 assert.deepEqual(annualMomentArtwork(p,annualChapterMoment(p,2)),p.visuals.genres);
 assert.ok(!JSON.stringify(p.visuals).includes('unreviewed'));
 assert.notDeepEqual(stories.get('eras').artwork.map(a=>a.id),stories.get('identity').artwork.map(a=>a.id));
});

test('stories with missing artwork do not fill the gap with unrelated highly rated releases',()=>{
 const data=albums.map(a=>({...a,image_url:null})),p=buildPersonalAnnual(reviews,data,{now});
 assert.ok(p.narrative.every(s=>s.artwork.length===0));assert.deepEqual(annualMomentArtwork(p,annualChapterMoment(p,2)),[]);
});


test('era artwork excludes singles without removing them from annual contribution totals',()=>{
 const a=[{...albums[0],id:'single',release_type:'SENCILLO',release_year:1974,image_url:'/single.webp'},{...albums[1],id:'record',release_type:'EP',release_year:1974,image_url:'/record.webp'}];
 const rows=a.map((x,i)=>({...reviews[i],album_id:x.id,rating_general:i?8:10}));const p=buildPersonalAnnual(rows,a,{now});
 assert.equal(p.reviewCount,2);assert.deepEqual(p.visuals.eras.map(x=>x.id),['record']);
 const only=buildPersonalAnnual([rows[0]],[a[0]],{now});assert.equal(only.reviewCount,1);assert.deepEqual(only.visuals.eras,[]);
});
