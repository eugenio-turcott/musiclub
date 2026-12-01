// Rebuild the email's PNG artwork from Musiclub's own vinyls, icons and font.
// No external images, SMTP calls or recipient data are used.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {chromium} from '@playwright/test';
import artwork from '../src/utils/interfaceArtwork.cjs';
import {GRAMMY_BADGES,GRAMMY_MATERIALS} from '../src/utils/grammyRewards.mjs';
import genreFiles from '../src/utils/genreAssetFiles.cjs';
import discArt from '../src/utils/vinylDisc.cjs';
import editions from '../src/utils/vinylEditions.cjs';
const directory=path.resolve('public/email/grammys-2027');
await fs.mkdir(directory,{recursive:true});
await fs.copyFile('src/fonts/Gabarito-Variable.woff2',path.join(directory,'gabarito.woff2'));
const uri=async(file,mime)=>`data:${mime};base64,${(await fs.readFile(file)).toString('base64')}`;
const svg=(name,color)=>{
 const badge=GRAMMY_BADGES.find(b=>b.icon===name);
 const body=badge?`<g transform="translate(0 1) scale(.85)">${artwork.ICON_BODIES.gramophone}</g><circle cx="19" cy="19" r="4.8" fill="#111321" stroke="#ffffff" stroke-width=".4"/><g transform="translate(15.7 15.7) scale(.28)" stroke="#ffffff" stroke-width="2.5">${artwork.ICON_BODIES[name]}</g>`:artwork.ICON_BODIES[name];
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${badge?GRAMMY_MATERIALS[badge.material].ink:color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
};
for(const [name,color] of [['headphones','#6fe4d4'],['review','#ff8dbd'],['check','#efc56c'],['calendar','#eac372'],['arrow','#33230d'],['gramophone','#42300c'],['gramophone-star','#42300c'],['gramophone-spark','#42300c'],['gramophone-crown','#42300c'],...GRAMMY_BADGES.map(b=>[b.icon,'#241b2e'])]){
 await sharp(Buffer.from(svg(name,color))).resize(96,96).png().toFile(path.join(directory,`${name}.png`));
}
const vinyl=async genre=>uri(path.join('public',genreFiles.genreAssetPath(genre)),'image/png');
const [font,pop,jazz,hiphop]=await Promise.all([uri('src/fonts/Gabarito-Variable.woff2','font/woff2'),vinyl('Pop'),vinyl('Jazz'),vinyl('Hip-Hop')]);
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:640,height:320},deviceScaleFactor:2});
 await page.setContent(`<!doctype html><style>@font-face{font-family:Gabarito;src:url('${font}')}*{box-sizing:border-box}body{margin:0;background:#111122;font-family:Gabarito,sans-serif}.scene{height:320px;position:relative;overflow:hidden;background:radial-gradient(ellipse at 77% 45%,#c29c4530,transparent 67%),radial-gradient(ellipse at 10% 100%,#69439318,transparent 70%)}.grid{position:absolute;inset:0;background:linear-gradient(#e0bf6010 1px,transparent 1px),linear-gradient(90deg,#e0bf6010 1px,transparent 1px);background-size:44px 44px;mask-image:radial-gradient(ellipse at 65% 48%,black,transparent 74%)}.title{position:absolute;left:32px;top:59px;margin:0;font-size:78px;font-weight:900;line-height:.99;letter-spacing:-3px;color:#f4d48c;background:linear-gradient(110deg,#dfb65f,#fff1bd 40%,#d9a33d 70%,#f7daa1);background-clip:text;-webkit-text-fill-color:transparent}.title b{font-size:107px;letter-spacing:-5px}.kicker{position:absolute;left:35px;top:28px;font-size:10px;letter-spacing:2px;color:#c8b493;font-weight:800}.caption{position:absolute;left:35px;bottom:32px;color:#ddc99f;font-size:10px;letter-spacing:1.5px;font-weight:800}.ring{position:absolute;left:321px;top:13px;width:294px;height:294px;border:1px solid #f4d48c38;border-radius:50%;box-shadow:0 0 0 20px #f4d48c07,0 0 0 42px #f4d48c04}.main-vinyl{position:absolute;left:320px;top:14px;width:296px;transform:rotate(-14deg);filter:drop-shadow(0 16px 18px #0006)}.small{position:absolute;filter:drop-shadow(0 7px 8px #0006)}.jazz{width:79px;left:278px;top:17px;transform:rotate(16deg)}.hiphop{width:74px;left:266px;bottom:22px;transform:rotate(-18deg)}.trophy{position:absolute;left:393px;top:77px;width:178px;height:178px;border-radius:32px;background:linear-gradient(130deg,#fff0bb,#c2943e 49%,#ffe9a8);box-shadow:inset 2px 3px 8px #fff7d7aa,inset -3px -3px 10px #7b57285c,15px 20px 35px #0008;display:grid;place-items:center;transform:rotate(-10deg)}.trophy:after{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(115deg,transparent 30%,#fff8db4a 44%,transparent 58%)}.trophy svg{width:128px;height:128px;filter:drop-shadow(0 2px 1px #fff0b1)}.spark{position:absolute;color:#e5c67b;font-size:25px;font-weight:300}.spark.one{right:29px;top:45px}.spark.two{right:46px;bottom:29px;font-size:17px}</style><div class="scene"><div class="grid"></div><div class="ring"></div><img class="main-vinyl" src="${pop}"/><img class="small jazz" src="${jazz}"/><img class="small hiphop" src="${hiphop}"/><span class="kicker">PREDICCIONES DEL CLUB</span><h1 class="title">Grammy<br/><b>2027.</b></h1><span class="caption">ESCUCHA · CALIFICA · PREDICE</span><div class="trophy">${svg('gramophone','#6b4c19')}</div><span class="spark one">+</span><span class="spark two">+</span></div>`);
 await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:path.join(directory,'hero-v1.png')});
 const goldDisc='data:image/svg+xml;base64,'+Buffer.from(discArt.vinylDiscSvg(editions.vinylEdition('miel-translucida'))).toString('base64');
 await sharp(Buffer.from(svg('gramophone','#edcb7e'))).resize(96,96).png().toFile(path.join(directory,'gramophone-gold.png'));
 await page.setViewportSize({width:640,height:240});
 await page.setContent(`<!doctype html><style>@font-face{font-family:Gabarito;src:url('${font}')}*{box-sizing:border-box}body{margin:0;background:#111122;font-family:Gabarito,sans-serif}.scene{height:240px;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 50%,#438c7c29,transparent 68%)}.orbit{position:absolute;left:165px;top:-35px;width:310px;height:310px;border:1px solid #9fe6cf25;border-radius:50%;box-shadow:0 0 0 24px #82dfc109,0 0 0 52px #82dfc104}.vinyl{position:absolute;left:202px;top:4px;width:236px;filter:drop-shadow(0 12px 15px #0006)}.bell{position:absolute;left:280px;top:81px;width:80px;height:80px;color:#ecc979;transform:rotate(-12deg)}.seal{position:absolute;left:394px;top:149px;display:grid;place-items:center;width:59px;height:59px;border-radius:50%;background:linear-gradient(135deg,#fff0b9,#cc9c3e);box-shadow:0 0 0 6px #111122,0 8px 15px #0006}.seal svg{width:34px;height:34px}.brand{position:absolute;left:32px;top:27px;font-size:13px;color:#e5c884;font-weight:800;letter-spacing:.5px}.status{position:absolute;left:32px;top:48px;font-size:8px;color:#8ccdbb;letter-spacing:1.5px}.dot{position:absolute;width:5px;height:5px;border-radius:50%;background:#83d8bf;box-shadow:0 0 14px #7fcdb87f}.one{left:153px;top:147px}.two{right:121px;top:62px}.line{position:absolute;left:70px;bottom:32px;width:90px;height:1px;background:linear-gradient(90deg,transparent,#c5a86c70)}.line:after{content:'';position:absolute;right:-7px;top:-3px;height:7px;width:7px;border:1px solid #c5a86c70;border-radius:50%}</style><div class="scene"><div class="orbit"></div><img class="vinyl" src="${goldDisc}"/><div class="bell">${svg('bell','#ecc979')}</div><div class="seal">${svg('check','#392809')}</div><span class="brand">GRAMMY 2027</span><span class="status">RECORDATORIO GUARDADO</span><i class="dot one"></i><i class="dot two"></i><i class="line"></i></div>`);
 await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:path.join(directory,'confirmation-v1.png')});
 await page.close();
}finally{await browser.close();}
console.log('Grammy email artwork ready: native vinyls, gramophone and Gabarito.');
