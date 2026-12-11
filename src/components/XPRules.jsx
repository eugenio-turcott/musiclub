import {RELEASE_XP_RULES,XP_CONFIG} from '../utils/xpConfig.mjs';
import {UiIcon} from './UiIcon';

export function XPRules(){
 return <div aria-label="Distribución de XP" className="space-y-3">
  <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">{RELEASE_XP_RULES.map(r=><div key={r.type} className="rounded-xl bg-black/30 border border-white/10 p-3"><strong className="text-lg font-black text-amber-300">+{r.xp} <small>XP</small></strong><p className="text-xs text-slate-200 mt-1">{r.label}</p></div>)}</div>
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">{[['clock',`+${XP_CONFIG.TRACK_MINUTE} XP por minuto`,'De pistas calificadas con duración conocida. Incluye fracciones; cada grabación cuenta una vez.'],['message',`+${XP_CONFIG.REVIEW_COMMENT_BONUS} XP por comentario`,'Una vez por reseña publicada, aunque después la edites.'],['crown',`+${XP_CONFIG.RECORD_CROWN_BONUS} XP por récord`,'Mientras conserves cada corona. Los empates comparten el reconocimiento.']].map(([icon,title,desc])=><div key={icon} className="rounded-xl bg-black/30 border border-white/10 p-3"><UiIcon name={icon} size={24}/><b className="block text-sm text-white mt-2">{title}</b><p className="text-xs text-slate-400 mt-1 leading-relaxed">{desc}</p></div>)}</div>
  <p className="text-xs text-slate-400 leading-relaxed">Se recalcula todo el historial publicado. Importar desde RYM no da XP; completar y publicar la reseña sí. Las duraciones pendientes no se estiman: aportan XP cuando se confirman. Los minutos reflejan pistas calificadas, no escucha comprobada.</p>
 </div>;
}
