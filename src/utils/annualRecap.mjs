import {getWeightedReviewScore,getTrackDisplayName,getReviewFavoriteTrack,splitArtists} from './ratingUtils.js';
import {calculateActivityXP,communityActivityXP} from './activityXP.mjs';
import genreCatalog from './genreCatalog.cjs';
import editions from './releaseEditions.cjs';
import {buildAnnualNarrative} from './annualStories.mjs';
import {buildAnnualStoryVisuals} from './annualStoryVisuals.mjs';

export const ANNUAL_YEAR=2026;
export const isAnnualAlbum=(album,year=ANNUAL_YEAR)=>String(album?.release_type||'').trim().toUpperCase()==='ALBUM'&&Number(album.release_year||String(album.release_date||'').slice(0,4))===year;
const dayFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'});
export const annualDay=value=>{const date=new Date(value);return Number.isFinite(date.getTime())?dayFormat.format(date):null;};
export function reviewsInYear(reviews,year=ANNUAL_YEAR,now=Date.now()){
  return reviews.filter(r=>r&&r.rating_general!=null&&Number.isFinite(Number(r.rating_general))&&Number(r.rating_general)>=1&&Number(r.rating_general)<=10&&!r.is_pending&&!['draft','pending'].includes(r.status)).filter(r=>{const day=annualDay(r.created_at);return day?.startsWith(`${year}-`)&&Date.parse(r.created_at)<=now;});
}
const mean=values=>values.length?Math.round(values.reduce((a,b)=>a+b,0)/values.length*100)/100:null;
function albumFor(review,byId){return byId.get(review.album_id)||review.albums||{};}
function releaseKey(album,id){return album.album_name&&album.artist_name?editions.editionKey(album):String(id);}
function latestPerRelease(reviews,byId){
  const seen=new Set();return [...reviews].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))||String(a.id).localeCompare(String(b.id))).filter(r=>{const key=releaseKey(albumFor(r,byId),r.album_id);if(seen.has(key))return false;seen.add(key);return true;});
}
const validTracks=review=>Object.entries(review.track_ratings||{}).filter(([,v])=>v!==null&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=1&&Number(v)<=10);
const annualScore=r=>getWeightedReviewScore({...r,track_ratings:Object.fromEntries(validTracks(r))});
function streak(days){let best=0,run=0,last=null;for(const day of [...days].sort()){const current=Date.parse(`${day}T00:00:00Z`);run=last!==null&&current-last===86400000?run+1:1;best=Math.max(best,run);last=current;}return best;}

