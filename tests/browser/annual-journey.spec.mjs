import {test,expect} from '@playwright/test';
import {communityAccount} from './community-session.mjs';
import {buildPersonalAnnual,buildClubAnnual} from '../../src/utils/annualRecap.mjs';
import {buildAnnualYearbook} from '../../src/utils/annualYearbook.mjs';
import snapshot from '../../src/server/annual2026Global.json' with {type:'json'};
import fs from 'node:fs/promises';
import {ANNUAL_SOUNDTRACK} from '../../src/data/annual2026Soundtrack.mjs';
import {defaultAnnualTracks} from '../../src/utils/annualSoundtrackConfig.mjs';

async function setup(page,{blocked=false,pauseEdition=null,configure=null}={}){
 await mockAudio(page,{blocked});
 const {profile,own}=await communityAccount(page,{admin:true});
 const rows=Array.from({length:3},(_,i)=>{const album={...own[0].albums,id:`journey-${i}`,album_name:i===2?'Una historia interminable sobre todas las canciones que todavía nos quedan por descubrir (Edición especial del club)':'Disco del recorrido '+(i+1),artist_name:i===2?'Un artista con un nombre que también merece espacio':'Artista '+(i+1),image_url:['/annual/2026/covers/raye.webp','/annual/2026/covers/phoebe.webp','/annual/2026/covers/underscores.webp'][i],release_type:'ALBUM',release_year:2026,release_date:'2026-05-01',tracks:[{id:'favorite-song',name:'La favorita '+(i+1)}]};return {...own[0],id:'review-'+i,album_id:album.id,albums:album,rating_general:9-i,favorite_track:'favorite-song',track_ratings:{'favorite-song':9},created_at:'2026-08-01T12:00:00Z'};});
 const catalog={albums:rows.map(r=>r.albums),reviews:rows},personal=buildPersonalAnnual(rows,catalog.albums,{now:Date.parse('2026-12-23'),name:profile.name}),yearbook=buildAnnualYearbook(catalog,snapshot,{now:Date.parse('2026-12-23')});
 await page.route('**/api/annual/2026/preview',r=>r.fulfill({json:{members:[]}}));
 const leaders=Array.from({length:5},(_,i)=>({id:'leader-'+i,rank:i+1,name:['Abel','Eugenio','El vertedero de Santi','Jean','Otra integrante'][i],xp:283496-i*40000,reviews:407-i*60,tracks:4924-i*800}));
 await page.route('**/api/annual/2026',async r=>{if(pauseEdition)await pauseEdition;await r.fulfill({json:{viewerId:profile.id,selection:yearbook.clubRanking,yearbook,personal,club:buildClubAnnual(catalog),leaders,playlists:[],errors:[]}});});
 await configure?.(page);
 await page.goto('/2026');await expect(page.locator('[data-private=true]')).toHaveCount(1);
 return {personal,yearbook};
}
async function jump(page,id){
 await page.getByRole('button',{name:'Abrir capítulos',exact:true}).click();
 await page.locator(`#annual-chapters a[href="#${id}"]`).click();
 await expect.poll(()=>page.locator('#'+id).evaluate(el=>Math.abs(el.getBoundingClientRect().top-document.querySelector('[data-annual-navigation]').getBoundingClientRect().bottom))).toBeLessThan(3);
}
test('every ranking uses native, unclipped pages at phone, tablet and landscape sizes',async({page},info)=>{
 test.setTimeout(120000);await page.emulateMedia({reducedMotion:'reduce'});await setup(page);await fs.mkdir('outputs/v12122',{recursive:true});
 const sizes=info.project.name==='mobile'?[{width:320,height:568},{width:390,height:844},{width:667,height:375}]:[{width:768,height:1024},{width:1280,height:720}];
 for(const viewport of sizes){await page.setViewportSize(viewport);
  for(const id of ['mi-ranking','seleccion','panorama']){
   await jump(page,id);const stop=page.locator(`#${id} [data-annual-stop]`).nth(1);await stop.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   await expect(stop).toBeInViewport();const geometry=await stop.evaluate((el,isPhone)=>{const rect=el.getBoundingClientRect();return{width:rect.width,scroll:el.scrollWidth,articleOverflow:getComputedStyle(el.querySelector('article')).overflow,images:[...el.querySelectorAll('img')].map(img=>({w:img.getBoundingClientRect().width,h:img.getBoundingClientRect().height})),heading:el.querySelector(isPhone&&el.querySelector('[data-mobile-sleeve]')?'summary strong':'h3').getBoundingClientRect().width};},viewport.width<=760);
   expect(geometry.scroll).toBeLessThanOrEqual(geometry.width+2);expect(geometry.articleOverflow).toBe(id==='panorama'?'hidden':'visible');expect(geometry.heading).toBeGreaterThan(viewport.width<=760?75:150);expect(geometry.images.some(i=>i.w>=Math.min(65,viewport.width*.2)&&Math.abs(i.w-i.h)<2),JSON.stringify({id,viewport,geometry})).toBe(true);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const control of await stop.locator('a:visible,button:visible').all()){await control.scrollIntoViewIfNeeded();await expect(control).toBeInViewport();expect(await control.evaluate(el=>el.getBoundingClientRect().bottom<=el.closest('main').getBoundingClientRect().bottom+1)).toBe(true);}
   if(viewport.width===390||viewport.width===1280){await stop.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));await page.screenshot({path:`outputs/v12122/${id}-${viewport.width}.png`,animations:'disabled'});}
  }
 }
});
test('phone chapters keep identity visible, stats in one row, podium ordered and release rails readable',async({page},info)=>{
 test.setTimeout(120000);await page.emulateMedia({reducedMotion:'reduce'});await setup(page);await page.getByRole('button',{name:'Mostrar barra del recorrido'}).click();await fs.mkdir('outputs/v12161',{recursive:true});
 const sizes=info.project.name==='mobile'?[{width:320,height:568},{width:390,height:740},{width:430,height:932}]:[{width:768,height:1024},{width:1280,height:720}];
 for(const viewport of sizes){await page.setViewportSize(viewport);
  for(const id of ['mi-ranking','seleccion','panorama']){
   await jump(page,id);const stop=page.locator(`#${id} [data-annual-stop]`).nth(1);await stop.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   const bounds=await stop.evaluate((el,isPhone)=>{const rect=e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width};};const sleeve=isPhone&&el.querySelector('[data-mobile-sleeve]');const image=[...el.querySelectorAll('article img')].find(img=>img.getBoundingClientRect().width>0);return {heading:rect(el.querySelector(sleeve?'summary strong':'h3')),artist:rect(el.querySelector(sleeve?'summary strong + span':'h3+p')),image:rect(image),header:rect(document.querySelector('[data-annual-navigation]')),main:rect(el.closest('main')),dock:rect(document.querySelector('nav[aria-label="Avanzar por Musiclub 2026"]'))};},viewport.width<=760);
   expect(bounds.heading.top,JSON.stringify({id,viewport,bounds})).toBeGreaterThanOrEqual(bounds.header.bottom-1);
   expect(bounds.artist.bottom,JSON.stringify({id,viewport,bounds})).toBeLessThanOrEqual(Math.min(bounds.main.bottom,bounds.dock.top)+1);
   expect(bounds.image.top).toBeGreaterThanOrEqual(bounds.header.bottom-1);expect(bounds.image.bottom).toBeLessThanOrEqual(bounds.main.bottom+1);
   if(viewport.width===390)await page.screenshot({path:`outputs/v12161/${id}-390.png`,animations:'disabled'});
  }
  await jump(page,'club');const stats=page.locator('#club [class*="clubNumbers"]>div');
  const statBoxes=await stats.evaluateAll(els=>els.map(el=>el.getBoundingClientRect().toJSON()));expect(Math.max(...statBoxes.map(r=>r.top))-Math.min(...statBoxes.map(r=>r.top))).toBeLessThan(2);
  const podium=page.locator('#podio-2026 [data-podium-rank]');await podium.first().scrollIntoViewIfNeeded();
  const places=await podium.evaluateAll(els=>els.slice(0,3).map(el=>({rank:Number(el.dataset.podiumRank),...el.getBoundingClientRect().toJSON()})));
  if(viewport.width<=760){expect(places.map(p=>p.rank)).toEqual([1,2,3]);expect(places[1].top).toBeGreaterThan(places[0].bottom);expect(places[2].top).toBeGreaterThan(places[1].bottom);expect(places.every(p=>p.width>viewport.width*.75)).toBe(true);}
  expect(places[0].height).toBeGreaterThan(places[1].height);
  expect(places[1].height).toBeGreaterThan(places[2].height);
  if(viewport.width>760){expect(places[0].left).toBeLessThan(places[1].left);expect(places[1].left).toBeLessThan(places[2].left);}
  for(const id of ['eps','sencillos','generos','categorias','proximo-2027']){
   await jump(page,id);const cards=page.locator(`#${id} [data-global-release]`);expect(await cards.count()).toBeGreaterThan(0);
   const box=await cards.first().evaluate(el=>{const r=el.getBoundingClientRect(),h=el.querySelector('h3'),hr=h.getBoundingClientRect();return {width:r.width,titleWidth:hr.width,titleHeight:hr.height,font:parseFloat(getComputedStyle(h).fontSize),scroll:el.scrollWidth,client:el.clientWidth,lane:el.parentElement.scrollWidth,visible:el.parentElement.clientWidth};});
   expect(box.width,JSON.stringify({id,viewport,box})).toBeGreaterThanOrEqual(228);expect(box.titleWidth).toBeGreaterThan(viewport.width<=760?95:180);expect(box.font).toBeGreaterThanOrEqual(18);expect(box.scroll).toBeLessThanOrEqual(box.client+1);expect(box.titleHeight/box.font).toBeLessThan(8);
   if(viewport.width===390){expect(box.lane).toBeGreaterThan(box.visible);await page.screenshot({path:`outputs/v12161/${id}-390.png`,animations:'disabled'});}
  }
 }
});
test('arrows traverse actual ranking pages and chapter links jump directly',async({page})=>{
 await setup(page);
 const bar=page.locator('#annual-journey-steps'),root=page.locator('[data-journey-controls]');
 const show=page.getByRole('button',{name:'Mostrar barra del recorrido',exact:true});
 await expect(show).toHaveAttribute('aria-expanded','false');
 await expect(bar).toBeHidden();await expect(root).toHaveCSS('padding-bottom','0px');
 await show.click();await expect(bar).toBeVisible();
 const hide=page.getByRole('button',{name:'Ocultar barra del recorrido',exact:true});
 await expect(hide).toHaveAttribute('aria-expanded','true');
 await hide.click();await expect(bar).toBeHidden();await expect(root).toHaveCSS('padding-bottom','0px');
 await show.click();
 await jump(page,'mi-ranking');const forward=page.getByRole('button',{name:'Siguiente pantalla del recorrido',exact:true});
 await forward.click();await expect(page.locator('#mi-ranking-puesto-3')).toBeInViewport();
 await forward.click();await expect.poll(()=>page.locator('#mi-ranking-puesto-2').evaluate(el=>Math.abs(el.getBoundingClientRect().top-document.querySelector('[data-annual-navigation]').getBoundingClientRect().bottom))).toBeLessThan(3);
 await page.getByRole('button',{name:'Pantalla anterior del recorrido',exact:true}).click();await expect(page.locator('#mi-ranking-puesto-3')).toBeInViewport();
 await jump(page,'panorama');await expect(page.locator('#panorama [data-critical-rank]')).toHaveCount(20);
 await forward.click();await expect(page.locator('#panorama-puesto-20')).toBeInViewport();
 await jump(page,'meses');await expect(page.getByRole('button',{name:'Abrir capítulos',exact:true})).toHaveAttribute('aria-expanded','false');
});
async function mockAudio(page,{blocked=false}={}){
 await page.addInitScript(({blocked})=>{
  const proto=HTMLMediaElement.prototype,states=new WeakMap(),load=proto.load;
  window.__audio=[];let activated=false;
  for(const event of ["pointerdown","touchend","keydown"])document.addEventListener(event,e=>{if(e.isTrusted)activated=true;},{capture:true});
  Object.defineProperty(proto,'paused',{configurable:true,get(){return states.get(this)!=='playing';}});
  proto.play=function(){
   window.__audio.push({type:'play',src:this.src,gesture:activated});
   if(blocked&&!activated)return Promise.reject(new DOMException('Gesture required','NotAllowedError'));
   states.set(this,'playing');this.dispatchEvent(new Event('playing'));return Promise.resolve();
  };
  proto.pause=function(){states.set(this,'paused');window.__audio.push({type:'pause',src:this.src});};
  proto.load=function(){window.__audio.push({type:'load',src:this.getAttribute('src')});return load.call(this);};
 },{blocked});
}
test('three-song soundtrack starts automatically and persists across chapters without videos',async({page})=>{
 await setup(page);const audio=page.locator('[data-annual-audio]');await expect(audio).toHaveAttribute('data-audio-state','playing');
 const source=await audio.getAttribute('src');expect(ANNUAL_SOUNDTRACK.some(t=>source===t.src)).toBe(true);
 const before=await page.evaluate(()=>window.__audio.filter(e=>e.type==='play').length);
 await jump(page,'mi-ranking');await jump(page,'panorama');await jump(page,'meses');
 await expect(audio).toHaveAttribute('src',source);expect(await page.evaluate(()=>window.__audio.filter(e=>e.type==='play').length)).toBe(before);
 await expect(page.locator('iframe,[data-annual-video]')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Pausar música de fondo',exact:true})).toBeVisible();
});
test('blocked autoplay starts with the first page interaction without a consent dialog, and honors pause',async({page})=>{
 await setup(page,{blocked:true});const audio=page.locator('[data-annual-audio]');await expect(audio).toHaveAttribute('data-audio-state','blocked');
 await expect(page.getByRole('dialog')).toHaveCount(0);
 await jump(page,'mi-ranking');await expect(audio).toHaveAttribute('data-audio-state','playing');
 await page.getByRole('button',{name:'Pausar música de fondo',exact:true}).click();await expect(audio).toHaveAttribute('data-audio-state','paused');
 const count=await page.evaluate(()=>window.__audio.filter(e=>e.type==='play').length);
 await jump(page,'panorama');await expect(audio).toHaveAttribute('data-audio-state','paused');expect(await page.evaluate(()=>window.__audio.filter(e=>e.type==='play').length)).toBe(count);
 await page.getByRole('button',{name:'Reproducir música de fondo',exact:true}).click();await expect(audio).toHaveAttribute('data-audio-state','playing');
});
test('complete songs advance only when ended, shuffle in full cycles and do not repeat at the boundary',async({page})=>{
 await setup(page);const audio=page.locator('[data-annual-audio]');await expect(audio).toHaveAttribute('data-audio-state','playing');
 const heard=[];
 for(let i=0;i<7;i++){
  const id=await audio.getAttribute('data-track-id');heard.push(id);await audio.evaluate(el=>el.dispatchEvent(new Event('ended')));
  await expect.poll(()=>audio.getAttribute('data-track-id')).not.toBe(id);
 }
 expect(new Set(heard.slice(0,3)).size).toBe(3);expect(new Set(heard.slice(3,6)).size).toBe(3);expect(heard[2]).not.toBe(heard[3]);expect(heard[5]).not.toBe(heard[6]);
});
test('audio pauses when hidden, resumes when returning, and stops when leaving the annual page',async({page})=>{
 await setup(page);const audio=page.locator('[data-annual-audio]');await expect(audio).toHaveAttribute('data-audio-state','playing');
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
 await expect(audio).toHaveAttribute('data-audio-state','suspended');
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});
 await expect(audio).toHaveAttribute('data-audio-state','playing');
 await page.getByRole('link',{name:'Volver a Musiclub',exact:true}).click();await expect(page.locator('[data-annual-audio]')).toHaveCount(0);
 expect(await page.evaluate(()=>window.__audio.some(e=>e.type==='load'&&e.src===null))).toBe(true);
});
test('an unavailable audio file advances to another song and three failures do not loop forever',async({page})=>{
 await setup(page);const audio=page.locator('[data-annual-audio]');await expect(audio).toHaveAttribute('data-audio-state','playing');
 for(let i=0;i<3;i++)await audio.evaluate(el=>{Object.defineProperty(el,'error',{configurable:true,value:{code:4}});el.dispatchEvent(new Event('error'));});
 await expect(audio).toHaveAttribute('data-audio-state','error');expect(await page.evaluate(()=>window.__audio.filter(e=>e.type==='play').length)).toBeLessThanOrEqual(3);
 await jump(page,'meses');await expect(page.locator('#meses')).toBeInViewport();
});
test('header and welcome art stay still while scrolling in desktop and mobile',async({page})=>{
 await setup(page);await page.getByRole('button',{name:'Mostrar barra del recorrido'}).click();await jump(page,'club');await page.getByRole('button',{name:'Pantalla anterior del recorrido',exact:true}).click();
 await page.locator('#bienvenida').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
 const mark=page.locator('header a[aria-label="Volver a Musiclub"] i>img');await expect(mark).toHaveCount(1);
 const before=await mark.evaluate(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,transform:getComputedStyle(el).transform};});
 await page.getByRole('button',{name:'Siguiente pantalla del recorrido',exact:true}).click();
 const after=await mark.evaluate(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,transform:getComputedStyle(el).transform};});expect(after).toEqual(before);
 expect(await page.locator('[data-welcome-static] svg image').evaluateAll(images=>images.every(i=>getComputedStyle(i).animationName==='none'))).toBe(true);
 await expect(page.locator('[data-brand-merging],[data-brand-fused],[data-welcome-fusion]')).toHaveCount(0);
});
test('the supplied full-length audio files decode as MP3 and support seeking ranges',async({page,request})=>{
 await mockAudio(page);await page.route('**/*',r=>['127.0.0.1','localhost'].includes(new URL(r.request().url()).hostname)?r.continue():r.abort());await page.goto('/2026');
 for(const track of ANNUAL_SOUNDTRACK){
  const range=await request.get(track.src,{headers:{Range:'bytes=0-255'}});expect(range.status()).toBe(206);expect(range.headers()['content-range']).toBe(`bytes 0-255/${track.bytes}`);expect((await range.body()).length).toBe(256);
  const duration=await page.evaluate(src=>new Promise((resolve,reject)=>{const audio=new Audio();const cleanup=()=>{audio.removeAttribute('src');audio.load();};const timeout=setTimeout(()=>{cleanup();reject(Error('Audio metadata timeout'));},15000);audio.onloadedmetadata=()=>{const duration=audio.duration;clearTimeout(timeout);audio.onloadedmetadata=null;cleanup();resolve(duration);};audio.onerror=()=>{clearTimeout(timeout);reject(Error('Invalid audio'));};audio.preload='metadata';audio.src=src;audio.load();}),track.src);
  expect(Number.isFinite(duration)).toBe(true);expect(duration).toBeGreaterThan(30);
 }
});

