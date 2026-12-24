import {test,expect} from '@playwright/test';
async function showDetails(page){const toggle=page.getByRole('button',{name:/Conexiones y discos de|Prepara tu descubrimiento/});if(await toggle.isVisible()&&await toggle.getAttribute('aria-expanded')==='false')await toggle.click();}

test.beforeEach(async({page})=>{await page.route('**/*',route=>['127.0.0.1','localhost'].includes(new URL(route.request().url()).hostname)?route.continue():route.abort());});
test('the viniloteca shows the complete genre collection, original records and a responsive discovery desk',async({page},info)=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));await page.goto('/gashapon',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('heading',{name:/Órbita.*Sonora/})).toBeVisible();await expect(page.getByRole('button',{name:'Descubrir un release',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Descubrir un release',exact:true})).toBeEnabled();
 const recordsFit=await page.locator('[aria-label="Vinilos conectados"]').evaluate(element=>{
  const frame=element.getBoundingClientRect();return [...element.querySelectorAll('button')].every(button=>{const record=button.getBoundingClientRect();return record.left>=frame.left-1&&record.right<=frame.right+1&&record.top>=frame.top-1&&record.bottom<=frame.bottom+1;});
 });expect(recordsFit).toBe(true);
 await expect(page.getByRole('button',{name:'Máquina',exact:true})).toHaveCount(0);
 await expect(page.locator('[data-genre-library] [data-genre-vinyl]')).toHaveCount(24);
 await page.locator('[data-genre-library]').scrollIntoViewIfNeeded();
 await expect.poll(()=>page.locator('[data-genre-library] [data-genre-vinyl] img').first().evaluate(image=>image.complete&&image.naturalWidth>0)).toBe(true);
 if(info.project.name==='desktop')await page.setViewportSize({width:1280,height:1200});
 await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`outputs/v12150/orbita-sonora-${info.project.name}.png`,fullPage:true});
 await page.screenshot({path:`outputs/v12150/hero-${info.project.name}.png`});
 const library=page.getByRole('region',{name:'Viniloteca de géneros',exact:true});
 await library.getByRole('searchbox',{name:'Buscar entre todos los géneros'}).fill('Rock');await library.getByRole('button',{name:'Explorar Rock',exact:true}).click();
 await expect(page.getByRole('complementary',{name:'Selección actual'})).toContainText('Rock');
 await library.scrollIntoViewIfNeeded();await page.screenshot({path:`outputs/v12150/library-${info.project.name}.png`});
 await page.screenshot({path:`outputs/v12150/selected-${info.project.name}.png`,fullPage:true});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
});
test('genre pagination reaches beyond the first page and searching resets it',async({page})=>{
 await page.goto('/gashapon');const library=page.getByRole('region',{name:'Viniloteca de géneros'});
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
  await page.goto('/gashapon?genero=rock&cruce=pop');
  await expect(page.getByRole('button',{name:'Ver detalles de Rock',exact:true})).toBeVisible();
  await showDetails(page);
  const desk=page.getByRole('region',{name:'Tu selección de géneros'});
  await expect(desk).toContainText('Rock × Pop');await expect(desk.getByRole('heading',{name:'Portada con muchos géneros'})).toBeVisible();
  await expect(desk.getByRole('heading',{name:'Rojo',exact:true})).toBeVisible();
  await expect(desk).toContainText('Cada disco conserva un solo género');
  await page.getByRole('button',{name:'Apertura rápida',exact:true}).click();await desk.getByRole('button',{name:'Descubrir un release',exact:true}).click();
  await expect(page.getByRole('dialog').getByRole('heading',{name:/^(Portada con muchos géneros|Rojo|Azul)$/})).toBeVisible();
 }finally{await request.delete('http://127.0.0.1:54329/__fixture/cover-metadata');await request.post('/api/catalog',{headers});}
});
test('unrepresented styles remain searchable and cannot produce a false genre recommendation',async({page})=>{
 await page.goto('/gashapon');const library=page.getByRole('region',{name:'Viniloteca de géneros'});
 await library.getByRole('searchbox',{name:'Buscar entre todos los géneros'}).fill('aak');
 await library.getByRole('button',{name:'Explorar Aak',exact:true}).click();
 await showDetails(page);const desk=page.getByRole('region',{name:'Tu selección de géneros'});await expect(desk).toContainText('Aún no hay releases etiquetados así');
 await expect(desk.getByRole('button',{name:'Descubrir un release',exact:true})).toBeDisabled();
 await expect(page.getByRole('complementary',{name:'Selección actual'})).toContainText('0 releases');
});
test('capsule preserves review flow and only loads the full selected release when requested',async({page})=>{
 const details=[];page.on('request',request=>{if(request.url().includes('/api/catalog?'))details.push(request.url());});
 await page.goto('/gashapon?genero=jazz',{waitUntil:'domcontentloaded'});expect(details).toEqual([]);
 await page.getByRole('button',{name:'Apertura rápida',exact:true}).click();await page.getByRole('button',{name:'Descubrir un release',exact:true}).click();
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
