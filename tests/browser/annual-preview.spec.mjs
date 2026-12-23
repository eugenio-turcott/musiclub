import {test,expect} from '@playwright/test';
import {communityAccount} from './community-session.mjs';
import {buildPersonalAnnual} from '../../src/utils/annualRecap.mjs';
const member='00000000-0000-4000-8000-000000000082';
const emptyMember='00000000-0000-4000-8000-000000000083';

test('admin preview API preserves the viewer, limits target reads and rejects non-admin accounts',async({request})=>{
 const headers={Authorization:'Bearer annual-fixture-admin'};
 expect((await request.get('/api/annual/2026/preview')).status()).toBe(401);
 for(const path of ['/api/annual/2026/preview',`/api/annual/2026?member=${member}`]){
  expect((await request.get(path,{headers:{Authorization:'Bearer annual-fixture-member'}})).status()).toBe(403);
 }
 const list=await request.get('/api/annual/2026/preview',{headers});expect(list.status()).toBe(200);
 expect(await list.json()).toEqual({members:[{id:member,name:'Abel'},{id:'00000000-0000-4000-8000-000000000081',name:'Eugenio'}]});
 const result=await request.get(`/api/annual/2026?member=${member}`,{headers});expect(result.status()).toBe(200);
 const data=await result.json();expect(data.viewerId).toBe('00000000-0000-4000-8000-000000000081');expect(data.previewId).toBe(member);expect(data.personal.name).toBe('Abel');expect(data.personal.reviewCount).toBe(1);
 expect(data.leaders.length).toBeLessThanOrEqual(5);for(const leader of data.leaders)expect(Object.keys(leader).sort()).toEqual(['avatar','id','name','rank','reviews','tracks','xp']);
 expect(JSON.stringify(data)).not.toContain('abel-preview@example.test');expect(result.headers()['cache-control']).toBe('private, no-store');
 expect((await request.get('/api/annual/2026?member=invalid',{headers})).status()).toBe(400);
 expect((await request.get('/api/annual/2026?member=00000000-0000-4000-8000-000000000099',{headers})).status()).toBe(404);
 expect((await request.get('/api/annual/2026/participation')).status()).toBe(401);
 const participation=await request.get('/api/annual/2026/participation',{headers:{Authorization:'Bearer annual-fixture-member'}});expect(participation.status()).toBe(200);expect(await participation.json()).toEqual({hasReviews:false});
 expect((await request.get(`/api/annual/2026/participation?member=${member}`,{headers})).status()).toBe(403);
});

async function setup(page){
 const {profile,own}=await communityAccount(page,{admin:true});let fail=false;
 const self=buildPersonalAnnual(own,own.map(r=>r.albums),{name:profile.name});
 const abel=buildPersonalAnnual(own.slice(0,1),own.map(r=>r.albums),{name:'Abel'});
 const empty=buildPersonalAnnual([],[],{name:'Nueva escucha'});
 await page.route('**/api/annual/2026**',async route=>{
  expect(route.request().method()).toBe('GET');const url=new URL(route.request().url());
  if(url.pathname.endsWith('/preview'))return route.fulfill({json:{members:[{id:member,name:'Abel'},{id:emptyMember,name:'Nueva escucha'}]}});
  const target=url.searchParams.get('member');
  return route.fulfill({status:fail&&target?503:200,json:fail&&target?{error:'No pudimos consultar el miembro seleccionado'}:{viewerId:profile.id,previewId:target,personal:target===emptyMember?empty:target?abel:self,selection:[],yearbook:null,playlists:[],club:null,errors:[]}});
 });
 return {profile,fail:()=>{fail=true;}};
}

