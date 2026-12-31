import {drawingColorChannels,extractDrawingPalette} from './coverDrawingPalette.mjs';
import {coverZoneBoundaries} from './coverZones.mjs';
import {NUMBERED_OPTIONS, NUMBERED_SETTINGS, PALETTE_SETTINGS, LEGACY_DENSITIES, PIXEL_MODES} from './pintadiscoParameters.mjs';
import {coverPixels} from './pintudiscoRaster.mjs';

export const GUIDE_VERSION='pintadisco-7';
export const guideVersion=revision=>revision?`${GUIDE_VERSION}-r${revision}`:GUIDE_VERSION;
const versionThree=/^pintadisco-3(?:-r[1-9]\d*)?$/;
const versionFour=/^pintadisco-4(?:-r[1-9]\d*)?$/;
const versionFive=/^pintadisco-5(?:-r[1-9]\d*)?$/;
const versionSix=/^pintadisco-6(?:-r[1-9]\d*)?$/;
const versionSeven=/^pintadisco-7(?:-r[1-9]\d*)?$/;
export const isPreparedGuideVersion=version=>versionThree.test(version)||versionFour.test(version)||versionFive.test(version)||versionSix.test(version)||versionSeven.test(version);
export const isPlayableGuideVersion=(version,mode)=>versionSeven.test(version)||(versionSix.test(version)&&!PIXEL_MODES[mode])||(mode==='medium'&&isPreparedGuideVersion(version));
export const GUIDE_BUCKET='pintadisco-guides';
export const GUIDE_SAMPLE=PALETTE_SETTINGS.sample;
export const NUMBERED_MODES=Object.freeze(Object.fromEntries(NUMBERED_OPTIONS.map(({id,multiplier})=>[id,multiplier])));
export const numberedDensity=mode=>NUMBERED_MODES[mode]||0;
export function preparedDensity(version,mode){
  const index=NUMBERED_OPTIONS.findIndex(option=>option.id===mode);
  if(index<0)return 0;
  if(versionSeven.test(version)||versionSix.test(version))return numberedDensity(mode);
  if(versionFive.test(version))return LEGACY_DENSITIES[mode];
  if(versionFour.test(version))return 5*(index+1);
  return versionThree.test(version)?3*(index+1):index+1;
}
export const paletteLevel=count=>count<=10?1:count<=50?2:3;

const linear=Float64Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
function lab(red,green,blue){
  const r=linear[red],g=linear[green],b=linear[blue];
  const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
  const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
  const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return [.2104542553*l+.793617785*m-.0040720468*s,
    1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];
}
const difference=(x,y)=>(x[0]-y[0])**2+(x[1]-y[1])**2+(x[2]-y[2])**2;
const imageLabs=({data})=>Array.from({length:data.length/4},(_,i)=>lab(data[i*4],data[i*4+1],data[i*4+2]));
const labsFor=palette=>palette.map(color=>lab(...drawingColorChannels(color)));

function assign(samples,colors){
  const labels=new Uint8Array(samples.length), counts=new Uint32Array(colors.length);
  for(let i=0;i<samples.length;i++){
    let best=0,error=Infinity;
    for(let c=0;c<colors.length;c++){
      const distance=difference(samples[i],colors[c]);
      if(distance<error){best=c;error=distance;}
    }
    labels[i]=best;counts[best]++;
  }
  return {labels,counts};
}

export function pixelCover(image,palette,{side,centerWeight}){
  const sample=coverPixels(image,side);
  if(centerWeight){
    for(let y=0;y<side;y++)for(let x=0;x<side;x++){
      const from=(Math.floor((y+.5)*image.height/side)*image.width+Math.floor((x+.5)*image.width/side))*4;
      const to=(y*side+x)*4;
      for(let channel=0;channel<3;channel++){
        const alpha=image.data[from+3]/255;
        const center=image.data[from+channel]*alpha+[255,253,247][channel]*(1-alpha);
        sample.data[to+channel]+=(center-sample.data[to+channel])*centerWeight;
      }
    }
  }
  const {labels:colors}=assign(imageLabs(sample),labsFor(palette));
  const labels=Uint32Array.from(colors,(_,index)=>index+1);
  const anchors=Array.from(colors,(color,index)=>({
    x:(index%side+.5)/side,y:(Math.floor(index/side)+.5)/side,number:color+1,radius:1,
  }));
  const zones={width:side,height:side,count:labels.length,labels,anchors};
  return {...zones,borders:coverZoneBoundaries(zones)};
}

export function extractCoverPalette(image){
  const swatches=extractDrawingPalette(image,[],PALETTE_SETTINGS.maximum);
  if(!swatches.length)return ['#fffdf7'];
  const samples=imageLabs(image),colors=labsFor(swatches);
  const {counts}=assign(samples,colors);
  const ranked=swatches.map((hex,i)=>({hex,lab:colors[i],count:counts[i]})).sort((a,b)=>b.count-a.count);
  const chosen=[];
  for(const candidate of ranked){
    if(candidate.count<Math.max(PALETTE_SETTINGS.minimumPixels,samples.length*PALETTE_SETTINGS.minimumShare)&&chosen.length)break;
    if(!chosen.some(color=>difference(color.lab,candidate.lab)<PALETTE_SETTINGS.mergeDistance**2))chosen.push(candidate);
  }
  return chosen.map(color=>color.hex);
}

