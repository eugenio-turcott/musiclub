import {test,expect} from '@playwright/test';
import {writeFile,mkdir} from 'node:fs/promises';
import {communityAccount} from './community-session.mjs';
test.beforeEach(async()=>{await mkdir('outputs/v1250',{recursive:true});});

test('home badge collection filters real tiers, opens accessible details and respects reduced motion',async({page},info)=>{
 await communityAccount(page);await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 const gallery=page.getByRole('region',{name:'Cada escucha deja huella.'});
 await gallery.scrollIntoViewIfNeeded();await expect(gallery.locator('[data-achievement-badge]')).toHaveCount(16);
 await gallery.getByRole('button',{name:'Pistas',exact:true}).click();await expect(gallery.locator('[data-achievement-badge]')).toHaveCount(10);
 const badge=gallery.getByRole('button',{name:/Enciclopedia Sonora/});await expect(badge).toHaveText('VI');
 const geometry=await badge.evaluate(el=>{const r=el.getBoundingClientRect(),icon=el.querySelector('svg').getBoundingClientRect();return {w:r.width,h:r.height,icon:icon.width,animation:getComputedStyle(el.parentElement).animationName};});
 expect(geometry.w).toBeCloseTo(geometry.h,1);expect(geometry.icon/geometry.w).toBeGreaterThan(.6);expect(geometry.animation).toBe('none');
 const clearance=await badge.evaluate(el=>({iconBottom:el.querySelector('.achievement-badge-emblem').getBoundingClientRect().bottom,levelTop:el.querySelector('.achievement-badge-numeral').getBoundingClientRect().top}));expect(clearance.iconBottom).toBeLessThan(clearance.levelTop);
 await badge.focus();await badge.press('Enter');const dialog=page.getByRole('dialog',{name:'Enciclopedia Sonora',exact:true});
 await expect(dialog).toContainText('1,000 pistas calificadas');await expect(dialog).toContainText('+850 XP');
 const close=dialog.getByRole('button',{name:'Cerrar detalles de la insignia'});await expect(close).toBeFocused();await page.keyboard.press('Tab');await expect(close).toBeFocused();
 await mkdir('outputs/v1250',{recursive:true});await dialog.screenshot({path:`outputs/v1250/details-${info.project.name}.png`});
 await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(badge).toBeFocused();
 await gallery.getByRole('button',{name:'Grammy',exact:true}).click();await expect(gallery.locator('[data-badge-main="gramophone"]')).toHaveCount(8);await expect(gallery.locator('.achievement-badge-event-mark')).toHaveCount(8);
 await gallery.getByRole('button',{name:'Destacadas',exact:true}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await gallery.locator('[class*=badgeCabinet]').first().screenshot({path:`outputs/v1250/home-${info.project.name}.png`,animations:'disabled'});
 await page.emulateMedia({reducedMotion:'no-preference'});const mount=gallery.locator('[class*=badgeMount]').first();await expect(mount).not.toHaveCSS('animation-name','none');
 await page.getByRole('button',{name:'Pausar animaciones',exact:true}).click();await gallery.scrollIntoViewIfNeeded();await expect(mount).toHaveCSS('animation-name','none');
});

test('badge details layer over member profiles and guides without opening or closing the parent',async({page},info)=>{
 const {member}=await communityAccount(page);await page.goto('/leaderboard?miembro='+member.id);
 const profile=page.getByRole('dialog',{name:'Perfil de '+member.name,exact:true});await expect(profile).toBeVisible();
 const badge=profile.locator('[data-achievement-badge]').first();await badge.click();
 const detail=page.getByRole('dialog').last();await expect(detail.getByRole('button',{name:'Cerrar detalles de la insignia'})).toBeVisible();
 await page.keyboard.press('Escape');await expect(profile).toBeVisible();await expect(badge).toBeFocused();await page.keyboard.press('Escape');await expect(profile).toHaveCount(0);
 const row=page.locator('[data-leaderboard-member]').first();const rowBadge=row.locator('[data-achievement-badge]').first();await rowBadge.focus();await rowBadge.press('Enter');
 await expect(page.getByRole('dialog')).toHaveCount(1);await page.getByRole('dialog').getByRole('button',{name:'Cerrar detalles de la insignia'}).press('Enter');await expect(page.getByRole('dialog')).toHaveCount(0);
 await page.getByRole('button',{name:/Cómo funciona el Score XP/}).click();const guide=page.getByRole('dialog',{name:'Guía Oficial de Insignias y Puntos'});
 const award=guide.locator('[data-event-edition="Oro"]');await award.click();const gold=page.getByRole('dialog',{name:'Oído de oro',exact:true});await expect(gold).toContainText('50 predicciones');await page.keyboard.press('Escape');await expect(guide).toBeVisible();await expect(award).toBeFocused();
 expect(await guide.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);await guide.screenshot({path:`outputs/v1250/guide-${info.project.name}.png`,animations:'disabled'});
});

test('profile exports square icon badges without names in every size and theme',async({page},info)=>{
 await communityAccount(page);await page.addInitScript(()=>{window.badgeShareText=[];const fill=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(value,...args){window.badgeShareText.push(String(value));return fill.call(this,value,...args);};});
 await page.goto('/profile?tab=badges');const collection=page.locator('.active-achievement-grid');await expect(collection.locator('[data-achievement-badge]').first()).toBeVisible();
 const names=await collection.locator('[data-achievement-badge]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label').split(' — ')[0]));
 await collection.screenshot({path:`outputs/v1250/profile-${info.project.name}.png`,animations:'disabled'});
 await page.getByRole('button',{name:'Compartir perfil',exact:true}).click();const studio=page.getByRole('dialog',{name:'Compartir mi perfil musical',exact:true});
 for(const theme of ['Noche del club','Edición en papel','Hora azul']){
  await studio.getByRole('button',{name:theme,exact:true}).click();
  for(const [format,w,h] of [['Historia',1080,1920],['Publicación',1080,1350],['Cuadrada',1080,1080],['Horizontal',1600,900],['Compacta',720,960]]){
   await studio.getByRole('button',{name:new RegExp('^'+format)}).click();await expect(studio.getByRole('button',{name:'Descargar PNG',exact:true})).toBeEnabled();
   const image=studio.getByRole('img',{name:'Tarjeta de tu identidad musical',exact:true});await expect.poll(()=>image.evaluate(el=>[el.naturalWidth,el.naturalHeight])).toEqual([w,h]);
   if(theme==='Noche del club'){const src=await image.getAttribute('src');await writeFile(`outputs/v1250/share-${format}-${info.project.name}.png`,Buffer.from(src.split(',')[1],'base64'));}
  }
 }
 const texts=await page.evaluate(()=>window.badgeShareText);for(const name of names)expect(texts).not.toContain(name);
});
