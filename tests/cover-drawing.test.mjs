import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {coverOutline, fullCoverFrame, fitCover} from '../src/utils/coverDrawing.mjs';
import {createCoverZones, traceZoneLoops} from '../src/utils/coverZones.mjs';
import {hybridInk, monochromeGuide, paintedPercent} from '../src/utils/coverDrawingCanvas.mjs';
import {connectedDrawingArea, paintDrawingArea} from '../src/utils/drawingFloodFill.mjs';
import {coverDrawingResult} from '../src/utils/coverDrawingScore.mjs';
import {drawingArtwork, drawingListeningLinks, drawingRelease, drawingThumbnail, searchDrawingReleases} from '../src/utils/coverDrawingSources.mjs';
import {extractDrawingPalette, sampleDrawingColor} from '../src/utils/coverDrawingPalette.mjs';
import {paintComplexity,paintingXP,paintingTarget,sampleDrawingField,scatterDrawingField,timedPaintingGrade} from '../src/utils/pintudiscoRules.mjs';
import {drawingOnPaper} from '../src/utils/pintudiscoRaster.mjs';
import {extractCoverPalette,guideVersion,isPlayableGuideVersion,isPreparedGuideVersion,numberedCover,NUMBERED_MODES,packZones,paletteLevel,pixelCover,preparedDensity,unpackZones} from '../src/utils/pintadiscoGuides.mjs';
import {LEGACY_PIXEL_MODES,PIXEL_OPTIONS} from '../src/utils/pintadiscoParameters.mjs';
import {createNumberedRaster,numberedPaintPercent,paintNumberedPixels} from '../src/utils/numberedDrawingRaster.mjs';
import {drawingDraftInput} from '../src/utils/pintadiscoDrawingDraft.mjs';
import {DEFAULT_GUIDE_TUNING, guideTuningSettings, validateGuideTuning} from '../src/utils/pintadiscoTuning.mjs';
import {prepareGuideAssets} from '../scripts/lib/pintadisco-assets.mjs';
import {PGlite} from '@electric-sql/pglite';

const model = JSON.parse(readFileSync(new URL('../src/data/coverDrawingModel.json', import.meta.url)));
const size = 64;
function image(colorAt) {
  const data = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) data.set([...colorAt(x, y), 255], (y * size + x) * 4);
  }
  return {data, width: size, height: size};
}

test('a strict tuning snapshot changes the rendered guide and keeps all numbered zone counts', async () => {
  assert.deepEqual(validateGuideTuning({}),DEFAULT_GUIDE_TUNING);
  for(const invalid of [{gray:{alpha:256}},{gray:{alpha:'220'}},{ink:{weakRatio:.333}},{numbered:{sample:1000}},{arbitrary:'x'}]){
    assert.throws(()=>validateGuideTuning(invalid));
  }
  const version=guideVersion(19);
  assert.equal(version,'pintadisco-7-r19');
  assert.equal(isPlayableGuideVersion(version),true);
  assert.equal(isPlayableGuideVersion(`${version}/another`),false);
  assert.equal(isPreparedGuideVersion('pintadisco-3-r1'),true);
  assert.equal(isPlayableGuideVersion('pintadisco-3-r1','easy-c'),false);
  assert.equal(isPlayableGuideVersion('pintadisco-3-r1','medium'),true);
  assert.equal(preparedDensity('pintadisco-3-r1','easy-c'),9);
  assert.equal(preparedDensity(version,'easy-c'),30);
  assert.equal(preparedDensity('pintadisco-5-r1','easy-c'),25);
  assert.equal(isPlayableGuideVersion('pintadisco-5-r1','easy-c'),false);
  assert.equal(isPlayableGuideVersion('pintadisco-6-r1','easy-c'),true);
  assert.equal(isPlayableGuideVersion('pintadisco-6-r1','pixel-c'),false);
  assert.equal(isPlayableGuideVersion('pintadisco-4-r1','easy-a'),false);
  assert.equal(isPlayableGuideVersion('pintadisco-4-r1','easy-c'),false);
  assert.equal(preparedDensity('pintadisco-4','easy-c'),15);
  assert.equal(preparedDensity('pintadisco-2','easy-c'),3);
  const fixture=readFileSync(new URL('../public/annual/2026/covers/angine.webp',import.meta.url));
  const tuning=validateGuideTuning({gray:{contrast:1.12},ink:{minimumContrast:55,fineAlpha:5},numbered:{thinLabelMin:7}});
  const current=await prepareGuideAssets(fixture);
  const tuned=await prepareGuideAssets(fixture,{version,tuning});
  assert.equal(tuned.manifest.version,version);
  assert.deepEqual(tuned.manifest.tuning,tuning);
  assert.deepEqual(current.palette,tuned.palette);
  for(const variant of ['gray','ink','easy-c'])assert.notDeepEqual(tuned.previews[variant],current.previews[variant]);
  for(const [variant,density] of Object.entries(NUMBERED_MODES)){
    assert.equal(tuned.readings[variant].zones,tuned.palette.length*density);
  }
  for (const {id,side} of PIXEL_OPTIONS) {
    assert.equal(tuned.manifest.zones[id].count,side ** 2);
    assert.ok(tuned.previews[id].length);
    assert.ok(Number.isFinite(tuned.readings[id].reconstruction.total));
  }
  assert.equal(guideTuningSettings(tuning).ink.minimumContrast,55);
});