const rankedCounts=map=>[...map].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name));
export function annualActivityStats(rows,albums=[],{xpBreakdown}={}){
  const byId=new Map(albums.flatMap(a=>(a.edition_member_ids||[a.id]).map(id=>[id,a])));
  const scores=rows.map(annualScore).filter(v=>v!==null),trackScores=rows.flatMap(r=>validTracks(r).map(([,v])=>Number(v))),days=new Set(rows.map(r=>annualDay(r.created_at)).filter(Boolean)),artists=new Set(),genres=new Map(),seen=new Set(),favorites=new Map();
  const months=Array.from({length:12},(_,i)=>({month:i+1,count:0}));let commentCount=0,wordCount=0;
  for(const r of rows){
    const day=annualDay(r.created_at);if(day)months[Number(day.slice(5,7))-1].count++;
    if(r.comment?.trim()){commentCount++;wordCount+=r.comment.trim().split(/\s+/u).length;}
    const a=albumFor(r,byId),key=releaseKey(a,r.album_id);
    for(const artist of splitArtists(a.artist_name||''))artists.add(artist.slug);
    if(!seen.has(key)){seen.add(key);for(const genre of genreCatalog.normalizeGenres(a.genres||[]))genres.set(genre,(genres.get(genre)||0)+1);}
    const favorite=(r.favorite_track||r.favoriteTrack)?getReviewFavoriteTrack(r,a.tracks||[]):null,title=favorite&&getTrackDisplayName(favorite,a.tracks||[]);
    if(title&&!/^[A-Za-z0-9]{22}$/.test(title)&&!/^Pista \d+$/.test(title))favorites.set(title,(favorites.get(title)||0)+1);
  }
  const peakMonth=[...months].sort((a,b)=>b.count-a.count||a.month-b.month)[0];
  const ordered=[...scores].sort((a,b)=>a-b),mid=Math.floor(ordered.length/2);
  return {trackCount:trackScores.length,trackMean:mean(trackScores),commentCount,wordCount,artistCount:artists.size,genreCount:genres.size,genres:rankedCounts(genres).slice(0,6),meanScore:mean(scores),medianScore:ordered.length?(ordered.length%2?ordered[mid]:mean([ordered[mid-1],ordered[mid]])):null,perfectCount:scores.filter(v=>v>=9.995).length,activeDays:days.size,longestStreak:streak(days),months,peakMonth:peakMonth?.count?peakMonth:null,firstDay:[...days].sort()[0]||null,lastDay:[...days].sort().at(-1)||null,favoriteTracks:rankedCounts(favorites).slice(0,3),scoreDistribution:[[9,10,'9–10'],[8,9,'8–8.99'],[7,8,'7–7.99'],[5,7,'5–6.99'],[0,5,'0–4.99']].map(([min,max,label],i)=>({label,count:scores.filter(v=>v>=min&&(i===0?v<=max:v<max)).length})),xpBreakdown:xpBreakdown??communityActivityXP(rows,albums)};
}
function releaseAnnualStats(rows,album){
  const scores=rows.map(annualScore).filter(v=>v!==null),trackScores=rows.flatMap(r=>validTracks(r).map(([,v])=>Number(v))),favorites=new Map();
  for(const r of rows){
    const favorite=(r.favorite_track||r.favoriteTrack)?getReviewFavoriteTrack(r,album?.tracks||[]):null,title=favorite&&getTrackDisplayName(favorite,album?.tracks||[]);
    if(title&&!/^[A-Za-z0-9]{22}$/.test(title)&&!/^Pista \d+$/.test(title))favorites.set(title,(favorites.get(title)||0)+1);
  }
  const listedTracks=Array.isArray(album?.tracks)?album.tracks.length:0,declaredTracks=Number(album?.total_tracks);
  const trackCount=Math.max(listedTracks,Number.isInteger(declaredTracks)&&declaredTracks>0?declaredTracks:0)||null;
  return {reviewCount:rows.length,memberCount:new Set(rows.map(r=>r.reviewer_name||r.id)).size,meanScore:mean(scores),trackCount,trackRatingCount:trackScores.length,commentCount:rows.filter(r=>r.comment?.trim()).length,favoriteTrack:rankedCounts(favorites)[0]||null,trackMean:mean(trackScores)};
}
// One date pass and one release index per recap, rather than per displayed card.
// Release cards do not need XP, artist, genre or monthly-history calculations.
export function createAnnualReleaseReader(catalog,{year=ANNUAL_YEAR,now=Date.now()}={}){
  const byAlbum=new Map(),memo=new Map();
  for(const row of reviewsInYear(catalog.reviews||[],year,now)){
    if(!byAlbum.has(row.album_id))byAlbum.set(row.album_id,[]);
    byAlbum.get(row.album_id).push(row);
  }
  return album=>{
    if(!memo.has(album)){
      const ids=new Set(album?.edition_member_ids||[album?.id]);
      memo.set(album,releaseAnnualStats(album?[...ids].flatMap(id=>byAlbum.get(id)||[]):[],album));
    }
    return memo.get(album);
  };
}
export function buildReleaseAnnual(catalog,album,options={}){
  return createAnnualReleaseReader(catalog,options)(album);
}