test('share and administrator dialogs stay above the journey controls',async({page})=>{
 await setup(page);await page.getByRole('button',{name:'Mostrar barra del recorrido'}).click();const controls=page.getByRole('navigation',{name:'Avanzar por Musiclub 2026'});
 const notCoveredByNavigation=()=>controls.evaluate(nav=>{const b=nav.getBoundingClientRect();return !document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.closest('nav[aria-label="Avanzar por Musiclub 2026"]');});
 await page.getByRole('button',{name:'Abrir vista de administrador',exact:true}).click();await expect(page.getByRole('dialog',{name:'Controles de vista previa anual'})).toBeVisible();expect(await notCoveredByNavigation()).toBe(true);await page.getByRole('button',{name:'Cerrar vista de administrador',exact:true}).click();
 await jump(page,'mi-ranking');const card=page.locator('#mi-ranking article').first();
 const cover=card.locator('[data-mobile-sleeve] summary');
 if(await cover.isVisible())await cover.click();
 await card.getByRole('button',{name:/Compartir el puesto/}).click();await expect(page.getByRole('dialog',{name:'Compartir mi 2026',exact:true})).toBeVisible();expect(await notCoveredByNavigation()).toBe(true);await page.getByRole('button',{name:'Cerrar compartir',exact:true}).click();
});

