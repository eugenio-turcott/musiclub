import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import catalog from '../../src/utils/genreCatalog.cjs';
import {DEFAULT_GUIDE_TUNING} from '../../src/utils/pintadiscoTuning.mjs';
import {guideVersion} from '../../src/utils/pintadiscoGuides.mjs';

async function account(page,admin=true) {
  const user={id:'00000000-0000-4000-8000-000000000081',email:admin?'eugenioturcott@gmail.com':'member@example.test',user_metadata:{full_name:'Prueba de vinilos'},app_metadata:{provider:'google'},aud:'authenticated',created_at:'2026-10-01T00:00:00Z'};
  await page.route('**/*',route=>['127.0.0.1','localhost'].includes(new URL(route.request().url()).hostname)?route.continue():route.abort());
  await page.addInitScript(user=>{const payload=btoa(JSON.stringify({sub:user.id,exp:Math.floor(Date.now()/1000)+3600}));localStorage.setItem('sb-127-auth-token',JSON.stringify({access_token:`eyJhbGciOiJIUzI1NiJ9.${payload}.fixture-only`,refresh_token:'fixture-only',expires_at:Math.floor(Date.now()/1000)+3600,expires_in:3600,token_type:'bearer',user}));},user);
  await page.route('**/auth/v1/user',route=>route.fulfill({json:user}));
  await page.route('**/rest/v1/profiles*',route=>route.fulfill({json:{...user,name:'Prueba de vinilos',role:admin?'admin':'user'}}));
}

