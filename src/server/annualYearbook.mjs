// Only public playlist presentation fields cross this boundary; RLS still applies.
export async function readAnnualPlaylists(db){
 const [lists,votes]=await Promise.all([db.from('playlists').select('id,title,curator_name,image_url,genre_or_mood,created_at').gte('created_at','2026-01-01T06:00:00Z').lt('created_at','2027-01-01T06:00:00Z'),db.from('playlist_reviews').select('playlist_id,liked')]);
 if(lists.error||votes.error)throw new Error('No pudimos cargar las playlists del año.');
 const counts=new Map();for(const v of votes.data||[])if(v.liked===true)counts.set(v.playlist_id,(counts.get(v.playlist_id)||0)+1);
 return (lists.data||[]).map(({id,title,curator_name,image_url,genre_or_mood})=>({id,title,curator_name,image_url,genre_or_mood,likes:counts.get(id)||0})).sort((a,b)=>b.likes-a.likes||a.title.localeCompare(b.title,'es')).slice(0,6);
}
