// One source for activity XP in the profile, leaderboard and annual recap.
export const XP_CONFIG = {
  REVIEW_COMMENT_BONUS: 50,
  TRACK_MINUTE: 3,
  RECORD_CROWN_BONUS: 500,
  LEVEL_THRESHOLD_MULTIPLIER: 8,
};

export const RELEASE_XP_RULES = [
 {type:'ALBUM',label:'Álbumes',xp:500},
 {type:'EP',label:'EPs',xp:250},
 {type:'COMPILACION',label:'Compilaciones y remixes',xp:100},
 {type:'SOUNDTRACK',label:'Soundtracks, audiolibros y experiencias sonoras',xp:75},
 {type:'EN VIVO',label:'En Vivo y especiales de comedia',xp:50},
 {type:'SENCILLO',label:'Sencillos',xp:25},
];
const aliases={ALBUM:'ALBUM',ALBUMS:'ALBUM',EP:'EP',EPS:'EP',SINGLE_EP:'EP',COMPILACION:'COMPILACION',COMPILACIONES:'COMPILACION',COMPILATION:'COMPILACION',COMPILATIONS:'COMPILACION',BOXSET:'COMPILACION',ANTHOLOGY:'COMPILACION',REMIX:'COMPILACION',REMIXES:'COMPILACION',REMIXED:'COMPILACION',SOUNDTRACK:'SOUNDTRACK',BANDA_SONORA:'SOUNDTRACK',AUDIOLIBRO:'SOUNDTRACK',AUDIOBOOK:'SOUNDTRACK',EXPERIENCIA_SONORA:'SOUNDTRACK',AUDIO_EXPERIENCE:'SOUNDTRACK',SPOKEN_WORD:'SOUNDTRACK',LIVE:'EN VIVO',EN_VIVO:'EN VIVO',COMEDIA:'EN VIVO',COMEDY:'EN VIVO',STANDUP:'EN VIVO',SINGLE:'SENCILLO',SINGLES:'SENCILLO',SENCILLO:'SENCILLO',SENCILLOS:'SENCILLO',TRACK:'SENCILLO',CANCION:'SENCILLO'};
export function releaseXPType(type){return aliases[String(type||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toUpperCase().replace(/[\s-]+/g,'_')]||null;}
export function releaseXP(type){return RELEASE_XP_RULES.find(r=>r.type===releaseXPType(type))?.xp||0;}
export function reviewXPLabel(release={}){const base=releaseXP(release.release_type||release.releaseType);return base?`+${base} XP base al publicar`:'XP según el formato al publicar';}
export function formatXP(value){return Math.round(Number.isFinite(Number(value))?Math.max(0,Number(value)):0).toLocaleString('es-MX',{maximumFractionDigits:0});}
export const ANNUAL_2026_PLACEMENT_XP=Object.freeze({1:5000,2:2500,3:1000,4:500,5:500});
