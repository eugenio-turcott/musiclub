import {test,expect} from '@playwright/test';
import {communityAccount} from './community-session.mjs';
import {buildPersonalAnnual,buildClubAnnual} from '../../src/utils/annualRecap.mjs';
import {buildAnnualYearbook} from '../../src/utils/annualYearbook.mjs';
import globalSnapshot from '../../src/server/annual2026Global.json' with {type:'json'};
import fs from 'node:fs/promises';

async function setup(page){
 const {profile,own}=await communityAccount(page,{admin:true});
 const albums=Array.from({length:12},(_,i)=>({...own[0].albums,id:'story-album-'+i,album_name:i===0?'El primer disco de nuestro año':'Una escucha diferente '+i,artist_name:i<3?'Artista de cabecera':'Artista '+i,release_year:[1976,1988,1995,2003,2011,2026][i%6],release_type:'ALBUM',release_date:'2026-03-01',genres:[['Rock','Pop','Jazz','Metal','Indie','Hip-Hop','Electrónica','R&B'][i%8]],image_url:globalSnapshot.releases[i].image}));
 const reviews=albums.map((album,i)=>({...own[0],id:'story-review-'+i,album_id:album.id,albums:album,created_at:`2026-11-${String(i+1).padStart(2,'0')}T12:00:00Z`,feeling:i%2?'relajado':'inspirado'}));
 const personal=buildPersonalAnnual(reviews,albums,{now:Date.parse('2026-12-07T15:00:00Z'),name:profile.name}),catalog={albums,reviews},yearbook=buildAnnualYearbook(catalog,globalSnapshot);
 personal.clubXP={total:26900,activity:19450,badges:6450,records:1000,grammys:0};
 const leaders=Array.from({length:5},(_,i)=>({id:'leader-'+i,name:['Abel','Eugenio','Cait','Ann','Dante'][i],avatar:'/musiclub_logo_3.png',rank:i+1,xp:30000-i*3500,reviews:100-i*10,tracks:1000-i*100}));
 await page.route('**/api/annual/2026/preview',r=>r.fulfill({json:{members:[]}}));
 await page.route('**/api/annual/2026',r=>r.fulfill({json:{viewerId:profile.id,previewId:null,personal,leaders,yearbook,selection:yearbook.clubRanking,club:buildClubAnnual(catalog),playlists:[]}}));
 return {personal,leaders};
}
async function jump(page,id){const link=page.locator(`header nav a[href="#${id}"]`);if(!await link.isVisible())await page.getByRole('button',{name:'Abrir capítulos',exact:true}).click();await link.click();}

