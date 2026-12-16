'use client';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {UiIcon} from './UiIcon';
import {useDialogFocus} from '../hooks/useDialogFocus';
import {renderSocialCard,SHARE_FORMATS,SHARE_THEMES} from '../utils/socialCards';
import {getReleaseUrl} from '../utils/ratingUtils';
import {ReviewMotionPreview} from './ReviewMotionPreview';
import {createReviewVideo} from '../utils/reviewVideo';
import {isSingleTrackRelease} from '../utils/releaseScoring.cjs';
import './ShareStudio.css';

export function ShareStudio({isOpen,onClose,kind='review',review={},album:rawAlbum={},profile:rawProfile={},tierGroups={},profileLoading=false,profileError='',onRetryProfile}){
  const ref=useDialogFocus(isOpen,onClose);
  const [format,setFormat]=useState('story'),[theme,setTheme]=useState('neon'),[quote,setQuote]=useState(false);
  const [preview,setPreview]=useState(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[error,setError]=useState('');
  const [output,setOutput]=useState('video'),[video,setVideo]=useState(null),[recording,setRecording]=useState(false),[progress,setProgress]=useState(null),[playing,setPlaying]=useState(false);
  const recordingRef=useRef(null);
  const stopPlaying=useCallback(()=>setPlaying(false),[]);
  const album={...rawAlbum,album_name:rawAlbum?.album_name||rawAlbum?.album,artist_name:rawAlbum?.artist_name||rawAlbum?.artista};
  // Exports contain public musical identity only: never account emails or private inbox data.
  const profile={id:rawProfile.id,name:rawProfile.name,avatar_url:rawProfile.avatar_url||rawProfile.avatar,bio:rawProfile.bio,favorite_artist:rawProfile.favorite_artist,favorite_album:rawProfile.favorite_album,favorite_genres:rawProfile.favorite_genres,total_xp:rawProfile.total_xp,review_count:rawProfile.review_count,total_tracks_rated:rawProfile.total_tracks_rated,badges:rawProfile.badges?.map(({id,label,name,title,tierNumber,tier,tierRoman,color,badgeClass,isRecord,type,material,edition,icon,family,level})=>({id,label,name,title,tierNumber,tier,tierRoman,color,badgeClass,isRecord,type,material,edition,icon,family,level}))};
  const payload=JSON.stringify({kind,review,album,profile,format,theme,includeQuote:quote,tierGroups});
  useEffect(()=>{setVideo(null);setProgress(null);setPlaying(false);setRecording(false);return()=>{recordingRef.current?.abort();recordingRef.current=null;};},[payload,isOpen]);
  useEffect(()=>()=>{if(video?.url)URL.revokeObjectURL(video.url);},[video]);
  useEffect(()=>{
    if(!isOpen||profileLoading||profileError)return;
    let current=true;setBusy(true);setError('');
    renderSocialCard(JSON.parse(payload)).then(canvas=>{const url=canvas.toDataURL('image/png');if(current)setPreview({url,canvas,key:payload});}).catch(()=>{if(current)setError('No se pudo crear la imagen. Prueba con otra foto o formato.');}).finally(()=>{if(current)setBusy(false);});
    return()=>{current=false;};
  },[isOpen,payload,profileLoading,profileError]);
  const link=useMemo(()=>`https://www.musiclub.org${kind!=='review'?`/leaderboard${profile.id?`?miembro=${encodeURIComponent(profile.id)}`:''}`:getReleaseUrl(album)}`,[kind,profile.id,album.album_name,album.artist_name,album.id]);
  if(!isOpen)return null;
  const videoMode=kind==='review'&&output==='video';
  const single=isSingleTrackRelease(album);
  const selected=SHARE_FORMATS.find(f=>f.id===format);
  const pending=busy||preview?.key!==payload||profileLoading||Boolean(profileError);
  const filename=`musiclub-${kind==='tierlist'?'tier-list-completa':kind==='profile'?'mi-perfil':'mi-review'}-${format}.png`;
  const download=()=>{if(!preview||pending)return;const a=document.createElement('a');a.href=preview.url;a.download=filename;a.click();setNotice('Imagen descargada. Lista para subir a tu red favorita.');};
  const buildVideo=async()=>{
    if(pending||recording||recordingRef.current)return;
    const controller=new AbortController();recordingRef.current=controller;setRecording(true);setPlaying(false);setNotice('');setError('');
    try{const result=await createReviewVideo(JSON.parse(payload),{signal:controller.signal,onProgress:setProgress});if(!controller.signal.aborted)setVideo({...result,url:URL.createObjectURL(result.blob),key:payload});}
    catch(error){if(!controller.signal.aborted)setError(error.message||'No se pudo preparar el vídeo. Puedes descargar la imagen.');}
    finally{if(recordingRef.current===controller){setRecording(false);setProgress(null);recordingRef.current=null;}}
  };
  const videoFilename=`musiclub-mi-review-${format}.${video?.extension||'mp4'}`;
  const downloadVideo=()=>{if(!video||video.key!==payload)return;const a=document.createElement('a');a.href=video.url;a.download=videoFilename;a.click();setNotice('Vídeo descargado. Listo para compartir.');};
  const shareVideo=async()=>{if(!video||video.key!==payload)return;try{const file=new File([video.blob],videoFilename,{type:video.type});if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Mi reseña en Musiclub',text:link});setNotice('Vídeo compartido.');}else downloadVideo();}catch(error){if(error.name!=='AbortError')setNotice('Puedes descargar el vídeo para compartirlo desde tu galería.');}};
  const file=async()=>{const blob=await new Promise(resolve=>preview.canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('Imagen no disponible');return {blob,file:new File([blob],filename,{type:'image/png'})};};
  const share=async()=>{if(!preview||pending)return;try{const result=await file();if(navigator.canShare?.({files:[result.file]})){await navigator.share({files:[result.file],title:'Mi música en Musiclub',text:link});setNotice('Imagen compartida.');}else download();}catch(error){if(error.name!=='AbortError')setNotice('Tu navegador no pudo abrir el menú. Descarga la imagen para compartirla.');}};
  const copy=async()=>{try{const {blob}=await file();await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);setNotice('Imagen copiada.');}catch{setNotice('Este navegador no permite copiar imágenes. Puedes descargarla.');}};
  return createPortal(<div className="share-studio-overlay" onClick={e=>{if(e.target===e.currentTarget)onClose();}}><section ref={ref} role="dialog" aria-modal="true" aria-label={kind==='tierlist'?'Compartir mi tier list':kind==='profile'?'Compartir mi perfil musical':'Compartir mi reseña'} className={`share-studio ${kind==='review'?'review-share-studio':''}`}>
    <header className="share-studio-heading"><div><span>HECHO PARA COMPARTIR</span><h2>{kind==='tierlist'?'Tu tier list musical':kind==='profile'?'Tu perfil musical':'Tu reseña musical'}</h2></div><button type="button" className="share-close" aria-label="Cerrar compartir" onClick={onClose}><UiIcon name="close" tone="inherit"/></button></header>
    <div className="share-studio-layout"><div className="share-canvas-stage" aria-label="Vista previa"><div style={{aspectRatio:`${selected.width}/${selected.height}`,'--share-ratio':selected.width/selected.height}} className="share-preview-frame">{videoMode&&video?.key===payload?<video src={video.url} poster={preview?.url} controls playsInline loop preload="metadata" aria-label="Vídeo de tu reseña"/>:playing?<ReviewMotionPreview payload={payload} onFinish={stopPlaying}/>:preview&&<img src={preview.url} alt={kind==='tierlist'?'Tarjeta de tu tier list':kind==='profile'?'Tarjeta de tu identidad musical':'Tarjeta de tu reseña'} width={preview.canvas.width} height={preview.canvas.height}/>}<span className="share-preview-dimensions">{selected.width} × {selected.height}</span>{pending&&<span className="share-rendering" role="status">{profileError?'No se pudo preparar el perfil':profileLoading?'Consultando tu progreso…':'Preparando tu imagen…'}</span>}</div></div>
      <div className="share-studio-controls">{kind==='review'&&<><div className="share-output-switch" role="group" aria-label="Tipo de contenido"><button type="button" disabled={recording} aria-pressed={output==='video'} onClick={()=>{setOutput('video');setPlaying(false);}}>Vídeo animado</button><button type="button" disabled={recording} aria-pressed={output==='image'} onClick={()=>{setOutput('image');setPlaying(false);}}>Imagen</button></div>{videoMode&&<div className="share-video-intro"><span>{single?'TU CANCIÓN COBRA VIDA':'TU ESCUCHA COBRA VIDA'}</span><ol><li><b>01</b> Tus canciones y sus notas</li>{!single&&<li><b>02</b> Cada criterio, con su nombre</li>}{review.comment?.trim()&&<li><b>{single?'02':'03'}</b> Tu comentario, con tus palabras</li>}<li><b>{String((single?2:3)+(review.comment?.trim()?1:0)).padStart(2,'0')}</b> Tu reseña, tu ánimo y el vinilo girando</li></ol><button type="button" disabled={pending||recording} aria-pressed={playing} onClick={()=>setPlaying(!playing)}><UiIcon name={playing?'pause':'play'}/>{playing?'Detener vista previa':'Ver animación'}</button></div>}</>}<fieldset disabled={recording}><legend>Elige dónde va a vivir</legend><div className="share-format-grid">{SHARE_FORMATS.map(f=><button key={f.id} type="button" aria-pressed={format===f.id} onClick={()=>setFormat(f.id)}><UiIcon name={f.icon} tone="inherit"/><span>{f.label}<small>{f.detail}</small></span></button>)}</div></fieldset>
      {kind==='tierlist'&&<p className="share-studio-help">Todos los tiers en una sola imagen. Se incluyen las portadas que seleccionaste, hasta diez por tier.</p>}
      <fieldset disabled={recording}><legend>Una edición muy tuya</legend><div className="share-theme-list">{SHARE_THEMES.map(t=><button type="button" key={t.id} aria-pressed={theme===t.id} onClick={()=>setTheme(t.id)}><i style={{background:t.bg,borderColor:t.accent}}/>{t.label}</button>)}</div></fieldset>
      {kind==='review'&&review.comment&&<label className="share-quote-toggle"><input type="checkbox" disabled={recording} checked={quote} onChange={e=>setQuote(e.target.checked)}/>Mostrar una frase en lugar de los criterios</label>}
      <p className="share-studio-help">{videoMode?'Primero prepara tu vídeo; después podrás verlo, descargarlo o compartirlo. Se crea sin audio y sin usar tu cámara ni micrófono.':'La imagen conserva sus proporciones en cualquier celular. Elige horizontal para compartir fuera de Stories.'}</p>
      {recording&&<div className="share-video-progress" role="status"><strong>{progress?.stage||'Preparando tu vídeo…'}</strong><progress max="1" value={progress?.progress||0} aria-label="Preparación del vídeo"/><span>{Math.round((progress?.progress||0)*100)} % · Mantén esta pestaña visible</span><button type="button" onClick={()=>{recordingRef.current?.abort();setNotice('Vídeo cancelado. Puedes volver a crearlo.');}}>Cancelar vídeo</button></div>}
      {(error||profileError)&&<p role="alert" className="share-notice">{error||profileError}{profileError&&<button type="button" onClick={onRetryProfile} className="account-secondary-action">Reintentar</button>}</p>}
      <div className="share-export-actions">{videoMode?<><button type="button" className="share-primary" disabled={pending||recording||!preview} onClick={video?shareVideo:buildVideo}><UiIcon name={video?'share':'play'} tone="inherit"/>{recording?'Creando vídeo…':video?'Compartir vídeo':'Crear vídeo'}</button>{video&&<button type="button" className="share-video-download" onClick={downloadVideo}><UiIcon name="download"/>Descargar {video.extension.toUpperCase()}</button>}</>:<button type="button" className="share-primary" disabled={pending||!preview} onClick={share}><UiIcon name="share" tone="inherit"/>Compartir imagen</button>}<button type="button" disabled={pending||!preview} onClick={download}><UiIcon name="download" tone="inherit"/>Descargar PNG</button><button type="button" disabled={pending||!preview} onClick={copy}><UiIcon name="copy" tone="inherit"/>Copiar imagen</button><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(link);setNotice('Enlace copiado.');}catch{setNotice(link);}}}><UiIcon name="link" tone="inherit"/>Copiar enlace</button></div>
      {notice&&<p className="share-notice" role="status">{notice}</p>}
      <p className="share-studio-privacy">Tú eliges dónde publicarla. No publicamos nada automáticamente.</p>
    </div></div>
  </section></div>,document.body);
}
