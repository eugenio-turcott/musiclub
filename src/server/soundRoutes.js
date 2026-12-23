import 'server-only';
import {unstable_cache} from 'next/cache';
import {getAnnualCatalog} from './catalog';
import discovery from '../utils/releaseDiscovery.cjs';
import cards from '../utils/catalogCards.cjs';
import {getWeightedReviewScore} from '../utils/ratingUtils';
export const readSoundRouteCollection=unstable_cache(async()=>{
 const data=await getAnnualCatalog(),byAlbum=new Map();
 for(const review of data.reviews){if(!byAlbum.has(review.album_id))byAlbum.set(review.album_id,[]);byAlbum.get(review.album_id).push(review);}
 return discovery.collapseReleaseDiscovery(data.albums,{keepAll:true}).map(album=>{
  const rows=(album.edition_member_ids||[album.id]).flatMap(id=>byAlbum.get(id)||[]),scores=rows.map(getWeightedReviewScore).filter(v=>v!==null);
  return {...cards.catalogCard({...album,review_count:rows.length,final_rating:scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length*100)/100:null}),label:album.label||null,country:album.country||null,edition_member_ids:album.edition_member_ids||[album.id]};
 });
},['sound-route-collection-v12130',process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.REACT_APP_SUPABASE_URL||''],{revalidate:300,tags:['catalog']});
