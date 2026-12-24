import identity from '../utils/musicBrainzIdentity.cjs';
import releaseIdentity from '../utils/releaseIdentity.cjs';
import {zigzagArtistIndex,zigzagArtistDocument,findZigzagRelease} from '../utils/zigzagCatalog.mjs';

const agent='Musiclub/12.13 (https://www.musiclub.org; contact@musiclub.org)';
const escapeQuery=value=>String(value||'').replace(/[+\-!(){}\[\]^"~*?:\\/]/g,'\\$&');
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
// Consumer credentials authenticate the application, not a Discogs user.
// They cannot access private collections, orders or account-only resources.
export function discogsAuthorization(env=process.env){
 const key=env.DISCOGS_CONSUMER_KEY?.trim(),secret=env.DISCOGS_CONSUMER_SECRET?.trim();
 if(key&&secret)return `Discogs key=${key}, secret=${secret}`;
 return env.DISCOGS_TOKEN?.trim()?`Discogs token=${env.DISCOGS_TOKEN.trim()}`:null;
}
export const hasDiscogsCredentials=(env=process.env)=>Boolean(discogsAuthorization(env));
function genreSourceData(provider,data){
 if(!data)return null;
 const fields=provider==='DISCOGS'?['id','title','artists','genres','styles','results']:['id','title','artist-credit','genres','tags','relations','release-group','release-groups'];
 const result=Object.fromEntries(fields.filter(field=>data[field]!==undefined).map(field=>[field,data[field]]));
 if(provider==='DISCOGS'&&result.artists)result.artists=result.artists.map(artist=>({id:artist.id,name:artist.name}));
 if(provider==='DISCOGS'&&result.results)result.results=result.results.map(row=>({id:row.id,type:row.type,title:row.title}));
 return result;
}
export class GenreSourceUnavailable extends Error {
 constructor(provider,until){super(`${provider}: fuente temporalmente no disponible`);this.provider=provider;this.until=until;}
}
// The caller holds a durable database lease: these clocks apply across workers.
export function createGenreSourceReader({db,fetcher=fetch,now=Date.now,sleep=pause,budgetMs=22000}={}){
 const started=now(),clocks=new Map();
 return async(provider,url)=>{
  const key=`${provider}:${url}`;
  const cached=await db.from('musiclub_genre_source_cache').select('data,expires_at').eq('key',key).maybeSingle();
  if(cached.error)throw cached.error;
  if(cached.data&&Date.parse(cached.data.expires_at)>now())return cached.data.data;
  if(!clocks.has(provider)){
   const state=await db.from('musiclub_genre_provider_state').select('next_at').eq('provider',provider).maybeSingle();
   if(state.error)throw state.error;clocks.set(provider,Date.parse(state.data?.next_at)||0);
  }
  const wait=Math.max(0,clocks.get(provider)-now());
  if(wait>5000||now()-started+wait>budgetMs)throw new GenreSourceUnavailable(provider,Math.max(clocks.get(provider),now()+60000));
  if(wait)await sleep(wait);
  const next=now()+(provider==='MUSICBRAINZ'?1250:1500);clocks.set(provider,next);
  const reserved=await db.from('musiclub_genre_provider_state').upsert({provider,next_at:new Date(next).toISOString()});if(reserved.error)throw reserved.error;
  const authorization=provider==='DISCOGS'?discogsAuthorization():null;
  const response=await fetcher(url,{headers:{'User-Agent':agent,Accept:'application/json',...(authorization?{Authorization:authorization}:{})},signal:AbortSignal.timeout(6000)});
  if(response.status===429||response.status===503){
   const header=response.headers.get('retry-after'),seconds=Number(header),date=Date.parse(header);
   const until=now()+Math.min(86400000,Math.max(60000,Number.isFinite(seconds)&&seconds>0?seconds*1000:Number.isFinite(date)?date-now():900000));
   clocks.set(provider,until);await db.from('musiclub_genre_provider_state').upsert({provider,next_at:new Date(until).toISOString()});
   throw new GenreSourceUnavailable(provider,until);
  }
  if(!response.ok&&response.status!==404)throw new GenreSourceUnavailable(provider,now()+900000);
  const data=response.status===404?null:provider==='ZIGZAG'?(url.endsWith('.xml')?zigzagArtistIndex(await response.text()):zigzagArtistDocument(await response.text())):genreSourceData(provider,await response.json());
  const ttl=provider==='DISCOGS'||provider==='ZIGZAG'?6*3600000:(data?30:1)*86400000;
  const saved=await db.from('musiclub_genre_source_cache').upsert({key,data:data??{notFound:true},expires_at:new Date(now()+ttl).toISOString()});if(saved.error)throw saved.error;
  return data??{notFound:true};
 };
}
const source=(provider,scope,url,data,genres,match)=>({provider,scope,url,status:data?.notFound?'not-found':'ok',match:match?'exact':'unconfirmed',genres:match?genres:[],rawGenres:genres,checkedAt:new Date().toISOString()});
const tagNames=data=>[...(data?.genres||[]),...(data?.tags||[]).filter(tag=>Number(tag.count)>0)].filter(tag=>typeof tag==='string'||(tag.count??1)>0).map(tag=>typeof tag==='string'?tag:tag.name);
function discogsMatches(album,data){
 const artist=(data?.artists||[]).map(a=>String(a.name||'').replace(/ \(\d+\)$/,'')).join(', ');
 return identity.titleKey(album.album_name)===identity.titleKey(data?.title)&&releaseIdentity.artistCreditKey(album.artist_name)===releaseIdentity.artistCreditKey(artist);
}
async function collectMusicBrainzEvidence(album,read){
 const evidence=[];let group=null,links=[];
 const mbBase='https://musicbrainz.org/ws/2/';
 if(/^[a-f0-9-]{36}$/i.test(album.mbid||'')){
  const url=`${mbBase}release/${album.mbid}?inc=genres+artist-credits+url-rels&fmt=json`,release=await read('MUSICBRAINZ',url);
  if(!release.notFound){const exact=identity.releaseGroupMatches(album.artist_name,album.album_name,release);evidence.push(source('MUSICBRAINZ','release',url,release,tagNames(release),exact));if(exact){group=release['release-group'];links=release.relations||[];}}
  else group={id:album.mbid};
 }
 if(!group){
  const query=`releasegroup:"${escapeQuery(album.album_name)}" AND artist:"${escapeQuery(album.artist_name)}"`;
  const search=await read('MUSICBRAINZ',`${mbBase}release-group?query=${encodeURIComponent(query)}&limit=5&fmt=json`);
  const matches=(search['release-groups']||[]).filter(row=>identity.releaseGroupMatches(album.artist_name,album.album_name,row));
  if(matches.length===1)group=matches[0];
  else evidence.push({provider:'MUSICBRAINZ',status:matches.length?'ambiguous':'not-found',scope:'release-group',genres:[]});
 }
 if(group?.id){
  const url=`${mbBase}release-group/${group.id}?inc=genres+artist-credits+url-rels&fmt=json`,data=await read('MUSICBRAINZ',url);
  const exact=identity.releaseGroupMatches(album.artist_name,album.album_name,data);
  evidence.push(source('MUSICBRAINZ','release-group',url,data,tagNames(data),exact));
  if(exact)links.push(...(data.relations||[]));
 }
 return {evidence,links};
}
export async function collectGenreEvidence(album,read){
 let evidence=[],links=[];
 try{({evidence,links}=await collectMusicBrainzEvidence(album,read));}
 catch(error){evidence.push({provider:'MUSICBRAINZ',status:'unavailable',scope:'release',genres:[],retryAt:error.until});}
 const refs=[...new Set(links.map(r=>r.url?.resource).filter(Boolean))];
 const discogs=refs.map(url=>url.match(/^https:\/\/(?:www\.)?discogs\.com\/(release|master)\/(\d+)(?:[-/]|$)/i)).find(Boolean);
 try{
  let reference=discogs?{kind:discogs[1],id:discogs[2]}:null;
  if(!reference){
   const url=new URL('https://api.discogs.com/database/search');url.searchParams.set('type','master');url.searchParams.set('artist',album.artist_name);url.searchParams.set('release_title',album.album_name);url.searchParams.set('per_page','5');
   const found=await read('DISCOGS',url.href);
   const matches=(found.results||[]).filter(row=>{
    const split=row.title.indexOf(' - ');return row.type==='master'&&/^\d+$/.test(String(row.id))&&split>0
     &&releaseIdentity.artistCreditKey(row.title.slice(0,split).replace(/ \(\d+\)$/,''))===releaseIdentity.artistCreditKey(album.artist_name)
     &&releaseIdentity.slugify(row.title.slice(split+3),true)===releaseIdentity.slugify(album.album_name,true);
   });
   if(matches.length===1)reference={kind:'master',id:matches[0].id};
   else evidence.push({provider:'DISCOGS',status:matches.length?'ambiguous':'not-found',scope:'release-group',genres:[]});
  }
  if(reference){
   const url=`https://api.discogs.com/${reference.kind==='master'?'masters':'releases'}/${reference.id}`,data=await read('DISCOGS',url);
   const page=`https://www.discogs.com/${reference.kind}/${reference.id}`;
   evidence.push(source('DISCOGS',reference.kind==='master'?'release-group':'release',page,data,[...(data.styles||[]),...(data.genres||[])],discogsMatches(album,data)));
  }
 }catch(error){evidence.push({provider:'DISCOGS',status:'unavailable',scope:'release',genres:[],retryAt:error.until});}
 try{const linked=await findZigzagRelease(album,read);if(linked)evidence.push(linked);}
 catch{/* A public catalogue link is optional and never blocks independent evidence. */}
 if(evidence.filter(row=>['MUSICBRAINZ','DISCOGS'].includes(row.provider)).every(row=>row.status==='unavailable'))throw new GenreSourceUnavailable('ALL',Date.now()+900000);
 return evidence;
}
