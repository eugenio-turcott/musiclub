import {expect, test} from '@playwright/test';
import sharp from 'sharp';
import {communityAccount} from './community-session.mjs';
import {drawingDraftInput} from '../../src/utils/pintadiscoDrawingDraft.mjs';

const first = {
  id: '34317cd5-72c1-45f0-924e-d8ef683bfb70',
  title: 'Primer disco',
  format: 'ALBUM',
  artist: 'Música del club',
  cover: '/annual/2026/covers/angine.webp',
  colors: [],
  path: '/albumes/musica-del-club-primer-disco',
  links: [
    {id:'spotify', name:'Spotify', href:'https://open.spotify.com/album/0000000000000000000001'},
    {id:'apple', name:'Apple Music', href:'https://music.apple.com/mx/album/fixture/1000'},
    {id:'youtube', name:'YouTube Music', href:'https://music.youtube.com/playlist?list=OLAK5uy_abc123defg'},
    {id:'deezer', name:'Deezer', href:'https://www.deezer.com/album/1234'},
  ],
};
const second = {...first, id: '6c8700fa-e878-4858-932d-bece7a8520f1', title: 'Segundo disco', format: 'EP', cover: '/annual/2026/covers/ariana.webp'};

async function openGame(page, path = '/pintadisco') {
  await page.route('**/*', route => {
    const {hostname} = new URL(route.request().url());
    return ['127.0.0.1', 'localhost'].includes(hostname) ? route.fallback() : route.abort();
  });
  await page.goto(path, {waitUntil:'domcontentloaded'});
}

test('the real catalog API returns playable covers and excludes the previous release', async ({request}) => {
  test.setTimeout(120000);
  const fixture = `http://127.0.0.1:${process.env.PLAYWRIGHT_FIXTURE_PORT || 54329}/__fixture/cover-drawing`;
  await request.post(fixture);
  try {
    const response = await request.get('/api/pinta-el-disco');
    expect(response.ok()).toBeTruthy();
    const drawn = await response.json();
    expect(drawn.title).toMatch(/^Pinta: /);
    expect(drawn.colors).toEqual(['#ce6928']);
    expect(drawn.links.some(link => link.name === 'Spotify')).toBeTruthy();
    expect((await request.get(drawn.cover)).headers()['content-type']).toContain('image/webp');
    const field = await request.get('/api/pinta-el-disco?campo=1');
    expect(field.ok()).toBeTruthy();
    const {releases} = await field.json();
    expect(releases).toHaveLength(2);
    expect(releases.every(release => release.title !== 'Pinta: don-toliver')).toBe(true);
    const search = await request.get('/api/pinta-el-disco?buscar=don+toliver');
    expect((await search.json()).releases.map(release=>release.title)).toEqual(['Pinta: don-toliver']);
    const card = releases.find(release => release.id === drawn.id);
    const playableArt = await request.get(card.cover);
    expect(playableArt.ok()).toBeTruthy();
    expect(playableArt.headers()['x-pintudisco-level']).toMatch(/^[123]$/);
    expect((await request.get('/api/pinta-el-disco/xp')).status()).toBe(401);
    const next = await request.get(`/api/pinta-el-disco?omitir=${drawn.id}`);
    expect((await next.json()).id).not.toBe(drawn.id);
    expect((await request.get('/api/pinta-el-disco?genero=hip-hop')).status()).toBe(404);
    expect((await request.get('/api/pinta-el-disco/portada/not-a-release')).status()).toBe(400);
  } finally {
    await request.delete(fixture);
  }
});

test('Pintadisco adds a found cover without replacing the random field and opens its capsule', async ({page,isMobile})=>{
  test.skip(isMobile,'The drawing field requires a desktop pointer.');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/api/pinta-el-disco?*',route=>{
    const query=new URL(route.request().url()).searchParams;
    return route.fulfill({json:{releases:query.has('buscar') ? [{...second,thumb:second.cover}] : [{...first,level:1}]}});
  });
  await page.route('**/annual/2026/covers/ariana.webp',async route=>{
    const original=await route.fetch();
    return route.fulfill({response:original,headers:{...original.headers(),'x-pintudisco-level':'2'}});
  });
  await openGame(page);
  const firstCover=page.getByRole('button',{name:/^Capturar Primer disco/});
  await expect(firstCover).toBeVisible();
  const search=page.getByRole('combobox',{name:'Buscar portada por título o artista'});
  await search.fill('segundo');
  await expect(page.getByRole('option',{name:/Segundo disco/})).toBeVisible();
  await search.press('ArrowDown');
  await search.press('Enter');
  const pinned=page.getByRole('complementary',{name:'Portada elegida'});
  await expect(pinned.getByRole('button',{name:'Capturar Segundo disco'})).toBeFocused();
  await expect(firstCover).toBeVisible();
  await pinned.getByRole('button',{name:'Capturar Segundo disco'}).click();
  await expect(page.getByRole('heading',{name:'Segundo disco'})).toBeVisible();
  await expect(page.locator('[data-capture-scene]')).toHaveCount(0);
  await expect(page.getByRole('button',{name:/^Surco /})).toBeVisible();
});

