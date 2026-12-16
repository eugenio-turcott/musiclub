import {drawUiIcon} from './drawInterfaceText.js';
import {displayScore} from './displayScore.mjs';
import {reviewCardLayout,reviewMotionLayout,reviewCommentLayout} from './reviewStory.mjs';
import {MOOD_COLORS} from './moodArtwork.mjs';

const ease=value=>1-Math.pow(1-Math.max(0,Math.min(1,value)),3);
const mix=(a,b,q)=>a+(b-a)*q;
const note=value=>value==null?'—':displayScore(Number(value).toFixed(1)).replace(/\.0$/,'');
const textFits=new WeakMap();

// Fit actual font metrics and available height before drawing. Long words wrap
// too, so long release names cannot push their artist into the criteria.
export function fitReviewText(ctx,value,{width,height,size,lines=2,weight=900}) {
 const text=String(value||'').replace(/\s+/g,' ').trim(),font=ctx.musiclubFont||'sans-serif';
 const key=JSON.stringify([text,font,width,height,size,lines,weight]);
 let cache=textFits.get(ctx);if(!cache){cache=new Map();textFits.set(ctx,cache);}if(cache.has(key))return cache.get(key);
 const wrap=fontSize=>{
  ctx.font=`${weight} ${fontSize}px ${font}`;
  const result=[];let current='';
  for(const word of text.split(' ')){
   if(current&&ctx.measureText(current+' '+word).width>width){result.push(current);current='';}
   for(const character of word){if(current&&ctx.measureText(current+character).width>width){result.push(current);current='';}current+=character;}
   current+=' ';
  }
  if(current.trim())result.push(current.trim());
  return result.map(row=>row.trim());
 };
 let fitted=size,rows=wrap(fitted);
 const minimum=size*.65;
 while(fitted>minimum&&(rows.length>lines||rows.length*fitted*1.14>height)){fitted=Math.max(minimum,fitted-1);rows=wrap(fitted);}
 const count=Math.max(1,Math.min(lines,Math.floor(height/(fitted*1.14))));
 if(rows.length>count){rows=rows.slice(0,count);let last=rows.at(-1);while(last&&ctx.measureText(last+'…').width>width)last=last.slice(0,-1);rows[count-1]=last.trimEnd()+'…';}
 const result={rows,size:fitted,height:rows.length*fitted*1.14};
 if(cache.size>=128)cache.clear();cache.set(key,result);return result;
}

