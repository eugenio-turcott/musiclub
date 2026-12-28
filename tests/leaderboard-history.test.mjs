import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateUserGamification,communityRecordMaxes} from '../src/utils/badgeSystem.js';
import {buildPersonalAnnual} from '../src/utils/annualRecap.mjs';
import {rymDraftSeed} from '../src/utils/rymPending.mjs';

process.env.NEXT_PUBLIC_SUPABASE_URL='http://127.0.0.1:54329';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY='leaderboard_fixture_not_a_credential';
const {supabase,supabaseService}=await import('../src/services/supabaseClient.js');
const makeReview=(i,historical)=>({id:`review-${i}`,user_id:'jean',reviewer_name:'Jean',reviewer_email:'jean@example.test',album_id:`album-${i}`,is_historical:historical,created_at:'2026-12-09T10:00:00Z',rating_general:9,rating_produccion:5,rating_composicion:5,rating_letras:5,rating_originalidad:5,rating_cohesion:5,rating_replay:5,comment:'Escuchado y completado',track_ratings:{a:9,b:8},albums:{id:`album-${i}`,album_name:`Disco ${i}`,artist_name:'Artista',release_type:'ALBUM',release_year:2026,tracks:[{id:'a',name:'A'+i,duration_ms:180000},{id:'b',name:'B'+i,duration_ms:240000}]}});

test('published historical reviews count once in leaderboard statistics, XP, badges and records',async()=>{
 const reviews=Array.from({length:9},(_,i)=>makeReview(i,i>=5));
 const from=supabase.from;
 try{
  supabase.from=table=>{
   assert.ok(['public_profiles','public_reviews','public_grammy_progress','public_pintudisco_progress'].includes(table),'Leaderboard must not read pending RYM ratings');
   if(table==='public_pintudisco_progress')return {select:async()=>({data:[{user_id:'jean',total_xp:1275,completed_count:1}],error:null})};
   return {select:async()=>({data:table==='public_profiles'?[{id:'jean',name:'Jean',email:'jean@example.test'},{id:'empty',name:'Empty'}]:table==='public_reviews'?reviews:[],error:null})};
  };
  const rows=await supabaseService.getDetailedLeaderboard(),jean=rows.find(r=>r.id==='jean'),empty=rows.find(r=>r.id==='empty');
  assert.equal(jean.review_count,9);assert.equal(jean.total_tracks_rated,18);assert.equal(jean.comments_count,9);assert.equal(jean.reviews.length,9);
  assert.equal(jean.activity_xp,9*500+9*50+9*21);
  const nativeOnly=reviews.map(r=>({...r,is_historical:false}));
  const expected=calculateUserGamification({reviews:nativeOnly,review_count:9,total_tracks_rated:18,avg_score:jean.avg_score},communityRecordMaxes([jean]));
  assert.equal(jean.pintudisco_completed,1);assert.equal(jean.pintudisco_xp,1275);
  assert.equal(jean.total_xp,expected.totalXp+1275);assert.deepEqual(jean.badges.map(b=>b.id),expected.badges.map(b=>b.id));
  assert.equal(empty.review_count,0);assert.equal(empty.total_xp,calculateUserGamification({reviews:[],review_count:0,total_tracks_rated:0}).totalXp);
  assert.equal(buildPersonalAnnual(reviews,reviews.map(r=>r.albums),{now:Date.parse('2026-12-10')}).reviewCount,9,'Completed imports participate in their Musiclub publication year');
 }finally{supabase.from=from;}
});

test('opening a General-only import draft does not create published activity or XP',()=>{
 const seed=rymDraftSeed({rating:8},{tracks:[{id:'a'},{id:'b'}],total_tracks:2});
 assert.deepEqual(seed.ratings,{general:8});assert.deepEqual(seed.trackRatings,{});
 assert.equal(calculateUserGamification({reviews:[],review_count:0,total_tracks_rated:0}).activityXp,0);
});

test('public account IDs retain reviews and XP after a rename, with all emails redacted',async()=>{
 const from=supabase.from;
 try {
  supabase.from=table=>({select:async()=>({data:table==='public_profiles'?[{id:'jean',name:'Un alias nuevo',email:null}]:table==='public_reviews'?[{...makeReview(1,false),reviewer_name:'Nombre anterior',reviewer_email:null}]:[],error:null})});
  const row=(await supabaseService.getDetailedLeaderboard())[0];
  assert.equal(row.name,'Un alias nuevo');assert.equal(row.review_count,1);assert.ok(row.activity_xp>=500);assert.equal(row.total_tracks_rated,2);
 }finally{supabase.from=from;}
});
