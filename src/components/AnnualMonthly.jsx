'use client';
import Link from 'next/link';
import {CoverImage} from './CoverImage';
import {UiIcon} from './UiIcon';
import {AnnualKineticText} from './AnnualMoments';
import styles from './AnnualMonthly.module.css';
const months=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
export function AnnualMonthly({monthly=[]}){
 return <section id="meses" data-annual-scene data-chapter="panorama" data-annual-icons="light" className={styles.calendar}><header><p><UiIcon name="calendarGrid" size={34}/>EL AÑO, MES A MES</p><h2><AnnualKineticText>Doce meses de música.</AnnualKineticText></h2><p>Una parada editorial por mes, con su fecha de lanzamiento verificada. Diciembre cierra con NITROUS.</p></header><div className={styles.quarters}>{Array.from({length:4},(_,q)=><section key={q} className={styles.quarter} aria-label={`Trimestre ${q+1}`}><h3><b>0{q+1}</b><span>{months[q*3]} — {months[q*3+2]}</span></h3><div>{months.slice(q*3,q*3+3).map((name,j)=>{const n=q*3+j+1,r=monthly.find(m=>m.month===n)?.release;return <article key={name} data-month={n}><span>{name}</span>{r?<Link href={r.catalogPath} aria-label={`${name}: ${r.title}, ${r.artist}`}><CoverImage src={r.cover} alt={`Portada de ${r.title}`} sizes="(max-width:760px) 26vw,180px"/><strong>{r.title}</strong><small>{r.artist}</small></Link>:<p>Por descubrir</p>}</article>;})}</div></section>)}</div></section>;
}
