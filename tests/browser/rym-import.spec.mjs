import {test,expect} from '@playwright/test';
import {communityAccount} from './community-session.mjs';
import {albums} from './fixtures.mjs';
import {parseRYMCSV,previewRYMEntries} from '../../src/utils/rymImport.mjs';
import fs from 'node:fs/promises';
const sample='RYM Album,First Name,Last Name,Title,Release_Date,Rating,Review,Review Title\n1,,Artista de Prueba,Azul,2025,8,,\n2,,Artista de Prueba,Rojo,2025,9,"Una reseña, con comas y\nsaltos de línea.",Mi recuerdo\n3,,Artista de Prueba,Sin catálogo,2001,7,<img src=x onerror=window.rymInjected=1>,Pendiente';
async function setup(page,{fail=false}={}){
 const {profile,own}=await communityAccount(page);const batch='20000000-0000-4000-8000-000000000001',parsed=parseRYMCSV(sample),preview={id:batch,total:parsed.total,written:parsed.written,ignored:0,entries:previewRYMEntries(parsed.entries,albums,own)},writes=[];let imported=false;const archived=new Set();
 const history=()=>imported?preview.entries.filter(r=>r.status!=='preserved').map((r,i)=>({id:`30000000-0000-4000-8000-00000000000${i+1}`,source_release_id:r.sourceId,source_title:r.title,source_artist:r.artist,source_year:r.year,rating:r.rating,review_title:r.reviewTitle,review_text:r.review,album_id:r.albumId,imported_at:'2026-12-08T12:00:00Z',albums:albums.find(a=>a.id===r.albumId)||null,archived_at:archived.has(`30000000-0000-4000-8000-00000000000${i+1}`)?'2026-12-11':null})):[];
 await page.route('**/api/imports/rym**',async route=>{const request=route.request(),url=new URL(request.url());if(url.pathname.endsWith('/public'))return route.fulfill({json:{entries:[],total:0,page:0}});
  expect(request.headers()['x-musiclub-account']).toBe(profile.id);
  if(request.method()==='POST'&&url.pathname.endsWith('/archive')){const body=JSON.parse(request.postData());body.archived?archived.add(body.id):archived.delete(body.id);return route.fulfill({json:body});}
  if(request.method()==='POST'&&url.pathname.endsWith('/confirm')){writes.push(JSON.parse(request.postData()));if(fail)return route.fulfill({status:503,json:{error:'No pudimos confirmar la importación. Tus reseñas actuales siguen intactas.'}});imported=true;return route.fulfill({json:{result:{imported:2,linked:1,pending:1,preserved:1,duplicates:0,skipped:0}}});}
  if(request.method()==='POST'){expect(request.postData()).toBe(sample);return route.fulfill({json:preview});}
  if(url.searchParams.has('batch'))return route.fulfill({json:preview});const view=url.searchParams.get('view')||'pending',rows=history().filter(r=>view==='all'||(view==='archived'?r.archived_at:!r.archived_at));return route.fulfill({json:{entries:rows,total:rows.length,page:0,drafts:[]}});
 });
 await page.goto('/profile?tab=imports');await expect(page.getByRole('heading',{name:'Tus escuchas tienen historia.'})).toBeVisible();return {writes,profile};
}

