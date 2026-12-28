import {test, expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';

const chooseFromLibrary = async (page, genre) => {
  await page.getByRole('button', {name:'Abrir géneros',exact:true}).click();
  await page.getByRole('searchbox', {name:'Buscar entre todos los géneros'}).fill(genre);
  await page.getByRole('button', {name:'Explorar '+genre,exact:true}).click();
  await expect(page.locator('[data-current-genre] h2')).toHaveText(genre);
};
const openVinyl = page => page.getByRole('button', {name:'Abrir mi vinilo',exact:true}).click();

test.beforeEach(async ({page}) => {
  await page.route('**/*', route => ['127.0.0.1','localhost'].includes(new URL(route.request().url()).hostname) ? route.continue() : route.abort());
});

test('the vinyls follow a swipe before it changes choices, without loading the catalogue again', async ({page, isMobile}) => {
  const writes = [], reads = [];
  page.on('request', request => {
    if (request.url().includes('/api/sound-routes')) reads.push(request.url());
    if (request.method() !== 'GET' && request.url().includes('/api/')) writes.push(request.url());
  });
  await page.goto('/orbita-sonora');
  await expect(page.getByRole('button',{name:'Descubrir un release',exact:true})).toBeEnabled();
  const initial = reads.length;
  const row = page.getByRole('group',{name:'Vinilos conectados'});
  const choices = row.getByRole('button');
  await expect(choices).toHaveCount(3);
  const names = await choices.allTextContents();
  await page.getByRole('button',{name:'Cambiar opciones de género'}).click();
  await expect.poll(() => choices.allTextContents()).not.toEqual(names);
  const next = await choices.allTextContents();
  const frame = await row.boundingBox();
  const firstX = (await choices.first().boundingBox()).x;
  const startX = frame.x + frame.width * .75;
  const endX = frame.x + frame.width * .30;
  const y = frame.y + frame.height * .5;
  if (isMobile) {
    const input = await page.context().newCDPSession(page);
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:startX,y}]});
    await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:endX,y}]});
    await expect.poll(async () => (await choices.first().boundingBox()).x).toBeLessThan(firstX - 30);
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await input.detach();
  } else {
    await page.mouse.move(startX,y);
    await page.mouse.down();
    await page.mouse.move(endX,y,{steps:6});
    await expect.poll(async () => (await choices.first().boundingBox()).x).toBeLessThan(firstX - 30);
    await page.mouse.up();
  }
  await expect.poll(() => choices.allTextContents()).not.toEqual(next);
  await expect(page.locator('[data-explored-count]')).toHaveText('0');
  const label = await choices.first().getAttribute('aria-label');
  await choices.first().press('Enter');
  await expect(page.locator('[data-current-genre] h2')).toHaveText(label.replace('Viajar a ',''));
  await expect(page.locator('[data-vinyl-flight]')).toBeVisible();
  await expect(page.locator('[data-explored-count]')).toHaveText('1');
  await expect(page.locator('[data-vinyl-flight]')).toHaveCount(0);
  expect(reads.length).toBe(initial);
  expect(writes).toEqual([]);
});

test('selected genres persist on reload and a fresh route keeps the collected genres', async ({page}) => {
  await page.goto('/orbita-sonora');
  await chooseFromLibrary(page,'Rock');
  await chooseFromLibrary(page,'Pop');
  await expect(page.locator('[data-explored-count]')).toHaveText('2');
  await chooseFromLibrary(page,'Rock');
  await expect(page.locator('[data-vinyl-flight]')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('[data-current-genre] h2')).toHaveText('Rock');
  await expect(page.locator('[data-vinyl-flight]')).toHaveCount(0);
  await openVinyl(page);
  await expect(page.getByRole('list',{name:'Géneros de tu recorrido'}).getByRole('button')).toHaveCount(3);
  await page.getByRole('button',{name:'Nuevo recorrido',exact:true}).click();
  await expect(page.getByRole('list',{name:'Géneros de tu recorrido'})).toHaveCount(0);
  await expect(page.getByRole('region',{name:'Tu vinilo del recorrido'})).toContainText('2 géneros explorados');
  await expect(page.getByRole('button',{name:'Compartir mi vinilo'})).toBeEnabled();
});

