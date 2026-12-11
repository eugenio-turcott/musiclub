import {test,expect} from '@playwright/test';
test.beforeEach(async({request})=>{await request.post('http://127.0.0.1:54329/__fixture/symbol-title');await request.post('/api/catalog',{headers:{Authorization:'Bearer annual-fixture-admin'}});});
test.afterEach(async({request})=>{await request.delete('http://127.0.0.1:54329/__fixture/symbol-title');await request.post('/api/catalog',{headers:{Authorization:'Bearer annual-fixture-admin'}});});
test('the artist opens the symbol-only album with eighteen recordings and keeps the legacy link usable',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/artista/xxxtentacion');
  const heading=page.getByRole('heading',{name:'?',exact:true});await expect(heading).toHaveCount(1);
  const card=page.getByRole('button').filter({has:heading});await expect(card).toContainText('18 pistas');
  await card.getByRole('link',{name:'Ver release',exact:true}).click();
  await expect(page).toHaveURL(/\/albumes\/xxxtentacion-question-mark$/);await expect(page.getByRole('heading',{name:'?',exact:true})).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://www.musiclub.org/albumes/xxxtentacion-question-mark');
  await expect(page.getByText('Introduction (instructions)',{exact:true}).first()).toBeVisible();
  await page.goto('/albumes/xxxtentacion');await expect(page).toHaveURL(/\/albumes\/xxxtentacion-question-mark$/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
