import test from 'node:test';
import assert from 'node:assert/strict';
import identity from '../src/utils/releaseIdentity.cjs';
import lookup from '../src/utils/publicReleaseLookup.cjs';
import editions from '../src/utils/releaseEditions.cjs';
import tracks from '../src/utils/releaseTracks.cjs';
import {getReleaseUrl,findAlbumBySlug} from '../src/utils/ratingUtils.js';

const album={id:'d24cc3df-43a4-495c-855a-a2457626d3bf',album_name:'?',artist_name:'XXXTENTACION',release_type:'ALBUM',tracks:[{id:'recording',name:'Introduction (instructions)'}]};
test('a symbol-only album gets a usable link without changing normal titles',()=>{
  assert.equal(identity.releasePath(album),'/albumes/xxxtentacion-question-mark');
  assert.equal(getReleaseUrl(album),identity.releasePath(album));
  assert.equal(findAlbumBySlug([album],'xxxtentacion-question-mark')?.id,album.id);
  assert.equal(identity.slugify('MOTOMAMI +',true),'motomami-plus');
  assert.equal(identity.slugify('',true),'');
  assert.notEqual(identity.slugify('?',true),identity.slugify('!',true));
  assert.notEqual(identity.slugify('?',true),identity.slugify('??',true));
  assert.equal(tracks.sameReleaseTitle('?','!'),false);
  assert.equal(tracks.sameReleaseTitle('?','?'),true);
});
test('symbol titles never merge with each other and retain their own UUIDs',()=>{
  const rows=editions.groupReleaseEditions([album,{...album,id:'other',album_name:'!'}]);
  assert.equal(rows.length,2);assert.deepEqual(rows.map(a=>a.id),[album.id,'other']);
});
test('canonical, legacy and UUID links find the same album; ambiguous artist links stay ambiguous',async()=>{
  const fresh=async()=>[];
  for(const slug of ['xxxtentacion-question-mark','question-mark','xxxtentacion',album.id]) {
    assert.equal((await lookup.resolvePublicRelease(slug,[album],fresh,'albumes')).album?.id,album.id);
  }
  const ambiguous=await lookup.resolvePublicRelease('xxxtentacion',[album,{...album,id:'other',album_name:'!'}],fresh);
  assert.equal(ambiguous.album,null);assert.equal(ambiguous.ambiguous,true);
});
