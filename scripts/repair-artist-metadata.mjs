import {createClient} from '@supabase/supabase-js';
import {writeFile} from 'node:fs/promises';
import {repairOfficialMetadata} from '../src/services/officialArtistCatalog.mjs';
import {classificationVerificationDue} from '../src/utils/releaseClassification.mjs';
const url=process.env.REACT_APP_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
if(!url || !key) throw Error('Falta la configuración privada del mantenimiento');
const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const selected=(process.env.ARTIST_SLUGS || '').split(',').map(value=>value.trim()).filter(Boolean);
const report={checkedAt:new Date().toISOString(),artists:[],repaired:0,unavailable:0,conflicts:0};
let classifications=0;
const classificationLimit=Math.max(1,Math.min(250,Number(process.env.ARTIST_TYPE_REPAIR_LIMIT)||40));
// Snapshot a small queue before updating profiles: changing verification dates
// during offset pagination must not skip artists or starve unvisited records.
const queued=[];
for(let offset=0;;offset+=500){
 const {data,error}=await db.from('artist_discographies').select('slug,type_check:profile->classificationVerification').order('slug').range(offset,offset+499);
 if(error)throw Error('No se pudo leer la cola de comprobación de tipos');
 queued.push(...data.filter(row=>!selected.length||selected.includes(row.slug)));if(data.length<500)break;
}
queued.sort((a,b)=>(Date.parse(a.type_check?.checkedAt)||0)-(Date.parse(b.type_check?.checkedAt)||0)||a.slug.localeCompare(b.slug));
for(let offset=0;offset<queued.length;offset+=50) {
 const slugs=queued.slice(offset,offset+50).map(row=>row.slug);
 const {data,error}=await db.from('artist_discographies').select('slug,profile,providers,updated_at,lease_until').in('slug',slugs);
 if(error) throw Error('No se pudieron leer las discografías guardadas');
 data.sort((a,b)=>slugs.indexOf(a.slug)-slugs.indexOf(b.slug));
 for(const row of data) {
  if(selected.length && !selected.includes(row.slug)) continue;
  const releases=row.profile?.discography || [];
  if(!releases.length || (row.lease_until && Date.parse(row.lease_until)>Date.now())) continue;
  const verifyTypes=classifications<classificationLimit&&classificationVerificationDue(row.profile);
  if(verifyTypes)classifications++;
  const result=await repairOfficialMetadata(row.profile,{verifyTypes});
  const providers={...row.providers};
  if(providers.DEEZER && result.profile.discography.some(release=>release.sources?.some(source=>source.provider==='DEEZER') && (!release.totalTracks || !release.image))) providers.DEEZER={...providers.DEEZER,status:'partial'};
  const changed=JSON.stringify(result.profile.discography)!==JSON.stringify(releases) || JSON.stringify(providers)!==JSON.stringify(row.providers) || JSON.stringify(result.profile.classificationVerification)!==JSON.stringify(row.profile.classificationVerification);
  let saved=false;
  if(changed) {
   result.profile.providers=providers;
   const now=new Date().toISOString();
   const update=await db.from('artist_discographies').update({profile:result.profile,providers,updated_at:now}).eq('slug',row.slug).eq('updated_at',row.updated_at).or(`lease_until.is.null,lease_until.lt.${now}`).select('slug');
   if(update.error) throw Error('No se pudo guardar la reparación');
   saved=!!update.data?.length;if(!saved)report.conflicts++;
  }
  report.repaired+=saved ? result.repaired : 0;report.unavailable+=result.unavailable;
  report.artists.push({slug:row.slug,releases:result.profile.discography.length,repaired:saved?result.repaired:0,unavailable:result.unavailable,saved});
  console.log(`${row.slug}: ${saved?result.repaired:0} metadatos recuperados, ${result.unavailable} no disponibles`);
 }
}
await writeFile('artist-metadata-report.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({repaired:report.repaired,unavailable:report.unavailable,conflicts:report.conflicts}));
