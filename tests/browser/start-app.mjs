// This harness is used only by CI. It never connects to the Musiclub database.
import http from 'node:http';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { tables } from './fixtures.mjs';

const dbPort=Number(process.env.PLAYWRIGHT_FIXTURE_PORT || 54329);
const appPort=process.env.PLAYWRIGHT_APP_PORT || '3101';
const server=http.createServer(async(request,response)=>{
  if (request.url === '/__fixture/cover-drawing' && ['POST', 'DELETE'].includes(request.method)) {
    const ids = ['00000000-0000-4000-8000-000000000091', '00000000-0000-4000-8000-000000000092',
      '00000000-0000-4000-8000-000000000093'];
    tables.albums.splice(0, tables.albums.length, ...tables.albums.filter(album => !ids.includes(album.id)));
    tables.public_reviews.splice(0,tables.public_reviews.length,...tables.public_reviews.filter(review=>!ids.includes(review.album_id)));
    tables.pintadisco_museum_releases=[];
    tables.pintadisco_museum_drawings=[];
    if (request.method === 'POST') {
      for (const [index, id] of ids.entries()) {
        const cover = ['angine','ariana','don-toliver'][index];
        const image_url = `/annual/2026/covers/${cover}.webp`;
        tables.albums.push({...tables.albums[0], id, album_name: `Pinta: ${cover}`, image_url,
          palette_image_url: image_url, dominant_colors: ['#ce6928']});
        if (index<2) {
          tables.public_reviews.push({...tables.public_reviews[0],id:`pinta-review-${index}`,album_id:id});
          tables.pintadisco_museum_releases.push({album_id:id,paintings:index+1,total_paintings:3,total_releases:2,
            last_painted:`2026-12-30T10:00:0${index}Z`});
          const preview=await fs.readFile('public'+image_url);
          tables.pintadisco_museum_drawings.push({id,album_id:id,title:`Pinta: ${cover}`,artist:'Artista de Prueba',
            member:index?'Abel':'Eugenio',mode:index?'medium':'easy-c',score:index?92:87,ruleset:2,
            preview:`data:image/webp;base64,${preview.toString('base64')}`,published_at:`2026-12-30T10:00:0${index}Z`});
        }
      }
    }
    response.writeHead(204).end();
    return;
  }
  if(request.url==='/__fixture/spotify-long-release'&&['POST','DELETE'].includes(request.method)){
    const id='00000000-0000-4000-8000-000000000060';tables.albums.splice(0,tables.albums.length,...tables.albums.filter(a=>a.id!==id));
    if(request.method==='POST'){
      const tracks=[];for(const [index,count] of [8,14,16,13,8].entries())for(let i=1;i<=count;i++)tracks.push({id:`long-recording-${tracks.length+1}`,name:`Grabación oficial ${tracks.length+1}`,duration_ms:180000,disc_number:index+1,track_number:i});
      tables.albums.push({...tables.albums[0],id,album_name:'Edición de cinco discos',artist_name:'Artista de Prueba',total_tracks:59,tracks});
    }
    response.setHeader('Content-Type','application/json');response.end('{"success":true}');return;
  }
  if(request.url==='/__fixture/discovery-editions'&&['POST','DELETE'].includes(request.method)){
    const ids=['00000000-0000-4000-8000-000000000061','00000000-0000-4000-8000-000000000062','cb28a97e-7c3d-43fc-94d6-b0f0211442b3'];
    tables.albums.splice(0,tables.albums.length,...tables.albums.filter(a=>!ids.includes(a.id)));
    tables.public_reviews.splice(0,tables.public_reviews.length,...tables.public_reviews.filter(r=>!ids.includes(r.album_id)));
    tables.record_club_releases=(tables.record_club_releases||[]).filter(r=>r.id!=='discovery-record-club-nine');
    if(request.method==='POST'){
      const base=tables.albums[0];
      for(const [index,id] of ids.entries()){
        const total=index===2?23:index+1;
        tables.albums.push({...base,id,album_name:index===2?'WOR$T GIRL IN AMERICA / wor$t man in america':'Release compartido',artist_name:index===2?'Slayyyter':'Artista Duplicado',release_type:index===0?'SENCILLO':index===1?'EP':'ALBUM',total_tracks:total,tracks:Array.from({length:total},(_,i)=>({id:`discovery-${index}-${i}`,name:`Grabación ${i+1}`,isrc:`ISRC-${i}`,track_number:i+1})),release_year:2026,release_date:'2026-12-04'});
        tables.public_reviews.push({...tables.public_reviews[0],id:`discovery-review-${index}`,album_id:id,rating_general:index===0?7:9});
      }
      tables.record_club_releases.push({id:'discovery-record-club-nine',album_name:'wor$t man in america',artist_name:'Slayyyter',release_type:'ALBUM',total_tracks:9,trending_rank:3,release_date:'2026-12-04',image_url:'/musiclub_logo.png',slug:'slayyyter-wor-t-man-in-america'});
    }
    response.setHeader('Content-Type','application/json');response.end('{"success":true}');return;
  }
  response.setHeader('Access-Control-Allow-Origin','*');
  if(request.url==='/__fixture/spoken-releases'&&['POST','DELETE'].includes(request.method)) {
    const audit=JSON.parse(await fs.readFile('docs/data/spoken-contents-20261211.json','utf8'));
    const selected=audit.patches.filter(p=>['Dolly Parton','Wanda Sykes'].includes(p.artist_name));
    tables.albums.splice(0,tables.albums.length,...tables.albums.filter(a=>!selected.some(p=>p.id===a.id)));
    if(request.method==='POST')for(const p of selected)tables.albums.push({...tables.albums[0],...p,spotify_link:null,apple_music_link:null,youtube_link:null,other_link:null,release_year:2025,release_date:'2025-11-11',genres:[p.artist_name==='Dolly Parton'?'Spoken Word':'Comedy'],reviews_enabled:true});
    response.end('{"success":true}');return;
  }
  if(request.url==='/__fixture/symbol-title'&&['POST','DELETE'].includes(request.method)) {
    const id='d24cc3df-43a4-495c-855a-a2457626d3bf';
    tables.albums.splice(0,tables.albums.length,...tables.albums.filter(a=>a.id!==id));
    tables.artist_discographies.splice(0,tables.artist_discographies.length,...tables.artist_discographies.filter(a=>a.slug!=='xxxtentacion'));
    if(request.method==='POST') {
      const album={...tables.albums[0],id,album_name:'?',artist_name:'XXXTENTACION',spotify_link:'https://open.spotify.com/album/2Ti79nwTsont5ZHfdxIzAm',release_year:2018,release_date:'2018-03-16',total_tracks:18,tracks:Array.from({length:18},(_,i)=>({id:`symbol-recording-${i}`,name:i?'Recording '+i:'Introduction (instructions)',track_number:i+1,disc_number:1}))};
      tables.albums.push(album);
      tables.artist_discographies.push({slug:'xxxtentacion',name:'XXXTENTACION',refresh_after:'2099-01-01T00:00:00Z',profile:{source:'OFFICIAL',artist:{name:'XXXTENTACION',image:'/musiclub_logo.png',genres:['Hip-Hop']},providers:{SPOTIFY:{status:'ok'}},discography:[{id:'2Ti79nwTsont5ZHfdxIzAm',name:'?',artists:['XXXTENTACION'],release_type:'ALBUM',totalTracks:18,releaseYear:2018,releaseDate:'2018-03-16',image:'/musiclub_logo.png',sources:[{provider:'SPOTIFY',id:'2Ti79nwTsont5ZHfdxIzAm'}]}]}});
    }
    response.end('{"success":true}');return;
  }
  if(request.url==='/__fixture/cover-metadata'&&['POST','DELETE'].includes(request.method)) {
    const id='00000000-0000-4000-8000-000000000071';
    tables.albums.splice(0,tables.albums.length,...tables.albums.filter(a=>a.id!==id));
    tables.public_reviews.splice(0,tables.public_reviews.length,...tables.public_reviews.filter(r=>r.album_id!==id));
    if(request.method==='POST') {
      tables.albums.push({...tables.albums[0],id,album_name:'Portada con muchos géneros',genres:['Pop','Rock','R&B','Hip-Hop','Indie','Electrónica','Jazz','Latino','Metal'],total_tracks:14});
      tables.public_reviews.push(...Array.from({length:7},(_,i)=>({...tables.public_reviews[0],id:`cover-metadata-${i}`,album_id:id})));
    }
    response.end('{"success":true}');return;
  }
  response.setHeader('Access-Control-Allow-Headers','*');
  response.setHeader('Access-Control-Expose-Headers','Content-Range');
  response.setHeader('Content-Type','application/json');
  if(request.method==='POST'&&request.url==='/__fixture/homonymous-single'){
    let body='';for await(const chunk of request)body+=chunk;
    const id='00000000-0000-4000-8000-000000000094';
    tables.albums.splice(0,tables.albums.length,...tables.albums.filter(a=>a.id!==id));
    if(JSON.parse(body).enabled){const source=tables.albums[0];tables.albums.push({...source,id,release_type:'SENCILLO',total_tracks:1,tracks:source.tracks.slice(0,1)});}
    response.end('{"success":true}');return;
  }
  if(request.method==='POST'&&request.url==='/__fixture/reset-imported-releases'){
    tables.albums.splice(0,tables.albums.length,...tables.albums.filter(album=>!['00000000-0000-4000-8000-000000000095','00000000-0000-4000-8000-000000000097','00000000-0000-4000-8000-000000000098','00000000-0000-4000-8000-000000000099'].includes(album.id)));
    response.end('{"success":true}');return;
  }
  // Explicit identities for annual API authorization tests, local harness only.
  if(request.url==='/auth/v1/user' && ['Bearer annual-fixture-member','Bearer annual-fixture-admin'].includes(request.headers.authorization)){
    const admin=request.headers.authorization==='Bearer annual-fixture-admin';
    response.end(JSON.stringify({id:admin?'00000000-0000-4000-8000-000000000081':'00000000-0000-4000-8000-000000000082',email:admin?'eugenioturcott@gmail.com':'member@example.test',aud:'authenticated',user_metadata:{role:'admin'},app_metadata:{provider:'google'}}));return;
  }
  // Local-only import fixtures: let the real SSR route read the imported edition.
  // No browser test ever writes to the production DB.
  if(request.method==='POST' && ['/__fixture/import-classical-release','/__fixture/import-soundtrack-release','/__fixture/import-latin-release'].includes(request.url)) {
    let body='';for await(const chunk of request)body+=chunk;
    const album=JSON.parse(body);
    const classical=request.url==='/__fixture/import-classical-release',latin=request.url==='/__fixture/import-latin-release';
    const pending=latin&&album.album_name==='Lanzamiento sin clasificación (Prueba)';
    if(!pending&&album.album_name!==(classical?'Rachmaninov: Piano Concerto No.2':latin?'MAÑANA SERÁ BONITO (BICHOTA SEASON)':'Grand Theft Auto VI: The Album')) {response.writeHead(400).end('{}');return;}
    const row={...album,id:pending?'00000000-0000-4000-8000-000000000095':classical?'00000000-0000-4000-8000-000000000098':latin?'00000000-0000-4000-8000-000000000097':'00000000-0000-4000-8000-000000000099'};
    const index=tables.albums.findIndex(a=>a.id===row.id);
    if(index>=0)tables.albums[index]=row;else tables.albums.push(row);
    response.end(JSON.stringify(row));return;
  }
  // Explicit, local-only fixture write used to test the stale public collection cache.
  if(request.method==='POST' && request.url==='/__fixture/add-release') {
    if(!tables.albums.some(album=>album.id==='late-fixture')) tables.albums.push({
      ...tables.albums[0],id:'late-fixture',album_name:'Violeta (Deluxe)',genres:['Pop'],
    });
    response.end('{"success":true}'); return;
  }
  if(request.method==='OPTIONS') { response.writeHead(204).end(); return; }
  if(request.method!=='GET'&&request.method!=='HEAD') {
    // Permit read-only RPCs. Other write attempts fail rather than reaching any provider.
    if(request.url==='/rest/v1/rpc/musiclub_review_context') { response.end(JSON.stringify({catalog_allowed:true,allowed:true,requires_confirmation:false,pools:[]})); return; }
    if(request.url==='/rest/v1/rpc/musiclub_can_review_album') { response.end('true'); return; }
    if(request.url.startsWith('/rest/v1/rpc/')) { response.end('[]'); return; }
    response.writeHead(403).end(JSON.stringify({message:'Writes disabled in browser fixtures'})); return;
  }
  const url=new URL(request.url,'http://127.0.0.1');
  const table=url.pathname.split('/').pop();
  let rows=[...(tables[table]||[])];
  for(const [column,filter] of url.searchParams) {
    if(filter.startsWith('eq.')) rows=rows.filter(row=>String(row[column]??(column==='is_historical'?false:undefined))===filter.slice(3));
    if(filter.startsWith('in.(')) { const values=filter.slice(4,-1).split(',').map(value=>value.replace(/^"|"$/g,'')); rows=rows.filter(row=>values.includes(String(row[column]))); }
  }
  response.setHeader('Content-Range',`0-${Math.max(0,rows.length-1)}/${rows.length}`);
  if(request.headers.accept?.includes('vnd.pgrst.object+json')) {
    if(rows.length) response.end(JSON.stringify(rows[0]));
    else response.writeHead(406).end(JSON.stringify({code:'PGRST116',message:'No rows'}));
  } else response.end(JSON.stringify(rows));
});
await new Promise(resolve=>server.listen(dbPort,'127.0.0.1',resolve));
const env={...process.env,
  NEXT_PUBLIC_SUPABASE_URL:`http://127.0.0.1:${dbPort}`,
  REACT_APP_SUPABASE_URL:`http://127.0.0.1:${dbPort}`,
  NEXT_PUBLIC_SUPABASE_ANON_KEY:'sb_publishable_browser_tests_only_not_a_real_credential',
  REACT_APP_SUPABASE_ANON_KEY:'sb_publishable_browser_tests_only_not_a_real_credential',
  SUPABASE_SERVICE_ROLE_KEY:'browser_tests_only_not_a_real_credential',
  REACT_APP_SUPABASE_SERVICE_KEY:'browser_tests_only_not_a_real_credential',
  SPOTIFY_CLIENT_ID:'browser-tests',SPOTIFY_CLIENT_SECRET:'browser-tests',
  REACT_APP_SPOTIFY_CLIENT_ID:'browser-tests',REACT_APP_SPOTIFY_CLIENT_SECRET:'browser-tests',
  SMTP_HOST:'127.0.0.1',SMTP_PORT:'1025',SMTP_USER:'browser-tests',SMTP_PASS:'browser-tests',
  NEXT_TELEMETRY_DISABLED:'1',
};
let child;
function run(args, executable='node_modules/next/dist/bin/next') {
  return new Promise((resolve,reject)=>{
    child=spawn(process.execPath,[executable,...args],{env,stdio:'inherit'});
    child.on('error',reject);
    child.on('exit',code=>code===0?resolve():reject(new Error(`Next exited with ${code}`)));
  });
}
for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>{child?.kill(signal);server.close();process.exit(0);});
try {
  if(process.env.PLAYWRIGHT_CLOUDFLARE==='1') {
    await run([], 'scripts/build-cloudflare.mjs');
    const config=JSON.parse(await fs.readFile('wrangler.jsonc','utf8'));
    config.main=path.resolve(config.main);
    config.assets.directory=path.resolve('.open-next/assets');
    config.vars={CLOUDFLARE_DEPLOYMENT:'1',
      NEXT_PUBLIC_SUPABASE_URL:env.NEXT_PUBLIC_SUPABASE_URL,
      REACT_APP_SUPABASE_URL:env.REACT_APP_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_ANON_KEY:env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      REACT_APP_SUPABASE_ANON_KEY:env.REACT_APP_SUPABASE_ANON_KEY,
      SUPABASE_SERVICE_ROLE_KEY:'browser_tests_only_not_a_real_credential',
      SPOTIFY_CLIENT_ID:'browser-tests',SPOTIFY_CLIENT_SECRET:'browser-tests',
      SMTP_HOST:'127.0.0.1',SMTP_PORT:'1025',SMTP_USER:'browser-tests',SMTP_PASS:'browser-tests',
    };
    await fs.mkdir('outputs',{recursive:true});
    await fs.writeFile('outputs/cloudflare-browser.json',JSON.stringify(config));
    await fs.writeFile('outputs/cloudflare-browser.env','CLOUDFLARE_DEPLOYMENT=1\n');
    await run(['populateCache','local','--config','outputs/cloudflare-browser.json'], 'node_modules/@opennextjs/cloudflare/dist/cli/index.js');
    await run(['dev','--local','--config','outputs/cloudflare-browser.json','--env-file','outputs/cloudflare-browser.env','--ip','127.0.0.1','--port',appPort], 'node_modules/wrangler/bin/wrangler.js');
  } else if(process.env.PLAYWRIGHT_DEV==='1') {
    await run(['dev','--webpack','--hostname','127.0.0.1','--port',appPort]);
  } else {
    await run(['build',...(process.env.PLAYWRIGHT_WEBPACK==='1'?['--webpack']:[])]);
    await run(['start','--hostname','127.0.0.1','--port',appPort]);
  }
}
catch(error) {console.error(error.message);server.close();process.exitCode=1;}
