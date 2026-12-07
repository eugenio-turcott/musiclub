
import {displayScore} from './displayScore.mjs';
import {loadCardImage,SHARE_FORMATS,clippedText} from './socialCards.js';
import {drawUiIcon} from './drawInterfaceText.js';
import genreArtwork from './genreArtworkSources.cjs';

export const ANNUAL_THEMES={night:{bg:'#24202e',ink:'#fff5e6',muted:'#c6b8d1',accent:'#ec77a3',xp:'#f1d575',line:'#514557'},paper:{bg:'#f3ead8',ink:'#292130',muted:'#776370',accent:'#b12d64',xp:'#765318',line:'#cabdaa'},mint:{bg:'#a2ddce',ink:'#203135',muted:'#3d6660',accent:'#6a3459',xp:'#f1d575',line:'#6ab5a3'}};
function image(ctx,img,x,y,w,h=w,r=6){ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.clip();if(img){const side=Math.min(img.width,img.height);ctx.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,x,y,w,h);}else{ctx.fillStyle='#645168';ctx.fillRect(x,y,w,h);drawUiIcon(ctx,'disc',x+w*.3,y+h*.3,w*.4,'#f0b0cc');}ctx.restore();}
function record(ctx,x,y,size,logo){ctx.save();const cx=x+size/2,cy=y+size/2;ctx.fillStyle='#211c2e';ctx.beginPath();ctx.arc(cx,cy,size/2,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#63516b';ctx.lineWidth=Math.max(1,size*.004);for(let r=.3;r<.49;r+=.025){ctx.beginPath();ctx.arc(cx,cy,size*r,0,Math.PI*2);ctx.stroke();}ctx.fillStyle='#ee85b1';ctx.beginPath();ctx.arc(cx,cy,size*.21,0,Math.PI*2);ctx.fill();if(logo)ctx.drawImage(logo,cx-size*.13,cy-size*.13,size*.26,size*.26);ctx.restore();}
export async function renderAnnualCard(personal,{format='story',theme='night'}={}){
  if(!personal?.reviewCount)throw new Error('Necesitas una reseña para preparar tu año.');
  await document.fonts.ready;
  const f=SHARE_FORMATS.find(f=>f.id===format)||SHARE_FORMATS[0],t=ANNUAL_THEMES[theme]||ANNUAL_THEMES.night;
  const canvas=document.createElement('canvas');canvas.width=f.width;canvas.height=f.height;
  const ctx=canvas.getContext('2d'),W=f.width,H=f.height,p=W*.065,wide=W/H>1.2,compact=H/W<1.6;
  ctx.musiclubFont=getComputedStyle(document.body).fontFamily;ctx.fillStyle=t.bg;ctx.fillRect(0,0,W,H);
  const text=(str,x,y,size,color=t.ink,weight=800,width=W-p*2)=>{ctx.font=`${weight} ${size}px ${ctx.musiclubFont}`;ctx.fillStyle=color;ctx.textAlign='left';ctx.fillText(clippedText(ctx,str,width),x,y);};
  ctx.strokeStyle=t.line;ctx.lineWidth=1;for(let x=p;x<W;x+=W/12){ctx.beginPath();ctx.moveTo(x,p);ctx.lineTo(x,H-p);ctx.stroke();}
  const releases=personal.topReleases.slice(0,6),genres=personal.genres.slice(0,3);
  const [logo,photos,vinyls]=await Promise.all([loadCardImage('/musiclub_logo_corchea.png'),Promise.all(releases.map(r=>loadCardImage(r.image))),Promise.all(genres.map(g=>{const art=genreArtwork.genreArtworkSources(g.name);return Promise.all([loadCardImage(art.disc),loadCardImage(art.center)]);} ))]);
  {const d=W*(wide?.18:.26),x=W*(wide?.38:.68),y=H*(wide?.15:.08);ctx.save();ctx.globalAlpha=.17;if(vinyls[0]?.[0]){ctx.drawImage(vinyls[0][0],x,y,d,d);if(vinyls[0][1])ctx.drawImage(vinyls[0][1],x+d*.256,y+d*.256,d*.488,d*.488);}else drawUiIcon(ctx,'disc',x,y,d,t.accent);ctx.restore();}
  if(logo)ctx.drawImage(logo,p,p,W*.05,W*.05);
  text('MUSICLUB',p+W*.065,p+W*.036,W*.025);text('MI AÑO EN RESEÑAS',wide?W*.69:p,p+(wide?W*.036:W*.093),W*.018,t.muted,700,W*.5);
  const yearY=wide?H*.38:compact?H*.29:H*.23;
  text('2026.',p,yearY,wide?W*.13:W*.19,t.accent,900);
  text(personal.name,p,yearY+W*.065,wide?W*.032:W*.048,t.ink,900,wide?W*.43:W-p*2);
  const stats=[['review',personal.reviewCount,'releases reseñados'],['music',personal.trackCount,'tracks calificados'],['mic',personal.artistCount,'artistas'],['star',displayScore(personal.meanScore?.toFixed(1))||'—','nota media']];
  const statsX=p,statsY=wide?H*.58:compact?H*.43:H*.36,statsWidth=wide?W*.43:W-p*2,cell=statsWidth/4;
  stats.forEach(([icon,value,label],i)=>{const x=statsX+i*cell,y=statsY;drawUiIcon(ctx,icon,x,y-W*.032,W*.034,t.accent);text(String(value),x,y+W*.045,wide?W*.039:W*.057);text(wide?['releases','tracks','artistas','nota media'][i]:label,x,y+W*.073,W*(wide?.015:.022),t.muted,600,cell-W*.015);});
  const gridX=wide?W*.55:p,gridY=wide?H*.21:compact?H*.58:H*.49,gridWidth=wide?W*.39:W-p*2;
  const gap=W*.017,cols=wide?3:compact?6:3,size=(gridWidth-gap*(cols-1))/cols;
  releases.forEach((release,i)=>{const x=gridX+(i%cols)*(size+gap),y=gridY+Math.floor(i/cols)*(size*.88+gap+W*.032),cover=size*.84;record(ctx,x+size*.22,y+size*.05,size*.78,logo);image(ctx,photos[i],x,y,cover);drawUiIcon(ctx,'star',x,y+cover+W*.008,W*.023,t.accent);text(displayScore(release.score.toFixed(1)),x+W*.031,y+cover+W*.028,W*.025,t.accent,900,size);});
  {const gy=wide?H*.81:compact?H*.79:H*.85,gap=W*.025,unit=(wide?W*.39:W-p*2)/3;genres.forEach((genre,i)=>{const x=(wide?W*.55:p)+i*unit,disc=vinyls[i],d=wide?W*.035:compact?W*.07:W*.09;if(disc[0])ctx.drawImage(disc[0],x,gy,d,d);if(disc[1])ctx.drawImage(disc[1],x+d*.256,gy+d*.256,d*.488,d*.488);text(genre.name,x+d+gap*.5,gy+d*.45,W*(wide?.012:.018),t.ink,800,unit-d-gap*.5);});}
  const xpY=wide?H*.9:compact?H*.93:H*.945;
  if(theme==='mint'){ctx.fillStyle='#203135';ctx.beginPath();ctx.roundRect(p-W*.01,xpY-W*.049,W*.44,W*.068,8);ctx.fill();}
  drawUiIcon(ctx,'sparkles',p,xpY-W*.028,W*.025,t.xp);text(`${personal.activityXP.toLocaleString('es-MX')} XP`,p+W*.038,xpY,W*.036,t.xp,900,wide?W*.4:W*.55);
  text('musiclub.org',wide?W*.78:W*.72,xpY,W*.022,t.accent,900,W*.22);
  return canvas;
}

// A separate 9:16-first composition for each story, ranking place and public podium.
export async function renderAnnualMoment({personal,moment,release,podium,scope},{format='story',theme='night'}={}){
 if(!moment&&!release&&!podium)return renderAnnualCard(personal,{format,theme});
 await document.fonts.ready;
 const f=SHARE_FORMATS.find(f=>f.id===format)||SHARE_FORMATS[0],t=ANNUAL_THEMES[theme]||ANNUAL_THEMES.night,canvas=document.createElement('canvas');canvas.width=f.width;canvas.height=f.height;
 const ctx=canvas.getContext('2d'),W=f.width,H=f.height,p=W*.065,wide=W/H>1.2,compact=H/W<1.6;
 ctx.musiclubFont=getComputedStyle(document.body).fontFamily;ctx.fillStyle=t.bg;ctx.fillRect(0,0,W,H);
 const text=(value,x,y,size,color=t.ink,weight=800,max=W-p*2)=>{ctx.font=`${weight} ${size}px ${ctx.musiclubFont}`;ctx.textAlign='left';ctx.fillStyle=color;ctx.fillText(clippedText(ctx,String(value),max),x,y);};
 const wrap=(value,x,y,width,size,color=t.ink,maxLines=3,weight=900)=>{ctx.font=`${weight} ${size}px ${ctx.musiclubFont}`;const words=String(value||'').split(/\s+/),lines=[];let line='';for(const word of words){if(line&&ctx.measureText(line+' '+word).width>width){lines.push(line);line=word;}else line=line?line+' '+word:word;}if(line)lines.push(line);lines.slice(0,maxLines).forEach((line,i)=>text(i===maxLines-1&&lines.length>maxLines?line+'…':line,x,y+i*size*1.14,size,color,weight,width));return y+Math.min(lines.length,maxLines)*size*1.14;};
 const logo=await loadCardImage('/musiclub_logo_corchea.png');
 ctx.strokeStyle=t.line;ctx.lineWidth=W*.002;for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(W*.92,H*.18,W*(.16+i*.035),0,Math.PI*2);ctx.stroke();}
 if(logo)ctx.drawImage(logo,p,p,W*.055,W*.055);text('MUSICLUB 2026',p+W*.073,p+W*.039,W*.026);text('TU MÚSICA. TU CRITERIO.',p,H-p*.45,W*.018,t.muted,800,W*.6);text('musiclub.org',W*.72,H-p*.45,W*.021,t.accent,900,W*.24);
 if(podium){
  text('LAS PERSONAS DETRÁS DEL CLUB',p,H*.17,W*.022,t.accent);wrap('El podio del club.',p,H*.24,W-p*2,W*(wide?.055:.073),t.ink,2);
  const avatars=await Promise.all(podium.slice(0,5).map(m=>loadCardImage(m.avatar)));
  podium.slice(0,5).forEach((member,i)=>{const x=p,y=H*.33+i*H*.107,h=H*.093,w=W-p*2;ctx.fillStyle=['#d4a937','#b4a2d0','#b78057',t.line,t.line][i];ctx.globalAlpha=i<3?.3:.22;ctx.beginPath();ctx.roundRect(x,y,w,h,16);ctx.fill();ctx.globalAlpha=1;const d=Math.min(h*.7,W*.08);image(ctx,avatars[i],x+W*.025,y+(h-d)/2,d,d,d/2);drawUiIcon(ctx,i===0?'crown':i<3?'medal':'star',x+W*.13,y+h*.24,W*.037,t.accent);text(`${member.rank}. ${member.name}`,x+W*.185,y+h*.43,W*(wide?.027:.039),t.ink,900,W*.49);text(i<3?`${member.reviews} reseñas`:'Mención honorífica',x+W*.185,y+h*.74,W*(wide?.017:.025),t.muted,650,W*.48);text(`${Number(member.xp||0).toLocaleString('es-MX')} XP`,W*.69,y+h*.57,W*(wide?.022:.033),t.ink,900,W*.24);});
  text('Clasificación general por XP · Reseñas, pistas e insignias',p,H*(wide?.90:.925),W*.02,t.muted,650);return canvas;
 }
 const stats=release?.stats,card=moment||{eyebrow:scope==='global'?'PANORAMA GLOBAL':scope==='personal'?'MI RANKING PERSONAL':'EL RANKING DEL CLUB',title:release.title,body:release.artist,cover:release.cover,genre:release.genre,icon:'star',metrics:[{value:'#'+release.rank,label:'puesto del ranking'},{value:scope==='global'?(release.global?.user?.score??'—')+'/100':stats?.meanScore==null?'—':displayScore(stats.meanScore.toFixed(2))+'/10',label:scope==='global'?'valoración externa':scope==='personal'?'mi nota ponderada':'nota del club'}]};
 const x=wide?W*.5:p,width=wide?W*.43:W-p*2;
 text(card.eyebrow,x,H*(wide?.23:.16),W*.021,t.accent,900,width);
 const end=wrap(card.title,x,H*(wide?.32:.22),width,W*(wide?.047:compact?.06:.073),t.ink,wide?3:2);
 wrap(card.body,x,end+W*.025,width,W*(wide?.021:compact?.026:.03),t.muted,wide?4:3,600);
 const size=wide?Math.min(W*.35,H*.58):Math.min(W*.66,H*.28),ax=wide?p:(W-size)/2,ay=wide?H*.23:H*.44;
 const art=genreArtwork.genreArtworkSources(card.genre||'Pop'),[photo,disc,center]=await Promise.all([loadCardImage(card.cover),loadCardImage(art.disc),loadCardImage(art.center)]);
 if(disc){ctx.save();ctx.translate(ax+size*.12,ay);ctx.rotate(.12);ctx.drawImage(disc,0,0,size,size);if(center)ctx.drawImage(center,size*.256,size*.256,size*.488,size*.488);ctx.restore();}
 if(photo){ctx.save();ctx.translate(ax,ay);ctx.rotate(-.05);image(ctx,photo,0,0,size*.89,size*.89,12);ctx.restore();}else{ctx.fillStyle=t.bg;ctx.beginPath();ctx.arc(ax+size*.62,ay+size*.57,size*.25,0,Math.PI*2);ctx.fill();drawUiIcon(ctx,card.icon||'disc',ax+size*.48,ay+size*.43,size*.28,t.accent);}
 const my=H*(wide?.78:.81),unit=width/2;
 card.metrics.slice(0,2).forEach((m,i)=>{text(m.value,x+i*unit,my,W*(wide?.039:.052),t.ink,900,unit-W*.02);wrap(m.label,x+i*unit,my+W*.04,unit-W*.025,W*(wide?.015:.021),t.muted,2,650);});
 if(card.details)text(card.details.map(d=>`${d.label}: ${d.value}`).join('  ·  '),x,H*.91,W*.018,t.muted,700,width);
 else text(personal?`${personal.name} · Mis reseñas de 2026`:scope==='global'?'Valoraciones fuera de Musiclub':'Musiclub · Edición anual',x,H*.91,W*.02,t.accent,800,width);
 return canvas;
}
