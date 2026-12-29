import sharp from 'sharp';
import {coverPixels} from '../../src/utils/pintudiscoRaster.mjs';
import {createCoverZones} from '../../src/utils/coverZones.mjs';
import {hybridInk,monochromeGuide} from '../../src/utils/coverDrawingCanvas.mjs';
import {coverDrawingResult,coverSimilarityFeatures} from '../../src/utils/coverDrawingScore.mjs';
import {drawingColorChannels} from '../../src/utils/coverDrawingPalette.mjs';
import {extractCoverPalette,GUIDE_SAMPLE,GUIDE_VERSION,numberedCover,NUMBERED_MODES,packZones,paletteLevel} from '../../src/utils/pintadiscoGuides.mjs';
import model from '../../src/data/coverDrawingModel.json' with {type:'json'};

const raw=image=>sharp(Buffer.from(image.data),{raw:{width:image.width,height:image.height,channels:4}});
const svg=(width,height,content)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${content}</svg>`);

function borderSVG(zones,width,height,numbers){
  const stride=zones.width*2+1,scaleX=width/(2*zones.width),scaleY=height/(2*zones.height);
  const point=id=>`${((id%stride)*scaleX).toFixed(2)} ${(Math.floor(id/stride)*scaleY).toFixed(2)}`;
  const lines=[];
  for(let i=0;i<zones.borders.length;i+=4){
    if(zones.borders[i+3])lines.push(`M${point(zones.borders[i])}L${point(zones.borders[i+1])}`);
  }
  const path=`<path d="${lines.join('')}" fill="none" stroke="#302441" stroke-opacity=".86" stroke-width="1.4" stroke-linejoin="round"/>`;
  const labels=numbers?zones.anchors.map(({x,y,number,radius})=>
    `<text x="${x*width}" y="${y*height}" dy=".35em" font-family="sans-serif" font-weight="bold" text-anchor="middle" font-size="${Math.max(7,Math.min(20,radius*width/zones.width*.9))}" paint-order="stroke" stroke="#fffdf7" stroke-width="2.4" fill="#302441">${number}</text>`).join(''):'';
  return svg(width,height,path+labels);
}

function recoloring(zones,palette){
  const colors=palette.map(drawingColorChannels),data=new Uint8ClampedArray(4*zones.labels.length);
  for(let i=0;i<zones.labels.length;i++){
    const {number}=zones.anchors[zones.labels[i]-1];
    data.set(colors[number-1],i*4);data[i*4+3]=255;
  }
  return {data,width:zones.width,height:zones.height};
}

function smallZones(board){
  const area=new Uint32Array(board.count);
  for(const label of board.labels)area[label-1]++;
  const minimum=Math.max(4,board.labels.length*.001);
  return area.filter(pixels=>pixels<minimum).length;
}

export async function prepareGuideAssets(bytes){
  const source=await sharp(bytes,{limitInputPixels:12000000}).rotate().toColourspace('srgb').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const raster={data:source.data,width:source.info.width,height:source.info.height};
  const sample=coverPixels(raster,GUIDE_SAMPLE),original=coverPixels(raster);
  const palette=extractCoverPalette(sample),level=paletteLevel(palette.length);
  const sized=await sharp(bytes,{limitInputPixels:12000000}).rotate().resize({width:640,height:640,fit:'inside'}).toColourspace('srgb')
    .flatten({background:'#fffdf7'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const art={data:sized.data,width:sized.info.width,height:sized.info.height};
  const {width,height}=art;
  const preview=(data)=>raw({...art,data}).webp({quality:90}).toBuffer();
  const gray=await preview(monochromeGuide(art));
  const detail=level-1,side=256+32*detail,scale=side/Math.max(width,height);
  const sizedMask=await raw(art).resize({width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale)),fit:'fill'})
    .raw().toBuffer({resolveWithObject:true});
  const masks=createCoverZones({data:sizedMask.data,width:sizedMask.info.width,height:sizedMask.info.height},undefined,detail);
  const ink=await raw({...art,data:hybridInk(art)}).composite([{input:borderSVG(masks,width,height,false)}]).webp({quality:90}).toBuffer();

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
  const readings={gray:await measure(gray),ink:{...await measure(ink),zones:masks.count}};
  const zones={medium:packZones(masks)};
  for(const [mode,density] of Object.entries(NUMBERED_MODES)){
    const board=numberedCover(sample,palette,density);
    zones[mode]=packZones(board);
    const image=await sharp(borderSVG(board,width,height,true)).webp({quality:94}).toBuffer();
    previews[mode]=image;
    readings[mode]={...await measure(image),zones:board.count,smallZones:smallZones(board),
      reconstruction:compare(coverPixels(recoloring(board,palette)))};
  }
  return {level,palette,previews,manifest:{version:GUIDE_VERSION,palette,zones},readings:{...readings,source:{width:raster.width,height:raster.height}},
    similarity:readings['easy-c'].reconstruction.total};
}
