import {test,expect} from '@playwright/test';

test.beforeEach(async({request})=>{
  await request.post('http://127.0.0.1:54329/__fixture/cover-metadata');
  await request.post('/api/catalog',{headers:{Authorization:'Bearer annual-fixture-admin'}});
});
test.afterEach(async({request})=>{
  await request.delete('http://127.0.0.1:54329/__fixture/cover-metadata');
  await request.post('/api/catalog',{headers:{Authorization:'Bearer annual-fixture-admin'}});
});
test('catalogue and trends cap genres at three and distinguish reviews from tracks',async({page},info)=>{
  const genres=['Pop','Rock','R&B','Hip-Hop','Indie','Electrónica','Jazz','Latino','Metal'];
  const album={id:'00000000-0000-4000-8000-000000000071',album_name:'Portada con muchos géneros',artist_name:'Artista de Prueba',release_type:'ALBUM',release_year:2026,release_date:'2026-01-01',image_url:'/musiclub_logo.png',genres,review_count:7,final_rating:9,total_tracks:14,reviews_enabled:true};
  await page.route('**/api/trending*',route=>route.fulfill({json:{success:true,releases:[{...album,slug:'portada-con-muchos-generos',popularity_rank:5,popularity_raw:100}],monthLabel:'Semana de prueba'}}));
  await page.route('**/api/spotify?*',route=>route.fulfill({json:{albums:{items:[],next:null},artists:{items:[]}}}));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/catalogo');
  const section=page.locator('section').filter({has:page.getByRole('heading',{name:'Tendencias de la semana',exact:true})});
  const strip=section.locator('[data-release-genres]');
  await expect(strip).toHaveCount(1);await expect(strip.locator('img')).toHaveCount(3);await expect(strip).toContainText('+6');
  const footer=section.locator('[data-release-cover-footer]');
  await expect(footer.locator('[data-release-review-count]')).toHaveAttribute('aria-label','7 reseñas');await expect(footer).toContainText('14 tracks');
  await footer.locator('..').screenshot({path:`outputs/trending-cover-metadata-${info.project.name}.png`,animations:'disabled'});
  await page.goto('/catalogo?q=Portada&tab=releases');
  const collectionStrip=page.locator('[data-release-genres]').filter({visible:true});
  await expect(collectionStrip.first().locator('img')).toHaveCount(3);await expect(collectionStrip.first()).toContainText('+6');
  await expect(page.locator('[data-release-review-count]').filter({visible:true}).first()).toHaveAttribute('aria-label','7 reseñas');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.locator('[data-release-cover-footer]').filter({visible:true}).first().locator('..').screenshot({path:`outputs/release-cover-metadata-${info.project.name}.png`,animations:'disabled'});
});
