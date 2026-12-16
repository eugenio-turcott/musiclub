import {reviewStoryModel,reviewCommentLayout,reviewCommentPages} from './reviewStory.mjs';
import {moodImageSource} from './moodArtwork.mjs';
import {drawReviewStory} from './drawReviewStory.js';

import {drawUiIcon} from './drawInterfaceText.js';
import {drawProfileCard} from './drawProfileCard.js';
import genreCatalog from './genreCatalog.cjs';
import genreFiles from './genreAssetFiles.cjs';
import genreArt from './genreArtworkSources.cjs';
import {drawTierCard,tierCardItems} from './drawTierCard.js';
import covers from './coverImageSource.cjs';

export const SHARE_FORMATS=[
  {id:'story',label:'Historia',detail:'9:16',width:1080,height:1920,icon:'phone'},
  {id:'portrait',label:'Publicación',detail:'4:5',width:1080,height:1350,icon:'image'},
  {id:'square',label:'Cuadrada',detail:'1:1',width:1080,height:1080,icon:'grid'},
  {id:'landscape',label:'Horizontal',detail:'16:9',width:1600,height:900,icon:'image'},
  {id:'compact',label:'Compacta',detail:'720 × 960',width:720,height:960,icon:'phone'},
];
export const SHARE_THEMES=[
  {id:'neon',label:'Noche del club',bg:'#0d0d1e',surface:'#19182d',ink:'#fff8ff',muted:'#b8b5ce',accent:'#ff75b2',other:'#48ded8'},
  {id:'paper',label:'Edición en papel',bg:'#f2eade',surface:'#fff8ed',ink:'#171323',muted:'#6b6472',accent:'#bc275e',other:'#087b86'},
  {id:'blue',label:'Hora azul',bg:'#061c35',surface:'#102d48',ink:'#efffff',muted:'#a6c6df',accent:'#57e9d9',other:'#cc99ff'},
];
const images=new Map();
export function loadCardImage(source){
  if(!source)return Promise.resolve(null);
  if(images.has(source))return images.get(source);
  if(images.size>=96)images.delete(images.keys().next().value);
  let candidates;
  try{const parsed=new URL(source,location.origin);if(!['http:','https:','data:','blob:'].includes(parsed.protocol))return Promise.resolve(null);
    const proxy=`https://wsrv.nl/?url=${encodeURIComponent(source)}&w=1000&h=1000&fit=cover&output=png`;
    // Deezer's public cover CDN supports anonymous CORS. Prefer its actual image;
    // a failed intermediary must not leave an otherwise available cover blank.
    candidates=parsed.protocol==='https:'&&parsed.hostname==='cdn-images.dzcdn.net'?[source,proxy]:['http:','https:'].includes(parsed.protocol)&&parsed.origin!==location.origin&&!/^(?:i\.scdn\.co|[^/]+\.supabase\.co|coverartarchive\.org|archive\.org|wsrv\.nl)$/.test(parsed.hostname)?[proxy]:[source];
  }catch{return Promise.resolve(null);}
  const promise=new Promise(resolve=>{
    const attempt=index=>{if(index>=candidates.length)return resolve(null);const image=new Image();let timer,finished=false;
      const finish=value=>{if(finished)return;finished=true;clearTimeout(timer);image.onload=null;image.onerror=null;if(value)resolve(value);else attempt(index+1);};
      image.crossOrigin='anonymous';image.onload=()=>finish(image);image.onerror=()=>finish(null);timer=setTimeout(()=>finish(null),5000);image.src=candidates[index];
    };attempt(0);
  }).then(image=>{if(!image&&images.get(source)===promise)images.delete(source);return image;});images.set(source,promise);return promise;
}
function box(ctx,x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}}
function type(ctx,text,x,y,size,color,weight=700,align='left'){ctx.font=`${weight} ${size}px ${ctx.musiclubFont || "sans-serif"}`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(String(text),x,y);}
export function clippedText(ctx,text,maxWidth){const value=String(text||'').replace(/\s+/g,' ').trim();if(ctx.measureText(value).width<=maxWidth)return value;let result=value;while(result.length&&ctx.measureText(result+'…').width>maxWidth)result=result.slice(0,-1);return result.trimEnd()+'…';}
function line(ctx,text,x,y,maxWidth,size,color,weight=700,align='left'){ctx.font=`${weight} ${size}px ${ctx.musiclubFont || "sans-serif"}`;type(ctx,clippedText(ctx,text,maxWidth),x,y,size,color,weight,align);}
function title(ctx,text,x,y,width,size,color,maxLines=2,weight=900){
  const words=String(text||'').split(/\s+/);const lines=[];let current='';ctx.font=`${weight} ${size}px ${ctx.musiclubFont || "sans-serif"}`;
  for(const word of words){const candidate=current?current+' '+word:word;if(current&&ctx.measureText(candidate).width>width){lines.push(current);current=word;}else current=candidate;}
  if(current)lines.push(current);
  for(let i=0;i<Math.min(maxLines,lines.length);i++)line(ctx,i===maxLines-1?lines.slice(i).join(' '):lines[i],x,y+i*size*1.12,width,size,color,weight);
  return y+Math.min(maxLines,lines.length)*size*1.12;
}
function photo(ctx,img,x,y,size,r=24){
  ctx.save();ctx.beginPath();ctx.roundRect(x,y,size,size,r);ctx.clip();
  if(img){const side=Math.min(img.width,img.height);ctx.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,x,y,size,size);}else{ctx.fillStyle='#24223c';ctx.fillRect(x,y,size,size);drawUiIcon(ctx,'disc',x+size*.3,y+size*.3,size*.4,'#ff81b7');}
  ctx.restore();
}
function background(ctx,W,H,t,logo,story=false){
  ctx.fillStyle=t.bg;ctx.fillRect(0,0,W,H);
  const glow=ctx.createRadialGradient(W*.85,H*.2,0,W*.85,H*.2,W*.9);glow.addColorStop(0,t.accent+'24');glow.addColorStop(1,t.bg+'00');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle=t.muted+'12';ctx.lineWidth=1;for(let x=0;x<W;x+=W/20){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
  const p=W*.065;
  const headerY=H*(story?.085:.055);
  if(logo)ctx.drawImage(logo,p,headerY,W*.048,W*.048);
  type(ctx,'MUSICLUB',p+W*.062,headerY+W*.035,W*.025,t.ink,900);
  line(ctx,'TU MÚSICA. TU CRITERIO.',W-p,headerY+W*.033,W*.48,W*.014,t.muted,700,'right');
  return p;
}
export async function renderSocialCard({kind='review',review={},album={},profile={},format='story',theme='neon',includeQuote=false,tierGroups={},tier='S',page=0}){
  if(kind==='review'){const scene=await prepareReviewScene({review,album,profile,format,theme,includeQuote});scene.draw();return scene.canvas;}
  await Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,2500))]);
  const f=SHARE_FORMATS.find(item=>item.id===format)||SHARE_FORMATS[0],t=SHARE_THEMES.find(item=>item.id===theme)||SHARE_THEMES[0];
  const W=f.width,H=f.height,landscape=W/H>1.2,square=W===H;
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d');ctx.musiclubFont=getComputedStyle(document.body).fontFamily;
  const art=genreArt.genreArtworkSources((kind==='profile'?profile.favorite_genres:album.genres)?.[0] || 'Pop');
  const [cover,avatar,logo,disc]=await Promise.all([loadCardImage(album.image_url||album.imagen),loadCardImage(profile.avatar_url||profile.avatar||review.reviewer_avatar),loadCardImage('/musiclub_logo_corchea.png'),loadCardImage(art.disc)]);
  const p=background(ctx,W,H,t,logo,format==='story'),available=W-p*2;
  if(kind==='tierlist'){
    const photos=await Promise.all(tierCardItems(tierGroups).map(item=>loadCardImage(covers.coverImageSource(item.imagen).src)));
    drawTierCard({ctx,W,H,t,profile,tierGroups,photos,helpers:{box,type,line,photo}});
    return canvas;
  }
  if(kind==='profile'){
    const genres=genreCatalog.normalizeGenres(profile.favorite_genres||[],6);
    const genreImages=await Promise.all(genres.map(genre=>loadCardImage(genreFiles.genreAssetPath(genre))));
    drawProfileCard({ctx,W,H,t,profile,avatar,logo,disc,genres,genreImages,p,helpers:{box,type,line,title,photo}});
  }

  return canvas;
}