test('Pintadisco plays the enlarged capsule animation before showing the spinning record and coordinated modes',async({page,isMobile})=>{
  test.skip(isMobile,'The drawing field requires a desktop pointer.');
  await page.setViewportSize({width:1440,height:900});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.route('**/api/pinta-el-disco?*',route=>route.fulfill({json:{releases:[{...first,level:1}]}}));
  await openGame(page);
  await page.getByRole('button',{name:'Azar',exact:true}).click();
  const scene=page.locator('[data-capture-scene]');
  await expect(scene).toBeVisible();
  const capsule=scene.locator('[data-pintadisco-record]');
  expect(await capsule.evaluate(node=>node.offsetWidth)).toBeGreaterThan(200);
  const duration=await scene.getByText(first.title,{exact:true}).locator('..')
    .evaluate(node=>getComputedStyle(node).animationDuration);
  expect(duration).toBe('3.6s');
  await expect(scene).toHaveCount(0);

  const record=page.getByRole('region',{name:'Disco capturado'}).locator('[data-pintadisco-record]');
  await expect(record).toBeVisible();
  const ring=record.locator('textPath');
  await expect(ring).toHaveText(/ELIGE UN MODO.*MUSICLUB/);
  expect(await ring.evaluate(node=>Boolean(document.getElementById(node.getAttribute('href').slice(1))))).toBe(true);
  await expect(record.locator('svg')).toHaveCSS('animation-duration','14s');
  const fixtures=[
    ['easy','rgb(212, 245, 156)',null],['pixel','rgb(198, 232, 255)','grid'],
    ['guided','rgb(246, 170, 202)','sparkles'],['freehand','rgb(255, 139, 145)','pencil'],
  ];
  for(const [theme,color,icon] of fixtures){
    const card=page.locator(`[data-theme="${theme}"]`);
    await expect(card).toHaveCSS('background-color',color);
    if(icon)await expect(card.locator(`[data-ui-icon="${icon}"]`)).toBeVisible();
    else for(const digit of ['1','2','3'])await expect(card.getByText(digit,{exact:true})).toBeVisible();
  }
  for(const [title,side,xp] of [['Bloques',48,'1,500'],['Detalle',64,'2,000'],['Precisión',96,'3,000']]){
    const option=page.getByRole('button',{name:new RegExp(`^${title} `)});
    await expect(option).toContainText(`${side} × ${side} px`);
    await expect(option).toContainText(`+${xp} XP`);
  }
});

test('the Museo 3D uses completed club totals and can browse releases on any screen', async ({page,request})=>{
  const fixture=`http://127.0.0.1:${process.env.PLAYWRIGHT_FIXTURE_PORT || 54329}/__fixture/cover-drawing`;
  await request.post(fixture);
  try {
    await openGame(page);
    await page.getByRole('link',{name:'Museo 3D'}).click();
    await expect(page).toHaveURL(/\/pintadisco\/museo$/);
    await expect(page.getByRole('heading',{name:'Museo de Pintadisco'})).toBeVisible();
    const museum=page.getByRole('region',{name:'Galería de dibujos de Pintadisco'});
    await expect(museum).toBeVisible();
    await expect(page.locator('dl[aria-label="Progreso del club"] dd')).toHaveText(['3','2']);
    await expect(page.getByRole('heading',{name:'Pinta: angine'})).toBeVisible();
    await expect(museum.getByText('Dibujo de Eugenio',{exact:true})).toBeVisible();
    await expect(museum.getByText('87/100')).toBeVisible();
    await expect(museum.getByText('Fácil · Microsurco')).toBeVisible();
    const drawingPath=await page.locator('[aria-current=true] img').getAttribute('src');
    expect(drawingPath).toMatch(/^\/api\/pinta-el-disco\/museo\//);
    expect((await request.get(drawingPath)).headers()['content-type']).toBe('image/webp');
    await page.getByRole('button',{name:'Siguiente dibujo'}).click();
    await expect(page.getByRole('heading',{name:'Pinta: ariana'})).toBeVisible();
    await expect(museum.getByText('92/100')).toBeVisible();
    await expect(museum.getByText('Medio',{exact:true})).toBeVisible();
    await expect(page.getByRole('link',{name:'Ver release'})).toHaveAttribute('href',/pinta-ariana/);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  } finally {await request.delete(fixture);}
});

async function paint(page) {
  const canvas = page.getByRole('img', {name: 'Lienzo para dibujar'});
  await canvas.scrollIntoViewIfNeeded();
  const {x, y, width, height} = await canvas.boundingBox();
  const start = {x: x + width / 3, y: y + height / 3};
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 40, start.y + 35, {steps: 8});
  await page.mouse.up();
}

