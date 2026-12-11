import releaseIdentity from './releaseIdentity.cjs';
import {singleTrackScore,isSingleTrackRelease} from './releaseScoring.cjs';
// src/utils/ratingUtils.js

/**
 * Calculador de calificación ponderada para una review:
 * - 50% Canciones (Track Ratings, escala 1-10)
 * - 30% Demás Criterios (Producción, Composición, Letras, Originalidad, Cohesión, Replay; escala 1-5 convertida a 1-10)
 * - 20% Calificación General (escala 1-10)
 */
export function getWeightedReviewScore(review) {
  if (!review) return null;
  const singleScore=singleTrackScore(review.albums||review,review.track_ratings||review.trackRatings||{});
  if(singleScore!==null)return singleScore;

  // 1. Canciones (50%)
  const trackRatings = review.track_ratings || review.trackRatings || {};
  const trackScores = Object.values(trackRatings)
    .map(Number)
    .filter((v) => !isNaN(v) && v > 0);

  const hasTracks = trackScores.length > 0;
  const trackAvg = hasTracks
    ? trackScores.reduce((a, b) => a + b, 0) / trackScores.length
    : null;

  // 2. Criterios 1 a 6 (30%) - escala 1-5 convertida a escala de 10 (x 2)
  const c1to6Keys = [
    ['rating_produccion', 'ratingProduccion'],
    ['rating_composicion', 'ratingComposicion'],
    ['rating_letras', 'ratingLetras'],
    ['rating_originalidad', 'ratingOriginalidad'],
    ['rating_cohesion', 'ratingCohesion'],
    ['rating_replay', 'ratingReplay'],
  ];

  const c1to6Scores = [];
  c1to6Keys.forEach(([k1, k2]) => {
    const val = review[k1] ?? review[k2];
    if (val !== null && val !== undefined && !isNaN(Number(val)) && Number(val) > 0) {
      c1to6Scores.push(Number(val) * 2); // Convertir 1-5 a escala de 10
    }
  });

  const hasC1to6 = c1to6Scores.length > 0;
  const c1to6Avg = hasC1to6
    ? c1to6Scores.reduce((a, b) => a + b, 0) / c1to6Scores.length
    : null;

  // 3. Calificación General (20%)
  const genVal = review.rating_general ?? review.ratingGeneral;
  const hasGen = genVal !== null && genVal !== undefined && !isNaN(Number(genVal)) && Number(genVal) > 0;
  const generalScore = hasGen ? Number(genVal) : null;

  // Cálculo de Ponderación según datos disponibles
  if (hasTracks && hasC1to6 && hasGen) {
    return trackAvg * 0.50 + c1to6Avg * 0.30 + generalScore * 0.20;
  } else if (!hasTracks && hasC1to6 && hasGen) {
    // Si no hay canciones calificadas, ponderar 60% criterios y 40% general
    return c1to6Avg * 0.60 + generalScore * 0.40;
  } else if (hasTracks && hasGen) {
    return trackAvg * 0.70 + generalScore * 0.30;
  } else if (hasGen) {
    return generalScore;
  }

  return null;
}

/**
 * Promedio ponderado acumulado de una lista de reviews para un álbum
 */
export function getAlbumWeightedAverage(reviews) {
  if (!reviews || reviews.length === 0) return null;

  const validScores = reviews
    .map(getWeightedReviewScore)
    .filter((score) => score !== null && !isNaN(score));

  if (validScores.length === 0) return null;

  const total = validScores.reduce((sum, val) => sum + val, 0);
  const avg = total / validScores.length;
  return avg.toFixed(1);
}

/**
 * Cálculo del bonus extra de calificación por cantidad de reviews:
 * Desactivado / Eliminado (retorna siempre 0).
 */
export function calculateReviewBonus() {
  return 0;
}

/**
 * Catálogo de resolución rápida para IDs de Spotify registrados en reseñas históricas
 */
