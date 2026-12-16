import {test,expect} from '@playwright/test';
import {mkdir,writeFile,stat} from 'node:fs/promises';
import {communityAccount} from './community-session.mjs';

async function openShare(page,index=0){
 await page.goto('/profile');await page.getByRole('button',{name:'Compartir',exact:true}).nth(index).click();
 const dialog=page.getByRole('dialog',{name:'Compartir mi reseña',exact:true});
 await expect(dialog.getByRole('button',{name:'Descargar PNG',exact:true})).toBeEnabled();return dialog;
}
test('a real video shows rated songs, named criteria and the final card, then downloads with its actual codec',async({page},info)=>{
 test.setTimeout(90000);const {own}=await communityAccount(page);own[0].feeling='melancolico';
 await page.addInitScript(()=>{
  window.storyText=new Set();window.stoppedTracks=0;
  const fill=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText=function(text,...args){window.storyText.add(String(text));return fill.call(this,text,...args);};
  const capture=HTMLCanvasElement.prototype.captureStream;
  HTMLCanvasElement.prototype.captureStream=function(...args){const stream=capture.apply(this,args);for(const track of stream.getTracks()){const stop=track.stop.bind(track);track.stop=()=>{window.stoppedTracks++;stop();};}return stream;};
 });
 const dialog=await openShare(page);await mkdir('outputs',{recursive:true});
 const image=dialog.getByRole('img',{name:'Tarjeta de tu reseña',exact:true});
 await writeFile(`outputs/v12105-review-${info.project.name}.png`,Buffer.from((await image.getAttribute('src')).split(',')[1],'base64'));
 await dialog.getByRole('button',{name:'Ver animación',exact:true}).click();
 await expect(dialog.getByLabel('Vista previa animada de tu reseña')).toBeVisible();
 await expect(dialog.getByRole('status')).toContainText('Tus canciones');
 await dialog.getByRole('button',{name:'Detener vista previa',exact:true}).click();
 await dialog.getByRole('button',{name:'Crear vídeo',exact:true}).click();
 await expect(dialog.getByRole('progressbar',{name:'Preparación del vídeo'})).toBeVisible();
 await expect(dialog.getByRole('button',{name:'Compartir vídeo',exact:true})).toBeEnabled({timeout:45000});
 const video=dialog.getByLabel('Vídeo de tu reseña', {exact:true});
 await expect.poll(()=>video.evaluate(el=>[el.videoWidth,el.videoHeight,el.readyState>=2])).toEqual([1080,1920,true]);
 expect(await video.evaluate(el=>el.duration)).toBeGreaterThan(15);
 const text=await page.evaluate(()=>[...window.storyText]);
 // Headlines can wrap beside the mini-cover; keep verifying their full words.
 for(const name of ['Cada canción cuenta.','Producción','Composición','Letras','Originalidad','Cohesión','Replay Value','General','Segunda canción','Tercera canción','Con tus palabras.','TU COMENTARIO','Un disco para volver a mirar'])expect(text.join(' ')).toContain(name);
 expect(text.join(' ')).toContain('Nostálgico / Melancólico');
 expect(text.some(value=>value.includes('@example.test'))).toBe(false);
 expect(await page.evaluate(()=>window.stoppedTracks)).toBe(1);
 const downloadButton=dialog.getByRole('button',{name:/^Descargar (MP4|WEBM)$/}),label=await downloadButton.innerText();
 const wait=page.waitForEvent('download');await downloadButton.click();const download=await wait;
 const extension=label.includes('MP4')?'mp4':'webm';expect(download.suggestedFilename()).toMatch(new RegExp(`\\.${extension}$`));
 const path=`outputs/v12105-review-${info.project.name}.${extension}`;await download.saveAs(path);expect((await stat(path)).size).toBeGreaterThan(10000);
 await video.evaluate(el=>{el.currentTime=el.duration-1;});await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeGreaterThan(15);
 await video.screenshot({path:`outputs/v12105-review-video-final-${info.project.name}.png`});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await dialog.getByRole('button',{name:'Edición en papel',exact:true}).click();await expect(video).toHaveCount(0);
 await expect(dialog.getByRole('button',{name:'Crear vídeo',exact:true})).toBeEnabled();
});
test('cancelling or closing a recording stops its canvas stream and restores the controls',async({page})=>{
 await communityAccount(page);await page.addInitScript(()=>{
  window.stoppedTracks=0;const capture=HTMLCanvasElement.prototype.captureStream;
  HTMLCanvasElement.prototype.captureStream=function(...args){const stream=capture.apply(this,args);for(const track of stream.getTracks()){const stop=track.stop.bind(track);track.stop=()=>{window.stoppedTracks++;stop();};}return stream;};
 });
 const dialog=await openShare(page);
 await dialog.getByRole('button',{name:'Crear vídeo',exact:true}).click();
 await expect(dialog.getByRole('progressbar')).toBeVisible();await expect.poll(()=>page.evaluate(()=>window.stoppedTracks===0)).toBe(true);
 await dialog.getByRole('button',{name:'Cancelar vídeo',exact:true}).click();
 await expect(dialog.getByRole('button',{name:'Crear vídeo',exact:true})).toBeEnabled();await expect.poll(()=>page.evaluate(()=>window.stoppedTracks)).toBe(1);
 await dialog.getByRole('button',{name:'Crear vídeo',exact:true}).click();await expect(dialog.getByRole('progressbar')).toBeVisible();
 await dialog.getByRole('button',{name:'Cerrar compartir',exact:true}).click();await expect(dialog).toHaveCount(0);
 await expect.poll(()=>page.evaluate(()=>window.stoppedTracks)).toBe(2);
});
test('unsupported video keeps the PNG export available without requesting camera or microphone',async({page})=>{
 await communityAccount(page);await page.addInitScript(()=>{Object.defineProperty(window,'MediaRecorder',{value:undefined,configurable:true});navigator.mediaDevices.getUserMedia=()=>{throw new Error('A review export must never request capture permissions');};});
 const dialog=await openShare(page);await dialog.getByRole('button',{name:'Crear vídeo',exact:true}).click();
 await expect(dialog.getByRole('alert')).toContainText('Este navegador no permite crear vídeo');
 await dialog.getByRole('button',{name:'Imagen',exact:true}).click();
 await expect(dialog.getByRole('button',{name:'Compartir imagen',exact:true})).toBeEnabled();
 await expect(dialog.getByRole('button',{name:'Descargar PNG',exact:true})).toBeEnabled();
});
test('a single-track review exports real WebM without criteria or a favourite',async({page},info)=>{
 test.setTimeout(60000);const {own}=await communityAccount(page);
 own[1].albums={...own[1].albums,tracks:[own[1].albums.tracks[0]],total_tracks:1};own[1].track_ratings={'track-0':9};own[1].rating_general=3;
 await page.addInitScript(()=>{
  const supported=MediaRecorder.isTypeSupported.bind(MediaRecorder);MediaRecorder.isTypeSupported=mime=>mime.startsWith('video/webm')&&supported(mime);
  window.singleStoryText=new Set();const fill=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(text,...args){window.singleStoryText.add(String(text));return fill.call(this,text,...args);};
 });
 const dialog=await openShare(page,1);await expect(dialog.getByText('TU CANCIÓN COBRA VIDA',{exact:true})).toBeVisible();
 await expect(dialog.getByText('Cada criterio, con su nombre',{exact:true})).toHaveCount(0);
 await dialog.getByRole('button',{name:'Crear vídeo',exact:true}).click();await expect(dialog.getByRole('button',{name:'Descargar WEBM',exact:true})).toBeVisible({timeout:30000});
 const video=dialog.getByLabel('Vídeo de tu reseña',{exact:true});await expect.poll(()=>video.evaluate(el=>el.videoWidth)).toBe(1080);
 const text=await page.evaluate(()=>[...window.singleStoryText]);expect(text).toContain('9');expect(text).not.toContain('Producción');expect(text).not.toContain('General');
 const wait=page.waitForEvent('download');await dialog.getByRole('button',{name:'Descargar WEBM',exact:true}).click();const download=await wait;
 expect(download.suggestedFilename()).toMatch(/\.webm$/);const path=`outputs/v12105-single-${info.project.name}.webm`;await download.saveAs(path);expect((await stat(path)).size).toBeGreaterThan(10000);
});
test('hiding the page interrupts recording with an explanation and releases the encoder',async({page})=>{
 await communityAccount(page);const dialog=await openShare(page);
 await dialog.getByRole('button',{name:'Crear vídeo',exact:true}).click();await expect(dialog.getByRole('progressbar')).toBeVisible();
 await expect(dialog.getByRole('status').filter({hasText:'Tus canciones'})).toBeVisible();
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
 await expect(dialog.getByRole('alert')).toContainText('El vídeo se detuvo al salir de la pestaña');
 await expect(dialog.getByRole('button',{name:'Crear vídeo',exact:true})).toBeEnabled();
});