test('chapter links align exactly below the admin bar, and a real interlude separates both rankings',async({page},info)=>{
 await setup(page);await page.goto('/2026#club');await expect(page.locator('#club')).toBeVisible();
 await jump(page,'club');await expect.poll(()=>page.locator('#club').evaluate(el=>Math.abs(el.getBoundingClientRect().top-document.querySelector('[aria-label="Controles de vista previa anual"]').getBoundingClientRect().bottom))).toBeLessThan(2);
 await expect(page.locator('#tu-y-el-club')).toContainText('Tu año tiene una voz. El club, muchas.');
 expect(await page.locator('#tu-y-el-club').evaluate(el=>Boolean(document.querySelector('#mi-ranking').compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING)&&Boolean(el.compareDocumentPosition(document.querySelector('#seleccion'))&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
 await page.screenshot({path:`outputs/v1260/chapter-alignment-${info.project.name}.png`,animations:'disabled'});
});

test('the XP podium shows three featured places and two honorary mentions, with a downloadable story',async({page},info)=>{
 await setup(page);await page.goto('/2026#podio-2026');await expect(page.locator('#podio-2026 [data-podium-rank]')).toHaveCount(5);
 await expect.poll(()=>page.locator('#podio-2026').evaluate(el=>Math.abs(el.getBoundingClientRect().top-document.querySelector('[aria-label="Controles de vista previa anual"]').getBoundingClientRect().bottom))).toBeLessThan(2);
 for(let i=1;i<=5;i++)await expect(page.locator(`#podio-2026 [data-podium-rank="${i}"]`)).toContainText(['Abel','Eugenio','Cait','Ann','Dante'][i-1]);
 await expect(page.locator('#podio-2026')).toContainText('clasificación general del club');
 await page.screenshot({path:`outputs/v1260/podium-${info.project.name}.png`,animations:'disabled'});
 await page.getByRole('button',{name:'Compartir el podio'}).click();const dialog=page.getByRole('dialog',{name:'Compartir Musiclub 2026'});await expect(dialog.getByRole('button',{name:'Descargar PNG'})).toBeEnabled();
 const image=dialog.getByRole('img',{name:'Vista previa del podio de Musiclub 2026'});await expect(image).toHaveAttribute('width','1080');await expect(image).toHaveAttribute('height','1920');
 if(info.project.name==='desktop'){const url=await image.getAttribute('src');await fs.writeFile('outputs/v1260/podium-story.png',Buffer.from(url.split(',')[1],'base64'));}
 const download=page.waitForEvent('download');await dialog.getByRole('button',{name:'Descargar PNG'}).click();expect((await download).suggestedFilename()).toBe('musiclub-2026-podio-story.png');
});

test('personal data becomes six interactive stories and each story exports its own composition',async({page},info)=>{
 const {personal}=await setup(page);await page.goto('/2026#mi-2026');const stories=page.getByLabel('Tus historias de Musiclub 2026',{exact:true});
 await expect(stories.locator('[data-personal-story]')).toHaveAttribute('data-personal-story','intro');
 for(const story of personal.narrative){await stories.getByRole('button',{name:story.label,exact:true}).click();await expect(stories.locator('[data-personal-story]')).toHaveAttribute('data-personal-story',story.id);await expect(stories).toContainText(story.title);}
 await stories.getByRole('button',{name:'Tu artista en primera fila',exact:true}).click();
 await page.screenshot({path:`outputs/v1260/personal-artist-${info.project.name}.png`,animations:'disabled'});
 await stories.getByRole('button',{name:'Compartir esta historia'}).click();const dialog=page.getByRole('dialog',{name:'Compartir Musiclub 2026'});await expect(dialog.getByRole('button',{name:'Descargar PNG'})).toBeEnabled();
 if(info.project.name==='desktop'){const url=await dialog.getByRole('img').getAttribute('src');await fs.writeFile('outputs/v1260/artist-story.png',Buffer.from(url.split(',')[1],'base64'));}
 await dialog.getByRole('button',{name:'Cuadrada'}).click();await expect(dialog.getByRole('img')).toHaveAttribute('height','1080');await expect(dialog.getByRole('button',{name:'Descargar PNG'})).toBeEnabled();
 await dialog.getByRole('button',{name:'Cerrar compartir'}).click();
 await page.getByRole('button',{name:'Pausar movimiento',exact:true}).click();await expect(stories.locator('h3').last()).toHaveCSS('opacity','1');
});

test('rankings share the same title size and larger mobile covers, with story sharing on each ranking',async({page},info)=>{
 await setup(page);await page.goto('/2026#mi-ranking');await expect(page.locator('#mi-ranking article')).not.toHaveCount(0);
 const personal=page.locator('#mi-ranking article').first(),club=page.locator('#seleccion article').first(),world=page.locator('#panorama article').first();
 if(info.project.name==='mobile')await page.locator('#seleccion details').first().locator('summary').click();
 const sizes=await Promise.all([personal,club].map(card=>card.locator('h3').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))));expect(sizes.every(n=>n>=24)).toBe(true);await expect(world.locator('h3')).toHaveText('Popstar');
 if(info.project.name==='mobile'){const width=await personal.locator('img').first().evaluate(el=>el.getBoundingClientRect().width);expect(width).toBeGreaterThan(200);}
 const share=personal.getByRole('button',{name:/Compartir el puesto/});await share.scrollIntoViewIfNeeded();await expect(share).toBeInViewport();
 await page.screenshot({path:`outputs/v1260/ranking-${info.project.name}.png`,animations:'disabled'});
 for(const [card,label] of [[personal,'Compartir mi 2026'],[club,'Compartir Musiclub 2026'],[world,'Compartir Musiclub 2026']]){const button=card.getByRole('button',{name:/Compartir el puesto/});await button.scrollIntoViewIfNeeded();await button.click();const dialog=page.getByRole('dialog',{name:label,exact:true});await expect(dialog.getByRole('button',{name:'Descargar PNG'})).toBeEnabled();await dialog.getByRole('button',{name:'Cerrar compartir'}).click();}
});

test('the upper brand fuses and direct menu navigation skips the intermediate chapters',async({page},info)=>{
 await setup(page);await page.goto('/2026#mi-2026');await expect(page.locator('#mi-2026')).toBeVisible();
 await jump(page,'club');await expect.poll(()=>page.locator('#club').evaluate(el=>Math.abs(el.getBoundingClientRect().top-document.querySelector('[aria-label="Controles de vista previa anual"]').getBoundingClientRect().bottom))).toBeLessThan(2);
 await page.locator('#bienvenida').evaluate(el=>{el.scrollIntoView({behavior:'instant',block:'start'});const main=el.closest('main'),logo=el.querySelector('img'),brand=document.querySelector('header a[aria-label="Volver a Musiclub"] i');main.scrollTop+=logo.getBoundingClientRect().top-brand.getBoundingClientRect().top+25;});if(info.project.name==='desktop')await expect(page.locator('[data-brand-fused]')).toHaveAttribute('data-brand-fused','true');
 await expect(page.locator('[data-welcome-fusion]')).toHaveCount(0);await expect(page.locator('header a[aria-label="Volver a Musiclub"] i>img')).toHaveCount(2);
 await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('#bienvenida h2 [data-annual-text]>span').first()).toHaveCSS('animation-name','none');
});

