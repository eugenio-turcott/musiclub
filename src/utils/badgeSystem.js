
import {displayScore} from './displayScore.mjs';
// src/utils/badgeSystem.js
import {GRAMMY_BADGES,grammyGamification} from './grammyRewards.mjs';
import {XP_CONFIG} from './xpConfig.mjs';
import {calculateActivityXP} from './activityXP.mjs';
export {XP_CONFIG};

/**
 * CONFIGURACIÓN DE PUNTOS BASE POR ACTIVIDAD (XP)
 */

/**
 * ESTILOS VISUALES POR NIVEL DE TIER
 */
export const TIER_STYLES = {
  tier_1: {
    badgeClass:
      'from-amber-700 via-amber-600 to-amber-800 text-amber-100 border-amber-500/40',
    borderClass: 'border-amber-700/50',
    glowClass: 'shadow-amber-900/30',
    tierRoman: 'I',
    tierName: 'Bronce',
  },
  tier_2: {
    badgeClass:
      'from-slate-400 via-slate-300 to-slate-500 text-slate-950 border-slate-300/50',
    borderClass: 'border-slate-400/50',
    glowClass: 'shadow-slate-400/30',
    tierRoman: 'II',
    tierName: 'Plata',
  },
  tier_3: {
    badgeClass:
      'from-amber-400 via-yellow-300 to-amber-500 text-amber-950 border-amber-300/60 font-black',
    borderClass: 'border-amber-400/60',
    glowClass: 'shadow-amber-400/40',
    tierRoman: 'III',
    tierName: 'Oro',
  },
  tier_4: {
    badgeClass:
      'from-cyan-400 via-teal-300 to-blue-500 text-cyan-950 border-cyan-300/60 font-black',
    borderClass: 'border-cyan-400/60',
    glowClass: 'shadow-cyan-400/40',
    tierRoman: 'IV',
    tierName: 'Platino',
  },
  tier_5: {
    badgeClass:
      'from-emerald-400 via-teal-300 to-cyan-500 text-emerald-950 border-emerald-300/60 font-black',
    borderClass: 'border-emerald-400/60',
    glowClass: 'shadow-emerald-400/40',
    tierRoman: 'V',
    tierName: 'Diamante',
  },
  tier_6: {
    badgeClass:
      'from-purple-500 via-fuchsia-400 to-pink-500 text-white border-fuchsia-300/70 font-black',
    borderClass: 'border-purple-500/70',
    glowClass: 'shadow-purple-500/50 shadow-lg',
    tierRoman: 'VI',
    tierName: 'Cósmico',
  },
  tier_7: {
    badgeClass:
      'from-rose-500 via-amber-300 to-yellow-400 text-slate-950 border-amber-200 font-black ring-2 ring-yellow-400/50',
    borderClass: 'border-amber-300',
    glowClass: 'shadow-amber-400/60 shadow-xl',
    tierRoman: 'VII',
    tierName: 'Leyenda',
  },
};

/**
 * CATÁLOGO DE INSIGNIAS DE PROGRESIÓN (MULTINIVEL)
 * NOTA: Cada insignia tiene un emoji totalmente único y sin repeticiones.
 */
