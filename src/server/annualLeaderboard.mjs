import {supabaseService} from '../services/supabaseClient.js';
import {unstable_cache} from 'next/cache';
import {annualXPSnapshot} from '../utils/annualXP.mjs';
// Use the same public XP calculation and ordering as /leaderboard, including badges.
const readScores=unstable_cache(async()=>{
 const rows=await supabaseService.getDetailedLeaderboard();
 // Cache only presentation fields, never reviews, contacts or account metadata.
 return rows.map(({id,name,avatar_url,registered,review_count,total_tracks_rated,total_xp,activity_xp,badges_xp,record_xp,grammy_xp,pintudisco_xp})=>({id,name,avatar_url,registered,review_count,total_tracks_rated,total_xp,activity_xp,badges_xp,record_xp,grammy_xp,pintudisco_xp}));
},['annual-leaderboard-v1291'],{revalidate:300,tags:['catalog']});
export async function readAnnualLeaderboard(memberId){return annualXPSnapshot(await readScores(),memberId);}
