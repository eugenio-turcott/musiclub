import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,relative} from 'node:path';
import sharp from 'sharp';

// This command only prepares a guarded transaction. It never connects to a database.
const [input,output]=process.argv.slice(2);
if(!input||!output)throw Error('Uso: node scripts/prepare-grammy-artwork-corrections.mjs <auditoria.json> <salida.sql>');
const plan=JSON.parse(await fs.readFile(input,'utf8'));
const uuid=value=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value||'');
const http=value=>{try{return new URL(value).protocol==='https:';}catch{return false;}};
if(plan.eventId!=='grammys-2027'||plan.review?.length!==plan.checked||new Set(plan.review.map(n=>n.id)).size!==plan.checked)throw Error('La auditoría debe cubrir cada nominado una sola vez.');
for(const row of plan.review){
 if(!uuid(row.id)||row.visualReview!=='reviewed'||!http(row.image_url)||!http(row.source))throw Error('Falta revisión o procedencia: '+row.title);
 if(row.kind!=='person'&&/\/images\/artist\//.test(row.image_url))throw Error('Un retrato no sustituye la portada: '+row.title);
}
const root=resolve('public');
for(const asset of plan.assets){
 const path=resolve('public',asset.path.replace(/^\//,''));
 if(relative(root,path).startsWith('..')||!asset.path.startsWith('/grammys/2027/artwork/'))throw Error('Ruta de imagen no válida.');
 const bytes=await fs.readFile(path),meta=await sharp(bytes).metadata();
 if(createHash('sha256').update(bytes).digest('hex')!==asset.sha256||meta.width!==asset.width||meta.height!==asset.height||Math.min(meta.width,meta.height)<450)throw Error('La imagen no coincide con la revisión: '+asset.path);
 if(!http(asset.sourceImage)||!http(asset.sourcePage))throw Error('Falta la fuente de la imagen.');
}
const rows=plan.nominees.map(n=>{
 if(!uuid(n.id)||!n.title||!n.artist||!http(n.before_image_url)||!http(n.image_url)||!http(n.youtube_url))throw Error('Corrección no válida: '+n.title);
 const reviewed=plan.review.find(r=>r.id===n.id);if(reviewed?.image_url!==n.image_url||reviewed?.before_image_url!==n.before_image_url)throw Error('La corrección no coincide con la revisión.');
 return {id:n.id,title:n.title,artist:n.artist,before_image_url:n.before_image_url,image_url:n.image_url,before_youtube_url:n.before_youtube_url,youtube_url:n.youtube_url};
});
if(new Set(rows.map(n=>n.id)).size!==rows.length)throw Error('Correcciones duplicadas.');
for(const row of plan.artworks)if(!uuid(row.id)||!http(row.image_url)||!row.dominant_colors?.length||row.dominant_colors.length>5||row.dominant_colors.some(c=>!/^#[a-f0-9]{6}$/i.test(c)))throw Error('Portada o paleta no válida.');
const literal=value=>"'"+JSON.stringify(value).replaceAll("'","''")+"'::jsonb";
const nominees=literal(rows),albums=literal(plan.artworks);
const sql=`begin;
set local lock_timeout='5s';
-- Only artwork and the three corrected Berghain video links change.
-- Nominee/release identities, predictions, results, tracks and reviews are untouched.
do $artwork_guard$ begin
 if exists(select 1 from jsonb_to_recordset(${nominees}) r(id uuid,title text,artist text,before_image_url text,before_youtube_url text)
 left join public.grammy_nominees n on n.id=r.id and n.event_id='grammys-2027'
 where n.id is null or n.title is distinct from r.title or n.artist is distinct from r.artist
 or n.image_url is distinct from r.before_image_url or n.youtube_url is distinct from r.before_youtube_url)
 then raise exception 'Un nominado cambió desde la revisión de imágenes.';end if;
 if exists(select 1 from jsonb_to_recordset(${albums}) r(id uuid,before_image_url text)
 left join public.albums a on a.id=r.id where a.id is null or a.image_url is distinct from r.before_image_url)
 then raise exception 'Una portada cambió desde la revisión de imágenes.';end if;
end $artwork_guard$;
update public.grammy_nominees n set image_url=r.image_url,youtube_url=r.youtube_url
from jsonb_to_recordset(${nominees}) r(id uuid,image_url text,youtube_url text)
where n.id=r.id and n.event_id='grammys-2027';
update public.albums a set image_url=r.image_url,dominant_colors=r.dominant_colors,palette_image_url=r.image_url
from jsonb_to_recordset(${albums}) r(id uuid,image_url text,dominant_colors text[])
where a.id=r.id;
commit;
`;
await fs.writeFile(output,sql);
console.log(JSON.stringify({reviewed:plan.checked,images:plan.summary.imagesCorrected,nominees:rows.length,releaseArtworks:plan.artworks.length,assets:plan.assets.length,output}));
