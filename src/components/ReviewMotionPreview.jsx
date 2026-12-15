'use client';
import {useEffect,useRef,useState} from 'react';
import {prepareReviewScene} from '../utils/socialCards';
import {playReviewScene} from '../utils/reviewVideo';

export function ReviewMotionPreview({payload,onFinish}) {
 const ref=useRef(null),[stage,setStage]=useState('Preparando animación…');
 useEffect(()=>{
  const controller=new AbortController();
  prepareReviewScene(JSON.parse(payload)).then(scene=>{
   if(controller.signal.aborted)return;
   return playReviewScene(scene,{canvas:ref.current,signal:controller.signal,onProgress:({stage})=>setStage(stage)});
  }).then(()=>{if(!controller.signal.aborted)onFinish();}).catch(error=>{if(!controller.signal.aborted){setStage(error.message);onFinish();}});
  return()=>controller.abort();
 },[payload,onFinish]);
 return <><canvas ref={ref} aria-label="Vista previa animada de tu reseña"/><span className="share-motion-stage" role="status">{stage}</span></>;
}
