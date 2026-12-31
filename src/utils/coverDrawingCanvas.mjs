import {ANALYSIS_SIZE, PAPER, fullCoverFrame, measureCoverOutline} from './coverDrawing.mjs';
import {createCoverZones, traceZoneLoops} from './coverZones.mjs';
import {extractCoverPalette,GUIDE_SAMPLE,numberedCover,numberedDensity,paletteLevel,pixelCover,unpackZones} from './pintadiscoGuides.mjs';
import {LEGACY_DENSITIES,MASK_SETTINGS,MONO_SETTINGS,NUMBERED_SETTINGS,maskResolution,pixelModeForRuleset} from './pintadiscoParameters.mjs';
import {createNumberedRaster, numberedPaintPercent} from './numberedDrawingRaster.mjs';

function canvas(width, height = width) {
  if(typeof document==='undefined')return new OffscreenCanvas(width,height);
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  return element;
}

function inkCoverage(data) {
  let alpha = 0;
  for (let i = 3; i < data.length; i += 4) alpha += data[i];
  return alpha * 4 / (data.length * 255);
}

export function paintedPercent(data) {
  return numberedPaintPercent(inkCoverage(data), 1);
}

export function createPaintMeter() {
  const sample = canvas(160);
  const context = sample.getContext('2d', {willReadFrequently:true});
  context.globalCompositeOperation = 'copy';
  context.imageSmoothingQuality = 'high';
  return source => {
    context.drawImage(source, 0, 0, sample.width, sample.height);
    return paintedPercent(context.getImageData(0, 0, sample.width, sample.height).data);
  };
}

function paperPixels(source, frame) {
  const sample = canvas(ANALYSIS_SIZE);
  const ctx = sample.getContext('2d', {willReadFrequently: true});
  ctx.drawImage(source, frame.x, frame.y, frame.width, frame.height, 0, 0, sample.width, sample.height);
  const {data} = ctx.getImageData(0, 0, sample.width, sample.height);
  ctx.globalCompositeOperation = 'destination-over';
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, sample.width, sample.height);
  return {pixels: ctx.getImageData(0, 0, sample.width, sample.height), ink:data, coverage:inkCoverage(data)};
}

export const readDrawing = paperPixels;

export function coverSample(image, aspect, resolution) {
  const factor = resolution / Math.max(aspect.width, aspect.height);
  const element = canvas(Math.max(1, Math.round(aspect.width * factor)), Math.max(1, Math.round(aspect.height * factor)));
  const ctx = element.getContext('2d', {willReadFrequently: true});
  ctx.fillStyle = PAPER;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillRect(0, 0, element.width, element.height);
  ctx.drawImage(image, 0, 0, element.width, element.height);
  return ctx.getImageData(0, 0, element.width, element.height);
}

function projectBorderPoint({width, height}, frame) {
  const stride = width * 2 + 1;
  return point => [(point % stride) / (2 * width) * frame.width, Math.floor(point / stride) / (2 * height) * frame.height];
}

function projectCoverZones(regions, frame) {
  const point = projectBorderPoint(regions, frame);
  const loops = traceZoneLoops(regions);
  return loops.map(zone => {
    const path = new Path2D();
    for (const loop of zone) {
      path.moveTo(...point(loop[0]));
      for (let i = 1; i < loop.length - 1; i++) path.lineTo(...point(loop[i]));
      path.closePath();
    }
    return path;
  });
}

export const COVER_GUIDE_OPACITY = 0.68;

export function monochromeGuide({data, width, height},settings=MONO_SETTINGS) {
  const luma = new Float32Array(width * height);
  const shades = new Uint8ClampedArray(data.length);
  for (let i = 0; i < luma.length; i++) {
    const offset = i * 4;
    const gray = (.2126 * data[offset] + .7152 * data[offset + 1] + .0722 * data[offset + 2]) / 255;
    luma[i] = 1 - (1 - gray) * data[offset + 3] / 255;
  }
  for (let y = 0; y < height; y++) {
    const above = Math.max(0, y - 1) * width;
    const below = Math.min(height - 1, y + 1) * width;
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      const gray = luma[index];
      const nearby = (luma[above + x] + luma[below + x] +
        luma[index - Number(x > 0)] + luma[index + Number(x < width - 1)]) / 4;
      // Lift shadows so pigment reads over them, while retaining fine local contrast.
      const contrast = gray + settings.contrast * (gray - nearby) * gray * (1 - gray);
      shades[index * 4 + 3] = settings.alpha * (1 - contrast ** settings.exponent);
    }
  }
  return shades;
}