export const KNOWN_SPOTIFY_TRACKS = {
  '7oWkK4yK2saSHAqMtcPVXI': 'Animal',
  '7qfdK8Pyi8YViFYpeVgEqi': 'The Sounder',
  '7kwFRE8IHukpi9UiULk3oL': '그림자놀이',
  '5LnFURDZ1n3psF1IhjKkfe': 'Famous Prophets (Stars)',
  '0kIwf6nY9oc1Uf8iabJPMh': 'Metamorfosis',
  '18oHXpnFV71DeMX8Gvk4uq': 'Suéltate',
  '2cmRpmO04TLaKPzmAzySYZ': 'Dance Yrself Clean',
  '1Pbs2eCcX9p2onaAvMYvhk': 'Bodys',
  '4HfZE4MBRoOpjIbAD4BUa6': 'Nervous Young Inhumans',
  '2kcbSjvCyeryZVfgvdt4FQ': 'One X',
  '5xYtT1TT3rJsd857mnvdQs': 'Jesse Pinkman',
  '2bUqWO1Q8SeILAS2YMA1oF': 'Child of Burning Time',
  '37kBHJ6OaVocsSWOgFPIOd': 'Pipiripipi',
  '6YU556RBcA4js0poLlP8Cu': 'Full Nelson',
  '56sk7jBpZV0CD31G9hEU3b': 'Animal I Have Become',
  '4PMdSiX6UP7WWiKaTuSpOQ': 'Coco',
  '3V1jBnDI3zCn25ONFiqwN8': 'Ojitos de Miel',
  '5sZfunGvFI3gABkC0ALwwh': 'Galina',
  '5kRPPEWFJIMox5qIkQkiz5': 'Sweet Creature',
  '116ORJSOi1UltDApfKABzj': 'Weird World',
  '4nbj8QaMlvQrzHUifoaMSq': 'Girl With No Face',
  '2ohzeQAVgFSt5jnikuIWDD': 'Off With Her Tits',
  '04b2mpXXNWDlOlRNYJNX3I': 'John and Jonathan',
  '6JMQZ2zx0Y1xwTXCZx9R02': 'Hardware Software',
  '5nYpmbQBquInLIX268dE4c': 'Black Eye',
  '5ck0j6M9T01MxWhesQlGSW': 'You Slept On Me',
  '0llbdVyfquvzwnFjebrqLj': 'Saddest Smile',
  '6JBZZi8hebdrVIRpXP5HQM': 'Staying Power',
  '25GJ6VBiEfEfIaECARkfc4': 'Truly Dreams',
};

/**
 * Obtiene el nombre legible de una pista dado su identificador (id, spotifyId, o nombre)
 * y la lista de canciones del álbum.
 */
export function getTrackDisplayName(trackKey, tracks = []) {
  if (!trackKey) return 'Pista';
  const strKey = String(trackKey).trim();
  const cleanKey = strKey.replace(/^spotify:track:/i, '');

  // 0. Si coincide directamente con el catálogo conocido de IDs de Spotify
  if (KNOWN_SPOTIFY_TRACKS[cleanKey]) {
    return KNOWN_SPOTIFY_TRACKS[cleanKey];
  }

  let trackList = tracks;
  if (typeof trackList === 'string') {
    try {
      trackList = JSON.parse(trackList);
    } catch (e) {
      trackList = [];
    }
  }

  if (Array.isArray(trackList) && trackList.length > 0) {
    // 1. Buscar coincidencia exacta por ID de Spotify o ID de base de datos
    const foundById = trackList.find(
      (t) =>
        t &&
        typeof t === 'object' &&
        (t.id === cleanKey ||
          String(t.id) === cleanKey ||
          t.spotify_id === cleanKey ||
          String(t.spotify_id) === cleanKey ||
          t.uri === strKey ||
          (t.id_aliases || []).map(String).includes(cleanKey))
    );
    if (foundById && foundById.name) return foundById.name;

    // 2. Buscar coincidencia por nombre insensible a mayúsculas
    const normalizedKey = cleanKey.toLowerCase().trim();
    const foundByName = trackList.find((t) => {
      if (!t) return false;
      const tName = (typeof t === 'string' ? t : t.name || '').toLowerCase().trim();
      if (!tName) return false;
      if (tName === normalizedKey) return true;
      // Remaster o sufijo de versión (ej: " - 2019 Remasterizado")
      const baseTName = tName.split(' - ')[0].trim();
      const baseKey = normalizedKey.split(' - ')[0].trim();
      return baseTName.length > 2 && baseTName === baseKey;
    });
    if (foundByName) {
      return typeof foundByName === 'string' ? foundByName : foundByName.name;
    }

    // 3. Si el key es un índice numérico (1-based o 0-based)
    if (!isNaN(Number(cleanKey)) && Number(cleanKey) > 0) {
      const idx = Number(cleanKey);
      if (trackList[idx - 1]) {
        const item = trackList[idx - 1];
        return typeof item === 'string' ? item : item.name || `Pista ${idx}`;
      }
    }
  }

  return strKey;
}

