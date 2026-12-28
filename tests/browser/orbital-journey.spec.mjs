import {test,expect} from '@playwright/test';

test('retired discovery links preserve genre selection in Pintudisco', async ({request,page}) => {
  for (const path of ['/orbita-sonora','/orbita-sonora/archivo','/gacha','/gashapon']) {
    const response=await request.get(path+'?genero=rock', {maxRedirects:0});
    expect(response.status()).toBe(308);
    expect(response.headers().location).toBe('/pintudisco?genero=rock');
  }
  await page.goto('/orbita-sonora/archivo?viaje=%5B%22rock%22%5D');
  await expect(page.getByRole('heading',{name:'Pintudisco.'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Abrir mi vinilo'})).toHaveCount(0);
});

test('old Pool and profile links reach their active replacements', async ({request}) => {
  const poolId='00000000-0000-4000-8000-000000000001';
  const pool=await request.get('/orbita-sonora/archivo?pool='+poolId, {maxRedirects:0});
  expect(pool.status()).toBe(308);
  const destination=new URL(pool.headers().location, pool.url());
  expect(destination.pathname).toBe('/pool');
  expect(destination.searchParams.get('temporada')).toBe(poolId);
  const profile=await request.get('/profile?tab=discarded', {maxRedirects:0});
  expect(profile.status()).toBe(308);
  expect(profile.headers().location).toBe('/profile?tab=later');
});
