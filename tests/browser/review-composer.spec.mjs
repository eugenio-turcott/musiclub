import {test, expect} from '@playwright/test';
import {communityAccount} from './community-session.mjs';
import {albums} from './fixtures.mjs';
import {REVIEW_CRITERIA} from '../../src/utils/reviewCriteria.mjs';

async function expectThreeThreeGeneral(criteria) {
  const boxes=await criteria.evaluate(node=>Array.from(node.children).map(child=>{const r=child.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,width:r.width};}));
  expect(boxes).toHaveLength(7);
  for(const offset of [0,3])expect(Math.max(...boxes.slice(offset,offset+3).map(b=>b.y))-Math.min(...boxes.slice(offset,offset+3).map(b=>b.y))).toBeLessThan(2);
  expect(boxes[3].y).toBeGreaterThan(boxes[0].y);
  expect(boxes[6].y).toBeGreaterThan(boxes[3].y);
  expect(Math.abs(boxes[6].x-boxes[0].x)).toBeLessThan(2);
  expect(Math.abs(boxes[6].right-boxes[2].right)).toBeLessThan(2);
}

async function captureEditor(page, target, path) {
  // A fixed site navbar must not be stitched into a screenshot of the editor below it.
  await page.getByRole('banner').evaluate(node=>node.setAttribute('data-review-preview-banner',''));
  await target.screenshot({path,animations:'disabled',style:'[data-review-preview-banner] { visibility: hidden !important; }'});
}

async function openComposer(page) {
  const {profile} = await communityAccount(page);
  const writes = [];
  await page.route('**/rest/v1/public_reviews*', route => route.fulfill({json:[]}));
  await page.route('**/rest/v1/reviews*', route => {
    if (route.request().method() === 'POST') {
      const data = route.request().postDataJSON(), row = Array.isArray(data) ? data[0] : data;
      writes.push(row);
      return route.fulfill({status:201,json:[{...row,id:'composer-review',created_at:'2026-12-04T12:00:00Z'}]});
    }
    return route.fulfill({json:null});
  });
  await page.route('**/api/reviews/continuations*', route => route.fulfill({json:{continuations:[]}}));
  await page.route('**/api/catalog', route => route.request().method()==='POST' ? route.fulfill({json:{success:true}}) : route.continue());
  await page.goto('/albumes/artista-de-prueba-azul');
  await page.getByRole('button',{name:'Reseñar',exact:true}).click();
  return {form:page.getByRole('group',{name:'Formulario de reseña',exact:true}), writes, profile};
}

