import { test, expect } from '@playwright/test';

async function poolReviewer(page) {
 const user={id:'00000000-0000-4000-8000-000000000081',email:'member@example.test',user_metadata:{full_name:'Corpus'},app_metadata:{provider:'google'},aud:'authenticated',created_at:'2026-10-26T00:00:00Z'};
 await page.addInitScript(user=>{
  const payload=btoa(JSON.stringify({sub:user.id,exp:Math.floor(Date.now()/1000)+3600}));
  localStorage.setItem('sb-127-auth-token',JSON.stringify({access_token:`eyJhbGciOiJIUzI1NiJ9.${payload}.fixture-only`,refresh_token:'fixture-only',expires_at:Math.floor(Date.now()/1000)+3600,expires_in:3600,token_type:'bearer',user}));
 },user);
 await page.route('**/auth/v1/user',route=>route.fulfill({json:user}));
 await page.route('**/rest/v1/profiles*',route=>route.fulfill({json:{...user,name:'Corpus',role:'user'}}));
 return user;
}

for (const status of ['ACTIVO','GANADOR']) test(`a Pool member confirms an early review for ${status} without opening the Pool for others`,async({page})=>{
 await poolReviewer(page);
 let confirmed=false,confirmations=0;
 const pool={entry_id:'00000000-0000-4000-8000-000000000088',room_id:'00000000-0000-4000-8000-000000000082',room_name:'Sala de prueba',pool_name:'Escuchas en negro',status,reviews_enabled:false,review_scheduled_for:'2026-11-02',version:4,blocked:true,confirmed:false};
 const context=()=>({catalog_allowed:true,allowed:confirmed,requires_confirmation:true,pools:[{...pool,confirmed}]});
 await page.route('**/rest/v1/rpc/musiclub_review_context',route=>route.fulfill({json:context()}));
 await page.route('**/rest/v1/rpc/musiclub_can_review_album',route=>{expect(route.request().postDataJSON().p_album_id).toBe('00000000-0000-4000-8000-000000000001');return route.fulfill({json:confirmed});});
 await page.route('**/rest/v1/rpc/musiclub_confirm_pool_review',route=>{
  expect(route.request().postDataJSON().p_expected).toEqual([{entry_id:pool.entry_id,version:4}]);
  confirmed=true;confirmations++;return route.fulfill({json:context()});
 });
 await page.goto('/albumes/artista-de-prueba-azul');
 const cta=page.getByRole('button',{name:'Reseñar',exact:true});
 await expect(cta).toBeEnabled();
 if(status==='GANADOR') await expect(page.getByText('Fecha de reseña: 2 de noviembre de 2026',{exact:true})).toBeVisible();
 await cta.click();
 const dialog=page.getByRole('dialog',{name:'¿Reseñar antes de la apertura del Pool?'});
 await expect(dialog).toBeVisible();await expect(page.getByRole('heading',{name:'Escribir Reseña',exact:true})).toHaveCount(0);
 await dialog.getByRole('button',{name:'Esperar al Pool'}).click();expect(confirmations).toBe(0);
 await cta.click();await dialog.getByRole('button',{name:'Reseñar de todos modos'}).click();
 await expect(dialog).toHaveCount(0);await expect(page.getByRole('heading',{name:'Escribir Reseña',exact:true})).toBeVisible();
 expect(confirmations).toBe(1);expect(pool.reviews_enabled).toBe(false);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('the room owner schedules a winner review date without enabling reviews',async({page})=>{
 const user=await poolReviewer(page),roomId='00000000-0000-4000-8000-000000000082';
 let date=null,payload=null;
 await page.route('**/rest/v1/pool_rooms*',route=>route.fulfill({json:[{id:roomId,name:'Sala de prueba',description:'Room description',visibility:'public',owner_id:user.id,created_at:user.created_at}]}));
 await page.route('**/rest/v1/pool_room_members*',route=>route.fulfill({json:[{room_id:roomId}]}));
 await page.route('**/rest/v1/public_profiles*',route=>route.fulfill({json:[{id:user.id,name:'Corpus'}]}));
 await page.route('**/rest/v1/seasons*',route=>route.fulfill({json:[{id:'current',room_id:roomId,name:'Pool en negro',description:'Hidden pool description',is_active:true,is_open:false,season_number:1,appearance:{}}]}));
 await page.route('**/rest/v1/public_pool_entries*',route=>route.fulfill({json:[{id:'00000000-0000-4000-8000-000000000088',season_id:'current',album_id:'00000000-0000-4000-8000-000000000001',user_id:user.id,nominated_by:'Corpus',status:'GANADOR',reviews_enabled:false,review_scheduled_for:date}]}));
 await page.route('**/rest/v1/rpc/musiclub_schedule_pool_reviews',route=>{payload=route.request().postDataJSON();date=payload.p_date;return route.fulfill({json:true});});
 await page.goto('/pool');
 const card=page.getByRole('article').filter({hasText:'Pool en negro'});
 await expect(card.getByRole('heading',{name:'Pool en negro',exact:true})).toBeVisible();
 await expect(card.getByText('Azul',{exact:true})).toBeVisible();
 await expect(card.getByText('Hidden pool description',{exact:true})).toHaveCount(0);
 await expect(page.getByText('POOL MUSICAL · SALAS DE ESCUCHA',{exact:true})).toHaveCount(0);
 await card.getByRole('button',{name:'Ver sala',exact:true}).click();
 await expect(page.getByText('Dueño del Pool')).toContainText('Corpus');
 await page.getByLabel('Programar fecha de reseña',{exact:true}).fill('2026-11-02');
 await page.getByRole('button',{name:'Guardar fecha',exact:true}).click();
 await expect(page.getByText('Fecha de reseña: 2 de noviembre de 2026',{exact:true})).toBeVisible();
 expect(payload).toEqual({p_season_id:'current',p_album_id:'00000000-0000-4000-8000-000000000001',p_date:'2026-11-02'});
 await expect(page.getByRole('button',{name:'Habilitar Reviews',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test.beforeEach(async ({page})=>{
  // External links/data must not send tests to production, telemetry or mail providers.
  await page.route('**/*',route=>{
    const host=new URL(route.request().url()).hostname;
    return ['127.0.0.1','localhost'].includes(host)?route.continue():route.abort();
  });
});

test('Pool directory distinguishes public rooms, private invitations and an independent room view',async({page})=>{
  await page.goto('/pool');
  await expect(page.getByRole('heading',{name:/Cada sala.*Su propio Pool\./})).toBeVisible();
  await expect(page.getByRole('tab',{name:'Salas públicas',exact:true})).toHaveAttribute('aria-selected','true');
  await expect(page.getByRole('heading',{name:'Primera escucha',exact:true,level:2})).toBeVisible();
  await expect(page.getByText('Sala: Musiclub · Sala del club',{exact:true})).toHaveCount(0);
  await expect(page.getByText('Administras esta sala',{exact:true})).toHaveCount(0);
  await page.getByRole('tab',{name:'Mis salas',exact:true}).click();
  await expect(page.getByText('Aquí aparecerán las salas que crees o a las que te unas.')).toBeVisible();
  await page.getByRole('tab',{name:'Salas públicas',exact:true}).click();
  await page.getByRole('button',{name:'Ver sala',exact:true}).click();
  await expect(page).toHaveURL(/sala=00000000-0000-4000-8000-000000000000/);
  await expect(page.getByRole('heading',{name:'Primera escucha',exact:true})).toBeVisible();
  await expect(page.getByText('Inicia sesión y únete a esta sala para participar.')).toBeVisible();
  await expect(page.getByRole('button',{name:'Crear invitación',exact:true})).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByRole('button',{name:'Todas las salas',exact:true}).click();
  await page.goto('/pool?invitacion=00000000-0000-4000-8000-000000000099');
  await expect(page.getByRole('button',{name:'Iniciar sesión para aceptar',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Primera escucha',exact:true,level:1})).toHaveCount(0);
});

test('a member can create a private room and manage its Pool without becoming a site administrator',async({page})=>{
  const user={id:'00000000-0000-4000-8000-000000000081',email:'owner@example.test',user_metadata:{full_name:'Room owner'},app_metadata:{provider:'google'},aud:'authenticated',created_at:'2026-10-26T00:00:00Z'};
  const roomId='00000000-0000-4000-8000-000000000082';
  let created=null;
  await page.addInitScript(({user})=>{
    const payload=btoa(JSON.stringify({sub:user.id,exp:Math.floor(Date.now()/1000)+3600}));
    localStorage.setItem('sb-127-auth-token',JSON.stringify({access_token:`eyJhbGciOiJIUzI1NiJ9.${payload}.fixture-only`,refresh_token:'fixture-only',expires_at:Math.floor(Date.now()/1000)+3600,expires_in:3600,token_type:'bearer',user}));
  },{user});
  await page.route('**/auth/v1/user',route=>route.fulfill({json:user}));
  await page.route('**/rest/v1/profiles*',route=>route.fulfill({json:{...user,name:'Room owner',role:'user'}}));
  await page.route('**/rest/v1/pool_rooms*',route=>route.fulfill({json:created?[{id:roomId,name:created.p_name,description:created.p_description,visibility:created.p_visibility,owner_id:user.id,created_at:user.created_at}]:[]}));
  await page.route('**/rest/v1/pool_room_members*',route=>route.fulfill({json:created?[{room_id:roomId}]:[]}));
  await page.route('**/rest/v1/seasons*',route=>route.fulfill({json:[{id:'private-season',room_id:roomId,name:'Primera escucha',description:'Test room',is_active:true,is_open:false,season_number:1,appearance:{}}]}));
  await page.route('**/rest/v1/rpc/musiclub_create_pool_room',route=>{created=route.request().postDataJSON();return route.fulfill({json:roomId});});
  await page.goto('/pool');
  await page.getByRole('button',{name:'＋ Crear una sala',exact:true}).click();
  const dialog=page.getByRole('dialog',{name:'Crea tu sala de escucha'});
  await dialog.getByLabel('Nombre',{exact:true}).fill('Domingos de escucha');
  await dialog.getByLabel('¿Qué van a escuchar juntos?',{exact:true}).fill('Un disco entre amistades');
  await dialog.getByRole('radio',{name:/Privada/}).check();
  await dialog.getByRole('button',{name:'Crear sala',exact:true}).click();
  await expect(page).toHaveURL(new RegExp(`sala=${roomId}`));
  expect(created).toEqual({p_name:'Domingos de escucha',p_description:'Un disco entre amistades',p_visibility:'private'});
  await expect(page.getByRole('region',{name:'Pool activo',exact:true})).toContainText('Primera escucha');
  await expect(page.getByRole('button',{name:'Crear invitación',exact:true})).toBeVisible();
  await page.getByText('Administrar Pool · control manual',{exact:true}).click();
  await expect(page.getByRole('button',{name:'Abrir propuestas para todos',exact:true})).toBeVisible();
  await expect(page.getByRole('region',{name:'Pool activo',exact:true})).toContainText('Sala privada');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Portadas stays on the selected release through scoring, tags, museum and navigation',async({page})=>{
  await page.goto('/portadas');
  const title=page.getByRole('heading',{level:2});
  await expect(title).toHaveText(/Azul|Rojo|Verde/);
  const original=await title.innerText();
  for(const score of ['7','9','6','8']) {
    await page.getByRole('button',{name:score,exact:true}).click();
    await expect(title).toHaveText(original);
    await page.waitForTimeout(300);
    await expect(title).toHaveText(original);
  }
  await page.getByRole('button',{name:'Fotografía',exact:true}).click();
  await expect(title).toHaveText(original);
  await page.getByRole('button',{name:'Modo Museo',exact:true}).click();
  await expect(page.getByRole('button',{name:'Cerrar Modo Museo'})).toBeVisible();
  await expect(title).toHaveText(original);
  await page.getByRole('button',{name:'Cerrar Modo Museo'}).click();
  await page.getByRole('button',{name:'Siguiente →',exact:true}).click();
  await expect(title).not.toHaveText(original);
  await page.getByRole('button',{name:'← Anterior',exact:true}).click();
  await expect(title).toHaveText(original);
  await expect(page.getByRole('link',{name:'Ver en Musiclub →'})).toHaveAttribute('href',/\/albumes\/artista-de-prueba-/);
});

test('direct release links select the requested cover and search remains stable',async({page})=>{
  await page.goto('/portadas?id=00000000-0000-4000-8000-000000000002');
  await expect(page.getByRole('heading',{level:2})).toHaveText('Rojo');
  await page.locator('input[type="text"]').fill('Rojo');
  await page.getByRole('button',{name:'9',exact:true}).click();
  await expect(page.getByRole('heading',{level:2})).toHaveText('Rojo');
  await page.locator('input[type="text"]').fill('no existe');
  await expect(page.getByRole('heading',{name:'¡No hay portadas en este filtro!'})).toBeVisible();
});

test('catalogue search returns club releases with genre icons and an accessible release link',async({page})=>{
  await page.goto('/catalogo?q=Azul&tab=releases');
  await expect(page.getByRole('textbox',{name:'Buscar álbum, artista o curador en el catálogo'})).toHaveValue('Azul');
  await expect(page.getByRole('heading',{name:'Azul',exact:true})).toBeVisible();
  await expect(page.locator('[data-release-genres]').filter({has:page.locator('[title="Pop"]')}).first()).toBeVisible();
  await expect(page.getByRole('link',{name:'Azul',exact:true}).first()).toHaveAttribute('href','/albumes/artista-de-prueba-azul');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('collection responses stay lightweight while release details retain tracks and reviews',async({page})=>{
 const collection=await (await page.request.get('/api/catalog?view=collection')).json();
 expect(collection.albums.length).toBeGreaterThan(0);
 for(const album of collection.albums) {expect(album).not.toHaveProperty('tracks');expect(album).not.toHaveProperty('reviews');expect(album).not.toHaveProperty('track_stats');}
 const detail=await (await page.request.get('/api/catalog?slug=artista-de-prueba-azul')).json();
 expect(detail.tracks.length).toBeGreaterThan(0);expect(detail.reviews.length).toBe(2);
 const badge=await page.request.get('/genres/badges/v1/pop.svg');
 expect(badge.ok()).toBe(true);expect(badge.headers()['cache-control']).toContain('immutable');
 expect(await badge.text()).not.toMatch(/<image|href=/);
});

test('a slow discovery panel cannot delay the catalogue or upcoming releases',async({page})=>{
 let releasePanel;
 const waiting=new Promise(resolve=>{releasePanel=resolve;});
 await page.route('**/api/trending?type=weekly*',async route=>{await waiting;await route.fulfill({json:{success:true,releases:[{id:'weekly-fixture',album_name:'Weekly pick',artist_name:'Fixture',image_url:'/musiclub_logo.png',genres:['Pop']}]}});});
 try {
  await page.goto('/catalogo');
  await page.getByRole('button',{name:'Todo el catálogo',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Explorador de Catálogo y Colección',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Próximos estrenos',exact:true}).click();
  await expect(page.getByRole('link',{name:'Estreno oficial',exact:true})).toBeVisible();
 } finally {releasePanel();}
});

test('decorative vinyl pauses offscreen, resumes onscreen and respects reduced motion',async({page})=>{
 await page.goto('/catalogo');
 const vinyl=page.locator('[data-catalog-hero]').filter({visible:true}).locator('[data-musiclub-vinyl]');
 await expect(vinyl).toHaveAttribute('data-motion-visible','true');
 await expect(vinyl.locator('g').first()).toHaveCSS('animation-play-state','running');
 await page.locator('footer').scrollIntoViewIfNeeded();
 await expect(vinyl).toHaveAttribute('data-motion-visible','false');
 await expect(vinyl.locator('g').first()).toHaveCSS('animation-play-state','paused');
 await page.getByRole('heading',{name:'Catálogo Musical',exact:true}).scrollIntoViewIfNeeded();
 await expect(vinyl).toHaveAttribute('data-motion-visible','true');
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(vinyl.locator('g').first()).toHaveCSS('animation-name','none');
});

test('focusing a release prepares its route without loading every catalogue link',async({page})=>{
 await page.goto('/catalogo?q=Azul');
 const release=page.getByRole('link',{name:'Azul',exact:true}).first();
 const prepared=page.waitForRequest(request=>request.url().includes('/albumes/artista-de-prueba-azul') && request.headers()['next-router-prefetch']==='1');
 await release.focus();
 await prepared;
 await release.click();
 await expect(page.getByRole('heading',{name:'Azul',exact:true}).first()).toBeVisible();
});

test('slow release navigation retains the catalogue and header instead of replacing them with a loading screen',async({page})=>{
 await page.goto('/catalogo?q=Azul');
 await expect(page.getByRole('heading',{name:'Catálogo Musical',exact:true})).toBeVisible();
 let release;const gate=new Promise(resolve=>{release=resolve;});
 await page.route('**/albumes/artista-de-prueba-azul*',async route=>{await gate;await route.continue();});
 await page.getByRole('link',{name:'Azul',exact:true}).first().click();
 await expect(page.locator('[data-navigation-progress]')).toBeVisible();
 await expect(page.getByRole('heading',{name:'Catálogo Musical',exact:true})).toBeVisible();
 await expect(page.getByRole('banner')).toBeVisible();
 await expect(page.getByRole('region',{name:'Contenido en preparación',exact:true})).toHaveCount(0);
 await page.screenshot({path:'outputs/v11-1-11-navigation-'+test.info().project.name+'.png'});
 release();await expect(page.getByRole('heading',{name:'Azul',exact:true}).first()).toBeVisible();
 await expect(page.locator('[data-navigation-progress]')).toHaveCount(0);
});

test('editorial selections change banners and retain real release links without overflowing',async({page})=>{
  await page.clock.install();
  await page.goto('/');
  const section=page.locator('section').filter({has:page.getByRole('heading',{name:'En el radar.',exact:true})});
  await section.scrollIntoViewIfNeeded();
  await expect(section.getByRole('link',{name:'Descubrir Popstar de Tinashe'})).toHaveAttribute('href','/albumes/tinashe-popstar');
  await section.getByRole('button',{name:'Mostrar Próximo Estreno'}).click();
  await expect(section.getByRole('link',{name:'Descubrir wor$t man in america de Slayyyter'})).toHaveAttribute('href','/albumes/slayyyter-wor-t-girl-in-america-wor-t-man-in-america');
  await expect(section.getByRole('link',{name:'Ver el release wor$t man in america'})).toHaveAttribute('href','/albumes/slayyyter-wor-t-girl-in-america-wor-t-man-in-america');
  await section.getByRole('button',{name:'Mostrar Release Underground'}).click();
  await expect(section.getByRole('link',{name:'Descubrir House of LION BABE de LION BABE'})).toHaveAttribute('href','/albumes/lion-babe-house-of-lion-babe');
  await expect(section.locator('img')).toHaveJSProperty('naturalWidth',1600);
  await expect(section.locator('img')).toHaveAttribute('src',/lion-babe-house-canva-v3/);
  await expect(section.getByRole('tab')).toHaveCount(0);
  await expect(section).not.toContainText('SELECCIÓN DE LOS ADMINS');
  await expect(section).not.toContainText('Tres miradas');
  await expect(section).not.toContainText('MunRis');
  await expect(section.getByRole('button',{name:/Release siguiente|Release anterior|Pausar carrusel|Reanudar carrusel/})).toHaveCount(0);
  const progress=section.getByRole('progressbar',{name:'Tiempo para la siguiente diapositiva',exact:true});
  await expect(progress).toBeVisible();
  // Wait for the observer/effect to start the timer before advancing its full cycle.
  await expect(async()=>{
    await page.clock.runFor(200);
    expect(Number(await progress.getAttribute('aria-valuenow'))).toBeGreaterThan(0);
  }).toPass({timeout:5000});
  await page.clock.runFor(7200);
  await expect(section.getByRole('link',{name:'Descubrir Popstar de Tinashe'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('catalogue searches Musiclub first and renders Spotify-only fallback without creating albums',async({page})=>{
  let searches=0,inserts=0;
  await page.route('**/api/spotify?*',route=>{
    const path=new URL(route.request().url()).searchParams.get('path') || '';
    if(!path.startsWith('/v1/search'))return route.fulfill({status:503,json:{error:'No detail fixture'}});
    const query = new URL(path,'https://api.spotify.com').searchParams.get('q');
    if (!['Azul','Órbita lejana'].includes(query)) return route.fulfill({json:{albums:{items:[],next:null},artists:{items:[]},tracks:{items:[]}}});
    searches++;
    return route.fulfill({json:{albums:{items:[{id:'1234567890123456789012',name:'Órbita lejana',artists:[{name:'Nuevo Artista'}],images:[{url:'/musiclub_logo.png'}],release_date:'2026-10-01',total_tracks:11,album_type:'album',external_urls:{spotify:'https://open.spotify.com/album/1234567890123456789012'}}],next:null}}});
  });
  page.on('request',request=>{if(request.method()==='POST'&&request.url().includes('/rest/v1/albums'))inserts++;});
  await page.goto('/catalogo?q=Azul&tab=releases');
  await expect(page.getByRole('heading',{name:'Azul',exact:true})).toBeVisible();
  await page.waitForTimeout(650);expect(searches).toBe(0);
  await page.getByRole('textbox',{name:'Buscar álbum, artista o curador en el catálogo'}).fill('Órbita lejana');
  await expect(page.getByRole('status').filter({hasText:'Resultados de Spotify'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Órbita lejana',exact:true})).toBeVisible();
  expect(searches).toBeGreaterThan(0);
  await expect(page.getByRole('link',{name:'Abrir Órbita lejana en Spotify',exact:true})).toHaveAttribute('href','https://open.spotify.com/album/1234567890123456789012');
  await page.locator('button').filter({hasText:'Ver Álbum en Musiclub'}).click();
  await expect(page.getByRole('button',{name:/Google/})).toBeVisible();
  expect(inserts).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Spotify search failures offer retry and never silently switch providers',async({page})=>{
  await page.route('**/api/spotify?*',route=>route.fulfill({status:503,json:{error:'Unavailable'}}));
  await page.goto('/catalogo?q=Release%20desconocido&tab=releases');
  await expect(page.getByRole('alert').filter({hasText:'No pudimos consultar Spotify'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Reintentar búsqueda',exact:true})).toBeVisible();
});

test('anonymous ratings ask for a session without publishing a community vote',async({page})=>{
  const writes=[];
  page.on('request',request=>{if(request.method()==='POST'&&request.url().includes('/rest/v1/cover_ratings'))writes.push(request.url());});
  await page.goto('/portadas');
  await expect(page.getByRole('heading',{level:2})).toHaveText(/Azul|Rojo|Verde/);
  await page.getByRole('button',{name:'Guardar Calificación de Portada'}).click();
  await expect(page.getByRole('button',{name:/Google/})).toBeVisible();
  expect(writes).toHaveLength(0);
});

test('the genre vinyl selection updates the board and genre-page link together',async({page})=>{
  await page.goto('/orbita-sonora/archivo');
  await page.getByRole('button',{name:'Abrir géneros',exact:true}).click();
  const library=page.getByRole('region',{name:'Viniloteca de géneros'});
  await library.getByRole('searchbox').fill('rock');
  await library.getByRole('button',{name:'Explorar Rock',exact:true}).click();
  await expect(page.locator('[data-current-genre]')).toContainText('Rock');
  await expect(page.getByRole('button',{name:'Descubrir un release',exact:true})).toBeEnabled();
  await page.getByRole('button',{name:'Abrir ajustes',exact:true}).click();
  await expect(page.getByRole('link',{name:'Ver la página de Rock',exact:true})).toHaveAttribute('href','/generos/rock');

});

test('artist pages preserve club discography and review badges',async({page})=>{
  await page.goto('/artista/artista-de-prueba');
  await expect(page.getByRole('heading',{name:'Artista de Prueba',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Discografía',exact:false})).toBeVisible();
  await expect(page.getByText('Edición compartida oficial',{exact:true})).toBeVisible();
  await expect(page.getByText('Sólo Apple sin verificar',{exact:true})).toHaveCount(0);
  await expect(page.getByText('Catálogo guardado en Musiclub',{exact:false})).toHaveCount(0);
  await expect(page.getByText('EN MUSICLUB',{exact:true}).first()).toBeVisible();
  await expect(page.getByRole('heading',{name:'Azul',exact:true})).toBeVisible();
});

test('a closed Pool keeps proposals disabled without creating entries',async({page})=>{
  await page.goto('/pool?sala=00000000-0000-4000-8000-000000000000');
  const hero = page.getByRole('region',{name:'Pool activo',exact:true});
  await expect(hero.getByRole('heading',{level:1})).toBeVisible();
  await expect(hero.getByRole('heading',{level:1})).toHaveCount(1);
  await expect(hero.getByRole('button',{name:'Propuestas cerradas',exact:true})).toBeDisabled();
});

test('unavailable cover votes produce a visible error instead of a fake saved total',async({page})=>{
  await page.route('**/rest/v1/public_cover_ratings*',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'Fixture unavailable'})}));
  await page.goto('/portadas');
  await expect(page.getByRole('alert').filter({hasText:'No pudimos cargar las calificaciones de portadas'})).toBeVisible();
});


test('global search opens an existing release through its artist-qualified URL',async({page})=>{
  await page.goto('/portadas');
  await page.getByRole('button',{name:'Buscar álbum',exact:true}).click();
  await page.getByPlaceholder(/Escribe el.*álbum o artista/).fill('Azul');
  // Wait for the actual search result, not Portadas' underlying album title.
  await page.locator('p.music-title').filter({hasText:/^Azul$/}).click();
  await expect(page).toHaveURL(/\/albumes\/artista-de-prueba-azul$/);
  await expect(page.getByRole('heading',{name:'Azul',level:1,exact:true})).toBeVisible();
});


test('opening a remote release without a session requests login before any album insert',async({page})=>{
  let inserts=0;
  page.on('request',request=>{if(request.method()==='POST'&&request.url().includes('/rest/v1/albums'))inserts++;});
  await page.route('https://api.deezer.com/**',route=>{
    const url=new URL(route.request().url());
    const callback=url.searchParams.get('callback');
    const data={data:[{id:987654,title:'Azul (Deluxe)',artist:{name:'Artista de Prueba'},nb_tracks:12,record_type:'album'}]};
    return route.fulfill({contentType:'application/javascript',body:`${callback}(${JSON.stringify(data)})`});
  });
  await page.goto('/portadas');
  await page.getByRole('button',{name:'Buscar álbum',exact:true}).click();
  await page.getByPlaceholder(/Escribe el.*álbum o artista/).fill('Azul');
  await page.getByText('Azul (Deluxe)',{exact:true}).click();
  await expect(page.getByRole('button',{name:/Google/})).toBeVisible();
  expect(inserts).toBe(0);
});


test('a release added after the public catalogue cache was warmed opens immediately',async({page})=>{
  await page.goto('/catalogo');
  const response=await page.request.post('http://127.0.0.1:54329/__fixture/add-release');
  expect(response.ok()).toBe(true);
  await page.goto('/albumes/artista-de-prueba-violeta-deluxe');
  await expect(page.getByRole('heading',{name:'Violeta (Deluxe)',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Pista Fuera de Órbita'})).toHaveCount(0);
});


test('artists with only an upcoming release open immediately from local metadata',async({page})=>{
  await page.goto('/artista/artista-proximo');
  await expect(page.getByRole('heading',{name:'Artista Próximo',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Estreno oficial',exact:true})).toBeVisible();
});


test('compact mobile pages keep navigation, filters and primary content within the viewport',async({page},testInfo)=>{
 test.skip(testInfo.project.name!=='mobile','Mobile layout audit');
 await page.setViewportSize({width:360,height:800});
 for(const [path,name] of [['/catalogo','catalogue'],['/artista/artista-de-prueba','artist'],['/orbita-sonora/archivo','gashapon'],['/pool','pool']]) {
  await page.goto(path);
  await expect(page.locator('h1').first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByRole('button',{name:'Abrir menú de navegación',exact:true}).click();
  await expect(page.getByRole('link',{name:/Catálogo/}).filter({visible:true}).first()).toBeVisible();
  await page.getByRole('button',{name:'Cerrar menú de navegación',exact:true}).click();
  await page.screenshot({path:testInfo.outputPath(`${name}-mobile.png`),fullPage:true});
 }
});


test('historical listening-variant links open one canonical release without losing their reviews',async({page})=>{
 const response=await page.request.get('/api/catalog?slug=artista-de-prueba-azul-clean');
 const album=await response.json();
 expect(album.review_count).toBe(2);
 expect(album.reviews.map(review=>review.id)).toContain('clean-variant-review');
 await page.goto('/albumes/artista-de-prueba-azul-clean');
 await expect(page).toHaveURL(/\/albumes\/artista-de-prueba-azul$/);
 await expect(page.getByRole('heading',{name:'Azul',exact:true}).first()).toBeVisible();
 // Assert the preserved comment, independent of its typographic quotation marks.
 await expect(page.locator('[data-review-comment="written"]').filter({hasText:'Reseña de la variante limpia.'})).toBeVisible();
 await page.goto('/artista/artista-de-prueba');
 await expect(page.getByRole('heading',{name:'Azul',exact:true})).toHaveCount(1);
 await expect(page.getByRole('heading',{name:'Azul (Clean)',exact:true})).toHaveCount(0);
});


test('Pool discovery keeps genre filters inside the selected season and accepts original edition IDs', async ({page}) => {
  await page.route('**/rest/v1/rpc/musiclub_read_pool_season',route=>route.fulfill({json:true}));
  await page.route('**/rest/v1/public_pool_entries*', route => route.fulfill({contentType:'application/json',body:JSON.stringify([
    {album_id:'clean-variant-fixture',status:'GRADUADO'},
    {album_id:'00000000-0000-4000-8000-000000000002',status:'ACTIVO'},
  ])}));
  await page.goto('/orbita-sonora/archivo?pool=temporada-1');
  await expect(page.getByText('Releases del Pool',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Abrir ajustes',exact:true}).click();
  await expect(page.getByRole('button',{name:'Todos los Releases',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Cerrar ajustes',exact:true}).click();
  await page.getByRole('button',{name:'Abrir géneros',exact:true}).click();
  const library=page.getByRole('region',{name:'Viniloteca de géneros'});
  await library.getByRole('searchbox').fill('pop');
  await library.getByRole('button',{name:'Explorar Pop',exact:true}).click();
  await expect(page.locator('[data-current-genre]')).toContainText('1 release');
  await page.getByRole('link',{name:'Explorar catálogo completo',exact:true}).click();
  await expect(page).toHaveURL(/\/orbita-sonora\/archivo$/);
  await expect(page.getByText('Releases del Pool',{exact:true})).toHaveCount(0);
});


test('publisher verification and contact pages are public while pending releases stay out of search', async ({page}) => {
  const ads = await page.request.get('/ads.txt');
  expect(ads.ok()).toBe(true);
  expect((await ads.text()).trim()).toBe('google.com, pub-3995824345173266, DIRECT, f08c47fec0942fa0');
  await page.goto('/contacto');
  await expect(page.getByRole('heading',{name:'Hablemos de Musiclub',exact:true})).toBeVisible();
  await expect(page.getByRole('link',{name:'musiclub.org@gmail.com',exact:true})).toHaveAttribute('href','mailto:musiclub.org@gmail.com');
  const pending = await page.request.get('/albumes/artista-proximo-estreno-oficial');
  const html = await pending.text();
  expect(html).toMatch(/name="robots" content="noindex, follow"/);
  expect(html).toContain('name="google-adsense-account" content="ca-pub-3995824345173266"');
  expect(html).not.toMatch(/src="https:\/\/pagead2\.googlesyndication\.com/);
});

test('genre viewer keeps its center fixed, resumes rotation and controls speed', async ({page},testInfo) => {
  await page.goto('/generos/pop');
  const trigger=page.getByRole('button',{name:'Ampliar vinilo de Pop',exact:true});
  await trigger.click();
  const viewer=page.getByRole('dialog',{name:'Pop',exact:true});
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole('button',{name:'Cerrar vinilo ampliado'})).toBeFocused();
  await viewer.getByRole('button',{name:'Restablecer',exact:true}).click();
  const record=viewer.locator('[data-interactive-vinyl]');
  const surface=viewer.getByRole('group',{name:'Vinilo interactivo de Pop',exact:true});
  const artwork=record.locator('svg');
  const bounds=await artwork.boundingBox(),stageBounds=await surface.boundingBox();
  expect(bounds.width).toBeLessThan(stageBounds.width);
  expect(bounds.height).toBeLessThan(stageBounds.height);
  const label=artwork.locator('image').nth(1),centerBefore=await label.boundingBox();
  await expect(label).toHaveCSS('transform','none');
  await expect(record).toHaveCSS('transform','none');
  await expect(surface).not.toHaveAttribute('aria-keyshortcuts',/Arrow/);
  await expect(viewer.getByRole('slider',{name:'Zoom del vinilo'})).toHaveCount(0);
  await expect(viewer.getByRole('button',{name:/Pausar giro|Girar solo/})).toHaveCount(0);
  await viewer.getByRole('button',{name:'Aumentar velocidad',exact:true}).click();
  await expect(viewer.getByLabel('Velocidad de giro',{exact:true})).toHaveText('1.25×');
  await viewer.getByRole('slider',{name:'Velocidad del vinilo',exact:true}).press('End');
  await expect(viewer.getByLabel('Velocidad de giro',{exact:true})).toHaveText('3×');
  await viewer.getByRole('button',{name:'Restablecer',exact:true}).click();
  await expect(viewer.getByLabel('Velocidad de giro',{exact:true})).toHaveText('1×');
  if(testInfo.project.name==='desktop') {
    const box=await surface.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2,r=Math.min(box.width,box.height)*.3;
    await page.mouse.move(x,y-r);await page.mouse.down();await page.mouse.move(x+r,y,{steps:10});await page.mouse.up();
    // Let the release inertia settle, then verify the automatic rotation continues.
    await page.waitForTimeout(3500);
  }
  const initial=await record.getAttribute('style');
  await expect.poll(()=>record.getAttribute('style')).not.toBe(initial);
  await expect(artwork.locator('image').first()).not.toHaveCSS('transform','none');
  const centerAfter=await label.boundingBox();
  for(const key of ['x','y','width','height'])expect(centerAfter[key]).toBeCloseTo(centerBefore[key],1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:testInfo.outputPath('genre-vinyl-viewer.png')});
  await surface.press('Escape');
  await expect(viewer).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(viewer).toBeVisible();
  await viewer.getByRole('button',{name:'Cerrar vinilo ampliado'}).click();
  await expect(trigger).toBeFocused();
});

test('genre viewer uses a gentle initial speed with reduced motion and never stops automatically', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/generos/metal');
  await page.getByRole('button',{name:'Ampliar vinilo de Metal',exact:true}).click();
  const viewer=page.getByRole('dialog',{name:'Metal',exact:true});
  await expect(viewer.getByRole('slider',{name:'Velocidad del vinilo',exact:true})).toHaveValue('25');
  const record=viewer.locator('[data-interactive-vinyl]'),initial=await record.getAttribute('style');
  await expect.poll(()=>record.getAttribute('style')).not.toBe(initial);
  await viewer.getByRole('button',{name:'Cerrar vinilo ampliado'}).click();
});


test('home shows the newest reviews from three distinct people while the full feed retains every review',async({page})=>{
  await page.goto('/');
  const section=page.locator('section').filter({has:page.getByRole('heading',{name:'La Voz de la Comunidad',exact:true})});
  const releaseLinks=section.getByRole('link',{name:'Ver lanzamiento →',exact:true});
  await expect(releaseLinks).toHaveCount(3);
  const expected=['/albumes/artista-de-prueba-verde','/albumes/artista-de-prueba-rojo','/albumes/artista-de-prueba-azul'];
  for(let i=0;i<3;i++)await expect(releaseLinks.nth(i)).toHaveAttribute('href',expected[i]);
  await expect(section.getByText('Miembro de Prueba',{exact:true})).toHaveCount(1);
  await expect(section.getByText('Otra persona actual',{exact:true})).toHaveCount(1);
  await expect(section.getByText('Otra persona',{exact:true})).toHaveCount(1);
  await expect(section).toContainText('Calificó y puntuó este lanzamiento en la comunidad.');
  await page.goto('/reviews');
  // The review list uses the same canonical release links and preserves descending dates.
  await expect(page.locator('h4').nth(0)).toHaveText('Verde');
  await expect(page.locator('h4').nth(1)).toHaveText('Rojo');
  await expect(page.locator('h4').nth(2)).toHaveText('Azul');
});

test('an artist discovered through a lower-case URL keeps official capitalization',async({page})=>{
  await page.goto('/artista/the-weeknd');
  await expect(page.getByRole('heading',{name:'The Weeknd',exact:true})).toBeVisible();
  await expect(page).toHaveTitle(/^The Weeknd/);
});


test('a member edits their existing Pool capsule at full capacity and sees current profile names', async ({page}) => {
 const member={id:'00000000-0000-4000-8000-000000000099',name:'Nombre actual',email:'member@example.test',role:'user'};
 const entry={id:'00000000-0000-4000-8000-000000000088',season_id:'current',album_id:'00000000-0000-4000-8000-000000000001',user_id:member.id,nominated_by:'Old Google name',note:'Original note',status:'ACTIVO',reviews_enabled:false,created_at:'2025-01-01T00:00:00Z'};
 // This is a synthetic local-only Auth session; no real credential or production service is used.
 const expiresAt=Math.floor(Date.now()/1000)+3600;
 const authUser={id:member.id,email:member.email,role:'authenticated',app_metadata:{provider:'google'},user_metadata:{name:member.name}};
 const token=['eyJhbGciOiJIUzI1NiJ9',Buffer.from(JSON.stringify({sub:member.id,exp:expiresAt,role:'authenticated'})).toString('base64url'),'fixture'].join('.');
 await page.addInitScript(({user,session})=>{
  localStorage.setItem('maquina_musical_user',JSON.stringify(user));
  localStorage.setItem('sb-127-auth-token',JSON.stringify(session));
 },{user:member,session:{access_token:token,refresh_token:'local-fixture',expires_at:expiresAt,expires_in:3600,token_type:'bearer',user:authUser}});
 await page.route('**/rest/v1/profiles*',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({...member,avatar_url:null})}));
 await page.route('**/rest/v1/pool_room_members*',route=>route.fulfill({json:[{room_id:'00000000-0000-4000-8000-000000000000'}]}));
 await page.route('**/rest/v1/seasons*',route=>route.fulfill({contentType:'application/json',body:JSON.stringify([{id:'current',room_id:'00000000-0000-4000-8000-000000000000',name:'Fixture Pool',season_number:2,is_active:true,is_open:true,max_releases:1,start_date:'2025-01-01'}])}));
 await page.route('**/rest/v1/public_pool_entries*',route=>route.fulfill({contentType:'application/json',body:JSON.stringify([entry])}));
 await page.route('**/rest/v1/public_profiles*',route=>route.fulfill({contentType:'application/json',body:JSON.stringify([{id:member.id,name:member.name,avatar_url:null}])}));
 let edited=null,nominations=0;
 await page.route('**/rest/v1/rpc/musiclub_nominate_pool_release',route=>{nominations++;return route.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:'Unexpected new nomination'})});});
 await page.route('**/rest/v1/rpc/musiclub_edit_pool_release',route=>{
  edited=route.request().postDataJSON(); entry.note=edited.p_note;
  return route.fulfill({contentType:'application/json',body:JSON.stringify({success:true,entryId:entry.id,albumId:entry.album_id})});
 });
 await page.goto('/pool?sala=00000000-0000-4000-8000-000000000000');
 const hero=page.getByRole('region',{name:'Pool activo',exact:true});
 await expect(hero).toContainText('Cupo completo');
 await expect(page.getByText('Por: Nombre actual',{exact:true})).toBeVisible();
 await expect(page.getByText('Por: Old Google name',{exact:true})).toHaveCount(0);
 await hero.getByRole('button',{name:'Editar mi cápsula',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Editar mi cápsula',exact:true});
 await expect(dialog.getByRole('heading',{name:'Azul',exact:true})).toBeVisible();
 await expect(dialog.locator('textarea')).toHaveValue('Original note');
 await dialog.locator('textarea').fill('Updated note');
 await dialog.getByRole('button',{name:'Guardar cambios',exact:true}).click();
 await expect(dialog.getByRole('button',{name:'Volver al Pool',exact:true})).toBeVisible();
 expect(edited.p_entry_id).toBe(entry.id); expect(edited.p_note).toBe('Updated note'); expect(nominations).toBe(0);
 await dialog.getByRole('button',{name:'Volver al Pool',exact:true}).click();
 await hero.getByRole('button',{name:'Editar mi cápsula',exact:true}).click();
 await expect(page.getByRole('dialog').locator('textarea')).toHaveValue('Updated note');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});


test('a cached admin profile cannot keep an expired or missing session signed in', async ({page}) => {
 await page.addInitScript(()=>localStorage.setItem('maquina_musical_user',JSON.stringify({id:'stale',email:'stale@example.test',name:'Stale admin',role:'admin'})));
 await page.goto('/admin');
 await expect(page.getByText('Acceso denegado',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>localStorage.getItem('maquina_musical_user'))).toBeNull();
});


test('FAQ answers link to the interactive tour and old listening articles stay available',async({page})=>{
 await page.goto('/faq');
 const question=page.getByRole('button',{name:/¿Dónde puedo consultar la fórmula de las notas/});
 await question.click();
 await expect(question).toHaveAttribute('aria-expanded','true');
 await page.getByRole('link',{name:'Ver el ejemplo en la guía interactiva →',exact:true}).click();
 await expect(page).toHaveURL(/\/guias#resenas$/);
 await expect(page.getByRole('heading',{name:'Calificar y publicar una reseña',exact:true})).toBeVisible();
 await page.goto('/guias/como-calificamos');
 await expect(page.getByRole('heading',{name:'Cómo se calcula una calificación en Musiclub',exact:true})).toBeVisible();
 await expect(page.locator('footer').getByRole('link',{name:'Preguntas frecuentes',exact:true})).toHaveAttribute('href','/faq');
 await expect(page.locator('footer').getByRole('link',{name:'Guía de Musiclub',exact:true})).toHaveAttribute('href','/guias');
 await page.goto('/guias');
 await expect(page.getByRole('link',{name:'Tengo una duda',exact:true})).toHaveAttribute('href','/faq');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});


test('the sign-in dialog uses the Musiclub note artwork', async ({page}) => {
 await page.goto('/');
 await page.getByRole('button',{name:'Iniciar sesión',exact:true}).click();
 await expect(page.getByRole('dialog').getByRole('img',{name:'Nota musical de Musiclub',exact:true})).toHaveAttribute('src','/musiclub_logo_corchea.png');
 await page.keyboard.press('Escape');
 await expect(page.getByRole('dialog')).toHaveCount(0);
});