test('each account uploads, reviews and confirms its own RYM history without replacing native reviews or XP',async({page},info)=>{
 const {writes}=await setup(page);await expect(page.getByLabel('Importar historial RYM para',{exact:true})).toHaveCount(0);const identity=page.getByRole('region',{name:'Tu perfil musical',exact:true});
 // Compare settled account data, never the initial zero-valued loading state.
 await expect(identity.locator('.profile-metrics>div').filter({hasText:'Reseñas'}).locator('strong')).toHaveText('2');
 await expect(identity.locator('.profile-metrics>div').filter({hasText:'Pistas calificadas'}).locator('strong')).toHaveText('6');
 await expect(identity.locator('.profile-xp-value')).toHaveText(/[1-9][\d,]*\s*XP/);
 const native=await identity.innerText();
 await page.getByLabel('El archivo de tu historia',{exact:true}).setInputFiles({name:'historial-rym.csv',mimeType:'text/csv',buffer:Buffer.from(sample)});
 await expect(page.getByRole('region',{name:'Confirmar importación RYM'})).toBeVisible();await fs.mkdir('outputs/v1270',{recursive:true});await page.screenshot({path:`outputs/v1270/preview-${info.project.name}.png`,fullPage:true,animations:'disabled'});await expect(page.getByLabel('Importar Azul',{exact:true})).toBeDisabled();await expect(page.getByLabel('Importar Rojo',{exact:true})).toBeChecked();await expect(page.getByText('Tu reseña de Musiclub se conserva',{exact:true})).toBeVisible();
 await expect(page.getByLabel('Coincidencia para Rojo',{exact:true})).toHaveValue(albums[1].id);await expect(page.getByLabel('Coincidencia para Sin catálogo',{exact:true})).toHaveValue('');
 const send=page.getByRole('button',{name:'Importar 2 valoraciones',exact:true});await expect(send).toBeDisabled();expect(writes.length).toBe(0);
 await page.getByLabel('Revisé las coincidencias y quiero guardar estas valoraciones en mi cuenta.',{exact:true}).check();await send.click();await expect(page.getByRole('heading',{name:'Tu historia ya está aquí.'})).toBeVisible();expect(writes.length).toBe(1);expect(Object.keys(writes[0]).sort()).toEqual(['batchId','choices']);expect(writes[0].choices.every(r=>Object.keys(r).sort().join(',')==='albumId,skip,sourceId')).toBe(true);
 await expect(page.getByRole('region',{name:'Mi historial de RYM'})).toContainText('Pendiente privado');expect(await page.evaluate(()=>window.rymInjected)).toBeUndefined();expect(await page.getByRole('region',{name:'Tu perfil musical',exact:true}).innerText()).toBe(native);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await fs.mkdir('outputs/v1270',{recursive:true});await page.getByRole('region',{name:'Mi historial de RYM'}).screenshot({path:`outputs/v1270/history-${info.project.name}.png`});
});

test('editions can be reviewed before confirmation, original writing is plain text, and a failed confirmation is retryable',async({page},info)=>{
 const {writes}=await setup(page,{fail:true});await page.getByLabel('El archivo de tu historia',{exact:true}).setInputFiles({name:'historial.csv',mimeType:'text/csv',buffer:Buffer.from(sample)});
 const row=page.locator('article').filter({has:page.getByRole('heading',{name:'Rojo',exact:true})});await row.getByText('Leer reseña original',{exact:true}).click();await expect(row).toContainText('saltos de línea.');
 await row.getByLabel('Coincidencia para Rojo',{exact:true}).selectOption('');await expect(page.getByText('pendientes privadas',{exact:true}).locator('..')).toContainText('2');await row.getByText('Buscar otra edición en el catálogo',{exact:true}).click();await row.getByLabel('Buscar coincidencia para Rojo',{exact:true}).fill('Artista Rojo');await row.getByRole('button',{name:/Rojo/}).click();await expect(row.getByLabel('Coincidencia para Rojo',{exact:true})).toHaveValue(albums[1].id);
 await fs.mkdir('outputs/v1270',{recursive:true});await page.getByRole('region',{name:'Confirmar importación RYM'}).screenshot({path:`outputs/v1270/confirm-${info.project.name}.png`});
 await page.getByLabel('Revisé las coincidencias y quiero guardar estas valoraciones en mi cuenta.',{exact:true}).check();await page.getByRole('button',{name:'Importar 2 valoraciones',exact:true}).click();await expect(page.getByRole('alert').filter({hasText:'No pudimos confirmar'})).toContainText('Tus reseñas actuales siguen intactas');await expect(page.getByRole('region',{name:'Confirmar importación RYM'})).toBeVisible();expect(writes.length).toBe(1);await expect(page.getByRole('button',{name:'Importar 2 valoraciones',exact:true})).toBeEnabled();
});