function visitNeighbors(p,width,height,visit){
  const x=p%width;
  if(x)visit(p-1);
  if(x+1<width)visit(p+1);
  if(p>=width)visit(p-width);
  if(p<width*(height-1))visit(p+width);
}

class Frontier {
  items=[];
  push(entry){
    const items=this.items;
    let i=items.length;
    while(i>0){
      const parent=(i-1)>>1;
      if(items[parent].cost<=entry.cost)break;
      items[i]=items[parent];i=parent;
    }
    items[i]=entry;
  }
  pop(){
    const items=this.items,first=items[0],last=items.pop();
    if(!items.length)return first;
    let i=0;
    while(i*2+1<items.length){
      let next=i*2+1;
      if(next+1<items.length&&items[next+1].cost<items[next].cost)next++;
      if(last.cost<=items[next].cost)break;
      items[i]=items[next];i=next;
    }
    items[i]=last;
    return first;
  }
}

function anchorPoints(zones,seeds){
  const {labels,width,height,count}=zones;
  const queue=new Uint32Array(labels.length),distance=new Uint16Array(labels.length);
  const anchors=seeds.map(seed=>seed.position);
  let tail=0;
  for(let p=0;p<labels.length;p++){
    let adjacentBorder=p%width===0||p%width===width-1||p<width||p>=width*(height-1);
    visitNeighbors(p,width,height,next=>{if(labels[p]!==labels[next])adjacentBorder=true;});
    if(adjacentBorder){queue[tail++]=p;distance[p]=1;}
  }
  for(let head=0;head<tail;head++){
    const p=queue[head],index=labels[p]-1;
    if(index<count&&distance[p]>distance[anchors[index]])anchors[index]=p;
    visitNeighbors(p,width,height,next=>{
      if(distance[next]||labels[next]!==labels[p])return;
      distance[next]=distance[p]+1;queue[tail++]=next;
    });
  }
  return anchors.map((p,i)=>({x:(p%width+.5)/width,y:(Math.floor(p/width)+.5)/height,number:seeds[i].color+1,radius:distance[p]}));
}

function growRegions(samples,colors,seeds,width,height,edgeWeight,toneWeight){
  const queue=new Frontier(),labels=new Uint32Array(samples.length),settled=new Uint8Array(samples.length);
  seeds.forEach(({position},i)=>{labels[position]=i+1;queue.push({position,zone:i+1,cost:0});});
  while(queue.items.length){
    const {position,zone,cost}=queue.pop();
    if(settled[position]||labels[position]&&labels[position]!==zone)continue;
    settled[position]=1;
    labels[position]=zone;
    const color=colors[seeds[zone-1].color];
    visitNeighbors(position,width,height,next=>{
      if(labels[next])return;
      const edge=difference(samples[position],samples[next]),tone=difference(samples[next],color);
      queue.push({position:next,zone,cost:cost+1+Math.sqrt(edge)*edgeWeight+Math.sqrt(tone)*toneWeight});
    });
  }
  return labels;
}

function detailWeights(samples,colors,labels,seeds,width,height){
  const errors=samples.map((sample,p)=>Math.sqrt(difference(sample,colors[seeds[labels[p]-1].color])));
  return errors.map((error,p)=>{
    let total=error*2,weight=2;
    visitNeighbors(p,width,height,next=>{total+=errors[next];weight++;});
    return .24+Math.min(3,8*total/weight);
  });
}

function refineRegionColors(samples,labels,seeds,colors){
  const totals=seeds.map(()=>[0,0,0,0]);
  for(let p=0;p<samples.length;p++){
    const sum=totals[labels[p]-1], [l,a,b]=samples[p];
    sum[0]+=l;sum[1]+=a;sum[2]+=b;sum[3]++;
  }
  return seeds.map((seed,i)=>{
    if(i<colors.length)return seed;
    const [l,a,b,count]=totals[i],mean=[l/count,a/count,b/count];
    let color=seed.color,error=difference(mean,colors[color]);
    for(let c=0;c<colors.length;c++){
      const candidate=difference(mean,colors[c]);
      if(candidate<error){color=c;error=candidate;}
    }
    return {...seed,color};
  });
}

function boardError(samples,colors,labels,seeds,width,height){
  const rendered=Array.from(labels,label=>colors[seeds[label-1].color]);
  let total=0;
  for(let p=0;p<samples.length;p++){
    total+=difference(samples[p],rendered[p]);
    const compareEdge=next=>{
      const source=Math.sqrt(difference(samples[p],samples[next]));
      const result=Math.sqrt(difference(rendered[p],rendered[next]));
      total+=.35*(source-result)**2;
    };
    if(p%width+1<width)compareEdge(p+1);
    if(p+width<width*height)compareEdge(p+width);
  }
  return total;
}

