import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateActivityXP,communityActivityXP,resolveRatedTrack,contributionDay} from '../src/utils/activityXP.mjs';
import {XP_CONFIG,releaseXP,reviewXPLabel,formatXP,ANNUAL_2026_PLACEMENT_XP} from '../src/utils/xpConfig.mjs';
import fs from 'node:fs/promises';
import {calculateUserGamification,communityRecordMaxes,RECORD_BADGES_CONFIG,MELOMANO_LEVELS,PROGRESSION_BADGES,getMelomanoLevel} from '../src/utils/badgeSystem.js';
import {grammyGamification} from '../src/utils/grammyRewards.mjs';
import {buildPersonalAnnual} from '../src/utils/annualRecap.mjs';
import {readLeaderboardRows} from '../src/services/leaderboardRows.mjs';

const review=(id,type='ALBUM',extra={})=>({id:'review-'+id,album_id:id,rating_general:9,created_at:'2026-12-01T12:00:00Z',track_ratings:{t:9},albums:{id,album_name:id,artist_name:'Artista '+id,release_type:type,genres:['Pop'],tracks:[{id:'t',name:'Canción '+id,duration_ms:210000}]},...extra});

test('public XP labels describe the correct format and integer amounts consistently',()=>{
 assert.equal(reviewXPLabel({release_type:'EP'}),'+250 XP base al publicar');
 assert.equal(reviewXPLabel({releaseType:'SINGLE'}),'+25 XP base al publicar');
 assert.equal(reviewXPLabel(),'XP según el formato al publicar');
 assert.equal(formatXP(2000-881.5),'1,119');assert.equal(formatXP(1.1000000000000001),'1');assert.equal(formatXP(NaN),'0');
});

test('active pages cannot advertise retired XP rates or rewards for unsupported actions',async()=>{
 for(const dir of ['components','views','data'])for(const file of await fs.readdir(new URL('../src/'+dir+'/',import.meta.url),{recursive:true})){
  if(!/\.(jsx|js|mjs)$/.test(file)||file==='patchNotesData.js')continue;
  const source=await fs.readFile(new URL('../src/'+dir+'/'+file.replaceAll('\\','/'),import.meta.url),'utf8');
  assert.doesNotMatch(source,/\+120 XP|\+300 XP|\+25 XP extra|\+5 XP por (?:pista|canción)/,file);
 }
 const mailbox=await fs.readFile(new URL('../src/components/SongMailbox.jsx',import.meta.url),'utf8');assert.doesNotMatch(mailbox,/Recomendar una Canción \([^)]*XP/);
 const search=await fs.readFile(new URL('../src/components/AlbumSearch.jsx',import.meta.url),'utf8');assert.doesNotMatch(search,/\+50 XP/);
});

test('all formats receive their agreed award and unknown formats are not invented',()=>{
 for(const [type,xp] of [['ALBUM',500],['EP',250],['COMPILACIÓN',100],['REMIX',100],['SOUNDTRACK',75],['EN VIVO',50],['SENCILLO',25],['AUDIOLIBRO',75],['EXPERIENCIA_SONORA',75],['COMEDIA',50],['LIVE',50],['SINGLE',25]])assert.equal(releaseXP(type),xp,type);
 assert.equal(releaseXP('unknown'),0);assert.equal(releaseXP(null),0);
 const a=calculateActivityXP([review('a','ALBUM',{comment:'Comentario'})]);assert.equal(a.reviews,500);assert.equal(a.comments,50);assert.equal(a.tracks,11);assert.equal(a.total,561);
 const tracks=Array.from({length:12},(_,i)=>({id:'t'+i,name:'Canción '+i,duration_ms:240000}));
 const r=review('a','ALBUM',{comment:'Comentario',track_ratings:Object.fromEntries(tracks.map(t=>[t.id,8]))});r.albums.tracks=tracks;
 assert.equal(calculateActivityXP([r]).total,694);
});

test('duration uses precise verified milliseconds, rounded once, with missing and invalid ratings pending',()=>{
 const r=review('a');r.albums.tracks=[{id:'a',name:'A',duration_ms:100},{id:'b',name:'B',duration_ms:100},{id:'c',name:'C',duration_ms:0},{id:'d',name:'D',duration_ms:-30}];
 r.track_ratings={a:8,b:8,c:9,d:8,orphan:8,bad:0,empty:null,blank:'',boolean:true,above:11};
 const result=calculateActivityXP([r]);assert.equal(result.durationMs,200);assert.equal(result.tracks,0);assert.equal(result.pendingDurations,3);assert.equal(result.metrics.total_tracks_rated,4);
 assert.equal(result.items.reduce((n,r)=>n+r.total,0),result.total);
 assert.equal(resolveRatedTrack('spotify:track:abc',[{id:'abc',name:'A'}]).i,0);
 assert.equal(resolveRatedTrack('Same',[{name:'Same'},{name:'Same'}]),null);
 assert.equal(resolveRatedTrack('2',[{name:'A'},{name:'B'}]).i,1);
});

