import {test,expect} from '@playwright/test';
import {communityAccount} from './community-session.mjs';
import fs from 'node:fs/promises';

test('mobile opening uses separate full-width panels with no pinned overlays, at short and tall sizes',async({page},info)=>{
 test.skip(info.project.name!=='mobile');
 await page.route('**/*',r=>['127.0.0.1','localhost'].includes(new URL(r.request().url()).hostname)?r.continue():r.abort());
 for(const size of [{width:360,height:640},{width:390,height:844},{width:430,height:932}]){
  await page.setViewportSize(size);await page.goto('/2026');
  const intro=page.locator('#adelanto[data-opening-panel]'),year=page.locator('#tu-2026[data-opening-panel]');
  await expect(intro).toHaveAttribute('aria-hidden','false');await expect(year).toHaveAttribute('aria-hidden','false');
  await expect(intro).toHaveCSS('position','relative');await expect(year).toHaveCSS('position','relative');
  expect(await page.locator('[data-opening-content]').evaluate(el=>{const panels=[...el.children].map(p=>p.getBoundingClientRect());return panels[0].bottom<=panels[1].top+1;})).toBe(true);
  await page.getByRole('link',{name:'Continuar al adelanto',exact:true}).click();await expect(intro.getByRole('heading')).toBeInViewport();
  expect(await intro.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await page.getByRole('link',{name:'Y tu propio 2026'}).click();await expect(year.getByRole('heading')).toBeInViewport();
  await expect.poll(()=>year.evaluate(el=>Math.abs(el.getBoundingClientRect().top-document.querySelector('header').getBoundingClientRect().bottom))).toBeLessThan(2);
  expect(await year.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await fs.mkdir('outputs/v1291',{recursive:true});await page.screenshot({path:`outputs/v1291/public-${size.width}x${size.height}.png`,animations:'disabled'});
 }
 await page.goto('/2026#tu-2026');
 await expect.poll(()=>page.locator('#tu-2026[data-opening-panel]').evaluate(el=>Math.abs(el.getBoundingClientRect().top-document.querySelector('header').getBoundingClientRect().bottom))).toBeLessThan(2);
});

test('admin controls open on demand without reserving screen space',async({page},info)=>{
 await communityAccount(page,{admin:true});
 await page.route('**/api/annual/2026**',r=>r.fulfill({json:new URL(r.request().url()).pathname.endsWith('/preview')?{members:[]}:{personal:{reviewCount:0,name:'Camila de Prueba'},selection:[],yearbook:null,club:null,playlists:[]}}));
 await page.goto('/2026');
 const panel=page.getByRole('dialog',{name:'Controles de vista previa anual'});
 await expect(panel).toHaveCount(0);
 const before=await page.locator('[data-opening-bands]').boundingBox();expect(before.y).toBe(0);
 await page.getByRole('button',{name:'Abrir vista de administrador',exact:true}).click();
 await expect(panel).toBeVisible();expect(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.keyboard.press('Escape');await expect(panel).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Abrir vista de administrador',exact:true})).toBeFocused();
 const after=await page.locator('[data-opening-bands]').boundingBox();expect(after.y).toBe(before.y);
 if(info.project.name==='desktop')return;
 await page.getByRole('link',{name:'Continuar al adelanto',exact:true}).click();
 await expect.poll(()=>page.locator('#adelanto[data-opening-panel]').evaluate(el=>Math.abs(el.getBoundingClientRect().top-document.querySelector('header').getBoundingClientRect().bottom))).toBeLessThan(2);
 await expect(page.locator('#adelanto h2')).toBeInViewport();
});
