'use client';
import {displayScore} from '../utils/displayScore.mjs';

import {UiIcon} from './UiIcon';
import {GenreArtwork} from './GenreArtwork';
import {annualClubMonths} from '../utils/annualPresentation.mjs';
import {annualMetricDetails,annualMilestones} from '../utils/annualInsights.mjs';
import styles from './AnnualActivity.module.css';
const number=n=>Number(n||0).toLocaleString('es-MX');
const months=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
function Metric({icon,value,label,detail}){return <div className={styles.metric}><UiIcon name={icon} size={34}/><strong>{value??'—'}</strong><span>{label}</span>{detail&&<small>{detail}</small>}</div>;}
function PersonalXP({stats}){
 const xp=stats.clubXP;
 return <section className={styles.panel} aria-label="Mi XP de actividad"><h3><UiIcon name="bolt"/>Tus puntos, completos.</h3>{xp&&<><p>Tu puntuación actual del club, igual que en tu perfil y el Leaderboard.</p><strong className={styles.xpTotal}>{number(xp.total)} <small>XP totales</small></strong><div className={styles.xp}>{[['review','Actividad','activity'],['award','Insignias','badges'],['crown','Récords','records'],['gramophone','Grammy','grammys'],['brush','Pintadisco','pintudisco']].map(([icon,label,key])=><div key={key}><UiIcon name={icon}/><span>{label}</span><strong>{number(xp[key])} XP</strong></div>)}</div></>}<details className={styles.annualXP} open={!xp}><summary>{number(stats.activityXP)} XP de actividad en 2026 <UiIcon name="arrowDown" size={18}/></summary><p>Subtotal del año por formato de reseña, comentarios y minutos únicos calificados. Las insignias, récords y premios se incluyen en el total del club.</p><div className={styles.xp}>{[['review','Reseñas','reviews'],['chat','Comentarios','comments'],['clock','Minutos calificados','tracks']].map(([icon,label,key])=><div key={key}><UiIcon name={icon}/><span>{label}</span><strong>{number(stats.xpBreakdown?.[key])} XP</strong></div>)}</div></details><div className={styles.caption}><UiIcon name="flame"/><strong>{stats.longestStreak}</strong> días de mejor racha</div></section>;
}
export function AnnualActivity({stats,personal=false}){
  if(!stats)return null;
  const details=personal?annualMetricDetails(stats):{},milestones=personal?annualMilestones(stats):[];
  const displayMonths=annualClubMonths(stats.months),peak=Math.max(1,...displayMonths.map(m=>m.count)),peakMonth=[...displayMonths].sort((a,b)=>b.count-a.count)[0],total=(stats.scoreDistribution||[]).reduce((n,b)=>n+b.count,0);
  return <div className={styles.activity} data-personal={personal} data-annual-icons={personal?'light':'dark'} aria-label={personal?'Más estadísticas de mi 2026':'Más estadísticas del club'}>
    <div className={styles.metrics}>
      <Metric icon="music" value={number(stats.trackCount)} label="tracks calificados" detail={details.tracks}/>
      <Metric icon="chat" value={number(stats.commentCount)} label="reseñas con comentario" detail={details.comments}/>
      <Metric icon="star" value={displayScore(stats.meanScore?.toFixed(2))} label="nota media ponderada" detail={details.score}/>
      <Metric icon="headphones" value={number(stats.genreCount)} label="géneros explorados" detail={details.genres}/>
      <Metric icon="calendar" value={number(stats.activeDays)} label="días con reseñas" detail={details.days}/>
      <Metric icon="sparkles" value={number(stats.perfectCount)} label="notas ponderadas de 10" detail={details.perfect}/>
    </div>
    {milestones.length>0&&<div className={styles.milestones} aria-label="Lo que construiste este año">{milestones.map(item=><article key={item.title}><UiIcon name={item.icon} size={32}/><div><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div>}
    <div className={styles.panels}>
      <section className={styles.panel} aria-label={personal?'Mi actividad por mes':'Actividad del club por mes'}><h3><UiIcon name="chart"/>El año, mes a mes.</h3><p>{peakMonth?.count?<><strong>{months[peakMonth.month-1]}</strong> fue el mes con más reseñas: {number(peakMonth.count)}.</>:'Las reseñas de cada mes aparecerán aquí.'}</p><div className={styles.months} data-activity-months role="img" aria-label={displayMonths.map(m=>`${months[m.month-1]}: ${m.count} reseñas`).join(', ')}>{displayMonths.map(m=><div key={m.month}><b>{m.count||''}</b><i style={{'--bar':`${m.count/peak*100}%`}}/><span>{months[m.month-1]}</span></div>)}</div></section>
      <section className={styles.panel} aria-label={personal?'Distribución de mis notas':'Distribución de notas del club'}><h3><UiIcon name="sliders"/>Las notas del año.</h3><p>Promedios ponderados de las reseñas.</p><div className={styles.distribution}>{(stats.scoreDistribution||[]).map(b=><div key={b.label}><strong>{b.label}</strong><span><i style={{width:`${total?b.count/total*100:0}%`}}/></span><b>{number(b.count)}</b></div>)}</div><div className={styles.caption}><UiIcon name="star"/>Mediana <strong>{displayScore(stats.medianScore?.toFixed(2))||'—'}</strong><span>·</span>Tracks <strong>{displayScore(stats.trackMean?.toFixed(2))||'—'}/10</strong></div></section>
      {personal?<PersonalXP stats={stats}/>:<section className={styles.panel} aria-label="Géneros del club"><h3><UiIcon name="disc"/>Los géneros del club.</h3><p>Releases distintos reseñados en 2026.</p><div className={styles.genres}>{(stats.genres||[]).slice(0,4).map(g=><div key={g.name}><GenreArtwork genre={g.name} size={48}/><strong>{g.name}</strong><span>{number(g.count)}</span></div>)}</div><p className={styles.caption}>Un release puede pertenecer a varios géneros.</p></section>}
    </div>
    {personal&&<div className={styles.foot}><span><UiIcon name="review"/><strong>{number(stats.wordCount)}</strong> palabras en tus reseñas</span><span><UiIcon name="mic"/><strong>{number(stats.artistCount)}</strong> artistas</span><span><UiIcon name="heart"/>Primera reseña: <strong>{stats.firstDay||'—'}</strong></span></div>}
  </div>;
}
