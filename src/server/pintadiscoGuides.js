import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {GUIDE_BUCKET,isPlayableGuideVersion,isPreparedGuideVersion} from '../utils/pintadiscoGuides.mjs';
import {NUMBERED_OPTIONS,PIXEL_OPTIONS} from '../utils/pintadiscoParameters.mjs';

export const GUIDE_PREVIEWS={
  gray:'Blanco y negro',ink:'Máscaras, zonas y tinta',...Object.fromEntries(NUMBERED_OPTIONS.map(option=>[option.id,option.title])),
  ...Object.fromEntries(PIXEL_OPTIONS.map(option=>[option.id,option.title])),
};
const database=()=>process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.REACT_APP_SUPABASE_URL||process.env.SUPABASE_URL;
export const guideDatabase=()=>createClient(database(),process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.REACT_APP_SUPABASE_SERVICE_KEY,
  {auth:{persistSession:false,autoRefreshToken:false}});

export function guideAssets(row,{includeHistory=false}={}){
  if(!row?.asset_prefix||!row.asset_prefix.startsWith(`${row.algorithm}/`))return null;
  if(!isPreparedGuideVersion(row.algorithm)&&!(includeHistory&&['pintadisco-1','pintadisco-2'].includes(row.algorithm)))return null;
  const root=`${database()}/storage/v1/object/public/${GUIDE_BUCKET}/${row.asset_prefix}`;
  const previews=Object.keys(GUIDE_PREVIEWS).filter(key=>!key.startsWith('pixel-')||
    isPlayableGuideVersion(row.algorithm,key)||/^pintadisco-6(?:-r[1-9]\d*)?$/.test(row.algorithm));
  return {manifest:`${root}/manifest.json`,previews:Object.fromEntries(previews.map(key=>[key,`${root}/${key}.webp`]))};
}

export async function preparedGuide(release){
  if(!release)return null;
  const {data,error}=await guideDatabase().from('pintadisco_guides').select('asset_prefix,algorithm')
    .eq('album_id',release.id).eq('artwork_url',release.artworkUrl).maybeSingle();
  if(error)throw error;
  return guideAssets(data);
}

export async function preparedLevels(releases){
  if(!releases.length)return new Map();
  const db=guideDatabase();
  const batches=Array.from({length:Math.ceil(releases.length/100)},(_,i)=>releases.slice(i*100,(i+1)*100));
  const matches=await Promise.all(batches.map(async batch=>{
    const {data,error}=await db.from('pintadisco_guides').select('album_id,artwork_url,level,algorithm')
      .in('album_id',batch.map(release=>release.id));
    if(error)throw error;
    return data;
  }));
  const rowById=new Map(matches.flat().map(row=>[row.album_id,row]));
  return new Map(releases.flatMap(release=>{
    const row=rowById.get(release.id);
    return row?.level&&isPreparedGuideVersion(row.algorithm)&&row.artwork_url===release.artworkUrl?[[release.id,row.level]]:[];
  }));
}