test('pixel resolutions keep a complete grid and their own timing target',()=>{
  const original=image(x=>x<32?[34,24,48]:[180,20,102]);
  assert.deepEqual(PIXEL_OPTIONS.map(({side,xp})=>[side,xp]),[[48,1500],[64,2000],[96,3000]]);
  for (const option of PIXEL_OPTIONS) {
    const zone=pixelCover(original,['#221830','#b41466'],option);
    const map=createNumberedRaster(unpackZones(packZones(zone)),{width:241,height:163});
    assert.equal(zone.count,option.side ** 2);
    const occupied=new Set(map.owners);
    assert.equal(occupied.size,zone.count);
    assert.equal(occupied.has(0),false);
    assert.equal(zone.anchors[0].number,1);
    assert.equal(zone.anchors.at(-1).number,2);
    assert.equal(paintingTarget(option.id,2),option.targetSeconds);
    assert.equal(paintingTarget(option.id,2,3),LEGACY_PIXEL_MODES[option.id].targetSeconds);
    assert.equal(paintingXP(2,option.id,100,4),1000+option.xp);
    assert.equal(paintingXP(2,option.id,100,3),4000);
  }
  assert.equal(paintingXP(2,'medium',100,3),7000);
  assert.equal(paintingXP(2,'hard',100,3),11000);
  assert.equal(paintingTarget('easy-a',8),200);
  assert.equal(timedPaintingGrade(1,400,200).total,85);
  assert.equal(timedPaintingGrade(.6,150,200).total,60);
  assert.equal(timedPaintingGrade(.6,400,200).total,51);
});

test('guide profiles are private and only one new profile can follow a given revision',async()=>{
  const db=new PGlite();
  try{
    await db.exec('create role anon; create role authenticated; create role service_role bypassrls; create table public.pintadisco_guides(id int);');
    await db.exec(readFileSync(new URL('../supabase/migrations/20261229204000_pintadisco_guide_profiles.sql',import.meta.url),'utf8'));
    await db.exec('set role authenticated');
    await assert.rejects(db.query('select * from public.pintadisco_guide_profiles'),/permission denied/i);
    await db.exec('set role service_role');
    const insert="insert into public.pintadisco_guide_profiles(previous_id,settings,created_by) values($1,'{}','00000000-0000-4000-8000-000000000081') returning id";
    const {rows:[first]}=await db.query(insert,[null]);
    await assert.rejects(db.query(insert,[null]),/duplicate key/i);
    await db.query(insert,[first.id]);
    await assert.rejects(db.query(insert,[first.id]),/duplicate key/i);
  }finally{await db.close();}
});

test('the grayscale guide keeps shadows, highlights and fine marks as separate tones without adding pigment', () => {
  const source = image((x,y) => {
    if (x === 39 && y === 32) return [216,216,216];
    if (x === 12 && y === 32) return [38,38,38];
    if (x < 20) return [28,28,28];
    return x < 44 ? [199,199,199] : [255,255,255];
  });
  const result = monochromeGuide(source);
  const opacity = (x,y) => result[(y * size + x) * 4 + 3];
  assert.equal(result.length, source.data.length);
  assert.ok(result.every((value, index) => index % 4 === 3 || value === 0));
  assert.ok(opacity(12,32) < opacity(9,32));
  assert.ok(opacity(12,32) > opacity(35,32));
  assert.ok(opacity(39,32) < opacity(35,32));
  assert.ok(opacity(39,32) > opacity(60,32));
  assert.equal(opacity(60,32), 0);
});

test('painted coverage counts ink alpha and reserves a full meter for an opaque canvas', () => {
  const ink = new Uint8ClampedArray(16);
  ink[0] = 240;
  assert.equal(paintedPercent(ink), 0);
  ink[3] = 255;
  assert.equal(paintedPercent(ink), 25);
  ink[7] = 128;
  assert.equal(paintedPercent(ink), 37.5);
  ink[7] = ink[11] = ink[15] = 255;
  assert.equal(paintedPercent(ink), 100);
  ink[15] = 254;
  assert.ok(paintedPercent(ink) < 100);
});

test('the bucket uses closed brush borders and can recolor a filled region without crossing the outline', () => {
  const drawing = {width:7, height:7, data:new Uint8ClampedArray(7 * 7 * 4)};
  const set = (x, y, pixel) => drawing.data.set(pixel, (y * drawing.width + x) * 4);
  const pixel = (x, y) => Array.from(drawing.data.slice((y * drawing.width + x) * 4, (y * drawing.width + x) * 4 + 4));
  for (let i = 1; i <= 5; i++) {
    for (const [x,y] of [[i,1],[i,5],[1,i],[5,i]]) set(x, y, [12, 14, 22, 255]);
  }
  const enclosed = connectedDrawingArea(drawing, 3, 3);
  assert.equal(enclosed.touchesEdge, false);
  assert.equal(enclosed.pixels.length, 9);
  paintDrawingArea(drawing, enclosed, [232, 10, 89]);
  assert.deepEqual(pixel(3, 3), [232, 10, 89, 255]);
  assert.deepEqual(pixel(5, 3), [12, 14, 22, 255]);
  assert.deepEqual(pixel(6, 3), [0, 0, 0, 0]);
  paintDrawingArea(drawing, connectedDrawingArea(drawing, 3, 3), [20, 140, 220]);
  assert.deepEqual(pixel(3, 3), [20, 140, 220, 255]);
  assert.equal(connectedDrawingArea(drawing, 6, 3).touchesEdge, true);
});

