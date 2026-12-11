import {getWeightedReviewScore,splitArtists} from './ratingUtils.js';
import genres from './genreCatalog.cjs';
import {releaseXPType} from './xpConfig.mjs';
const dayFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'});

// Only reviewed releases cross the personal-story boundary. No unrelated popular
// covers are used to fill a genre, decade, mood or artist story.
export function buildAnnualStoryVisuals(rows,albums,personal){
 const index=new Map(albums.flatMap(a=>(a.edition_member_ids||[a.id]).map(id=>[id,a])));
 const releases=rows.map(r=>{const a=index.get(r.album_id)||r.albums||{},year=Number(a.release_year||String(a.release_date||'').slice(0,4));return {id:a.id||r.album_id,title:a.album_name||'Release',artist:a.artist_name||'',image:a.image_url||null,release_type:a.release_type||'ALBUM',genres:genres.normalizeGenres(a.genres||[]),year:Number.isInteger(year)&&year>=1900&&year<=2026?year:null,score:getWeightedReviewScore(r),day:dayFormat.format(new Date(r.created_at)),feeling:r.feeling};}).filter(a=>a.image).sort((a,b)=>(b.score??-1)-(a.score??-1)||String(a.id).localeCompare(String(b.id)));
 const unique=list=>[...new Map(list.map(a=>[a.id,a])).values()];
 const used=new Set(),genrePicks=(personal.genres||[]).slice(0,6).flatMap(g=>{const matches=releases.filter(a=>a.genres.includes(g.name)),pick=matches.find(a=>!used.has(a.id))||matches[0];if(!pick)return [];used.add(pick.id);return [{...pick,label:g.name,count:g.count}];});
 const eraReleases=releases.filter(a=>releaseXPType(a.release_type)!=='SENCILLO');
 const decades=[...new Set(eraReleases.filter(a=>a.year).map(a=>Math.floor(a.year/10)*10))].sort((a,b)=>a-b).slice(-6).map(decade=>({...eraReleases.find(a=>a.year>=decade&&a.year<decade+10),label:String(decade)}));
 const artist=releases.filter(a=>splitArtists(a.artist).some(n=>n.name.toLowerCase()===personal.artists?.[0]?.name?.toLowerCase()));
 const days=[...new Set(rows.map(r=>dayFormat.format(new Date(r.created_at))))].sort();let best=[],run=[];
 for(const day of days){run=run.length&&Date.parse(day)-Date.parse(run.at(-1))===86400000?[...run,day]:[day];if(run.length>best.length)best=run;}
 const streak=best.slice(0,6).flatMap(day=>{const a=releases.find(a=>a.day===day);return a?[{...a,label:day.slice(8)+'/'+day.slice(5,7)}]:[];});
 return {genres:genrePicks,eras:decades,artist:unique(artist).slice(0,4),streak,months:(personal.months||[]).filter(m=>m.count).flatMap(m=>{const a=releases.find(a=>Number(a.day.slice(5,7))===m.month);return a?[{...a,label:String(m.month),count:m.count}]:[];}),moods:Object.fromEntries([...new Set(releases.map(a=>a.feeling).filter(Boolean))].map(mood=>[mood,unique(releases.filter(a=>a.feeling===mood)).slice(0,5)])),albums:unique(releases.filter(a=>(personal.topAlbums||[]).some(b=>b.id===a.id))).slice(0,6)};
}

export function annualMomentArtwork(personal,moment){
 if(Array.isArray(moment?.artwork))return moment.artwork;
 const key={identity:'genres',genres:'genres',eras:'eras',artist:'artist',streak:'streak',months:'months',releases:'albums',summary:'albums'}[moment?.id];
 return personal?.visuals?.[key]||[];
}