export function numberedCover(image,palette,density,settings=NUMBERED_SETTINGS){
  const {width,height}=image,samples=imageLabs(image),colors=labsFor(palette);
  const count=palette.length*density;
  if(!palette.length||!Number.isInteger(density)||density<1||count>samples.length)throw new RangeError('Invalid number of regions');
  const {labels:nearest}=assign(samples,colors);
  const centers=palette.map(()=>({x:0,y:0,count:0}));
  for(let p=0;p<nearest.length;p++){
    const center=centers[nearest[p]];
    center.x+=p%width;center.y+=Math.floor(p/width);center.count++;
  }
  const seeds=[],used=new Set(),distance=new Float64Array(samples.length).fill(Infinity);
  const xs=Uint16Array.from({length:samples.length},(_,p)=>p%width);
  const ys=Uint16Array.from({length:samples.length},(_,p)=>Math.floor(p/width));
  function seed(position,color){
    seeds.push({position,color});used.add(position);
    const x=xs[position], y=ys[position];
    for(let p=0;p<distance.length;p++)distance[p]=Math.min(distance[p],(xs[p]-x)**2+(ys[p]-y)**2);
  }
  for(let color=0;color<palette.length;color++){
    const center=centers[color],x=center.x/(center.count||1),y=center.y/(center.count||1);
    let best,error=Infinity;
    for(let p=0;p<samples.length;p++){
      if(used.has(p))continue;
      const centrality=((p%width-x)**2+(Math.floor(p/width)-y)**2)/(width**2+height**2);
      const next=difference(samples[p],colors[color])+.09*centrality+(nearest[p]===color?0:2);
      if(next<error){best=p;error=next;}
    }
    if(best===undefined)throw new RangeError('Palette exceeds the available pixels');
    seed(best,color);
  }
  const simple=growRegions(samples,colors,seeds,width,height,settings.edgeWeight,settings.toneWeight);
  let labels=simple,finalSeeds=seeds;
  if(density>1){
    const baseSeeds=seeds.slice(),baseDistance=distance.slice();
    function expand(weights){
      while(seeds.length<count){
        let best=-1,spread=-1;
        for(let p=0;p<distance.length;p++){
          const priority=distance[p]*(weights?.[p]??1);
          if(priority>spread&&!used.has(p)){best=p;spread=priority;}
        }
        seed(best,nearest[best]);
      }
    }
    expand();
    labels=growRegions(samples,colors,seeds,width,height,settings.edgeWeight,settings.toneWeight);
    finalSeeds=seeds.slice();
    seeds.splice(baseSeeds.length);
    used.clear();
    for(const {position} of baseSeeds)used.add(position);
    distance.set(baseDistance);
    expand(detailWeights(samples,colors,simple,baseSeeds,width,height));
    const detailed=growRegions(samples,colors,seeds,width,height,settings.detailEdgeWeight,settings.detailToneWeight);
    const refined=refineRegionColors(samples,detailed,seeds,colors);
    if(boardError(samples,colors,detailed,refined,width,height)<boardError(samples,colors,labels,finalSeeds,width,height)){
      labels=detailed;finalSeeds=refined;
    }
  }else{
    const detailed=growRegions(samples,colors,seeds,width,height,60,30);
    if(boardError(samples,colors,detailed,seeds,width,height)<boardError(samples,colors,labels,seeds,width,height))labels=detailed;
  }
  const zones={width,height,labels,count};
  return {...zones,borders:coverZoneBoundaries(zones),anchors:anchorPoints(zones,finalSeeds)};
}

export function recolorNumberedZones(zones,palette){
  const colors=palette.map(drawingColorChannels),data=new Uint8ClampedArray(4*zones.labels.length);
  for(let i=0;i<zones.labels.length;i++){
    const {number}=zones.anchors[zones.labels[i]-1];
    data.set(colors[number-1],i*4);
    data[i*4+3]=255;
  }
  return {data,width:zones.width,height:zones.height};
}

export function packZones(zones){
  const spans=[];
  for(const id of zones.labels){
    if(spans.at(-2)===id)spans[spans.length-1]++;
    else spans.push(id,1);
  }
  return {width:zones.width,height:zones.height,count:zones.count,spans,anchors:zones.anchors};
}

export function unpackZones({width,height,count,spans,anchors}){
  const labels=new Uint32Array(width*height);
  let offset=0;
  for(let i=0;i<spans.length;i+=2){
    labels.fill(spans[i],offset,offset+spans[i+1]);offset+=spans[i+1];
  }
  if(offset!==labels.length)throw new Error('Invalid cached cover zones');
  const zones={width,height,count,labels,anchors};
  return {...zones,borders:coverZoneBoundaries(zones)};
}