export const PROGRESSION_BADGES = {
  tracks: {
    id: 'tracks',
    categoryName: 'Pistas al Detalle',
    icon: '🎚️',
    description:
      'Tracks individuales calificados minuciosamente canción por canción.',
    metricKey: 'total_tracks_rated',
    tiers: [
      {
        tier: 1,
        name: '🔬 Oyente Detallista',
        req: 25,
        xp: 50,
        color: 'from-cyan-600 to-teal-700 text-cyan-100',
      },
      {
        tier: 2,
        name: '🔍 Analista de Pistas',
        req: 75,
        xp: 100,
        color: 'from-orange-500 to-amber-600 text-white',
      },
      {
        tier: 3,
        name: '🎛️ Especialista en Tracks',
        req: 150,
        xp: 200,
        color: 'from-cyan-400 to-blue-500 text-cyan-950',
      },
      {
        tier: 4,
        name: '🧠 Cirujano Musical',
        req: 300,
        xp: 350,
        color: 'from-indigo-500 to-purple-600 text-white',
      },
      {
        tier: 5,
        name: '💎 Maestro del Detalle',
        req: 500,
        xp: 550,
        color: 'from-amber-400 to-yellow-500 text-amber-950 font-black',
      },
      {
        tier: 6,
        name: '🪐 Enciclopedia Sonora',
        req: 1000,
        xp: 850,
        color:
          'from-purple-600 via-fuchsia-500 to-pink-500 text-white font-black',
      },
    ],
  },
  reviews: {
    id: 'reviews',
    categoryName: 'Explorador Musical',
    icon: '🎧',
    description:
      'Cantidad acumulada de releases reseñados en el club.',
    metricKey: 'review_count',
    tiers: [
      {
        tier: 1,
        name: '🎧 Oyente Inicial',
        req: 5,
        xp: 50,
        color: 'from-slate-600 to-slate-700 text-slate-100',
      },
      {
        tier: 2,
        name: '🎵 Explorador Constante',
        req: 15,
        xp: 100,
        color: 'from-emerald-600 to-teal-700 text-emerald-100',
      },
      {
        tier: 3,
        name: '🎶 Crítico Frecuente',
        req: 30,
        xp: 200,
        color: 'from-amber-500 to-orange-600 text-amber-950',
      },
      {
        tier: 4,
        name: '📻 Devorador de Discos',
        req: 50,
        xp: 350,
        color: 'from-rose-500 to-red-600 text-white',
      },
      {
        tier: 5,
        name: '🎷 Entendido Musical',
        req: 100,
        xp: 550,
        color: 'from-purple-500 to-indigo-600 text-white',
      },
      {
        tier: 6,
        name: '🎼 Guardián del Catálogo',
        req: 200,
        xp: 850,
        color:
          'from-cyan-300 via-teal-300 to-emerald-400 text-slate-950 font-black',
      },
      {
        tier: 7,
        name: '🌌 Leyenda Melómana',
        req: 500,
        xp: 1300,
        color:
          'from-amber-300 via-yellow-400 to-orange-500 text-amber-950 font-black ring-1 ring-amber-300',
      },
    ],
  },
  comments: {
    id: 'comments',
    categoryName: 'Pluma Crítica',
    icon: '✍️',
    description: 'Reseñas enriquecidas con análisis y comentarios en texto.',
    metricKey: 'comments_count',
    tiers: [
      {
        tier: 1,
        name: '✍️ Primeros Apuntes',
        req: 2,
        xp: 50,
        color: 'from-blue-600 to-cyan-700 text-blue-100',
      },
      {
        tier: 2,
        name: '📝 Voz con Criterio',
        req: 10,
        xp: 100,
        color: 'from-indigo-500 to-blue-600 text-white',
      },
      {
        tier: 3,
        name: '📖 Cronista del Club',
        req: 25,
        xp: 200,
        color: 'from-blue-400 to-indigo-500 text-white',
      },
      {
        tier: 4,
        name: '🖋️ Ensayista Musical',
        req: 50,
        xp: 350,
        color: 'from-purple-500 to-indigo-600 text-white',
      },
      {
        tier: 5,
        name: '📜 Crítico Editorial',
        req: 100,
        xp: 550,
        color: 'from-amber-400 to-yellow-500 text-amber-950 font-black',
      },
      {
        tier: 6,
        name: '🏛️ Reseñista Consagrado',
        req: 250,
        xp: 850,
        color: 'from-purple-600 via-pink-500 to-rose-500 text-white font-black',
      },
    ],
  },
  tens: {
    id: 'tens',
    categoryName: 'Cazador del 10',
    icon: '💯',
    description:
      'Calificaciones perfectas (nota 10) otorgadas en evaluaciones completas.',
    metricKey: 'tens_count',
    tiers: [
      {
        tier: 1,
        name: '💯 Descubridor de Joyas',
        req: 1,
        xp: 50,
        color: 'from-pink-600 to-rose-700 text-pink-100',
      },
      {
        tier: 2,
        name: '🔟 Buscador de Excelencia',
        req: 5,
        xp: 100,
        color: 'from-rose-500 to-pink-600 text-white',
      },
      {
        tier: 3,
        name: '🥇 Guardián de Obras Maestras',
        req: 10,
        xp: 200,
        color: 'from-pink-400 to-rose-500 text-white font-bold',
      },
      {
        tier: 4,
        name: '🔥 Catador de Perfección',
        req: 25,
        xp: 350,
        color:
          'from-amber-400 via-rose-400 to-pink-500 text-slate-950 font-black',
      },
      {
        tier: 5,
        name: '✨ Consagrador del 10',
        req: 50,
        xp: 550,
        color:
          'from-cyan-300 via-pink-400 to-purple-500 text-slate-950 font-black',
      },
      {
        tier: 6,
        name: '🔮 Coleccionista Supremo',
        req: 100,
        xp: 850,
        color:
          'from-purple-600 via-fuchsia-500 to-rose-500 text-white font-black',
      },
    ],
  },
};

