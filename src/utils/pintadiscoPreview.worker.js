import {coverSample,hybridInk,monochromeGuide,renderHybridGuide,renderNumberedGuide} from './coverDrawingCanvas.mjs';
import {createCoverZones} from './coverZones.mjs';
import {coverDrawingResult} from './coverDrawingScore.mjs';
import {extractCoverPalette,GUIDE_SAMPLE,numberedCover,numberedDensity,paletteLevel,pixelCover,recolorNumberedZones} from './pintadiscoGuides.mjs';
import {maskResolution,PIXEL_MODES} from './pintadiscoParameters.mjs';
import {guideTuningSettings} from './pintadiscoTuning.mjs';
import {coverPixels} from './pintudiscoRaster.mjs';
import model from '../data/coverDrawingModel.json';

const update=(progress,stage)=>self.postMessage({progress,stage});

self.onmessage=async({data:{artwork,savedPalette,view,tuning}})=>{
  let bitmap;
  try {
    const settings=guideTuningSettings(tuning);
    update(12,'Leyendo la portada');
    bitmap=await createImageBitmap(artwork);
    if(bitmap.width*bitmap.height>12_000_000)throw new Error('La portada supera la resolución admitida.');
    const raster=new OffscreenCanvas(bitmap.width,bitmap.height);
    const drawing=raster.getContext('2d',{willReadFrequently:true});
    drawing.drawImage(bitmap,0,0);
    const pixels=drawing.getImageData(0,0,bitmap.width,bitmap.height);
    const ratio=640/Math.max(bitmap.width,bitmap.height);
    const frame={width:Math.max(1,Math.round(bitmap.width*ratio)),height:Math.max(1,Math.round(bitmap.height*ratio))};
    const original=coverPixels(pixels);
    const palette=savedPalette||extractCoverPalette(coverPixels(pixels,GUIDE_SAMPLE));
    const level=paletteLevel(palette.length);
    let guide,zones,parameters,reconstruction;
    const density=numberedDensity(view);
    update(30,'Paleta lista');
    if(view==='gray') {
      const sample=coverSample(bitmap,frame,640);
      guide=new OffscreenCanvas(frame.width,frame.height);
      guide.getContext('2d').putImageData(new ImageData(monochromeGuide(sample,settings.gray),frame.width,frame.height),0,0);
    } else if(view==='ink') {
      const mask=settings.ink;
      const map=coverSample(bitmap,frame,maskResolution(level-1,mask));
      const regions=createCoverZones(map,value=>update(30+Math.round(value*44),'Definiendo zonas'),level-1,mask);
      update(76,'Dibujando tinta y contornos');
      const sample=coverSample(bitmap,frame,mask.inkSize),trace=hybridInk(sample,mask);
      guide=renderHybridGuide({frame,reference:bitmap,regions,settings:mask,ink:{sample,data:trace.data}});
      zones=regions.count;
      parameters={mapWidth:regions.width,mapHeight:regions.height,...regions.parameters,...trace.thresholds};
    } else if(density || PIXEL_MODES[view]) {
      update(45,'Distribuyendo los números');
      const pixel=PIXEL_MODES[view];
      const regions=pixel?pixelCover(coverPixels(pixels,GUIDE_SAMPLE),palette,pixel):
        numberedCover(coverPixels(pixels,settings.numbered.sample),palette,density,settings.numbered);
      if(pixel) parameters={columns:pixel.side,rows:pixel.side,centerWeight:pixel.centerWeight,targetSeconds:pixel.targetSeconds};
      guide=renderNumberedGuide(frame,regions,settings.numbered,Boolean(pixel));
      zones=regions.count;
      reconstruction=coverDrawingResult(original,coverPixels(recolorNumberedZones(regions,palette)),1,model);
    } else throw new Error('Guía de prueba inválida.');

    update(90,'Comparando con la portada');
    const rendered=guide.getContext('2d').getImageData(0,0,frame.width,frame.height);
    const score=coverDrawingResult(original,coverPixels(rendered),1,model);
    const preview=await guide.convertToBlob({type:'image/png'});
    self.postMessage({result:{preview,score,reconstruction,zones,level,colors:palette.length,parameters}});
  } catch(error) {
    self.postMessage({error:error.message||'No se pudo generar la prueba.'});
  } finally {
    bitmap?.close();
  }
};
