import {test,expect} from '@playwright/test';
test.beforeEach(async({page})=>{await page.route('**/*',route=>['127.0.0.1','localhost'].includes(new URL(route.request().url()).hostname)?route.continue():route.abort());});
test('machine is immediately available, filters are folded and map navigation has no horizontal page overflow',async({page},info)=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));await page.goto('/gashapon',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('heading',{name:'Gashapon Musical',exact:false})).toBeVisible();await expect(page.getByRole('button',{name:'¡GIRAR GASHAPON!',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Filtrar Gashapon por Rock',exact:true})).not.toBeVisible();
 await page.screenshot({path:`outputs/v12130/routes-${info.project.name}.png`,fullPage:true});
 await page.getByRole('button',{name:'Mapa',exact:true}).click();await expect(page.locator('[data-sound-map]')).toBeVisible();
 await page.getByRole('button',{name:'Explorar Rojo, de Artista de Prueba',exact:true}).click();
 await expect(page.getByRole('complementary',{name:'Tu próximo descubrimiento'})).toContainText('Rojo');
 await page.getByRole('button',{name:'Acercar mapa'}).click();await page.getByRole('button',{name:'Centrar mapa'}).click();
 await page.evaluate(()=>scrollTo(0,0));
 await page.screenshot({path:`outputs/v12130/map-${info.project.name}.png`,fullPage:true});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
});
test('capsule preserves review flow and only loads the full selected release when requested',async({page})=>{
 const details=[];page.on('request',request=>{if(request.url().includes('/api/catalog?'))details.push(request.url());});
 await page.goto('/gashapon?genero=jazz',{waitUntil:'domcontentloaded'});expect(details).toEqual([]);
 await page.getByRole('button',{name:'Giro rápido',exact:true}).click();await page.getByRole('button',{name:'¡GIRAR GASHAPON!',exact:true}).click();
 const dialog=page.getByRole('dialog');await expect(dialog.getByRole('heading',{name:'Tu próxima escucha',exact:true})).toBeVisible();expect(details).toEqual([]);
 await dialog.getByRole('button',{name:'¡Calificar Este Release Ahora!',exact:true}).click();
 await expect(page.getByText('Preparando el tracklist de tu cápsula…',{exact:true})).toHaveCount(0);
 await expect.poll(()=>details.length).toBe(1);expect(details[0]).toContain('slug=00000000-0000-4000-8000-000000000003');
 await expect(page.getByRole('region',{name:'Tu ruta de descubrimientos'})).toContainText('Verde');
 await page.reload();await expect(page.getByRole('region',{name:'Tu ruta de descubrimientos'})).toContainText('Verde');
});
test('shared routes provide a seed without claiming their releases were opened or reviewed',async({page})=>{
 await page.goto('/gashapon?ruta=00000000-0000-4000-8000-000000000001,00000000-0000-4000-8000-000000000002',{waitUntil:'domcontentloaded'});
 const shared=page.getByRole('region',{name:'Ruta compartida',exact:true});await expect(shared).toContainText('Azul');await expect(shared).toContainText('Rojo');
 await expect(page.getByRole('region',{name:'Tu ruta de descubrimientos'})).toContainText('Tu primera cápsula será el comienzo');
 await shared.getByRole('button',{name:'Azul',exact:true}).click();await page.getByRole('button',{name:'Cerca de mis gustos',exact:false}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('public discovery payload omits tracklists and private review details; private endpoints reject anonymous calls',async({request})=>{
 const response=await request.get('/api/sound-routes');expect(response.ok()).toBe(true);const {albums}=await response.json();expect(albums.length).toBeGreaterThan(1);
 for(const album of albums){expect(album).not.toHaveProperty('tracks');expect(album).not.toHaveProperty('reviews');expect(album).not.toHaveProperty('reviewer_email');expect(album).toHaveProperty('total_tracks');}
 for(const path of ['/api/sound-routes/me','/api/genres/audit'])expect((await request.get(path)).status()).toBe(401);
});