export function drawReviewStory({ctx,W,H,t,model,assets,helpers,includeQuote=false},frame={kind:'final',time:0,progress:1}) {
 const {box,type,line,photo}=helpers,L=reviewCardLayout(W,H),M=reviewMotionLayout(W,H),{p}=L;
 ctx.clearRect(0,0,W,H);ctx.drawImage(assets.background,0,0);
 const fitted=(value,x,top,width,height,size,lines=2,color=t.ink,weight=900)=>{
  const fit=fitReviewText(ctx,value,{width,height,size,lines,weight});
  fit.rows.forEach((row,i)=>type(ctx,row,x,top+fit.size*(.86+i*1.14),fit.size,color,weight));
  return top+fit.height;
 };
 const layer=(alpha,offset,draw)=>{if(alpha<=0)return;ctx.save();ctx.globalAlpha*=alpha;ctx.translate(0,offset);draw();ctx.restore();};
 const spin=(x,y,size,angle)=>{if(!assets.disc)return;ctx.save();ctx.translate(x+size/2,y+size/2);ctx.rotate(angle);ctx.drawImage(assets.disc,-size/2,-size/2,size,size);ctx.restore();};
 // Background, branding and author never re-enter on a page/criterion change.
 const footer=()=>{line(ctx,model.author,p,L.footer,W*.54,W*(L.wide?.023:.032),t.muted,700);type(ctx,'musiclub.org',W-p,L.footer,W*(L.wide?.022:.028),t.accent,900,'right');};
 const context=()=>line(ctx,model.title,M.context.x,M.context.y,M.context.w,M.context.size,t.muted,750);
 const criterionPosition=row=>['rating_produccion','rating_composicion','rating_letras','rating_originalidad','rating_cohesion','rating_replay','rating_general'].indexOf(row.key);
 const moodBadge=({x,y,w,h,caption=false,stacked=false})=>{
  if(!model.mood||!assets.mood)return;
  const color=MOOD_COLORS[model.mood.id],pad=stacked?w*.06:h*.055;
  const radius=Math.min(w,h)*.20;
  box(ctx,x,y,w,h,radius,t.surface,color+'66');
  const icon=stacked?Math.min(w*.66,h*.62):h*.96;
  const ix=stacked?x+(w-icon)/2:x+pad,iy=stacked?y+h*.025:y+(h-icon)/2;
  const glow=ctx.createRadialGradient(ix+icon/2,iy+icon/2,icon*.1,ix+icon/2,iy+icon/2,icon*.65);
  glow.addColorStop(0,color+'40');glow.addColorStop(1,color+'00');ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,radius);ctx.clip();ctx.fillStyle=glow;ctx.fillRect(ix-icon*.15,iy-icon*.15,icon*1.3,icon*1.3);ctx.restore();
  ctx.drawImage(assets.mood,ix,iy,icon,icon);
  const left=stacked?x+pad:ix+icon+h*.075,width=stacked?w-2*pad:x+w-pad-left;
  const top=stacked?y+h*.76:caption?y+h*.39:y+h*.10,height=stacked?h*.22:caption?h*.51:h*.80;
  const labelX=stacked?x+w/2:left,align=stacked?'center':'left';
  if(caption)type(ctx,'TU ESTADO DE ÁNIMO',labelX,stacked?y+h*.70:y+h*.28,Math.min(W*.021,h*.15),t.muted,800,align);
  const fit=fitReviewText(ctx,model.mood.label,{width,height,size:Math.min(W*(caption?.042:.038),h*(stacked?.13:.35)),lines:2,weight:850});
  const start=top+(height-fit.height)/2;
  fit.rows.forEach((row,i)=>type(ctx,row,labelX,start+fit.size*(.86+i*1.14),fit.size,color,850,align));
 };
 const final=(q=1,source=null)=>{
  const {art,text,score,criteria}=L;
  layer(q,(1-q)*H*.012,()=>{
   spin(art.x+art.size*.38,art.y+art.size*.04,art.size*.85,(frame.time||0)/18000*Math.PI*2);
   ctx.save();ctx.shadowColor='#0006';ctx.shadowBlur=24;photo(ctx,assets.cover,art.x,art.y,art.size,art.size*.035);ctx.restore();
  });
  if(model.mood&&assets.mood)layer(q,0,()=>ctx.drawImage(assets.mood,L.mood.x,L.mood.y,L.mood.size,L.mood.size));
  layer(q,(1-q)*H*.008,()=>{
   const artistSize=W*(L.wide?.026:.034),favoriteSize=W*(L.wide?.024:.030),gap=W*.016;
   const reserve=artistSize*1.2+gap+(model.favorite?favoriteSize*1.4+gap:0);
   const titleTop=text.y-text.size*.86;
   const bottom=fitted(model.title,text.x,titleTop,text.w,text.bottom-titleTop-reserve,text.size,text.lines);
   const artistY=bottom+gap+artistSize*.85;
   line(ctx,model.artist,text.x,artistY,text.w,artistSize,t.muted,600);
   if(model.favorite){const fy=artistY+gap+favoriteSize,icon=favoriteSize*1.15;drawUiIcon(ctx,'crown',text.x,fy-icon*.83,icon,t.accent);line(ctx,model.favorite,text.x+icon*1.35,fy,text.w-icon*1.35,favoriteSize,t.accent,750);}
   box(ctx,score.x,score.y,score.w,score.h,score.h*.22,t.accent);
   type(ctx,note(model.score),score.x+score.w*.44,score.y+score.h*.72,score.h*.66,t.bg,900,'center');
   type(ctx,'/10',score.x+score.w*.84,score.y+score.h*.69,score.h*.19,t.bg,800,'center');
  });
  if(includeQuote&&model.comment){layer(q,0,()=>fitted('“'+model.comment+'”',criteria.x,criteria.y,criteria.w,L.footer-criteria.y-W*.045,W*.035,L.story?3:2,t.ink,650));return;}
  if(!model.criteria.length)return;
  const cell=criteria.w/7,icon=cell*.70;
  model.criteria.forEach(row=>{
   const i=criterionPosition(row),x=criteria.x+cell*(i+.5),targetY=criteria.y+icon/2;
   // The last large criterion lands in its final slot; other icons unfold from
   // the progress strip. There is no whole-canvas zoom or fade.
   const morph=source?.kind==='criterion',active=morph&&source.criterion.key===row.key;
   const fromX=active?M.icon.x:p+(W-2*p)/model.criteria.length*(model.criteria.indexOf(row)+.415);
   const fromY=active?M.icon.y:M.progressY;
   const size=morph?mix(active?M.icon.size:W*.018,icon,q):icon;
   layer(morph?1:q,0,()=>drawUiIcon(ctx,row.icon,(morph?mix(fromX,x,q):x)-size/2,(morph?mix(fromY,targetY,q):targetY)-size/2,size,row.color));
   layer(q,0,()=>type(ctx,note(row.score),x,criteria.y+icon+cell*.43,cell*.39,t.ink,900,'center'));
  });
 };
 const heading=(label,width=M.heading.w,height=M.heading.height)=>fitted(label,p,M.heading.y-M.heading.size*.86,width,height,M.heading.size,2);
 const trackShell=()=>{
  heading('Cada canción cuenta.',M.trackHeadingWidth,M.sideBySide?H*.20:M.heading.height);
  photo(ctx,assets.cover,M.thumbnail.x,M.thumbnail.y,M.thumbnail.size,M.thumbnail.size*.08);
  if(M.sideBySide){photo(ctx,assets.cover,M.cover.x,M.cover.y,M.cover.size,W*.014);line(ctx,model.artist,p,M.cover.y+M.cover.size+W*.04,W*.31,W*.023,t.muted);}
 };
 const trackRows=(segment,alpha=1,offset=0)=>layer(alpha,offset,()=>{
  const {x,y,w:width,h}=M.rows,rowH=Math.min(h/segment.rows.length,W*(M.sideBySide?.07:.115));
  segment.rows.forEach((row,i)=>{
   const top=y+i*rowH;
   box(ctx,x,top,width,rowH*.87,W*.014,t.surface,row.isFavorite?t.accent+'aa':t.muted+'25');
   const number=row.index>=0?`#${row.index+1}`:'—';
   line(ctx,number,x+width*.035,top+rowH*.57,width*.09,Math.min(rowH*.30,W*.027),t.muted,700);
   if(row.isFavorite)drawUiIcon(ctx,'crown',x+width*.13,top+rowH*.24,rowH*.34,t.accent);
   const nameStart=row.isFavorite?.21:.15;
   line(ctx,row.name,x+width*nameStart,top+rowH*.57,width*(.81-nameStart),Math.min(rowH*.34,W*.033),t.ink,750);
   type(ctx,note(row.score),x+width*.96,top+rowH*.59,Math.min(rowH*.46,W*.045),row.isFavorite?t.accent:t.other,900,'right');
  });
  line(ctx,`${model.tracks.length} ${model.tracks.length===1?'canción calificada':'canciones calificadas'} · ${segment.page} / ${segment.pages}`,x,M.progressY,width,W*(M.sideBySide?.020:.025),t.muted,650);
 });
 const criterion=(segment,{alpha=1,offset=0,omitIcon=false}={})=>layer(alpha,offset,()=>{
  const row=segment.criterion;heading(row.label);
  if(!omitIcon){const {x,y,size}=M.icon;
   const glow=ctx.createRadialGradient(x,y,0,x,y,size);glow.addColorStop(0,row.color+'50');glow.addColorStop(1,row.color+'00');ctx.fillStyle=glow;ctx.fillRect(x-size,y-size,size*2,size*2);
   drawUiIcon(ctx,row.icon,x-size/2,y-size/2,size,row.color);
  }
  type(ctx,note(row.score),M.rating.x,M.rating.y,M.rating.size,t.ink,900,'center');
  type(ctx,`DE ${row.max}`,M.rating.x,M.rating.y+W*.055,W*(M.sideBySide?.027:.034),row.color,850,'center');
 });
 const progress=()=>{const step=(W-2*p)/model.criteria.length;model.criteria.forEach((item,i)=>box(ctx,p+i*step,M.progressY,step*.83,H*.007,H*.004,i<=frame.index?item.color:t.muted+'33'));};
 const comment=(segment,{alpha=1,offset=0}={})=>layer(alpha,offset,()=>{
  const C=reviewCommentLayout(W,H);heading('Con tus palabras.');
  const labelY=C.y-H*(M.sideBySide?.045:.022),labelSize=W*.024;
  drawUiIcon(ctx,'review',C.x,labelY-labelSize*.88,labelSize*1.15,t.accent);
  type(ctx,'TU COMENTARIO',C.x+labelSize*1.65,labelY,labelSize,t.accent,850);
  box(ctx,C.x-W*.02,C.y-W*.02,C.w+W*.04,C.h+W*.04,W*.02,t.surface,t.muted+'25');
  box(ctx,C.x-W*.02,C.y+W*.02,W*.004,C.h-W*.04,W*.002,t.accent);
  const start=C.y+Math.max(0,(C.h-segment.lines.length*C.size*C.lineHeight)/2);
  segment.lines.forEach((row,i)=>type(ctx,row,C.x,start+C.size*(.86+i*C.lineHeight),C.size,t.ink,650));
  moodBadge({...C.mood,caption:true});
  line(ctx,`${segment.page} / ${segment.pages}`,W-p,H*.895,W*.25,W*.025,t.muted,700,'right');
 });

 if(frame.kind==='final'){final();footer();return;}
 if(frame.kind==='collapse'){
  const q=ease(frame.progress),previous=frame.previous;
  layer(1-q,0,context);
  if(previous?.kind==='criterion')criterion(previous,{alpha:1-q,omitIcon:true});
  else if(previous?.kind==='tracks'){layer(1-q,0,trackShell);trackRows(previous,1-q);}
  else if(previous?.kind==='comment')comment(previous,{alpha:1-q});
  final(q,previous);footer();return;
 }
 context();
 const q=ease(frame.elapsed/420),previous=frame.previous;
 if(frame.kind==='tracks'){
  trackShell();
  if(previous?.kind==='tracks'&&q<1)trackRows(previous,1-q,-q*H*.012);
  trackRows(frame,q,(1-q)*H*.012);
 }else if(frame.kind==='comment'){
  if(q<1&&previous?.kind==='criterion')criterion(previous,{alpha:1-q});
  else if(q<1&&previous?.kind==='comment')comment(previous,{alpha:1-q,offset:-q*H*.012});
  else if(q<1&&previous?.kind==='tracks'){layer(1-q,0,trackShell);trackRows(previous,1-q);}
  comment(frame,{alpha:q,offset:(1-q)*H*.012});
 }else{
  if(q<1&&previous?.kind==='criterion')criterion(previous,{alpha:1-q,offset:-q*H*.012});
  else if(q<1&&previous?.kind==='tracks'){layer(1-q,0,trackShell);trackRows(previous,1-q);}
  criterion(frame,{alpha:q,offset:(1-q)*H*.012});progress();
 }
 footer();
}