test('personal pages, club list and critical library provide distinct mobile-friendly layouts',async({page},info)=>{
 await setup(page);await page.goto('/2026#mi-ranking');const mobile=info.project.name==='mobile';
 await expect(page.locator('#mi-ranking')).toHaveAttribute('data-ranking-layout',mobile?'mobile-pages':'horizontal');await expect(page.locator('#seleccion')).toHaveAttribute('data-ranking-layout',mobile?'mobile-list':'stack');await expect(page.locator('#panorama')).toHaveAttribute('data-ranking-layout','critical-library');
 if(mobile){const before=await page.locator('#mi-ranking article').getAttribute('data-rank');await page.locator('#mi-ranking').getByRole('button',{name:'Siguiente puesto del ranking',exact:true}).click();await expect(page.locator('#mi-ranking article')).not.toHaveAttribute('data-rank',before);expect(await page.locator('#mi-ranking').evaluate(el=>el.offsetHeight)).toBeLessThan(1800);}
 await jump(page,'panorama');await expect(page.locator('[data-critical-rank]')).toHaveCount(20);await expect(page.locator('[data-critical-rank="1"]')).toContainText('Popstar');await expect(page.locator('#panorama [data-ranking-track]')).toHaveCount(0);
 await page.getByText('Cómo se eligieron estos veinte discos',{exact:true}).click();await expect(page.locator('#panorama')).toContainText('2026-12-11');
 await expect(page.locator('#meses [data-month]')).toHaveCount(12);await expect(page.locator('#meses [data-month="12"]')).toContainText('NITROUS');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await fs.mkdir('outputs/v1290',{recursive:true});await page.screenshot({path:`outputs/v1290/critics-${info.project.name}.png`,animations:'disabled'});
});