// Further goals retain every previously earned threshold and its XP.
Object.assign(TIER_STYLES, {
  tier_8:{badgeClass:'from-sky-400 via-indigo-400 to-violet-500 text-white',borderClass:'border-sky-300/40',glowClass:'shadow-sky-400/40',tierRoman:'VIII',tierName:'Astral'},
  tier_9:{badgeClass:'from-pink-400 via-rose-400 to-orange-300 text-slate-950',borderClass:'border-pink-300/40',glowClass:'shadow-pink-400/40',tierRoman:'IX',tierName:'Aurora'},
  tier_10:{badgeClass:'from-cyan-200 via-purple-200 to-pink-200 text-slate-950',borderClass:'border-cyan-200/50',glowClass:'shadow-purple-300/40',tierRoman:'X',tierName:'Eterno'},
});
const extendedTiers={
 tracks:[[7,2000,1300,'Atlas de Pistas'],[8,4000,1900,'Cartógrafo Sonoro'],[9,7500,2700,'Universo al Detalle'],[10,12000,3800,'Memoria de Cada Nota']],
 reviews:[[8,1000,1900,'Biblioteca Viviente'],[9,2000,2700,'Horizonte Discográfico'],[10,4000,3800,'Archivo Eterno']],
 comments:[[7,500,1300,'Voz de Referencia'],[8,1000,1900,'Cronista Universal'],[9,2000,2700,'Biblioteca Crítica'],[10,4000,3800,'Memoria del Club']],
 tens:[[7,500,1300,'Coleccionista de Instantes'],[8,1000,1900,'Curador de Joyas'],[9,2000,2700,'Constelación del Diez'],[10,4000,3800,'Archivo de Favoritos']],
};
for(const [key,tiers] of Object.entries(extendedTiers))for(const [tier,req,xp,name] of tiers){
 if(PROGRESSION_BADGES[key]&&!PROGRESSION_BADGES[key].tiers.some(item=>item.tier===tier))PROGRESSION_BADGES[key].tiers.push({tier,req,xp,name,color:TIER_STYLES[`tier_${tier}`].badgeClass});
}

/**
 * INSIGNIAS DE PERSONALIDAD / ESTILO CRÍTICO (Requieren mín. 5 reseñas)
 * Cada nivel cuenta con un emoji exclusivo sin repetir.
 */
export const PERSONALITY_BADGES = {
  strict_critic: {
    id: 'strict_critic',
    categoryName: 'Crítico Exigente',
    icon: '🎯',
    description:
      'Análisis estricto, riguroso y altos estándares de evaluación.',
    minReviews: 10,
    tiers: [
      {
        tier: 1,
        name: '🎯 Oído Exigente',
        maxAvg: 7.4,
        xp: 100,
        color: 'from-rose-500 to-red-600 text-white',
      },
      {
        tier: 2,
        name: '🧐 Filtro Riguroso',
        maxAvg: 6.6,
        xp: 200,
        color: 'from-red-600 to-rose-700 text-white',
      },
      {
        tier: 3,
        name: '⚖️ Juez Inflexible',
        maxAvg: 5.8,
        xp: 350,
        color: 'from-red-700 to-rose-900 text-red-100',
      },
      {
        tier: 4,
        name: '💀 Inquisidor Sonoro',
        maxAvg: 5.0,
        xp: 500,
        color:
          'from-stone-900 via-red-950 to-black text-rose-300 border border-red-500/50 font-black',
      },
    ],
  },
  generous_critic: {
    id: 'generous_critic',
    categoryName: 'Crítico Generoso',
    icon: '💖',
    description:
      'Gran entusiasmo, pasión y aprecio por las propuestas musicales.',
    minReviews: 10,
    tiers: [
      {
        tier: 1,
        name: '💖 Oído Optimista',
        minAvg: 8.6,
        xp: 100,
        color: 'from-emerald-500 to-teal-600 text-emerald-950',
      },
      {
        tier: 2,
        name: '🌸 Fan Apasionado',
        minAvg: 8.8,
        xp: 200,
        color: 'from-teal-400 to-emerald-500 text-emerald-950',
      },
      {
        tier: 3,
        name: '🎺 Celebrador Sonoro',
        minAvg: 9.0,
        xp: 200,
        color: 'from-emerald-300 to-green-400 text-emerald-950 font-bold',
      },
      {
        tier: 4,
        name: '🌈 Embajador del Entusiasmo',
        minAvg: 9.2,
        xp: 350,
        color:
          'from-green-300 via-emerald-300 to-teal-400 text-emerald-950 font-black',
      },
      {
        tier: 5,
        name: '🪽 Apóstol del Aprecio',
        minAvg: 9.5,
        xp: 500,
        color:
          'from-emerald-200 via-teal-200 to-cyan-300 text-slate-950 font-black ring-1 ring-emerald-300',
      },
    ],
  },
};

/**
 * RÉCORDS #1 (CORONAS DINÁMICAS SIN TIERS)
 * Cada récord tiene un emoji único y exclusivo.
 */
