// Read-only audit. Inputs contain public musical metadata only; no ballots/reviews.
import fs from 'node:fs/promises';
import {GRAMMY_CATEGORIES} from '../src/data/grammys2027.mjs';
import {sharesReleaseArtist} from '../src/utils/relatedReleases.mjs';
import tracklists from '../src/utils/releaseTracks.cjs';
const [input,catalog,output]=process.argv.slice(2);
if(!input||!catalog||!output)throw new Error('Usage: node scripts/audit-grammy-mappings.mjs nominees.json albums.json report.json');
const {nominees}=JSON.parse(await fs.readFile(input)),albums=JSON.parse(await fs.readFile(catalog));
const kind=new Map(GRAMMY_CATEGORIES.map(c=>[c.id,c.kind])),fold=tracklists.providerTitleKey;
const report=nominees.map(n=>{
 const type=kind.get(n.category_id),current=albums.find(a=>a.id===n.album_id),identity={artist_name:n.artist};
 const parents=type==='person'?[]:albums.filter(a=>a.release_type==='ALBUM'&&sharesReleaseArtist(identity,a)&&(a.tracks||[]).some(t=>fold(t.name||t.track_name)===fold(n.title)));
 const issues=[];
 if(type==='person'){if(!/\/artist\//.test(n.image_url))issues.push('portrait-needs-review');}
 else{if(!current)issues.push('missing-release');else{
  if(!sharesReleaseArtist(identity,current))issues.push('artist-mismatch');
  if(type==='album'&&fold(n.title)!==fold(current.album_name))issues.push('album-title-mismatch');
  if(!current.tracks?.length)issues.push('empty-tracklist');
  if(type==='song'&&parents.length&&current.release_type!=='ALBUM')issues.push('parent-album-available');
 }}
 return {id:n.id,category:n.category_id,kind:type,title:n.title,artist:n.artist,current:current?{id:current.id,title:current.album_name,artist:current.artist_name,type:current.release_type}:null,parents:parents.map(a=>({id:a.id,title:a.album_name,artist:a.artist_name})),issues};
});
await fs.writeFile(output,JSON.stringify({checked:report.length,issues:report.filter(r=>r.issues.length),rows:report},null,2));
console.log(JSON.stringify({checked:report.length,issues:Object.fromEntries([...new Set(report.flatMap(r=>r.issues))].map(key=>[key,report.filter(r=>r.issues.includes(key)).length]))}));
