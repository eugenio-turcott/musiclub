import {RELEASE_XP_RULES,XP_CONFIG} from '../utils/xpConfig.mjs';
import {UiIcon} from './UiIcon';
import styles from './XPRules.module.css';

const formats=[['disc','#c6a7ff'],['music','#67dfe0'],['layers','#f195cf'],['film','#f3c878'],['mic','#a4ddaf'],['notes','#a7baff']];
export function XPRules(){
 return <section aria-label="Distribución de XP" className={styles.rules}>
  <header className={styles.heading}><span><UiIcon name="sparkles" tone="inherit"/>CADA RESEÑA CUENTA</span><small>XP en puntos enteros</small></header>
  <div className={styles.formats}>{RELEASE_XP_RULES.map((r,i)=><article key={r.type} style={{'--xp-accent':formats[i][1]}}><span className={styles.disc}><UiIcon name={formats[i][0]} tone="inherit"/></span><div><strong>+{r.xp}<small>XP</small></strong><p>{r.label}</p></div></article>)}</div>
  <div className={styles.bonuses}>{[
   ['clock',`+${XP_CONFIG.TRACK_MINUTE} XP`,'por minuto','Pistas únicas con duración verificada. Redondeamos el total al entero más cercano.'],
   ['message',`+${XP_CONFIG.REVIEW_COMMENT_BONUS} XP`,'por comentario','Una vez por reseña publicada, aunque la edites.'],
   ['crown',`+${XP_CONFIG.RECORD_CROWN_BONUS} XP`,'por récord','Por formato, constancia y detalle. Los empates comparten corona.'],
   ['brush','Pintudisco','por portada','Suma la XP base del nivel y del modo. Multiplica el total por tu porcentaje de parecido.']
  ].map(([icon,value,label,desc])=><article key={icon}><UiIcon name={icon} tone="inherit"/><div><strong>{value} <span>{label}</span></strong><p>{desc}</p></div></article>)}</div>
  <details className={styles.details}><summary>Tu historial también cuenta <UiIcon name="arrowDown" tone="inherit"/></summary><p>Recalculamos todas tus reseñas publicadas. Importar desde RYM no da XP; completar y publicar la reseña sí. Cada grabación suma duración una sola vez. Las duraciones pendientes aportarán XP cuando se confirmen; no se estiman. Son pistas calificadas, no escucha comprobada. Cada corona aporta su bono mientras la conserves.</p></details>
 </section>;
}
