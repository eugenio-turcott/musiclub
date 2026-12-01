'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {UiIcon} from './UiIcon';
import {useDialogFocus} from '../hooks/useDialogFocus';
import {badgePresentation,badgeText} from '../utils/badgeIcons.mjs';
import {badgeGlyph} from '../utils/badgeArtwork.mjs';
import artwork from '../utils/interfaceArtwork.cjs';
import styles from './AchievementBadge.module.css';

export function BadgeArtwork({badge}){
 const b=badgePresentation(badge),glyph=badgeGlyph(b);
 return <span className="achievement-badge-artwork" aria-hidden="true" style={{color:b.ink}}>
  <span className="achievement-badge-emblem" data-badge-icon={b.icon}>
   <svg className="ui-icon" data-ui-icon={b.event?'gramophone':b.icon} data-badge-main={b.event?'gramophone':undefined} viewBox={glyph.viewBox.join(' ')} fill="none" stroke="currentColor" strokeWidth={artwork.ICON_STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><g dangerouslySetInnerHTML={{__html:glyph.body}}/></svg>
  </span>
  {b.numeral&&<span className="achievement-badge-numeral">{b.numeral}</span>}
 </span>;
}

// A single interaction and artwork for profiles, guides, rankings and events.
export function AchievementBadge({badge,compact=false,className=''}){
 const b=badgePresentation(badge),[open,setOpen]=useState(false),[hint,setHint]=useState(null),button=useRef(null),id=useId();
 const dialog=useDialogFocus(open,()=>setOpen(false)),progress=b.progressInfo;
 const showHint=()=>{if(open)return;window.dispatchEvent(new Event('musiclub:badge-tooltip'));const r=button.current.getBoundingClientRect();setHint({left:Math.max(118,Math.min(innerWidth-118,r.left+r.width/2)),top:r.top>84?r.top-12:r.bottom+12,above:r.top>84});};
 useEffect(()=>{if(!hint)return;const hide=()=>setHint(null);window.addEventListener('musiclub:badge-tooltip',hide);window.addEventListener('scroll',hide,true);window.addEventListener('resize',hide);return()=>{window.removeEventListener('musiclub:badge-tooltip',hide);window.removeEventListener('scroll',hide,true);window.removeEventListener('resize',hide);};},[hint]);
 return <>
  <button ref={button} type="button" data-achievement-badge={b.id||b.name} data-badge-tier={b.numeral||undefined}
   data-event-edition={b.event?b.material:undefined} aria-label={`${b.name}${b.rank?' — '+b.rank:''}. Ver detalles`}
   aria-haspopup="dialog" aria-expanded={open} aria-controls={open?id:undefined}
   aria-describedby={hint?id+'-hint':undefined} onMouseEnter={showHint} onMouseLeave={()=>setHint(null)} onFocus={showHint} onBlur={()=>setHint(null)}
   onClick={e=>{e.preventDefault();e.stopPropagation();setHint(null);setOpen(true);}}
   onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')e.stopPropagation();if(e.key==='Escape'&&hint)setHint(null);}}
   className={`achievement-badge ${compact?'achievement-badge-compact':''} bg-linear-to-br ${b.color} ${className}`}>
   <BadgeArtwork badge={b}/>
  </button>
  {hint&&!open&&createPortal(<div id={id+'-hint'} role="tooltip" className={styles.tooltip} data-above={hint.above} style={{left:hint.left,top:hint.top}}><strong>{b.name}</strong>{b.rank&&<span>{b.rank}</span>}</div>,document.body)}
  {open&&createPortal(<div className={styles.backdrop} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')e.stopPropagation();}} onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget)setOpen(false);}}>
   <section id={id} ref={dialog} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={id+'-title'}>
    <button type="button" className={styles.close} aria-label="Cerrar detalles de la insignia" onClick={()=>setOpen(false)}><UiIcon name="close" tone="inherit"/></button>
    <div className={`${styles.preview} achievement-badge bg-linear-to-br ${b.color}`}><BadgeArtwork badge={b}/></div>
    <p className={styles.eyebrow}>{b.event?'GRAMMY 2027':b.record?'RÉCORD DEL CLUB':'INSIGNIA MUSICLUB'}</p>
    <h2 id={id+'-title'}>{b.name}</h2>
    {b.rank&&<p className={styles.rank}>{b.rank}</p>}
    <p className={styles.requirement}>{b.requirement}</p>
    {b.xp>0&&<p className={styles.xp}><UiIcon name="sparkles" tone="inherit"/>+{b.xp.toLocaleString('es-MX')} XP <span>{b.record?'mientras conservas el récord':'al desbloquear este nivel'}</span></p>}
    {b.event&&<p className={styles.note}>Edición del evento. Conservas la insignia más alta de cada familia; la XP se acredita por tus predicciones acertadas.</p>}
    {progress&&<div className={styles.progress}><strong>{Number(progress.currentValue||0).toLocaleString('es-MX')} <span>{progress.categoryName}</span></strong><div role="progressbar" aria-label="Progreso al siguiente nivel" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress.progressPercent||0)}><i style={{width:Math.max(0,Math.min(100,progress.progressPercent||0))+'%'}}/></div><p>{progress.nextTier?`${Number(Math.max(0,progress.nextTier.req-progress.currentValue)).toLocaleString('es-MX')} para ${badgeText(progress.nextTier.name)}`:'Último nivel desbloqueado'}</p></div>}
   </section>
  </div>,document.body)}
 </>;
}
