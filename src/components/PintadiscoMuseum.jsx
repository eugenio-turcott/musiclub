'use client';

import Link from 'next/link';
import {useRef,useState} from 'react';
import {UiIcon} from './UiIcon';
import {drawingModeLabel} from '../utils/pintadiscoDrawingDraft.mjs';
import styles from './PintadiscoMuseum.module.css';

const numbers = new Intl.NumberFormat('es-MX');
const nextRoom = index => `/pintadisco/museo?sala=${index+1}`;

export function PintadiscoMuseum({gallery,room}) {
  const [position,setPosition] = useState(0);
  const touchStart = useRef(null);
  const works = gallery?.releases || [];
  const exhibit = works[position];

  function move(step) {
    setPosition(current=>Math.max(0,Math.min(works.length-1,current+step)));
  }

  return <main className={styles.museum}>
    <header className={styles.header}>
      <div>
        <Link href="/pintadisco" className={styles.back}><span aria-hidden="true">←</span> Volver a Pintadisco</Link>
        <h1>Museo de <em>Pintadisco</em></h1>
      </div>
      {gallery && <dl className={styles.totals} aria-label="Progreso del club">
        <div><dt>Partidas calificadas</dt><dd>{numbers.format(gallery.paintings)}</dd></div>
        <div><dt>Releases pintados</dt><dd>{numbers.format(gallery.releaseCount)}</dd></div>
      </dl>}
    </header>
    {exhibit ? <section className={styles.gallery} aria-label="Galería de dibujos de Pintadisco"
      onKeyDown={event=>{
        if (event.key==='ArrowLeft' || event.key==='ArrowRight') {
          event.preventDefault();move(event.key==='ArrowRight' ? 1 : -1);
        }
      }}>
      <div className={styles.scene}
        onTouchStart={event=>{touchStart.current=event.touches[0]?.clientX;}}
        onTouchEnd={event=>{
          const distance=event.changedTouches[0]?.clientX-touchStart.current;
          if (touchStart.current!=null && Math.abs(distance)>48) move(distance<0 ? 1 : -1);
          touchStart.current=null;
        }}>
        <div className={styles.floor} aria-hidden="true"/>
        <div className={styles.frames}>
          {works.map((drawing,index)=>{
            const offset=index-position;
            return <button type="button" className={styles.frame} key={drawing.id} data-active={!offset}
              aria-label={`${drawing.title} · ${drawing.member || 'Integrante de Musiclub'}`} aria-current={!offset ? 'true' : undefined} tabIndex={offset ? -1 : 0}
              aria-hidden={Math.abs(offset)>1 || undefined} onClick={()=>setPosition(index)}
              style={{'--offset':offset,'--depth':Math.abs(offset)}}>
              <img src={drawing.drawing} alt={`Dibujo de ${drawing.title}`} width={360} height={360}
                decoding="async" loading={Math.abs(offset)>1 ? 'lazy' : 'eager'}/>
            </button>;
          })}
        </div>
      </div>
      <div className={styles.plaque}>
        <button type="button" aria-label="Dibujo anterior" disabled={position===0} onClick={()=>move(-1)}>←</button>
        <div aria-live="polite" className={styles.caption}>
          <h2>{exhibit.title}</h2><p>{exhibit.artist}</p>
          <span>Dibujo de {exhibit.member || 'un integrante de Musiclub'}</span>
          <div className={styles.drawingGrade}>
            <strong>{exhibit.score}<small>/100</small></strong><span>{drawingModeLabel(exhibit.mode,exhibit.ruleset)}</span>
          </div>
        </div>
        <button type="button" aria-label="Siguiente dibujo" disabled={position===works.length-1} onClick={()=>move(1)}>→</button>
      </div>
      <div className={styles.actions}>
        <span>{position+1} / {works.length}</span>
        {exhibit.path && <Link href={exhibit.path}>Ver release <UiIcon name="arrow" size={16}/></Link>}
      </div>
      {gallery.roomCount>1 && <nav className={styles.rooms} aria-label="Salas del museo">
        {room>0 && <Link href={nextRoom(room-1)}>Sala anterior</Link>}
        <span>Sala {room+1} de {gallery.roomCount}</span>
        {room+1<gallery.roomCount && <Link href={nextRoom(room+1)}>Siguiente sala</Link>}
      </nav>}
    </section> : <section className={styles.empty}>
      <UiIcon name="disc" size={54}/>
      <p>{gallery?'La sala espera su primer dibujo. Puedes exhibir el tuyo desde Mi Perfil.':'No pudimos abrir el museo en este momento.'}</p>
      {gallery ? <Link href="/profile?tab=pintadisco#mis-partidas-pintadisco">Ver mis dibujos</Link> : <a href={nextRoom(room)}>Reintentar</a>}
    </section>}
  </main>;
}
