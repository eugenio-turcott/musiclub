// Fetch every page: XP and community records must not stop at the API row limit.
export async function readLeaderboardRows(db,table,fields='*',key='id'){
 const rows=[],size=250;
 for(let from=0;;from+=size){
  let query=db.from(table).select(fields);
  if(typeof query.range==='function')query=query.order(table==='public_grammy_progress'?'user_id':key).range(from,from+size-1);
  const {data,error}=await query;if(error)throw error;
  rows.push(...(data||[]));
  if(typeof query.range!=='function'||(data||[]).length<size)return rows;
 }
}