export const RECORD_BADGES_CONFIG = [
  {
    id: 'top_reviewer',
    metricKey: 'review_count',
    label: '👑 Máster Reviewer',
    icon: '👑',
    color:
      'from-amber-400 via-yellow-300 to-amber-500 text-amber-950 font-black shadow-lg shadow-amber-500/20 ring-1 ring-amber-300',
    desc: 'Récord #1 histórico en cantidad de reseñas publicadas en el club.',
    xp: XP_CONFIG.RECORD_CROWN_BONUS,
  },
  {
    id: 'top_tracks',
    metricKey: 'total_tracks_rated',
    label: '⚡ Cirujano del Tracklist',
    icon: '⚡',
    color:
      'from-cyan-400 via-teal-300 to-blue-500 text-cyan-950 font-black shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-300',
    desc: 'Récord #1 con más canciones individuales calificadas pista por pista.',
    xp: XP_CONFIG.RECORD_CROWN_BONUS,
  },
  {
    id: 'top_writer',
    metricKey: 'comments_count',
    label: '✒️ Crítico Letrado',
    icon: '✒️',
    color:
      'from-blue-400 via-indigo-300 to-blue-600 text-blue-950 font-black shadow-lg shadow-blue-500/20 ring-1 ring-blue-300',
    desc: 'Récord #1 en reseñas redactadas con comentarios extensos y análisis.',
    xp: XP_CONFIG.RECORD_CROWN_BONUS,
  },
  {
    id: 'top_tens',
    metricKey: 'tens_count',
    label: '🌟 Cazador Absoluto del 10',
    icon: '🌟',
    color:
      'from-pink-500 via-rose-400 to-red-500 text-white font-black shadow-lg shadow-pink-500/20 ring-1 ring-pink-300',
    desc: 'Récord #1 en calificaciones perfectas (10 ⭐) otorgadas.',
    xp: XP_CONFIG.RECORD_CROWN_BONUS,
  },
  {"id":"longest_streak","metricKey":"longest_streak","label":"Constancia imparable","iconName":"flame","desc":"Mayor racha histórica de días consecutivos con reseñas publicadas.","color":"from-orange-500 to-red-700 text-white",xp:XP_CONFIG.RECORD_CROWN_BONUS},
  {"id":"daily_marathon","metricKey":"most_releases_in_day","label":"Maratón del club","iconName":"calendar","desc":"Más releases distintos reseñados en un mismo día.","color":"from-violet-600 to-fuchsia-700 text-white",xp:XP_CONFIG.RECORD_CROWN_BONUS},
  {"id":"longest_recording","metricKey":"longest_track_ms","label":"Escucha sin límites","iconName":"wave","desc":"Grabación con duración verificada más larga calificada; no acredita escucha comprobada.","color":"from-sky-400 to-blue-700 text-white",xp:XP_CONFIG.RECORD_CROWN_BONUS},
  {"id":"rated_minutes","metricKey":"total_duration_ms","label":"Archivo sonoro","iconName":"hourglass","desc":"Mayor duración acumulada de grabaciones únicas calificadas, sin repetirlas entre ediciones.","color":"from-teal-400 to-emerald-700 text-white",xp:XP_CONFIG.RECORD_CROWN_BONUS},
  {"id":"artist_radar","metricKey":"artists_count","label":"Radar de artistas","iconName":"users","desc":"Más artistas distintos con reseñas publicadas.","color":"from-pink-500 to-purple-700 text-white",xp:XP_CONFIG.RECORD_CROWN_BONUS},
  {"id":"genre_explorer","metricKey":"genres_count","label":"Sin fronteras","iconName":"globe","desc":"Más géneros distintos presentes en releases reseñados.","color":"from-lime-300 to-green-600 text-slate-950",xp:XP_CONFIG.RECORD_CROWN_BONUS},
  {id:'album_curator',metricKey:'albums_count',label:'Vida entre álbumes',iconName:'compactDisc',desc:'Más álbumes distintos con una reseña publicada.',color:'from-indigo-500 to-violet-700 text-white',xp:XP_CONFIG.RECORD_CROWN_BONUS},
  {id:'ep_curator',metricKey:'eps_count',label:'Pequeños grandes discos',iconName:'disc',desc:'Más EPs distintos con una reseña publicada.',color:'from-cyan-400 to-blue-600 text-slate-950',xp:XP_CONFIG.RECORD_CROWN_BONUS},
  {id:'collection_curator',metricKey:'collections_count',label:'Otra vuelta al sonido',iconName:'layers',desc:'Más compilaciones y remixes distintos reseñados.',color:'from-fuchsia-500 to-purple-700 text-white',xp:XP_CONFIG.RECORD_CROWN_BONUS},
  {id:'soundtrack_curator',metricKey:'soundtracks_count',label:'Historias que suenan',iconName:'film',desc:'Más soundtracks, audiolibros y experiencias sonoras distintos reseñados.',color:'from-amber-300 to-orange-500 text-slate-950',xp:XP_CONFIG.RECORD_CROWN_BONUS},
  {id:'live_curator',metricKey:'live_count',label:'Primera fila',iconName:'microphone-2',desc:'Más releases En Vivo y especiales de comedia distintos reseñados.',color:'from-rose-500 to-red-700 text-white',xp:XP_CONFIG.RECORD_CROWN_BONUS},
  {id:'single_curator',metricKey:'singles_count',label:'Una canción basta',iconName:'notes',desc:'Más sencillos distintos con una reseña publicada.',color:'from-emerald-400 to-teal-600 text-slate-950',xp:XP_CONFIG.RECORD_CROWN_BONUS},
  {id:'every_word',metricKey:'comment_coverage',label:'Siempre con tus palabras',iconName:'vocabulary',unit:'%',desc:'Mayor porcentaje de reseñas con comentario, con al menos 5 releases publicados. Todas las personas empatadas comparten la corona.',color:'from-blue-400 to-indigo-600 text-white',xp:XP_CONFIG.RECORD_CROWN_BONUS},
  {id:'every_track',metricKey:'tracklist_coverage',label:'De principio a fin',iconName:'list',unit:'%',desc:'Mayor porcentaje de tracklists completos calificados, con al menos 5 releases publicados. Un tracklist vacío nunca cuenta como completo.',color:'from-lime-300 to-emerald-500 text-slate-950',xp:XP_CONFIG.RECORD_CROWN_BONUS},
];