test('a suggested region still stops at brush marks and preserves the alpha of its edge', () => {
  const drawing = {width:6, height:5, data:new Uint8ClampedArray(6 * 5 * 4)};
  const mask = new Uint8ClampedArray(drawing.data.length);
  for (let y = 1; y <= 3; y++) {
    for (let x = 1; x <= 4; x++) mask[(y * 6 + x) * 4 + 3] = y === 1 ? 96 : 255;
    drawing.data.set([8, 15, 22, 255], (y * 6 + 3) * 4);
  }
  const open = connectedDrawingArea(drawing, 2, 2);
  assert.equal(open.touchesEdge, true);
  const constrained = connectedDrawingArea(drawing, 2, 2, mask);
  assert.equal(constrained.pixels.length, 6);
  paintDrawingArea(drawing, constrained, [195, 54, 200], mask);
  assert.deepEqual(Array.from(drawing.data.slice((1 * 6 + 2) * 4, (1 * 6 + 2) * 4 + 4)), [195, 54, 200, 96]);
  assert.equal(drawing.data[(2 * 6 + 4) * 4 + 3], 0);
});

test('capture deals a cross-section of release formats and recognizes simple and dense covers', () => {
  const pool = ['ALBUM','ALBUM','ALBUM','EP','SENCILLO','REMIX'].map((format,id) => ({format,id}));
  const field = sampleDrawingField(pool, 4, () => 0);
  assert.deepEqual(field.map(release => release.format), ['ALBUM','EP','SENCILLO','REMIX']);
  assert.equal(new Set(sampleDrawingField(pool, 18, () => .99).map(release => release.id)).size, pool.length);
  assert.equal(paintComplexity(image(() => [10,40,180])), 1);
  assert.equal(paintComplexity(image((x,y) => (x >> 2) % 2 === (y >> 2) % 2 ? [255,40,20] : [20,220,180])), 3);
});

test('painting XP uses the chosen mode and cover level and verifies ink independently of its RGB bytes', () => {
  assert.equal(paintingXP(1, 'easy', 85), 1275);
  assert.equal(paintingXP(2, 'easy', 85), 1700);
  assert.equal(paintingXP(2, 'hard', 100), 6000);
  assert.equal(paintingXP(3, 'hard', 85), 5950);
  assert.equal(paintingXP(2, 'hard', 101), 0);
  const ink = new Uint8Array(64 * 64 * 4);
  ink[0] = 123;
  assert.equal(drawingOnPaper(ink).coverage, 0);
  ink[3] = 255;
  assert.equal(drawingOnPaper(ink).coverage, 1 / (64 * 64));
});

const paintingModes = ['easy-a', 'easy-b', 'easy-c', 'medium', 'hard'];
const perfectXP = [[750, 1000, 1500, 3500, 6500], [1250, 1500, 2000, 4000, 7000], [2250, 2500, 3000, 5000, 8000]];

test('Pintadisco keeps its five rewards separate from the previous rules', () => {
  perfectXP.forEach((values, index) => paintingModes.forEach((mode, column) => {
    assert.equal(paintingXP(index + 1, mode, 100, 2), values[column]);
  }));
  assert.equal(paintingXP(1, 'easy-a', 85, 2), 638);
  assert.equal(paintingXP(2, 'easy', 85, 1), 1700);
});

test('numbered guides share colors and cover the full image with connected, closed zones', () => {
  const art = image((x, y) => x < 22 ? [194 + y % 3, 34, 89] : y < 35 ? [232, 224, 59] : [19, 56, 149]);
  const palette = extractCoverPalette(art);
  assert.equal(palette.length, 3);
  assert.deepEqual([1, 10, 11, 50, 51, 96].map(paletteLevel), [1, 1, 2, 2, 3, 3]);
  assert.deepEqual(Object.values(NUMBERED_MODES),[10,20,30]);
  for (const density of Object.values(NUMBERED_MODES)) {
    const zones = numberedCover(art, palette, density);
    assert.equal(zones.count, density * palette.length);
    assert.deepEqual(unpackZones(packZones(zones)), zones);
    assert.equal(new Set(zones.anchors.map(anchor => anchor.number)).size, palette.length);
    assert.ok(zones.labels.every(label => label > 0 && label <= zones.count));
    const loops = traceZoneLoops(zones);
    for (const [index, anchor] of zones.anchors.entries()) {
      const label = index + 1;
      const seen = new Set([Math.floor(anchor.y * size) * size + Math.floor(anchor.x * size)]);
      for (const pixel of seen) {
        const neighbors = [pixel - size, pixel + size];
        if (pixel % size) neighbors.push(pixel - 1);
        if (pixel % size < size - 1) neighbors.push(pixel + 1);
        for (const next of neighbors) if (zones.labels[next] === label) seen.add(next);
      }
      assert.equal(seen.size, zones.labels.filter(value => value === label).length);
      assert.ok(loops[label].every(loop => loop[0] === loop.at(-1)));
    }
  }
});

