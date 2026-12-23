// Only concrete entities can become players. A search URL is never a match.
export function annualYouTubeEntity(value){
  try{
    const url=new URL(value);
    if(url.protocol!=='https:'||url.username||url.password||url.port)return null;
    const hosts=['youtube.com','www.youtube.com','music.youtube.com','m.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com'];
    let id;
    if(url.hostname==='youtu.be')id=url.pathname.slice(1);
    else if(hosts.includes(url.hostname)){
      if(url.pathname==='/watch')id=url.searchParams.get('v');
      else id=url.pathname.match(/^\/(?:embed|shorts)\/([\w-]{11})\/?$/)?.[1];
      if(!id&&['/playlist','/embed/videoseries'].includes(url.pathname)){
        const list=url.searchParams.get('list');
        if(/^(?:PL|OLAK5uy_)[\w-]{10,100}$/.test(list||''))return {type:'playlist',id:list,url:`https://www.youtube.com/playlist?list=${list}`};
      }
    }
    return /^[\w-]{11}$/.test(id||'')?{type:'video',id,url:`https://www.youtube.com/watch?v=${id}`}:null;
  }catch{return null;}
}
export function annualStopIndex(stops,scroll,chrome=0){
  let index=0;for(let i=0;i<stops.length;i++){if(stops[i].top<=scroll+chrome+16)index=i;else break;}return index;
}
