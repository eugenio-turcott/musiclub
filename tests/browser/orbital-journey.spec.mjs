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


test('the needle follows touch and completes a three-genre pressing through the original capsule', async ({page,isMobile}) => {
  await page.goto('/orbita-sonora/archivo');
  const board=page.getByRole('region',{name:'Prensa tu vinilo'});
  const needle=board.getByRole('button',{name:'Mover aguja'});
  await expect(needle).toBeEnabled();
  const first=await needle.boundingBox();
  const x=first.x+first.width/2,y=first.y+first.height/2;
  const count=board.locator('[data-pressed-count]');
  const dialog=page.locator('[data-gashapon-dialog]');
  if (isMobile) {
    const input=await page.context().newCDPSession(page);
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-37,y:y-23}]});
    await expect.poll(async()=> (await needle.boundingBox()).x).toBeLessThan(first.x-25);
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await input.detach();
  } else {
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x-37,y-23,{steps:5});
    await expect.poll(async()=> (await needle.boundingBox()).x).toBeLessThan(first.x-25);
    await page.mouse.up();
  }
  await dialog.getByRole('button',{name:'Abrir mi cápsula',exact:true}).click();
  const press=dialog.getByRole('button',{name:'Prensar en mi vinilo',exact:true});
  await expect(press).toBeVisible();
  await expect(count).toHaveAttribute('data-pressed-count','0');
  await press.click();
  await expect(count).toHaveAttribute('data-pressed-count','1');
  await page.reload();
  await expect(count).toHaveAttribute('data-pressed-count','1');
  for (const next of ['2','3']) {
    await board.getByRole('button',{name:'Explorar surco 1',exact:true}).click();
    await dialog.getByRole('button',{name:'Abrir mi cápsula',exact:true}).click();
    await press.click();
    await expect(count).toHaveAttribute('data-pressed-count',next);
  }
  await board.getByRole('button',{name:'Compartir edición'}).click();
  const share=page.getByRole('dialog',{name:'Compartir mi vinilo del recorrido'});
  await expect(share.getByRole('heading',{name:'Prensa tu vinilo'})).toBeVisible();
  await expect(share.getByRole('img')).toBeVisible();
  await share.press('Escape');
  await openVinyl(page);
  await expect(page.getByRole('region',{name:'Tu edición prensada'}).locator('[data-pressed=true]')).toHaveCount(3);
});

test('selected genres persist on reload and a fresh route keeps the collected genres', async ({page}) => {
  await page.goto('/orbita-sonora/archivo');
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
  await page.goto('/orbita-sonora/archivo');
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
  expect(url.pathname).toBe('/orbita-sonora/archivo');
  expect(JSON.parse(url.searchParams.get('viaje'))).toEqual(['rock','pop','jazz']);
  expect(url.searchParams.size).toBe(1);
  await dialog.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Abrir mi vinilo'})).toBeFocused();
});

test('opening a shared pressing adds no genres until choosing one', async ({page}) => {
  await page.goto('/orbita-sonora/archivo?viaje='+encodeURIComponent(JSON.stringify(['rock','pop','jazz'])));
  const shared = page.getByRole('region',{name:'Ruta compartida'});
  await expect(shared.getByRole('button')).toHaveCount(3);
  await expect(page.locator('[data-explored-count]')).toHaveText('0');
  await shared.getByRole('button',{name:'Empezar por Rock',exact:true}).click();
  await expect(page.locator('[data-explored-count]')).toHaveText('1');
});

test('previous discovery links redirect to the new route with their selection intact', async ({request, page}) => {
  for (const name of ['/orbita-sonora','/gashapon','/gacha']) {
    const own = await request.get(name + '?genero=rock', {maxRedirects:0});
    expect(own.status()).toBe(308);
    expect(own.headers().location).toBe('/pintudisco?genero=rock');
  }
  for (const alias of ['/gashapon','/gacha']) {
    const response = await request.get(alias + '?genero=rock&cruce=pop',{maxRedirects:0});
    expect(response.status()).toBe(308);
    expect(response.headers().location).toBe('/orbita-sonora/archivo?genero=rock&cruce=pop');
  }
  await page.goto('/gashapon?genero=rock&cruce=pop');
  await expect(page.locator('[data-current-genre] h2')).toHaveText('Rock × Pop');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://www.musiclub.org/orbita-sonora/archivo');
});

test('the complete board fits a narrow phone and preserves reduced motion', async ({page},info) => {
  await page.setViewportSize({width:320,height:660});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/orbita-sonora/archivo');
  const board = page.getByRole('region',{name:'Prensa tu vinilo'});
  await expect(board.getByRole('button',{name:'Descubrir un release',exact:true})).toBeInViewport();
  await expect(board.getByRole('group',{name:'Surcos del vinilo'}).getByRole('button')).toHaveCount(3);
  const geometry = await board.evaluate(el => ({
    width:el.getBoundingClientRect().width, scroll:el.scrollWidth,
    running:el.getAnimations({subtree:true}).filter(animation => animation.playState==='running').length,
    document:document.documentElement.scrollWidth, viewport:innerWidth,
  }));
  expect(geometry.scroll).toBeLessThanOrEqual(geometry.width + 1);
  expect(geometry.document).toBeLessThanOrEqual(geometry.viewport);
  expect(geometry.running).toBe(0);
  mkdirSync('outputs/v13000',{recursive:true});
  await page.screenshot({path:'outputs/v13000/narrow-'+info.project.name+'.png',animations:'disabled'});
  await expect(board.locator('[data-pressed-count]')).toHaveAttribute('data-pressed-count','0');
});
