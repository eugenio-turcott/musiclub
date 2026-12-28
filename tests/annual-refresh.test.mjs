import test from 'node:test';import assert from 'node:assert/strict';
import snapshot from '../src/server/annual2026Global.json' with {type:'json'};
import {buildAnnualYearbook,buildAnnualVoices,annualReleaseIdentity} from '../src/utils/annualYearbook.mjs';
import {readAnnualPlaylists} from '../src/server/annualYearbook.mjs';
import {buildPersonalAnnual} from '../src/utils/annualRecap.mjs';
const now=Date.parse('2026-12-07T18:00:00Z');
test('the reviewed selection favors strong EPs and singles, fills the final months and separates both global lists',()=>{
 const y=buildAnnualYearbook({albums:[],reviews:[]},snapshot,{now});assert.equal(y.eps.length,6);assert.equal(y.singles.length,5);assert.ok(y.eps.every(r=>r.global.user.score>=80));assert.ok(y.singles.every(r=>r.global.user.score>=93));
 for(const group of [y.eps,y.singles])assert.ok(group.every((r,i)=>!i||group[i-1].global.user.score>=r.global.user.score));
 assert.equal(y.monthly[10].release.title,'Pirouette');assert.equal(y.monthly[11].release.title,'wor$t man in america');assert.equal(buildAnnualYearbook(null,snapshot,{now:Date.parse('2026-12-01T00:00:00Z')}).monthly[11].release,null);
 const used=new Set(y.lists[0].releases.map(annualReleaseIdentity));assert.equal(y.lists[1].releases.length,6);assert.ok(y.lists[1].releases.every(r=>!used.has(annualReleaseIdentity(r))));assert.ok(y.upcoming.some(r=>r.releaseDate.startsWith('2027-02')));
});
test('rotating written reviews keeps every author, complete matching and unchanged contribution statistics',()=>{
 const albums=Array.from({length:6},(_,i)=>({id:'a'+i,album_name:'Álbum '+i,artist_name:'Artista',genres:['Pop']})),reviews=Array.from({length:4},(_,i)=>albums.map((a,j)=>({id:i+'-'+j,album_id:a.id,reviewer_name:'Persona '+i,created_at:'2026-08-01T12:00:00Z',rating_general:9,comment:'Una reseña escrita.'}))).flat();reviews.push({id:'silent',album_id:'a0',reviewer_name:'Sin comentario',rating_general:8,created_at:'2026-08-01T12:00:00Z'});
 const selections=['one','two','three','four'].map(seed=>buildAnnualVoices({albums,reviews},{now,seed}));for(const v of selections){assert.equal(v.contributorCount,5);assert.equal(v.cards.length,4);assert.equal(new Set(v.cards.map(c=>c.id)).size,4);assert.deepEqual(v.cards.flatMap(c=>c.reviews.map(r=>r.name)).sort(),['Persona 0','Persona 1','Persona 2','Persona 3']);}
 assert.ok(new Set(selections.map(v=>v.cards.map(c=>c.id).join(','))).size>1);
});
test('playlist popularity is calculated before limiting and exposes only public presentation fields',async()=>{
 const tables={playlists:Array.from({length:8},(_,i)=>({id:'p'+i,title:'Lista '+i,added_by_email:'private@example.test'})),playlist_reviews:[...Array.from({length:5},()=>({playlist_id:'p7',liked:true})),{playlist_id:'p1',liked:true},{playlist_id:'p0',liked:false}]},columns=[];
 const db={from(name){return {select(c){columns.push(c);return this;},gte(){return this;},lt(){return this;},then(resolve,reject){return Promise.resolve({data:tables[name],error:null}).then(resolve,reject);}};}};
 const rows=await readAnnualPlaylists(db);assert.equal(rows.length,6);assert.equal(rows[0].id,'p7');assert.equal(rows[0].likes,5);assert.equal(rows[1].id,'p1');assert.ok(columns.every(c=>!c.includes('email')&&!c.includes('user_id')));assert.ok(rows.every(r=>!('added_by_email' in r)));
});
test('the album chapter excludes singles while total personal activity preserves them',()=>{
 const albums=[{id:'a',album_name:'Álbum',artist_name:'Artista',release_type:'ALBUM',release_year:2025,genres:['Pop']},{id:'s',album_name:'Sencillo',artist_name:'Artista',release_type:'SENCILLO',release_year:2026,genres:['Pop']}],reviews=albums.map(a=>({id:a.id,album_id:a.id,created_at:'2026-08-01T12:00:00Z',rating_general:9}));
 const p=buildPersonalAnnual(reviews,albums,{now});assert.equal(p.reviewCount,2);assert.equal(p.albumCount,1);assert.deepEqual(p.topAlbums.map(a=>a.title),['Álbum']);
});
