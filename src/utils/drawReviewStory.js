import {drawUiIcon} from './drawInterfaceText.js';
import {displayScore} from './displayScore.mjs';
import {reviewCardLayout} from './reviewStory.mjs';

const ease=value=>1-Math.pow(1-Math.max(0,Math.min(1,value)),3);
const note=value=>value==null?'—':displayScore(Number(value).toFixed(1)).replace(/\.0$/,'');

export function drawReviewStory({ctx,W,H,t,model,assets,helpers,includeQuote=false},frame={kind:'final',time:0,progress:1}) {
 const {box,type,line,title,photo}=helpers,L=reviewCardLayout(W,H),{p}=L;
 ctx.clearRect(0,0,W,H);ctx.drawImage(assets.background,0,0);
 const footer=()=>{const y=L.footer;line(ctx,model.author,p,y,W*.54,W*.032,t.muted,700);type(ctx,'musiclub.org',W-p,y,W*.028,t.accent,900,'right');};
 const spin=(x,y,size,angle)=>{if(!assets.disc)return;ctx.save();ctx.translate(x+size/2,y+size/2);ctx.rotate(angle);ctx.drawImage(assets.disc,-size/2,-size/2,size,size);ctx.restore();};
 const final=()=>{
  const {art,text,score,criteria}=L;
  spin(art.x+art.size*.38,art.y+art.size*.04,art.size*.85,(frame.time||0)/18000*Math.PI*2);
  ctx.save();ctx.shadowColor='#0006';ctx.shadowBlur=24;photo(ctx,assets.cover,art.x,art.y,art.size,art.size*.035);ctx.restore();
  const next=title(ctx,model.title,text.x,text.y,text.w,text.size,t.ink,text.lines),artistY=next-text.size*.4;
  line(ctx,model.artist,text.x,artistY,text.w,W*(L.wide?.026:.034),t.muted,600);
  if(model.favorite){const fy=artistY+W*(L.wide?.045:.06),icon=W*.041;drawUiIcon(ctx,'crown',text.x,fy-icon*.83,icon,t.accent);line(ctx,model.favorite,text.x+icon*1.35,fy,text.w-icon*1.35,W*.030,t.accent,750);}
  box(ctx,score.x,score.y,score.w,score.h,score.h*.22,t.accent);
  type(ctx,note(model.score),score.x+score.w*.44,score.y+score.h*.72,score.h*.66,t.bg,900,'center');
  type(ctx,'/10',score.x+score.w*.84,score.y+score.h*.69,score.h*.19,t.bg,800,'center');
  if(includeQuote&&model.comment)title(ctx,'“'+model.comment+'”',criteria.x,criteria.y+W*.02,criteria.w,W*.035,t.ink,L.story?3:2,650);
  else if(model.criteria.length){
   const cell=criteria.w/7,icon=cell*.62;
   model.criteria.forEach(row=>{
    // Missing pillars retain their position rather than shifting other icons.
    const i=['rating_produccion','rating_composicion','rating_letras','rating_originalidad','rating_cohesion','rating_replay','rating_general'].indexOf(row.key),x=criteria.x+cell*(i+.5);
    drawUiIcon(ctx,row.icon,x-icon/2,criteria.y,icon,row.color);
    type(ctx,note(row.score),x,criteria.y+icon+cell*.43,cell*.39,t.ink,900,'center');
   });
  }
  footer();
 };
 if(frame.kind==='final'){final();return;}
 if(frame.kind==='collapse'){
  const q=ease(frame.progress);ctx.save();ctx.globalAlpha=q;ctx.translate(W*.5*(1-q)*.09,H*.5*(1-q)*.09);ctx.scale(.91+.09*q,.91+.09*q);final();ctx.restore();
  if(q<.99){ctx.save();ctx.globalAlpha=1-q;model.criteria.forEach((row,i)=>{const a=i/7*Math.PI*2+q*2,x=W/2+Math.cos(a)*W*.28*(1-q),y=H*.48+Math.sin(a)*W*.28*(1-q);drawUiIcon(ctx,row.icon,x-W*.04,y-W*.04,W*.08,row.color);});ctx.restore();}return;
 }
 const intro=ease(frame.elapsed/650),offset=(1-intro)*W*.04;
 ctx.save();ctx.globalAlpha=intro;ctx.translate(0,offset);
 const wide=L.wide||L.square,contextW=wide?W*.33:W-2*p;
 line(ctx,model.title,p,H*.155,contextW,W*(wide?.028:.041),t.muted,750);
 const label=frame.kind==='tracks'?'Cada canción cuenta.':frame.criterion.label;
 title(ctx,label,p,H*(wide?.25:.235),W-2*p,W*(wide?.060:.074),t.ink,2);
 if(frame.kind==='tracks'){
  const x=wide?W*.45:p,y=H*(wide?.34:.34),width=wide?W*.475:W-2*p;
  if(wide){photo(ctx,assets.cover,p,H*.38,W*.28,W*.014);line(ctx,model.artist,p,H*.38+W*.32,W*.32,W*.023,t.muted);}
  const rowH=Math.min((H*.46)/frame.rows.length,W*(wide?.07:.115));
  frame.rows.forEach((row,i)=>{
   const enter=ease((frame.elapsed-i*65)/550),left=x+(1-enter)*W*.04,top=y+i*rowH;
   ctx.save();ctx.globalAlpha*=enter;
   box(ctx,left,top,width,rowH*.87,W*.014,t.surface,row.isFavorite?t.accent+'aa':t.muted+'25');
   const number=row.index>=0?`#${row.index+1}`:'—';
   type(ctx,number,left+width*.035,top+rowH*.57,W*(wide?.018:.027),t.muted,700);
   if(row.isFavorite)drawUiIcon(ctx,'crown',left+width*.115,top+rowH*.24,rowH*.34,t.accent);
   line(ctx,row.name,left+width*(row.isFavorite?.18:.13),top+rowH*.57,width*(row.isFavorite?.60:.65),W*(wide?.022:.033),t.ink,750);
   type(ctx,note(row.score),left+width*.95,top+rowH*.59,W*(wide?.028:.045),row.isFavorite?t.accent:t.other,900,'right');
   ctx.restore();
  });
  line(ctx,`${model.tracks.length} ${model.tracks.length===1?'canción calificada':'canciones calificadas'} · ${frame.page} / ${frame.pages}`,x,H*.85,width,W*.025,t.muted,650);
 }else{
  const row=frame.criterion,iconSize=W*(wide?.19:.28),cx=wide?W*.28:W*.5,cy=H*.44;
  const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,iconSize);glow.addColorStop(0,row.color+'50');glow.addColorStop(1,row.color+'00');ctx.fillStyle=glow;ctx.fillRect(cx-iconSize,cy-iconSize,iconSize*2,iconSize*2);
  drawUiIcon(ctx,row.icon,cx-iconSize/2,cy-iconSize/2,iconSize,row.color);
  const sx=wide?W*.65:W*.5,sy=H*(wide?.58:.68);
  type(ctx,note(row.score),sx,sy,W*(wide?.14:.22),t.ink,900,'center');
  type(ctx,`DE ${row.max}`,sx,sy+W*.06,W*.034,row.color,850,'center');
  const step=(W-2*p)/model.criteria.length;
  model.criteria.forEach((item,i)=>{box(ctx,p+i*step,H*.82,step*.83,H*.007,H*.004,i<=frame.index?item.color:t.muted+'33');});
 }
 footer();ctx.restore();
}