test('opens sleeves on a phone and shows a vinyl over the wall during loading',async({page})=>{
 await page.setViewportSize({width:390,height:740});
 let release;
 const pending=new Promise(resolve=>{release=resolve;});
 // Delay the response in setup without delaying the first SSR frame.
 const setupDone=setup(page,{pauseEdition:pending});
 try{
  await expect(page.getByText('Cargando Musiclub 2026…',{exact:true})).toBeVisible();
  await expect(page.locator('[data-opening-bands]')).toBeVisible();
 }finally{release();}
 await setupDone;
 await expect(page.getByText('Cargando Musiclub 2026…',{exact:true})).toHaveCount(0);
 for(const id of ['mi-ranking','seleccion']){
  await jump(page,id);
  const sleeve=page.locator(`#${id} [data-mobile-sleeve]`).first();
  const cover=sleeve.locator('summary');
  await cover.scrollIntoViewIfNeeded();
  await expect(cover).toBeVisible();
  const {width,height}=await cover.boundingBox();
  expect(width).toBeGreaterThan(280);expect(Math.abs(width-height)).toBeLessThan(1);
  await expect(sleeve.locator('dl')).toBeHidden();
  await cover.click();
  await expect(sleeve.locator('dl')).toBeVisible();
  await expect(sleeve.getByRole('button',{name:/Compartir el puesto/})).toBeVisible();
  await cover.click();
  await expect(sleeve.locator('dl')).toBeHidden();
 }
});

