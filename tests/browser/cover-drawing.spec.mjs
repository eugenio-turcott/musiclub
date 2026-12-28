import {expect, test} from '@playwright/test';

const first = {
  id: '34317cd5-72c1-45f0-924e-d8ef683bfb70',
  title: 'Primer disco',
  artist: 'Música del club',
  cover: '/annual/2026/covers/angine.webp',
  colors: [],
  path: '/albumes/musica-del-club-primer-disco',
  links: [{name: 'Spotify', href: 'https://open.spotify.com/album/AbCd1234'}],
};
const second = {...first, id: '6c8700fa-e878-4858-932d-bece7a8520f1', title: 'Segundo disco', cover: '/annual/2026/covers/ariana.webp'};

test('the real catalog API returns playable covers and excludes the previous release', async ({request}) => {
  const fixture = 'http://127.0.0.1:54329/__fixture/cover-drawing';
  await request.post(fixture);
  try {
    const response = await request.get('/api/pinta-el-disco');
    expect(response.ok()).toBeTruthy();
    const drawn = await response.json();
    expect(drawn.title).toMatch(/^Pinta: /);
    expect(drawn.colors).toEqual(['#ce6928']);
    expect(drawn.links.some(link => link.name === 'Spotify')).toBeTruthy();
    expect((await request.get(drawn.cover)).headers()['content-type']).toContain('image/webp');
    const next = await request.get(`/api/pinta-el-disco?omitir=${drawn.id}`);
    expect((await next.json()).id).not.toBe(drawn.id);
    expect((await request.get('/api/pinta-el-disco/portada/not-a-release')).status()).toBe(400);
  } finally {
    await request.delete(fixture);
  }
});

async function paint(page) {
  const canvas = page.getByRole('img', {name: 'Lienzo para dibujar'});
  await canvas.scrollIntoViewIfNeeded();
  const {x, y, width} = await canvas.boundingBox();
  const start = {x: x + width / 3, y: y + width / 3};
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 40, start.y + 35, {steps: 8});
  await page.mouse.up();
}

test('Pinta el disco explains desktop availability on touch screens and narrow windows', async ({page, isMobile}) => {
  const attempts = [];
  page.on('request', request => {if (new URL(request.url()).pathname === '/api/pinta-el-disco') attempts.push(request.url());});
  await page.setViewportSize({width: 390, height: 830});
  await page.goto('/pinta-el-disco');
  const notice = page.getByRole('region', {name: 'Disponibilidad del juego'});
  await expect(notice).toContainText('Disponible sólo en computadora');
  await expect(notice).toBeVisible();
  await expect(page.getByRole('button', {name: /Fácil|Difícil/})).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();

  await page.setViewportSize({width: 1120, height: 800});
  if (isMobile) {
    await expect(notice).toBeVisible();
    await expect(page.getByRole('button', {name: /Fácil|Difícil/})).toHaveCount(0);
  } else {
    await expect(notice).toBeHidden();
    await expect(page.getByRole('button', {name: /Fácil|Difícil/})).toHaveCount(2);
  }
  expect(attempts).toEqual([]);
});

test('Pinta el disco scores trace and memory on the wide desktop canvas', async ({page, isMobile}) => {
  test.skip(isMobile, 'Gameplay requires a wide window and a fine pointer.');
  await page.setViewportSize({width: 1440, height: 920});
  await page.route('**/api/pinta-el-disco?*', async route => {
    const url = new URL(route.request().url());
    await route.fulfill({json: url.searchParams.get('omitir').includes(first.id) ? second : first});
  });
  await page.goto('/pinta-el-disco');
  await page.getByRole('button', {name: /Fácil/}).click();
  const listening = page.getByRole('link', {name: /Escuchar Primer disco en Spotify/});
  await expect(listening).toHaveAttribute('target', '_blank');
  const guide = page.locator('canvas[aria-hidden=true]');
  await expect(guide).toBeVisible();
  await page.getByRole('button', {name: 'Ocultar calco'}).click();
  await expect(guide).toBeHidden();
  await page.getByRole('button', {name: 'Ver calco'}).click();
  await expect(guide).toBeVisible();
  await expect.poll(() => guide.evaluate(element =>
    element.getContext('2d').getImageData(0, 0, element.width, element.height).data.some(Boolean))).toBe(true);

  const board = page.getByRole('img', {name: 'Lienzo para dibujar'});
  await expect(board).toHaveAttribute('width', '896');
  const {width, height} = await board.boundingBox();
  expect(width).toBeGreaterThanOrEqual(820);
  expect(height).toBeCloseTo(width, 0);

  await paint(page);
  await expect(page.getByRole('button', {name: 'Calificar mi portada'})).toBeEnabled();
  await page.getByRole('button', {name: 'Deshacer'}).click();
  await expect(page.getByRole('button', {name: 'Calificar mi portada'})).toBeDisabled();
  await page.getByRole('button', {name: 'Rellenar'}).click();
  await paint(page);
  const uploads = [];
  page.on('request', request => {if (request.method() === 'POST' && request.postData()?.includes('data:image/png')) uploads.push(request.url());});
  await page.getByRole('button', {name: 'Calificar mi portada'}).click();
  const result = page.getByRole('region', {name: 'Resultado'});
  await expect(result).toContainText('de parecido visual');
  await expect(result.getByRole('img')).toHaveCount(2);
  await expect(result.getByRole('img', {name: 'Portada original de Primer disco'})).toBeVisible();
  expect(uploads).toEqual([]);

  await page.getByRole('button', {name: 'Cambiar dificultad'}).click();
  await page.getByRole('button', {name: /Difícil/}).click();
  await expect(page.getByRole('heading', {name: second.title})).toBeVisible();
  await expect(page.getByRole('img', {name: 'Portada de Segundo disco'})).toBeVisible();
  await page.getByRole('button', {name: 'Dibujar de memoria'}).click();
  await expect(page.getByRole('img', {name: 'Portada de Segundo disco'})).toHaveCount(0);
  await expect(guide).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Rellenar'})).toHaveCount(0);
  await paint(page);
  await page.getByRole('button', {name: 'Calificar mi portada'}).click();
  await expect(result.getByRole('img', {name: 'Portada original de Segundo disco'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