// Assets and font metrics are resolved once, then reused by PNG, playback and recording.
export async function prepareReviewScene({review={},album={},profile={},format='story',theme='neon',includeQuote=false}){
 await Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,2500))]);
 const f=SHARE_FORMATS.find(item=>item.id===format)||SHARE_FORMATS[0],t=SHARE_THEMES.find(item=>item.id===theme)||SHARE_THEMES[0];
 const canvas=document.createElement('canvas');canvas.width=f.width;canvas.height=f.height;
 const ctx=canvas.getContext('2d');ctx.musiclubFont=getComputedStyle(document.body).fontFamily;
 const art=genreArt.genreArtworkSources(album.genres?.[0]||'Pop'),model=reviewStoryModel(review,album,profile);
 const [cover,logo,disc,mood]=await Promise.all([loadCardImage(album.image_url||album.imagen),loadCardImage('/musiclub_logo_corchea.png'),loadCardImage(art.disc),model.mood?loadCardImage(moodImageSource(model.mood.id)):null]);
 const background=document.createElement('canvas');background.width=f.width;background.height=f.height;
 const b=background.getContext('2d'),W=f.width,H=f.height,p=W*.075;
 const gradient=b.createLinearGradient(0,0,W,H);gradient.addColorStop(0,t.bg);gradient.addColorStop(1,t.surface);b.fillStyle=gradient;b.fillRect(0,0,W,H);
 b.strokeStyle=t.muted+'0b';b.lineWidth=1;for(let x=0;x<W;x+=W/20){b.beginPath();b.moveTo(x,0);b.lineTo(x,H);b.stroke();}
 b.musiclubFont=ctx.musiclubFont;const top=H*.05,size=Math.min(W*.066,H*.072);
 if(logo)b.drawImage(logo,p,top,size,size);
 type(b,'MUSICLUB',p+size*1.18,top+size*.65,size*.49,t.ink,900);
 const assets={cover,disc,mood,background},C=reviewCommentLayout(W,H);
 ctx.font=`650 ${C.size}px ${ctx.musiclubFont}`;
 const commentPages=reviewCommentPages(model.comment,{width:W,height:H,measure:value=>ctx.measureText(value).width});
 const scene={canvas,model,commentPages,width:W,height:H,draw:frame=>drawReviewStory({ctx,W,H,t,model,assets,helpers:{box,type,line,title,photo},includeQuote},frame)};
 scene.draw();return scene;
}
