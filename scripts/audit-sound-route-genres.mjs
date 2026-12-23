// Read-only: includes already-classified releases. Never requests a Spotify token.
import 'dotenv/config';
import {config} from 'dotenv';
import {createClient} from '@supabase/supabase-js';
import fs from 'node:fs/promises';
import {genreAuditBaseline,genreAuditSummary,evaluateGenreEvidence} from '../src/utils/genreAudit.mjs';
import {collectGenreEvidence,createGenreSourceReader} from '../src/services/genreAuditSources.mjs';
config({path:'.env.local',quiet:true});
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.REACT_APP_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||process.env.REACT_APP_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const albums=[];
for(let from=0;;from+=400){const result=await db.from('albums').select('id,album_name,artist_name,genres,mbid,release_type').order('id').range(from,from+399);if(result.error)throw new Error('No se pudo leer el catálogo público.');albums.push(...result.data);if(result.data.length<400)break;}
const rows=albums.map(album=>({...genreAuditBaseline(album),title:album.album_name,artist:album.artist_name,hasMusicBrainzId:Boolean(album.mbid)}));
const report={createdAt:new Date().toISOString(),readOnly:true,scope:'Every stored release, including populated classifications',summary:genreAuditSummary(rows),rows};
await fs.mkdir('outputs/v12130',{recursive:true});await fs.writeFile('outputs/v12130/genre-baseline.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report.summary));
const verify=Math.min(30,Math.max(0,Number(process.argv.find(arg=>arg.startsWith('--verify='))?.split('=')[1])||0));
if(verify){
 const stores=new Map();
 const local={from(table){if(!stores.has(table))stores.set(table,new Map());const rows=stores.get(table);return {select(){return this;},eq(key,value){this.key=value;return this;},async maybeSingle(){return {data:rows.get(this.key)||null};},async upsert(row){rows.set(row.key||row.provider,row);return {};}};}};
 const read=createGenreSourceReader({db:local,budgetMs:600000}),samples=[];
 for(const album of albums.filter(a=>a.mbid).slice(0,verify)){
  try{samples.push({...evaluateGenreEvidence(album,await collectGenreEvidence(album,read)),title:album.album_name,artist:album.artist_name});}
  catch{samples.push({...genreAuditBaseline(album),title:album.album_name,artist:album.artist_name,status:'source-unavailable'});}
  console.log(`Fuentes contrastadas: ${samples.length}/${verify}`);
 }
 await fs.writeFile('outputs/v12130/genre-source-sample.json',JSON.stringify({readOnly:true,summary:genreAuditSummary(samples),samples},null,2));
 console.log(JSON.stringify(genreAuditSummary(samples)));
}
