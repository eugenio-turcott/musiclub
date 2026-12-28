import {mergeJourneyEvents,projectSoundJourney} from '../../src/utils/soundJourneyState.mjs';
import { test, expect } from '@playwright/test';
const user = { id: '00000000-0000-4000-8000-000000000081', email: 'member@example.test', user_metadata: { full_name: 'Miembro de Prueba' }, app_metadata: { provider: 'google' }, aud: 'authenticated', created_at: '2026-10-27T00:00:00Z' };

async function libraryAccount(page) {
  const rows = [];let journeyEvents=[];
  await page.route('**/*', route => ['127.0.0.1', 'localhost'].includes(new URL(route.request().url()).hostname) ? route.continue() : route.abort());
  await page.addInitScript(user => {
    const payload = btoa(JSON.stringify({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600 }));
    localStorage.setItem('sb-127-auth-token', JSON.stringify({ access_token: `eyJhbGciOiJIUzI1NiJ9.${payload}.fixture-only`, refresh_token: 'fixture-only', expires_at: Math.floor(Date.now() / 1000) + 3600, expires_in: 3600, token_type: 'bearer', user }));
  }, user);
  await page.route('**/auth/v1/user', route => route.fulfill({ json: user }));
  await page.route('**/rest/v1/rpc/musiclub_sync_sound_journey',route=>{journeyEvents=mergeJourneyEvents(journeyEvents,route.request().postDataJSON().p_events);return route.fulfill({json:{...projectSoundJourney({},journeyEvents),account:user.id}});});
  await page.route('**/rest/v1/profiles*', route => route.fulfill({ json: { ...user, name: 'Miembro de Prueba', role: 'user' } }));
  await page.route('**/rest/v1/user_release_preferences*', route => route.fulfill({ json: rows }));
  await page.route('**/rest/v1/rpc/musiclub_set_release_preference', route => {
    const input = route.request().postDataJSON();
    let row = rows.find(row => row.release_key === input.p_release_key);
    if (!row) { row = { user_id: user.id, release_key: input.p_release_key, release: input.p_release, listen_later: false, gashapon_dismissed: false }; rows.push(row); }
    row[input.p_action] = input.p_value;
    if (input.p_value) row[input.p_action === 'listen_later' ? 'saved_at' : 'dismissed_at'] = new Date().toISOString();
    return route.fulfill({ json: row });
  });
  return rows;
}

test('the genre journal is isolated by account and counts saved and reviewed opened capsules',async({page})=>{
  await libraryAccount(page);
  await page.addInitScript(()=>sessionStorage.setItem('musiclub:genre-journey:guest',JSON.stringify({ids:['rock','pop'],since:0})));
  await page.route('**/api/sound-routes/me',route=>route.fulfill({json:{viewerId:user.id,reviews:[{album_id:'00000000-0000-4000-8000-000000000003',rating_general:9}]}}));
  await page.goto('/orbita-sonora/archivo?genero=jazz');
  const sleeve=page.getByRole('region',{name:'Tu vinilo del recorrido'});
  await expect(page.locator('[data-explored-count]')).toHaveText('1');

  expect(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('musiclub:genre-journey:guest')).ids)).toEqual(['rock','pop']);
  await page.getByRole('button',{name:'Abrir ajustes',exact:true}).click();await page.getByRole('button',{name:'Apertura rápida',exact:true}).click();await page.getByRole('button',{name:'Cerrar ajustes',exact:true}).click();
  await page.getByRole('button',{name:'Descubrir un release',exact:true}).click();
  const dialog=page.getByRole('dialog');await expect(dialog.getByRole('heading',{name:'Tu próxima escucha',exact:true})).toBeVisible();
  await dialog.getByRole('button',{name:'Escuchar más tarde: Verde',exact:true}).click();await expect(dialog.getByRole('button',{name:'Quitar de Escuchar más tarde: Verde',exact:true})).toBeVisible();
  await dialog.press('Escape');await page.getByRole('button',{name:'Abrir mi vinilo',exact:true}).click();await expect(sleeve).toContainText('1 género explorado');await expect(sleeve).toContainText('1 en tu cola');await expect(sleeve).toContainText('1 reseñados');
  await page.getByRole('button',{name:'Nuevo recorrido',exact:true}).click();await expect(sleeve).not.toContainText('1 en tu cola');
  await expect(page.getByRole('region',{name:'Tu ruta de descubrimientos'})).toContainText('Verde');
  await expect(sleeve).toContainText('Guardado en tu cuenta');
  expect(await page.evaluate(id=>JSON.parse(localStorage.getItem(`musiclub:sound-journey:v2:${id}`)).server.visits,user.id)).toEqual([]);
});

