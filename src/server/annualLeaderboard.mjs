import {supabaseService} from '../services/supabaseClient.js';
import {unstable_cache} from 'next/cache';
// Use the same public XP calculation and ordering as /leaderboard, including badges.
export const readAnnualLeaderboard=unstable_cache(async()=>{
 const rows=await supabaseService.getDetailedLeaderboard();
 return rows.filter(r=>r.registered!==false&&r.review_count>0).slice(0,5).map((r,i)=>({id:r.id,name:r.name,avatar:r.avatar_url||null,xp:r.total_xp||0,reviews:r.review_count,tracks:r.total_tracks_rated||0,rank:i+1}));
},['annual-leaderboard-v1260'],{revalidate:300,tags:['catalog']});
