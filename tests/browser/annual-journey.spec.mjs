import {test,expect} from '@playwright/test';
import {communityAccount} from './community-session.mjs';
import {buildPersonalAnnual,buildClubAnnual} from '../../src/utils/annualRecap.mjs';
import {buildAnnualYearbook} from '../../src/utils/annualYearbook.mjs';
import snapshot from '../../src/server/annual2026Global.json' with {type:'json'};
import fs from 'node:fs/promises';

async function setup(page){
 const {profile,own}=await communityAccount(page,{admin:true});
 const rows=Array.from({length:3},(_,i)=>{const album={...own[0].albums,id:`journey-${i}`,album_name:i===2?'Una historia interminable sobre todas las canciones que todavía nos quedan por descubrir (Edición especial del club)':'Disco del recorrido '+(i+1),artist_name:i===2?'Un artista con un nombre que también merece espacio':'Artista '+(i+1),image_url:['/annual/2026/covers/raye.webp','/annual/2026/covers/phoebe.webp','/annual/2026/covers/underscores.webp'][i],release_type:'ALBUM',release_year:2026,release_date:'2026-05-01',spotify_link:'https://open.spotify.com/album/'+String(i+1).repeat(22)};return {...own[0],id:'review-'+i,album_id:album.id,albums:album,rating_general:9-i,created_at:'2026-08-01T12:00:00Z'};});
 const catalog={albums:rows.map(r=>r.albums),reviews:rows},personal=buildPersonalAnnual(rows,catalog.albums,{now:Date.parse('2026-12-23'),name:profile.name}),yearbook=buildAnnualYearbook(catalog,snapshot,{now:Date.parse('2026-12-23')});
 yearbook.albums=yearbook.albums.map((r,i)=>({...r,spotifyUrl:'https://open.spotify.com/album/'+String(i%9+1).repeat(22)}));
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
test('every ranking uses native, unclipped pages at phone, tablet and landscape sizes',async({page},info)=>{
 await page.emulateMedia({reducedMotion:'reduce'});await setup(page);await fs.mkdir('outputs/v12120',{recursive:true});
 const sizes=info.project.name==='mobile'?[{width:320,height:568},{width:390,height:844},{width:667,height:375}]:[{width:768,height:1024},{width:1280,height:720}];
 for(const viewport of sizes){await page.setViewportSize(viewport);
  for(const id of ['mi-ranking','seleccion','panorama']){
   await jump(page,id);const stop=page.locator(`#${id} [data-annual-stop]`).nth(1);await stop.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   await expect(stop).toBeInViewport();const geometry=await stop.evaluate(el=>{const rect=el.getBoundingClientRect();return{width:rect.width,scroll:el.scrollWidth,articleOverflow:getComputedStyle(el.querySelector('article')).overflow,images:[...el.querySelectorAll('img')].map(img=>({w:img.getBoundingClientRect().width,h:img.getBoundingClientRect().height})),heading:el.querySelector('h3').getBoundingClientRect().width};});
   expect(geometry.scroll).toBeLessThanOrEqual(geometry.width+2);expect(geometry.articleOverflow).toBe('visible');expect(geometry.heading).toBeGreaterThan(150);expect(geometry.images.some(i=>i.w>=Math.min(viewport.width*.6,220,(viewport.height-180)*.72)&&Math.abs(i.w-i.h)<2),JSON.stringify({id,viewport,geometry})).toBe(true);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const control of await stop.locator('a,button').all()){await control.scrollIntoViewIfNeeded();await expect(control).toBeInViewport();expect(await control.evaluate(el=>el.getBoundingClientRect().bottom<=el.closest('main').getBoundingClientRect().bottom+1)).toBe(true);}
   if(viewport.width===390||viewport.width===1280){await stop.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));await page.screenshot({path:`outputs/v12120/${id}-${viewport.width}.png`,animations:'disabled'});}
  }
 }
});
test('arrows traverse actual ranking pages and chapter links jump directly',async({page})=>{
 await setup(page);await jump(page,'mi-ranking');const forward=page.getByRole('button',{name:'Siguiente pantalla del recorrido',exact:true});
 await forward.click();await expect(page.locator('#mi-ranking-puesto-3')).toBeInViewport();
 await forward.click();await expect.poll(()=>page.locator('#mi-ranking-puesto-2').evaluate(el=>Math.abs(el.getBoundingClientRect().top-document.querySelector('[data-annual-navigation]').getBoundingClientRect().bottom))).toBeLessThan(3);
 await page.getByRole('button',{name:'Pantalla anterior del recorrido',exact:true}).click();await expect(page.locator('#mi-ranking-puesto-3')).toBeInViewport();
 await jump(page,'panorama');await expect(page.locator('#panorama [data-critical-rank]')).toHaveCount(20);
 await forward.click();await expect(page.locator('#panorama-puesto-1')).toBeInViewport();
 await jump(page,'meses');await expect(page.getByRole('button',{name:'Abrir capítulos',exact:true})).toHaveAttribute('aria-expanded','false');
});
test('sound is opt-in, follows the verified album, stops on close and reuses the loader on reopen',async({page})=>{
 let requests=0;
 await setup(page);
 await page.route('https://open.spotify.com/embed/iframe-api/v1',r=>{requests++;return r.fulfill({contentType:'text/javascript',body:`window.__music=[];window.onSpotifyIframeApiReady({createController(el,options,ready){window.__music.push(['create',options.uri]);el.innerHTML='<iframe title="Spotify de prueba" src="about:blank"></iframe>';ready({play(){window.__music.push(['play'])},pause(){window.__music.push(['pause'])},loadEntity(uri){window.__music.push(['load',uri])},destroy(){window.__music.push(['destroy']);el.innerHTML=''}})}});`});});
 expect(requests).toBe(0);await jump(page,'mi-ranking');await page.getByRole('button',{name:'Siguiente pantalla del recorrido',exact:true}).click();
 const play=page.getByRole('button',{name:'Escuchar música del recorrido',exact:true});await expect(play).toBeEnabled();await play.click();
 await expect(page.getByRole('complementary',{name:'Música del recorrido'})).toBeVisible();await expect.poll(()=>requests).toBe(1);
 await expect.poll(()=>page.evaluate(()=>window.__music?.some(([type])=>type==='play'))).toBe(true);
 await page.getByRole('button',{name:'Siguiente pantalla del recorrido',exact:true}).click();await expect.poll(()=>page.evaluate(()=>window.__music.some(([type,uri])=>type==='load'&&uri==='spotify:album:'+ '2'.repeat(22)))).toBe(true);
 await page.getByRole('button',{name:'Apagar música',exact:true}).click();await expect(page.getByRole('complementary',{name:'Música del recorrido'})).toHaveCount(0);expect(await page.evaluate(()=>window.__music.at(-1)[0])).toBe('destroy');
 await play.click();await expect(page.getByRole('complementary',{name:'Música del recorrido'})).toBeVisible();expect(requests).toBe(1);await jump(page,'panorama');
});

