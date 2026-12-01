import {test,expect} from '@playwright/test';
import {writeFile,mkdir} from 'node:fs/promises';
import {communityAccount} from './community-session.mjs';
import badgeGlyphBounds from '../../src/utils/badgeGlyphBounds.cjs';
const BADGE_COUNT=Object.keys(badgeGlyphBounds).length;
test.beforeEach(async()=>{await mkdir('outputs/v1250',{recursive:true});});

test('home animates unique badges with proximity magnification, hover names and accessible details',async({page},info)=>{
 await communityAccount(page);await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 const gallery=page.getByRole('region',{name:'Cada escucha deja huella.'}),field=gallery.locator('[data-badge-motion]');
 await gallery.scrollIntoViewIfNeeded();await expect(gallery.locator('[data-achievement-badge]')).toHaveCount(BADGE_COUNT);
 await expect(gallery.getByRole('group',{name:'Explorar insignias'})).toHaveCount(0);await expect(gallery.getByText(/Pulsa una insignia|piezas/)).toHaveCount(0);
 const badge=gallery.getByRole('button',{name:/Enciclopedia Sonora/});await badge.scrollIntoViewIfNeeded();await badge.hover();
 const hint=page.getByRole('tooltip');await expect(hint).toContainText('Enciclopedia Sonora');await expect(hint).toContainText('VI · Cósmico');await expect(badge).toHaveText('VI');
 const geometry=await badge.evaluate(el=>{const r=el.getBoundingClientRect(),icon=el.querySelector('svg').getBoundingClientRect();return {w:r.width,h:r.height,icon:icon.width};});expect(geometry.w).toBeCloseTo(geometry.h,1);expect(geometry.w).toBeLessThan(85);expect(geometry.icon/geometry.w).toBeGreaterThan(.6);
 await badge.focus();await badge.press('Enter');const dialog=page.getByRole('dialog',{name:'Enciclopedia Sonora',exact:true});await expect(dialog).toContainText('1,000 pistas calificadas');await expect(dialog).toContainText('+850 XP');await expect(hint).toHaveCount(0);
 const close=dialog.getByRole('button',{name:'Cerrar detalles de la insignia'});await expect(close).toBeFocused();await page.keyboard.press('Tab');await expect(close).toBeFocused();await dialog.screenshot({path:`outputs/v1250/details-${info.project.name}.png`});
 await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(badge).toBeFocused();
 await expect(gallery.locator('[data-grammy-detail]')).toHaveCount(8);await expect(gallery.locator('.achievement-badge-event-mark')).toHaveCount(0);
 const row=field.locator('[data-badge-motion-row]').first(),before=await row.evaluate(el=>el.scrollLeft);await page.waitForTimeout(200);expect(await row.evaluate(el=>el.scrollLeft)).toBe(before);
 await badge.evaluate(el=>el.blur());await page.mouse.move(0,0);await expect(page.getByRole('tooltip')).toHaveCount(0);
 await field.screenshot({path:`outputs/v1250/home-${info.project.name}.png`,animations:'disabled'});
 const originalViewport=page.viewportSize();for(const width of [320,768,780,800,1024,1440]){await page.setViewportSize({width,height:1000});const header=gallery.locator('[class*=badgeGalleryHeading]');const layout=await header.evaluate(el=>({width:el.getBoundingClientRect().width,copy:el.firstElementChild.getBoundingClientRect().width}));expect(layout.copy).toBeGreaterThanOrEqual(Math.min(layout.width-1,300));expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}await page.setViewportSize(originalViewport);
 await badge.evaluate(el=>el.blur());await page.mouse.move(0,0);await page.emulateMedia({reducedMotion:'no-preference'});await field.scrollIntoViewIfNeeded();
 const start=await row.evaluate(el=>el.scrollLeft);await expect.poll(()=>row.evaluate(el=>el.scrollLeft)).not.toBe(start);
 const target=await row.locator('[data-badge-mount]').evaluateAll(nodes=>{const r=nodes[0].parentElement.getBoundingClientRect();const n=nodes.find(el=>{const b=el.getBoundingClientRect();return b.left>r.left+40&&b.right<r.right-40;});const b=n.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};});
 await page.mouse.move(target.x,target.y);await expect.poll(()=>field.locator('[data-badge-mount]').evaluateAll(nodes=>Math.max(...nodes.map(el=>el.getBoundingClientRect().width/el.offsetWidth)))) .toBeGreaterThan(1.3);
 expect(await field.locator('[data-badge-mount]').evaluateAll(nodes=>Math.min(...nodes.map(el=>el.getBoundingClientRect().width/el.offsetWidth)))).toBeLessThan(.85);
 await page.mouse.move(0,0);await page.getByRole('button',{name:'Pausar animaciones',exact:true}).click();await field.scrollIntoViewIfNeeded();await expect(field).toHaveAttribute('data-badge-motion','paused');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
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

test('honor podium stays clean, ranking badges adapt and guide arrows keep one row',async({page},info)=>{
 const {profile,member,reviews}=await communityAccount(page);const third={...member,id:'00000000-0000-4000-8000-000000000083',name:'Tercera escucha'};
 await page.route('**/rest/v1/public_profiles*',route=>route.fulfill({json:[profile,member,third]}));await page.route('**/rest/v1/public_reviews*',route=>route.fulfill({json:[...reviews,{...reviews.at(-1),id:'third-review',user_id:third.id,reviewer_name:third.name}]}));
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/leaderboard');
 const podium=page.locator('[data-honor-podium]');await expect(podium).toBeVisible();await expect(podium.locator('[data-achievement-badge]')).toHaveCount(0);await expect(podium.getByAltText('Musiclub Gold')).toHaveCount(0);await expect(podium.locator('.podium-place')).toHaveCount(3);
 const inks=await podium.locator('.podium-place .ui-icon').evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).color));for(const ink of inks){const rgb=ink.match(/[\d.]+/g).slice(0,3).map(Number);expect(rgb.reduce((a,b)=>a+b)/3).toBeLessThan(120);}
 const row=page.locator(`[data-leaderboard-member="${profile.id}"]`),tray=row.locator('.leaderboard-badge-tray');await expect(tray).toBeVisible();
 if(info.project.name==='mobile'){await expect(tray.locator('[data-achievement-badge]')).toHaveCount(1);await expect(tray.getByRole('button',{name:/\+.*más/})).toBeVisible();}
 else{expect(await tray.locator('[data-achievement-badge]').count()).toBeGreaterThan(1);await expect(tray.getByRole('button',{name:'Ver menos',exact:true})).toBeVisible();}
 await page.getByRole('button',{name:/Cómo funciona el Score XP/}).click();const guide=page.getByRole('dialog',{name:'Guía Oficial de Insignias y Puntos'}),rail=guide.locator('[data-badge-rail]').first(),track=rail.getByRole('group');
 await rail.getByRole('button',{name:/Insignias siguientes/}).click();await expect.poll(()=>track.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);
 const ys=await track.locator('[data-achievement-badge]').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().top));expect(Math.max(...ys)-Math.min(...ys)).toBeLessThan(1);
 const last=track.locator('[data-achievement-badge]').last();await last.hover();const hint=page.getByRole('tooltip');await expect(hint).toContainText('La noche perfecta');expect(await hint.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;})).toBe(true);
 await guide.screenshot({path:`outputs/v1250/rail-${info.project.name}.png`,animations:'disabled'});await last.click();await expect(page.getByRole('dialog',{name:'La noche perfecta',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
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
