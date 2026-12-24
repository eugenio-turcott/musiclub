// Public metadata only. One polite request at a time; caches avoid repeated
// reads and a provider quota/availability response stops the pass.
import fs from 'node:fs/promises';
import {zigzagArtistDocument,findZigzagRelease} from '../src/utils/zigzagCatalog.mjs';
const root='outputs/v12160',plan=JSON.parse(await fs.readFile(`${root}/primary-genre-plan.json`,'utf8'));
const urls=[...new Set(plan.rows.flatMap(row=>row.zigzagArtistCandidates))];
let cache={};try{cache=JSON.parse(await fs.readFile(`${root}/zigzag-artists.json`,'utf8'));}catch{}
let requests=0,stopped=null;
for(const url of urls){
 if(cache[url])continue;
 try{
  const response=await fetch(url,{headers:{'User-Agent':'Musiclub-Genre-Concordance/12.16 (https://www.musiclub.org)'},signal:AbortSignal.timeout(15000)});
  requests++;
  if([429,503,403].includes(response.status)){stopped=`provider-${response.status}`;break;}
  if(!response.ok){cache[url]={artist:null,albums:[],status:response.status};continue;}
  cache[url]=zigzagArtistDocument(await response.text());
 }catch{stopped='source-unavailable';break;}
 if(requests%20===0){await fs.writeFile(`${root}/zigzag-artists.json`,JSON.stringify(cache));console.log(`Artistas contrastados: ${Object.keys(cache).length}/${urls.length}`);}
 await new Promise(resolve=>setTimeout(resolve,1250));
}
await fs.writeFile(`${root}/zigzag-artists.json`,JSON.stringify(cache));
const artistIndex={artists:{}};for(const row of plan.rows){const url=row.zigzagArtistCandidates[0];if(url)artistIndex.artists[new URL(url).pathname.split('/').at(-1)]=row.zigzagArtistCandidates;}
const matches=[];
for(const row of plan.rows){
 const evidence=await findZigzagRelease({album_name:row.title,artist_name:row.artist,release_year:row.year},async(_provider,url)=>url.endsWith('.xml')?artistIndex:cache[url]||{});
 if(evidence)matches.push({albumId:row.id,title:row.title,artist:row.artist,year:row.year,...evidence});
}
const summary={releases:plan.rows.length,artistPages:urls.length,checkedArtistPages:Object.keys(cache).length,matchedReleases:matches.length,remaining:plan.rows.length-matches.length,requests,stopped,spotifyRequests:0,productionWrites:0};
await fs.writeFile(`${root}/zigzag-release-matches.json`,JSON.stringify({createdAt:new Date().toISOString(),readOnly:true,summary,matches},null,2));
console.log(JSON.stringify(summary,null,2));