test('Pintadisco offers the same numbered palette in all three Fácil variants', async ({page, isMobile}) => {
  test.skip(isMobile, 'Gameplay requires a fine pointer.');
  test.setTimeout(120000);
  const palette = ['#261944', '#cf2173', '#13c4ac', '#fcab42'];
  const cover = Buffer.from(await sharp({create:{width:384,height:384,channels:3,background:palette[0]}})
    .composite(await Promise.all(palette.slice(1).map(async (color,index)=>({
      input: await sharp({create:{width:192,height:192,channels:3,background:color}}).png().toBuffer(),
      top:index<1?0:192,left:index===1?0:192,
    })))).webp().toBuffer());
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/api/pinta-el-disco?*', route => route.fulfill({json:{releases:[{...first,level:1}]}}));
  await page.route('**/api/pinta-el-disco/guias/*', route => route.fulfill({status:404}));
  await page.route('**/annual/2026/covers/angine.webp', route => route.fulfill({body:cover,contentType:'image/webp',
    headers:{'x-pintudisco-level':'1','x-pintadisco-palette':palette.join(',')}}));
  await openGame(page);
  await page.getByRole('button', {name:/^Capturar Primer disco/}).click();
  const variants = [['Surco',10],['Doble surco',20],['Microsurco',30]];
  for (const [name,density] of variants) {
    const choice=page.getByRole('button',{name:new RegExp(`^${name} `)});
    await expect(choice).toContainText(`×${density} zonas por color`);
    await choice.click();
    const canvas=page.getByRole('img',{name:'Lienzo para dibujar'});
    const guide=page.locator('svg[data-drawing-guide=numbers]');
    await expect(guide).toBeVisible();
    await expect(guide.locator('text')).toHaveCount(density*palette.length);
    await expect(page.getByRole('button',{name:'Máscaras guiadas + zonas + tinta'})).toHaveCount(0);
    await expect(page.getByRole('button',{name:/^Color [1-4]:/})).toHaveCount(4);
    const color=page.getByRole('button',{name:`Color 2: ${palette[1]}`});
    const labels=guide.locator('text').filter({hasText:/^2$/});
    const total=await labels.count();
    const empty=`0 de ${total} zonas correctas · 0%`;
    await expect(color).toHaveAttribute('aria-description',empty);
    await color.click();
    await expect(guide.locator('text')).toHaveCount(density*palette.length);
    await color.dblclick();
    await expect(guide.locator('text')).toHaveCount(total);
    await expect(guide.locator('text').filter({hasNotText:/^2$/})).toHaveCount(0);
    const label=labels.first();
    const {x,y}=await label.evaluate(node=>({x:Number(node.getAttribute('x')),y:Number(node.getAttribute('y'))}));
    const {x:left,y:top,width,height}=await canvas.boundingBox();
    const {width:baseWidth,height:baseHeight}=await canvas.evaluate(node=>({width:node.width,height:node.height}));
    const target={x:left+x*width/baseWidth,y:top+y*height/baseHeight};
    await page.mouse.click(target.x,target.y);
    const [r,g,b,a]=await canvas.evaluate((node,{x,y})=>Array.from(
      node.getContext('2d').getImageData(Math.floor(x),Math.floor(y),1,1).data),{x,y});
    expect([r,g,b,a]).toEqual([207,33,115,255]);
    const filled=`1 de ${total} zonas correctas · ${Math.floor(100/total)}%`;
    await expect(color).toHaveAttribute('aria-description',filled);
    await expect(color.locator('path[pathLength="100"]')).toHaveCount(1);
    if (density === 10) await color.dblclick();
    else if (density === 20) await page.keyboard.press('Escape');
    else await page.getByRole('button',{name:'Mostrando 2 Ver todos'}).click();
    await expect(guide.locator('text')).toHaveCount(density*palette.length);
    await page.getByRole('button',{name:`Color 1: ${palette[0]}`}).click();
    await page.mouse.click(target.x,target.y);
    await expect(color).toHaveAttribute('aria-description',filled);
    if (density===30) {
      const initial=(await label.boundingBox()).height;
      const more=page.getByRole('button',{name:'Acercar'});
      for(let step=0;step<24;step++) await more.click();
      await expect(page.getByRole('button',{name:/^Zoom 700%/})).toBeVisible();
      await expect(more).toBeDisabled();
      const enlarged=(await label.boundingBox()).height;
      expect(enlarged/initial).toBeGreaterThan(6.8);
      expect(enlarged/initial).toBeLessThan(7.2);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    }
    await page.getByRole('button',{name:'Cambiar dificultad'}).click();
  }
});

test('the chooser fits two rows on desktop and Pixel Art supports drag, undo, zoom and timed grading',async({page,isMobile})=>{
  test.skip(isMobile,'Gameplay requires a desktop pointer.');
  await page.setViewportSize({width:1024,height:600});
  await page.emulateMedia({reducedMotion:'reduce'});
  const art=await sharp({create:{width:128,height:128,channels:3,background:'#6433a5'}}).webp().toBuffer();
  await page.route('**/api/pinta-el-disco?*',route=>route.fulfill({json:{releases:[{...first,level:1}]}}));
  await page.route('**/api/pinta-el-disco/guias/*',route=>route.fulfill({status:404}));
  await page.route('**/annual/2026/covers/angine.webp',route=>route.fulfill({
    body:art,contentType:'image/webp',headers:{'x-pintadisco-palette':'#6433a5'},
  }));
  await openGame(page);
  await page.getByRole('button',{name:/^Capturar Primer disco/}).click();
  const easy=page.getByRole('region',{name:'Fácil, Pinta por números'});
  const pixel=page.getByRole('region',{name:'Medio, Pixel art'});
  const guided=page.getByRole('button',{name:/^Difícil /});
  const extreme=page.getByRole('button',{name:/^Extremo /});
  const [a,b,c,d]=await Promise.all([easy,pixel,guided,extreme].map(async item=>{await expect(item).toBeInViewport();return item.boundingBox();}));
  expect(a.y).toBe(b.y);
  expect(c.y).toBe(d.y);
  expect(c.y).toBeGreaterThan(a.y);
  expect(d.y+d.height).toBeLessThanOrEqual(600);
  for(const card of [easy,pixel]){
    await expect(card.getByRole('button')).toHaveCount(3);
    const area=await card.boundingBox();
    for(const option of await card.getByRole('button').all()){
      const button=await option.boundingBox();
      expect(button.y+button.height).toBeLessThan(area.y+area.height);
    }
  }
  await expect(page.getByRole('region',{name:'Disco capturado'}).locator('[data-pintadisco-record] svg')).toHaveCSS('animation-name','none');
  expect(await page.evaluate(()=>getComputedStyle(document.documentElement).overflow)).toBe('hidden');
  await pixel.getByRole('button',{name:/^Bloques /}).click();
  const guide=page.locator('svg[data-drawing-guide=numbers]');
  await expect(guide.locator('text')).toHaveCount(2304);
  await expect(page.locator('time')).toBeVisible();
  const canvas=page.getByRole('img',{name:'Lienzo para dibujar'});
  const {x,y,width,height}=await canvas.boundingBox();
  const meter=page.getByRole('progressbar',{name:'Porcentaje del lienzo pintado'});
  async function dragRow() {
    await page.mouse.move(x+width*.15,y+height*.4);
    await page.mouse.down();
    await page.mouse.move(x+width*.8,y+height*.4,{steps:6});
    await page.mouse.up();
  }
  await dragRow();
  await expect(meter).not.toHaveAttribute('value','0');
  await page.getByRole('button',{name:'Deshacer'}).click();
  await expect(meter).toHaveAttribute('value','0');
  await dragRow();
  const zoom=page.getByRole('button',{name:'Acercar'});
  for(let step=0;step<36;step++) await zoom.click();
  await expect(page.getByRole('button',{name:/^Zoom 1000%/})).toBeVisible();
  await expect(zoom).toBeDisabled();
  await page.getByRole('button',{name:'Calificar mi portada'}).click();
  const result=page.getByRole('region',{name:'Resultado'});
  await expect(result).toContainText('por completado y ritmo');
  await expect(result.getByRole('progressbar',{name:'Ritmo'})).toHaveAttribute('value','100');
});

