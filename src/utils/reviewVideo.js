import {prepareReviewScene} from './socialCards.js';
import {reviewStoryTimeline,reviewStoryFrame,reviewVideoMime} from './reviewStory.mjs';

export function playReviewScene(scene,{canvas=scene.canvas,signal,onProgress,loop=false}={}) {
 const timeline=reviewStoryTimeline(scene.model,scene),target=canvas===scene.canvas?null:canvas.getContext('2d');
 if(canvas.width!==scene.width)canvas.width=scene.width;
 if(canvas.height!==scene.height)canvas.height=scene.height;
 return new Promise((resolve,reject)=>{
  let raf,last=-Infinity,start=null,phase='';
  const cleanup=()=>{cancelAnimationFrame(raf);signal?.removeEventListener('abort',abort);document.removeEventListener('visibilitychange',visibility);};
  const fail=error=>{cleanup();reject(error);};
  const abort=()=>fail(signal.reason||new DOMException('Vídeo cancelado','AbortError'));
  const visibility=()=>{if(document.hidden)fail(new Error('El vídeo se detuvo al salir de la pestaña. Vuelve a crearlo manteniendo Musiclub visible.'));};
  signal?.addEventListener('abort',abort,{once:true});document.addEventListener('visibilitychange',visibility);
  if(signal?.aborted){abort();return;}
  const tick=now=>{
   if(start===null)start=now;
   const elapsed=now-start,time=loop?elapsed%timeline.duration:Math.min(elapsed,timeline.duration);
   if(now-last>=1000/30||time===timeline.duration){
    try{
     const frame=reviewStoryFrame(timeline,time);scene.draw(frame);target?.drawImage(scene.canvas,0,0);
     const key=`${frame.kind}:${frame.index??frame.page??''}:${Math.floor(time/400)}`;
     if(key!==phase){phase=key;onProgress?.({progress:time/timeline.duration,stage:frame.kind==='tracks'?'Tus canciones':frame.kind==='criterion'?frame.criterion.label:frame.kind==='comment'?'Tu comentario':frame.kind==='collapse'?'Todo conecta':'Tu reseña',duration:timeline.duration});}
     last=now;
    }catch(error){fail(error);return;}
   }
   if(!loop&&time>=timeline.duration){cleanup();resolve();return;}
   raf=requestAnimationFrame(tick);
  };
  raf=requestAnimationFrame(tick);
 });
}

export async function createReviewVideo(payload,{signal,onProgress}={}) {
 const mime=reviewVideoMime();
 if(!mime||typeof HTMLCanvasElement.prototype.captureStream!=='function')throw new Error('Este navegador no permite crear vídeo. Puedes compartir la imagen o probar en un navegador actualizado.');
 const scene=await prepareReviewScene(payload);
 if(signal?.aborted)throw signal.reason||new DOMException('Vídeo cancelado','AbortError');
 scene.draw(reviewStoryFrame(reviewStoryTimeline(scene.model,scene),0));
 const stream=scene.canvas.captureStream(30),controller=new AbortController();let recorder;
 const abort=()=>controller.abort(signal.reason);signal?.addEventListener('abort',abort,{once:true});
 try{
  recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:8_000_000});
  const chunks=[];
  const recorded=new Promise((resolve,reject)=>{
   recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
   recorder.onerror=()=>reject(new Error('No se pudo codificar el vídeo. Intenta de nuevo o descarga la imagen.'));
   recorder.onstop=()=>{const type=(recorder.mimeType||mime).split(';')[0],blob=new Blob(chunks,{type});blob.size?resolve({blob,type,extension:type==='video/mp4'?'mp4':'webm'}):reject(new Error('El vídeo quedó vacío. Vuelve a intentarlo.'));};
  });
  // Attach immediately so encoder failures cannot create an unhandled rejection.
  recorded.catch(()=>{});
  recorder.start(250);
  await Promise.race([playReviewScene(scene,{signal:controller.signal,onProgress}),recorded.then(()=>{throw new Error('La grabación se interrumpió. Vuelve a crear el vídeo.');})]);
  recorder.stop();
  return {...await recorded,duration:reviewStoryTimeline(scene.model,scene).duration,width:scene.width,height:scene.height};
 }finally{
  controller.abort();signal?.removeEventListener('abort',abort);
  if(recorder?.state==='recording'||recorder?.state==='paused')recorder.stop();
  stream.getTracks().forEach(track=>track.stop());
 }
}