test('every personal story has its own composition and uses sleeves that match its subject',async({page},info)=>{
 test.setTimeout(120000);
 const {personal}=await setup(page);await page.goto('/2026#mi-2026');const stories=page.getByLabel('Tus historias de Musiclub 2026',{exact:true});await fs.mkdir('outputs/v1262',{recursive:true});
 for(const story of personal.narrative){
  await stories.getByRole('button',{name:story.label,exact:true}).click();const article=stories.locator('[data-personal-story]');
  await expect(article.locator('[data-story-composition]')).toHaveAttribute('data-story-composition',story.id);
  expect(await article.locator('[data-story-release]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-story-release')))).toEqual(story.artwork.slice(0,6).map(a=>a.id));
  expect(await article.evaluate(el=>el.scrollWidth<=el.clientWidth+1),story.id+' artwork must fit the panel').toBe(true);
  await article.screenshot({path:`outputs/v1262/${story.id}-${info.project.name}.png`,animations:'disabled'});
  await stories.getByRole('button',{name:'Compartir esta historia'}).click();const dialog=page.getByRole('dialog',{name:'Compartir Musiclub 2026',exact:true});await expect(dialog.getByRole('button',{name:'Descargar PNG'})).toBeEnabled();
  const preview=dialog.getByRole('img');await expect(preview).toHaveAttribute('height','1920');expect(await preview.evaluate(el=>Math.abs(el.getBoundingClientRect().width/el.getBoundingClientRect().height-el.naturalWidth/el.naturalHeight))).toBeLessThan(.005);if(info.project.name==='desktop'){const url=await preview.getAttribute('src');await fs.writeFile(`outputs/v1262/share-${story.id}.png`,Buffer.from(url.split(',')[1],'base64'));}
  for(const [label,height] of [['Publicación','1350'],['Cuadrada','1080'],['Horizontal','900'],['Compacta','960']]){await dialog.getByRole('button',{name:label}).click();await expect(preview).toHaveAttribute('height',height);await expect(dialog.getByRole('button',{name:'Descargar PNG'})).toBeEnabled();if(info.project.name==='desktop'){const data=await preview.getAttribute('src');await fs.writeFile(`outputs/v1262/share-${story.id}-${label}.png`,Buffer.from(data.split(',')[1],'base64'));}}
  await dialog.getByRole('button',{name:'Cerrar compartir'}).click();
 }
 await page.emulateMedia({reducedMotion:'reduce'});await expect(stories.locator('[data-story-release]').first()).toHaveCSS('animation-name','none');
});

test('the critical library keeps covers square and captions inside every record sleeve',async({page})=>{
 await setup(page);await page.goto('/2026#panorama');const cards=page.locator('[data-critical-rank]');await expect(cards).toHaveCount(20);
 expect(await cards.evaluateAll(nodes=>nodes.every(el=>el.scrollWidth<=el.clientWidth+1))).toBe(true);
 const cover=await cards.first().locator('img').boundingBox();expect(Math.abs(cover.width-cover.height)).toBeLessThan(1);
});

test('personal XP distinguishes the official club total from annual activity on desktop and mobile',async({page})=>{
 const {personal}=await setup(page);await page.goto('/2026#mi-2026');await expect(page.getByRole('heading',{name:'Tu año, disco por disco.'})).toBeVisible();
 const poster=page.locator('[aria-live="polite"]').filter({has:page.getByText('UN AÑO DE RESEÑAS',{exact:true})});await expect(poster).toContainText('26,900 XP');await expect(poster).toContainText('totales en el club');await expect(poster).toContainText(personal.activityXP.toLocaleString('es-MX')+' XP de actividad en 2026');
 const panel=page.getByRole('region',{name:'Mi XP de actividad',exact:true});await panel.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await expect(panel).toContainText('26,900');await expect(panel).toContainText('6,450 XP');await expect(panel).toContainText('1,000 XP');await expect(panel).toContainText('Grammy');
 await panel.locator('summary').click();await expect(panel).toContainText('Subtotal del año');await expect(panel).toContainText(personal.xpBreakdown.tracks.toLocaleString('es-MX')+' XP');
 const rect=await panel.boundingBox();expect(rect.width).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth));
});