test('the numbered fill covers every native pixel once, including artwork edges and intersections', () => {
  const art=image((x,y)=>x+y<41?[180,24,60]:x-y<15?[30,96,136]:[226,212,46]);
  const palette=extractCoverPalette(art);
  const regions=numberedCover(art,palette,25);
  const width=896,height=759;
  const raster=createNumberedRaster(regions,{width,height});
  assert.ok(raster.owners.every(id=>id>0&&id<=regions.count));
  assert.equal(raster.zones.reduce((sum,zone)=>sum+zone.pixels,0),width*height);
  regions.anchors.forEach(({x,y},index)=>{
    assert.equal(raster.owners[Math.floor(y*height)*width+Math.floor(x*width)],index+1);
  });
  const layer={width,data:new Uint8ClampedArray(width*height*4)};
  raster.zones.slice(1).forEach(zone=>paintNumberedPixels(layer,zone,[31,148,71,255]));
  assert.equal(paintedPercent(layer.data),100);
  assert.equal(numberedPaintPercent(width*height-1,width*height),99.9);
  const removed=raster.zones[1];
  paintNumberedPixels(layer,removed,[0,0,0,0]);
  assert.equal(layer.data.filter((_,index)=>index%4===3&&layer.data[index]===0).length,removed.pixels);
});

test('saved drawings are private and their numbered guides must label every cell',async()=>{
  const id='00000000-0000-4000-8000-000000000081';
  const sample=176;
  const layout={palette:['#aabbcc'],regions:{width:sample,height:sample,count:5,spans:[1,30972,2,1,3,1,4,1,5,1],
    anchors:Array.from({length:5},()=>({x:.5,y:.5,number:1,radius:2}))},fills:[0,1,1,1,0,0]};
  const input={id,writeId:id,owner:id,albumId:id,mode:'easy-a',revision:0,completed:false,progress:71.3,preview:'data:image/webp;base64,UklGRg==',drawing:layout};
  assert.ok(drawingDraftInput(input));
  assert.equal(drawingDraftInput({...input,drawing:{...layout,regions:{...layout.regions,spans:[6,30976]}}}),null);
  assert.equal(drawingDraftInput({...input,preview:'data:image/svg+xml;base64,AA=='}),null);
  const palette=['#aabbcc'];
  const reference=image(()=>[170,187,204]);
  for(const option of [...Object.values(LEGACY_PIXEL_MODES),...PIXEL_OPTIONS]){
    const regions=packZones(pixelCover(reference,palette,option));
    assert.ok(drawingDraftInput({...input,mode:option.id,drawing:{
      palette,regions,fills:Array(regions.count+1).fill(0),
    }}));
  }
  const db=new PGlite();
  try {
    await db.exec(`create schema auth; create role anon; create role authenticated; create role service_role bypassrls;
      create table auth.users(id uuid primary key); insert into auth.users values ('${id}');
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      create table public.pintudisco_rounds(id uuid primary key);`);
    await db.exec(readFileSync(new URL('../supabase/migrations/20261230142800_pintadisco_drawings.sql',import.meta.url),'utf8'));
    await db.exec(`set role service_role;
      insert into public.pintadisco_drawings(id,user_id,album_id,title,artist,artwork,mode,progress,preview,drawing,write_id)
      values('${id}','${id}','${id}','Portada','Artista','/portada.webp','easy-a',71.3,'preview','{}','${id}');
      set role authenticated;`);
    assert.equal((await db.query('select id from public.pintadisco_drawings')).rows.length,0);
    await db.exec(`set request.jwt.claim.sub='${id}';`);
    assert.equal((await db.query('select id from public.pintadisco_drawings')).rows.length,1);
    await assert.rejects(db.query('update public.pintadisco_drawings set progress=100'),/permission denied/i);
    await db.exec('set role anon;');
    await assert.rejects(db.query('select id from public.pintadisco_drawings'),/permission denied/i);
  } finally {await db.close();}
});

test('cover search finds titles, artists and symbol-only releases without using drawing history',()=>{
  const releases=[{id:'a',title:'Dos discos',artist:'Beyoncé'},{id:'b',title:'Beyonce',artist:'Otro'},
    {id:'c',title:'?',artist:'XXXTENTACIÓN'}];
  assert.deepEqual(searchDrawingReleases(releases,'beyonce').map(item=>item.id),['b','a']);
  assert.deepEqual(searchDrawingReleases(releases,'beyonce dos').map(item=>item.id),['a']);
  assert.deepEqual(searchDrawingReleases(releases,'?').map(item=>item.id),['c']);
});