export function buildPersonalAnnual(reviews,albums=[],{year=ANNUAL_YEAR,now=Date.now(),name='Tu año',avatar=null}={}){
  const byId=new Map(albums.flatMap(a=>(a.edition_member_ids||[a.id]).map(id=>[id,a])));
  const all=reviewsInYear(reviews,year,now),rows=latestPerRelease(all,byId);
  const genres=new Map(),artists=new Map(),artistNames=new Map(),days=new Set(),months=Array.from({length:12},(_,month)=>({month:month+1,count:0}));
  const scores=[],favorites=[];let tracks=0,comments=0;
  for(const r of rows){
    const a=albumFor(r,byId),score=annualScore(r);if(score!==null)scores.push(score);
    const day=annualDay(r.created_at);days.add(day);months[Number(day.slice(5,7))-1].count++;
    if(r.comment?.trim())comments++;
    tracks+=validTracks(r).length;
    for(const artist of splitArtists(a.artist_name||'')){if(!artistNames.has(artist.slug))artistNames.set(artist.slug,artist.name);const name=artistNames.get(artist.slug);artists.set(name,(artists.get(name)||0)+1);}
    for(const genre of genreCatalog.normalizeGenres(a.genres||[]))genres.set(genre,(genres.get(genre)||0)+1);
    const favorite=getReviewFavoriteTrack(r,a.tracks||[]);
    if(favorite){const track=getTrackDisplayName(favorite,a.tracks||[]),knownName=(a.tracks||[]).some(t=>(typeof t==='string'?t:t.name)===favorite);if(track&&(track!==favorite||knownName)&&!/^[A-Za-z0-9]{22}$/.test(track))favorites.push({title:track,release:a.album_name,artist:a.artist_name,image:a.image_url});}
  }
  const top=rows.map(r=>{const a=albumFor(r,byId);return {id:a.id||r.album_id,title:a.album_name||'Release',artist:a.artist_name||'',image:a.image_url||null,score:annualScore(r),genres:a.genres||[],release_type:a.release_type||'ALBUM'};}).filter(r=>r.score!==null).sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title)).slice(0,10);
  const rankedAlbums=rows.filter(r=>isAnnualAlbum(albumFor(r,byId),year)).map(r=>{
    const a=albumFor(r,byId),stats=buildReleaseAnnual({reviews:[r]},a,{year,now});
    return {id:a.id||r.album_id,title:a.album_name,artist:a.artist_name,cover:a.image_url||null,releaseDate:a.release_date||null,year,genre:genreCatalog.normalizeGenres(a.genres||[])[0]||'Música',release_type:a.release_type,stats,catalogId:a.id||r.album_id};
  }).filter(r=>r.stats.meanScore!==null).sort((a,b)=>b.stats.meanScore-a.stats.meanScore||a.title.localeCompare(b.title,'es')||String(a.id).localeCompare(String(b.id)));
  const albumRanking={total:rankedAlbums.length,releases:rankedAlbums.slice(0,20).map((r,i)=>({...r,rank:i+1}))};
  const ranked=map=>[...map].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name));
  const albumRows=rows.filter(r=>String(albumFor(r,byId).release_type||'ALBUM').toUpperCase()==='ALBUM'),topAlbums=albumRows.map(r=>{const a=albumFor(r,byId);return {id:a.id||r.album_id,title:a.album_name,artist:a.artist_name,image:a.image_url,score:annualScore(r),genres:a.genres||[]};}).filter(a=>a.score!==null).sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title,'es')).slice(0,10);
  const activity=calculateActivityXP(rows,albums);
  const personal={...annualActivityStats(rows,albums,{xpBreakdown:activity}),year,name,avatar,asOf:new Date(now).toISOString(),reviewCount:rows.length,artistCount:artists.size,trackCount:tracks,commentCount:comments,meanScore:mean(scores),activeDays:days.size,longestStreak:streak(days),activityXP:activity.total,xpBreakdown:activity,genres:ranked(genres).slice(0,6),artists:ranked(artists).slice(0,5),months,topReleases:top,topAlbums,albumCount:albumRows.length,albumRanking,favorites:favorites.slice(0,5)};
  personal.visuals=buildAnnualStoryVisuals(rows,albums,personal);
  return {...personal,narrative:buildAnnualNarrative(rows,albums,personal,{firstReview:[...all].sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at))||String(a.id).localeCompare(String(b.id)))[0]})};
}
export function buildClubAnnual(catalog,{year=ANNUAL_YEAR,now=Date.now(),minimumReviews=1}={}){
  const rows=reviewsInYear(catalog.reviews||[],year,now),albums=catalog.albums||[],byId=new Map(albums.flatMap(a=>(a.edition_member_ids||[a.id]).map(id=>[id,a]))),groups=new Map(),members=new Set();
  for(const r of rows){const a=albumFor(r,byId),key=releaseKey(a,r.album_id);if(!groups.has(key))groups.set(key,{album:a,reviews:[]});groups.get(key).reviews.push(r);members.add(r.reviewer_name||r.id);}
  const top=[...groups.values()].filter(({album,reviews})=>Number(album.release_year)===year&&reviews.length>=minimumReviews).map(({album,reviews})=>({id:album.id,title:album.album_name,artist:album.artist_name,image:album.image_url,genres:album.genres||[],reviewCount:reviews.length,score:mean(reviews.map(annualScore).filter(v=>v!==null)),release_type:album.release_type||'ALBUM'})).filter(a=>a.score!==null).sort((a,b)=>b.score-a.score||b.reviewCount-a.reviewCount||a.title.localeCompare(b.title));
  return {...annualActivityStats(rows,albums),reviewCount:rows.length,releaseCount:groups.size,memberCount:members.size,minimumReviews,topReleases:top.slice(0,16),topAlbums:top.filter(r=>String(r.release_type).toUpperCase()==='ALBUM').slice(0,16)};
}
