// A complete cycle plays every song once, with no repeat across cycle boundaries.
export function annualSoundtrackOrder(length,previousLast=null,random=Math.random){
  const order=Array.from({length},(_,i)=>i);
  for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  if(order.length>1&&order[0]===previousLast)[order[0],order[1]]=[order[1],order[0]];
  return order;
}