export function renderCoverGuide(image, frame, settings=MONO_SETTINGS) {
  const guide = canvas(frame.width, frame.height);
  const ctx = guide.getContext('2d', {willReadFrequently:true});
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, frame.width, frame.height);
  const original = ctx.getImageData(0, 0, frame.width, frame.height);
  const shades = new ImageData(monochromeGuide(original,settings), frame.width, frame.height);
  ctx.putImageData(shades, 0, 0);
  return guide;
}

export function renderHybridGuide({frame, reference, regions, settings=MASK_SETTINGS, ink}) {
  const point = projectBorderPoint(regions, frame);
  const seams = new Path2D();
  for (let i = 0; i < regions.borders.length; i += 4) {
    if (!regions.borders[i + 3]) continue;
    seams.moveTo(...point(regions.borders[i]));
    seams.lineTo(...point(regions.borders[i + 1]));
  }

  const sample = ink?.sample||coverSample(reference,frame,settings.inkSize);
  const texture = canvas(sample.width, sample.height);
  const stamp = texture.getContext('2d');
  stamp.putImageData(new ImageData(ink?.data||hybridInk(sample,settings).data,sample.width,sample.height),0,0);
  const guide = canvas(frame.width, frame.height);
  const context = guide.getContext('2d');
  context.drawImage(texture, 0, 0, frame.width, frame.height);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.globalCompositeOperation = 'destination-out';
  context.lineWidth = Math.max(1,Math.max(frame.width, frame.height) * settings.seamWidth) * 1.8;
  context.stroke(seams);
  context.globalCompositeOperation = 'source-over';
  context.lineWidth = Math.max(1, Math.max(frame.width, frame.height) * settings.seamWidth);
  context.strokeStyle = `rgba(48,36,65,${settings.seamOpacity})`;
  context.stroke(seams);
  return guide;
}

export function hybridInk(sample,settings=MASK_SETTINGS){
  const {width,height} = sample;
  const common = {fragment:settings.fragment,weakRatio:settings.weakRatio};
  const main = measureCoverOutline(sample,{...common,percentile:settings.contourPercentile,minimum:settings.minimumContrast});
  const fine = measureCoverOutline(sample,{...common,percentile:settings.finePercentile,minimum:settings.fineMinimumContrast});
  const ink = new Uint8ClampedArray(width*height*4);
  for (let i = 0; i < main.edges.length; i++) {
    if (main.edges[i]) ink[i*4+3] = settings.inkAlpha;
    else if (fine.edges[i]) ink[i*4+3] = settings.fineAlpha;
  }
  return {data:ink, thresholds:{inkStrong:main.threshold,inkFine:fine.threshold}};
}

export function numberedGuideGeometry(frame,regions,settings=NUMBERED_SETTINGS,pixelGrid=false){
  const project=projectBorderPoint(regions,frame),edges=[];
  if (pixelGrid) {
    for(let x=1;x<regions.width;x++)edges.push(`M${(x*frame.width/regions.width).toFixed(3)} 0V${frame.height}`);
    for(let y=1;y<regions.height;y++)edges.push(`M0 ${(y*frame.height/regions.height).toFixed(3)}H${frame.width}`);
  } else {
    for(let i=0;i<regions.borders.length;i+=4){
      if(!regions.borders[i+3])continue;
      const from=project(regions.borders[i]).map(value=>value.toFixed(2));
      const to=project(regions.borders[i+1]).map(value=>value.toFixed(2));
      edges.push(`M${from.join(' ')}L${to.join(' ')}`);
    }
  }
  const cellSize=Math.min(frame.width/regions.width,frame.height/regions.height);
  const labels=regions.anchors.map(({x,y,number,radius})=>{
    const size=pixelGrid ? Math.min(22,cellSize*(number>=10?.67:.83)) :
      Math.max(settings.thinLabelMin,Math.min(22,radius*cellSize*.85));
    return {x:x*frame.width,y:y*frame.height,number,size,stroke:Math.min(2.7,size*.28)};
  });
  return {outline:edges.join(''),labels};
}

export function renderNumberedGuide(frame,regions,settings=NUMBERED_SETTINGS,pixelGrid=false){
  const layer=canvas(frame.width,frame.height),context=layer.getContext('2d');
  const {outline,labels}=numberedGuideGeometry(frame,regions,settings,pixelGrid);
  context.lineWidth=pixelGrid?1:1.65;context.strokeStyle='#392e4c';context.stroke(new Path2D(outline));
  context.textAlign='center';context.textBaseline='middle';context.lineJoin='round';
  for(const {x,y,number,size,stroke} of labels){
    context.font=`700 ${size}px system-ui`;
    context.strokeStyle='#fffdf7';context.lineWidth=stroke;context.strokeText(number,x,y);
    context.fillStyle='#281a38';context.fillText(number,x,y);
  }
  return layer;
}