/** Resolve stored IDs before numeric positions; ties keep the release's tracklist order. */
export function getSortedTrackRatings(ratings = {}, tracks = [], favoriteKey = null) {
  if (typeof tracks === 'string') { try { tracks = JSON.parse(tracks); } catch { tracks = []; } }
  const list = Array.isArray(tracks) ? tracks : [];
  const normalize = value => String(value ?? '').replace(/^spotify:track:/i, '').trim().toLowerCase();
  const resolve = key => {
    const normalized = normalize(key);
    const exact = list.findIndex(track => [typeof track === 'string' ? track : track?.name, track?.id, track?.spotify_id, track?.uri, ...(track?.id_aliases || [])].some(value => value != null && normalize(value) === normalized));
    if (exact >= 0) return exact;
    if (/^\d+$/.test(normalized)) {
      const index = Number(normalized) === 0 ? 0 : Number(normalized) - 1;
      if (list[index] != null) return index;
    }
    return -1;
  };
  const favoriteIndex = favoriteKey == null ? -1 : resolve(favoriteKey);
  return Object.entries(ratings || {}).filter(([,score]) => score != null && score !== '' && Number.isFinite(Number(score))).map(([key,score], order) => {
    const index = resolve(key);
    const track = list[index];
    return { key, score: Number(score), index, order, name: index >= 0 ? (typeof track === 'string' ? track : track.name || track.track_name || getTrackDisplayName(key,list)) : getTrackDisplayName(key,list), isFavorite: favoriteIndex >= 0 ? index === favoriteIndex : favoriteKey != null && normalize(key) === normalize(favoriteKey) };
  }).sort((a,b) => b.score - a.score || (a.index < 0 ? Infinity : a.index) - (b.index < 0 ? Infinity : b.index) || a.order - b.order);
}

// ==========================================================
// 7 EMOCIONES / SENTIMIENTO DEL ÁLBUM ("¿Cómo te hizo sentir?")
// ==========================================================
export const EMOTIONS = [
  {
    id: 'euforico',
    emoji: '🤩',
    label: 'Eufórico / Asombrado',
    text: 'Eufórico / Asombrado',
    description: 'Éxtasis musical, adrenalina pura o fascinación total.',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    minScore: 9.3,
  },
  {
    id: 'inspirado',
    emoji: '😊',
    label: 'Inspirado / Feliz',
    text: 'Inspirado / Feliz',
    description: 'Vibra brillante, optimismo contagioso y gozo sonoro.',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    minScore: 8.3,
  },
  {
    id: 'relajado',
    emoji: '😌',
    label: 'Relajado / Conectado',
    text: 'Relajado / Conectado',
    description: 'Paz mental, atmósfera envolvente y disfrute íntimo.',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    minScore: 7.3,
  },
  {
    id: 'intrigado',
    emoji: '🤔',
    label: 'Intrigado / Reflexivo',
    text: 'Intrigado / Reflexivo',
    description: 'Desafiante, intelectual, misterioso o experimental.',
    badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    minScore: 6.0,
  },
  {
    id: 'melancolico',
    emoji: '😢',
    label: 'Nostálgico / Melancólico',
    text: 'Nostálgico / Melancólico',
    description: 'Tristeza hermosa, nostalgia profunda y catarsis emocional.',
    badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    minScore: 5.0,
  },
  {
    id: 'indiferente',
    emoji: '😐',
    label: 'Indiferente / Aburrido',
    text: 'Indiferente / Aburrido',
    description: 'Plano, monótono, sin impacto o fácil de olvidar.',
    badgeClass: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
    minScore: 4.2,
  },
  {
    id: 'asco',
    emoji: '🤢',
    label: 'Desagrado / Asco',
    text: 'Desagrado / Asco',
    description: 'Inaudible, pésima ejecución o rechazo auditivo total.',
    badgeClass: 'bg-lime-500/20 text-lime-300 border-lime-500/40',
    minScore: 0.0,
  },
];

/**
 * Obtiene la emoción predeterminada calculada según la calificación ponderada
 */
export function getEmotionForScore(score) {
  if (score === null || score === undefined || isNaN(score)) {
    return EMOTIONS.find((e) => e.id === 'relajado');
  }

  const num = Number(score);
  if (num >= 9.3) return EMOTIONS.find((e) => e.id === 'euforico');
  if (num >= 8.3) return EMOTIONS.find((e) => e.id === 'inspirado');
  if (num >= 7.3) return EMOTIONS.find((e) => e.id === 'relajado');
  if (num >= 6.0) return EMOTIONS.find((e) => e.id === 'intrigado');
  if (num >= 4.2) return EMOTIONS.find((e) => e.id === 'indiferente');
  return EMOTIONS.find((e) => e.id === 'asco');
}

/**
 * Obtiene la emoción de una review existente o calculada
 */
