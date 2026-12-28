import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {coverOutline, fillRegion, fitCover} from '../src/utils/coverDrawing.mjs';
import {coverDrawingResult} from '../src/utils/coverDrawingScore.mjs';
import {drawingArtwork, drawingRelease} from '../src/utils/coverDrawingSources.mjs';

const model = JSON.parse(readFileSync(new URL('../src/data/coverDrawingModel.json', import.meta.url)));
const size = 64;
function image(colorAt) {
  const data = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) data.set([...colorAt(x, y), 255], (y * size + x) * 4);
  }
  return {data, width: size, height: size};
}

test('the trace retains colored contours and leaves the board margin outside the artwork', () => {
  assert.deepEqual(fitCover(1000, 500, 512), {x: 31, y: 143, width: 450, height: 225});
  const red = [220, 0, 0];
  const green = [0, 112, 0];
  const outline = coverOutline(image(x => x >= size / 2 ? red : green));
  const positions = [...outline.keys()].filter(index => outline[index]);
  assert.ok(positions.length >= size - 3);
  assert.ok(positions.every(index => Math.abs(index % size - size / 2) <= 1));
  assert.ok(!coverOutline(image(() => red)).some(Boolean));
});

test('fill stays inside connected regions, even when matching colors reappear', () => {
  assert.deepEqual([...fillRegion({labels: [0, 1, 0, 0, 1, 0, 1, 0, 0], width: 3, height: 3}, 0, 0)],
    [1, 0, 0, 1, 0, 0, 0, 0, 0]);
});

test('learned score prefers a close drawing over rearranged colors and ignores untouched paper', () => {
  const red = [225, 19, 100];
  const black = [27, 16, 53];
  const cream = [253, 240, 198];
  const original = image((x, y) => (x < 38 && y < 30) ? red : y > 37 ? cream : black);
  const approximation = image((x, y) => (x < 40 && y < 28) ? [235, 31, 90] : y > 39 ? cream : black);
  const different = image((x, y) => (x > 26 && y > 33) ? red : y < 27 ? cream : black);
  assert.ok(model.weights.every(weight => weight > 0));
  assert.ok(Math.abs(model.weights.reduce((sum, weight) => sum + weight, 0) - 1) < 0.001);
  assert.equal(coverDrawingResult(original, original, 1, model).total, 100);
  assert.equal(coverDrawingResult(original, original, 0, model).total, 0);
  assert.ok(coverDrawingResult(original, approximation, 1, model).total > 70);
  assert.ok(coverDrawingResult(original, approximation, 1, model).total > coverDrawingResult(original, different, 1, model).total);
});

test('a round uses a published musical release and palette tied to its own artwork', () => {
  const release = {
    id: '7e7a8e93-7343-44c5-bf21-048f73f2b8d8', album_name: 'Test album', artist_name: 'Test artist',
    image_url: '/annual/2026/covers/angine.webp', total_tracks: 12, release_type: 'ALBUM', release_date: '2026-03-10',
    spotify_link: 'https://open.spotify.com/album/AbCdEf01', dominant_colors: ['#123456', 'foo'],
  };
  const today = '2026-12-28';
  assert.deepEqual(drawingRelease(release, today).colors, []);
  assert.deepEqual(drawingRelease({...release, palette_image_url: release.image_url}, today).colors, ['#123456']);
  assert.equal(drawingRelease({...release, total_tracks: undefined}, today), null);
  assert.equal(drawingRelease({...release, release_date: '2027-01-01'}, today), null);
  assert.equal(drawingRelease({...release, canonical_album_id: release.id}, today), null);
  assert.equal(drawingRelease({...release, spotify_link: 'https://other.example/album/123'}, today), null);
  assert.equal(drawingArtwork('https://pictures.supabase.co/auth/v1/user'), null);
  assert.equal(drawingArtwork('https://www.musiclub.org/api/profile'), null);
  assert.equal(drawingArtwork('https://i.scdn.co/image/ab67616d0000b2730123'), 'https://i.scdn.co/image/ab67616d00001e020123');
});