test('private RYM endpoints require authentication and detect an account switch before reading a CSV or confirming it',async({request})=>{
 for(const path of ['/api/imports/rym','/api/imports/rym/confirm','/api/imports/rym/link','/api/imports/rym/archive'])expect((await request.post(path,{data:'test'})).status()).toBe(401);
 expect((await request.get('/api/imports/rym')).status()).toBe(401);
 expect((await request.get('/api/imports/rym/pending')).status()).toBe(401);
 const headers={Authorization:'Bearer annual-fixture-member','X-Musiclub-Account':'00000000-0000-4000-8000-000000000081'};
 for(const path of ['/api/imports/rym','/api/imports/rym/confirm','/api/imports/rym/link','/api/imports/rym/archive']){const response=await request.post(path,{headers,data:'not read'});expect(response.status()).toBe(409);expect(response.headers()['cache-control']).toBe('private, no-store');}
 expect((await request.get('/api/imports/rym/public?album=invalid')).status()).toBe(410);
});



test('pending RYM imports are absent from public member profiles and release pages',async({page})=>{
 const {member}=await communityAccount(page);const reads=[];
 page.on('request',r=>{if(r.url().includes('/api/imports/rym/public'))reads.push(r.url());});
 await page.goto('/leaderboard?miembro='+member.id);const dialog=page.getByRole('dialog',{name:'Perfil de '+member.name,exact:true});
 await expect(dialog.getByRole('button',{name:'Historial de RYM',exact:true})).toHaveCount(0);
 await page.goto('/albumes/artista-de-prueba-azul');await expect(page.getByRole('heading',{name:'Azul',exact:true}).first()).toBeVisible();
 await expect(page.getByText('Más historias, desde RYM.',{exact:true})).toHaveCount(0);expect(reads).toHaveLength(0);
});

for(const single of [false,true])test(`pending RYM ${single?'single':'album'} opens its own editor and seeds only the appropriate score`,async({page},info)=>{
 const {profile}=await communityAccount(page),release=albums[single?1:0];
 await page.route('**/rest/v1/public_reviews*',r=>r.fulfill({json:[]}));
 await page.route('**/rest/v1/reviews*',r=>r.fulfill({json:[]}));
 await page.route('**/api/reviews/continuations*',r=>r.fulfill({json:{continuations:[]}}));
 await page.route('**/api/imports/rym/pending**',r=>{
  expect(r.request().headers()['x-musiclub-account']).toBe(profile.id);
  return r.fulfill({json:{pending:[{id:'continue-review:rym:fixture',sourceId:'fixture',albumId:release.id,title:release.album_name,rating:9,singleTrack:single,totalTracks:single?1:3,link:`/albumes/artista-de-prueba-${single?'rojo':'azul'}?review=1`,reviewText:'Mi recuerdo original de RYM.'}],unlinked:0}});
 });
 await page.goto(`/albumes/artista-de-prueba-${single?'rojo':'azul'}?review=1`);
 const form=page.getByRole('group',{name:'Formulario de reseña',exact:true});await expect(form).toBeVisible();
 await expect(form.getByLabel('Reseña pendiente de RYM',{exact:true})).toBeVisible();
 await expect(form.getByRole('button',{name:'9',exact:true})).toHaveAttribute('aria-pressed',single?'true':'false');
 if(single){
  await expect(form.getByRole('button',{name:'Favorita',exact:true})).toHaveCount(0);
  await expect(form.getByRole('button',{name:'Ir a Criterios',exact:true})).toHaveCount(0);
 }else{
  await expect(form.getByRole('progressbar',{name:'Canciones calificadas'})).toHaveAttribute('aria-valuenow','0');
  for(let i=0;i<3;i++){await form.getByRole('button',{name:'8',exact:true}).click();if(i<2)await form.getByRole('button',{name:'Siguiente',exact:true}).click();}
  await form.getByRole('button',{name:'Ir a Criterios',exact:true}).click();
  await expect(form.getByRole('button',{name:/^Ir a .*sin calificar$/})).toHaveCount(6);
  await expect(form.getByRole('button',{name:'Ir a Calificación General: 9 de 10',exact:true})).toBeVisible();
 }
 await fs.mkdir('outputs/v1272',{recursive:true});await page.getByRole('region',{name:'Editor de reseña',exact:true}).screenshot({path:`outputs/v1272/pending-${single?'single':'album'}-${info.project.name}.png`,animations:'disabled'});
});

