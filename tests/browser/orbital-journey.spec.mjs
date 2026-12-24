import {test,expect} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';

test.beforeEach(async({page})=>{await page.route('**/*',route=>['127.0.0.1','localhost'].includes(new URL(route.request().url()).hostname)?route.continue():route.abort());});
async function jump(page,genre){await page.getByRole('searchbox',{name:'Saltar a un género'}).fill(genre);await page.getByRole('region',{name:'Resultados de salto'}).getByRole('button',{name:`Saltar a ${genre}`,exact:true}).click();await expect(page.getByRole('button',{name:`Ver detalles de ${genre}`,exact:true})).toBeVisible();}

test('the needle and orbital controls change the scene without new catalogue reads or publishing activity',async({page})=>{
 const reads=[],writes=[];page.on('request',request=>{if(request.url().includes('/api/sound-routes'))reads.push(request.url());if(['POST','PATCH','DELETE'].includes(request.method())&&request.url().includes('/api/'))writes.push(request.url());});
 await page.goto('/gashapon');await expect(page.getByRole('button',{name:'Descubrir un release',exact:true})).toBeEnabled();const initial=reads.length;
 await jump(page,'Rock');const field=page.getByRole('region',{name:'Vinilos conectados'});
 const rotation=()=>field.evaluate(element=>element.style.getPropertyValue('--orbit-turn').trim());const before=await rotation();await page.getByRole('button',{name:'Girar órbita a la derecha'}).click();await expect.poll(rotation).not.toBe(before);
 await field.press('ArrowLeft');await expect.poll(rotation).toBe(before);
 const box=await field.boundingBox();await page.mouse.move(box.x+box.width*.1,box.y+box.height*.3);await page.mouse.down();await page.mouse.move(box.x+box.width*.1+75,box.y+box.height*.3+2,{steps:7});await page.mouse.up();await expect(field).not.toHaveAttribute('style',before);
 await page.getByRole('slider',{name:'Distancia de exploración'}).press('End');await expect(page.getByRole('slider',{name:'Distancia de exploración'})).toHaveAttribute('aria-valuetext','Sorpréndeme');
 await expect(field.getByRole('button',{name:'Viajar a Jazz',exact:true})).toBeVisible();
 await page.getByRole('button',{name:/Sonidos vecinos/}).click();await expect(page.getByRole('slider',{name:'Distancia de exploración'})).toHaveValue('1');
 await expect.poll(()=>field.evaluate(element=>element.getAnimations({subtree:true}).filter(animation=>animation.playState==='running').length)).toBe(0);
 await expect(field.getByRole('button',{name:/Viajar a/})).toHaveCount(6);expect(reads.length).toBe(initial);expect(writes).toEqual([]);
});

test('genre visits create a personal pressing, survive reload and reset without deleting discovery history',async({page})=>{
 await page.goto('/gashapon');await jump(page,'Rock');await jump(page,'Pop');await jump(page,'Rock');
 const sleeve=page.getByRole('region',{name:'Tu vinilo del recorrido'});await expect(sleeve.getByRole('list',{name:'Géneros de tu recorrido'}).getByRole('button')).toHaveCount(3);
 await expect(sleeve.locator('[data-journey-vinyl] circle[pathLength]')).toHaveCount(2);
 await page.reload();await expect(sleeve.locator('[data-journey-vinyl] circle[pathLength]')).toHaveCount(2);
 await sleeve.getByRole('button',{name:'Nuevo recorrido',exact:true}).click();await expect(sleeve.locator('[data-journey-vinyl] circle[pathLength]')).toHaveCount(0);await expect(sleeve.getByRole('button',{name:'Compartir mi vinilo'})).toBeDisabled();
 await expect(page.getByRole('region',{name:'Tu ruta de descubrimientos'})).toContainText('Tu primera cápsula');
});