test('compact composer keeps steps and actions on one row with usable score targets', async({page}, info) => {
  const {form} = await openComposer(page);
  const steps = form.getByRole('navigation',{name:'Pasos de tu reseña'});
  const boxes = await steps.getByRole('button').evaluateAll(nodes => nodes.map(node => {const r=node.getBoundingClientRect();return {y:r.y,height:r.height};}));
  expect(Math.max(...boxes.map(b=>b.y))-Math.min(...boxes.map(b=>b.y))).toBeLessThan(2);
  for (const score of [1,5,10]) {
    const target = form.getByRole('button',{name:String(score),exact:true});
    await expect(target).toHaveAttribute('aria-pressed','false');
    await expect.poll(async()=>(await target.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
  await expect(form.getByRole('button',{name:'Siguiente',exact:true})).toBeDisabled();
  const formBox = await form.boundingBox();
  expect(formBox.height).toBeLessThan(650);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await captureEditor(page,page.getByRole('region',{name:'Editor de reseña',exact:true}),`outputs/v1255/composer-${info.project.name}.png`);
  const next=await form.getByRole('button',{name:'Siguiente',exact:true}).boundingBox();
  const previous=await form.getByRole('button',{name:'Anterior',exact:true}).boundingBox();
  expect(Math.abs(next.y-previous.y)).toBeLessThan(2);
  await form.locator('summary').filter({hasText:'Ajuste con deslizador'}).click();
  await expect(form.getByRole('slider')).toHaveAttribute('aria-valuetext','Sin calificar');
  await form.getByRole('slider').focus();
  await form.getByRole('slider').press('ArrowRight');
  await expect(form.getByRole('button',{name:'2',exact:true})).toHaveAttribute('aria-pressed','true');
  const picker=form.getByRole('combobox',{name:'Elegir canción',exact:true});
  if(await picker.isVisible()) await picker.selectOption('2');
  else await form.getByRole('button',{name:'Ir a Tercera canción, Disco 2',exact:true}).click();
  await expect(form.getByRole('heading',{name:'Tercera canción',exact:true})).toBeVisible();
  await expect(form).toContainText('Disco 2 · Pista');
  await expect(form.getByRole('button',{name:'Ir a Criterios',exact:true})).toBeDisabled();
});

test('all answers and the favorite reach the original submission unchanged', async({page},info) => {
  const {form,writes,profile} = await openComposer(page);
  await form.getByRole('button',{name:'8',exact:true}).click();
  await expect(form.getByRole('progressbar',{name:'Canciones calificadas'})).toHaveAttribute('aria-valuenow','1');
  await form.getByRole('button',{name:'Siguiente',exact:true}).click();
  await form.getByRole('button',{name:'9',exact:true}).click();
  await form.getByRole('button',{name:'Favorita',exact:true}).click();
  await form.getByRole('button',{name:'Siguiente',exact:true}).click();
  await expect(form).toContainText('Disco 2 · Pista');
  await form.getByRole('button',{name:'7',exact:true}).click();
  await captureEditor(page,page.getByRole('region',{name:'Editor de reseña',exact:true}),`outputs/v1255/rated-${info.project.name}.png`);
  await form.getByRole('button',{name:'Ir a Criterios',exact:true}).click();
  await expect(form.getByRole('button',{name:/^Ir a .*sin calificar$/})).toHaveCount(7);
  const names=['Producción','Composición','Letras','Originalidad','Cohesión','Replay Value','Calificación General'];
  const scores=[4,5,3,5,4,5,9];
  for(let i=0;i<names.length;i++) {
    await form.getByRole('button',{name:`${names[i]}: ${scores[i]} de ${i===6?10:5}`,exact:true}).click();
    await form.getByRole('button',{name:i===6?'Ver Resumen':'Siguiente',exact:true}).click();
  }
  await form.getByRole('textbox').fill('Una reseña completa desde el nuevo formulario.');
  await form.getByRole('button',{name:'Favorita: Tercera canción',exact:true}).click();
  await form.getByRole('button',{name:'Inspirado / Feliz',exact:true}).click();
  await expect(form).toContainText('8.40 / 10');
  const summary=form.getByRole('region',{name:'Resumen de tu reseña',exact:true});
  const criterionIcons=summary.getByRole('region',{name:'Criterios del Álbum',exact:true}).getByRole('button',{name:/^Editar /}).locator('svg');
  const rgb=hex=>`rgb(${hex.slice(1).match(/../g).map(value=>parseInt(value,16)).join(', ')})`;
  expect(await criterionIcons.evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).color))).toEqual(REVIEW_CRITERIA.map(criterion=>rgb(criterion[4])));
  if(info.project.name==='mobile')await expectThreeThreeGeneral(criterionIcons.first().locator('xpath=../..'));
  const moodIcons=summary.getByRole('group',{name:'Estado de ánimo',exact:true}).locator('.mood-icon');
  expect(await moodIcons.evaluateAll(nodes=>nodes.every(node=>{const r=node.getBoundingClientRect();return r.width>=56&&r.height>=56;}))).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await captureEditor(page,form,`outputs/v1255/summary-${info.project.name}.png`);
  await form.getByRole('button',{name:/Publicar reseña/}).click();
  await expect.poll(()=>writes.length).toBe(1);
  expect(writes[0].track_ratings).toEqual({'track-0':8,'qa-second':9,'qa-third':7});
  expect(writes[0].favorite_track).toBe('qa-third');
  expect(writes[0].rating_general).toBe(9);
  for(let i=0;i<6;i++) expect(writes[0][`rating_${['produccion','composicion','letras','originalidad','cohesion','replay'][i]}`]).toBe(scores[i]);
  expect(writes[0].comment).toBe('Una reseña completa desde el nuevo formulario.');
  expect(writes[0].feeling).toBe('Inspirado / Feliz');
  await expect.poll(()=>page.evaluate(key=>localStorage.getItem(key),`musiclub_draft_${albums[0].id}_${profile.id}`)).toBeNull();
});