test('private completion notifications open the editor, avoid duplicate continuation notices and disappear after completion',async({page})=>{
 await communityAccount(page);let completed=false;
 await page.route('**/rest/v1/public_reviews*',r=>r.fulfill({json:[]}));await page.route('**/rest/v1/reviews*',r=>r.fulfill({json:[]}));
 await page.route('**/api/imports/rym/pending**',r=>r.fulfill({json:{pending:completed?[]:[{id:'continue-review:rym:fixture',sourceId:'fixture',albumId:albums[0].id,title:'Pendiente verificado',rating:9,link:'/albumes/artista-de-prueba-azul?review=1',reviewText:'Mi recuerdo.'}],unlinked:0}}));
 await page.route('**/api/reviews/continuations*',r=>r.fulfill({json:{continuations:completed?[]:[{id:'continue-review:native',albumId:albums[0].id,title:'Nativa duplicada'}]}}));
 await page.goto('/profile');await page.getByRole('button',{name:/Abrir centro de notificaciones/}).click();
 let dialog=page.getByRole('dialog',{name:'Centro de Notificaciones',exact:true});await expect(dialog.getByText('Pendiente verificado',{exact:true})).toBeVisible();await expect(dialog.getByText('Nativa duplicada',{exact:true})).toHaveCount(0);
 await dialog.getByText('Pendiente verificado',{exact:true}).click();await expect(page).toHaveURL(/azul\?review=1/);await expect(page.getByLabel('Reseña pendiente de RYM',{exact:true})).toBeVisible();
 completed=true;await page.evaluate(()=>window.dispatchEvent(new Event('musiclub:review-saved')));
 await page.getByRole('button',{name:/Abrir centro de notificaciones/}).click();dialog=page.getByRole('dialog',{name:'Centro de Notificaciones',exact:true});await expect(dialog.getByText('Pendiente verificado',{exact:true})).toHaveCount(0);
});

