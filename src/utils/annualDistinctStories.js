import {loadCardImage,SHARE_FORMATS,clippedText} from './socialCards.js';
import {drawUiIcon} from './drawInterfaceText.js';
import artwork from './genreArtworkSources.cjs';
import {annualMomentArtwork} from './annualStoryVisuals.mjs';

const palettes={intro:'#f0d0b4',identity:'#c2e8bf',artist:'#d5bdef',eras:'#eed47f',mood:'#efb4cc',streak:'#b4dbe8',genres:'#a3dfcf',months:'#e4d6f2',releases:'#f2bccb',summary:'#edd5b1'};
export async function renderDistinctAnnualStory(personal,card,{format='story',theme='night'}={}){
 if(!palettes[card?.id])return null;
 await document.fonts.ready;
 const f=SHARE_FORMATS.find(a=>a.id===format)||SHARE_FORMATS[0],W=f.width,H=f.height,p=W*.065,wide=W/H>1.2,short=!wide&&H/W<1.6,night=theme==='night',ink=night?'#fff2dc':'#211c2c',accent=night?'#ef9bc4':'#a52b65',paper=palettes[card.id],canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d'),font=getComputedStyle(document.body).fontFamily;
 const text=(value,x,y,size,color=ink,max=W-2*p,weight=900)=>{ctx.font=`${weight} ${size}px ${font}`;ctx.fillStyle=color;ctx.textAlign='left';ctx.fillText(clippedText(ctx,String(value),max),x,y);};
 const wrap=(value,x,y,width,size,limit=2,color=ink,weight=850)=>{ctx.font=`${weight} ${size}px ${font}`;const lines=[];let line='';for(const word of String(value||'').split(/\s+/)){if(line&&ctx.measureText(line+' '+word).width>width){lines.push(line);line=word;}else line=line?line+' '+word:word;}if(line)lines.push(line);lines.slice(0,limit).forEach((s,i)=>text(s+(i===limit-1&&lines.length>limit?'…':''),x,y+i*size*1.06,size,color,width,weight));return y+Math.min(limit,lines.length)*size*1.06;};
 const circle=(x,y,r,color,alpha=1)=>{ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore();};
 const items=annualMomentArtwork(personal,card).slice(0,6),art=artwork.genreArtworkSources(card.genre||'Pop');
 const [logo,images,disc,center]=await Promise.all([loadCardImage('/musiclub_logo_corchea.png'),Promise.all(items.map(a=>loadCardImage(a.image))),loadCardImage(art.disc),loadCardImage(art.center)]);
 ctx.fillStyle=night?'#24202e':theme==='mint'?'#a3dfcf':paper;ctx.fillRect(0,0,W,H);
 // Different print treatments belong to the stories, rather than one shared collage.
 ctx.save();ctx.globalAlpha=night?.16:.12;ctx.strokeStyle=ink;ctx.lineWidth=W*.004;ctx.font=`950 ${W*.24}px ${font}`;const word={intro:'LADO A',identity:'SIN FRONTERAS',artist:'EN PRIMERA FILA',eras:card.details?.[0]?.label||'DÉCADAS',mood:'SENTIR',streak:'OTRO DISCO',genres:'MI MAPA',months:'JUL—DIC',releases:'MIS DISCOS',summary:'2026'}[card.id];
 if(['identity','genres','months'].includes(card.id)){ctx.translate(W*.97,H*.85);ctx.rotate(-Math.PI/2);ctx.strokeText(word,0,0);}else {ctx.translate(-W*.02,H*.59);ctx.rotate(-.08);ctx.strokeText(word,0,0);}ctx.restore();
 if(['identity','mood','genres'].includes(card.id)){circle(W*.94,H*.59,W*.49,night?paper:'#fff2dc',night?.12:.3);circle(W*.08,H*.83,W*.25,'#a52b65',.1);}else{ctx.save();ctx.globalAlpha=.13;ctx.fillStyle=night?paper:'#a52b65';ctx.translate(W*.5,H*.56);ctx.rotate(card.id==='eras'?.1:-.09);ctx.fillRect(-W*.65,-H*.14,W*1.3,H*.28);ctx.restore();}
 if(logo)ctx.drawImage(logo,p,p,W*.067,W*.067);text('MUSICLUB',p+W*.085,p+W*.044,W*.03);text('MI EDICIÓN 2026',W*.64,p+W*.044,W*.02,accent,W*.3);
 const artFirst=!wide&&!short&&['intro','genres','releases'].includes(card.id),tx=wide?W*.53:p,tw=wide?W*.4:W-2*p,ty=H*(wide?.24:short?.18:artFirst?.565:.16),ts=W*(wide?.043:short?.064:artFirst?.078:card.title.length>46?.075:.092);
 text(card.eyebrow,tx,ty,W*(wide?.018:.025),accent,tw);
 const end=wrap(card.title,tx,ty+W*(wide?.08:.11),tw,ts,2);
 wrap(card.body,tx,end+W*.025,tw,W*(wide?.019:short?.026:.031),wide?3:2,ink,650);
 const ax=wide?p:short?W*.05:p,ay=H*(wide?.27:short?.49:artFirst?.18:.405),aw=wide?W*.4:short?W*.46:W-2*p,ah=H*(wide?.55:short?.35:artFirst?.34:.34),u=Math.min(aw,ah);
 ctx.save();ctx.beginPath();ctx.rect(ax-W*.015,ay-W*.015,aw+W*.03,ah+W*.03);ctx.clip();ctx.translate(ax,ay);
 const photo=(i,x,y,s,angle=0,label=items[i]?.label)=>{const img=images[i];ctx.save();ctx.translate(x+s/2,y+s/2);ctx.rotate(angle);ctx.fillStyle='#211c2c30';ctx.fillRect(-s/2+7,-s/2+9,s,s);if(img){const side=Math.min(img.width,img.height);ctx.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,-s/2,-s/2,s,s);}else{ctx.fillStyle=paper;ctx.fillRect(-s/2,-s/2,s,s);drawUiIcon(ctx,'disc',-s*.28,-s*.33,s*.56,'#a52b65');text(items[i]?.title||'Musiclub',-s*.43,s*.21,s*.08,'#211c2c',s*.86);}if(label){const h=Math.min(s*.23,W*.04);ctx.fillStyle='#fff2dc';ctx.fillRect(-s/2,s/2-h,s,h);text(label,-s/2+s*.05,s/2-h*.26,Math.min(W*.023,s*.095),'#211c2c',s*.9);}ctx.restore();};
 const vinyl=(x,y,s,alpha=1)=>{ctx.save();ctx.globalAlpha=alpha;if(disc)ctx.drawImage(disc,x,y,s,s);if(center)ctx.drawImage(center,x+s*.256,y+s*.256,s*.488,s*.488);ctx.restore();};
 const fallback=()=>{vinyl((aw-u*.85)/2,(ah-u*.85)/2,u*.85);drawUiIcon(ctx,card.icon||'star',aw*.04,ah*.1,u*.2,accent);};
 if(card.id==='identity'||card.id==='genres'){
  ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.setLineDash([10,9]);ctx.beginPath();ctx.moveTo(0,ah*.24);ctx.bezierCurveTo(aw*.3,ah*.9,aw*.7,-ah*.1,aw,ah*.75);ctx.stroke();ctx.setLineDash([]);
  const columns=short?2:3,rows=Math.max(1,Math.ceil(items.length/columns)),s=Math.min(aw/(columns+.3),ah/(rows+.45));
  items.forEach((a,i)=>photo(i,(i%columns)*(aw/columns)+5,Math.floor(i/columns)*ah/rows+10,s,(i%2?.09:-.08),a.label));
  drawUiIcon(ctx,card.id==='identity'?'globe':'headphones',aw-u*.21,ah-u*.2,u*.19,accent);
 }else if(card.id==='eras'){
  const columns=short?2:Math.min(3,Math.max(1,items.length)),rows=Math.ceil(items.length/columns)||1,s=Math.min(aw/(columns+.3),ah/(short?rows*1.5:rows+.7));
  ctx.strokeStyle=accent;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,ah*.5);ctx.lineTo(aw,ah*.5);ctx.stroke();
  items.forEach((a,i)=>{const x=(i%columns)*aw/columns,y=Math.floor(i/columns)*ah/rows+Math.min(25,ah*.06);text(a.label,x,y,Math.min(W*.038,s*.18),accent,s);photo(i,x,y+W*.02,s,(i%2?.05:-.05),String(a.year));});
 }else if(card.id==='artist'){
  const s=u*.78;vinyl(aw*.36,ah*.02,u*.9,.65);items.slice(0,4).reverse().forEach((a,k)=>{const i=Math.min(3,items.length-1)-k;photo(i,(aw-s)/2+i*u*.055-u*.08,ah*.05+i*u*.035,s,-.19+i*.12,a.title);});drawUiIcon(ctx,'mic',aw-u*.22,ah-u*.24,u*.2,accent);
 }else if(card.id==='mood'){
  const cx=aw/2,cy=ah/2;vinyl(cx-u*.4,cy-u*.4,u*.8,.45);circle(cx,cy,u*.23,'#211c2c');drawUiIcon(ctx,'heart',cx-u*.14,cy-u*.14,u*.28,'#ef9bc4');
  items.slice(0,5).forEach((a,i)=>{const angle=i/5*Math.PI*2-Math.PI/2,s=u*.25;photo(i,cx+Math.cos(angle)*u*.36-s/2,cy+Math.sin(angle)*u*.36-s/2,s,(i%2?.1:-.1),null);});
 }else if(card.id==='streak'){
  text(personal.longestStreak,0,ah*.71,ah*.88,accent,aw*.8);drawUiIcon(ctx,'flame',aw-u*.28,0,u*.24,accent);const s=Math.min(u*.33,aw/Math.max(3,items.length)*1.3);items.forEach((a,i)=>photo(i,i*(aw-s)/Math.max(1,items.length-1),ah*.69-i*ah*.07,s,-.1+i*.04,a.label));
 }else if(card.id==='months'){
  const months=(personal.months||[]).filter(m=>m.month>=7),peak=Math.max(1,...months.map(m=>m.count)),step=aw/6;months.forEach((m,i)=>{const h=ah*.67*m.count/peak,y=ah*.83-h;ctx.fillStyle=i%2?accent:ink;ctx.fillRect(i*step,y,step*.7,Math.max(4,h));text(m.count,i*step,y-10,Math.min(W*.03,step*.25),ink,step*.9);text(['Jul','Ago','Sep','Oct','Nov','Dic'][i],i*step,ah*.98,Math.min(W*.026,step*.23),ink,step);const imageIndex=items.findIndex(a=>Number(a.label)===m.month);if(imageIndex>=0&&h>ah*.25)photo(imageIndex,i*step,y+8,step*.7,0,null);});
 }else if(card.id==='releases'||card.id==='summary'){
  const cols=short?2:3,rows=Math.ceil(items.length/cols)||1,s=Math.min(aw/(cols+.18),ah/(rows+.1));items.forEach((a,i)=>photo(i,(i%cols)*aw/cols,Math.floor(i/cols)*ah/rows,s,(i%2?.06:-.06),card.id==='releases'?a.title:null));if(card.id==='summary')drawUiIcon(ctx,'sparkles',aw-u*.2,0,u*.18,accent);
 }else if(card.id==='intro'){
  const s=u*.83;vinyl(aw*.36,ah*.08,u*.9);photo(0,(aw-s)/2-u*.07,ah*.06,s,-.07,null);text('01',0,ah*.22,u*.22,accent,u*.4);drawUiIcon(ctx,'disc',aw-u*.18,ah*.02,u*.17,accent);
 }
 if(!images.some(Boolean)&&card.id!=='months')fallback();ctx.restore();
 card.metrics.slice(0,2).forEach((m,i)=>{const x=wide?W*(.53+i*.205):short?W*.59:p+i*W*.435,y=H*(wide?.8:short?.65+i*.14:.84),width=wide?W*.19:short?W*.34:W*.4;let size=W*(wide?.046:short?.068:.091);ctx.font=`950 ${size}px ${font}`;while(size>W*.025&&ctx.measureText(String(m.value)).width>width)size-=2;text(m.value,x,y,size,ink,width,950);wrap(m.label,x,y+W*.04,width,W*(wide?.016:short?.023:.026),2,accent,800);});
 if(card.id==='summary')text(personal.clubXP?`${Number(personal.clubXP.total).toLocaleString('es-MX')} XP del club · ${Number(personal.activityXP).toLocaleString('es-MX')} XP de actividad 2026`:`${Number(personal.activityXP).toLocaleString('es-MX')} XP de actividad en 2026`,p,H*.91,W*(wide?.018:.023),accent,W-2*p);
 text(personal.name+' · Mi año en reseñas',p,H*.947,W*.024,ink,W*.66);text('musiclub.org',W*.72,H*.977,W*.022,accent,W*.24);if(logo){const size=Math.min(W*.035,H*.035);ctx.drawImage(logo,p,H*.957,size,size);}
 return canvas;
}