test('editing keeps the original award and the museum only shows finished drawings their owners exhibit',async()=>{
  const owner='00000000-0000-4000-8000-000000000081';
  const other='00000000-0000-4000-8000-000000000082';
  const firstAlbum='00000000-0000-4000-8000-000000000091';
  const secondAlbum='00000000-0000-4000-8000-000000000092';
  const storedRound='00000000-0000-4000-8000-000000000001';
  const db=new PGlite();
  const migration=name=>readFileSync(new URL(`../supabase/migrations/${name}.sql`,import.meta.url),'utf8');
  try {
    await db.exec(`create schema auth; create role anon; create role authenticated; create role service_role bypassrls;
      create table auth.users(id uuid primary key); insert into auth.users values ('${owner}'),('${other}');
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      create table public.albums(id uuid primary key, album_name text, artist_name text);
      create table public.public_profiles(id uuid primary key, name text);
      grant select on public.public_profiles to service_role;
      insert into public.public_profiles values ('${owner}','Pintora de prueba');
      grant select on public.albums to authenticated, service_role;
      insert into public.albums values ('${firstAlbum}','Disco con dibujo','Yo'),('${secondAlbum}','Disco del historial','Otro');`);
    await db.exec(migration('20261228180000_pintudisco_xp'));
    await db.exec('alter table public.pintudisco_rounds add column ruleset smallint not null default 1');
    await db.exec(migration('20261230142800_pintadisco_drawings'));
    await db.exec(migration('20261230175646_pintadisco_history_and_museum'));
    await db.exec(migration('20261230184934_pintadisco_member_exhibits'));
    await db.exec(`insert into public.pintudisco_rounds(id,user_id,album_id,artwork_url,mode,level,score,shape,color,composition,completed_at) values
      ('${storedRound}','${owner}','${firstAlbum}','/portada.png','hard',1,85,85,85,85,now()),
      (gen_random_uuid(),'${owner}','${secondAlbum}','/archivo.png','easy',1,84,84,84,84,now()),
      (gen_random_uuid(),'${other}','${firstAlbum}','/portada.png','hard',2,87,87,87,87,now()),
      (gen_random_uuid(),'${other}','${secondAlbum}','/archivo.png','easy',1,null,null,null,null,null);
      insert into public.pintadisco_drawings(id,user_id,album_id,round_id,title,artist,artwork,mode,progress,preview,drawing,write_id,completed)
      values(gen_random_uuid(),'${owner}','${firstAlbum}','${storedRound}','Disco con dibujo','Yo','/portada.png','hard',100,
      'data:image/webp;base64,UklGRg==','{}',gen_random_uuid(),true);
      set role authenticated; set request.jwt.claim.sub = '${owner}';`);
    const {rows} = await db.query('select title,preview,progress::double precision,score,xp from public.pintadisco_account_history order by title');
    assert.deepEqual(rows,[{title:'Disco con dibujo',preview:'data:image/webp;base64,UklGRg==',progress:100,score:85,xp:4675},
      {title:'Disco del historial',preview:null,progress:null,score:84,xp:1260}]);
    await assert.rejects(db.query('select * from public.pintadisco_museum_releases'),/permission denied/i);
    await assert.rejects(db.query('select * from public.pintadisco_museum_drawings'),/permission denied/i);
    await db.exec('set role anon;');
    await assert.rejects(db.query('select * from public.pintadisco_account_history'),/permission denied/i);
    await db.exec('set role service_role;');
    const museum = await db.query('select paintings,total_paintings::int,total_releases::int from public.pintadisco_museum_releases order by paintings');
    assert.deepEqual(museum.rows,[{paintings:1,total_paintings:3,total_releases:2},{paintings:2,total_paintings:3,total_releases:2}]);
    assert.equal((await db.query('select id from public.pintadisco_museum_drawings')).rows.length,0);
    await db.exec(`update public.pintadisco_drawings set published_at=now() where round_id='${storedRound}';`);
    assert.deepEqual((await db.query('select mode,member,score from public.pintadisco_museum_drawings')).rows,
      [{mode:'hard',member:'Pintora de prueba',score:85}]);
    await db.exec(`update public.pintadisco_drawings set completed=false,published_at=null,revising=true where round_id='${storedRound}';`);
    assert.equal((await db.query('select id from public.pintadisco_museum_drawings')).rows.length,0);
    await assert.rejects(db.exec(`update public.pintadisco_drawings set published_at=now() where round_id='${storedRound}';`),/pintadisco_publication_completed/i);
    await db.exec(`update public.pintadisco_drawings set completed=true,published_at=now(),revision_grade='{"total":92}' where round_id='${storedRound}';`);
    assert.equal((await db.query('select score from public.pintadisco_museum_drawings')).rows[0].score,92);
    await db.exec(`set role authenticated; set request.jwt.claim.sub = '${owner}';`);
    assert.deepEqual((await db.query(`select score,xp from public.pintadisco_account_history where round_id='${storedRound}'`)).rows,[{score:92,xp:4675}]);
  } finally {await db.close();}
});

test('detailed guides retain the subject of a dark cover and report diagnostics for each density', async () => {
  const bytes=readFileSync(new URL('../public/annual/2026/covers/don-toliver.webp', import.meta.url));
  const {palette,manifest,readings,similarity}=await prepareGuideAssets(bytes);
  assert.ok(similarity >= 87);
  assert.equal(similarity,readings['easy-c'].reconstruction.total);
  for(const [mode,multiplier] of Object.entries(NUMBERED_MODES)){
    const board=manifest.zones[mode],score=readings[mode];
    assert.equal(board.count,palette.length*multiplier);
    assert.equal(score.zones,board.count);
    assert.ok(score.smallZones>=0&&score.smallZones<score.zones);
  }
  assert.ok(readings.ink.parameters.contourThreshold>=22);
  assert.ok(readings.ink.parameters.inkFine<=readings.ink.parameters.inkStrong);
  assert.ok(readings.ink.zones<=1000);
});