/**
 * CALCULAR GAMIFICACIÓN COMPLETA PARA UN USUARIO
 *
 * @param {Object} u - Datos procesados del usuario
 * @param {Object} communityMaxes - Máximos globales de la comunidad para récords #1
 * @returns {Object} { totalXp, activityXp, badgesXp, recordXp, badges, allBadgesProgress }
 */
export function calculateUserGamification(u, communityMaxes = {}) {
  const reviews = u.reviews || [];
  const activity = calculateActivityXP(reviews);
  Object.assign(u,activity.metrics);
  const reviewCount=activity.metrics.review_count,tracksRatedCount=activity.metrics.total_tracks_rated,avgScore=u.avg_score||0;
  const activityXp=activity.total;

  let badgesXp = 0;
  let recordXp = 0;
  const activeBadges = [];
  const allBadgesProgress = [];

  // 3. Evaluar Insignias de Progresión Multinivel
  Object.values(PROGRESSION_BADGES).forEach((badgeDef) => {
    const userVal = u[badgeDef.metricKey] || 0;
    let highestUnlockedTier = null;
    let nextTier = null;
    let accumulatedXp = 0;

    badgeDef.tiers.forEach((t) => {
      if (userVal >= t.req) {
        highestUnlockedTier = t;
        accumulatedXp += t.xp;
      } else if (!nextTier) {
        nextTier = t;
      }
    });

    badgesXp += accumulatedXp;

    const progressInfo = {
      badgeId: badgeDef.id,
      categoryName: badgeDef.categoryName,
      icon: badgeDef.icon,
      description: badgeDef.description,
      currentValue: userVal,
      unlockedTier: highestUnlockedTier,
      nextTier: nextTier,
      accumulatedXp,
      progressPercent: nextTier
        ? Math.min(
            100,
            Math.round(
              ((userVal - (highestUnlockedTier ? highestUnlockedTier.req : 0)) /
                (nextTier.req -
                  (highestUnlockedTier ? highestUnlockedTier.req : 0))) *
                100
            )
          )
        : 100,
    };

    allBadgesProgress.push(progressInfo);

    if (highestUnlockedTier) {
      const tierStyle =
        TIER_STYLES[`tier_${highestUnlockedTier.tier}`] || TIER_STYLES.tier_1;
      const tooltipText = nextTier
        ? `${highestUnlockedTier.name} • Siguiente meta: ${nextTier.name} (${userVal} / ${nextTier.req})`
        : `${highestUnlockedTier.name} • ¡Nivel Máximo de ${badgeDef.categoryName} Alcanzado! (${userVal} totales)`;

      activeBadges.push({
        id: `${badgeDef.id}_t${highestUnlockedTier.tier}`,
        badgeKey: badgeDef.id,
        type: 'progression',
        tierNumber: highestUnlockedTier.tier,
        tierRoman: tierStyle.tierRoman,
        tierName: tierStyle.tierName,
        label: highestUnlockedTier.name,
        color: highestUnlockedTier.color,
        borderClass: tierStyle.borderClass,
        glowClass: tierStyle.glowClass,
        xp: highestUnlockedTier.xp,
        accumulatedXp,
        desc: tooltipText,
        tooltip: tooltipText,
        progressInfo,
      });
    }
  });

  // 4. Evaluar Insignias de Personalidad / Estilo Crítico (mínimo de reviews)
  if (
    reviewCount >= PERSONALITY_BADGES.strict_critic.minReviews &&
    avgScore > 0
  ) {
    let unlockedStrict = null;
    let strictXp = 0;
    PERSONALITY_BADGES.strict_critic.tiers.forEach((t) => {
      if (avgScore <= t.maxAvg) {
        unlockedStrict = t;
        strictXp = Math.max(strictXp, t.xp);
      }
    });

    if (unlockedStrict) {
      badgesXp += strictXp;
      const tierStyle =
        TIER_STYLES[`tier_${unlockedStrict.tier}`] || TIER_STYLES.tier_1;
      const nextStrictTier = PERSONALITY_BADGES.strict_critic.tiers.find(
        (t) => t.tier === unlockedStrict.tier + 1
      );
      const strictTooltip = nextStrictTier
        ? `${unlockedStrict.name} (Promedio: ${displayScore(avgScore.toFixed(1))} ⭐) • Siguiente meta: ${nextStrictTier.name} (Promedio ≤ ${nextStrictTier.maxAvg} ⭐)`
        : `${unlockedStrict.name} (Promedio: ${displayScore(avgScore.toFixed(1))} ⭐) • ¡Nivel Máximo de Exigencia Alcanzado!`;

      activeBadges.push({
        id: `strict_t${unlockedStrict.tier}`,
        badgeKey: 'strict_critic',
        type: 'personality',
        tierNumber: unlockedStrict.tier,
        tierRoman: tierStyle.tierRoman,
        label: unlockedStrict.name,
        color: unlockedStrict.color,
        borderClass: tierStyle.borderClass,
        glowClass: tierStyle.glowClass,
        xp: strictXp,
        desc: strictTooltip,
        tooltip: strictTooltip,
      });
    }
  }

  if (
    reviewCount >= PERSONALITY_BADGES.generous_critic.minReviews &&
    avgScore > 0
  ) {
    let unlockedGen = null;
    let genXp = 0;
    PERSONALITY_BADGES.generous_critic.tiers.forEach((t) => {
      if (avgScore >= t.minAvg) {
        unlockedGen = t;
        genXp = Math.max(genXp, t.xp);
      }
    });

    if (unlockedGen) {
      badgesXp += genXp;
      const tierStyle =
        TIER_STYLES[`tier_${unlockedGen.tier}`] || TIER_STYLES.tier_1;
      const nextGenTier = PERSONALITY_BADGES.generous_critic.tiers.find(
        (t) => t.tier === unlockedGen.tier + 1
      );
      const genTooltip = nextGenTier
        ? `${unlockedGen.name} (Promedio: ${displayScore(avgScore.toFixed(1))} ⭐) • Siguiente meta: ${nextGenTier.name} (Promedio ≥ ${nextGenTier.minAvg} ⭐)`
        : `${unlockedGen.name} (Promedio: ${displayScore(avgScore.toFixed(1))} ⭐) • ¡Nivel Máximo de Generosidad Alcanzado!`;

      activeBadges.push({
        id: `generous_t${unlockedGen.tier}`,
        badgeKey: 'generous_critic',
        type: 'personality',
        tierNumber: unlockedGen.tier,
        tierRoman: tierStyle.tierRoman,
        label: unlockedGen.name,
        color: unlockedGen.color,
        borderClass: tierStyle.borderClass,
        glowClass: tierStyle.glowClass,
        xp: genXp,
        desc: genTooltip,
        tooltip: genTooltip,
      });
    }
  }

  // 5. Evaluar Récords #1 (Coronas Dinámicas)
  RECORD_BADGES_CONFIG.forEach((rec) => {
    const userVal = u[rec.metricKey] || 0;
    const maxVal = communityMaxes[rec.metricKey] || 0;

    if (userVal > 0 && userVal === maxVal) {
      recordXp += rec.xp;
      const value=rec.metricKey.endsWith('_ms')?`${Math.floor(userVal/60000)} min ${Math.floor(userVal/1000)%60} s`:rec.unit==='%'?`${userVal}%`:userVal.toLocaleString('es-MX');
      const recTooltip = `${rec.label} • Récord #1 del Club: ${rec.desc} (${value} • +${rec.xp} XP)`;
      activeBadges.unshift({
        id: rec.id,
        badgeKey: rec.id,
        type: 'record',
        isRecord: true,
        label: rec.label,
        color: rec.color,
        xp: rec.xp,
        desc: recTooltip,
        tooltip: recTooltip,
      });
    }
  });

  const grammy=grammyGamification(u.grammy_progress);
  activeBadges.unshift(...grammy.badges);
  const pintudiscoXp = Number(u.pintudisco_xp) || 0;
  const totalXp = Math.round(activityXp + badgesXp + recordXp + grammy.xp + pintudiscoXp);

  return {
    totalXp,
    activityXp,
    activityBreakdown:activity,
    badgesXp,
    recordXp,
    grammyXp:grammy.xp,
    grammyProgress:grammy.summary,
    badges: activeBadges,
    allBadgesProgress,
  };
}

