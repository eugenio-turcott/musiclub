import {test,expect} from '@playwright/test';
import {communityAccount} from './community-session.mjs';
const canonical='/albumes/slayyyter-wor-t-girl-in-america-wor-t-man-in-america';
const invalidate=request=>request.post('/api/catalog',{headers:{Authorization:'Bearer annual-fixture-admin'}});
test('catalogue keeps the larger card, preserves both reviews and resolves weekly Slayyyter to 23 tracks',async({page,request})=>{
 await request.post('http://127.0.0.1:54329/__fixture/discovery-editions');expect((await invalidate(request)).ok()).toBe(true);
 try{
  const catalog=await (await request.get('/api/catalog')).json();expect(catalog.reviews.filter(r=>r.id.startsWith('discovery-review-'))).toHaveLength(3);
  const weekly=await (await request.get('/api/trending?type=weekly')).json();const entry=weekly.releases.find(r=>r.artist_name==='Slayyyter');expect(entry.total_tracks).toBe(23);expect(entry.album_name).toBe('WOR$T GIRL IN AMERICA / wor$t man in america');expect(entry.trending_rank).toBe(3);
  await page.goto('/catalogo');const trendingCard=page.locator('[data-trending-release]').filter({hasText:'WOR$T GIRL IN AMERICA / wor$t man in america'});
  await expect(trendingCard).toHaveCount(1);await expect(trendingCard).toContainText('23 tracks');await expect(trendingCard.getByRole('link',{name:/Ver release/})).toHaveAttribute('href',canonical);
  await page.getByRole('button',{name:'Todo el catálogo',exact:true}).click();
  const duplicates=page.locator('[data-catalog-release]').filter({hasText:'Release compartido'});await expect(duplicates).toHaveCount(1);await expect(duplicates).toHaveAttribute('data-catalog-release','00000000-0000-4000-8000-000000000062');
  const collection=await (await request.get('/api/catalog?view=collection')).json();expect(collection.albums.find(a=>a.id==='00000000-0000-4000-8000-000000000062').total_tracks).toBe(2);
  const after=await (await request.get('/api/catalog')).json();expect(after.reviews.filter(r=>r.id.startsWith('discovery-review-'))).toHaveLength(3);
 }finally{await request.delete('http://127.0.0.1:54329/__fixture/discovery-editions');await invalidate(request);}
});

test('header search selects a larger remote edition without assigning the smaller club review to it',async({page})=>{
 await communityAccount(page);
 await page.route('**/api/catalog?view=collection',route=>route.fulfill({json:{albums:[{id:'smaller',album_name:'Release compartido',artist_name:'Artista Duplicado',release_type:'SENCILLO',total_tracks:1,review_count:3,final_rating:8}]}}));
 await page.route('**/api/spotify?*',route=>route.fulfill({json:{albums:{items:[{id:'b'.repeat(22),name:'Release compartido',artists:[{name:'Artista Duplicado'}],album_type:'single',total_tracks:2,images:[{url:'/musiclub_logo.png'}]}]}}}));
 await page.route('https://api.deezer.com/**',route=>{const callback=new URL(route.request().url()).searchParams.get('callback');return route.fulfill({contentType:'application/javascript',body:`${callback}({"data":[]});`});});
 await page.goto('/');await expect(page.getByRole('button',{name:/Camila de Prueba/}).filter({visible:true})).toBeVisible();await page.getByRole('button',{name:'Buscar álbum',exact:true}).filter({visible:true}).click();
 await page.getByPlaceholder('Escribe el nombre del álbum o artista...',{exact:true}).fill('Release compartido');
 const dialog=page.getByRole('dialog',{name:'Buscador Universal de Álbumes'});await expect(dialog.getByText('Release compartido',{exact:true})).toHaveCount(1);await expect(dialog.getByText('Calificar ➔',{exact:true})).toBeVisible();await expect(dialog.getByText('Musiclub (3 reviews)',{exact:true})).toHaveCount(0);
});