export function getEmotionFromReview(review) {
  if (!review) return EMOTIONS[2]; // Default Relajado

  // 1. Si ya tiene el campo 'feeling' o 'emotion' guardado en BD
  const rawFeeling = review.feeling || review.emotion;
  if (rawFeeling) {
    const matched = EMOTIONS.find(
      (e) =>
        e.text.toLowerCase() === rawFeeling.toLowerCase() ||
        e.label.toLowerCase() === rawFeeling.toLowerCase() ||
        e.id === rawFeeling.toLowerCase() ||
        rawFeeling.toLowerCase().includes(e.id)
    );
    if (matched) return matched;
  }

  // 2. Si no tiene 'feeling', se asigna por defecto en base a la calificación ponderada
  const weightedScore = getWeightedReviewScore(review) ?? review.rating_general;
  return getEmotionForScore(weightedScore);
}

// Emotions are categories, so a community mood uses the most shared response.
// Keep ties visible instead of inventing a numerical average between feelings.
export function getCommunityMood(reviews = []) {
  const votes = reviews.filter(review => review && ((review.feeling || review.emotion) || (getWeightedReviewScore(review) ?? review.rating_general) != null));
  if (!votes.length) return null;
  const counts = new Map();
  for (const review of votes) {
    const emotion = getEmotionFromReview(review);
    counts.set(emotion.id, (counts.get(emotion.id) || 0) + 1);
  }
  const most = Math.max(...counts.values());
  return {emotions:EMOTIONS.filter(emotion => counts.get(emotion.id) === most), count:most, total:votes.length,
    inferred:votes.some(review => !review.feeling && !review.emotion)};
}

export function getCommunityTopAlbum(albums = []) {
  return albums.filter(album => getReleaseTypeCategory(album.release_type).type === 'ALBUM' && Number(album.review_count ?? album.reviews?.length) >= 2 &&
    (album.final_rating ?? album.avg_rating) != null && Number.isFinite(Number(album.final_rating ?? album.avg_rating)))
    .sort((a,b) => Number(b.final_rating ?? b.avg_rating) - Number(a.final_rating ?? a.avg_rating) || Number(b.review_count) - Number(a.review_count))[0] || null;
}

/**
 * Obtiene la canción con mayor calificación de un mapa de track_ratings.
 * Si varias canciones comparten la nota más alta, desempata aleatoriamente si randomIfTie es true.
 */
export function getTopRatedTrack(trackRatings, randomIfTie = false) {
  if (!trackRatings || typeof trackRatings !== 'object') return null;
  const entries = Object.entries(trackRatings).filter(
    ([_, val]) => val !== null && val !== undefined && !isNaN(Number(val))
  );
  if (entries.length === 0) return null;

  const maxScore = Math.max(...entries.map(([_, v]) => Number(v)));
  const topKeys = entries.filter(([_, v]) => Number(v) === maxScore).map(([k]) => k);

  if (topKeys.length === 0) return null;
  if (topKeys.length === 1 || !randomIfTie) return topKeys[0];

  const randomIndex = Math.floor(Math.random() * topKeys.length);
  return topKeys[randomIndex];
}

/**
 * Obtiene la canción favorita de una review.
 * Prioriza review.favorite_track o review.favoriteTrack; si no existe,
 * calcula la pista con calificación más alta de track_ratings.
 */
export function getReviewFavoriteTrack(review,release=review?.albums) {
  if (!review) return null;
  const context=release || review;
  const declared=Number(context.total_tracks || context.totalTracks);
  if (isSingleTrackRelease(context) || declared===1 && (!Array.isArray(context.tracks) || context.tracks.length===0)) return null;
  if (review.favorite_track) return review.favorite_track;
  if (review.favoriteTrack) return review.favoriteTrack;

  const rawRatings = review.track_ratings || review.trackRatings;
  return getTopRatedTrack(rawRatings, false);
}

/**
 * Comprueba si una pista dada corresponde a la canción favorita de una review.
 */
export function isFavoriteTrackMatch(trackOrKey, favoriteTrackKey, tracks = [], idx = 0) {
  if (!favoriteTrackKey) return false;

  const favStr = String(favoriteTrackKey).trim().toLowerCase();

  if (typeof trackOrKey === 'string') {
    const str = trackOrKey.trim().toLowerCase();
    if (str === favStr) return true;
  }

  if (typeof trackOrKey === 'object' && trackOrKey !== null) {
    if (trackOrKey.id && String(trackOrKey.id).toLowerCase() === favStr) return true;
    if (trackOrKey.spotify_id && String(trackOrKey.spotify_id).toLowerCase() === favStr) return true;
    if (trackOrKey.name && trackOrKey.name.trim().toLowerCase() === favStr) return true;
    if (trackOrKey.track_number && String(trackOrKey.track_number) === favStr) return true;
  }

  if (String(idx + 1) === favStr || String(idx) === favStr) return true;

  // Buscar por nombre legible
  const displayName = getTrackDisplayName(favoriteTrackKey, tracks);
  if (displayName && typeof trackOrKey === 'object' && trackOrKey?.name) {
    if (trackOrKey.name.trim().toLowerCase() === displayName.trim().toLowerCase()) return true;
  } else if (displayName && typeof trackOrKey === 'string') {
    if (trackOrKey.trim().toLowerCase() === displayName.trim().toLowerCase()) return true;
  }

  return false;
}

