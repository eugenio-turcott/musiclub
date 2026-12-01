'use client';
import {useId,useState} from 'react';
import {createPortal} from 'react-dom';
import {UiIcon} from './UiIcon';
import {useDialogFocus} from '../hooks/useDialogFocus';
import {badgePresentation,badgeText} from '../utils/badgeIcons.mjs';
import styles from './AchievementBadge.module.css';

export function BadgeArtwork({badge}){
 const b=badgePresentation(badge);
 return <span className="achievement-badge-artwork" aria-hidden="true" style={{color:b.ink}}>
  <span className="achievement-badge-emblem" data-badge-icon={b.icon}>
   {b.event?<><UiIcon name="gramophone" tone="inherit" data-badge-main="gramophone"/><span className="achievement-badge-event-mark"><UiIcon name={b.icon} tone="inherit"/></span></>:<UiIcon name={b.icon} tone="inherit"/>}
  </span>
  {b.numeral&&<span className="achievement-badge-numeral">{b.numeral}</span>}
 </span>;
}

// A single interaction and artwork for profiles, guides, rankings and events.
export function AchievementBadge({badge,compact=false,className=''}){
 const b=badgePresentation(badge),[open,setOpen]=useState(false),id=useId();
 const dialog=useDialogFocus(open,()=>setOpen(false)),progress=b.progressInfo;
 return <>
  <button type="button" data-achievement-badge={b.id||b.name} data-badge-tier={b.numeral||undefined}
   data-event-edition={b.event?b.material:undefined} aria-label={`${b.name}${b.rank?' — '+b.rank:''}. Ver detalles`}
   aria-haspopup="dialog" aria-expanded={open} aria-controls={open?id:undefined}
   onClick={e=>{e.preventDefault();e.stopPropagation();setOpen(true);}}
   onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')e.stopPropagation();}}
   className={`achievement-badge ${compact?'achievement-badge-compact':''} bg-linear-to-br ${b.color} ${className}`}>
   <BadgeArtwork badge={b}/>
  </button>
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