test('aliases, re-edits, repeated recordings and original/deluxe editions cannot multiply minutes',()=>{
 const original=review('original');original.albums.tracks[0].isrc='USAAA2600001';original.track_ratings={t:9,'Canción original':9,1:9};
 const deluxe=review('deluxe');deluxe.albums.tracks=[{id:'deluxe-track',name:'Canción original',duration_ms:210000,isrc:'USAAA2600001'}];deluxe.track_ratings={'deluxe-track':8};
 const remix=review('remix','REMIX');remix.albums.tracks=[{id:'other-track',name:'Canción original',duration_ms:210000,isrc:'USAAA2600002'}];remix.track_ratings={'other-track':8};
 const edited={...original,id:'edited',created_at:'2026-12-03T12:00:00Z',comment:'Una sola recompensa'};
 const input=[original,edited,deluxe,remix],before=JSON.stringify(input),result=calculateActivityXP(input);
 assert.equal(result.reviews,1100);assert.equal(result.comments,50);assert.equal(result.tracks,21);assert.equal(result.metrics.total_tracks_rated,2);assert.equal(result.metrics.most_releases_in_day,3);
 assert.deepEqual(calculateActivityXP(input),result);assert.equal(JSON.stringify(input),before);
 const alias={...original,id:'alias',album_id:'alias',albums:{...original.albums,id:'alias',canonical_album_id:'original'}};
 assert.equal(calculateActivityXP([original,alias]).metrics.review_count,1);
});

test('same names/durations with distinct ISRCs stay distinct; duration can be supplied later without fake minutes',()=>{
 const a=review('a'),b=review('b');b.albums.artist_name=a.albums.artist_name;b.albums.tracks[0].name=a.albums.tracks[0].name;
 a.albums.tracks[0].isrc='USAAA2600001';b.albums.tracks[0].isrc='USAAA2600002';
 assert.equal(calculateActivityXP([a,b]).tracks,21);
 const t={id:'1234567890123456789012',name:'Audio',duration_ms:0};a.albums.tracks=[t];a.track_ratings={[t.id]:8};b.albums.tracks=[{...t,duration_ms:210000}];b.track_ratings={[t.id]:9};
 assert.equal(calculateActivityXP([a,b]).tracks,11);assert.equal(calculateActivityXP([a,b]).pendingDurations,0);
});

test('six new records use distinct releases, Mexico City days, rated durations, artists and genres',()=>{
 assert.equal(contributionDay('2026-12-02T05:59:59Z'),'2026-12-01');assert.equal(contributionDay('invalid'),null);
 const input=[review('a'),review('b','EP',{created_at:'2026-12-02T05:59:59Z'}),review('c','SINGLE',{created_at:'2026-12-02T12:00:00Z'}),review('d','ALBUM',{created_at:'2026-12-03T12:00:00Z'})];
 input[1].albums.genres=['Rock'];const metrics=calculateActivityXP(input).metrics;
 assert.equal(metrics.longest_streak,3);assert.equal(metrics.most_releases_in_day,2);assert.equal(metrics.longest_track_ms,210000);assert.equal(metrics.artists_count,4);assert.equal(metrics.genres_count,2);
 assert.equal(RECORD_BADGES_CONFIG.length,18);
 const users=[{reviews:input},{reviews:structuredClone(input)}];for(const u of users)Object.assign(u,calculateActivityXP(u.reviews).metrics);
 const maxes=communityRecordMaxes(users);const one=calculateUserGamification(users[0],maxes),two=calculateUserGamification(users[1],maxes);
 assert.equal(one.recordXp,one.badges.filter(b=>b.isRecord).length*500);assert.equal(one.recordXp,two.recordXp);
 assert.equal(calculateUserGamification({reviews:[]},maxes).recordXp,0);
 assert.equal(calculateUserGamification(users[0],{...maxes,longest_streak:4}).recordXp,one.recordXp-500);
});

test('historical completions count, private imports/drafts do not, and annual activity keeps its year boundary',()=>{
 const old=review('old','ALBUM',{is_historical:true}),current=review('current');
 const pending={id:'pending',rating:9},draft=review('draft','ALBUM',{status:'draft'});
 assert.equal(calculateActivityXP([old,current,pending,draft]).total,1021);
 const personal=buildPersonalAnnual([old,current],[],{now:Date.parse('2026-12-11')});assert.equal(personal.reviewCount,2);assert.equal(personal.activityXP,1021);
 const two=[{...current,reviewer_name:'A'},{...current,id:'other',reviewer_name:'B'}];assert.equal(communityActivityXP(two).total,1022);
});