test('Pintadisco resumes a private drawing from the profile and fills every remaining pixel',async({page,browser,isMobile,baseURL})=>{
  test.skip(isMobile,'The game requires a desktop pointer.');
  test.setTimeout(120000);
  const color='#a53171';
  const art=await sharp({create:{width:384,height:384,channels:3,background:color}}).webp().toBuffer();
  const awardId='00000000-0000-4000-8000-000000000094';
  let draft;
  let submissions=0;
  let submittedInk;
  let openRounds=0;
  let editAssessments=0;
  const firstGrade=Promise.withResolvers();
  const release={...first,artwork:first.cover,level:1,palette:[color]};
  const historical={id:'00000000-0000-4000-8000-000000000093', title:'Disco anterior',artist:'Música del club',
    artwork:second.cover,preview:null,progress:null,mode:'easy',completed:true,updated_at:'2026-12-28T12:00:00Z',score:84,xp:1185,ruleset:1};
  async function fixture(tab) {
    const {profile}=await communityAccount(tab);
    await tab.emulateMedia({reducedMotion:'reduce'});
    await tab.route('**/api/pinta-el-disco?*',route=>route.fulfill({json:{releases:[release]}}));
    await tab.route('**/api/pinta-el-disco/guias/*',route=>route.fulfill({status:404}));
    await tab.route('**/annual/2026/covers/angine.webp',route=>route.fulfill({body:art,contentType:'image/webp',
      headers:{'x-pintudisco-level':'1','x-pintadisco-palette':color}}));
    await tab.route('**/api/pinta-el-disco/xp',async route=>{
      const method=route.request().method();
      if (method==='POST') {openRounds++;return route.fulfill({json:{roundId:awardId,level:1}});}
      if (method==='PUT') {
        submissions++;
        expect(route.request().headers()['x-pintudisco-round']).toBe(awardId);
        const ink=route.request().postDataBuffer();
        if (submissions===1) {
          submittedInk=ink;
          await firstGrade.promise;
          return route.fulfill({status:503,json:{error:'Intenta de nuevo.'}});
        }
        expect(ink).toEqual(submittedInk);
        return route.fulfill({json:{total:100,completion:100,pace:100,elapsedSeconds:22,targetSeconds:90,xp:750,level:1,totalXP:750}});
      }
      return route.fulfill({json:{total:0}});
    });
    await tab.route('**/api/pinta-el-disco/partidas*',route=>{
      const method=route.request().method();
      if (method==='PATCH') {
        const {id,revision,publish}=route.request().postDataJSON();
        expect([id,revision]).toEqual([draft.id,draft.revision]);
        draft.published_at=publish ? new Date().toISOString() : null;
        return route.fulfill({json:{published_at:draft.published_at}});
      }
      if (method==='PUT') {
        const body=drawingDraftInput(route.request().postDataJSON());
        expect(body?.owner).toBe(profile.id);
        expect(body.revision).toBe(draft?.revision || 0);
        const revised=body.assessment ? {total:96,shape:94,color:98,composition:96} : null;
        if (revised) {
          editAssessments++;
          const edited=Buffer.from(body.assessment,'base64');
          expect(edited).toHaveLength(64*64*4);
          expect(edited).not.toEqual(submittedInk);
          expect(body.roundId).toBe(awardId);
        }
        draft={id:body.id,album_id:body.albumId,mode:body.mode,title:first.title,artist:first.artist,artwork:first.cover,
          drawing:body.drawing,preview:body.preview,progress:body.progress,completed:body.completed,
          scored:submissions>1,score:revised?.total || (submissions>1?100:null),xp:750,level:1,ruleset:3,published_at:null,
          round_id:body.roundId,revision:body.revision+1,updated_at:new Date().toISOString()};
        return route.fulfill({json:{revision:draft.revision,revision_grade:revised}});
      }
      const params=new URL(route.request().url()).searchParams;
      if (params.get('id')===historical.id) return route.fulfill({json:{release:{...second,artwork:second.cover},
        draft:{...historical,mode:'medium',revision:0,scored:true,round_id:historical.id}}});
      if (params.has('id')) return route.fulfill({json:{release,draft}});
      if (params.has('album')) return route.fulfill({json:{draft:draft?.album_id===params.get('album') &&
        draft.mode===params.get('mode') && !draft.completed ? draft : null}});
      return route.fulfill({json:{drawings:draft?[draft,historical]:[historical],more:false}});
    });
  }
  async function fillZones(tab,from,to) {
    const labels=tab.locator('svg[data-drawing-guide=numbers] text');
    const canvas=tab.getByRole('img',{name:'Lienzo para dibujar'});
    await expect(labels).toHaveCount(10);
    const bounds=await canvas.boundingBox();
    const original=await canvas.evaluate(node=>({width:node.width,height:node.height}));
    for(let index=from;index<to;index++){
      const {x,y}=await labels.nth(index).evaluate(node=>({x:+node.getAttribute('x'),y:+node.getAttribute('y')}));
      await tab.mouse.click(bounds.x+x*bounds.width/original.width,bounds.y+y*bounds.height/original.height);
    }
  }
  await fixture(page);
  await page.goto('/pintadisco');
  await expect(page.getByRole('link',{name:/XP en Pintadisco/}))
    .toHaveAttribute('href','/profile?tab=pintadisco#mis-partidas-pintadisco');
  await page.getByRole('button',{name:/^Capturar Primer disco/}).click();
  await page.getByRole('button',{name:/^Surco /}).click();
  await fillZones(page,0,1);
  await expect(page.getByRole('status').filter({hasText:'Guardado en Mi Perfil'})).toBeVisible();
  expect(draft.progress).toBeGreaterThan(0);
  expect(submissions).toBe(0);
  const device=await browser.newContext({baseURL,viewport:{width:1280,height:720}});
  try {
    const restored=await device.newPage();
    await fixture(restored);
    await restored.goto('/profile?tab=pintadisco');
    const archived=restored.getByRole('article').filter({hasText:historical.title});
    await expect(archived.getByText('84/100')).toBeVisible();
    await expect(archived.getByText(/1[,.]185 XP|1185 XP/)).toBeVisible();
    await expect(archived.getByRole('img',{name:`Portada original de ${historical.title}`})).toBeVisible();
    await expect(archived.getByRole('progressbar')).toHaveCount(0);
    const card=restored.getByRole('article').filter({hasText:first.title}).filter({hasText:'En curso'});
    await expect(card.getByRole('progressbar')).toHaveAttribute('value',String(draft.progress));
    await expect(card.getByRole('img',{name:`Tu dibujo de ${first.title}`})).toBeVisible();
    await card.getByRole('link',{name:'Continuar'}).click();
    const swatch=restored.getByRole('button',{name:`Color 1: ${color}`});
    await expect(swatch).toHaveAttribute('aria-description','1 de 10 zonas correctas · 10%');
    await fillZones(restored,1,10);
    const meter=restored.getByRole('progressbar',{name:'Porcentaje del lienzo pintado'});
    await expect(meter).toHaveAttribute('value','100');
    await expect(swatch).toBeDisabled();
    await expect(swatch).toHaveAttribute('aria-description','10 de 10 zonas correctas · 100% · Completado');
    await expect(swatch.locator('[data-ui-icon=check]')).toBeVisible();
    await restored.getByRole('button',{name:'Deshacer'}).click();
    await expect(swatch).toBeEnabled();
    await expect(swatch.locator('[data-ui-icon=check]')).toHaveCount(0);
    await fillZones(restored,9,10);
    await expect(meter).toHaveAttribute('value','100');
    const opaque=await restored.getByRole('img',{name:'Lienzo para dibujar'}).evaluate(node=>
      node.getContext('2d').getImageData(0,0,node.width,node.height).data.every((value,index)=>index%4!==3||value===255));
    expect(opaque).toBe(true);
    await restored.getByRole('button',{name:'Calificar mi portada'}).click();
    const grading=restored.getByRole('progressbar',{name:'Calificando tu portada'});
    const result=restored.getByRole('region',{name:'Resultado'});
    await expect(grading).toBeVisible();
    await expect(grading).not.toHaveAttribute('aria-valuenow',/./);
    await expect.poll(()=>submissions).toBe(1);
    await expect(result).toHaveCount(0);
    expect(draft.completed).toBe(false);
    firstGrade.resolve();
    const retry=restored.getByRole('button',{name:'Reintentar calificación'});
    await expect(retry).toBeVisible();
    await expect(result).toHaveCount(0);
    await retry.click();
    await expect(result).toContainText('100/100');
    await expect(result.getByRole('progressbar',{name:'Lienzo completado'})).toHaveAttribute('value','100');
    await expect(result.getByRole('status')).toContainText('+750 XP');
    await expect.poll(()=>draft.completed).toBe(true);
    expect(submissions).toBe(2);
    await restored.goto('/profile?tab=pintadisco');
    const finished=restored.getByRole('article').filter({hasText:first.title});
    await finished.getByRole('button',{name:'Exhibir públicamente'}).click();
    await expect(finished.getByRole('button',{name:'Retirar del Museo'})).toBeVisible();
    await finished.getByRole('button',{name:'Retirar del Museo'}).click();
    await expect(finished.getByRole('button',{name:'Exhibir públicamente'})).toBeVisible();
    await finished.getByRole('link',{name:'Editar dibujo'}).click();
    await expect(meter).toHaveAttribute('value','100');
    await restored.getByRole('button',{name:'Borrar zona'}).click();
    await fillZones(restored,0,1);
    await expect(meter).not.toHaveAttribute('value','100');
    await expect(swatch).toBeEnabled();
    const beforeEdit=openRounds;
    await restored.getByRole('button',{name:'Calificar mi portada'}).click();
    await expect(result).toContainText('96/100');
    await expect(result.getByRole('status')).toContainText('750 XP de la partida original');
    expect([submissions,openRounds,editAssessments]).toEqual([2,beforeEdit,1]);
    await restored.goto('/profile?tab=pintadisco');
    await archived.getByRole('link',{name:'Empezar a pintar'}).click();
    await expect(restored.getByRole('img',{name:'Lienzo para dibujar'})).toBeVisible();
    await expect(restored.getByRole('region',{name:'Disco de la partida'})).toContainText('Difícil');
    await expect(meter).toHaveAttribute('value','0');
    expect(openRounds).toBe(beforeEdit);

    const preserved = draft;
    await restored.getByRole('button',{name:'Cambiar dificultad',exact:true}).click();
    await expect(restored.getByRole('heading',{name:second.title,exact:true})).toBeVisible();
    await expect(restored.getByRole('region',{name:'Disco capturado'}).getByText(/Nivel [1-3]/)).toBeVisible();
    await restored.getByRole('button',{name:/^Extremo /}).click();
    await expect(restored.getByRole('img',{name:'Lienzo para dibujar'})).toBeVisible();
    await expect(restored.getByRole('region',{name:'Disco de la partida'})).toContainText('Extremo');
    await expect(meter).toHaveAttribute('value','0');
    expect(draft).toEqual(preserved);
    expect(submissions).toBe(2);
  } finally {
    firstGrade.resolve();
    await device.close();
  }
});

