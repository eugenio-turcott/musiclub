// Only verified Spotify entities are embeddable; never turn a search into a match.
export function annualSpotifyEntity(value){
  try{const url=new URL(value);if(url.protocol!=='https:'||url.hostname!=='open.spotify.com')return null;const match=url.pathname.match(/^\/(?:intl-[a-z]+\/)?(album|track)\/([a-zA-Z0-9]{22})\/?$/);return match?{url:`https://open.spotify.com/${match[1]}/${match[2]}`,uri:`spotify:${match[1]}:${match[2]}`}:null;}catch{return null;}
}
export function annualStopIndex(stops,scroll,chrome=0){
  let index=0;for(let i=0;i<stops.length;i++){if(stops[i].top<=scroll+chrome+16)index=i;else break;}return index;
}
