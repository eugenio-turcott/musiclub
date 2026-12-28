import {test,expect} from '@playwright/test';

test('public discovery payload omits tracklists and private review details; private endpoints reject anonymous calls',async({request})=>{
 const response=await request.get('/api/sound-routes');expect(response.ok()).toBe(true);const {albums}=await response.json();expect(albums.length).toBeGreaterThan(1);
 for(const album of albums){expect(album).not.toHaveProperty('tracks');expect(album).not.toHaveProperty('reviews');expect(album).not.toHaveProperty('reviewer_email');expect(album).toHaveProperty('total_tracks');}
 for(const path of ['/api/sound-routes/me','/api/genres/audit'])expect((await request.get(path)).status()).toBe(401);
});
