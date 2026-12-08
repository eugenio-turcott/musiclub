import {test,expect} from '@playwright/test';
import {communityAccount} from './community-session.mjs';
import {albums} from './fixtures.mjs';
import fs from 'node:fs/promises';
for(const single of [false,true])test(`admin RYM preview is read-only for ${single?'one song':'an album'} and closes back to the original card`,async({page},info)=>{
 const {profile,member}=await communityAccount(page,{admin:true});
 const jean={id:member.id,name:'Jean'},sourceId='30000000-0000-4000-8000-000000000073',release=albums[0];
 const writes=[];page.on('request',r=>{if(r.url().includes('/api/imports/rym')&&r.method()!=='GET')writes.push(r.url());});
 await page.route('**/api/imports/rym**',async route=>{
  const request=route.request(),url=new URL(request.url());
  if(url.pathname.endsWith('/admin/members'))return route.fulfill({json:{members:[profile,jean]}});
  if(request.headers()['x-musiclub-rym-target']!==jean.id)return route.fulfill({json:{entries:[],total:0,drafts:[]}});
  if(url.pathname.endsWith('/preview')){
   expect(request.method()).toBe('GET');expect(request.headers()['x-musiclub-account']).toBe(profile.id);expect(url.searchParams.get('reviewId')).toBe(sourceId);
   return route.fulfill({json:{preview:{sourceId,title:'Azul',artist:'Artista de Prueba',image:'/musiclub_logo_3.png',single,general:single?null:8,comment:'Mi recuerdo\nMis palabras',totalTracks:single?1:2,tracks:[{number:1,disc:1,name:'Primera canción',rating:single?8:null},...single?[]:[{number:1,disc:2,name:'Segunda canción',rating:null}]]}}});
  }
  return route.fulfill({json:{entries:[{id:sourceId,source_title:'Azul',source_artist:release.artist_name,source_year:2025,rating:8,album_id:release.id,albums:release,is_completed:false}],total:1,drafts:[]}});
 });
 await page.goto('/profile?tab=imports');await page.getByLabel('Importar historial RYM para',{exact:true}).selectOption({label:'Jean'});
 const open=page.getByRole('button',{name:'Vista previa de Azul para Jean',exact:true});await open.click();
 const dialog=page.getByRole('dialog',{name:'Reseña pendiente de Jean · Sólo lectura',exact:true});
 await expect(dialog.getByRole('heading',{name:'Azul',exact:true})).toBeVisible();
 await expect(dialog.getByText('Mi recuerdo\nMis palabras',{exact:true})).toBeVisible();
 await expect(dialog.locator('input,select,textarea,form,[contenteditable="true"]')).toHaveCount(0);
 await expect(dialog.getByRole('button')).toHaveCount(1);
 if(single){await expect(dialog.getByRole('region',{name:'Canciones de la reseña pendiente'}).getByText('8/10',{exact:true})).toBeVisible();await expect(dialog.getByRole('region',{name:'Criterios sin completar'})).toHaveCount(0);}
 else{const criteria=dialog.getByRole('region',{name:'Criterios sin completar'});await expect(criteria.getByText('Sin calificar',{exact:true})).toHaveCount(6);await expect(dialog.getByText('Disco 2',{exact:true})).toBeVisible();await expect(criteria.locator('dd').last()).toHaveText('8/10');}
 expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await fs.mkdir('outputs/v1273',{recursive:true});await dialog.screenshot({path:`outputs/v1273/rym-${single?'single':'album'}-${info.project.name}.png`});
 await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(open).toBeFocused();expect(writes).toHaveLength(0);
 const drafts=await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.includes('review-draft')));expect(drafts).toHaveLength(0);
 await page.getByLabel('Importar historial RYM para',{exact:true}).selectOption('');await expect(open).toHaveCount(0);
});
test('the preview endpoint rejects anonymous, ordinary and switched-account sessions',async({request})=>{
 const path='/api/imports/rym/preview?reviewId=30000000-0000-4000-8000-000000000073';
 expect((await request.get(path)).status()).toBe(401);
 expect((await request.get(path,{headers:{Authorization:'Bearer annual-fixture-member'}})).status()).toBe(403);
 const response=await request.get(path,{headers:{Authorization:'Bearer annual-fixture-admin','X-Musiclub-Account':'another-account'}});
 expect(response.status()).toBe(409);expect(response.headers()['cache-control']).toBe('private, no-store');
 expect((await request.get('/api/imports/rym/preview?reviewId=bad',{headers:{Authorization:'Bearer annual-fixture-admin'}})).status()).toBe(400);
 expect((await request.post(path)).status()).toBe(405);
});
