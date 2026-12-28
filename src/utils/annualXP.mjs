// The annual activity subtotal and the live club score have different scopes.
// Serialize the same official calculation used by profiles and the leaderboard.
export function annualXPSnapshot(rows,memberId){
 const members=rows.filter(r=>r.registered!==false),number=value=>Number.isFinite(Number(value))?Math.max(0,Number(value)):0,own=memberId?members.find(r=>r.id===memberId):null;
 return {
  leaders:members.filter(r=>r.review_count>0).slice(0,5).map((r,i)=>({id:r.id,name:r.name,avatar:r.avatar_url||null,xp:number(r.total_xp),reviews:r.review_count,tracks:r.total_tracks_rated||0,rank:i+1})),
  xp:own?{total:number(own.total_xp),activity:number(own.activity_xp),badges:number(own.badges_xp),records:number(own.record_xp),grammys:number(own.grammy_xp),pintudisco:number(own.pintudisco_xp)}:null,
 };
}
