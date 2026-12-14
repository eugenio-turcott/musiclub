import {test,expect} from '@playwright/test';
import {communityAccount} from './community-session.mjs';

test('artist cards keep the largest identical title and open Albums first with All last',async({page,request},info)=>{
 const response=await request.get('/api/artists/formatos-verificados');expect(response.ok()).toBe(true);
 const {profile}=await response.json();expect(profile.discography).toHaveLength(2);
 const ep=profile.discography.find(r=>r.release_type==='EP');expect(ep.totalTracks).toBe(7);expect(ep.sources.map(s=>s.provider).sort()).toEqual(['APPLE','SPOTIFY']);
 expect(profile.discography.some(r=>r.release_type==='SENCILLO')).toBe(false);
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/artista/formatos-verificados');
 await expect(page.getByRole('button',{name:/^Álbumes\s*1$/})).toHaveClass(/from-cyan/);
 const labels=await page.getByRole('button').allTextContents();const categories=labels.map(text=>text.trim()).filter(text=>/^(Álbumes|EPs|Sencillos|Compilaciones|Todos)\s*\d+$/.test(text));expect(categories.map(text=>text.replace(/\s*\d+$/,''))).toEqual(['Álbumes','EPs','Sencillos','Compilaciones','Todos']);
 await expect(page.getByRole('heading',{name:'Una misma obra',exact:true})).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Una misma obra (2026 Remaster)',exact:true})).toHaveCount(1);
 await page.getByRole('button',{name:/^EPs\s*1$/}).click();await expect(page.getByRole('heading',{name:'Una misma obra',exact:true})).toHaveCount(1);
 await page.getByRole('button',{name:/^Todos\s*2$/}).click();await expect(page.getByRole('heading',{name:'Una misma obra',exact:true})).toHaveCount(1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.screenshot({path:`outputs/v1253-artist-formats-${info.project.name}.png`,animations:'disabled'});
});

test('an artist shows one Spotify edition and imports its real credits and eight tracks',async({page})=>{
 await communityAccount(page);let writes=[],musicbrainzReads=0;
 await page.route('**/api/musicbrainz*',route=>{musicbrainzReads++;return route.abort();});
 const tracks=Array.from({length:8},(_,i)=>({id:'spotify-track-'+i,name:'Recording '+i,duration_ms:180000,track_number:i+1,disc_number:1,artists:[{id:'creator',name:'Artista Principal'}]}));
 await page.route('**/api/spotify?*',route=>route.fulfill({json:{id:'1234567890123456789012',name:'Quantum Baby',album_type:'album',release_date:'2024-08-16',total_tracks:8,genres:['Pop'],artists:[{id:'creator',name:'Artista Principal'}],images:[{url:'/musiclub_logo.png'}],tracks:{items:tracks},external_urls:{spotify:'https://open.spotify.com/album/1234567890123456789012'}}}));
 await page.route('**/rest/v1/albums*',route=>{
  if(route.request().method()==='POST'){const data=route.request().postDataJSON(),row=Array.isArray(data)?data[0]:data;writes.push(row);return route.fulfill({status:201,json:{...row,id:'imported-featured-work'}});}
  return route.fulfill({json:null});
 });
 await page.goto('/artista/tinashe-de-prueba');
 const heading=page.getByRole('heading',{name:'Quantum Baby',exact:true});await expect(heading).toHaveCount(1);
 const card=page.getByRole('button').filter({has:heading});await expect(card).toContainText('8 pistas');await expect(card).not.toContainText('10 pistas');
 await card.getByRole('button',{name:'Reseñar',exact:true}).click();await expect.poll(()=>writes.length).toBe(1);
 expect(writes[0].artist_name).toBe('Artista Principal');expect(writes[0].tracks).toHaveLength(8);expect(writes[0].total_tracks).toBe(8);expect(writes[0].release_date).toBe('2024-08-16');expect(musicbrainzReads).toBe(0);
});