test('automatic masks preserve bright foreground islands and ink details as closed areas', () => {
  const ink = createCoverZones(image((x,y) => y > 12 && y < 51 && x > 26 && x < 32 ? [12,12,12] : [246,246,246]));
  const inkId = ink.labels[32*size+28];
  assert.notEqual(inkId,ink.labels[0]);
  assert.equal(ink.labels[32*size+25],ink.labels[0]);
  assert.ok(traceZoneLoops(ink)[inkId].every(loop => loop[0] === loop.at(-1)));
  const photo = createCoverZones(image((x,y) => (x-32)**2+(y-32)**2<145 ? [188,122,52] : [10+x/5,8,17+y/8]));
  const foreground = photo.labels[32*size+32];
  assert.notEqual(foreground,photo.labels[0]);
  assert.equal(photo.labels[0],photo.labels[63]);
  assert.ok(traceZoneLoops(photo)[foreground].some(loop => loop.length > 5 && loop[0] === loop.at(-1)));
});

test('the guided mask recognizes a boundary between equally bright colors and leaves paper clean', () => {
  const art=image(x=>x<32?[200,0,0]:[0,102,0]);
  const zones=createCoverZones(art);
  assert.equal(zones.count,2);
  assert.equal(zones.labels[30*size+20],zones.labels[0]);
  assert.notEqual(zones.labels[30*size+44],zones.labels[0]);
  const ink=hybridInk(art);
  assert.ok(ink.data.some((alpha,i)=>i%4===3&&alpha>0));
  assert.ok(ink.data.every((alpha,i)=>!alpha||Math.abs((i>>2)%size-32)<3));
  const flat=image(()=>[119,91,148]);
  assert.equal(createCoverZones(flat).count,1);
  assert.ok(!hybridInk(flat).data.some(Boolean));
});

test('spreads 200 cover positions across the viewport without losing edge rows', () => {
  const {slots,rows,columns} = scatterDrawingField(200, 2.6);
  assert.equal(slots.length,200);
  assert.ok(rows>=8 && columns>=20);
  assert.ok(Math.min(...slots.map(slot => slot.x)) < .07);
  assert.ok(Math.max(...slots.map(slot => slot.x)) > .93);
  assert.ok(Math.min(...slots.map(slot => slot.y)) < .08);
  assert.ok(Math.max(...slots.map(slot => slot.y)) > .92);
  assert.equal(new Set(slots.map(slot => `${slot.x},${slot.y}`)).size,200);
});

test('listening preserves verified direct links and searches for the exact artist and title on missing platforms', () => {
  const href = 'https://open.spotify.com/album/0000000000000000000001';
  const links = drawingListeningLinks({title:'Disco (Deluxe)',artist:'Artista',links:[{id:'spotify',name:'Spotify',href}]});
  assert.deepEqual(links.map(link => link.id), ['spotify','apple','youtube','deezer']);
  assert.equal(links[0].href,href);
  for (const link of links.slice(1)) {
    assert.equal(link.search,true);
    assert.match(decodeURIComponent(link.href), /Artista Disco \(Deluxe\)/);
  }
  assert.equal(drawingThumbnail('https://i.scdn.co/image/ab67616d0000b2730123'),'https://i.scdn.co/image/ab67616d000048510123');
});

