import {test,expect} from '@playwright/test';
test('a complete 59-track release renders all five official disc sections on desktop and mobile',async({page,request})=>{
 const invalidate=()=>request.post('/api/catalog',{headers:{Authorization:'Bearer annual-fixture-admin'}});
 await request.post('http://127.0.0.1:54329/__fixture/spotify-long-release');expect((await invalidate()).ok()).toBe(true);
 try{
  await page.goto('/albumes/artista-de-prueba-edicion-de-cinco-discos');
  await expect(page.getByRole('heading',{level:1,name:'Edición de cinco discos',exact:true})).toBeVisible();
  await expect(page.getByText('59 Canciones',{exact:true})).toBeVisible();
  for(const [i,count] of [8,14,16,13,8].entries()){
   const disc=page.getByRole('region',{name:`Disco ${i+1}`,exact:true});await expect(disc).toHaveCount(1);
   await expect(disc.getByRole('heading',{name:`Disco ${i+1} ${count} canciones`,exact:true})).toBeVisible();
  }
  await expect(page.getByText('Grabación oficial 59',{exact:true})).toBeVisible();
  const release=await (await request.get('/api/catalog?slug=artista-de-prueba-edicion-de-cinco-discos&prefix=albumes')).json();expect(release.tracks).toHaveLength(59);expect(release.total_tracks).toBe(59);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }finally{await request.delete('http://127.0.0.1:54329/__fixture/spotify-long-release');await invalidate();}
});