test('an administrator selects Jean, reviews his matches and explicitly confirms into his account without changing the actor session',async({page},info)=>{
 const {profile,member}=await communityAccount(page,{admin:true});const jean={id:member.id,name:'Jean',avatar_url:member.avatar_url},entries=previewRYMEntries(parseRYMCSV(sample).entries,albums,[]),writes=[];let saved=false;
 await page.route('**/api/imports/rym**',async route=>{const r=route.request(),url=new URL(r.url());expect(r.headers()['x-musiclub-account']).toBe(profile.id);
  if(url.pathname.endsWith('/admin/members'))return route.fulfill({json:{members:[profile,jean]}});
  const target=r.headers()['x-musiclub-rym-target'];
  if(r.method()==='POST'){expect(target).toBe(jean.id);if(url.pathname.endsWith('/confirm')){const body=r.postDataJSON();expect(Object.keys(body).sort()).toEqual(['batchId','choices']);writes.push(body);saved=true;return route.fulfill({json:{result:{imported:3,linked:2,pending:1,preserved:0,duplicates:0,skipped:0}}});}
   expect(r.postData()).toBe(sample);return route.fulfill({json:{id:'20000000-0000-4000-8000-000000000071',total:3,written:2,ignored:0,entries}});
  }
  return route.fulfill({json:{entries:[],total:0,drafts:[],page:0}});
 });
 await page.goto('/profile?tab=imports');await page.getByLabel('Importar historial RYM para',{exact:true}).selectOption(jean.id);await expect(page.getByRole('status').filter({hasText:'Importando para Jean.'})).toBeVisible();await expect(page.getByRole('heading',{name:'La historia de Jean, desde RYM.'})).toBeVisible();
 await page.getByLabel('El archivo de tu historia',{exact:true}).setInputFiles({name:'historial-de-jean.csv',mimeType:'text/csv',buffer:Buffer.from(sample)});await expect(page.getByLabel('Importar Azul',{exact:true})).toBeEnabled();const confirm=page.getByRole('button',{name:'Importar 3 valoraciones para Jean',exact:true});await expect(confirm).toBeDisabled();expect(writes).toHaveLength(0);
 await fs.mkdir('outputs/v1271',{recursive:true});await page.screenshot({path:`outputs/v1271/admin-preview-${info.project.name}.png`,fullPage:true,animations:'disabled'});await page.getByRole('region',{name:'Confirmar importación RYM'}).screenshot({path:`outputs/v1271/admin-confirm-${info.project.name}.png`});
 await page.getByLabel('Confirmo que este archivo corresponde a Jean y quiero importar en su cuenta.',{exact:true}).check();await confirm.click();await expect(page.getByRole('heading',{name:'El historial de Jean ya está aquí.'})).toBeVisible();expect(saved).toBe(true);expect(writes).toHaveLength(1);await expect(page.getByRole('heading',{level:1,name:profile.name,exact:true})).toBeVisible();await expect(page.getByRole('region',{name:'Historial de RYM de Jean'})).toBeVisible();
 await page.getByLabel('Importar historial RYM para',{exact:true}).selectOption('');await expect(page.getByRole('heading',{name:'Tus escuchas tienen historia.'})).toBeVisible();await expect(page.getByRole('heading',{name:'El historial de Jean ya está aquí.'})).toHaveCount(0);await expect(page.getByRole('region',{name:'Mi historial de RYM'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('production RYM admin routes reject ordinary sessions, forged metadata and account switches before privileged work',async({request})=>{
 const target='00000000-0000-4000-8000-000000000081',member={Authorization:'Bearer annual-fixture-member','X-Musiclub-RYM-Target':target};
 for(const path of ['/api/imports/rym','/api/imports/rym/confirm','/api/imports/rym/link','/api/imports/rym/archive'])expect((await request.post(path,{headers:member,data:'not read'})).status()).toBe(403);
 expect((await request.get('/api/imports/rym',{headers:member})).status()).toBe(403);expect((await request.get('/api/imports/rym/admin/members',{headers:member})).status()).toBe(403);expect((await request.get('/api/imports/rym/admin/members')).status()).toBe(401);
 const admin={Authorization:'Bearer annual-fixture-admin','X-Musiclub-Account':target};const list=await request.get('/api/imports/rym/admin/members',{headers:admin});expect(list.status()).toBe(200);const body=await list.json();expect(body.members.length).toBeGreaterThan(0);expect(body.members.every(row=>!('email' in row))).toBe(true);
 const bad={...admin,'X-Musiclub-RYM-Target':'invalid'};expect((await request.post('/api/imports/rym',{headers:bad,data:'not read'})).status()).toBe(400);
 const switched={...admin,'X-Musiclub-Account':'00000000-0000-4000-8000-000000000099','X-Musiclub-RYM-Target':'00000000-0000-4000-8000-000000000082'};expect((await request.post('/api/imports/rym',{headers:switched,data:'not read'})).status()).toBe(409);
});


test('the owner archives and restores a pending import without changing its rating or native reviews',async({page})=>{
 await setup(page);await page.getByLabel('El archivo de tu historia',{exact:true}).setInputFiles({name:'historial.csv',mimeType:'text/csv',buffer:Buffer.from(sample)});await page.getByLabel('Revisé las coincidencias y quiero guardar estas valoraciones en mi cuenta.',{exact:true}).check();await page.getByRole('button',{name:'Importar 2 valoraciones',exact:true}).click();
 const history=page.getByRole('region',{name:'Mi historial de RYM',exact:true}),row=history.locator('article').filter({has:page.getByRole('heading',{name:'Rojo',exact:true})});await expect(row).toContainText('9');await row.getByRole('button',{name:'Ya lo reseñé · Quitar de pendientes',exact:true}).click();await expect(row).toHaveCount(0);await history.getByRole('button',{name:'Archivadas',exact:true}).click();await expect(row).toContainText('9');await expect(row).toContainText('Nota de RYM conservada');await row.getByRole('button',{name:'Restaurar pendiente',exact:true}).click();await expect(row).toHaveCount(0);await history.getByRole('button',{name:'Por completar',exact:true}).click();await expect(row).toContainText('9');
});