test('Pintadisco replaces the old game link and explains desktop availability', async ({page, isMobile}) => {
  const attempts = [];
  page.on('request', request => {if (new URL(request.url()).pathname === '/api/pinta-el-disco') attempts.push(request.url());});
  await page.setViewportSize({width: 390, height: 830});
  await openGame(page, '/pintudisco');
  await expect(page).toHaveURL(/\/pintadisco$/);
  await expect(page.getByRole('heading', {name:'Pintadisco.'})).toBeVisible();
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
    await expect(page.getByRole('region', {name: 'Campo de portadas'})).toBeVisible();
  }
  if (isMobile) expect(attempts).toEqual([]);
});

test('Pintadisco scores and exports trace and freehand on desktop', async ({page, isMobile}) => {
  test.skip(isMobile, 'Gameplay requires a wide window and a fine pointer.');
  test.setTimeout(120000);
  await page.setViewportSize({width: 1440, height: 800});
  await page.emulateMedia({reducedMotion:'reduce'});
  let served = [first, second];
  let coverDownload;
  let waitForGameDownload = false;
  const workers = [];
  page.on('worker', worker => workers.push(worker.url()));
  await page.route('**/api/pinta-el-disco?*', async route => {
    await route.fulfill({json: {releases:served}});
  });
  await page.route('**/annual/2026/covers/{angine,ariana}.webp', async route => {
    if (waitForGameDownload) await coverDownload.promise;
    const response = await route.fetch();
    const level = route.request().url().endsWith('angine.webp') ? '2' : '3';
    const palette = Array.from({length:level === '2' ? 23 : 51}, (_, i) => `#${(100000 + i * 5143).toString(16).padStart(6,'0')}`);
    await route.fulfill({response, headers:{...response.headers(),'x-pintudisco-level':level,'x-pintadisco-palette':palette.join(',')}});
  });
  await openGame(page);
  await expect(page.getByRole('heading', {name: first.title})).toHaveCount(0);
  const target = page.getByRole('button', {name: /^Capturar Primer disco/});
  await target.hover();
  const focused = page.locator('[data-spotlight]');
  await expect(focused.getByText(first.title, {exact:true})).toBeVisible();
  await expect(focused.getByText(first.artist, {exact:true})).toBeVisible();
  expect((await focused.boundingBox()).width).toBeGreaterThan((await target.boundingBox()).width);
  await target.click();
  await expect(page.getByRole('heading', {name: first.title})).toBeVisible();
  const captured = page.getByRole('region',{name:'Disco capturado'});
  await expect(captured.getByText('Nivel 2',{exact:true})).toBeVisible();
  await expect(captured.getByText('1,000 XP base',{exact:true})).toBeVisible();
  coverDownload = Promise.withResolvers();
  waitForGameDownload = true;
  await page.getByRole('button', {name: /^Difícil/}).click();
  const progress = page.getByRole('progressbar', {name: 'Preparando Pintadisco'});
  await expect(progress).toHaveAttribute('aria-valuenow', '14');
  coverDownload.resolve();
  waitForGameDownload = false;
  const listening = page.getByRole('link', {name: /Escuchar Primer disco en Spotify/});
  await expect(listening).toHaveAttribute('target', '_blank');
  for (const {name, href} of first.links) {
    const link = page.getByRole('link', {name: `Escuchar Primer disco en ${name}, abre otra pestaña`});
    await expect(link).toHaveAttribute('href', href);
    await expect(link.locator('svg')).toBeVisible();
  }
  const guide = page.locator('canvas[data-drawing-guide=gray]');
  const masks = page.locator('canvas[data-drawing-guide=ink]');
  await expect(guide).toBeVisible();
  expect(workers.length).toBeGreaterThan(0);
  const grayscaleGuide = page.getByRole('button', {name: 'Blanco y negro'});
  const hybridGuide = page.getByRole('button', {name: 'Máscaras guiadas + zonas + tinta'});
  const intensity = page.getByRole('slider', {name:'Intensidad de blanco y negro'});
  const maskIntensity = page.getByRole('slider', {name:'Intensidad de máscaras y tinta'});
  const paintMeter = page.getByRole('progressbar', {name:'Porcentaje del lienzo pintado'});
  await expect(guide).toHaveCSS('opacity', '0.68');
  await expect(maskIntensity).toBeDisabled();
  await intensity.press('End');
  await hybridGuide.click();
  await maskIntensity.press('Home');
  await expect(masks).toHaveCSS('opacity', '0');
  await expect(guide).toHaveCSS('opacity', '1');
  await maskIntensity.press('End');
  await expect(masks).toHaveCSS('opacity', '1');
  await grayscaleGuide.click();
  await expect(guide).toBeHidden();
  await expect(masks).toBeVisible();
  await hybridGuide.click();
  await expect(masks).toBeHidden();
  await page.getByRole('button', {name:'Lápiz de grosor fijo'}).click();
  await expect(page.getByRole('slider', {name:'Grosor del pincel'})).toBeDisabled();
  await page.getByRole('button', {name:'Pincel'}).click();
  await expect(paintMeter).toHaveAttribute('value','0');
  const meterLabel=page.getByText('Lienzo pintado',{exact:true});
  const meterValue=paintMeter.locator('..').getByText('0%',{exact:true});
  expect((await meterValue.boundingBox()).y).toBeGreaterThan((await meterLabel.boundingBox()).y);
  expect(await meterValue.evaluate(element=>parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThan(18);
  expect(await page.getByRole('img', {name:'Lienzo para dibujar'}).evaluate(element =>
    element.getContext('2d').getImageData(0, 0, element.width, element.height).data.some(Boolean))).toBe(false);

  await expect(page.getByRole('button', {name: /contornos con IA/})).toHaveCount(0);

  const board = page.getByRole('img', {name: 'Lienzo para dibujar'});
  await expect(board).toHaveAttribute('width', '896');
  const {width, height} = await board.boundingBox();
  expect(width).toBeGreaterThanOrEqual(425);
  expect(height).toBeCloseTo(width, 0);
  const visible = await page.getByRole('region', {name: 'Área del lienzo'}).boundingBox();
  expect(visible.y + visible.height).toBeLessThan(800);
  await expect(page.getByRole('img', {name: 'Portada de referencia de Primer disco'})).toBeVisible();
  const toolLabels = await page.getByRole('group', {name: 'Herramientas de dibujo'}).getByRole('button')
    .evaluateAll(items => items.map(button => button.textContent.trim()));
  expect(toolLabels.every(label => !label)).toBe(true);
  await page.getByRole('button', {name: 'Acercar'}).click();
  await expect(page.getByRole('button', {name: /Zoom 125%/})).toBeVisible();
  expect((await board.boundingBox()).width).toBeGreaterThan(width);
  await page.getByRole('button', {name: 'Alejar'}).click();
  expect((await board.boundingBox()).width).toBeCloseTo(width, 0);
  await expect(page.getByText('Más colores')).toBeVisible();
  await expect(page.locator('summary').filter({hasText:'Más colores'})).toHaveCount(0);
  expect(await page.getByRole('button', {name: /^Color #/}).count()).toBeGreaterThan(16);
  await page.getByRole('button', {name: 'Gotero'}).click();
  const sampler = page.getByRole('button', {name: 'Tomar color de la portada'});
  await expect(sampler).toBeEnabled();
  await sampler.press('Enter');
  await expect(page.getByRole('button', {name:'Pincel'})).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', {name: 'Calificar mi portada'})).toBeDisabled();

  await paint(page);
  await expect(page.getByRole('button', {name: 'Calificar mi portada'})).toBeEnabled();
  await page.getByRole('button', {name: 'Deshacer'}).click();
  await expect(page.getByRole('button', {name: 'Calificar mi portada'})).toBeDisabled();
  const box = await board.boundingBox();
  const pointer = (x, y) => page.mouse.move(box.x + x * box.width, box.y + y * box.height, {steps:6});
  await pointer(.31, .31);
  const cursor = board.locator('..').locator('span[aria-hidden="true"]');
  await expect(cursor).toBeVisible();
  expect((await cursor.boundingBox()).width).toBeCloseTo(26 * box.width / 896, 0);
  await page.mouse.down();
  await pointer(.68, .31);
  await pointer(.68, .68);
  await pointer(.31, .68);
  await pointer(.31, .31);
  await page.mouse.up();
  const fillSwatch = page.getByRole('button', {name:/^Color #/}).nth(2);
  const fillColor = (await fillSwatch.getAttribute('aria-label')).slice(-6);
  await fillSwatch.click();
  await page.getByRole('button', {name:'Rellenar'}).click();
  await board.click({position:{x:box.width / 2, y:box.height / 2}});
  const png = await board.locator('..').screenshot({scale:'css'});
  const {data, info} = await sharp(png).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const center = (Math.floor(info.height / 2) * info.width + Math.floor(info.width / 2)) * 3;
  expect(data.subarray(center, center + 3).toString('hex')).toBe(fillColor);
  expect(await board.evaluate(element => element.getContext('2d').getImageData(
    Math.floor(element.width * .22), Math.floor(element.height * .22), 1, 1).data[3])).toBe(0);
  await expect.poll(async () => Number(await paintMeter.getAttribute('value'))).toBeGreaterThan(12);
  const painted = Number(await paintMeter.getAttribute('value'));
  const paintOpacity = page.getByRole('slider', {name:'Opacidad del dibujo'});
  const paintedImage = await board.evaluate(element => element.toDataURL());
  await paintOpacity.press('Home');
  await expect(board).toHaveCSS('opacity','0');
  await expect(paintMeter).toHaveAttribute('value',String(painted));
  expect(await board.evaluate(element => element.toDataURL())).toBe(paintedImage);
  await paintOpacity.press('End');
  await expect(board).toHaveCSS('opacity','1');
  await page.getByRole('button', {name:'Borrar'}).click();
  await paint(page);
  await expect.poll(async () => Number(await paintMeter.getAttribute('value'))).toBeLessThan(painted);
  await page.getByRole('button', {name:'Deshacer'}).click();
  await expect(paintMeter).toHaveAttribute('value',String(painted));
  await page.getByRole('button', {name:'Deshacer'}).click();
  await page.getByRole('button', {name:'Deshacer'}).click();
  await expect(paintMeter).toHaveAttribute('value','0');

  await page.getByRole('button', {name: 'Rellenar'}).click();
  await paint(page);
  const filled = await board.evaluate(element => element.toDataURL());
  await page.getByRole('button', {name: 'Deshacer'}).click();
  await page.getByRole('button', {name: 'Acercar'}).click();
  await paint(page);
  await expect.poll(() => board.evaluate(element => element.toDataURL())).toBe(filled);
  const uploads = [];
  page.on('request', request => {if (request.method() === 'POST' && request.postData()?.includes('data:image/png')) uploads.push(request.url());});
  await page.getByRole('button', {name: 'Calificar mi portada'}).click();
  const result = page.getByRole('region', {name: 'Resultado'});
  await expect(result).toContainText('de parecido visual');
  await expect(result.getByRole('img')).toHaveCount(2);
  await expect(result.getByRole('img', {name: 'Portada original de Primer disco'})).toBeVisible();
  await result.getByRole('button', {name:'Compartir a stories'}).click();
  const dialog = page.getByRole('dialog', {name:'Compartir resultado a stories'});
  await expect(dialog.getByRole('img', {name:/dibujo.*portada original.*modo Difícil.*de 100/})).toBeVisible();
  const download = page.waitForEvent('download');
  await dialog.getByRole('button', {name:'Descargar PNG'}).click();
  const artwork = await download;
  expect(artwork.suggestedFilename()).toBe('pintadisco-musiclub-story.png');
  const metadata = await sharp(await artwork.path()).metadata();
  expect([metadata.format, metadata.width, metadata.height]).toEqual(['png', 1080, 1920]);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect(uploads).toEqual([]);

  await page.getByRole('button', {name: 'Pintadisco', exact:true}).click();
  await expect(page).toHaveURL(/\/pintadisco$/);
  served = [{...second,links:[first.links[0]]}];
  await page.getByRole('button', {name: 'Buscar más portadas'}).click();
  await expect(page.getByRole('button', {name: /Capturar Primer disco/})).toHaveCount(0);
  await page.getByRole('button', {name: 'Azar'}).click();
  await expect(captured.getByText('Nivel 3',{exact:true})).toBeVisible();
  await expect(captured.getByText('2,000 XP base',{exact:true})).toBeVisible();
  coverDownload = Promise.withResolvers();
  waitForGameDownload = true;
  await page.getByRole('button', {name: /^Extremo/}).click();
  await expect(progress).toHaveAttribute('aria-valuenow', '14');
  coverDownload.resolve();
  waitForGameDownload = false;
  await expect(page.getByRole('heading', {name: second.title})).toBeVisible();
  await expect(page.getByRole('img', {name: 'Portada de referencia de Segundo disco'})).toBeVisible();
  await expect(page.getByRole('link', {name: /Buscar Segundo disco en Apple Music/})).toHaveAttribute('href', /music\.apple\.com\/search\?term=/);
  await expect(page.getByRole('link', {name: /Buscar Segundo disco en Deezer/})).toBeVisible();
  await expect(page.getByRole('link', {name: /Buscar Segundo disco en YouTube Music/})).toBeVisible();
  await expect(guide).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Rellenar'})).toHaveCount(0);
  await expect(paintMeter).toHaveAttribute('value','0');
  await paint(page);
  await expect.poll(async () => Number(await paintMeter.getAttribute('value'))).toBeGreaterThan(0);
  const hardDrawing = await board.evaluate(element => element.toDataURL());
  await paintOpacity.press('Home');
  await page.getByRole('button', {name: 'Calificar mi portada'}).click();
  await expect(result.getByRole('img', {name:'Tu dibujo terminado'})).toHaveAttribute('src', hardDrawing);
  await expect(result.getByRole('img', {name: 'Portada original de Segundo disco'})).toBeVisible();
  await result.getByRole('button', {name:'Compartir a stories'}).click();
  await expect(dialog.getByRole('img', {name:/dibujo.*portada original.*modo Extremo.*de 100/})).toBeVisible();
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