test('registered review keeps the blue panel and colored criteria, with larger mood and expandable track notes',async({page},info)=>{
  const {own}=await communityAccount(page);
  const perfect={...own[0],...Object.fromEntries(REVIEW_CRITERIA.map(([key,,,max])=>[key,max])),track_ratings:{'qa-third':10,'qa-second':10,'track-0':10}};
  await page.route('**/rest/v1/reviews*',route=>route.fulfill({json:perfect}));
  await page.goto('/albumes/artista-de-prueba-azul');
  await page.getByRole('button',{name:'Editar reseña',exact:true}).click();
  const receipt=page.getByRole('region',{name:'Tu reseña registrada',exact:true});
  await expect(receipt.getByText('Tu Review Registrada',{exact:true})).toBeVisible();
  await expect(receipt.getByRole('button',{name:'Editar Review',exact:true})).toBeVisible();
  const mood=receipt.locator('.mood-icon');
  await expect.poll(async()=>(await mood.boundingBox())?.width).toBeGreaterThanOrEqual(64);
  const criteria=receipt.getByLabel('Criterios de la reseña',{exact:true});
  await expect(criteria.locator('svg')).toHaveCount(7);
  const rgb=hex=>`rgb(${hex.slice(1).match(/../g).map(value=>parseInt(value,16)).join(', ')})`;
  expect(await criteria.locator('svg').evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).color))).toEqual(REVIEW_CRITERIA.map(criterion=>rgb(criterion[4])));
  const rating=receipt.getByLabel('Promedio ponderado de tu reseña',{exact:true});
  await expect(rating).not.toContainText('10.00');
  await expect(rating.locator('strong')).toHaveText('10/10');
  if(info.project.name==='mobile'){
    await expectThreeThreeGeneral(criteria);
    const box=await rating.boundingBox(),parent=await rating.locator('..').boundingBox();
    expect(Math.abs(box.x+box.width-parent.x-parent.width)).toBeLessThan(2);
  }
  const notes=receipt.locator('details');
  await expect(notes).not.toHaveAttribute('open','');
  await notes.locator('summary').click();
  await expect(notes).toHaveAttribute('open','');
  await expect(notes).toContainText('Segunda canción');
  const rows=notes.getByRole('list').getByRole('listitem');
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText('#1');await expect(rows.nth(0)).toContainText('Canción de prueba');
  await expect(rows.nth(1)).toContainText('#2');await expect(rows.nth(1)).toContainText('Segunda canción');
  await expect(rows.nth(2)).toContainText('#3');await expect(rows.nth(2)).toContainText('Tercera canción');
  await notes.locator('summary').click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await captureEditor(page,page.getByRole('region',{name:'Editor de reseña',exact:true}),`outputs/v1255/registered-${info.project.name}.png`);
  await receipt.getByRole('button',{name:'Compartir Story',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Compartir mi reseña',exact:true})).toBeVisible();
});

test('summary points to missing answers and edits the exact criterion without filling other notes',async({page})=>{
  const {form,profile}=await openComposer(page);
  await form.getByRole('button',{name:'3. Resumen',exact:true}).click();
  const summary=form.getByRole('region',{name:'Resumen de tu reseña',exact:true});
  await expect(summary.getByRole('button',{name:'Publicar reseña',exact:true})).toBeDisabled();
  await expect(summary.getByRole('status')).toContainText('3 canciones');
  await summary.getByRole('button',{name:/^3 canciones/}).click();
  await expect(form.getByRole('heading',{name:'Canción de prueba',exact:true})).toBeVisible();
  await form.getByRole('button',{name:'8',exact:true}).click();
  await form.getByRole('button',{name:'3. Resumen',exact:true}).click();
  await expect(summary).toContainText('Nota provisional');
  await summary.getByRole('button',{name:'Editar Composición: sin calificar de 5',exact:true}).click();
  await expect(form.getByRole('heading',{name:'Composición',exact:true})).toBeVisible();
  await form.getByRole('button',{name:'Composición: 4 de 5',exact:true}).click();
  await form.getByRole('button',{name:'3. Resumen',exact:true}).click();
  await expect(summary.getByRole('button',{name:'Editar Composición: 4 de 5',exact:true})).toBeVisible();
  await expect(summary.getByRole('status')).toContainText('6 criterios');
  await expect.poll(()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key))?.ratings,`musiclub_draft_${albums[0].id}_${profile.id}`)).toEqual({composicion:4});
  await expect(summary.getByRole('button',{name:'Publicar reseña',exact:true})).toBeDisabled();
});
