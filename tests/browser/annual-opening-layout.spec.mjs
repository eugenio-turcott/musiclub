import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';

test('the floating masthead stays clear of small square covers and tools at every screen width',async({page},info)=>{
 test.skip(info.project.name!=='desktop');
 await page.emulateMedia({reducedMotion:'reduce'});
 let privateReads=0;
 await page.route('**/*',r=>['127.0.0.1','localhost'].includes(new URL(r.request().url()).hostname)?r.continue():r.abort());
 await page.route('**/api/annual/2026',r=>{privateReads++;return r.fulfill({status:403,json:{error:'private'}});});
 await fs.mkdir('outputs/v12110',{recursive:true});
 for(const [width,height] of [[320,600],[390,844],[768,1000],[1280,900],[1920,1080]]){
  await page.setViewportSize({width,height});await page.goto('/2026');
  const count=width<=760?3:Math.max(4,Math.ceil((width-24)/320));
  await expect(page.locator('[data-art-band]')).toHaveCount(count);
  await expect(page.locator('header a[aria-label="Volver a Musiclub"] > span')).toBeVisible();
  await expect(page.locator('[data-art-run]:not([aria-hidden]) [data-release-id]')).toHaveCount(40);
  const layout=await page.evaluate(()=>{
   const header=document.querySelector('header'),brand=header.querySelector('a[aria-label="Volver a Musiclub"]'),tools=[...header.querySelectorAll('button')],tiles=[...document.querySelectorAll('[data-art-run]:not([aria-hidden]) [data-release-id]')];
   const b=brand.getBoundingClientRect();
   return{top:document.querySelector('[data-opening-bands]').getBoundingClientRect().top,fade:getComputedStyle(header,':before').backgroundImage,center:Math.abs((b.left+b.right)/2-document.documentElement.clientWidth/2),separate:tools.every(t=>{const r=t.getBoundingClientRect();return r.right<=b.left||r.left>=b.right;}),square:tiles.every(t=>{const r=t.getBoundingClientRect();return Math.abs(r.width-r.height)<1&&r.width<=320;}),overflow:document.documentElement.scrollWidth>innerWidth};
  });
  expect(layout.top).toBe(0);expect(layout.fade).toContain('linear-gradient');expect(layout.center).toBeLessThan(1);expect(layout.separate).toBe(true);expect(layout.square).toBe(true);expect(layout.overflow).toBe(false);
  await expect(page.getByRole('dialog',{name:'Controles de vista previa anual'})).toHaveCount(0);
  await page.screenshot({path:`outputs/v12110/opening-${width}.png`,animations:'disabled'});
  const menu=page.getByRole('button',{name:'Abrir capítulos',exact:true});await menu.click();
  await expect(page.getByRole('link',{name:/02\s*El adelanto/})).toBeVisible();await page.keyboard.press('Escape');await expect(menu).toBeFocused();
 }
 expect(privateReads).toBe(0);
});

test('column loops pause without rebuilding the mural and resume on request',async({page})=>{
 await page.route('**/*',r=>['127.0.0.1','localhost'].includes(new URL(r.request().url()).hostname)?r.continue():r.abort());
 await page.goto('/2026');const track=page.locator('[data-art-band]').first().locator(':scope > div');
 await expect.poll(()=>track.evaluate(el=>getComputedStyle(el).animationPlayState)).toBe('running');
 if(page.viewportSize().width<=760)await page.getByRole('button',{name:'Abrir capítulos',exact:true}).click();await page.getByRole('button',{name:'Pausar movimiento',exact:true}).click();
 await expect(track).toHaveCSS('animation-play-state','paused');
 await page.getByRole('button',{name:'Activar movimiento',exact:true}).click();
 await expect(track).toHaveCSS('animation-play-state','running');
});
