import {test,expect} from '@playwright/test';
import {communityAccount} from './community-session.mjs';

test('XP messaging does not promise a reward for recommending a song',async({page})=>{
 await communityAccount(page);await page.goto('/profile?tab=mailbox');
 const recommend=page.getByRole('button',{name:'Recomendar una Canción',exact:true});await expect(recommend).toBeVisible();
 await expect(page.locator('body')).not.toContainText('Recomendar una Canción (+50 XP)');
});

test('new XP homepage rules remain readable in a responsive grid',async({page},info)=>{
 await page.goto('/');const rules=page.getByLabel('Distribución de XP');await rules.scrollIntoViewIfNeeded();
 await expect(rules).toContainText('Álbumes');await expect(rules).toContainText('+3 XP por minuto');
 const b=await rules.boundingBox();expect(b.width).toBeGreaterThan(250);expect(b.height).toBeLessThan(info.project.name==='mobile'?800:500);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await rules.screenshot({path:`outputs/v1281-xp-home-${info.project.name}.png`,animations:'disabled'});
});

test('new XP profile sources reconcile formats and unique whole points, with unchanged Grammy rewards',async({page},info)=>{
 const {own}=await communityAccount(page);
 const tracks=own[0].albums.tracks.map((t,i)=>({...t,duration_ms:[180000,210000,240000][i]}));
 own[0].albums={...own[0].albums,tracks};
 own[1].albums={...own[1].albums,release_type:'EP',artist_name:own[0].albums.artist_name,tracks:tracks.map(t=>({...t}))};
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/profile?tab=badges');
 const activity=page.locator('.xp-source-grid>article').first();await expect(activity).toContainText('+882 XP');
 await activity.getByText('Ver más detalles',{exact:true}).click();
 await expect(activity).toContainText('750 XP');await expect(activity).toContainText('100 XP');await expect(activity).toContainText('32 XP');await expect(activity).toContainText('10 min 30 s · 3 XP/min, total redondeado');
 await activity.getByText('Ver reseñas que aportan XP',{exact:true}).click();await expect(activity).toContainText('582 XP');await expect(activity).toContainText('300 XP');
 await page.getByText('Ver todos los niveles',{exact:true}).click();await expect(page.locator('.achievement-levels article').nth(1)).toContainText('2,000 XP');
 await page.screenshot({path:`outputs/v1281-xp-${info.project.name}.png`,animations:'disabled'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);expect(errors).toEqual([]);
});

test('new XP guide shows six formats and all eighteen records without changing event conditions',async({page},info)=>{
 await communityAccount(page);await page.goto('/leaderboard');
 await page.getByRole('button',{name:/Cómo funciona el Score XP/}).click();
 const guide=page.getByRole('dialog',{name:'Guía Oficial de Insignias y Puntos',exact:true}),rules=guide.getByLabel('Distribución de XP');
 await expect(rules).toContainText('+500');await expect(rules).toContainText('+250');await expect(rules).toContainText('+100');await expect(rules).toContainText('+75');await expect(rules).toContainText('+50');await expect(rules).toContainText('+25');
 await expect(rules).toContainText('+3 XP por minuto');await expect(rules).toContainText('especiales de comedia');await expect(rules).toContainText('audiolibros');
 for(const name of ['Constancia imparable','Maratón del club','Escucha sin límites','Archivo sonoro','Radar de artistas','Sin fronteras','Vida entre álbumes','Pequeños grandes discos','Otra vuelta al sonido','Historias que suenan','Primera fila','Una canción basta','Siempre con tus palabras','De principio a fin'])await expect(guide.getByRole('button',{name:new RegExp('^'+name)})).toBeVisible();
 await expect(guide).toContainText('Campo General, 500 XP');
 await guide.screenshot({path:`outputs/v1281-xp-guide-${info.project.name}.png`,animations:'disabled'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});


test('event dates use an explicit global time without a city label',async({page})=>{
 await page.goto('/grammys');const dates=page.getByLabel('Fechas de la actividad');
 await expect(dates).toContainText('UTC');await expect(page.locator('body')).not.toContainText('Ciudad de México');await expect(page.locator('body')).not.toContainText('CDMX');
 await page.goto('/2026');await expect(page.locator('body')).not.toContainText('Ciudad de México');await expect(page.locator('body')).not.toContainText('CDMX');
});
