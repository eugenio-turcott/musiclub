import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import editorial from '../src/utils/editorialSpotlights.cjs';
import visibility from '../src/utils/catalogVisibility.cjs';
import lookup from '../src/utils/publicReleaseLookup.cjs';
import {commonDiscography} from '../src/utils/verifiedDiscography.mjs';
import {suggestedReleases} from '../src/utils/relatedReleases.mjs';

const path='/albumes/slayyyter-wor-t-girl-in-america-wor-t-man-in-america';
const original={id:'original',album_name:'WOR$T GIRL IN AMERICA',artist_name:'Slayyyter',release_type:'ALBUM',total_tracks:14,clubAlbumId:'original'};
const combined={...original,id:'cb28a97e-7c3d-43fc-94d6-b0f0211442b3',clubAlbumId:'combined',album_name:'WOR$T GIRL IN AMERICA / wor$t man in america',total_tracks:23};
const sony={...original,id:'932194e9-f030-4f95-b107-dc310f1fa2df',clubAlbumId:'sony',album_name:'wor$t man in america',total_tracks:9};

test('both flyer links use the explicit 23-track edition without changing other selections',async()=>{
 const items=JSON.parse(await readFile(new URL('../src/data/editorialSpotlights.json',import.meta.url),'utf8'));
 const picks=Array.isArray(items)?items:items.items||items.spotlights;
 const item=picks.find(p=>p.artist==='Slayyyter');
 assert.equal(item.release,'wor$t man in america');
 assert.equal(editorial.spotlightPath(item),path);
 assert.equal(editorial.spotlightPath(picks.find(p=>p.artist==='Tinashe')),'/albumes/tinashe-popstar');
 assert.equal(editorial.spotlightPath(picks.find(p=>p.artist==='LION BABE')),'/albumes/lion-babe-house-of-lion-babe');
});

test('the Sony exclusion covers provider rows without hiding the original or combined edition',()=>{
 const external={id:'provider-nine',name:sony.album_name,artists:[{name:'Slayyyter'}],totalTracks:9};
 const differentArtist={...external,id:'unrelated',artists:[{name:'Another Artist'}]};
 const remix={...external,id:'remix',name:'wor$t man in america (Remix)'};
 const rows=[original,combined,sony,external,differentArtist,remix];
 const before=structuredClone(rows);
 assert.deepEqual(visibility.listedReleases(rows).map(r=>r.id),[original.id,combined.id,'unrelated','remix']);
 assert.deepEqual(rows,before,'No record, track or review is modified by discovery filtering');
 assert.deepEqual(commonDiscography([original,combined,sony]).map(r=>r.id).sort(),[original.id,combined.id].sort());
});

test('suggestions exclude the independent edition while direct historical URLs remain available',async()=>{
 const related={...original,id:'deluxe',album_name:'WOR$T GIRL IN AMERICA (Deluxe)'};
 assert.deepEqual(suggestedReleases(original,[sony,related]).map(r=>r.id),['deluxe']);
 const rows=[original,combined,sony];
 assert.equal((await lookup.resolvePublicRelease(path.split('/').pop(),rows)).album.id,combined.id);
 assert.equal((await lookup.resolvePublicRelease('slayyyter-wor-t-man-in-america',rows)).album.id,sony.id);
 assert.equal((await lookup.resolvePublicRelease(sony.id,rows)).album.id,sony.id);
});