/**
 * Lista de artistas conocidos con comas o ampersands que no deben separarse por coma
 */
const KNOWN_INDIVISIBLE_ARTISTS = [
  'black country, new road',
  'tyler, the creator',
  'earth, wind & fire',
  'crosby, stills, nash & young',
  'emerson, lake & palmer',
  'blood, sweat & tears',
  'peter, paul and mary',
  'tony! toni! toné!',
  'bell biv devoe',
  'sun ra and his arkestra'
  ,'piri & tommy', 'simon & garfunkel', 'belle & sebastian', 'years & years',
  'aly & aj', 'hall & oates', 'brooks & dunn', 'of mice & men', 'mumford & sons',
  'bomba estéreo', 'king gizzard & the lizard wizard', 'amyl and the sniffers',
  'kevis & maykyy', 'harris & ford', 'tegan and sara', 'tegan & sara'
];

/**
 * Convierte el nombre de un artista en un slug URL-friendly para rutas como /artista/Radiohead o /artista/The-Weeknd
 */
export function slugifyArtist(artistName) {
  if (String(artistName || '').trim() === '@') return 'at-band';
  return releaseIdentity.slugify(artistName);
}

/**
 * Divide una cadena de artista(s) en artistas individuales.
 * Soporta casos complejos como:
 * - "piri & tommy, piri, Tommy Villiers" -> ["piri & tommy", "piri", "Tommy Villiers"]
 * - "Rosalía feat. The Weeknd" -> ["Rosalía", "The Weeknd"]
 * - "Tyler, The Creator" -> ["Tyler, The Creator"] (preserva la coma)
 */
export function splitArtists(artistString) {
  if (!artistString) return [];
  const raw = String(artistString).trim();
  if (!raw) return [];
  const lower = raw.toLowerCase();

  for (const exc of KNOWN_INDIVISIBLE_ARTISTS) {
    if (lower === exc) {
      return [{ name: raw, slug: slugifyArtist(raw) }];
    }
  }

  // Protect punctuation inside established artist names before splitting credits.
  const protectedNames = [];
  let protectedRaw = raw;
  for (const name of [...KNOWN_INDIVISIBLE_ARTISTS].sort((a,b)=>b.length-a.length)) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    protectedRaw = protectedRaw.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'giu'), match => {
      protectedNames.push(match);
      return `\uE000${protectedNames.length-1}\uE001`;
    });
  }
  const rawArtists = protectedRaw.split(/\s+(?:feat\.?|ft\.?|featuring|with|&)\s+|,/i).map(part => part.replace(/\uE000(\d+)\uE001/g, (_,index)=>protectedNames[Number(index)]));

  return rawArtists
    .map((name) => {
      const clean = name.trim();
      return {
        name: clean,
        slug: slugifyArtist(clean),
      };
    })
    .filter((a) => a.name.length > 0);
}

/**
 * Busca todos los álbumes de un artista en la colección local de Musiclub.
 * Implementa coincidencia estricta y soporte para colaboraciones y artistas divididos.
 * Previene falsos positivos por substrings (ej. "Bibie" no se confunde con "BIBI").
 */
