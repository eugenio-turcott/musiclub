export function annualStopIndex(stops,scroll,chrome=0){
  let index=0;for(let i=0;i<stops.length;i++){if(stops[i].top<=scroll+chrome+16)index=i;else break;}return index;
}
