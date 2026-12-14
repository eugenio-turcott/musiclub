import {test,expect} from '@playwright/test';
import {communityAccount} from './community-session.mjs';

test('Google metadata cannot replace a saved Musiclub name or avatar',async({page})=>{
 const {profile}=await communityAccount(page);let writes=0;
 await page.addInitScript(()=>{const stored=JSON.parse(localStorage.getItem('sb-127-auth-token'));stored.user.user_metadata={full_name:'Nombre de Google diferente',avatar_url:'/otra-foto.jpg'};localStorage.setItem('sb-127-auth-token',JSON.stringify(stored));});
 await page.route('**/rest/v1/profiles*',route=>{if(route.request().method()!=='GET')writes++;return route.fulfill({json:profile});});
 await page.goto('/settings');
 await expect(page.getByLabel('Nombre o alias',{exact:true})).toHaveValue(profile.name);
 await expect(page.getByLabel('Foto de perfil',{exact:true})).toHaveValue(profile.avatar_url);
 expect(writes).toBe(0);
});

test('a temporary profile error keeps the verified cached profile and retries without any writes',async({page})=>{
 const {profile}=await communityAccount(page);let reads=0,writes=0,offline=true;
 await page.addInitScript(profile=>localStorage.setItem('maquina_musical_user',JSON.stringify({...profile,isRegistered:true})),profile);
 await page.route('**/rest/v1/profiles*',route=>{
  if(route.request().method()!=='GET'){writes++;return route.fulfill({status:400,json:{message:'Unexpected write'}});}
  reads++;return offline?route.fulfill({status:503,json:{message:'Temporary outage'}}):route.fulfill({json:profile});
 });
 await page.goto('/settings');await expect(page.getByRole('alert').filter({hasText:'No pudimos cargar tu perfil'})).toBeVisible();
 await expect(page.getByLabel('Nombre o alias',{exact:true})).toHaveValue(profile.name);expect(writes).toBe(0);
 offline=false;await page.getByRole('button',{name:'Reintentar',exact:true}).click();
 await expect(page.getByRole('alert').filter({hasText:'No pudimos cargar tu perfil'})).toHaveCount(0);expect(reads).toBeGreaterThan(1);expect(writes).toBe(0);
});

test('a cached profile for a different account is never used in settings',async({page})=>{
 const {profile}=await communityAccount(page);
 await page.addInitScript(()=>localStorage.setItem('maquina_musical_user',JSON.stringify({id:'other',email:'other@example.test',name:'Otra cuenta',isRegistered:true})));
 await page.goto('/settings');await expect(page.getByLabel('Nombre o alias',{exact:true})).toHaveValue(profile.name);
 await expect(page.locator('body')).not.toContainText('Otra cuenta');
});

for(const path of ['/catalogo?view=artistas#mi-lista','/2026#tu-2026','/pool?join=INVITE'])test('OAuth callback restores the original route once: '+path,async({page})=>{
 await communityAccount(page);
 await page.addInitScript(path=>{
  if(!sessionStorage.getItem('callback-seeded')){sessionStorage.setItem('callback-seeded','true');sessionStorage.setItem('musiclub_login_return',JSON.stringify({path,at:Date.now()}));}
 },path);
 await page.goto('/');await expect(page).toHaveURL('http://127.0.0.1:3101'+path);
 expect(await page.evaluate(()=>sessionStorage.getItem('musiclub_login_return'))).toBeNull();
});

test('callback leaves Home before a slow profile read, without a second document load or Home flash',async({page})=>{
 const {profile}=await communityAccount(page);let releaseProfile;const profileReady=new Promise(resolve=>releaseProfile=resolve);let documents=0;
 await page.route('**/rest/v1/profiles*',async route=>{await profileReady;await route.fulfill({json:profile});});
 page.on('request',request=>{if(request.isNavigationRequest()&&request.frame()===page.mainFrame())documents++;});
 await page.addInitScript(()=>{
  if(!sessionStorage.getItem('callback-seeded')){sessionStorage.setItem('callback-seeded','true');sessionStorage.setItem('musiclub_login_return',JSON.stringify({path:'/catalogo?view=artistas#mi-lista',at:Date.now()}));}
  window.homePaints=0;const observe=()=>{
   if(location.pathname==='/'&&document.querySelector('[data-musiclub-app]')&&getComputedStyle(document.querySelector('[data-musiclub-app]')).display!=='none')window.homePaints++;
   requestAnimationFrame(observe);
  };requestAnimationFrame(observe);
 });
 try {
  await page.goto('/');await expect(page).toHaveURL(/\/catalogo\?view=artistas#mi-lista$/);
  expect(documents).toBe(1);expect(await page.evaluate(()=>window.homePaints)).toBe(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-musiclub-auth-return','pending');
 }finally{releaseProfile();}
});