async function prepareZones(sample, signal, progress, detail, density, palette) {
  let worker;
  try {
    worker = new Worker(new URL('./coverZones.worker.js', import.meta.url), {type: 'module'});
    return await new Promise((resolve, reject) => {
      const abort = () => reject(signal.reason);
      signal.addEventListener('abort', abort, {once: true});
      worker.onmessage = ({data}) => {
        if (data.zones || data.error) signal.removeEventListener('abort', abort);
        if (data.zones) resolve(data.zones);
        else if (data.error) reject(new Error('No se pudo preparar el mapa de zonas.'));
        else progress(data.progress);
      };
      worker.onerror = error => {signal.removeEventListener('abort', abort); reject(error);};
      worker.postMessage({data:sample.data, width:sample.width, height:sample.height, detail,density,palette});
    });
  } catch {
    signal.throwIfAborted();
    return density?numberedCover(sample,palette,density):createCoverZones(sample, progress, detail);
  } finally {
    worker?.terminate();
  }
}

async function cachedImage(url,signal){
  if(!url)return null;
  let objectURL;
  try{
    const response=await fetch(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(1800)])});
    if(!response.ok)return null;
    objectURL=URL.createObjectURL(await response.blob());
    const image=new Image();image.src=objectURL;await image.decode();
    return image;
  }catch{return null;}
  finally{if(objectURL)URL.revokeObjectURL(objectURL);}
}

export async function prepareCover(image, mode, {signal,progress,palette:confirmedPalette,cached,savedLayout,ruleset}) {
  signal.throwIfAborted();
  const frame = fullCoverFrame(image.naturalWidth, image.naturalHeight);
  const reference = canvas(frame.width, frame.height);
  reference.getContext('2d').drawImage(image, 0, 0, frame.width, frame.height);
  const original = paperPixels(reference, frame).pixels;
  const legacyLayout=ruleset===2;
  const density=(legacyLayout && LEGACY_DENSITIES[mode]) || numberedDensity(mode);
  const pixel=pixelModeForRuleset(mode,ruleset), numbered=Boolean(density||pixel), medium=mode==='medium';
  const sample=coverSample(reference,{width:1,height:1},GUIDE_SAMPLE);
  const palette=savedLayout?.palette||confirmedPalette||cached?.palette||extractCoverPalette(sample);
  if(cached&&palette.join(',')!==cached.palette.join(','))cached=null;
  const level=paletteLevel(palette.length);
  progress(72, 'Paleta lista');
  const base = {frame,palette:numbered?palette:[...new Set([...palette,'#141220',PAPER])],
    paletteSize:palette.length,original,reference,level};
  if (!numbered&&!medium) return base;
  const detail = level - 1;
  const prepared=cached?.zones?.[mode];
  const packed=savedLayout?.regions||(!legacyLayout&&(!pixel||prepared?.width===pixel.side)&&prepared);
  const images=Promise.all([cachedImage(cached?.previews?.gray,signal),medium&&cachedImage(cached?.previews?.ink,signal)]);
  let regions;
  if(packed) regions=unpackZones(packed);
  else if(pixel) regions=pixelCover(sample,palette,pixel);
  else regions=await prepareZones(density?coverSample(reference,{width:1,height:1},NUMBERED_SETTINGS.sample):coverSample(image,frame,maskResolution(detail)),signal,
    fraction=>progress(76+Math.round(19*fraction),'Definiendo las zonas'),detail,density,palette);
  signal.throwIfAborted();
  progress(96, 'Preparando la guía en blanco y negro');
  const [grayImage,hybridImage]=await images;
  signal.throwIfAborted();
  return {...base, monoGuide:grayImage||renderCoverGuide(reference,frame,cached?.tuning?.gray?{...MONO_SETTINGS,...cached.tuning.gray}:undefined),
    settings:cached?.tuning?.ink?{...MASK_SETTINGS,...cached.tuning.ink}:undefined, hybridImage, regions,
    paths:medium?projectCoverZones(regions,frame):null,
    numberedRaster:numbered?createNumberedRaster(regions,frame):null,
    numberedGuide:numbered?numberedGuideGeometry(frame,regions,cached?.tuning?.numbered?{...NUMBERED_SETTINGS,...cached.tuning.numbered}:undefined,Boolean(pixel)):null};
}