test('admin can browse every vinyl, preview and download self-contained PNG/SVG without catalogue reads',async({page},testInfo)=>{
  await account(page);
  const dataReads=[];
  page.on('request',request=>{if(/\/rest\/v1\/(albums|reviews)(\?|$)/.test(request.url()))dataReads.push(request.url());});
  await page.goto('/admin/vinilos');
  await expect(page.getByRole('heading',{name:'Vinilos de géneros',exact:true})).toBeVisible();
  const grid=page.getByRole('list',{name:'Catálogo de vinilos de géneros'});
  await expect(grid.getByRole('listitem')).toHaveCount(48);
  await page.getByRole('combobox',{name:'Página de vinilos'}).selectOption(String(Math.ceil(catalog.GENRES.length/48)));
  await expect(grid.getByRole('listitem')).toHaveCount(catalog.GENRES.length%48||48);
  await expect(grid.getByRole('heading',{name:catalog.GENRES.at(-1).name,exact:true})).toBeVisible();
  await page.getByRole('searchbox',{name:'Buscar género de vinilo'}).fill('musica arabe');
  await expect(grid.getByRole('listitem')).toHaveCount(1);
  const trigger=page.getByRole('button',{name:'Ampliar vinilo de Música Árabe',exact:true});
  await trigger.click();
  const dialog=page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('img',{name:'Vinilo de Música Árabe'})).toBeVisible();
  for(const format of ['PNG','SVG']) {
    const pending=page.waitForEvent('download');
    await dialog.getByRole('link',{name:`Descargar ${format} de Música Árabe`,exact:true}).click();
    const download=await pending;
    expect(download.suggestedFilename()).toBe(`musiclub-vinilo-arabic-music.${format.toLowerCase()}`);
    const bytes=await fs.readFile(await download.path());
    if(format==='PNG')expect(bytes.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
    else {expect(bytes.toString()).toContain('<svg');expect(bytes.toString()).not.toMatch(/<(?:image|script)\b|href=["']https?:/);}
  }
  await dialog.getByRole('button',{name:'Cerrar vista ampliada'}).click();
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByRole('searchbox',{name:'Buscar género de vinilo'}).fill('ningun-genero-de-prueba-123');
  await expect(page.getByRole('heading',{name:'No encontramos ese género'})).toBeVisible();
  await page.getByRole('button',{name:'Ver todos los vinilos',exact:true}).click();
  await expect(grid.getByRole('listitem')).toHaveCount(48);
  await page.getByRole('heading',{name:'Vinilos de géneros',exact:true}).scrollIntoViewIfNeeded();
  await expect.poll(()=>grid.getByRole('img').first().evaluate(image=>image.complete&&image.naturalWidth>0)).toBe(true);
  await page.screenshot({path:`outputs/v11-1-12-gallery-${testInfo.project.name}.png`});
  expect(dataReads).toEqual([]);
});

test('vinyl administration still requires an administrator',async({page})=>{
  await account(page,false);
  await page.goto('/admin/vinilos');
  await expect(page.getByText('No tienes permisos de administrador')).toBeVisible();
  await expect(page.getByRole('heading',{name:'Vinilos de géneros',exact:true})).toHaveCount(0);
});

test('Pintadisco administration keeps the shared menu, guide filters and actual mask thresholds available',async({page,isMobile})=>{
  await account(page);
  const cover='/annual/2026/covers/angine.webp';
  const row={id:'guide-1',title:'Portada de prueba',artist:'Artista de prueba',original:cover,current:true,
    guide:{algorithm:'pintadisco-3',level:2,palette_size:22,similarity:89,readings:{
      ink:{total:72,zones:52,parameters:{mapWidth:352,mapHeight:352,seamLimit:6.25,inkStrong:114}},
      'easy-c':{total:25,zones:198,reconstruction:{total:89}},source:{width:640,height:640},
    }},assets:{previews:{'easy-c':cover}}};
  await page.route('**/api/pinta-el-disco/guias/admin?*',route=>route.fulfill({json:{rows:[row],total:1,hasMore:false}}));
  await page.goto('/admin/pintadisco',{waitUntil:'domcontentloaded'});
  const nav=page.getByRole('navigation',{name:'Menú de administración'});
  if(isMobile){
    await expect(nav).toBeHidden();
    await page.getByRole('button',{name:'Administración',exact:true}).click();
  }
  await expect(nav.getByRole('link',{name:'Guías de Pintadisco'})).toHaveAttribute('aria-current','page');
  await expect(nav.getByRole('link',{name:'Vinilos de géneros'})).toHaveAttribute('href','/admin/vinilos');
  const filters=page.getByRole('form',{name:'Filtros de guías'});
  await filters.getByLabel('Estado',{exact:true}).selectOption('actual');
  await filters.getByLabel('Nivel',{exact:true}).selectOption('2');
  await filters.getByLabel('Similitud mínima').selectOption('80');
  await filters.getByLabel('Orden',{exact:true}).selectOption('score-high');
  await filters.getByLabel('Buscar por',{exact:true}).selectOption('artista');
  await filters.getByRole('searchbox',{name:'Búsqueda'}).fill('Artista de prueba');
  const search=page.waitForRequest(request=>{
    const url=new URL(request.url());
    return url.pathname==='/api/pinta-el-disco/guias/admin'&&url.searchParams.get('q')==='Artista de prueba';
  });
  await filters.getByRole('button',{name:'Buscar',exact:true}).click();
  const query=new URL((await search).url()).searchParams;
  expect(Object.fromEntries(query)).toMatchObject({estado:'actual',nivel:'2',minimo:'80',orden:'score-high',campo:'artista',page:'0'});
  await page.getByRole('button',{name:/89% de similitud/}).click();
  const scores=page.getByRole('dialog',{name:'Portada de prueba'});
  await expect(scores.getByText('Umbral de tinta principal')).toBeVisible();
  await expect(scores.getByText('114',{exact:true})).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Microsurco',exact:true}).click();
  await expect(scores).toContainText('×9 zonas');
  await scores.getByRole('button',{name:'200%'}).click();
  await expect(scores.getByRole('button',{name:'200%'})).toHaveAttribute('aria-pressed','true');
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Algoritmos y parámetros',exact:true}).click();
  const help=page.getByRole('dialog',{name:'Algoritmos y parámetros'});
  await expect(help.getByText('Umbral fuerte',{exact:true})).toBeVisible();
  await help.getByText('Fácil por números',{exact:true}).click();
  await expect(help.getByText('×30 zonas por color')).toBeVisible();
  await help.getByText('Medio en pixel art',{exact:true}).click();
  await expect(help.getByText(/^96 × 96 celdas/)).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('guide lab computes private previews and only queues a profile on Save',async({page})=>{
  await account(page);
  const original='/annual/2026/covers/angine.webp';
  const cover=await fs.readFile(`public${original}`);
  const row={id:'00000000-0000-4000-8000-000000000091',title:'Portada del laboratorio',artist:'Artista de prueba',original,
    assets:{manifest:'/prueba-paleta.json',previews:{}},guide:{algorithm:'pintadisco-3',palette_size:4}};
  const saves=[],checks=[];
  await page.route('**/api/pinta-el-disco/guias/admin?*',route=>route.fulfill({json:{rows:[row],total:1,hasMore:false}}));
  await page.route('**/prueba-paleta.json',route=>route.fulfill({json:{palette:['#222033','#91bfb3','#e5d2bf','#f7eed8']}}));
  await page.route('**/api/pinta-el-disco/guias/admin/ajustes*',route=>{
    const request=route.request();
    if(request.url().includes('?cover='))return route.fulfill({contentType:'image/webp',body:cover});
    if(request.method()==='POST'){
      const saved=request.postDataJSON();
      if(saved.verifyConnection){
        checks.push(saved);
        return route.fulfill({status:202,json:{dispatch:'github',runId:'12345'}});
      }
      saves.push(saved);
      return route.fulfill({status:201,json:{profile:{id:1,version:guideVersion(1),settings:saved.settings,instantDispatch:true},dispatch:'scheduled'}});
    }
    return route.fulfill({json:{id:0,version:guideVersion(0),settings:DEFAULT_GUIDE_TUNING,instantDispatch:true}});
  });
  await page.goto('/admin/pintadisco');
  await page.getByRole('button',{name:`Probar con ${row.title}`}).click();
  const lab=page.getByRole('dialog',{name:'Laboratorio de guías'});
  const save=lab.getByRole('button',{name:'Guardar y enviar a GitHub Actions'});
  await expect(save).toBeDisabled();
  await lab.getByRole('button',{name:'Probar conexión con GitHub Actions'}).click();
  await expect(lab.getByRole('link',{name:'Ver ejecución de prueba'})).toHaveAttribute('href','https://github.com/eugenio-turcott/musiclub/actions/runs/12345');
  expect(checks).toEqual([{verifyConnection:true}]);
  expect(saves).toHaveLength(0);
  await lab.getByRole('button',{name:'Probar ajustes',exact:true}).click();
  const preview=lab.getByRole('img',{name:`Prueba de ${row.title}`});
  await expect.poll(()=>preview.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  const first=await preview.getAttribute('src');
  const slider=lab.getByRole('slider',{name:'Grosor del borde de zona'});
  await slider.fill('0.005');
  await expect(preview).not.toHaveAttribute('src',first);
  await expect(lab.getByText('Umbral de tinta fuerte',{exact:true})).toBeVisible();
  for(const [title,multiplier] of [['Surco',10],['Doble surco',20],['Microsurco',30]]){
    await lab.getByRole('button',{name:`${title} ×${multiplier}`,exact:true}).click();
    await expect.poll(()=>preview.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
    const zones=Number(await lab.locator('dt').filter({hasText:/^Zonas$/}).evaluate(node=>node.nextElementSibling.textContent));
    const colors=parseInt(await lab.locator('dt').filter({hasText:/^Paleta$/}).evaluate(node=>node.nextElementSibling.textContent),10);
    expect(colors).toBe(4);
    expect(zones).toBe(colors*multiplier);
  }
  await lab.getByRole('button',{name:/^Precisión.*96 × 96/}).click();
  await expect(lab.getByText('96 × 96 celdas',{exact:true})).toBeVisible();
  await expect(lab.getByText('32%',{exact:true})).toBeVisible();
  await expect(lab.getByText('100 min',{exact:true})).toBeVisible();
  await expect(lab.getByText('Umbral de tinta fuerte',{exact:true})).toHaveCount(0);
  await expect(save).toBeEnabled();
  expect(saves).toHaveLength(0);
  await lab.getByLabel(/Nota del cambio/).fill('Bordes más visibles');
  await save.click();
  await expect(lab.getByText('En cola para la próxima ejecución de GitHub Actions')).toBeVisible();
  expect(saves).toHaveLength(1);
  expect(saves[0]).toMatchObject({previousId:0,settings:{ink:{seamWidth:.005}},note:'Bordes más visibles'});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