test('listen later saves from a card without navigating, survives reload and can be removed from the profile', async ({ page }) => {
  await libraryAccount(page);
  await page.goto('/catalogo?q=Azul');
  const card = page.locator('[data-catalog-release]');
  await card.getByRole('button', { name: 'Escuchar más tarde: Azul', exact: true }).click();
  await expect(page).toHaveURL(/\/catalogo/);
  await expect(card.getByRole('button', { name: 'Quitar de Escuchar más tarde: Azul', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(card.getByRole('button', { name: 'Quitar de Escuchar más tarde: Azul', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/profile?tab=later');
  await expect(page.getByRole('button', {name:'Para Ti', exact:true})).toBeVisible();
  await expect(page.locator('a[href="/profile?tab=later"], a[href="/profile?tab=discarded"]')).toHaveCount(0);
  const list = page.getByRole('region', { name: 'Escuchar más tarde', exact: true });
  await expect(list.getByText('1 release', { exact: true })).toBeVisible();
  await list.getByRole('button', { name: 'Quitar de Escuchar más tarde: Azul', exact: true }).click();
  await expect(list.getByText('0 releases', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('the expanded capsule keeps platform controls and discards usable on narrow screens', async ({ page, isMobile }, info) => {
  if (isMobile) await page.setViewportSize({width:320,height:660});
  await libraryAccount(page);
  // Another navigation test adds a Pop release. Use the single Jazz fixture so
  // expiry of the shared catalogue snapshot cannot change this test's pool.
  await page.goto('/orbita-sonora/archivo?genero=jazz');
  await page.getByRole('button',{name:'Abrir ajustes',exact:true}).click();await page.getByRole('button',{name:'Apertura rápida',exact:true}).click();await page.getByRole('button',{name:'Cerrar ajustes',exact:true}).click();
  await page.getByRole('button', { name: 'Descubrir un release', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Tu próxima escucha', exact: true })).toBeVisible();
  await expect(dialog).toContainText('+500 XP base al publicar');
  await expect(dialog).not.toContainText('+120 XP');
  await expect(dialog.getByText('Un cruce entre familias musicales relacionadas.', {exact:true})).toHaveCount(0);
  await expect(dialog.getByRole('button',{name:'Prensar en mi vinilo',exact:true})).toBeInViewport();
  const artwork = dialog.locator('[data-vinyl-reveal]');
  await expect.poll(async () => (await artwork.boundingBox()).width).toBeGreaterThanOrEqual(isMobile ? 225 : 335);
  const fit = await dialog.evaluate(element => element.scrollWidth <= element.clientWidth + 1);
  expect(fit).toBe(true);
  await page.screenshot({path:`outputs/v13001/capsula-${info.project.name}.png`,animations:'disabled'});
  if (isMobile) {
    await page.setViewportSize({width:390,height:844});
    await expect.poll(async () => (await artwork.boundingBox()).width).toBeGreaterThanOrEqual(275);
    expect(await dialog.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  }
  for (const name of ['Spotify', 'Apple Music', 'YouTube Music', 'Deezer']) await expect(dialog.getByRole('link', { name, exact: true })).toBeInViewport();
  await dialog.getByRole('button', { name: 'Descartar release', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Descubrir un release', exact: true })).toBeDisabled();
  await page.getByRole('button',{name:'Abrir ajustes',exact:true}).click();await page.getByText('Historial de descartes (1)',{exact:true}).click();
  const history = page.getByRole('region', { name: 'Historial de descartes de Órbita Sonora', exact: true });
  await history.getByRole('button', { name: 'Reactivar en Órbita Sonora', exact: true }).click();
  await expect(history.getByText('Reactivado en Órbita Sonora', { exact: true })).toBeVisible();await page.getByRole('button',{name:'Cerrar ajustes',exact:true}).click();
  await expect(page.getByRole('button', { name: 'Descubrir un release', exact: true })).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
