import {test,expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {mergeJourneyEvents,projectSoundJourney} from '../../src/utils/soundJourneyState.mjs';
const user={id:'00000000-0000-4000-8000-000000000081',email:'member@example.test',user_metadata:{full_name:'Miembro de Prueba'},app_metadata:{provider:'google'},aud:'authenticated'};
async function memberPage(page,cloud){
 await page.route('**/*',route=>['127.0.0.1','localhost'].includes(new URL(route.request().url()).hostname)?route.continue():route.abort());
 await page.addInitScript(user=>{const exp=Math.floor(Date.now()/1000)+3600,payload=btoa(JSON.stringify({sub:user.id,exp}));localStorage.setItem('sb-127-auth-token',JSON.stringify({access_token:`eyJhbGciOiJIUzI1NiJ9.${payload}.fixture-only`,refresh_token:'fixture-only',expires_at:exp,expires_in:3600,token_type:'bearer',user}));},user);
 await page.route('**/auth/v1/user',route=>route.fulfill({json:user}));
 await page.route('**/rest/v1/profiles*',route=>route.fulfill({json:{...user,name:'Miembro de Prueba',role:'user'}}));
 await page.route('**/rest/v1/user_release_preferences*',route=>route.fulfill({json:[]}));
 await page.route('**/api/sound-routes/me',route=>route.fulfill({json:{viewerId:user.id,reviews:[]}}));
 await page.route('**/rest/v1/rpc/musiclub_sync_sound_journey',route=>{
  if(cloud.offline)return route.fulfill({status:503,json:{message:'offline'}});
  const {p_events}=route.request().postDataJSON();cloud.events=mergeJourneyEvents(cloud.events,p_events);return route.fulfill({json:{...projectSoundJourney({},cloud.events),account:user.id}});
 });
}
async function jump(page,name){await page.getByRole('button',{name:'Abrir géneros',exact:true}).click();await page.getByRole('searchbox',{name:'Buscar entre todos los géneros'}).fill(name);await page.getByRole('button',{name:'Explorar '+name,exact:true}).click();}
const openVinyl=page=>page.getByRole('button',{name:'Abrir mi vinilo',exact:true}).click();
test('account journey survives a second device, offline close and reset while keeping all collected styles',async({page,browser},info)=>{
 const cloud={events:[]};await memberPage(page,cloud);await page.goto('/orbita-sonora/archivo');
 const sleeve=page.getByRole('region',{name:'Tu vinilo del recorrido'});
 await jump(page,'House');await jump(page,'Cumbia');await openVinyl(page);await expect(sleeve).toContainText('2 géneros explorados');
 await expect(sleeve).toContainText('Guardado en tu cuenta');
 const {viewport,isMobile,hasTouch,deviceScaleFactor,userAgent}=info.project.use;
 const context=await browser.newContext({viewport,isMobile,hasTouch,deviceScaleFactor,userAgent,baseURL:'http://127.0.0.1:3101'});
 try{
  const second=await context.newPage();await memberPage(second,cloud);await second.goto('/orbita-sonora/archivo');
  const otherSleeve=second.getByRole('region',{name:'Tu vinilo del recorrido'});
  await expect(second.locator('[data-explored-count]')).toHaveText('2');
  await expect(second.locator('[data-current-genre] h2')).toHaveText('Cumbia');
  cloud.offline=true;await jump(second,'Techno');await openVinyl(second);await expect(otherSleeve).toContainText('Sin conexión');
  await second.reload();await openVinyl(second);await expect(otherSleeve).toContainText('3 géneros explorados');
  cloud.offline=false;await second.getByRole('button',{name:'Reintentar guardado'}).click();await expect(otherSleeve).toContainText('Guardado en tu cuenta');
  await page.reload();await openVinyl(page);await expect(sleeve).toContainText('3 géneros explorados');
  await page.getByRole('button',{name:'Nuevo recorrido',exact:true}).click();await expect(page.getByRole('list',{name:'Géneros de tu recorrido'})).toHaveCount(0);
  await expect(sleeve).toContainText('3 géneros explorados');
  await expect(page.getByRole('button',{name:'Compartir mi vinilo'})).toBeEnabled();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  mkdirSync('outputs/v12160',{recursive:true});await sleeve.screenshot({path:`outputs/v12160/account-vinyl-${info.project.name}.png`});
 }finally{await context.close();}
});

test('a partial pressing resumes on a second signed-in device',async({page,browser},info)=>{
 const cloud={events:[]};await memberPage(page,cloud);await page.goto('/orbita-sonora/archivo');
 await page.getByRole('button',{name:'Explorar surco 1',exact:true}).click();
 const capsule=page.locator('[data-gashapon-dialog]');
 await capsule.getByRole('button',{name:'Abrir mi cápsula',exact:true}).click();
 await capsule.getByRole('button',{name:'Prensar en mi vinilo',exact:true}).click();
 await expect.poll(()=>cloud.events.filter(event=>event.kind==='press').length).toBe(1);
 const {viewport,isMobile,hasTouch,deviceScaleFactor,userAgent}=info.project.use;
 const second=await browser.newContext({viewport,isMobile,hasTouch,deviceScaleFactor,userAgent,baseURL:'http://127.0.0.1:3101'});
 try {
  const restored=await second.newPage();await memberPage(restored,cloud);await restored.goto('/orbita-sonora/archivo');
  await expect(restored.locator('[data-pressed-count]')).toHaveAttribute('data-pressed-count','1');
  await openVinyl(restored);
  await expect(restored.getByRole('region',{name:'Tu edición prensada'}).locator('[data-pressed=true]')).toHaveCount(1);
 } finally {await second.close();}
 const response=await page.request.get('/api/sound-routes');const {albums}=await response.json();expect(albums.every(row=>(row.genres||[]).length<=1)).toBe(true);
});