/**
 * DATOS ESTRUCTURADOS PARA RENDERIZAR LA GUÍA COMPLETA DE INSIGNIAS Y PUNTOS
 */
export const BADGES_GUIDE_DATA = [
  {category:'Grammy 2027 · Insignias de la Academia',icon:'🏆',iconName:'gramophone',description:'Cada acierto confirmado suma 100 XP; las categorías nuevas, 200 XP; Campo General, 500 XP. Dos familias con cuatro niveles: conservas sólo el más alto de cada familia. Las insignias no añaden XP adicional.',items:GRAMMY_BADGES.map(b=>({...b,title:b.name,badgeClass:b.color,req:b.requirement,xp:b.material,desc:b.requirement}))},
  {
    category: 'Récords #1 Dinámicos (Coronas)',
    icon: '👑',
    description:
      'Distinciones exclusivas para el miembro que ostenta el puesto número 1 absoluto en cada métrica. Otorgan +500 XP por récord mientras se conserve la corona. Los empates comparten el reconocimiento; no se acumula por día.',
    items: RECORD_BADGES_CONFIG.map((r) => ({
      title: r.label,
      badgeClass: r.color,
      req: 'Líder #1 de la Comunidad',
      xp: `+${r.xp} XP`,
      desc: r.desc,
    })),
  },
  {
    category: 'Progresión Multinivel (Evolutivas)',
    icon: '📈',
    description:
      'Insignias con múltiples Tiers que evolucionan visualmente a medida que acumulas actividad en el club.',
    groups: Object.values(PROGRESSION_BADGES).map((b) => ({
      name: b.categoryName,
      icon: b.icon,
      description: b.description,
      tiers: b.tiers.map((t) => ({
        tierRoman: TIER_STYLES[`tier_${t.tier}`]?.tierRoman || `T${t.tier}`,
        tierName: TIER_STYLES[`tier_${t.tier}`]?.tierName || '',
        name: t.name,
        req: `${t.req} ${b.id === 'tracks' ? 'canciones' : b.id === 'reviews' ? 'reseñas' : b.id === 'comments' ? 'comentarios' : 'dieces'}`,
        xp: `+${t.xp} XP`,
        color: t.color,
      })),
    })),
  },
  {
    category: 'Personalidad y Estilo Crítico',
    icon: '⚖️',
    description:
      'Reconocen tu rigor evaluativo o entusiasmo musical. Requieren un mínimo de 10 reseñas publicadas para activarse.',
    groups: [
      {
        name: PERSONALITY_BADGES.strict_critic.categoryName,
        icon: PERSONALITY_BADGES.strict_critic.icon,
        description: `${PERSONALITY_BADGES.strict_critic.description} (Mínimo ${PERSONALITY_BADGES.strict_critic.minReviews} reseñas).`,
        tiers: PERSONALITY_BADGES.strict_critic.tiers.map((t) => ({
          tierRoman: TIER_STYLES[`tier_${t.tier}`]?.tierRoman || `T${t.tier}`,
          tierName: TIER_STYLES[`tier_${t.tier}`]?.tierName || '',
          name: t.name,
          req: `Promedio ≤ ${t.maxAvg} ⭐`,
          xp: `+${t.xp} XP`,
          color: t.color,
        })),
      },
      {
        name: PERSONALITY_BADGES.generous_critic.categoryName,
        icon: PERSONALITY_BADGES.generous_critic.icon,
        description: `${PERSONALITY_BADGES.generous_critic.description} (Mínimo ${PERSONALITY_BADGES.generous_critic.minReviews} reseñas).`,
        tiers: PERSONALITY_BADGES.generous_critic.tiers.map((t) => ({
          tierRoman: TIER_STYLES[`tier_${t.tier}`]?.tierRoman || `T${t.tier}`,
          tierName: TIER_STYLES[`tier_${t.tier}`]?.tierName || '',
          name: t.name,
          req: `Promedio ≥ ${t.minAvg} ⭐`,
          xp: `+${t.xp} XP`,
          color: t.color,
        })),
      },
    ],
  },
];