test('administrator saves MP3s with a five-track cap and updates the player after saving',async({page})=>{
 const picked={id:'a2cb00ea-0363-41a0-abc9-918eb5d5eff2',src:'/annual/2026/audio/custom/a2cb00ea-0363-41a0-abc9-918eb5d5eff2.mp3',title:'Pista de prueba',artist:''};
 let uploads=0,draft;
 await setup(page,{configure:()=>page.route('**/api/annual/2026/soundtrack',async route=>{
  const req=route.request();
  if(req.method()==='POST'){
   expect(req.headers()['content-type']).toContain('multipart/form-data');
   const track=uploads++?{...picked,id:'b27300ea-0363-41a0-abc9-918eb5d5eff2',src:picked.src.replace(picked.id,'b27300ea-0363-41a0-abc9-918eb5d5eff2'),title:'Otra pista'}:picked;
   return route.fulfill({json:{track},status:201});
  }
  if(req.method()==='PUT'){
   draft=req.postDataJSON();
   return route.fulfill({json:{version:'aabbccddeeff00112233445566778899',tracks:draft.tracks}});
  }
  return route.fulfill({json:{version:null,tracks:defaultAnnualTracks}});
 })});
 await page.getByRole('button',{name:'Abrir vista de administrador',exact:true}).click();
 const panel=page.getByRole('region',{name:'Música del recorrido'});
 await expect(panel.getByText('3/5',{exact:true})).toBeVisible();
 const picker=panel.locator('input[type=file]');
 const files=Array.from({length:3},(_,index)=>({name:`test-${index}.mp3`,mimeType:'audio/mpeg',buffer:Buffer.from([255,251,144,100])}));
 await picker.setInputFiles(files);
 await expect(panel.getByRole('alert')).toContainText('hasta 2 pistas');
 expect(uploads).toBe(0);
 await picker.setInputFiles(files.slice(0,2));
 await expect(panel.getByText('5/5',{exact:true})).toBeVisible();
 await expect(picker).toBeDisabled();
 await panel.getByRole('textbox',{name:'Artista de la pista'}).first().fill('Artista de prueba');
 await panel.getByRole('button',{name:'Guardar música'}).click();
 await expect(panel.getByRole('status')).toContainText('Música del recorrido actualizada');
 expect(draft.tracks).toHaveLength(5);
 expect(draft.tracks.find(track=>track.id===picked.id).artist).toBe('Artista de prueba');
 const audio=page.locator('[data-annual-audio]'),played=[];
 for(let i=0;i<5;i++){
  const id=await audio.getAttribute('data-track-id');
  played.push(id);
  await audio.evaluate(el=>el.dispatchEvent(new Event('ended')));
  await expect.poll(()=>audio.getAttribute('data-track-id')).not.toBe(id);
 }
 expect(played).toContain(picked.id);
});
