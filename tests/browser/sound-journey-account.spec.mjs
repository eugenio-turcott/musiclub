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
async function jump(page,name){await page.getByRole('searchbox',{name:'Saltar a un género'}).fill(name);await page.getByRole('region',{name:'Resultados de salto'}).getByRole('button',{name:`Saltar a ${name}`,exact:true}).click();}
test('account journey survives a second device, offline close and reset while keeping all collected styles',async({page,browser},info)=>{
 const cloud={events:[]};await memberPage(page,cloud);await page.goto('/gashapon');
 const sleeve=page.getByRole('region',{name:'Tu vinilo del recorrido'});
 await expect(sleeve).toContainText('Guardado en tu cuenta');
 await jump(page,'House');await jump(page,'Cumbia');await expect(sleeve.locator('[data-journey-vinyl] circle[pathLength]')).toHaveCount(2);
 await expect(sleeve).toContainText('Guardado en tu cuenta');
 const {viewport,isMobile,hasTouch,deviceScaleFactor,userAgent}=info.project.use;
 const context=await browser.newContext({viewport,isMobile,hasTouch,deviceScaleFactor,userAgent,baseURL:'http://127.0.0.1:3101'});
 try{
  const second=await context.newPage();await memberPage(second,cloud);await second.goto('/gashapon');
  const otherSleeve=second.getByRole('region',{name:'Tu vinilo del recorrido'});
  await expect(otherSleeve.locator('[data-journey-vinyl] circle[pathLength]')).toHaveCount(2);
  await expect(second.getByRole('button',{name:'Ver detalles de Cumbia',exact:true})).toBeVisible();
  cloud.offline=true;await jump(second,'Techno');await expect(otherSleeve).toContainText('falta sincronizar');
  await second.reload();await expect(otherSleeve.locator('[data-journey-vinyl] circle[pathLength]')).toHaveCount(3);
  cloud.offline=false;await otherSleeve.getByRole('button',{name:'Reintentar guardado'}).click();await expect(otherSleeve).toContainText('Guardado en tu cuenta');
  await page.reload();await expect(sleeve.locator('[data-journey-vinyl] circle[pathLength]')).toHaveCount(3);
  await sleeve.getByRole('button',{name:'Nuevo recorrido',exact:true}).click();await expect(sleeve.getByRole('list',{name:'Géneros de tu recorrido'})).toHaveCount(0);
  await expect(sleeve.locator('[data-journey-vinyl] circle[pathLength]')).toHaveCount(3);
  await expect(sleeve.getByRole('button',{name:'Compartir mi vinilo'})).toBeEnabled();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  mkdirSync('outputs/v12160',{recursive:true});await sleeve.screenshot({path:`outputs/v12160/account-vinyl-${info.project.name}.png`});
 }finally{await context.close();}
});

test('the first orbit presents concrete styles with no Pop island and a bridge never invents double genre assignments',async({page})=>{
 await page.route('**/*',route=>['127.0.0.1','localhost'].includes(new URL(route.request().url()).hostname)?route.continue():route.abort());
 await page.goto('/gashapon');const field=page.getByRole('region',{name:'Vinilos conectados'});
 await expect(field.getByRole('button',{name:'Viajar a House',exact:true})).toBeVisible();
 await expect(field.getByRole('button',{name:'Viajar a Pop',exact:true})).toHaveCount(0);
 await expect(page.getByRole('combobox',{name:'Familia de géneros'}).locator('option[value="pop"]')).toHaveCount(0);
 await jump(page,'Pop');await expect(page.getByRole('button',{name:'Ver detalles de Pop',exact:true})).toBeVisible();
 const response=await page.request.get('/api/sound-routes');const {albums}=await response.json();expect(albums.every(row=>(row.genres||[]).length<=1)).toBe(true);
});
