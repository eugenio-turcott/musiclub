'use client';
import {Children,cloneElement,useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import Link from 'next/link';
import {UiIcon} from './UiIcon';
import {useDialogFocus} from '../hooks/useDialogFocus';
import {ANNUAL_ART as pieces} from '../data/annual2026Art.mjs';
import styles from '../views/AnnualPage.module.css';

// Each release belongs to one column. Only decorative runs repeat for the loop.
const columns=count=>Array.from({length:count},(_,column)=>pieces.map((_,i)=>i).filter(i=>i%count===column));
function ArtDetail({index,onClose,onSelect}){
  const ref=useDialogFocus(true,onClose),piece=pieces[index];
  return createPortal(<div className={styles.artLightbox} onClick={e=>{if(e.target===e.currentTarget)onClose();}}><section ref={ref} role="dialog" aria-modal="true" data-annual-icons="dark" aria-label="Ilustraciones de Musiclub 2026"><div className={styles.artLightboxTools}><span>Musiclub · Edición 2026</span><a href={piece.download} download={`${piece.id}-musiclub-2026.png`} aria-label="Descargar ilustración PNG"><UiIcon name="download"/></a><button type="button" onClick={onClose} aria-label="Cerrar ilustración"><UiIcon name="close"/></button></div><img src={piece.detailSrc} alt={piece.description} width="1200" height="1200"/><div className={styles.artLightboxFoot}><button type="button" aria-label="Ilustración anterior" onClick={()=>onSelect((index+pieces.length-1)%pieces.length)}><UiIcon name="arrowLeft"/></button><p><Link href={piece.catalogPath}><strong>{piece.title}</strong></Link><span>{piece.artist}</span></p><button type="button" aria-label="Siguiente ilustración" onClick={()=>onSelect((index+1)%pieces.length)}><UiIcon name="arrow"/></button></div></section></div>,document.body);
}
export function AnnualArtOpening({next='adelanto',children,loading=false}){
  const [selected,setSelected]=useState(null);
  const [columnCount,setColumnCount]=useState(4);
  const [copies,setCopies]=useState([2,2,2,2]);
  const [nativeOpening,setNativeOpening]=useState(false);
  const ref=useRef(null);
  useEffect(()=>{
    const phone=matchMedia('(max-width:760px)');
    const update=()=>{setNativeOpening(phone.matches);setColumnCount(phone.matches?3:Math.max(4,Math.ceil((document.documentElement.clientWidth-24)/320)));};
    update();window.addEventListener('resize',update,{passive:true});
    return()=>window.removeEventListener('resize',update);
  },[]);
  useEffect(()=>{
    const scene=ref.current,bands=[...scene.querySelectorAll('[data-art-band]')];
    // Measure the vertical run, including its final gap, for a seamless join.
    // Tall windows get enough decorative runs without requesting more artworks.
    const measure=()=>{
      const height=scene.querySelector('[data-opening-bands]').clientHeight;
      const next=bands.map(band=>Math.max(2,Math.ceil(height/Math.max(1,band.querySelector('[data-art-run]').scrollHeight))+1));
      setCopies(previous=>next.every((count,i)=>count===previous[i])?previous:next);
    };
    const visible=new IntersectionObserver(entries=>{scene.dataset.artVisible=String(entries[0].isIntersecting);},{root:scene.closest('main'),rootMargin:'80px'});visible.observe(scene.querySelector('[data-opening-bands]')||scene);
    const resize=new ResizeObserver(measure);resize.observe(scene);
    bands.forEach(band=>resize.observe(band.querySelector('[data-art-run]')));measure();
    return()=>{resize.disconnect();visible.disconnect();};
  },[columnCount]);
  useEffect(()=>{
    const scene=ref.current,scroller=scene?.closest('main');
    if(!children||!scroller)return;
    const content=scene.querySelector('[data-opening-content]'),bands=scene.querySelector('[data-opening-bands]'),cue=scene.querySelector('[data-opening-cue]');
    const intro=scene.querySelector('[data-opening-panel="intro"]'),year=scene.querySelector('[data-opening-panel="year"]');
    let frame=0;
    if(nativeOpening){
      content.style.visibility='visible';content.inert=false;content.setAttribute('aria-hidden','false');
      bands.inert=false;bands.setAttribute('aria-hidden','false');
      for(const panel of [intro,year])if(panel){panel.inert=false;panel.setAttribute('aria-hidden','false');}
      delete scroller.dataset.openingStory;
      cue.tabIndex=0;cue.style.pointerEvents='auto';
      // Replace the SSR scroll anchors with their real mobile panels before
      // restoring a direct chapter link (including the return from Google).
      const id=window.location.hash.slice(1);
      if(['adelanto','tu-2026'].includes(id)){
        const restored=requestAnimationFrame(()=>scene.querySelector(`#${id}`)?.scrollIntoView({behavior:'instant',block:'start'}));
        return()=>cancelAnimationFrame(restored);
      }
      return;
    }
    const draw=()=>{
      frame=0;
      const offset=scroller.scrollTop-scene.offsetTop,height=scroller.clientHeight;
      const progress=Math.max(0,Math.min(1,offset/(height*.92)));
      const yearProgress=Math.max(0,Math.min(1,(offset/height-1.15)/.85));
      scene.style.setProperty('--opening-progress',String(progress));
      scene.style.setProperty('--year-progress',String(yearProgress));
      content.style.visibility=progress>.12?'visible':'hidden';
      scroller.dataset.openingStory=String(offset<scene.offsetHeight-height-1);
      content.inert=progress<.35;content.setAttribute('aria-hidden',String(progress<.35));
      bands.inert=progress>=.35;bands.setAttribute('aria-hidden',String(progress>=.35));
      if(intro){intro.inert=progress<.35||yearProgress>=.5;intro.setAttribute('aria-hidden',String(intro.inert));}
      if(year){year.inert=yearProgress<.5;year.setAttribute('aria-hidden',String(year.inert));}
      // Keep an activated anchor in the document while native smooth scrolling
      // finishes. Making the focused cue inert cancels the scroll in some browsers.
      cue.tabIndex=progress===1?-1:0;cue.style.pointerEvents=progress===1?'none':'auto';
    };
    const update=()=>{if(!frame)frame=requestAnimationFrame(draw);};
    const resize=new ResizeObserver(update);resize.observe(scroller);
    scroller.addEventListener('scroll',update,{passive:true});draw();
    return()=>{cancelAnimationFrame(frame);resize.disconnect();scroller.removeEventListener('scroll',update);delete scroller.dataset.openingStory;};
  },[Boolean(children),nativeOpening]);
  return <section ref={ref} id="inicio" data-annual-scene data-annual-reveal data-opening-sequence={children?true:undefined} className={`${styles.artOpening} ${children?styles.artSequence:''}`} aria-label="Mural artístico de Musiclub 2026" data-gallery-open={selected!==null}>
    <h1 className={styles.artAccessibleTitle}>Musiclub 2026 · Nuestro año en música</h1>
    <div className={styles.artViewport}>
      <div className={styles.artBackground} data-opening-bands><div className={styles.artBands} style={{'--art-columns':columnCount}}>{columns(columnCount).map((row,c)=><div key={c} className={styles.artBand} data-art-band><div className={styles.artBandTrack} style={{'--art-copies':copies[c]||2}}>{Array.from({length:copies[c]||2},(_,copy)=><div key={copy} className={styles.artBandRun} data-art-run aria-hidden={copy>0?true:undefined}>{row.map((i,k)=>{const piece=pieces[i];return <button key={piece.id} type="button" className={styles.releaseArtTile} data-release-id={piece.id} tabIndex={copy>0?-1:0} aria-label={`Ver ilustración: ${piece.title}`} onClick={()=>setSelected(i)}><img src={piece.src} alt="" width="640" height="640" loading={copy===0&&k<5?'eager':'lazy'} draggable="false"/></button>;})}</div>)}</div></div>)}</div></div>
      {loading&&<div className={styles.openingLoad} role="status"><span aria-hidden="true" className={styles.loadingVinyl}><img src="/musiclub_logo_corchea.png" alt="" width="40" height="40"/></span><strong>Cargando Musiclub 2026…</strong></div>}
      {next&&<a href={`#${next}`} data-opening-cue data-annual-icons="dark" className={styles.artContinue} aria-label={next==='adelanto'?'Continuar al adelanto':next==='bienvenida'?'Antes de comenzar':'Continuar a los releases'}><UiIcon name="arrowDown"/></a>}
      {children&&<div className={styles.artReveal} data-opening-content inert={!nativeOpening} aria-hidden={!nativeOpening}>{nativeOpening?Children.map(children,child=>{const intro=child.props['data-opening-panel']==='intro',id=intro?'adelanto':'tu-2026';return cloneElement(child,{id,'data-annual-scene':true,'data-chapter':id,'data-annual-icons':intro?'dark':'light',inert:false,'aria-hidden':false});}):children}</div>}
    </div>
    {children&&!nativeOpening&&<span id="adelanto" data-annual-scene data-chapter="adelanto" className={styles.artRevealAnchor} aria-hidden="true"/>}
    {children&&!nativeOpening&&<span id="tu-2026" data-annual-scene data-chapter="tu-2026" className={styles.yearRevealAnchor} aria-hidden="true"/>}
    {selected!==null&&<ArtDetail index={selected} onSelect={setSelected} onClose={()=>setSelected(null)}/>}
  </section>;
}
