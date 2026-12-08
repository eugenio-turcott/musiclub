import {loadCardImage,SHARE_FORMATS,clippedText} from './socialCards.js';
import {drawUiIcon} from './drawInterfaceText.js';
import artwork from './genreArtworkSources.cjs';
import {displayScore} from './displayScore.mjs';
import {renderDistinctAnnualStory} from './annualDistinctStories.js';
const themes={night:{bg:'#24202e',ink:'#fff2dc',accent:'#ef8fbd',second:'#a3dfcf'},paper:{bg:'#f3ead8',ink:'#211c2c',accent:'#b32c69',second:'#a3dfcf'},mint:{bg:'#a3dfcf',ink:'#211c2c',accent:'#a12d64',second:'#ed9dbe'}};
function photo(ctx,img,x,y,s,rotate=0){if(!img)return;ctx.save();ctx.translate(x+s/2,y+s/2);ctx.rotate(rotate);ctx.fillStyle='#211c2c35';ctx.fillRect(-s/2+10,-s/2+12,s,s);const side=Math.min(img.width,img.height);ctx.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,-s/2,-s/2,s,s);ctx.restore();}
export async function renderExpressiveAnnualMoment({personal,moment,release,podium,scope},options,fallback){
 if(!moment&&!release&&!podium){if(!personal?.reviewCount)return fallback(personal,options);moment={id:'summary',eyebrow:'ESTE AÑO TUVO TU CRITERIO',title:personal.name+', este fue tu año.',body:`${personal.artistCount} ${personal.artistCount===1?'artista':'artistas'}. ${personal.genreCount} ${personal.genreCount===1?'género':'géneros'}. Y muchas formas de encontrarte en un disco.`,genre:personal.genres?.[0]?.name,icon:'sparkles',metrics:[{value:personal.reviewCount.toLocaleString('es-MX'),label:'releases que reseñaste'},{value:personal.trackCount.toLocaleString('es-MX'),label:'tracks que calificaste'}]};}
 if(moment&&personal){const distinct=await renderDistinctAnnualStory(personal,moment,options);if(distinct)return distinct;}
 await document.fonts.ready;
 const {format='story',theme='night'}=options,f=SHARE_FORMATS.find(v=>v.id===format)||SHARE_FORMATS[0],t=themes[theme]||themes.night,W=f.width,H=f.height,p=W*.065,wide=W/H>1.2,compact=H/W<1.6;
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d'),font=getComputedStyle(document.body).fontFamily;
 const text=(s,x,y,size,color=t.ink,weight=900,max=W-p*2)=>{ctx.font=`${weight} ${size}px ${font}`;ctx.fillStyle=color;ctx.textAlign='left';ctx.fillText(clippedText(ctx,String(s),max),x,y);};
 const wrap=(s,x,y,max,size,lines=2,color=t.ink,weight=850)=>{ctx.font=`${weight} ${size}px ${font}`;const words=String(s||'').split(/\s+/),out=[];let line='';for(const w of words){if(line&&ctx.measureText(line+' '+w).width>max){out.push(line);line=w;}else line=line?line+' '+w:w;}if(line)out.push(line);out.slice(0,lines).forEach((l,i)=>text(l+(i===lines-1&&out.length>lines?'…':''),x,y+i*size*1.04,size,color,weight,max));return y+Math.min(lines,out.length)*size*1.04;};
 const blob=(x,y,s,color,alpha=1)=>{ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,s,0,Math.PI*2);ctx.fill();ctx.restore();};
 ctx.fillStyle=t.bg;ctx.fillRect(0,0,W,H);ctx.save();ctx.globalAlpha=.12;ctx.strokeStyle=t.accent;ctx.lineWidth=W*.006;ctx.font=`950 ${W*.34}px ${font}`;ctx.translate(W*.95,H*.85);ctx.rotate(-Math.PI/2);ctx.strokeText('2026 2026',0,0);ctx.restore();
 blob(W*.95,H*.47,W*.42,t.second,theme==='night'?.3:.65);blob(W*.08,H*.75,W*.32,t.accent,.13);
 const logo=await loadCardImage('/musiclub_logo_corchea.png');if(logo)ctx.drawImage(logo,p,p,W*.07,W*.07);text('MUSICLUB',p+W*.09,p+W*.044,W*.031);text(personal?'MI EDICIÓN 2026':'EDICIÓN 2026',W*.64,p+W*.044,W*.021,t.accent,850,W*.3);
 const footer=()=>{text(personal?personal.name+' · Mi año en reseñas':'Musiclub · Edición anual',p,H*.947,W*.024,t.ink,850,W*.64);text('musiclub.org',W*.72,H*.977,W*.022,t.accent,900,W*.24);if(logo){const size=Math.min(W*.035,H*.035);ctx.drawImage(logo,p,H*.957,size,size);}};
 if(podium){
  text('LAS PERSONAS QUE HICIERON RUIDO',p,H*(wide?.28:compact?.22:.17),W*.025,t.accent);const titleEnd=wrap('Este club tiene nombres.',p,H*(wide?.36:compact?.3:.24),W-p*2,W*(wide?.05:compact?.083:.1),2);
  const images=await Promise.all(podium.slice(0,5).map(m=>loadCardImage(m.avatar)));const start=Math.max(H*(wide?.44:.36),titleEnd+H*.015),step=Math.min(H*.107,(H*.89-start)/5);
  podium.slice(0,5).forEach((m,i)=>{const y=start+i*step,h=step*.88;ctx.fillStyle=['#eed47f','#d0c1eb','#e5af85',t.second,t.second][i];ctx.beginPath();ctx.roundRect(p,y,W-p*2,h,16);ctx.fill();const s=Math.min(h*.72,W*.09);photo(ctx,images[i],p+W*.025,y+(h-s)/2,s);drawUiIcon(ctx,i===0?'crown':i<3?'medal':'star',p+W*.14,y+h*.22,Math.min(W*.04,h*.5),'#211c2c');text(`${m.rank}. ${m.name}`,p+W*.2,y+h*.42,Math.min(W*.037,h*.29),'#211c2c',900,W*.43);text(i<3?`${m.reviews} reseñas`:'Mención honorífica',p+W*.2,y+h*.76,Math.min(W*.022,h*.2),'#493447',700,W*.43);text(Number(m.xp||0).toLocaleString('es-MX'),W*.74,y+h*.53,Math.min(W*.038,h*.43),'#211c2c',900,W*.19);text('XP',W*.74,y+h*.79,Math.min(W*.019,h*.17),'#493447',850,W*.19);});
  footer();return canvas;
 }
 const card=moment||{id:'ranking',eyebrow:scope==='global'?'FUERA DEL CLUB':scope==='personal'?'MI RANKING':'EL RANKING DEL CLUB',title:release.title,body:release.artist,cover:release.cover,genre:release.genre,icon:'star',metrics:[{value:'#'+release.rank,label:'puesto del ranking'},{value:scope==='global'?(release.global?.user?.score??'—')+'/100':release.stats?.meanScore==null?'—':displayScore(release.stats.meanScore.toFixed(2))+'/10',label:scope==='global'?'valoración externa':scope==='personal'?'mi nota ponderada':'nota del club'}]};
 const x=wide?W*.51:p,cw=wide?W*.42:W-p*2,sy=H*(wide?.34:compact?.23:.18),titleSize=W*(wide?.043:compact?.066:card.title.length>50?.075:.098);
 text(card.eyebrow,x,sy-W*.045,W*(wide?.019:.026),t.accent,900,cw);
 const end=wrap(card.title,x,sy+titleSize*.7,cw,titleSize,wide||compact?2:card.title.length>50?3:2);
 wrap(card.body,x,end+W*.022,cw,W*(wide?.023:compact?.026:.033),2,t.ink,650);
 const art=artwork.genreArtworkSources(card.genre||'Pop'),albums=(personal?.topAlbums||personal?.topReleases||[]).slice(0,5),[cover,disc,center,covers]=await Promise.all([loadCardImage(card.cover||albums[0]?.image),loadCardImage(art.disc),loadCardImage(art.center),Promise.all(albums.map(a=>loadCardImage(a.image)))]);
 const s=wide?Math.min(W*.36,H*.57):compact?Math.min(W*.38,H*.35):Math.min(W*.78,H*.34),ax=wide?p:compact?W*.06:W*.11,ay=H*(wide?.26:compact?.49:.4);
 ctx.save();ctx.translate(ax+s*.1,ay+s*.08);ctx.rotate(.12);ctx.fillStyle=t.second;ctx.fillRect(-s*.14,-s*.08,s*1.2,s*.97);ctx.restore();
 if(disc){ctx.save();ctx.translate(ax+s*.25,ay+s*.08);ctx.rotate(.17);ctx.drawImage(disc,0,0,s,s);if(center)ctx.drawImage(center,s*.256,s*.256,s*.488,s*.488);ctx.restore();}
 if(card.id==='releases'&&covers.length){const unit=s*.51;covers.forEach((c,i)=>photo(ctx,c,ax+(i%3)*unit*.67,ay+Math.floor(i/3)*unit*.81,unit,(i%2?.07:-.07)));}
 else if(card.id==='months'&&personal?.months){const ms=personal.months.filter(m=>m.month>=7),peak=Math.max(1,...ms.map(m=>m.count));const unit=s/6;ms.forEach((m,i)=>{const h=s*.7*m.count/peak,y=ay+s*.85-h;ctx.fillStyle=i%2?t.accent:t.ink;ctx.beginPath();ctx.roundRect(ax+i*unit,y,unit*.75,Math.max(5,h),5);ctx.fill();text(m.count,ax+i*unit,y-10,W*.029,t.ink,900,unit);text(['Jul','Ago','Sep','Oct','Nov','Dic'][i],ax+i*unit,ay+s*.95,W*.023,t.ink,750,unit);});}
 else {photo(ctx,cover,ax,ay,s*.9,-.075);if(['identity','eras','streak','mood'].includes(card.id)){photo(ctx,covers[1],ax+s*.55,ay+s*.65,s*.34,.1);photo(ctx,covers[2],ax-s*.05,ay+s*.7,s*.28,-.1);}}
 drawUiIcon(ctx,card.icon||'star',ax+s*.74,ay-s*.06,s*.2,t.accent);drawUiIcon(ctx,'sparkles',ax-s*.07,ay+s*.7,s*.15,t.accent);
 const my=H*(wide?.8:.82),unit=cw/2;card.metrics.slice(0,2).forEach((m,i)=>{const mx=compact&&!wide?W*.58:x+i*unit,baseline=compact&&!wide?H*(.65+i*.14):my,width=compact&&!wide?W*.35:unit-W*.025;text(m.value,mx,baseline,W*(wide?.052:compact?.072:.092),t.ink,950,width);wrap(m.label,mx,baseline+W*.045,width,W*(wide?.018:compact?.023:.027),2,t.accent,800);});
 if(card.details)text(card.details.map(d=>`${d.label} / ${d.value}`).join('  ·  '),p,H*.92,W*.024,t.accent,850,W-p*2);
 footer();return canvas;
}
