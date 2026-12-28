'use client';

import {useEffect,useState} from 'react';
import {authenticatedFetch} from '../services/authenticatedFetch';
import {ANNUAL_SOUNDTRACK_API,ANNUAL_SOUNDTRACK_CHANGED,defaultAnnualTracks,MAX_ANNUAL_AUDIO_BYTES,MAX_ANNUAL_TRACKS} from '../utils/annualSoundtrackConfig.mjs';
import {UiIcon} from './UiIcon';
import styles from './AnnualSoundtrackAdmin.module.css';

async function readResponse(response){
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||'No pudimos actualizar la música del recorrido.');
  return data;
}

export function AnnualSoundtrackAdmin(){
  const [saved,setSaved]=useState(null),[tracks,setTracks]=useState([]),[busy,setBusy]=useState(''),[message,setMessage]=useState(null);
  useEffect(()=>{
    const controller=new AbortController();
    fetch(ANNUAL_SOUNDTRACK_API,{signal:controller.signal,cache:'no-store'}).then(readResponse).then(data=>{
      if(!controller.signal.aborted){setSaved(data);setTracks(data.tracks);}
    }).catch(error=>{if(!controller.signal.aborted)setMessage({text:error.message,error:true});});
    return()=>controller.abort();
  },[]);

  const dirty=Boolean(saved&&JSON.stringify(saved.tracks)!==JSON.stringify(tracks));
  const available=MAX_ANNUAL_TRACKS-tracks.length;
  const missingDefaults=defaultAnnualTracks.filter(track=>!tracks.some(item=>item.id===track.id));
  const updateTrack=(id,key,value)=>setTracks(items=>items.map(track=>track.id===id?{...track,[key]:value}:track));

  async function upload(event){
    const files=Array.from(event.currentTarget.files||[]);
    event.currentTarget.value='';
    if(!files.length||busy)return;
    if(files.length>available){setMessage({text:`Puedes añadir hasta ${available} pistas más.`,error:true});return;}
    if(files.some(file=>file.size>MAX_ANNUAL_AUDIO_BYTES)){setMessage({text:'Cada MP3 puede pesar hasta 20 MB.',error:true});return;}
    setBusy('upload');setMessage(null);
    try{
      for(const file of files){
        const body=new FormData();body.append('file',file);
        const {track}=await readResponse(await authenticatedFetch(ANNUAL_SOUNDTRACK_API,{method:'POST',body}));
        setTracks(items=>[...items,track]);
      }
      setMessage({text:'Guarda los cambios para usar las nuevas pistas.'});
    }catch(error){setMessage({text:error.message,error:true});}
    finally{setBusy('');}
  }

  async function save(){
    setBusy('save');setMessage(null);
    try{
      const data=await readResponse(await authenticatedFetch(ANNUAL_SOUNDTRACK_API,{
        method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({version:saved.version,tracks}),
      }));
      setSaved(data);setTracks(data.tracks);setMessage({text:'Música del recorrido actualizada.'});
      window.dispatchEvent(new CustomEvent(ANNUAL_SOUNDTRACK_CHANGED,{detail:data.tracks}));
    }catch(error){setMessage({text:error.message,error:true});}
    finally{setBusy('');}
  }

  return <section className={styles.soundtrack} aria-labelledby="annual-soundtrack-title">
    <header><h2 id="annual-soundtrack-title"><UiIcon name="headphones"/> Música del recorrido</h2><span>{tracks.length}/{MAX_ANNUAL_TRACKS}</span></header>
    {saved&&<>
      {tracks.length?<ul>{tracks.map(track=>{
        const editable=!defaultAnnualTracks.some(item=>item.id===track.id);
        return <li key={track.id}>
          {editable?<div className={styles.metadata}>
            <input aria-label="Título de la pista" value={track.title} maxLength={120} onChange={event=>updateTrack(track.id,'title',event.target.value)} disabled={Boolean(busy)}/>
            <input aria-label="Artista de la pista" placeholder="Artista" value={track.artist} maxLength={100} onChange={event=>updateTrack(track.id,'artist',event.target.value)} disabled={Boolean(busy)}/>
          </div>:<span><strong>{track.title}</strong><small>{track.artist}</small></span>}
          <button type="button" onClick={()=>setTracks(items=>items.filter(item=>item.id!==track.id))} aria-label={`Quitar ${track.title||'pista'}`} disabled={Boolean(busy)}><UiIcon name="close" size={17}/></button>
        </li>;
      })}</ul>:<p>El recorrido quedará sin música si guardas la lista vacía.</p>}
      {missingDefaults.length>0&&available>0&&<select aria-label="Recuperar una pista original" value="" disabled={Boolean(busy)} onChange={event=>{
        const track=missingDefaults.find(item=>item.id===event.target.value);
        if(track)setTracks(items=>[...items,track]);
      }}><option value="">Recuperar una pista original</option>{missingDefaults.map(track=><option key={track.id} value={track.id}>{track.title}</option>)}</select>}
      <div className={styles.actions}>
        <label data-disabled={!available||Boolean(busy)}>
          <input type="file" accept=".mp3,audio/mpeg" multiple disabled={!available||Boolean(busy)} onChange={upload}/>
          <UiIcon name="plus" size={17}/>{busy==='upload'?'Subiendo archivos…':'Añadir MP3'}
        </label>
        <button type="button" disabled={!dirty||Boolean(busy)||tracks.some(track=>!track.title.trim())} onClick={save}>{busy==='save'?'Guardando…':'Guardar música'}</button>
      </div>
    </>}
    {!saved&&!message&&<p role="status">Cargando la música…</p>}
    {message&&<p role={message.error?'alert':'status'} data-error={message.error}>{message.text}</p>}
  </section>;
}
