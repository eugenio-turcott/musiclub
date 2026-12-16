import {test,expect} from '@playwright/test';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {communityAccount} from './community-session.mjs';

// Exercise the actual export renderer with a real Canvas and Musiclub fonts,
// at exact scene boundaries, without adding a production testing endpoint.
let moduleSource;
test.beforeAll(async()=>{
 const result=await build({stdin:{contents:"export {prepareReviewScene,SHARE_FORMATS,SHARE_THEMES} from './src/utils/socialCards.js';export {reviewStoryTimeline,reviewStoryFrame} from './src/utils/reviewStory.mjs';",resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'browser'});
 moduleSource=result.outputFiles[0].text;
});

test('every format and theme fits long text; only changing content transitions at scene boundaries',async({page},info)=>{
 test.setTimeout(120000);await communityAccount(page);
 await page.route('**/__fixture/review-renderer.js',route=>route.fulfill({contentType:'text/javascript',body:moduleSource}));
 await page.goto('/guias');await page.evaluate(()=>document.fonts.ready);
 const result=await page.evaluate(async()=>{
  const {prepareReviewScene,SHARE_FORMATS,SHARE_THEMES,reviewStoryTimeline,reviewStoryFrame}=await import('/__fixture/review-renderer.js');
  const tracks=Array.from({length:19},(_,i)=>({id:`track-${i}`,name:`Una canción con un título largo para comprobar su acomodo ${i+1}`,track_number:i+1,disc_number:1}));
  const album={album_name:'Una historia interminable sobre todas las canciones que todavía nos quedan por descubrir (Edición especial del club)',artist_name:'Un artista con un nombre que también merece espacio',image_url:'/editorial/lion-babe-house.webp',genres:['Pop'],total_tracks:19,tracks};
  const review={reviewer_name:'Camila de Prueba',rating_produccion:5,rating_composicion:4,rating_letras:3,rating_originalidad:4,rating_cohesion:5,rating_replay:4,rating_general:9,favorite_track:'track-2',track_ratings:Object.fromEntries(tracks.map((t,i)=>[t.id,10-i%5])),feeling:'melancolico',comment:'Una reseña con palabras y música que merecen su propio espacio, conservando siempre la legibilidad.'};
  const original=CanvasRenderingContext2D.prototype.fillText,originalImage=CanvasRenderingContext2D.prototype.drawImage;let current=[],covers=[],moods=[];
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(image.src?.startsWith('data:image/svg+xml')&&args.length===4){const matrix=this.getTransform(),[x,y,w,h]=args;moods.push({x:x*matrix.a+matrix.e,y:y*matrix.d+matrix.f,w:w*matrix.a,h:h*matrix.d,alpha:this.globalAlpha});}
   if(image.src?.endsWith('/editorial/lion-babe-house.webp')&&args.length===8){const matrix=this.getTransform(),[x,y,w,h]=args.slice(4);covers.push({left:x*matrix.a+matrix.e,top:y*matrix.d+matrix.f,right:(x+w)*matrix.a+matrix.e,bottom:(y+h)*matrix.d+matrix.f,alpha:this.globalAlpha});}
   return originalImage.call(this,image,...args);
  };
  CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...rest){
   const m=this.measureText(String(text)),matrix=this.getTransform(),w=m.width,align=this.textAlign==='center'?.5:this.textAlign==='right'?1:0;
   const left=matrix.a*(x-w*align)+matrix.e,top=matrix.d*(y-m.actualBoundingBoxAscent)+matrix.f;
   current.push({text:String(text),left,right:left+w*matrix.a,top,bottom:matrix.d*(y+m.actualBoundingBoxDescent)+matrix.f,alpha:this.globalAlpha});
   return original.call(this,text,x,y,...rest);
  };
  const failures=[],pictures=[],counts={formats:0,frames:0};
  try{for(const format of SHARE_FORMATS)for(const theme of SHARE_THEMES){
   const scene=await prepareReviewScene({album,review,format:format.id,theme:theme.id}),timeline=reviewStoryTimeline(scene.model,scene);
   counts.formats++;
   for(const segment of timeline.segments){
    for(const offset of [0,210,650,segment.end-segment.start-1]){
     const time=segment.start+offset;current=[];covers=[];moods=[];scene.draw(reviewStoryFrame(timeline,time));counts.frames++;
     const name=`${format.id}/${theme.id}/${segment.kind}:${segment.page??segment.index??''}/${offset}`;
     const out=current.filter(r=>r.alpha>.01&&(r.left< -1||r.right>scene.width+1||r.top< -1||r.bottom>scene.height+1));
     if(out.length)failures.push({name,out});
     // Crossfades intentionally layer outgoing and incoming content. Full-opacity
     // text must never collide; this checks the whole final card too.
     const visible=current.filter(r=>r.alpha>.999&&r.text.trim());
     const overlaps=[];for(let i=0;i<visible.length;i++)for(let j=i+1;j<visible.length;j++){const a=visible[i],b=visible[j];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)overlaps.push([a.text,b.text]);}
     if(overlaps.length)failures.push({name,overlaps});
     if(segment.kind==='tracks'){
      const thumbnail=covers.find(c=>c.alpha===1&&c.left>scene.width*.70&&c.bottom<scene.height*.34);
      if(!thumbnail)failures.push({name,missingTopRightCover:true});
      else for(const row of visible)if(Math.min(row.right,thumbnail.right)-Math.max(row.left,thumbnail.left)>2&&Math.min(row.bottom,thumbnail.bottom)-Math.max(row.top,thumbnail.top)>2)failures.push({name,coverTextOverlap:row.text});
     }
     if(segment.kind==='comment'&&offset>=650&&!current.map(r=>r.text).join(' ').includes('Nostálgico / Melancólico'))failures.push({name,missingMood:true});
     if((segment.kind==='final'||segment.kind==='comment')&&offset>=650&&!moods.some(m=>m.alpha===1&&m.w>=scene.width*.075&&m.h>=scene.width*.075))failures.push({name,moodTooSmall:moods});
     if(segment.kind==='final'){
      if(current.some(r=>/Nostálgico|Melancólico|ESTADO DE ÁNIMO/.test(r.text)))failures.push({name,unexpectedMoodLabel:true});
      for(const mood of moods){
       const rect={left:mood.x,top:mood.y,right:mood.x+mood.w,bottom:mood.y+mood.h};
       const collides=r=>Math.min(rect.right,r.right)-Math.max(rect.left,r.left)>1&&Math.min(rect.bottom,r.bottom)-Math.max(rect.top,r.top)>1;
       if(covers.some(collides))failures.push({name,moodOverCover:true});
       if(visible.some(collides))failures.push({name,moodOverText:true});
       if(rect.left<0||rect.top<0||rect.right>scene.width||rect.bottom>scene.height)failures.push({name,moodOutOfBounds:true});
      }
     }
     const footer=current.find(r=>r.text==='Camila de Prueba');
     if(!footer||footer.alpha!==1||Math.abs(footer.bottom-(scene.height*(format.id==='landscape'?.94:format.id==='story'?.945:.955)+2))>20)failures.push({name,footer});
     if(['tracks','criterion'].includes(segment.kind)&&current.find(r=>r.text.startsWith('Una historia'))?.alpha!==1)failures.push({name,contextRestarted:true});
    }
   }
   if(theme.id==='neon'){
    for(const [kind,index] of [['tracks',0],['criterion',3],['comment',0],['final',0]]){
     const segment=timeline.segments.filter(s=>s.kind===kind)[index];scene.draw(reviewStoryFrame(timeline,segment.start+800));
     pictures.push({name:`${format.id}-${kind}`,data:scene.canvas.toDataURL('image/png')});
    }
   }
   // Quote rendering uses the same constrained region in all fifteen layouts.
   const quote=await prepareReviewScene({album,review,format:format.id,theme:theme.id,includeQuote:true});current=[];covers=[];moods=[];quote.draw();
   if(current.some(r=>/Nostálgico|Melancólico|ESTADO DE ÁNIMO/.test(r.text))||moods.length!==1)failures.push({name:`${format.id}/${theme.id}/quote`,unexpectedMoodPresentation:true});
   const visible=current.filter(r=>r.alpha>.999);for(let i=0;i<visible.length;i++)for(let j=i+1;j<visible.length;j++){const a=visible[i],b=visible[j];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)failures.push({name:`${format.id}/${theme.id}/quote`,overlap:[a.text,b.text]});}
  }}finally{CanvasRenderingContext2D.prototype.fillText=original;CanvasRenderingContext2D.prototype.drawImage=originalImage;}
  return {failures,pictures,counts};
 });
 await mkdir('outputs',{recursive:true});
 for(const picture of result.pictures)await writeFile(`outputs/v12105-${picture.name}-${info.project.name}.png`,Buffer.from(picture.data.split(',')[1],'base64'));
 await writeFile(`outputs/v12105-geometry-${info.project.name}.json`,JSON.stringify({counts:result.counts,failures:result.failures},null,2));
 expect(result.failures).toEqual([]);expect(result.counts.formats).toBe(15);expect(result.counts.frames).toBeGreaterThan(500);
});