export function findAlbumsByArtist(albums = [], artistQuery = '') {
  if (!artistQuery || !albums || albums.length === 0) return [];
  const targetSlug = slugifyArtist(artistQuery).toLowerCase();
  const cleanQuery = artistQuery
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  // Helper de normalización profunda para comparar nombres de artista
  const normalize = (str) =>
    String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/['’"”]/g, '')
      .toLowerCase()
      .trim();

  const isMatch = (name) => {
    if (!name) return false;
    const n = normalize(name);
    if (n === cleanQuery) return true;
    if (slugifyArtist(name).toLowerCase() === targetSlug) return true;
    const replaceAnd = (s) => s.replace(/\s+and\s+/g, ' & ');
    if (replaceAnd(n) === replaceAnd(cleanQuery)) return true;
    return false;
  };

  return albums.filter((a) => {
    const artistString = a.artist_name || a.artist || a.artista || '';
    if (!artistString) return false;

    // 1. Coincidencia directa del artista completo
    if (isMatch(artistString)) return true;

    // 2. Coincidencia por artistas individuales separados (ej. "piri & tommy, piri, Tommy Villiers")
    const parsedArtists = splitArtists(artistString);
    if (parsedArtists.some((p) => isMatch(p.name) || p.slug === targetSlug)) {
      return true;
    }

    return false;
  });
}

/**
 * Convierte el nombre de un álbum en un slug URL-friendly para rutas como /albumes/Love-Deluxe.
 * - Convierte el '+' a 'plus' para diferenciar 'MOTOMAMI' de 'MOTOMAMI +' (deluxe).
 * - Quita acentos y caracteres diacríticos.
 * - Normaliza guiones consecutivos y extremos.
 */
export function slugifyAlbum(albumName) {
  return releaseIdentity.slugify(albumName, true);
}

/**
 * Genera un slug completo para un lanzamiento que incluye primero el artista
 * y luego el nombre del release, diferenciando ediciones especiales/deluxe.
 * Ejemplo:
 * - ROSALÍA + MOTOMAMI -> rosalia-motomami
 * - ROSALÍA + MOTOMAMI + -> rosalia-motomami-plus
 */
export function slugifyRelease(artistName, albumName) {
  const aSlug = slugifyArtist(artistName);
  const rSlug = slugifyAlbum(albumName);
  if (aSlug && rSlug) return `${aSlug}-${rSlug}`;
  return rSlug || aSlug || 'release';
}

/**
 * Clasifica y normaliza el tipo de formato/release para rutas y etiquetas.
 * Tipos soportados:
 * - EP -> ruta /eps/:slug, etiqueta 'EPs'
 * - SENCILLO / SINGLE / TRACK -> ruta /sencillos/:slug, etiqueta 'Sencillos'
 * - COMPILACION / COMPILATION -> ruta /compilaciones/:slug, etiqueta 'Compilaciones'
 * - REMIX / REMIXES -> ruta /remixes/:slug, etiqueta 'Remixes'
 * - ALBUM / EN VIVO / SOUNDTRACK / Default -> ruta /albumes/:slug, etiqueta 'Álbumes'
 */
export function getReleaseTypeCategory(rawType = '') {
  const t = String(rawType || '').trim().toUpperCase();
  const spoken={AUDIOLIBRO:['Audiolibros','Audiolibro'],COMEDIA:['Especiales de comedia','Especial de comedia'],EXPERIENCIA_SONORA:['Experiencias sonoras','Experiencia sonora']}[t];
  if(spoken)return {type:t,routePrefix:'albumes',label:spoken[0],singularLabel:spoken[1],catalogFilter:t};

  if (t === 'EP' || t === 'SINGLE_EP' || t === 'EPS') {
    return {
      type: 'EP',
      routePrefix: 'eps',
      label: 'EPs',
      singularLabel: 'EP',
      catalogFilter: 'EP',
    };
  }

  if (
    t === 'SENCILLO' ||
    t === 'SENCILLOS' ||
    t === 'SINGLE' ||
    t === 'SINGLES' ||
    t === 'TRACK' ||
    t === 'CANCIÓN' ||
    t === 'CANCION'
  ) {
    return {
      type: 'SENCILLO',
      routePrefix: 'sencillos',
      label: 'Sencillos',
      singularLabel: 'Sencillo',
      catalogFilter: 'SENCILLO',
    };
  }

  if (
    t === 'COMPILACION' ||
    t === 'COMPILACIÓN' ||
    t === 'COMPILACIONES' ||
    t === 'COMPILATION' ||
    t === 'COMPILATIONS' ||
    t === 'ANTHOLOGY' ||
    t === 'BOXSET'
  ) {
    return {
      type: 'COMPILACION',
      routePrefix: 'compilaciones',
      label: 'Compilaciones',
      singularLabel: 'Compilación',
      catalogFilter: 'COMPILACION',
    };
  }

  if (t === 'REMIX' || t === 'REMIXES' || t === 'REMIXED') {
    return {
      type: 'REMIX',
      routePrefix: 'remixes',
      label: 'Remixes',
      singularLabel: 'Remix',
      catalogFilter: 'REMIX',
    };
  }

  return {
    type: 'ALBUM',
    routePrefix: 'albumes',
    label: 'Álbumes',
    singularLabel: 'Álbum',
    catalogFilter: 'ALBUM',
  };
}

/**
 * Genera la URL canónica e idiomática para un lanzamiento en Musiclub
 * según su formato (EP, Sencillo, Compilación, Remix, Álbum).
 * Incluye primero el artista y luego el nombre del release, diferenciando deluxe/plus.
 * Ejemplo:
 * - ROSALÍA - MOTOMAMI (Álbum) -> /albumes/rosalia-motomami
 * - ROSALÍA - MOTOMAMI + (Álbum) -> /albumes/rosalia-motomami-plus
 * - piri & tommy - about dancing (EP) -> /eps/piri-and-tommy-about-dancing
 */
export function getReleaseUrl(albumOrName, releaseType, maybeArtistName) {
  if (!albumOrName) return '/catalogo';

  let name = '';
  let type = releaseType || '';
  let artist = maybeArtistName || '';

  if (typeof albumOrName === 'object') {
    name = albumOrName.album_name || albumOrName.album || albumOrName.name || '';
    type = albumOrName.release_type || albumOrName.releaseType || releaseType || '';
    artist =
      albumOrName.artist_name ||
      albumOrName.artist ||
      albumOrName.artista ||
      maybeArtistName ||
      '';
  } else {
    name = String(albumOrName);
  }

  // Si tenemos artista, incluir primero el artista y luego el release
  const slug = artist
    ? slugifyRelease(artist, name)
    : slugifyAlbum(name);

  if (!slug) return '/catalogo';

  const category = getReleaseTypeCategory(type);
  return `/${category.routePrefix}/${slug}`;
}

/**
 * Busca un álbum en una lista por su slug (incluyendo formato [artista]-[release] o legado [release]) o por ID.
 * Soporta desambiguación precisa entre versiones estándar y deluxe/plus (ej. MOTOMAMI vs MOTOMAMI +).
 */
export function findAlbumBySlug(albums = [], slug = '') {
  if (!slug || !albums || albums.length === 0) return null;
  const cleanSlug = String(slug).trim().toLowerCase();

  // 1. Coincidencia por slug completo (artista + album, ej. "rosalia-motomami-plus")
  const byFullSlug = albums.find((a) => {
    const art = a.artist_name || a.artist || a.artista || '';
    const alb = a.album_name || a.album || a.name || '';
    return slugifyRelease(art, alb).toLowerCase() === cleanSlug;
  });
  if (byFullSlug) return byFullSlug;

  // 2. Coincidencia por slug solo de álbum (ej. "motomami-plus" o legado "motomami")
  const byAlbumSlug = albums.find(
    (a) => slugifyAlbum(a.album_name || a.album || a.name || '').toLowerCase() === cleanSlug
  );
  if (byAlbumSlug) return byAlbumSlug;

  // 3. Coincidencia por ID directo (UUID de Supabase o numérico)
  const byId = albums.find((a) => String(a.id).toLowerCase() === cleanSlug);
  if (byId) return byId;

  // 4. Si el slug incluye el artista (ej. "rosalia-motomami-plus"), buscar si algún álbum
  // del artista coincide exactamente con la porción del álbum
  const partialMatches = albums.filter((a) => {
    const art = a.artist_name || a.artist || a.artista || '';
    const alb = a.album_name || a.album || a.name || '';
    const artSlug = slugifyArtist(art);
    const albSlug = slugifyAlbum(alb);

    if (artSlug && cleanSlug.startsWith(artSlug)) {
      const remainder = cleanSlug.replace(new RegExp(`^${artSlug}-?`), '');
      if (remainder === albSlug) return true;
    }
    return false;
  });
  if (partialMatches.length > 0) return partialMatches[0];

  // 5. Coincidencia por nombre alfanumérico normalizado
  const targetAlnum = cleanSlug.replace(/[^a-z0-9]/g, '');
  if (targetAlnum) {
    const byNormalizedName = albums.find((a) => {
      const aName = (a.album_name || a.album || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
      return aName && aName === targetAlnum;
    });
    if (byNormalizedName) return byNormalizedName;
  }

  return null;
}

/**
 * Calcula la canción top / corona (👑) de un álbum según las reglas:
 * 1. Si solo hay 1 review: se toma la canción favorita marcada con estrellita (⭐) por ese usuario.
 * 2. Si hay más reviews:
 *    - Se contabilizan las estrellitas de favorita en cada review.
 *    - Si una canción favorita se repite y es común entre usuarios (>= 2 votos), se prioriza esa canción
 *      (desempatando por el promedio más alto si hay varias con la misma cantidad máxima de estrellas).
 *    - Si no hay estrellas repetidas, se toma la de promedio de calificación más alto (avg_rating).
 */
export function calculateAlbumTopTrack(album, reviews = [], computedTrackStats = []) {
  if (!album) return null;

  const albumReviews = Array.isArray(reviews) ? reviews : [];
  const tracksSource = Array.isArray(album.tracks) ? album.tracks : [];

  // Si no hay reviews y no hay trackStats, no hay top track
  if (albumReviews.length === 0 && (!computedTrackStats || computedTrackStats.length === 0)) {
    return null;
  }

  // Asegurar lista de trackStats base
  let statsList = Array.isArray(computedTrackStats) && computedTrackStats.length > 0
    ? [...computedTrackStats]
    : [];

  if (statsList.length === 0 && tracksSource.length > 0) {
    statsList = tracksSource.map((t, idx) => ({
      id: typeof t === 'object' && t.id ? String(t.id) : null,
      name: typeof t === 'string' ? t : (t.name || `Pista ${idx + 1}`),
      track_number: typeof t === 'object' && t.track_number ? t.track_number : idx + 1,
      duration_ms: typeof t === 'object' ? t.duration_ms : undefined,
      rating_count: 0,
      avg_rating: null,
      scores: [],
    }));
  }

  // 1. CASO: Solo 1 Review
  if (albumReviews.length === 1) {
    const singleReview = albumReviews[0];
    const favKey = getReviewFavoriteTrack(singleReview);

    if (favKey) {
      // Buscar en statsList
      let matchedStat = statsList.find((ts, idx) =>
        isFavoriteTrackMatch(ts, favKey, tracksSource, idx)
      );

      let scoreVal = null;
      if (singleReview.track_ratings && typeof singleReview.track_ratings === 'object') {
        const rawScore = singleReview.track_ratings[favKey];
        if (rawScore !== null && rawScore !== undefined && !isNaN(Number(rawScore))) {
          scoreVal = Number(rawScore);
        }
      }
      if (scoreVal === null && matchedStat?.avg_rating !== null && matchedStat?.avg_rating !== undefined) {
        scoreVal = matchedStat.avg_rating;
      }
      if (scoreVal === null) {
        scoreVal = singleReview.rating_general || 10;
      }

      const favDisplayName = matchedStat?.name || getTrackDisplayName(favKey, tracksSource);

      return {
        id: matchedStat?.id || favKey,
        name: favDisplayName,
        avg_rating: parseFloat(Number(scoreVal).toFixed(1)),
        star_votes: 1,
        is_favorite_consensus: true,
      };
    }
  }

  // 2. CASO: Múltiples Reviews (o cálculo general con trackStats)
  if (statsList.length === 0) return null;

  // Tally de votos de estrella (⭐) por cada pista en statsList
  const starVoteCounts = new Array(statsList.length).fill(0);

  albumReviews.forEach((rev) => {
    const favKey = getReviewFavoriteTrack(rev);
    if (favKey) {
      const foundIdx = statsList.findIndex((ts, idx) =>
        isFavoriteTrackMatch(ts, favKey, tracksSource, idx)
      );
      if (foundIdx !== -1) {
        starVoteCounts[foundIdx]++;
      }
    }
  });

  const enrichedTracks = statsList.map((ts, idx) => ({
    ...ts,
    star_votes: starVoteCounts[idx] || 0,
  }));

  const tracksWithScores = enrichedTracks.filter(
    (t) => t.avg_rating !== null || t.star_votes > 0
  );
  if (tracksWithScores.length === 0) return null;

  const maxStarVotes = Math.max(...tracksWithScores.map((t) => t.star_votes));

  // Si hay canciones con estrellas en común repetidas (>= 2 votos)
  if (maxStarVotes >= 2) {
    const topVotedTracks = tracksWithScores.filter((t) => t.star_votes === maxStarVotes);
    // Desempate por mejor avg_rating
    topVotedTracks.sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0));
    const winnerTrack = topVotedTracks[0];
    return {
      id: winnerTrack.id,
      name: winnerTrack.name,
      avg_rating: winnerTrack.avg_rating ?? 10,
      star_votes: winnerTrack.star_votes,
      is_favorite_consensus: true,
    };
  }

  // Si no hay estrellas repetidas (todas tienen 0 o 1 voto), ordenar por mayor calificación promedio
  const sortedByRating = [...tracksWithScores].sort((a, b) => {
    if ((b.avg_rating || 0) !== (a.avg_rating || 0)) {
      return (b.avg_rating || 0) - (a.avg_rating || 0);
    }
    // Desempate por estrella individual o conteo de reseñas
    if (b.star_votes !== a.star_votes) {
      return b.star_votes - a.star_votes;
    }
    return (b.rating_count || 0) - (a.rating_count || 0);
  });

  const topTrack = sortedByRating[0];
  return {
    id: topTrack.id,
    name: topTrack.name,
    avg_rating: topTrack.avg_rating ?? (topTrack.star_votes > 0 ? 10 : null),
    star_votes: topTrack.star_votes,
    is_favorite_consensus: topTrack.star_votes > 0,
  };
}


