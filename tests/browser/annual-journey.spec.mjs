import {test,expect} from '@playwright/test';
import {communityAccount} from './community-session.mjs';
import {buildPersonalAnnual,buildClubAnnual} from '../../src/utils/annualRecap.mjs';
import {buildAnnualYearbook} from '../../src/utils/annualYearbook.mjs';
import snapshot from '../../src/server/annual2026Global.json' with {type:'json'};
import fs from 'node:fs/promises';

async function setup(page){
 const {profile,own}=await communityAccount(page,{admin:true});
 const rows=Array.from({length:3},(_,i)=>{const album={...own[0].albums,id:`journey-${i}`,album_name:i===2?'Una historia interminable sobre todas las canciones que todavía nos quedan por descubrir (Edición especial del club)':'Disco del recorrido '+(i+1),artist_name:i===2?'Un artista con un nombre que también merece espacio':'Artista '+(i+1),image_url:['/annual/2026/covers/raye.webp','/annual/2026/covers/phoebe.webp','/annual/2026/covers/underscores.webp'][i],release_type:'ALBUM',release_year:2026,release_date:'2026-05-01',youtube_link:'https://youtu.be/'+ '9'.repeat(11),tracks:[{id:'favorite-song',name:'La favorita '+(i+1),youtube_link:'https://youtu.be/'+String(i+1).repeat(11)}]};return {...own[0],id:'review-'+i,album_id:album.id,albums:album,rating_general:9-i,favorite_track:'favorite-song',track_ratings:{'favorite-song':9},created_at:'2026-08-01T12:00:00Z'};});
 const catalog={albums:rows.map(r=>r.albums),reviews:rows},personal=buildPersonalAnnual(rows,catalog.albums,{now:Date.parse('2026-12-23'),name:profile.name}),yearbook=buildAnnualYearbook(catalog,snapshot,{now:Date.parse('2026-12-23')});
 yearbook.albums=yearbook.albums.map((r,i)=>({...r,video:{url:'https://youtu.be/'+String(i%9+1).repeat(11),title:'Tema del disco '+(i+1),artist:r.artist}}));
 await page.route('**/api/annual/2026/preview',r=>r.fulfill({json:{members:[]}}));
 await page.route('**/api/annual/2026',r=>r.fulfill({json:{viewerId:profile.id,selection:yearbook.clubRanking,yearbook,personal,club:buildClubAnnual(catalog),leaders:[],playlists:[],errors:[]}}));
 await page.goto('/2026');await expect(page.locator('[data-private=true]')).toHaveCount(1);
 return {personal,yearbook};
}
async function jump(page,id){
 await page.getByRole('button',{name:'Abrir capítulos',exact:true}).click();
 await page.locator(`#annual-chapters a[href="#${id}"]`).click();
 await expect.poll(()=>page.locator('#'+id).evaluate(el=>Math.abs(el.getBoundingClientRect().top-document.querySelector('[data-annual-navigation]').getBoundingClientRect().bottom))).toBeLessThan(3);
}
test('public scripts do not contain the private editorial video selection or load a player',async({page})=>{
 const scripts=[];let youtubeRequests=0;
 page.on('response',response=>{if(/\/_next\/static\/.*\.js(?:\?|$)/.test(response.url()))scripts.push(response.text().catch(()=>''));});
 page.on('request',request=>{if(new URL(request.url()).hostname.includes('youtube'))youtubeRequests++;});
 await page.route('**/*',route=>['127.0.0.1','localhost'].includes(new URL(route.request().url()).hostname)?route.continue():route.abort());
 await page.goto('/2026');await page.getByRole('button',{name:'Abrir capítulos',exact:true}).click();
 const code=(await Promise.all(scripts)).join('\n');expect(code.length).toBeGreaterThan(1000);
 expect(code).not.toContain('Zh4t2TaeA38');expect(code).not.toContain('annual2026Videos');expect(youtubeRequests).toBe(0);
});
test('every ranking uses native, unclipped pages at phone, tablet and landscape sizes',async({page},info)=>{
 test.setTimeout(120000);await page.emulateMedia({reducedMotion:'reduce'});await setup(page);await fs.mkdir('outputs/v12121',{recursive:true});
 const sizes=info.project.name==='mobile'?[{width:320,height:568},{width:390,height:844},{width:667,height:375}]:[{width:768,height:1024},{width:1280,height:720}];
 for(const viewport of sizes){await page.setViewportSize(viewport);
  for(const id of ['mi-ranking','seleccion','panorama']){
   await jump(page,id);const stop=page.locator(`#${id} [data-annual-stop]`).nth(1);await stop.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   await expect(stop).toBeInViewport();const geometry=await stop.evaluate(el=>{const rect=el.getBoundingClientRect();return{width:rect.width,scroll:el.scrollWidth,articleOverflow:getComputedStyle(el.querySelector('article')).overflow,images:[...el.querySelectorAll('img')].map(img=>({w:img.getBoundingClientRect().width,h:img.getBoundingClientRect().height})),heading:el.querySelector('h3').getBoundingClientRect().width};});
   expect(geometry.scroll).toBeLessThanOrEqual(geometry.width+2);expect(geometry.articleOverflow).toBe('visible');expect(geometry.heading).toBeGreaterThan(150);expect(geometry.images.some(i=>i.w>=Math.min(viewport.width*.6,220,(viewport.height-180)*.72)&&Math.abs(i.w-i.h)<2),JSON.stringify({id,viewport,geometry})).toBe(true);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const control of await stop.locator('a,button').all()){await control.scrollIntoViewIfNeeded();await expect(control).toBeInViewport();expect(await control.evaluate(el=>el.getBoundingClientRect().bottom<=el.closest('main').getBoundingClientRect().bottom+1)).toBe(true);}
   if(viewport.width===390||viewport.width===1280){await stop.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));await page.screenshot({path:`outputs/v12121/${id}-${viewport.width}.png`,animations:'disabled'});}
  }
 }
});
test('arrows traverse actual ranking pages and chapter links jump directly',async({page})=>{
 await setup(page);await jump(page,'mi-ranking');const forward=page.getByRole('button',{name:'Siguiente pantalla del recorrido',exact:true});
 await forward.click();await expect(page.locator('#mi-ranking-puesto-3')).toBeInViewport();
 await forward.click();await expect(page.locator('#mi-ranking-video-3')).toBeInViewport();
 await forward.click();await expect.poll(()=>page.locator('#mi-ranking-puesto-2').evaluate(el=>Math.abs(el.getBoundingClientRect().top-document.querySelector('[data-annual-navigation]').getBoundingClientRect().bottom))).toBeLessThan(3);
 await page.getByRole('button',{name:'Pantalla anterior del recorrido',exact:true}).click();await expect(page.locator('#mi-ranking-video-3')).toBeInViewport();
 await page.getByRole('button',{name:'Pantalla anterior del recorrido',exact:true}).click();await expect(page.locator('#mi-ranking-puesto-3')).toBeInViewport();
 await jump(page,'panorama');await expect(page.locator('#panorama [data-critical-rank]')).toHaveCount(20);
 await forward.click();await expect(page.locator('#panorama-puesto-1')).toBeInViewport();
 await jump(page,'meses');await expect(page.getByRole('button',{name:'Abrir capítulos',exact:true})).toHaveAttribute('aria-expanded','false');
});
async function mockYouTube(page,{blocked=false,error=false}={}){
 let requests=0;
 await page.route('https://www.youtube.com/iframe_api',route=>{requests++;return route.fulfill({contentType:'text/javascript',body:`
 window.__music=[];window.YT={Player:function(frame,{events}){
  let muted=true,disposed=false;const id=new URL(frame.src).pathname.split('/').pop();
  window.__music.push(['create',id]);
  this.mute=()=>{muted=true;window.__music.push(['mute',id])};
  this.unMute=()=>{muted=false;window.__music.push(['unmute',id])};
  this.isMuted=()=>muted;
  this.playVideo=()=>{window.__music.push(['play',id]);${blocked?"events.onAutoplayBlocked()":"events.onStateChange({data:1,target:this})"}};
  this.pauseVideo=()=>{window.__music.push(['pause',id]);events.onStateChange({data:2,target:this})};
  this.destroy=()=>{disposed=true;window.__music.push(['destroy',id]);frame.remove()};
  setTimeout(()=>{if(!disposed){events.onReady({target:this});${error?"events.onError({data:150,target:this})":""}}},30);
 }};window.onYouTubeIframeAPIReady();`});});
 return ()=>requests;
}
async function videoStop(page){
 await jump(page,'mi-ranking');const forward=page.getByRole('button',{name:'Siguiente pantalla del recorrido',exact:true});
 await forward.click();await forward.click();
 const scene=page.locator('#mi-ranking-video-3');await expect(scene).toBeInViewport();return scene;
}
test('favorite YouTube video is inline, starts muted, stops on chapter change and reuses the SDK',async({page})=>{
 await setup(page);const requests=await mockYouTube(page);expect(requests()).toBe(0);
 const scene=await videoStop(page);await expect(scene.locator('iframe')).toHaveCount(1);
 await expect.poll(()=>page.evaluate(()=>window.__music?.some(([t,id])=>t==='play'&&id==='33333333333'))).toBe(true);
 await expect(scene.getByText('TU CANCIÓN FAVORITA',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>window.__music.some(([t])=>t==='unmute'))).toBe(false);
 const frame=scene.locator('iframe');await expect(frame).toHaveAttribute('src',/^https:\/\/www.youtube-nocookie.com\/embed\/33333333333\?/);
 await expect(frame).toHaveAttribute('referrerpolicy','strict-origin-when-cross-origin');
 await page.getByRole('button',{name:'Activar sonido del vídeo',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.__music.some(([t])=>t==='unmute'))).toBe(true);
 await jump(page,'meses');await expect(page.locator('iframe[src*="youtube-nocookie"]')).toHaveCount(0);
 expect(await page.evaluate(()=>window.__music.at(-1)[0])).toBe('destroy');
 await videoStop(page);await expect(scene.locator('iframe')).toHaveCount(1);expect(requests()).toBe(1);
 expect(await page.locator('iframe[src*="youtube-nocookie"]').count()).toBe(1);
});
test('an unavailable video leaves its YouTube link and next-album navigation usable',async({page})=>{
 await setup(page);await mockYouTube(page,{error:true});const scene=await videoStop(page);
 await expect(scene.getByText('Este vídeo no se puede reproducir aquí.')).toBeVisible();
 await expect(scene.getByRole('link',{name:'Ver en YouTube'})).toHaveAttribute('href','https://www.youtube.com/watch?v=33333333333');
 await scene.getByRole('link',{name:'Seguir el recorrido'}).click();await expect(page.locator('#mi-ranking-puesto-2')).toBeInViewport();await expect(scene.locator('iframe')).toHaveCount(0);
});
test('a blocked SDK or autoplay never blocks the recap and leaves controls outside the player',async({page})=>{
 await setup(page);await page.route('https://www.youtube.com/iframe_api',r=>r.abort());
 const scene=await videoStop(page);await expect(scene.getByText('Este vídeo no se puede reproducir aquí.')).toBeVisible();
 await scene.getByRole('link',{name:'Volver al disco'}).click();await expect(page.locator('#mi-ranking-puesto-3')).toBeInViewport();
 await mockYouTube(page,{blocked:true});await page.locator('#mi-ranking-video-3').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
 await expect(scene.getByRole('button',{name:'Reproducir vídeo',exact:true})).toBeVisible();
 const geometry=await scene.evaluate(el=>{const f=el.querySelector('iframe').getBoundingClientRect(),button=el.querySelector('button').getBoundingClientRect();return {width:f.width,height:f.height,outside:button.top>=f.bottom};});
 expect(geometry.width).toBeGreaterThanOrEqual(200);expect(geometry.height).toBeGreaterThanOrEqual(200);expect(geometry.outside).toBe(true);
});
test('a player that never becomes ready times out without trapping the visitor',async({page})=>{
 await setup(page);await page.clock.install();
 await page.route('https://www.youtube.com/iframe_api',r=>r.fulfill({contentType:'text/javascript',body:"window.YT={Player:function(){this.destroy=()=>{}}};window.onYouTubeIframeAPIReady();"}));
 const scene=await videoStop(page);await expect(scene.locator('iframe')).toHaveCount(1);
 await page.clock.fastForward(21000);await expect(scene.getByText('Este vídeo no se puede reproducir aquí.')).toBeVisible();
 await expect(scene.getByRole('link',{name:'Ver en YouTube'})).toBeVisible();
 await scene.getByRole('link',{name:'Seguir el recorrido'}).click();await expect(page.locator('#mi-ranking-puesto-2')).toBeInViewport();
});
test('video layout keeps readable titles and the full player at small phone and landscape sizes',async({page},info)=>{
 test.setTimeout(120000);await setup(page);await mockYouTube(page);const scene=await videoStop(page);
 for(const viewport of info.project.name==='mobile'?[{width:320,height:568},{width:390,height:844},{width:667,height:375}]:[{width:1280,height:720},{width:768,height:1024}]){
  await page.setViewportSize(viewport);await scene.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
  const screen=scene.locator('[data-video-screen]');await screen.scrollIntoViewIfNeeded();await expect(scene.locator('iframe')).toHaveCount(1);
  const geometry=await scene.evaluate(el=>{const r=el.getBoundingClientRect(),f=el.querySelector('iframe').getBoundingClientRect();return {overflow:el.scrollWidth-r.width,width:f.width,height:f.height,screen:innerWidth};});
  expect(geometry.overflow).toBeLessThanOrEqual(2);expect(geometry.width).toBeGreaterThanOrEqual(200);expect(geometry.height).toBeGreaterThanOrEqual(200);expect(geometry.width).toBeLessThanOrEqual(geometry.screen);
  if(viewport.width===390||viewport.width===1280)await page.screenshot({path:`outputs/v12121/video-${viewport.width}.png`,animations:'disabled'});
 }
});

test('share and administrator dialogs stay above the journey controls',async({page})=>{
 await setup(page);const controls=page.getByRole('navigation',{name:'Avanzar por Musiclub 2026'});
 const notCoveredByNavigation=()=>controls.evaluate(nav=>{const b=nav.getBoundingClientRect();return !document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.closest('nav[aria-label="Avanzar por Musiclub 2026"]');});
 await page.getByRole('button',{name:'Abrir vista de administrador',exact:true}).click();await expect(page.getByRole('dialog',{name:'Controles de vista previa anual'})).toBeVisible();expect(await notCoveredByNavigation()).toBe(true);await page.getByRole('button',{name:'Cerrar vista de administrador',exact:true}).click();
 await jump(page,'mi-ranking');await page.locator('#mi-ranking article').first().getByRole('button',{name:/Compartir el puesto/}).click();await expect(page.getByRole('dialog',{name:'Compartir mi 2026',exact:true})).toBeVisible();expect(await notCoveredByNavigation()).toBe(true);await page.getByRole('button',{name:'Cerrar compartir',exact:true}).click();
});
