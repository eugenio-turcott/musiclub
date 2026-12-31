import sharp from 'sharp';
import {coverPixels} from '../../src/utils/pintudiscoRaster.mjs';
import {createCoverZones} from '../../src/utils/coverZones.mjs';
import {hybridInk,monochromeGuide,numberedGuideGeometry} from '../../src/utils/coverDrawingCanvas.mjs';
import {coverDrawingResult,coverSimilarityFeatures} from '../../src/utils/coverDrawingScore.mjs';
import {extractCoverPalette,GUIDE_SAMPLE,GUIDE_VERSION,numberedCover,NUMBERED_MODES,packZones,paletteLevel,pixelCover,recolorNumberedZones} from '../../src/utils/pintadiscoGuides.mjs';
import {maskResolution,PIXEL_MODES} from '../../src/utils/pintadiscoParameters.mjs';
import {guideTuningSettings} from '../../src/utils/pintadiscoTuning.mjs';
import model from '../../src/data/coverDrawingModel.json' with {type:'json'};

const raw=image=>sharp(Buffer.from(image.data),{raw:{width:image.width,height:image.height,channels:4}});
const svg=(width,height,content)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${content}</svg>`);

function pixelSVG(zones,width,height,settings){
  const {outline,labels}=numberedGuideGeometry({width,height},zones,settings,true);
  const grid=`<path d="${outline}" fill="none" stroke="#302441" stroke-width=".8"/>`;
  const numbers=labels.map(({x,y,number,size,stroke})=>
    `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" dy=".35em" font-family="sans-serif" font-weight="bold" text-anchor="middle" font-size="${size}" paint-order="stroke" stroke="#fffdf7" stroke-width="${stroke}" fill="#302441">${number}</text>`).join('');
  return svg(width,height,grid+numbers);
}

function borderSVG(zones,width,height,{mask,numbered,erase=false}){
  const stride=zones.width*2+1,scaleX=width/(2*zones.width),scaleY=height/(2*zones.height);
  const point=id=>`${((id%stride)*scaleX).toFixed(2)} ${(Math.floor(id/stride)*scaleY).toFixed(2)}`;
  const lines=[];
  for(let i=0;i<zones.borders.length;i+=4){
    if(zones.borders[i+3])lines.push(`M${point(zones.borders[i])}L${point(zones.borders[i+1])}`);
  }
  const seamWidth=numbered?1.2:Math.max(1,Math.max(width,height)*mask.seamWidth);
  const opacity=numbered ? .86 : mask.seamOpacity;
  const path=`<path d="${lines.join('')}" fill="none" stroke="#302441" stroke-opacity="${erase?1:opacity}" stroke-width="${erase?seamWidth*1.8:seamWidth}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const labels=numbered?zones.anchors.map(({x,y,number,radius})=>{
    const fontSize=Math.max(numbered.thinLabelMin,Math.min(20,radius*width/zones.width*.85));
    return `<text x="${x*width}" y="${y*height}" dy=".35em" font-family="sans-serif" font-weight="bold" text-anchor="middle" font-size="${fontSize}" paint-order="stroke" stroke="#fffdf7" stroke-width="${Math.min(2.4,fontSize*.28)}" fill="#302441">${number}</text>`;
  }).join(''):'';
  return svg(width,height,path+labels);
}

function smallZones(board,settings){
  const area=new Uint32Array(board.count);
  for(const label of board.labels)area[label-1]++;
  const minimum=Math.max(4,board.labels.length*settings.fineZoneShare);
  return area.filter(pixels=>pixels<minimum).length;
}

export async function prepareGuideAssets(bytes,{version=GUIDE_VERSION,tuning={}}={}){
  const settings=guideTuningSettings(tuning),mask=settings.ink;
  const source=await sharp(bytes,{limitInputPixels:12000000}).rotate().toColourspace('srgb').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const raster={data:source.data,width:source.info.width,height:source.info.height};
  const sample=coverPixels(raster,GUIDE_SAMPLE),original=coverPixels(raster);
  const palette=extractCoverPalette(sample),level=paletteLevel(palette.length);
  const sized=await sharp(bytes,{limitInputPixels:12000000}).rotate().resize({width:640,height:640,fit:'inside'}).toColourspace('srgb')
    .flatten({background:'#fffdf7'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const art={data:sized.data,width:sized.info.width,height:sized.info.height};
  const {width,height}=art;
  const preview=(data)=>raw({...art,data}).webp({quality:90}).toBuffer();
  const gray=await preview(monochromeGuide(art,settings.gray));
  const detail=level-1,side=maskResolution(detail,mask),scale=side/Math.max(width,height);
  const sizedMask=await raw(art).resize({width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale)),fit:'fill'})
    .raw().toBuffer({resolveWithObject:true});
  const masks=createCoverZones({data:sizedMask.data,width:sizedMask.info.width,height:sizedMask.info.height},undefined,detail,mask);
  const inkSample=await raw(art).resize({width:mask.inkSize,height:mask.inkSize,fit:'inside'})
    .raw().toBuffer({resolveWithObject:true});
  const inkRaster={data:inkSample.data,width:inkSample.info.width,height:inkSample.info.height};
  const inkTrace=hybridInk(inkRaster,mask);
  const inkLayer=await raw({...inkRaster,data:inkTrace.data}).resize({width,height,fit:'fill'}).png().toBuffer();
  const ink=await sharp(inkLayer).composite([{input:borderSVG(masks,width,height,{mask,erase:true}),blend:'dest-out'},
    {input:borderSVG(masks,width,height,{mask})}]).webp({quality:90}).toBuffer();

  function compare(pixels){
    const keys=['structure','layout','localColor','wideColor','edges','palette'];
    const features=coverSimilarityFeatures(original,pixels);
    return {...coverDrawingResult(original,pixels,1,model),features:Object.fromEntries(keys.map((key,i)=>[key,Math.round(features[i]*100)]))};
  }
  async function measure(bytes){
    const image=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    return compare(coverPixels({data:image.data,width:image.info.width,height:image.info.height}));
  }
  const previews={gray,ink};
  const readings={gray:await measure(gray),ink:{...await measure(ink),zones:masks.count,
    parameters:{mapWidth:masks.width,mapHeight:masks.height,...masks.parameters,...inkTrace.thresholds}}};
  const zones={medium:packZones(masks)};
  const numberedSample=coverPixels(raster,settings.numbered.sample);
  for(const mode of [...Object.keys(NUMBERED_MODES),...Object.keys(PIXEL_MODES)]){
    const pixel=PIXEL_MODES[mode];
    const board=pixel?pixelCover(sample,palette,pixel):numberedCover(numberedSample,palette,NUMBERED_MODES[mode],settings.numbered);
    zones[mode]=packZones(board);
    const template=pixel?pixelSVG(board,width,height,settings.numbered):borderSVG(board,width,height,{numbered:settings.numbered});
    const image=await sharp(template).webp({quality:94}).toBuffer();
    previews[mode]=image;
    readings[mode]={...await measure(image),zones:board.count,
      ...(pixel?{parameters:{columns:pixel.side,rows:pixel.side,centerWeight:pixel.centerWeight,targetSeconds:pixel.targetSeconds}}:
        {smallZones:smallZones(board,settings.numbered)}),
      reconstruction:compare(coverPixels(recolorNumberedZones(board,palette)))};
  }
  return {level,palette,previews,manifest:{version,palette,zones,tuning},readings:{...readings,source:{width:raster.width,height:raster.height}},
    similarity:readings['easy-c'].reconstruction.total};
}
