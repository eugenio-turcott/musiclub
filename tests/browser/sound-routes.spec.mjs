import {test,expect} from '@playwright/test';

test.beforeEach(async({page})=>{await page.route('**/*',route=>['127.0.0.1','localhost'].includes(new URL(route.request().url()).hostname)?route.continue():route.abort());});
test('the viniloteca shows the complete genre collection, original records and a responsive discovery desk',async({page},info)=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));await page.goto('/orbita-sonora/archivo',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('heading',{name:/Órbita.*Sonora/})).toBeVisible();await expect(page.getByRole('button',{name:'Descubrir un release',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Descubrir un release',exact:true})).toBeEnabled();
 const recordsFit=await page.locator('[aria-label="Surcos del vinilo"]').evaluate(element=>{
  const frame=element.getBoundingClientRect();return [...element.querySelectorAll('button')].every(button=>{const record=button.getBoundingClientRect();return record.left>=frame.left-1&&record.right<=frame.right+1&&record.top>=frame.top-1&&record.bottom<=frame.bottom+1;});
 });expect(recordsFit).toBe(true);
 await expect(page.getByRole('dialog')).toHaveCount(0);
 await page.screenshot({path:'outputs/v12170/tablero-'+info.project.name+'.png',animations:'disabled'});
 await page.getByRole('button',{name:'Abrir géneros',exact:true}).click();
 await expect(page.locator('[data-genre-library] [data-genre-vinyl]')).toHaveCount(24);
 await page.locator('[data-genre-library]').scrollIntoViewIfNeeded();
 await expect.poll(()=>page.locator('[data-genre-library] [data-genre-vinyl] img').first().evaluate(image=>image.complete&&image.naturalWidth>0)).toBe(true);
 await page.screenshot({path:'outputs/v12170/generos-'+info.project.name+'.png',animations:'disabled'});
 const library=page.getByRole('region',{name:'Viniloteca de géneros',exact:true});
 await library.getByRole('searchbox',{name:'Buscar entre todos los géneros'}).fill('Rock');await library.getByRole('button',{name:'Explorar Rock',exact:true}).click();
 await expect(page.locator('[data-current-genre]')).toContainText('Rock');
 await page.screenshot({path:'outputs/v12170/destino-'+info.project.name+'.png',animations:'disabled'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
});
test('genre pagination reaches beyond the first page and searching resets it',async({page})=>{
 await page.goto('/orbita-sonora/archivo');await page.getByRole('button',{name:'Abrir géneros',exact:true}).click();const library=page.getByRole('region',{name:'Viniloteca de géneros'});
 await library.getByRole('button',{name:'Ordenar géneros de A a Z'}).click();
 const first=await library.locator('[data-genre-vinyl]').first().getAttribute('data-genre-vinyl');
 await library.getByRole('button',{name:'Página siguiente de géneros'}).click();
 await expect(library.locator('[data-genre-vinyl]')).toHaveCount(24);
 await expect(library.locator('[data-genre-vinyl]').first()).not.toHaveAttribute('data-genre-vinyl',first);
 await library.getByRole('searchbox').fill('clásica');
 await expect(library.getByRole('button',{name:'Explorar Clásica',exact:true})).toBeVisible();
 await expect(library.getByRole('button',{name:'Página anterior de géneros'})).toBeDisabled();
});
test('a shared bridge explores either destination while each release keeps a single assignment',async({page,request})=>{
 const headers={Authorization:'Bearer annual-fixture-member'};
 await request.post('http://127.0.0.1:54329/__fixture/cover-metadata');await request.post('/api/catalog',{headers});
 try{
  await page.goto('/orbita-sonora/archivo?genero=rock&cruce=pop');
  const desk=page.locator('[data-current-genre]');
  await expect(desk).toContainText('Rock × Pop');
  await expect(desk).toContainText(/releases?/);
  await page.getByRole('button',{name:'Abrir ajustes',exact:true}).click();await page.getByRole('button',{name:'Apertura rápida',exact:true}).click();await page.getByRole('button',{name:'Cerrar ajustes',exact:true}).click();await page.getByRole('button',{name:'Descubrir un release',exact:true}).click();
  await expect(page.getByRole('dialog').getByRole('heading',{name:/^(Portada con muchos géneros|Rojo|Azul)$/})).toBeVisible();
 }finally{await request.delete('http://127.0.0.1:54329/__fixture/cover-metadata');await request.post('/api/catalog',{headers});}
});
test('unrepresented styles remain searchable and cannot produce a false genre recommendation',async({page})=>{
 await page.goto('/orbita-sonora/archivo');await page.getByRole('button',{name:'Abrir géneros',exact:true}).click();const library=page.getByRole('region',{name:'Viniloteca de géneros'});
 await library.getByRole('searchbox',{name:'Buscar entre todos los géneros'}).fill('aak');
 await library.getByRole('button',{name:'Explorar Aak',exact:true}).click();
 const desk=page.locator('[data-current-genre]');await expect(desk).toContainText('0 releases');
 await expect(page.getByRole('button',{name:'Descubrir un release',exact:true})).toBeDisabled();
});
test('capsule preserves review flow and only loads the full selected release when requested',async({page})=>{
 const details=[];page.on('request',request=>{if(request.url().includes('/api/catalog?'))details.push(request.url());});
 await page.goto('/orbita-sonora/archivo?genero=jazz',{waitUntil:'domcontentloaded'});expect(details).toEqual([]);
 await page.getByRole('button',{name:'Abrir ajustes',exact:true}).click();await page.getByRole('button',{name:'Apertura rápida',exact:true}).click();await page.getByRole('button',{name:'Cerrar ajustes',exact:true}).click();await page.getByRole('button',{name:'Descubrir un release',exact:true}).click();
 const dialog=page.getByRole('dialog');await expect(dialog.getByRole('heading',{name:'Tu próxima escucha',exact:true})).toBeVisible();expect(details).toEqual([]);
 await dialog.getByRole('button',{name:'Reseñar release',exact:true}).click();
 await expect(page.getByText('Preparando el tracklist de tu cápsula…',{exact:true})).toHaveCount(0);
 await expect.poll(()=>details.length).toBe(1);expect(details[0]).toContain('slug=00000000-0000-4000-8000-000000000003');
 await page.getByRole('button',{name:'Abrir mi vinilo',exact:true}).click();await expect(page.getByRole('region',{name:'Tu ruta de descubrimientos'})).toContainText('Verde');
 await page.reload();await page.getByRole('button',{name:'Abrir mi vinilo',exact:true}).click();await expect(page.getByRole('region',{name:'Tu ruta de descubrimientos'})).toContainText('Verde');
});
test('shared routes provide a seed without claiming their releases were opened or reviewed',async({page})=>{
 await page.goto('/orbita-sonora/archivo?ruta=00000000-0000-4000-8000-000000000001,00000000-0000-4000-8000-000000000002',{waitUntil:'domcontentloaded'});
 const shared=page.getByRole('region',{name:'Ruta compartida',exact:true});await expect(shared).toContainText('Azul');await expect(shared).toContainText('Rojo');
 await page.getByRole('button',{name:'Abrir mi vinilo',exact:true}).click();await expect(page.getByRole('region',{name:'Tu ruta de descubrimientos'})).toContainText('Aquí aparecerán tus descubrimientos');await page.getByRole('button',{name:'Cerrar mi vinilo',exact:true}).click();
 await shared.getByRole('button',{name:'Azul',exact:true}).click();await page.getByRole('button',{name:'Abrir ajustes',exact:true}).click();await page.getByRole('button',{name:'Cerca de mis gustos',exact:true}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('public discovery payload omits tracklists and private review details; private endpoints reject anonymous calls',async({request})=>{
 const response=await request.get('/api/sound-routes');expect(response.ok()).toBe(true);const {albums}=await response.json();expect(albums.length).toBeGreaterThan(1);
 for(const album of albums){expect(album).not.toHaveProperty('tracks');expect(album).not.toHaveProperty('reviews');expect(album).not.toHaveProperty('reviewer_email');expect(album).toHaveProperty('total_tracks');}
 for(const path of ['/api/sound-routes/me','/api/genres/audit'])expect((await request.get(path)).status()).toBe(401);
});
