export const GRAMMY_REWARD_RATES={normal:100,new:200,general:500};
export const GRAMMY_GOLD_PALETTE='from-amber-200 via-yellow-400 to-amber-500 text-amber-950';
export const GRAMMY_MATERIALS={
 Madera:{color:'from-amber-950 via-amber-800 to-orange-950 text-amber-100 border-amber-600/40',email:'#78350f',ink:'#fef3c7'},
 Bronce:{color:'from-amber-700 via-amber-600 to-amber-800 text-amber-100 border-amber-500/40',email:'#b45309',ink:'#fef3c7'},
 Plata:{color:'from-slate-400 via-slate-300 to-slate-500 text-slate-950 border-slate-300/50',email:'#cbd5e1',ink:'#020617'},
 Oro:{color:'from-amber-400 via-yellow-300 to-amber-500 text-amber-950 border-amber-300/60 font-black',email:'#facc15',ink:'#451a03'},
 Zafiro:{color:'from-blue-900 via-blue-600 to-indigo-900 text-blue-50 border-blue-300/60',email:'#1d4ed8',ink:'#eff6ff'},
 Esmeralda:{color:'from-emerald-900 via-emerald-700 to-teal-900 text-emerald-50 border-emerald-300/60',email:'#047857',ink:'#ecfdf5'},
 'Rubí':{color:'from-rose-900 via-rose-600 to-red-900 text-rose-50 border-rose-300/60',email:'#be123c',ink:'#fff1f2'},
 Diamante:{color:'from-cyan-400 via-sky-100 to-blue-300 text-slate-950 border-cyan-200/60 font-black',email:'#a5f3fc',ink:'#020617'},
};
export const GRAMMY_BADGE_FAMILIES=[
 {id:'hits',name:'Aciertos de la noche',description:'Madera, Bronce, Plata y Oro · Por tus predicciones acertadas.'},
 {id:'academy',name:'Instinto de la Academia',description:'Zafiro, Esmeralda, Rubí y Diamante · Por categorías nuevas y Campo General.'},
];
export const GRAMMY_BADGES=[
 {id:'grammy_2027_debut',name:'Primera escucha',material:'Madera',icon:'grammy-wood',goals:{correct_count:1},requirement:'Acierta al menos 1 predicción.'},
 {id:'grammy_2027_ear',name:'Buen oído',material:'Bronce',icon:'grammy-bronze',goals:{correct_count:10},requirement:'Acierta al menos 10 predicciones.'},
 {id:'grammy_2027_silver',name:'Afinación perfecta',material:'Plata',icon:'grammy-silver',goals:{correct_count:25},requirement:'Acierta al menos 25 predicciones.'},
 {id:'grammy_2027_gold',name:'Oído de oro',material:'Oro',icon:'grammy-gold',goals:{correct_count:50},requirement:'Acierta al menos 50 predicciones.'},
 {id:'grammy_2027_sapphire',name:'Radar de novedades',material:'Zafiro',icon:'grammy-sapphire',goals:{new_correct:1},requirement:'Acierta al menos 1 categoría nueva.'},
 {id:'grammy_2027_emerald',name:'Pulso de la Academia',material:'Esmeralda',icon:'grammy-emerald',goals:{general_correct:2},requirement:'Acierta al menos 2 categorías de Campo General.'},
 {id:'grammy_2027_ruby',name:'Instinto extraordinario',material:'Rubí',icon:'grammy-ruby',goals:{new_correct:1,general_correct:2},requirement:'Acierta al menos 1 categoría nueva y 2 de Campo General.'},
 {id:'grammy_2027_diamond',name:'La noche perfecta',material:'Diamante',icon:'grammy-diamond',goals:{new_correct:5,general_correct:6},requirement:'Acierta las 5 categorías nuevas y las 6 de Campo General.'},
].map((b,index)=>({...b,family:index<4?'hits':'academy',level:index%4+1,color:GRAMMY_MATERIALS[b.material].color,label:b.name,type:'event',edition:`Grammy 2027 · ${b.material}`,xp:0,desc:b.requirement}));
export function grammyRewardFor(category){return category?.priority===0?500:category?.isNew?200:100;}
export function grammyGamification(progress={}){
 const count=key=>Math.max(0,Math.trunc(Number(progress?.[key])||0));
 const summary={correct_count:count('correct_count'),normal_correct:count('normal_correct'),new_correct:count('new_correct'),general_correct:count('general_correct')};
 // Only the server's public award aggregate is supplied here, never a profile field or ballot count.
 const xp=summary.normal_correct*100+summary.new_correct*200+summary.general_correct*500;
 const badges=GRAMMY_BADGE_FAMILIES.flatMap(family=>{
  const earned=GRAMMY_BADGES.filter(b=>b.family===family.id&&Object.entries(b.goals).every(([metric,required])=>summary[metric]>=required));
  const highest=earned.at(-1);return highest?[highest]:[];
 });
 return {xp,summary,badges};
}
