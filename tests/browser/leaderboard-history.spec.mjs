import {test,expect} from '@playwright/test';
import {albums} from './fixtures.mjs';

test('completing historical reviews retains the same leaderboard metrics and XP as other published reviews',async({page})=>{
 const id='00000000-0000-4000-8000-000000000082';
 let historical=false,pendingReads=0;
 const reviews=Array.from({length:9},(_,i)=>({id:`published-${i}`,album_id:`history-${i}`,user_id:id,reviewer_name:'Jean de Prueba',rating_general:9,track_ratings:{a:9,b:8},comment:'Una escucha completada.',created_at:'2026-12-09T10:00:00Z',is_historical:historical&&i>=5,albums:{...albums[0],id:`history-${i}`,total_tracks:2,tracks:[{id:'a',name:'A'+i,duration_ms:180000},{id:'b',name:'B'+i,duration_ms:240000}]}}));
 await page.route('**/rest/v1/public_profiles*',route=>route.fulfill({json:[{id,name:'Jean de Prueba'}]}));
 await page.route('**/rest/v1/public_reviews*',route=>route.fulfill({json:reviews.map((r,i)=>({...r,is_historical:historical&&i>=5}))}));
 await page.route('**/rest/v1/rym_reviews*',route=>{pendingReads++;return route.fulfill({status:403,json:{error:'Private history'}});});
 await page.goto('/leaderboard');
 const row=page.locator(`[data-leaderboard-member="${id}"]`);
 await expect(row).toBeVisible();
 await expect(row).toContainText('9');
 const metrics=await row.innerText();
 historical=true;await page.reload();
 await expect(row).toBeVisible();
 await expect.poll(()=>row.innerText()).toBe(metrics);
 expect(pendingReads).toBe(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