test('the personal vinyl exports a full story and shares only genre IDs', async ({page}) => {
  await page.goto('/orbita-sonora');
  for (const genre of ['Rock','Pop','Jazz']) await chooseFromLibrary(page,genre);
  await openVinyl(page);
  await page.getByRole('button',{name:'Compartir mi vinilo'}).click();
  const dialog = page.getByRole('dialog',{name:'Compartir mi vinilo del recorrido'});
  const image = dialog.getByRole('img',{name:'Tu vinilo personal con los géneros visitados y cápsulas abiertas'});
  await expect(image).toBeVisible();
  expect(await image.evaluate(element => [element.naturalWidth,element.naturalHeight])).toEqual([1080,1920]);
  const downloadPromise = page.waitForEvent('download');
  await dialog.getByRole('button',{name:'Descargar PNG'}).click();
  expect((await downloadPromise).suggestedFilename()).toBe('musiclub-mi-orbita-sonora.png');
  await page.context().grantPermissions(['clipboard-read','clipboard-write']);
  await dialog.getByRole('button',{name:'Copiar recorrido'}).click();
  const url = new URL(await page.evaluate(() => navigator.clipboard.readText()));
  expect(url.pathname).toBe('/orbita-sonora');
  expect(JSON.parse(url.searchParams.get('viaje'))).toEqual(['rock','pop','jazz']);
  expect(url.searchParams.size).toBe(1);
  await dialog.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Abrir mi vinilo'})).toBeFocused();
});

test('opening a shared pressing adds no genres until choosing one', async ({page}) => {
  await page.goto('/orbita-sonora?viaje='+encodeURIComponent(JSON.stringify(['rock','pop','jazz'])));
  const shared = page.getByRole('region',{name:'Ruta compartida'});
  await expect(shared.getByRole('button')).toHaveCount(3);
  await expect(page.locator('[data-explored-count]')).toHaveText('0');
  await shared.getByRole('button',{name:'Empezar por Rock',exact:true}).click();
  await expect(page.locator('[data-explored-count]')).toHaveText('1');
});

test('previous discovery links redirect to the new route with their selection intact', async ({request, page}) => {
  for (const alias of ['/gashapon','/gacha']) {
    const response = await request.get(alias + '?genero=rock&cruce=pop',{maxRedirects:0});
    expect(response.status()).toBe(308);
    expect(response.headers().location).toBe('/orbita-sonora?genero=rock&cruce=pop');
  }
  await page.goto('/gashapon?genero=rock&cruce=pop');
  await expect(page.locator('[data-current-genre] h2')).toHaveText('Rock × Pop');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://www.musiclub.org/orbita-sonora');
});

test('the complete board fits a narrow phone and preserves reduced motion', async ({page},info) => {
  await page.setViewportSize({width:320,height:660});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/orbita-sonora');
  const board = page.getByRole('region',{name:'Tablero de Órbita Sonora'});
  await expect(board.getByRole('button',{name:'Descubrir un release',exact:true})).toBeInViewport();
  await expect(board.getByRole('group',{name:'Vinilos conectados'}).getByRole('button')).toHaveCount(3);
  const geometry = await board.evaluate(el => ({
    width:el.getBoundingClientRect().width, scroll:el.scrollWidth,
    running:el.getAnimations({subtree:true}).filter(animation => animation.playState==='running').length,
    document:document.documentElement.scrollWidth, viewport:innerWidth,
  }));
  expect(geometry.scroll).toBeLessThanOrEqual(geometry.width + 1);
  expect(geometry.document).toBeLessThanOrEqual(geometry.viewport);
  expect(geometry.running).toBe(0);
  mkdirSync('outputs/v12171',{recursive:true});
  await page.screenshot({path:'outputs/v12171/narrow-'+info.project.name+'.png',animations:'disabled'});
  await board.getByRole('group',{name:'Vinilos conectados'}).getByRole('button').first().click();
  await expect(page.locator('[data-explored-count]')).toHaveText('1');
  await expect(page.locator('[data-vinyl-flight]')).toHaveCount(0);
});