test('the XP ledger hides pending rounds, restricts writes and credits a completed round only once', async () => {
  const db = new PGlite();
  const first = '00000000-0000-4000-8000-000000000011';
  const other = '00000000-0000-4000-8000-000000000012';
  const album = '00000000-0000-4000-8000-000000000013';
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
      grant usage on schema auth to authenticated;
      insert into auth.users values ('${first}'), ('${other}');`);
    await db.exec(readFileSync(new URL('../supabase/migrations/20261228180000_pintudisco_xp.sql', import.meta.url), 'utf8'));
    await db.exec(readFileSync(new URL('../supabase/migrations/20261229174609_pintudisco_level_two_xp.sql', import.meta.url), 'utf8'));
    const {rows:[round]} = await db.query("insert into public.pintudisco_rounds(user_id,album_id,artwork_url,mode,level) values($1,$2,'/cover.webp','easy',1) returning id", [first,album]);
    assert.equal((await db.query('select * from public.public_pintudisco_progress')).rows.length, 0);
    await db.exec(`set role authenticated; set request.jwt.claim.sub = '${other}'`);
    assert.equal((await db.query('select * from public.pintudisco_rounds')).rows.length, 0);
    await db.exec(`set request.jwt.claim.sub = '${first}'`);
    assert.equal((await db.query('select * from public.pintudisco_rounds')).rows.length, 1);
    await assert.rejects(db.query('update public.pintudisco_rounds set score=100'), /permission denied/i);
    await db.exec('set role service_role');
    const finish = "update public.pintudisco_rounds set score=85,shape=85,color=85,composition=85,completed_at=now() where id=$1 and score is null";
    assert.equal((await db.query(finish, [round.id])).affectedRows, 1);
    assert.equal((await db.query(finish, [round.id])).affectedRows, 0);
    assert.deepEqual((await db.query('select completed_count,total_xp from public.public_pintudisco_progress')).rows, [{completed_count:1,total_xp:1275}]);
    const {rows:[corrected]} = await db.query("insert into public.pintudisco_rounds(user_id,album_id,artwork_url,mode,level,score,shape,color,composition,completed_at) values($1,$2,'/cover.webp','hard',2,85,85,85,85,now()) returning xp", [first,album]);
    assert.equal(corrected.xp, 5100);
    await db.exec(`reset role; create table public.albums(id uuid primary key);
      create schema storage; create table storage.buckets(id text primary key, name text, public boolean,
        file_size_limit bigint, allowed_mime_types text[]);`);
    await db.exec(readFileSync(new URL('../supabase/migrations/20261229174612_pintadisco_modes_and_guides.sql', import.meta.url), 'utf8'));
    assert.deepEqual((await db.query('select xp, ruleset from public.pintudisco_rounds order by xp')).rows,
      [{xp:1275,ruleset:1},{xp:5100,ruleset:1}]);
    await db.exec('set role service_role');
    for (const [index, values] of perfectXP.entries()) {
      for (const [column, mode] of paintingModes.entries()) {
        const {rows:[entry]} = await db.query(`insert into public.pintudisco_rounds
          (user_id,album_id,artwork_url,mode,level,ruleset,score,shape,color,composition,completed_at)
          values($1,$2,'/cover.webp',$3,$4,2,100,100,100,100,now()) returning xp`, [first,album,mode,index + 1]);
        assert.equal(entry.xp, values[column]);
      }
    }
    const {rows:[entry]} = await db.query(`insert into public.pintudisco_rounds
      (user_id,album_id,artwork_url,mode,level,ruleset,score,shape,color,composition,completed_at)
      values($1,$2,'/cover.webp','easy-a',1,2,85,85,85,85,now()) returning id,xp`, [first,album]);
    assert.equal(entry.xp, 638);
    await db.exec(`reset role; alter table public.albums add column album_name text,add column artist_name text;
      create table public.public_profiles(id uuid, name text);`);
    for (const name of ['20261230142800_pintadisco_drawings','20261230175646_pintadisco_history_and_museum',
      '20261230184934_pintadisco_member_exhibits']) {
      await db.exec(readFileSync(new URL(`../supabase/migrations/${name}.sql`,import.meta.url),'utf8'));
    }
    const originalDrawing = {regions:{count:10},fills:[0,1]};
    await db.query(`insert into public.pintadisco_drawings
      (id,user_id,album_id,round_id,title,artist,artwork,mode,progress,preview,drawing,write_id,completed)
      values($1,$2,$3,$1,'Portada','Artista','/cover.webp','easy-a',80,'preview',$4,$1,true)`,
    [entry.id,first,album,JSON.stringify(originalDrawing)]);
    await db.exec(readFileSync(new URL('../supabase/migrations/20261231151702_pintadisco_pixel_modes_and_xp.sql',import.meta.url),'utf8'));
    const {rows:[saved]}=await db.query(`select d.drawing,h.score,h.xp,r.original_xp
      from public.pintadisco_drawings d join public.pintadisco_account_history h on h.id=d.id
      join public.pintudisco_rounds r on r.id=d.round_id where d.id=$1`,[entry.id]);
    assert.deepEqual(saved,{drawing:originalDrawing,score:85,xp:563,original_xp:638});
    const {rows:[historic]}=await db.query('select score,xp,original_xp,reward_score,elapsed_seconds from public.pintudisco_rounds where id=$1',[round.id]);
    assert.deepEqual(historic,{score:85,xp:1200,original_xp:1275,reward_score:80,elapsed_seconds:750});
    const {rows:[untouched]}=await db.query("select xp,original_xp from public.pintudisco_rounds where mode='hard' and ruleset=1");
    assert.deepEqual(untouched,{xp:5100,original_xp:null});
    const {rows:[pixel]}=await db.query(`insert into public.pintudisco_rounds
      (user_id,album_id,artwork_url,mode,level,ruleset,score,elapsed_seconds,target_seconds,coverage_percent,completed_at)
      values($1,$2,'/cover.webp','pixel-c',2,3,85,5400,2700,100,now()) returning xp`,[first,album]);
    assert.equal(pixel.xp,3400);
    for (const [mode,xp] of [['medium',7000],['hard',11000]]) {
      const {rows:[played]}=await db.query(`insert into public.pintudisco_rounds
        (user_id,album_id,artwork_url,mode,level,ruleset,score,shape,color,composition,completed_at)
        values($1,$2,'/cover.webp',$3,2,3,100,100,100,100,now()) returning xp`,[first,album,mode]);
      assert.equal(played.xp,xp);
    }
    const snapshot='select id, score, xp, target_seconds, reward_score from public.pintudisco_rounds order by id';
    const {rows:before}=await db.query(snapshot);
    await db.exec(readFileSync(new URL('../supabase/migrations/20261231163816_pintadisco_larger_pixel_rounds.sql',import.meta.url),'utf8'));
    assert.deepEqual((await db.query(snapshot)).rows,before);
    assert.deepEqual((await db.query('select drawing from public.pintadisco_drawings where id=$1',[entry.id])).rows,[{drawing:originalDrawing}]);
    for(const {id,targetSeconds,xp} of PIXEL_OPTIONS){
      const {rows:[played]}=await db.query(`insert into public.pintudisco_rounds
        (user_id,album_id,artwork_url,mode,level,ruleset,score,elapsed_seconds,target_seconds,coverage_percent,completed_at)
        values($1,$2,'/cover.webp',$3,2,4,85,$4,$4,85,now()) returning xp`,[first,album,id,targetSeconds]);
      assert.equal(played.xp,Math.round((1000+xp)*.85));
    }
  } finally {await db.close();}
});

test('thin details retain colored contours and the game keeps the full aspect ratio without insets', () => {
  assert.deepEqual(fitCover(1000, 500, 512), {x: 31, y: 143, width: 450, height: 225});
  assert.deepEqual(fullCoverFrame(1000, 500), {x: 0, y: 0, width: 896, height: 448});
  assert.deepEqual(fullCoverFrame(1000, 1000), {x: 0, y: 0, width: 896, height: 896});
  const red = [220, 0, 0];
  const green = [0, 112, 0];
  const outline = coverOutline(image(x => x >= size / 2 ? red : green));
  const positions = [...outline.keys()].filter(index => outline[index]);
  assert.ok(positions.length >= size - 3);
  assert.ok(positions.every(index => Math.abs(index % size - size / 2) <= 1));
  assert.ok(!coverOutline(image(() => red)).some(Boolean));
});

test('closed zones share borders and keep disconnected areas of the same color separate', () => {
  const red = [220, 0, 0];
  const green = [0, 112, 0];
  const zones = createCoverZones(image(x => x < 20 || x > 43 ? red : green));
  assert.notEqual(zones.labels[12], zones.labels[52]);
  assert.notEqual(zones.labels[12], zones.labels[32]);
  const loops = traceZoneLoops(zones);
  const stride = zones.width * 2 + 1;
  const x = point => (point % stride) / 2;
  const y = point => Math.floor(point / stride) / 2;
  let area = 0;
  for (const zone of loops.slice(1)) {
    assert.ok(zone.length);
    for (const loop of zone) {
      assert.equal(loop[0], loop.at(-1));
      for (let i = 1; i < loop.length; i++) area += (x(loop[i - 1]) * y(loop[i]) - y(loop[i - 1]) * x(loop[i])) / 2;
    }
  }
  assert.equal(area, size * size);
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
    spotify_link: 'https://open.spotify.com/album/0000000000000000000001', dominant_colors: ['#123456', 'foo'],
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
  assert.equal(drawingArtwork('https://i.scdn.co/image/ab67616d00001e020123'), 'https://i.scdn.co/image/ab67616d0000b2730123');
  const spotifyCover='ab67616d0000b273fb25458af0290a7f31ee73b5';
  assert.equal(drawingArtwork(`https://image-cdn-fa.spotifycdn.com/image/${spotifyCover}`),`https://i.scdn.co/image/${spotifyCover}`);
  assert.equal(drawingArtwork(`https://image-cdn-fa.spotifycdn.com/image/${spotifyCover}?width=300`),`https://i.scdn.co/image/${spotifyCover}`);
  assert.equal(drawingArtwork(`https://image-cdn-fa.spotifycdn.com.example/image/${spotifyCover}`),null);
  assert.equal(drawingArtwork('https://www.musiclub.org/grammys/2027/artwork/lennon.webp'),'/grammys/2027/artwork/lennon.webp');
  const links = drawingRelease({...release,
    apple_music_link: 'https://music.apple.com/mx/album/album-name/1050?i=1051',
    youtube_link: 'https://www.youtube.com/watch?v=aaaABBBCCCd&list=OLAK5uy_abc123defg',
    other_link: 'https://www.deezer.com/fr/album/41200',
  }, today).links;
  assert.deepEqual(links.map(link => link.id), ['spotify', 'apple', 'youtube', 'deezer']);
  assert.equal(links[1].href, 'https://music.apple.com/mx/album/album-name/1050');
  assert.equal(links[2].href, 'https://music.youtube.com/playlist?list=OLAK5uy_abc123defg');
  assert.equal(drawingRelease({...release, spotify_link:'', youtube_link:'https://music.youtube.com/watch?v=aaaABBBCCCd'}, today), null);
  assert.equal(drawingRelease({...release, spotify_link:'', total_tracks:1, youtube_link:'https://youtu.be/aaaABBBCCCd'}, today).links[0].href,
    'https://music.youtube.com/watch?v=aaaABBBCCCd');
});

test('the expanded palette preserves sampled colors across light and dark areas', () => {
  const original = image((x, y) => [x * 4, y * 4, 120]);
  const all = new Set(Array.from({length: size * size}, (_, i) =>
    sampleDrawingColor(original, (i % size) / size, Math.floor(i / size) / size)));
  const palette = extractDrawingPalette(original);
  assert.equal(palette.length, 96);
  assert.ok(palette.every(color => all.has(color)));
  assert.equal(sampleDrawingColor(original, 1, 1), '#fcfc78');
});