test('a blocked music provider leaves an official link and the journey remains usable',async({page})=>{
 await setup(page);await page.route('https://open.spotify.com/embed/iframe-api/v1',route=>route.abort());
 await page.getByRole('button',{name:'Escuchar música del recorrido',exact:true}).click();
 const music=page.getByRole('complementary',{name:'Música del recorrido'});await expect(music.getByRole('link',{name:'Escuchar en Spotify'})).toHaveAttribute('href',/^https:\/\/open\.spotify\.com\/album\/[a-zA-Z0-9]{22}$/);
 await page.getByRole('button',{name:'Apagar música',exact:true}).click();await expect(music).toHaveCount(0);await jump(page,'panorama');
});

test('share and administrator dialogs stay above the journey controls',async({page})=>{
 await setup(page);const controls=page.getByRole('navigation',{name:'Avanzar por Musiclub 2026'});
 const notCoveredByNavigation=()=>controls.evaluate(nav=>{const b=nav.getBoundingClientRect();return !document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.closest('nav[aria-label="Avanzar por Musiclub 2026"]');});
 await page.getByRole('button',{name:'Abrir vista de administrador',exact:true}).click();await expect(page.getByRole('dialog',{name:'Controles de vista previa anual'})).toBeVisible();expect(await notCoveredByNavigation()).toBe(true);await page.getByRole('button',{name:'Cerrar vista de administrador',exact:true}).click();
 await jump(page,'mi-ranking');await page.locator('#mi-ranking article').first().getByRole('button',{name:/Compartir el puesto/}).click();await expect(page.getByRole('dialog',{name:'Compartir mi 2026',exact:true})).toBeVisible();expect(await notCoveredByNavigation()).toBe(true);await page.getByRole('button',{name:'Cerrar compartir',exact:true}).click();
});
