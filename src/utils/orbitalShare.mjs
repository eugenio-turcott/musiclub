import genreFiles from './genreAssetFiles.cjs';
import coverSources from './coverImageSource.cjs';

export const ORBITAL_CARD={width:1080,height:1920,safe:70,title:112,body:30,maximumArtwork:3};
function loadImage(source){
 if(!source)return Promise.resolve(null);
 return new Promise(resolve=>{
  const image=new Image();let timer;
  const finish=value=>{clearTimeout(timer);image.onload=null;image.onerror=null;resolve(value);};
  image.crossOrigin='anonymous';image.onload=()=>finish(image);image.onerror=()=>finish(null);
  timer=setTimeout(()=>finish(null),3500);image.src=source;
 });
}
function coverSource(source){
 const result=coverSources.coverImageSource(source);
 if(result.fallback)return null;
 return result.optimized?`/_next/image?url=${encodeURIComponent(result.src)}&w=640&q=75`:result.src;
}
function photo(ctx,image,x,y,size){
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,size,size,7);ctx.clip();
 if(image){const side=Math.min(image.naturalWidth||image.width,image.naturalHeight||image.height);ctx.drawImage(image,((image.naturalWidth||image.width)-side)/2,((image.naturalHeight||image.height)-side)/2,side,side,x,y,size,size);}
 else{ctx.fillStyle='#cbb4df';ctx.fillRect(x,y,size,size);ctx.strokeStyle='#4a365d';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x+size/2,y+size/2,size*.3,0,Math.PI*2);ctx.stroke();}
 ctx.restore();
}
function text(ctx,value,x,y,size,color='#f6eedf',weight=800,width=940){
 ctx.fillStyle=color;ctx.font=`${weight} ${size}px ${ctx.musiclubFont}`;
 let label=String(value??'');while(ctx.measureText(label).width>width&&label.length>1)label=label.slice(0,-2).trimEnd()+'…';ctx.fillText(label,x,y);
}
export async function renderOrbitalJourney(model,history=[],pressing=false){
 const {width:W,height:H}=ORBITAL_CARD,genres=model.unique.slice(0,32);
 const covers=history.slice(-3).map(item=>({source:coverSource(item.album.imagen||item.album.image_url),label:item.album.album||item.album.album_name}));
 const stamps=covers.length?covers:genres.slice(0,3).map(genre=>({source:genreFiles.genreAssetPath(genre.id),label:genre.name,genre:true}));
 const [logo,...images]=await Promise.all([loadImage('/musiclub_logo_corchea.png'),...stamps.map(stamp=>loadImage(stamp.source)),document.fonts?.ready]);
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d');
 if(!ctx)throw Error('Tu navegador no pudo preparar la imagen.');
 ctx.musiclubFont=getComputedStyle(document.body).fontFamily||'sans-serif';
 const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#1b162c');bg.addColorStop(.6,'#28203b');bg.addColorStop(1,'#172b30');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#f6d8eb0c';ctx.lineWidth=1;for(let x=0;x<W;x+=54){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
 if(logo)ctx.drawImage(logo,70,74,58,58);text(ctx,'MUSICLUB',143,116,34);text(ctx,'ÓRBITA SONORA · MI RECORRIDO',70,203,25,'#d8b5d3',800);
 text(ctx,pressing?'Prensé mi':'Cada salto,',64,326,112,'#f6eedf',900);text(ctx,pressing?'vinilo.':'un surco.',64,438,112,'#eea4c9',900);
 const X=540,Y=810,R=308;
 ctx.save();ctx.translate(X,Y);ctx.rotate(-.2);ctx.strokeStyle='#edc4e249';ctx.setLineDash([3,15]);ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,395,352,.2,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
 ctx.shadowColor='#0008';ctx.shadowBlur=40;ctx.shadowOffsetY=22;ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);ctx.fillStyle='#100f1b';ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 for(let radius=134;radius<R;radius+=8){ctx.strokeStyle='#d9cbe61a';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();}
 genres.forEach((genre,i)=>{ctx.strokeStyle=genre.color;ctx.lineWidth=29;ctx.lineCap='butt';ctx.beginPath();const start=-Math.PI/2+(pressing?0:i/genres.length*Math.PI*2);ctx.arc(0,0,pressing?270-i*51:205+(i%3)*25,start,start+Math.PI*2*(pressing?1:.86/genres.length));ctx.stroke();});
 ctx.beginPath();ctx.arc(0,0,115,0,Math.PI*2);ctx.fillStyle='#312443';ctx.fill();ctx.strokeStyle='#f3d8eb6b';ctx.lineWidth=2;ctx.stroke();if(logo)ctx.drawImage(logo,-65,-65,130,130);ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fillStyle='#f6eedf';ctx.fill();ctx.restore();
 const placements=[[832,540,.13],[86,1000,-.15],[818,1035,.12]];
 stamps.forEach((stamp,i)=>{const[x,y,angle]=placements[i];ctx.save();ctx.translate(x+70,y+70);ctx.rotate(angle);ctx.fillStyle='#efe5d4';ctx.shadowColor='#0006';ctx.shadowBlur=12;ctx.fillRect(-78,-78,156,199);ctx.shadowBlur=0;photo(ctx,images[i],-70,-70,140);text(ctx,stamp.label,-65,100,23,'#2b2038',850,134);ctx.restore();});
 if(pressing){
  genres.forEach((genre,i)=>{const y=1320+i*115;text(ctx,`0${i+1}`,70,y,46,genre.color,850,120);text(ctx,genre.name,184,y,59,'#f6eedf',900,820);});
 }else{
  const stats=[[model.unique.length,'géneros visitados'],[model.families,'familias exploradas'],[history.length,'cápsulas abiertas']];
  stats.forEach(([value,label],i)=>{const x=70+i*327;text(ctx,value,x,1330,83,'#f6eedf',900,290);text(ctx,label,x,1375,25,'#cfb5d6',650,295);});
  genres.slice(0,6).forEach((genre,i)=>{const x=70+(i%2)*493,y=1460+Math.floor(i/2)*66;ctx.beginPath();ctx.arc(x+9,y-9,9,0,Math.PI*2);ctx.fillStyle=genre.color;ctx.fill();text(ctx,genre.name,x+31,y,30,'#f6eedf',750,425);});
 }
 if(model.unique.length>6)text(ctx,`+ ${model.unique.length-6} géneros más en mi colección`,70,1668,27,'#bca7c7',650);
 ctx.beginPath();ctx.moveTo(70,1720);ctx.lineTo(1010,1720);ctx.strokeStyle='#dcbce33a';ctx.lineWidth=1;ctx.stroke();
 text(ctx,'MI MÚSICA. MI CURIOSIDAD.',70,1787,27,'#e9c5df',850);text(ctx,'musiclub.org',70,1845,31,'#eea4c9',850);
 return canvas;
}