/**
 * NIVELES DE MELÓMANO BASADOS EN XP ACUMULADA
 */
export const MELOMANO_LEVELS = [
  {
    level: 1,
    title: '🎧 Oyente Principiante',
    minXp: 0,
    maxXp: 249,
    icon: '🎧',
    color: 'from-slate-600 to-slate-800',
    desc: 'Dando los primeros pasos auditivos en Musiclub.',
  },
  {
    level: 2,
    title: '🥉 Explorador Musical',
    minXp: 250,
    maxXp: 599,
    icon: '🥉',
    color: 'from-amber-700 to-amber-950',
    desc: 'Descubriendo nuevos géneros y expandiendo tu radar musical.',
  },
  {
    level: 3,
    title: '🥈 Melómano Frecuente',
    minXp: 600,
    maxXp: 1199,
    icon: '🥈',
    color: 'from-slate-400 to-slate-600',
    desc: 'Crítico activo con oído curioso y aportes constantes al club.',
  },
  {
    level: 4,
    title: '🥇 Oído Entrenado',
    minXp: 1200,
    maxXp: 2499,
    icon: '🥇',
    color: 'from-amber-500 to-yellow-600',
    desc: 'Evaluador riguroso con criterio analítico y oído afinado.',
  },
  {
    level: 5,
    title: '💎 Melómano Consagrado',
    minXp: 2500,
    maxXp: 4499,
    icon: '💎',
    color: 'from-cyan-500 to-blue-600',
    desc: 'Voz influyente con gran bagaje musical y criterio respetado.',
  },
  {
    level: 6,
    title: '👑 Maestro del Catálogo',
    minXp: 4500,
    maxXp: 7499,
    icon: '👑',
    color: 'from-purple-500 to-fuchsia-600',
    desc: 'Pilar del club con decenas de álbumes y pistas analizadas.',
  },
  {
    level: 7,
    title: '🪐 Enciclopedia Sonora',
    minXp: 7500,
    maxXp: 11999,
    icon: '🪐',
    color: 'from-indigo-600 via-purple-600 to-pink-600',
    desc: 'Erudición auditiva total con dominio de múltiples corrientes.',
  },
  {
    level: 8,
    title: '🌌 Leyenda Melómana Suprema',
    minXp: 12000,
    maxXp: 17999,
    icon: '🌌',
    color: 'from-rose-500 via-amber-400 to-yellow-300',
    desc: 'Una trayectoria que sigue creciendo con cada escucha.',
  },

  {level:9,title:'Arquitecto de Sonidos',minXp:18000,maxXp:26999,icon:'layers',color:'from-cyan-400 via-purple-500 to-pink-400',desc:'Sigue descubriendo, compartiendo y construyendo la memoria musical del club.'},
  {level:10,title:'Curador de Constelaciones',minXp:27000,maxXp:39999,icon:'sparkles',color:'from-cyan-400 via-purple-500 to-pink-400',desc:'Sigue descubriendo, compartiendo y construyendo la memoria musical del club.'},
  {level:11,title:'Cronista del Universo',minXp:40000,maxXp:59999,icon:'review',color:'from-cyan-400 via-purple-500 to-pink-400',desc:'Sigue descubriendo, compartiendo y construyendo la memoria musical del club.'},
  {level:12,title:'Faro de la Comunidad',minXp:60000,maxXp:89999,icon:'bulb',color:'from-cyan-400 via-purple-500 to-pink-400',desc:'Sigue descubriendo, compartiendo y construyendo la memoria musical del club.'},
  {level:13,title:'Maestro del Multiverso',minXp:90000,maxXp:134999,icon:'crown',color:'from-cyan-400 via-purple-500 to-pink-400',desc:'Sigue descubriendo, compartiendo y construyendo la memoria musical del club.'},
  {level:14,title:'Patrimonio Sonoro',minXp:135000,maxXp:199999,icon:'award',color:'from-cyan-400 via-purple-500 to-pink-400',desc:'Sigue descubriendo, compartiendo y construyendo la memoria musical del club.'},
  {level:15,title:'Horizonte Infinito',minXp:200000,maxXp:299999,icon:'disc',color:'from-cyan-400 via-purple-500 to-pink-400',desc:'Sigue descubriendo, compartiendo y construyendo la memoria musical del club.'},
  {level:16,title:'Archivo Eterno',minXp:300000,maxXp:Infinity,icon:'headphones',color:'from-cyan-400 via-purple-500 to-pink-400',desc:'Sigue descubriendo, compartiendo y construyendo la memoria musical del club.'},
];

// Recalibrated XP levels only. Contribution thresholds and badge bonuses stay intact.
for(let i=0;i<MELOMANO_LEVELS.length;i++){
 MELOMANO_LEVELS[i].minXp*=XP_CONFIG.LEVEL_THRESHOLD_MULTIPLIER;
 MELOMANO_LEVELS[i].maxXp=MELOMANO_LEVELS[i+1]?MELOMANO_LEVELS[i+1].minXp*XP_CONFIG.LEVEL_THRESHOLD_MULTIPLIER-1:Infinity;
}

export function communityRecordMaxes(users=[]){
 return Object.fromEntries(RECORD_BADGES_CONFIG.map(r=>[r.metricKey,Math.max(0,...users.map(u=>Number(u[r.metricKey])||0))]));
}

export function getMelomanoLevel(xp) {
  const totalXp = Math.max(0, Number(xp) || 0);
  let current = MELOMANO_LEVELS[0];
  for (let i = 0; i < MELOMANO_LEVELS.length; i++) {
    if (totalXp >= MELOMANO_LEVELS[i].minXp) {
      current = MELOMANO_LEVELS[i];
    }
  }
  return {
    ...current,
    totalXp,
  };
}