test('only profile XP thresholds rise; contribution badge goals and event rewards remain unchanged',()=>{
 assert.equal(XP_CONFIG.LEVEL_THRESHOLD_MULTIPLIER,8);assert.equal(getMelomanoLevel(1999.99).level,1);assert.equal(getMelomanoLevel(2000).level,2);assert.equal(MELOMANO_LEVELS.at(-1).minXp,2400000);
 for(let i=1;i<MELOMANO_LEVELS.length;i++)assert.equal(MELOMANO_LEVELS[i-1].maxXp+1,MELOMANO_LEVELS[i].minXp);
 assert.deepEqual(PROGRESSION_BADGES.tracks.tiers.slice(0,3).map(t=>t.req),[25,75,150]);assert.equal(PROGRESSION_BADGES.reviews.tiers[0].req,5);
 assert.deepEqual(ANNUAL_2026_PLACEMENT_XP,{1:5000,2:2500,3:1000,4:500,5:500});
 const g=grammyGamification({normal_correct:1,new_correct:1,general_correct:1});assert.equal(g.xp,800);
 const u=calculateUserGamification({reviews:[review('a')],grammy_progress:{normal_correct:1,new_correct:1,general_correct:1}});assert.equal(u.grammyXp,800);
});

test('leaderboard pagination reads members beyond the first API page and fails on incomplete responses',async()=>{
 const source=Array.from({length:601},(_,id)=>({id})),seen=[];
 const db={from:()=>({select:()=>{const q={order:()=>q,range:(from,to)=>{seen.push([from,to]);q.then=resolve=>Promise.resolve({data:source.slice(from,to+1),error:null}).then(resolve);return q;}};return q;}})};
 assert.equal((await readLeaderboardRows(db,'public_reviews')).length,601);assert.deepEqual(seen,[[0,249],[250,499],[500,749]]);
 await assert.rejects(readLeaderboardRows({from:()=>({select:async()=>({error:new Error('Unavailable')})})},'public_reviews'),/Unavailable/);
});


test('specialties and shared coverage records reward different participation patterns',()=>{
 const writer=Array.from({length:5},(_,i)=>review('w'+i,'SINGLE',{comment:'Mi opinión'}));
 const albumFan=Array.from({length:6},(_,i)=>review('a'+i,'ALBUM'));
 const incomplete=Array.from({length:5},(_,i)=>review('p'+i,'EP',{track_ratings:{}}));
 const users=[writer,albumFan,incomplete].map(reviews=>({reviews,...calculateActivityXP(reviews).metrics}));
 const maxes=communityRecordMaxes(users),earned=users.map(u=>calculateUserGamification(u,maxes).badges.filter(b=>b.isRecord).map(b=>b.id));
 assert.ok(earned[0].includes('single_curator'));assert.ok(earned[0].includes('every_word'));assert.ok(earned[0].includes('every_track'));
 assert.ok(earned[1].includes('album_curator'));assert.ok(earned[1].includes('every_track'));
 assert.ok(earned[2].includes('ep_curator'));assert.ok(!earned[2].includes('every_track'));
 assert.equal(calculateActivityXP(writer.slice(0,4)).metrics.comment_coverage,0);
 const empty=review('empty');empty.albums.tracks=[];assert.equal(calculateActivityXP([empty]).metrics.tracklist_coverage,0);
 const alias=review('alias','LIVE');assert.equal(calculateActivityXP([alias]).metrics.live_count,1);
});

test('whole XP reconciles rows, members and rounding boundaries without changing review data',()=>{
 for(const ms of [0,100,9999,10000,10001,29999,30000,210000]){
  const reviews=Array.from({length:3},(_,i)=>review('round'+i));reviews.forEach(r=>r.albums.tracks[0].duration_ms=ms);
  const snapshot=JSON.stringify(reviews),xp=calculateActivityXP(reviews);
  assert.ok(Number.isInteger(xp.total));assert.ok(Number.isInteger(xp.tracks));
  assert.equal(xp.items.reduce((n,r)=>n+r.total,0),xp.total);assert.ok(xp.items.every(r=>Number.isInteger(r.total)&&r.tracks>=0));
  assert.equal(JSON.stringify(reviews),snapshot);
 }
 assert.equal(formatXP(1.49),'1');assert.equal(formatXP(1.5),'2');
});

test('visible source text has no city-specific labels and published schedules keep their instants',async()=>{
 for(const dir of ['components','views','data'])for(const file of await fs.readdir(new URL('../src/'+dir+'/',import.meta.url),{recursive:true})){
  if(!/\.(jsx|js|mjs)$/.test(file))continue;
  const source=await fs.readFile(new URL('../src/'+dir+'/'+file.replaceAll('\\','/'),import.meta.url),'utf8');
  assert.doesNotMatch(source,/Ciudad de México|Ciudad de Mexico|CDMX/,file);
 }
 const {ANNUAL_LAUNCH}=await import('../src/data/annual2026Launch.mjs');assert.equal(ANNUAL_LAUNCH.at,'2026-12-28T18:00:00Z');assert.equal(ANNUAL_LAUNCH.timeLabel,'18:00 UTC');
});
