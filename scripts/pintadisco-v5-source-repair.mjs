import {readFile} from 'node:fs/promises';
import {createClient} from '@supabase/supabase-js';
import {drawingArtwork} from '../src/utils/coverDrawingSources.mjs';

const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,
  {auth:{persistSession:false,autoRefreshToken:false}});
const bucket=db.storage.from('pintadisco-guides');
const covers=[
  ['31917fd4-67bc-4442-b1f0-38a90b29a64f','weezer-coloring-book.webp','https://cdn.shopify.com/s/files/1/0272/7605/0568/files/1_ColoringBookBoxSet-uncolored.png?v=1770688002'],
  ['da386c27-a52a-496a-9975-c14e1e45fc20','wanda-sykes-legacy.webp','https://occ-0-7557-114.1.nflxso.net/dnm/api/v6/6AYY37jfdO6hpXcMjf9Yu5cnmO0/AAAABX3wCcc5H5BcHfFWqiou6xJbSSz1o7hoFX_1rya3EnCeWox__LPkqdz2xuGDBfCjOn4s9VGvU1qBz8x1MAZB42_MBQBbG4eZ9UP0.jpg?r=41f'],
  ['15a93577-a61d-45dd-a146-a1d1a022f2f7','paul-mccartney-the-man-on-the-run.webp','https://m.media-amazon.com/images/I/41fQbkRWh6L._SL500_.jpg'],
];

for(const [id,file,previous] of covers){
  const key=`source-artwork-v5/${file}`;
  const {data:{publicUrl}}=bucket.getPublicUrl(key);
  if(!drawingArtwork(publicUrl))throw Error('La nueva fuente de la portada no es compatible.');
  const {data:album,error:lookup}=await db.from('albums').select('album_name,image_url').eq('id',id).single();
  if(lookup)throw lookup;
  if(album.image_url===publicUrl)continue;
  if(album.image_url!==previous)throw Error(`La portada de ${album.album_name} cambió desde la verificación.`);
  const bytes=await readFile(new URL(`../public/editorial/pintadisco-source-v5/${file}`,import.meta.url));
  const {error:upload}=await bucket.upload(key,bytes,{upsert:true,contentType:'image/webp',cacheControl:'31536000'});
  if(upload)throw upload;
  const preview=await fetch(publicUrl,{method:'HEAD',signal:AbortSignal.timeout(15000)});
  if(!preview.ok||!preview.headers.get('content-type')?.startsWith('image/'))throw Error(`No se pudo verificar ${album.album_name}.`);
  const {data,error}=await db.from('albums').update({image_url:publicUrl}).eq('id',id).eq('image_url',previous).select('id').maybeSingle();
  if(error||!data)throw Error(`No se pudo guardar ${album.album_name}.`);
  console.log(`Portada verificada: ${album.album_name}`);
}