test('the personal vinyl exports a full story, restores focus and shares only genre IDs',async({page},info)=>{
 await page.goto('/gashapon');await jump(page,'Rock');await jump(page,'Pop');await jump(page,'Jazz');
 const sleeve=page.getByRole('region',{name:'Tu vinilo del recorrido'});await sleeve.scrollIntoViewIfNeeded();
 mkdirSync('outputs/v12150',{recursive:true});await sleeve.screenshot({path:`outputs/v12150/pressing-${info.project.name}.png`});
 await sleeve.getByRole('button',{name:'Compartir mi vinilo'}).click();const dialog=page.getByRole('dialog',{name:'Compartir mi vinilo del recorrido'});
 const image=dialog.getByRole('img',{name:'Tu vinilo personal con los géneros visitados y cápsulas abiertas'});await expect(image).toBeVisible();
 expect(await image.evaluate(element=>[element.naturalWidth,element.naturalHeight])).toEqual([1080,1920]);
 const colors=await image.evaluate(element=>{const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;const ctx=canvas.getContext('2d');ctx.drawImage(element,0,0);return [[900,610],[156,1070],[888,1105]].map(([x,y])=>{const {data}=ctx.getImageData(x-20,y-20,40,40);const colors=new Set();for(let i=0;i<data.length;i+=16)colors.add(`${data[i]},${data[i+1]},${data[i+2]}`);return colors.size;});});expect(colors.every(count=>count>12)).toBe(true);
 const png=await image.getAttribute('src');writeFileSync(`outputs/v12150/journey-story-${info.project.name}.png`,Buffer.from(png.split(',')[1],'base64'));
 await dialog.screenshot({path:`outputs/v12150/share-${info.project.name}.png`});
 const downloadPromise=page.waitForEvent('download');await dialog.getByRole('button',{name:'Descargar PNG'}).click();const download=await downloadPromise;expect(download.suggestedFilename()).toBe('musiclub-mi-orbita-sonora.png');
 await page.context().grantPermissions(['clipboard-read','clipboard-write']);await dialog.getByRole('button',{name:'Copiar recorrido'}).click();
 const url=new URL(await page.evaluate(()=>navigator.clipboard.readText()));expect(url.pathname).toBe('/gashapon');expect(JSON.parse(url.searchParams.get('viaje'))).toEqual(['rock','pop','jazz']);expect(url.searchParams.size).toBe(1);
 await dialog.press('Escape');await expect(dialog).toHaveCount(0);await expect(sleeve.getByRole('button',{name:'Compartir mi vinilo'})).toBeFocused();
});

test('opening a shared pressing does not claim its visits, capsules or listening activity',async({page})=>{
 await page.goto('/gashapon?viaje='+encodeURIComponent(JSON.stringify(['rock','pop','jazz'])));
 const sleeve=page.getByRole('region',{name:'Tu vinilo del recorrido'}),shared=sleeve.getByRole('complementary',{name:'Recorrido de géneros compartido'});
 await expect(shared).toContainText('Rock · Pop · Jazz');await expect(sleeve.locator('[data-journey-vinyl] circle[pathLength]')).toHaveCount(0);
 await shared.getByRole('button',{name:'Empezar por Rock',exact:false}).click();await expect(sleeve.locator('[data-journey-vinyl] circle[pathLength]')).toHaveCount(1);await expect(sleeve.getByRole('list',{name:'Géneros de tu recorrido'})).toContainText('Rock');
});

test('orbit artwork stays within a narrow phone and reduced motion leaves every control usable',async({page},info)=>{
 await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/gashapon');await jump(page,'Rock');
 const field=page.getByRole('region',{name:'Vinilos conectados'});const fits=()=>field.evaluate(element=>{const bounds=element.getBoundingClientRect();return [...element.querySelectorAll('button')].every(button=>{const rect=button.getBoundingClientRect();return rect.left>=bounds.left-1&&rect.right<=bounds.right+1&&rect.top>=bounds.top-1&&rect.bottom<=bounds.bottom+1;});});await expect.poll(fits).toBe(true);
 const box=await field.boundingBox();await page.mouse.move(box.x+box.width*.1,box.y+box.height*.3);await page.mouse.down();await page.mouse.move(box.x+box.width*.1+75,box.y+box.height*.3+2,{steps:6});await page.mouse.up();await expect.poll(fits).toBe(true);
 const tray=page.getByRole('button',{name:'Conexiones y discos de Rock',exact:true});await expect(tray).toHaveAttribute('aria-expanded','false');await tray.click();await expect(page.getByRole('link',{name:'Ver la página de Rock',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Girar órbita a la derecha'}).click();expect(await field.evaluate(element=>element.getAnimations({subtree:true}).filter(animation=>animation.playState==='running').length)).toBe(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 mkdirSync('outputs/v12150',{recursive:true});await page.getByRole('region',{name:'Explorador orbital'}).screenshot({path:`outputs/v12150/narrow-${info.project.name}.png`});
});
