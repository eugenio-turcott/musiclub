import {test,expect} from '@playwright/test';
import {communityAccount} from './community-session.mjs';

test.beforeEach(async({request,page})=>{
 await request.post('http://127.0.0.1:54329/__fixture/spoken-releases');
 await request.post('/api/catalog',{headers:{Authorization:'Bearer annual-fixture-admin'}});
 await communityAccount(page);
});
test.afterEach(async({request})=>{
 await request.delete('http://127.0.0.1:54329/__fixture/spoken-releases');
 await request.post('/api/catalog',{headers:{Authorization:'Bearer annual-fixture-admin'}});
});

test('the audiobook shows official chapters, its real listening link and narrated review criteria',async({page},info)=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/albumes/dolly-parton-star-of-the-show-my-life-on-stage');
 await expect(page.getByRole('heading',{name:'Star of the Show: My Life on Stage',exact:true})).toBeVisible();
 const hero=page.locator('[data-artwork-start]');await expect(hero.getByText('Audiolibro',{exact:true})).toBeVisible();
 await expect(hero.getByText('12 capítulos',{exact:true})).toBeVisible();
 await expect(hero.getByRole('link',{name:'Escuchar en Audible'})).toHaveAttribute('href','https://www.audible.com/pd/B0F34P5J6W');
 await expect(hero.getByRole('link',{name:'Spotify',exact:true})).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Capítulos y calificaciones',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Reseñar',exact:true}).click();
 const form=page.getByRole('group',{name:'Formulario de reseña',exact:true});
 await expect(form.getByRole('navigation',{name:'Pasos de tu reseña'})).toContainText('capítulos');
 await form.getByRole('button',{name:'2. Criterios',exact:true}).click();
 await expect(form.getByRole('button',{name:/Ir a Narración e interpretación/})).toBeVisible();
 await form.getByRole('button',{name:'3. Resumen',exact:true}).click();
 await expect(form.getByRole('heading',{name:'Tus capítulos',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await form.screenshot({path:`outputs/v1278-audiobook-${info.project.name}.png`,animations:'disabled'});
});

test('the complete comedy special has one general score, no fabricated chapters and no favorite',async({page})=>{
 await page.goto('/albumes/wanda-sykes-legacy');
 await expect(page.getByRole('heading',{name:'Legacy',exact:true})).toBeVisible();
 await expect(page.getByLabel('Formato y contenido oficial')).toContainText('no se ha inventado una división');
 await expect(page.locator('[data-artwork-start]').getByRole('link',{name:'Ver el especial en Netflix'})).toHaveAttribute('href','https://www.netflix.com/title/81743118');
 await page.getByRole('button',{name:'Reseñar',exact:true}).click();
 const form=page.getByRole('group',{name:'Formulario de reseña',exact:true});
 await expect(form.getByRole('navigation',{name:'Pasos de tu reseña'})).not.toContainText('Criterios');
 await expect(form.getByRole('button',{name:/Favorita/})).toHaveCount(0);
 await form.getByRole('button',{name:'9',exact:true}).click();
 await form.getByRole('button',{name:'Continuar al resumen',exact:true}).click();
 await expect(form.getByText('La nota del especial completo.',{exact:true})).toBeVisible();
 await expect(form.getByRole('heading',{name:'Tu especial',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