test('the admin can select Abel, inspect every personal chapter and return to their own edition',async({page},info)=>{
 const {profile}=await setup(page);await page.goto('/2026#mi-2026');await page.getByRole('button',{name:'Abrir vista de administrador',exact:true}).click();
 const picker=page.getByRole('combobox',{name:'Ver Musiclub 2026 como'}),personal=page.locator('#mi-2026');
 await expect(picker).toBeVisible();await picker.selectOption(member);
 await expect(personal.locator('[data-personal-controls] h3')).toHaveText('Abel');await expect(page.locator('#bienvenida')).toContainText('Abel, gracias');
 await expect(page.locator('#mi-ranking')).toHaveCount(0);await expect(page.locator('nav a[href="#mi-ranking"]')).toHaveCount(0);
 await expect(page.getByText('Abel · Sólo lectura',{exact:true})).toBeVisible();
 await expect(page).toHaveURL(new RegExp(`member=${member}#mi-2026`));
 await expect(personal.getByRole('button',{name:'Compartir mi 2026'})).toHaveCount(0);
 for(const name of ['Tus álbumes','Tus géneros','Mes a mes','Tus artistas','Tus reseñas'])await personal.getByRole('button',{name:new RegExp(name)}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:`outputs/annual-admin-abel-${info.project.name}.png`,animations:'disabled'});
 await page.getByRole('button',{name:'Abrir vista de administrador',exact:true}).click();await picker.selectOption('');await expect(personal.locator('[data-personal-controls] h3')).toHaveText(profile.name);
 await expect(page.locator('#mi-ranking')).toHaveCount(1);
 await expect(personal.getByRole('button',{name:'Compartir mi 2026'})).toBeVisible();
});

test('administrators can preview a member without reviews and dismiss their welcome',async({page},info)=>{
 await setup(page);await page.goto('/2026#mi-2026');await page.getByRole('button',{name:'Abrir vista de administrador',exact:true}).click();
 const picker=page.getByRole('combobox',{name:'Ver Musiclub 2026 como'});await expect(picker).toBeVisible();await picker.selectOption(emptyMember);
 const dialog=page.getByRole('dialog',{name:'Tu próxima escucha también cuenta.'});await expect(dialog).toContainText('Nueva escucha, gracias');await expect(dialog).toContainText('Nos vemos en 2027.');
 await expect(dialog.getByRole('link',{name:'Explorar y reseñar'})).toHaveAttribute('href','/catalogo');
 await page.screenshot({path:`outputs/annual-empty-welcome-${info.project.name}.png`,animations:'disabled'});
 const viewport=page.viewportSize();await page.setViewportSize({width:320,height:600});
 expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await dialog.getByRole('button',{name:'Ver la edición del club'}).scrollIntoViewIfNeeded();await expect(dialog.getByRole('button',{name:'Ver la edición del club'})).toBeInViewport();
 await page.screenshot({path:`outputs/annual-empty-welcome-320-${info.project.name}.png`,animations:'disabled'});await page.setViewportSize(viewport);
 await dialog.getByRole('button',{name:'Ver la edición del club'}).click();await expect(dialog).toHaveCount(0);
 await expect(page.locator('#mi-2026')).toContainText('Tu primer disco empieza este resumen.');
});

for(const published of [false,true])test(`members without reviews receive the welcome ${published?'after':'before'} publication`,async({page},info)=>{
 if(published)await page.clock.install({time:new Date('2026-12-28T18:00:00Z')});
 const {profile}=await communityAccount(page,{admin:false});let privateReads=0;
 await page.route('**/api/annual/2026/participation',route=>route.fulfill({json:{hasReviews:false}}));
 await page.route('**/api/annual/2026',route=>{privateReads++;return route.fulfill({json:{viewerId:profile.id,personal:buildPersonalAnnual([],[],{name:profile.name}),selection:[],yearbook:null,club:null,playlists:[]}});});
 await page.goto('/2026');const dialog=page.getByRole('dialog',{name:'Tu próxima escucha también cuenta.'});await expect(dialog).toBeVisible();
 expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await dialog.getByRole('button',{name:'Ver la edición del club'}).scrollIntoViewIfNeeded();await expect(dialog.getByRole('button',{name:'Ver la edición del club'})).toBeInViewport();
 await page.screenshot({path:`outputs/annual-empty-${published?'published':'soon'}-${info.project.name}.png`,animations:'disabled'});
 await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);expect(privateReads).toBe(published?1:0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('a failed member preview never labels the admin’s personal activity as Abel’s',async({page})=>{
 const state=await setup(page);await page.goto('/2026#mi-2026');await page.getByRole('button',{name:'Abrir vista de administrador',exact:true}).click();
 const picker=page.getByRole('combobox',{name:'Ver Musiclub 2026 como'});await expect(picker).toBeVisible();state.fail();await picker.selectOption(member);
 await expect(page.getByRole('alert').filter({hasText:'No pudimos consultar el miembro seleccionado'})).toBeVisible();
 await expect(page.locator('#mi-2026')).toHaveCount(0);await page.getByRole('button',{name:'Abrir vista de administrador',exact:true}).click();await expect(picker).toBeVisible();
 await picker.selectOption('');await expect(page.locator('#mi-2026 [data-personal-controls] h3')).toHaveText(state.profile.name);
});
