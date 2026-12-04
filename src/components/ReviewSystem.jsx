import {ReviewContinuation} from './ReviewContinuation';
import {ReviewRatingStep, ReviewTrackNavigator, ReviewCriteriaNavigator} from './ReviewComposer';
import composer from './ReviewComposer.module.css';
import trackDiscs from '../utils/trackDiscs.cjs';
import {CompactReviewCard} from './CompactReviewCard';
import ReviewCriteria from './ReviewCriteria';
import {DetailLoading} from './DetailLoading';
import {createRequestCache} from '../services/requestCache.mjs';
import MoodIcon from './MoodIcon';
import { InterfaceText, UiIcon } from './UiIcon';
import React, { useState, useEffect, useCallback } from 'react';
import { useReviewAccess } from '../hooks/useReviewAccess';
import { supabaseService,supabase } from '../services/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { authenticatedFetch } from '../services/authenticatedFetch';
import {
  getWeightedReviewScore,
  getAlbumWeightedAverage,
  getTrackDisplayName,
  EMOTIONS,
  getEmotionForScore,
  getEmotionFromReview,
  getReviewFavoriteTrack,
  isFavoriteTrackMatch,
  getTopRatedTrack,
} from '../utils/ratingUtils';
import { clearPublicCatalog } from '../services/publicCatalog';
import {isSingleTrackRelease} from '../utils/releaseScoring.cjs';
import { reviewAssessment } from '../utils/reviewAssessment';
import { restoreReviewDraft } from '../utils/reviewDraft.mjs';
import { ShareReviewModal } from './ShareReviewModal';
import { registerUntranslatableEntities } from '../utils/translateCrashGuard';

const reviewSnapshots=createRequestCache({ttl:300000,maxEntries:24});

const CRITERIOS = [
  {
    id: 'produccion',
    label: '🎛️ Producción',
    desc: 'Evalúa la calidad de producción, mezcla y diseño de sonido.',
    max: 5,
  },
  {
    id: 'composicion',
    label: '🎵 Composición',
    desc: 'Evalúa las melodías, armonías, arreglos y estructura musical.',
    max: 5,
  },
  {
    id: 'letras',
    label: '📝 Letras',
    desc: 'Evalúa el contenido lírico, mensajes, poesía y narrativa.',
    max: 5,
  },
  {
    id: 'originalidad',
    label: '💡 Originalidad',
    desc: 'Evalúa la innovación, propuesta única y frescura sonora.',
    max: 5,
  },
  {
    id: 'cohesion',
    label: '🔗 Cohesión',
    desc: 'Evalúa cómo fluyen las canciones juntas como proyecto unificado.',
    max: 5,
  },
  {
    id: 'replay',
    label: '🔄 Replay Value',
    desc: '¿Qué tantas ganas te deja de volver a escucharlo completo?',
    max: 5,
  },
  {
    id: 'general',
    label: '⭐ Calificación General',
    desc: 'Tu valoración global e independiente para el álbum.',
    max: 10,
  },
];

export function ReviewSystem({
  album,
  onReviewSubmitted,
  isFromSpotify = false,
  isIndividual = false,
  tracks = [],
  user: propUser = null,
  showTrackReviews = true,
  onToggleTrackReviews = null,
  initialEditing = false,
  initialReview = null,
  hideOtherReviews = false,
  isModal = false,
  embedded = false,
  onCancelEdit = null,
}) {
  const auth = useAuth();
  const user = propUser || auth.user;
  const reviewAccess = useReviewAccess(album?.id, user?.id);
  const loginWithGoogle = auth.loginWithGoogle;

  const [showReviewForm, setShowReviewForm] = useState(isIndividual);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [ratings, setRatings] = useState({});
  const [trackRatings, setTrackRatings] = useState({});
  const [storedFavoriteTrack, setFavoriteTrack] = useState(null);
  const [selectedFeeling, setSelectedFeeling] = useState(null);
  const [comment, setComment] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  // Wizard state: 'tracks' | 'criteria' | 'summary'
  const [wizardStep, setWizardStep] = useState('tracks');
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [currentCriterionIndex, setCurrentCriterionIndex] = useState(0);


  const idsKey=JSON.stringify([...new Set(album?.edition_member_ids || (album?.id?[album.id]:[]))].sort());
  const reviewKey=JSON.stringify([user?.id || 'guest',idsKey]);
  const reviewSequence=React.useRef(0);
  const loadReviews=useCallback(async(force=false)=>{
    const request=++reviewSequence.current;
    const ids=JSON.parse(idsKey);
    if(!ids.length||String(ids[0]).startsWith('spotify_')){setReviews([]);setLoading(false);return;}
    if(force)reviewSnapshots.invalidate(reviewKey);
    if(!reviewSnapshots.peek(reviewKey))setLoading(true);
    try{
      const data=await reviewSnapshots.read(reviewKey,async()=>{
        const identity=async()=>((await supabase.auth.getSession()).data.session?.user?.id || null);
        if(user?.id&&await identity()!==user.id)throw new Error('La sesión cambió');
        const publicRows=(await Promise.all(ids.map(id=>supabaseService.getReviews(id)))).flat();
        const own=user?.id?(await Promise.all(ids.map(id=>supabaseService.getOwnReview(id)))).filter(Boolean).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))[0]:null;
        if(user?.id&&await identity()!==user.id)throw new Error('La sesión cambió');
        return publicRows.sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))).map(r=>r.id===own?.id?{...r,...own}:r);
      });
      if(request===reviewSequence.current)setReviews(data);
    }catch(error){if(request===reviewSequence.current)setError('No se pudieron cargar las reseñas. Inténtalo de nuevo.');}
    finally{if(request===reviewSequence.current)setLoading(false);}
  },[reviewKey,idsKey,user?.id]);
  useEffect(()=>{loadReviews();return()=>{reviewSequence.current++;};},[loadReviews]);

  // Blindaje universal de álbum, artista, pistas y reviewers contra traducción (V.8.11)
  useEffect(() => {
    const rels = [];
    const arts = [];
    const peeps = [];

    if (album) {
      if (album.album_name || album.album) rels.push(album.album_name || album.album);
      if (album.artist_name || album.artista) arts.push(album.artist_name || album.artista);
    }
    const effectiveTracksList = tracks && tracks.length > 0 ? tracks : (album?.tracks || []);
    effectiveTracksList.forEach((t) => {
      if (typeof t === 'string') rels.push(t);
      else if (t?.name) rels.push(t.name);
    });
    if (reviews && reviews.length > 0) {
      reviews.forEach((r) => {
        if (r.reviewer_name) peeps.push(r.reviewer_name);
      });
    }
    if (user?.name) peeps.push(user.name);

    if (rels.length > 0 || arts.length > 0 || peeps.length > 0) {
      registerUntranslatableEntities({ releases: rels, artists: arts, people: peeps });
    }
  }, [album, tracks, reviews, user?.name]);

  const draftKey = album?.id && user?.id ? `musiclub_draft_${album.id}_${user.id}` : null;
  const legacyDraftKey = album?.id ? `musiclub_draft_${album.id}` : null;
  const [draftReadyKey, setDraftReadyKey] = useState(null);
  const [restoredDraft, setRestoredDraft] = useState(null);
  const draftSubmittedRef = React.useRef(false);
  const clearStoredDraft = () => {
    if (!draftKey) return;
    localStorage.removeItem(draftKey);
    const legacy = localStorage.getItem(legacyDraftKey);
    if (legacy && restoreReviewDraft(JSON.parse(legacy), user)) localStorage.removeItem(legacyDraftKey);
  };

  // Restore draft on mount or when album.id changes
  useEffect(() => {
    let restored = null;
    try {
      const saved = draftKey && (localStorage.getItem(draftKey) || localStorage.getItem(legacyDraftKey));
      if (saved) restored = restoreReviewDraft(JSON.parse(saved), user);
    } catch (e) {
      console.warn('Error reading review draft from localStorage', e);
    }
    setRatings(restored?.ratings || {});
    setTrackRatings(restored?.trackRatings || {});
    setFavoriteTrack(restored?.favoriteTrack ?? null);
    setSelectedFeeling(restored?.selectedFeeling || null);
    setComment(typeof restored?.comment === 'string' ? restored.comment : '');
    setWizardStep(restored?.wizardStep || 'tracks');
    setCurrentTrackIndex(restored?.currentTrackIndex || 0);
    setCurrentCriterionIndex(restored?.currentCriterionIndex || 0);
    setIsEditing(Boolean(restored?.isEditing));
    draftSubmittedRef.current = false;
    setRestoredDraft(restored);
    setDraftReadyKey(draftKey);
  }, [draftKey, legacyDraftKey, user?.email]);

  useEffect(() => {
    if (user) {
      setUserName(user.name || user.email?.split('@')[0] || '');
      setUserEmail(user.email || '');
    } else {
      setUserName('');
      setUserEmail('');
    }
  }, [user]);

  const rawEffectiveTracks =
    tracks && tracks.length > 0
      ? tracks
      : album?.tracks && Array.isArray(album.tracks)
        ? album.tracks
        : [];

  const getTrackKey = (t, idx) => {
    if (!t) return String(idx);
    if (typeof t === 'string') return t;
    return t.id || t.spotify_id || t.name || String(idx);
  };

  const effectiveTracks = trackDiscs.normalizeTrackDiscs(rawEffectiveTracks);
  const scoringRelease = {...album,tracks:effectiveTracks};
  const singleTrackRelease = isSingleTrackRelease(scoringRelease);
  const favoriteTrack = singleTrackRelease ? null : storedFavoriteTrack;
  const shouldShowTracks = singleTrackRelease || isIndividual || showTrackReviews;
  const getTrackName = (t, idx) => {
    if (!t) return `Pista ${idx + 1}`;
    if (typeof t === 'string') return t;
    return t.name || `Pista ${t.track_number || idx + 1}`;
  };

  const getTrackRating = (track, idx, ratingsMap = trackRatings) => {
    if (!track || !ratingsMap) return undefined;

    // 1. Coincidencia directa por key
    const key = getTrackKey(track, idx);
    if (ratingsMap[key] !== undefined) return ratingsMap[key];

    // 2. Si track es objeto: por id, spotify_id, name o nombre sin espacios
    if (typeof track === 'object') {
      if (track.id && ratingsMap[track.id] !== undefined)
        return ratingsMap[track.id];
      if (track.spotify_id && ratingsMap[track.spotify_id] !== undefined)
        return ratingsMap[track.spotify_id];

      if (track.name) {
        if (ratingsMap[track.name] !== undefined) return ratingsMap[track.name];
        const trimmedName = track.name.trim();
        if (ratingsMap[trimmedName] !== undefined)
          return ratingsMap[trimmedName];

        const match = Object.entries(ratingsMap).find(
          ([k]) => k.trim().toLowerCase() === trimmedName.toLowerCase()
        );
        if (match && match[1] !== undefined) return match[1];
      }
    } else if (typeof track === 'string') {
      if (ratingsMap[track] !== undefined) return ratingsMap[track];
      const trimmed = track.trim();
      if (ratingsMap[trimmed] !== undefined) return ratingsMap[trimmed];
      const match = Object.entries(ratingsMap).find(
        ([k]) => k.trim().toLowerCase() === trimmed.toLowerCase()
      );
      if (match && match[1] !== undefined) return match[1];
    }

    // 3. Por número de pista o índice
    const trackNum =
      typeof track === 'object' && track.track_number
        ? String(track.track_number)
        : null;
    if (trackNum && ratingsMap[trackNum] !== undefined)
      return ratingsMap[trackNum];
    if (ratingsMap[String(idx + 1)] !== undefined)
      return ratingsMap[String(idx + 1)];
    if (ratingsMap[String(idx)] !== undefined) return ratingsMap[String(idx)];

    return undefined;
  };

  // Ensure default wizard step is valid ('tracks' or 'criteria')
  useEffect(() => {
    if(singleTrackRelease && wizardStep === 'criteria'){setWizardStep('tracks');return;}
    if (wizardStep === 'user' || (wizardStep === 'tracks' && !shouldShowTracks)) {
      setWizardStep(
        shouldShowTracks && effectiveTracks.length > 0 ? 'tracks' : 'criteria'
      );
    }
  }, [wizardStep, shouldShowTracks, effectiveTracks.length,singleTrackRelease]);

  // Auto-save draft changes to localStorage
  useEffect(() => {
    if (!draftKey || draftReadyKey !== draftKey || isSubmitting || success || draftSubmittedRef.current) return;
    try {
      const hasChanges =
        Object.keys(trackRatings).length > 0 ||
        comment.trim().length > 0 ||
        currentTrackIndex > 0 ||
        currentCriterionIndex > 0 ||
        Object.keys(ratings).length > 0 || favoriteTrack !== null || selectedFeeling !== null || wizardStep !== 'tracks';

      if (hasChanges) {
        const draft = {
          version: 2,
          userId: user.id,
          isEditing,
          ratings,
          trackRatings,
          favoriteTrack,
          selectedFeeling,
          comment,
          wizardStep,
          currentTrackIndex,
          currentCriterionIndex,
          userName,
          userEmail,
          updatedAt: Date.now(),
        };
        localStorage.setItem(draftKey, JSON.stringify(draft));
      } else {
        localStorage.removeItem(draftKey);
      }
    } catch (e) {
      console.warn('Error saving review draft to localStorage', e);
    }
  }, [
    draftKey,
    draftReadyKey,
    isEditing,
    success,
    ratings,
    trackRatings,
    favoriteTrack,
    selectedFeeling,
    comment,
    wizardStep,
    currentTrackIndex,
    currentCriterionIndex,
    userName,
    userEmail,
    isSubmitting,
  ]);

  const handleResetDraft = () => {
    draftSubmittedRef.current = false;
    if (draftKey) {
      try {
        clearStoredDraft();
      } catch (e) {}
    }
    setRatings({});
    setRestoredDraft(null);
    setTrackRatings({});
    setFavoriteTrack(null);
    setSelectedFeeling(null);
    setComment('');
    setCurrentTrackIndex(0);
    setCurrentCriterionIndex(0);
    setWizardStep(
      shouldShowTracks && effectiveTracks.length > 0 ? 'tracks' : 'criteria'
    );
    setError(null);
  };

  const currentUserEmail = (user?.email || userEmail || '')
    .trim()
    .toLowerCase();
  const currentUserName = (user?.name || userName || '').trim().toLowerCase();
  const currentUserAvatar = user?.avatar_url || user?.avatar || null;
  const currentUserId = user?.id || null;

  const foundReviewInList = reviews.find((r) => {
    if (currentUserId && r.user_id && String(r.user_id) === String(currentUserId))
      return true;
    const revEmail = (r.reviewer_email || '').trim().toLowerCase();
    const revName = (r.reviewer_name || '').trim().toLowerCase();
    const revAvatar = r.reviewer_avatar || r.avatar_url || null;
    if (currentUserEmail && revEmail && revEmail === currentUserEmail)
      return true;
    if (currentUserName && revName && revName === currentUserName) return true;
    if (currentUserAvatar && revAvatar && revAvatar === currentUserAvatar)
      return true;
    return false;
  });

  const existingUserReview = foundReviewInList || initialReview || null;
  const hasAlreadyReviewed = !!existingUserReview;

  const handleStartEditing = () => {
    if (!existingUserReview) return;
    draftSubmittedRef.current = false;
    setIsEditing(true);
    setShowReviewForm(true);
    setRatings({
      produccion: existingUserReview.rating_produccion ?? null,
      composicion: existingUserReview.rating_composicion ?? null,
      letras: existingUserReview.rating_letras ?? null,
      originalidad: existingUserReview.rating_originalidad ?? null,
      cohesion: existingUserReview.rating_cohesion ?? null,
      replay: existingUserReview.rating_replay ?? null,
      general: existingUserReview.rating_general ?? null,
    });

    const rawTrackRatings =
      existingUserReview.track_ratings || existingUserReview.trackRatings || {};
    const normalized = {};

    if (effectiveTracks.length > 0) {
      effectiveTracks.forEach((track, idx) => {
        const val = getTrackRating(track, idx, rawTrackRatings);
        const key = getTrackKey(track, idx);
        if (val !== undefined && !isNaN(Number(val))) {
          normalized[key] = Number(val);
        }
      });
    }

    // Conservar llaves originales de rawTrackRatings por si acaso
    Object.entries(rawTrackRatings).forEach(([k, v]) => {
      if (v !== undefined && !isNaN(Number(v)) && normalized[k] === undefined) {
        normalized[k] = Number(v);
      }
    });

    setTrackRatings(normalized);
    const initialFav =
      existingUserReview.favorite_track ||
      existingUserReview.favoriteTrack ||
      getTopRatedTrack(normalized, false) ||
      null;
    setFavoriteTrack(initialFav);
    const emotionFromReview = getEmotionFromReview(existingUserReview);
    setSelectedFeeling(
      existingUserReview.feeling || emotionFromReview?.text || null
    );
    setComment(existingUserReview.comment || '');
    setCurrentTrackIndex(0);
    setCurrentCriterionIndex(0);
    setWizardStep(
      shouldShowTracks && effectiveTracks.length > 0 ? 'tracks' : 'criteria'
    );
    setError(null);
  };

  // Auto-activar modo edición si viene initialEditing=true
  const hasAutoStartedRef = React.useRef(false);
  useEffect(() => {
    if (draftReadyKey === draftKey && initialEditing && existingUserReview && !isEditing && !hasAutoStartedRef.current) {
      hasAutoStartedRef.current = true;
      handleStartEditing();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialEditing, existingUserReview, isEditing, draftReadyKey, draftKey]);

  const handleCancelEditing = () => {
    setIsEditing(false);
    setError(null);
    if (onCancelEdit) {
      onCancelEdit();
    }
  };

  const handleSubmitReview = async (e) => {
    if (e) e.preventDefault();
    setError(null);
    setSuccess(false);
    setIsSubmitting(true);

    if (hasAlreadyReviewed && !isEditing) {
      setError('Ya has enviado una reseña para este álbum previamente.');
      setIsSubmitting(false);
      return;
    }

    const missingCriterios = singleTrackRelease ? [] : CRITERIOS.filter((c) => !ratings[c.id]);
    if (missingCriterios.length > 0) {
      setError(`Por favor califica todos los criterios`);
      setIsSubmitting(false);
      return;
    }

    if (shouldShowTracks && effectiveTracks.length > 0) {
      const missingTracks = effectiveTracks.filter(
        (track, idx) => getTrackRating(track, idx) === undefined
      );
      if (missingTracks.length > 0) {
        setError(
          `Por favor califica todas las canciones (faltan ${missingTracks.length})`
        );
        setIsSubmitting(false);
        return;
      }
    }

    if (!user || !user.email) {
      setIsSubmitting(false);
      await loginWithGoogle();
      return;
    }

    const finalReviewerName = (
      user.name ||
      user.email.split('@')[0] ||
      'Miembro Musiclub'
    ).trim();
    const finalReviewerEmail = user.email.trim();

    const finalTrackRatings = {};
    if (effectiveTracks.length > 0) {
      effectiveTracks.forEach((track, idx) => {
        const score = getTrackRating(track, idx);
        if (score !== undefined) {
          const key = getTrackKey(track, idx);
          finalTrackRatings[key] = Number(score);
        }
      });
    } else {
      Object.assign(finalTrackRatings, trackRatings);
    }

    // Calcular sentimiento predeterminado si el usuario no eligió uno explícito
    const currentScore = getWeightedReviewScore({
      albums:scoringRelease,
      track_ratings: finalTrackRatings,
      rating_produccion: ratings.produccion,
      rating_composicion: ratings.composicion,
      rating_letras: ratings.letras,
      rating_originalidad: ratings.originalidad,
      rating_cohesion: ratings.cohesion,
      rating_replay: ratings.replay,
      rating_general: ratings.general,
    });
    const defaultEmotion = getEmotionForScore(currentScore);
    const finalFeeling =
      selectedFeeling || defaultEmotion?.text || 'Relajado / Conectado';

    // Determinar canción favorita: manual o por máxima nota (desempate aleatorio si hay empate)
    const finalFavoriteTrack =
      singleTrackRelease ? null : (favoriteTrack || getTopRatedTrack(finalTrackRatings, false) || null);

    let assessment;
    try { assessment = reviewAssessment(ratings, finalTrackRatings,scoringRelease); } catch (error) { setError(error.message); setIsSubmitting(false); return; }
    const reviewData = {
      albumId: album.id,
      reviewerName: finalReviewerName,
      reviewerEmail: finalReviewerEmail,
      reviewerAvatar:
        currentUserAvatar ||
        user?.avatar_url ||
        user?.avatar ||
        existingUserReview?.reviewer_avatar ||
        null,
      ...assessment,
      feeling: finalFeeling,
      favoriteTrack: finalFavoriteTrack,
      comment: comment.trim(),
    };

    try {
      let targetAlbumId = isEditing && existingUserReview?.album_id ? existingUserReview.album_id : album.id;

      // Auto-creación On-Demand en Supabase si el álbum viene de Spotify o aún no existe en BD
      if (
        isFromSpotify ||
        album.is_on_demand ||
        (typeof album.id === 'string' && album.id.startsWith('spotify_')) ||
        !album.id
      ) {
        try {
          const allAlbums = await supabaseService.getAllAlbums();
          const targetName = (
            album.album_name ||
            album.album ||
            album.name ||
            ''
          )
            .toLowerCase()
            .trim();
          const targetArtist = (
            album.artist_name ||
            album.artist ||
            album.artista ||
            ''
          )
            .toLowerCase()
            .trim();

          const existing = (allAlbums || []).find((a) => {
            const aName = (a.album_name || a.album || '').toLowerCase().trim();
            const aArtist = (
              a.artist_name ||
              a.artist ||
              a.artista ||
              ''
            )
              .toLowerCase()
              .trim();
            return aName === targetName && aArtist === targetArtist;
          });

          if (existing && existing.id) {
            targetAlbumId = existing.id;
          } else {
            const trackList = (album.tracks || []).map((t) =>
              typeof t === 'string' ? {name:t} : t
            );
            const newAlbum = await supabaseService.createAlbumWithTracks({
              albumName: album.album_name || album.album || album.name,
              artistName: album.artist_name || album.artist || album.artista,
              imageUrl:
                album.image_url ||
                album.imagen ||
                album.image ||
                album.cover_image,
              spotifyLink:
                album.spotify_link ||
                album.spotifyUrl ||
                (album.spotify_id
                  ? `https://open.spotify.com/album/${album.spotify_id}`
                  : null),
              tracks: trackList,
              releaseDate: album.release_date || album.releaseDate || null,
              releaseYear: album.release_year || album.releaseYear || null,
              status: 'INDIVIDUAL',
              addedBy: finalReviewerName,
              addedByEmail: finalReviewerEmail,
              reviews_enabled: true,
            });
            targetAlbumId = newAlbum.id;
          }
        } catch (createErr) {
          console.error(
            'Error al registrar álbum on-demand en Supabase:',
            createErr
          );
          throw new Error(
            `No se pudo registrar el álbum en la base de datos: ${createErr.message}`
          );
        }
      }

      reviewData.albumId = targetAlbumId;

      if (isEditing && existingUserReview?.id) {
        await supabaseService.updateReview(existingUserReview.id, reviewData);
      } else {
        await supabaseService.submitReview(reviewData);
        clearPublicCatalog();
      }
      await authenticatedFetch('/api/catalog', { method: 'POST' }).catch(() => {});

      // Clear draft on successful submission
      draftSubmittedRef.current = true;
      if (draftKey) {
        try {
          clearStoredDraft();
        } catch (e) {}
      }

      window.dispatchEvent(new CustomEvent('musiclub:review-saved'));
      setSuccess(true);
      setIsEditing(false);

      if (!isIndividual && !isEditing) {
        if (!user) {
          setUserName('');
          setUserEmail('');
        }
        setShowReviewForm(false);
        if (onToggleTrackReviews) {
          onToggleTrackReviews();
        }
      }

      await loadReviews(true);
      if (onReviewSubmitted) onReviewSubmitted();
      setTimeout(() => setSuccess(false), 3500);
    } catch (error) {
      setError(error.message || 'Error al guardar la review');
    }
    setIsSubmitting(false);
  };

  const handleRatingChange = (criterioId, value) => {
    setRatings((prev) => ({
      ...prev,
      [criterioId]: parseInt(value, 10),
    }));
  };

  const handleTrackRatingChange = (trackId, value) => {
    setTrackRatings((prev) => ({
      ...prev,
      [trackId]: parseInt(value, 10),
    }));
  };

  const average = getAlbumWeightedAverage(reviews);
  const areAllCriteriaRated = singleTrackRelease || CRITERIOS.every(c => Number.isInteger(ratings[c.id]) && ratings[c.id] >= 1 && ratings[c.id] <= c.max);
  const areAllTracksRated = shouldShowTracks
    ? effectiveTracks.length > 0 &&
      effectiveTracks.every(
        (track, idx) => getTrackRating(track, idx) !== undefined
      )
    : true;
  const trackProgress = shouldShowTracks
    ? effectiveTracks.filter(
        (track, idx) => getTrackRating(track, idx) !== undefined
      ).length
    : 0;

  const safeTrackIndex = Math.min(
    Math.max(0, currentTrackIndex),
    Math.max(0, effectiveTracks.length - 1)
  );
  const currentTrack = effectiveTracks[safeTrackIndex] || null;

  const safeCriterionIndex = Math.min(
    Math.max(0, currentCriterionIndex),
    CRITERIOS.length - 1
  );
  const currentCriterion = CRITERIOS[safeCriterionIndex] || CRITERIOS[0];

  const formatDuration = (ms) => {
    if (!ms) return null;
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const getRatingBadgeColor = (val, max = 10) => {
    const norm = (val / max) * 10;
    if (norm >= 8.5)
      return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    if (norm >= 7) return 'bg-green-500/20 text-green-400 border-green-500/30';
    if (norm >= 5)
      return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    return 'bg-red-500/20 text-red-400 border-red-500/30';
  };

  if (!album) return null;

  if (reviewAccess !== true) return <div role="status" className="rounded-2xl border border-amber-400/20 bg-amber-500/10 p-5 text-center text-sm text-amber-100"><InterfaceText>{reviewAccess === null ? 'Comprobando disponibilidad de reseñas…' : '🔒 Las reseñas de este release están cerradas. El administrador controla cuándo se habilitan.'}</InterfaceText></div>;

  return (
    <div className={isModal ? 'space-y-4' : 'space-y-6'}>
      {/* ======================================================== */}
      {/* SECCIÓN 1: MI REVIEW (CALIFICAR / VER / EDITAR)         */}
      {/* ======================================================== */}
      <div>
        {hasAlreadyReviewed && !isEditing ? (
          /* TU REVIEW REGISTRADA (Con botón Editar) */
          <div
            className={`rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-7 border shadow-2xl relative overflow-hidden transition-all duration-500 ${
              isIndividual
                ? 'bg-linear-to-br from-[#0b172a] via-[#0d1d36] to-[#081120] border-emerald-500/40 shadow-[0_0_40px_rgba(16,185,129,0.15)]'
                : 'bg-linear-to-br from-[#0e1b2b] to-[#09111c] border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.12)]'
            }`}
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5 mb-5 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center font-bold text-sm shadow-[0_0_10px_rgba(16,185,129,0.3)] shrink-0">
                  ✓
                </div>
                <div>
                  <h5 className="text-white font-bold text-sm sm:text-base flex items-center gap-2">
                    <span>Tu Review Registrada</span>
                  </h5>
                  <p className="text-emerald-400/80 text-xs mt-2">
                    Ya calificaste este álbum. Puedes editar tu review en
                    cualquier momento.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setShowShareModal(true)}
                  className="w-full sm:w-auto px-4 py-2.5 bg-linear-to-r from-pink-500/25 via-purple-500/25 to-indigo-500/25 hover:from-pink-500/35 hover:to-indigo-500/35 text-pink-300 hover:text-white border border-pink-400/40 hover:border-pink-400/70 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(245,87,108,0.2)] active:scale-95 shrink-0 cursor-pointer"
                  title="Compartir review en redes sociales en formato celular / story"
                >
                  <span><InterfaceText>{"📱"}</InterfaceText></span> Compartir Story
                </button>

                <button
                  type="button"
                  onClick={handleStartEditing}
                  className="w-full sm:w-auto px-4 py-2.5 bg-linear-to-r from-cyan-500/20 via-blue-500/20 to-cyan-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 text-cyan-300 hover:text-white border border-cyan-400/30 hover:border-cyan-400/60 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.15)] active:scale-95 shrink-0 cursor-pointer"
                >
                  <span><InterfaceText>{"✏️"}</InterfaceText></span> Editar Review
                </button>
              </div>
            </div>

            <div className="space-y-4 sm:space-y-5">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-black/40 p-4 sm:p-5 rounded-2xl border border-white/10">
                <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-3.5 min-w-0 text-center sm:text-left w-full sm:w-auto">
                  {existingUserReview?.reviewer_avatar ||
                  user?.user_metadata?.avatar_url ||
                  user?.avatar_url ? (
                    <img
                      src={
                        existingUserReview?.reviewer_avatar ||
                        user?.user_metadata?.avatar_url ||
                        user?.avatar_url
                      }
                      alt={
                        existingUserReview?.reviewer_name ||
                        user?.name ||
                        'Reviewer'
                      }
                      className="w-16 h-16 sm:w-11 sm:h-11 rounded-full object-cover border border-emerald-500/40 shrink-0 shadow-md"
                    />
                  ) : (
                    <div className="w-16 h-16 sm:w-11 sm:h-11 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center font-bold text-sm sm:text-xs text-center shrink-0 px-1 shadow-md">
                      {(existingUserReview?.reviewer_name ||
                        user?.name ||
                        'U')[0].toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex flex-col items-center sm:items-start">
                    <div className="text-white font-bold text-sm sm:text-base truncate max-w-full">
                      {existingUserReview?.reviewer_name ||
                        user?.name ||
                        'Tu Usuario'}
                    </div>
                    <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap mt-0.5">
                      <span className="text-white/40 text-xs">
                        {existingUserReview?.created_at
                          ? new Date(
                              existingUserReview.created_at
                            ).toLocaleDateString('es-ES', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })
                          : 'Evaluado'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-center sm:justify-end gap-3 self-stretch sm:self-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-white/10">
                  {(() => {
                    const emotionObj = getEmotionFromReview(existingUserReview);
                    return emotionObj ? (
                      <span
                        className={`text-[11px] px-2.5 py-1 rounded-full border font-bold flex items-center gap-1.5 shadow-sm ${emotionObj.badgeClass}`}
                        title={emotionObj.description}
                      >
                        <span className="text-xl"><MoodIcon mood={emotionObj.id} size={32}/></span>
                        <span className="hidden sm:inline">
                          <InterfaceText>{emotionObj.label}</InterfaceText>
                        </span>
                      </span>
                    ) : null;
                  })()}
                  <div aria-label="Promedio ponderado de tu reseña" className="text-2xl sm:text-3xl font-black text-emerald-300 flex items-center gap-1.5"><InterfaceText>{" ★"}</InterfaceText>{' '}
                    {getWeightedReviewScore(existingUserReview)?.toFixed(2) ??
                      existingUserReview.rating_general ??
                      '10'}
                  </div>
                </div>
              </div>

              {existingUserReview.comment && (
                <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                  <div className="text-white/40 text-xs mb-1.5 font-semibold uppercase tracking-wider">
                    Tu Comentario:
                  </div>
                  <p className="text-white/90 text-sm italic leading-relaxed">
                    "{existingUserReview.comment}"
                  </p>
                </div>
              )}

              <ReviewCriteria review={existingUserReview}/>

              {/* Canción Favorita */}
              {(() => {
                const favTrack = getReviewFavoriteTrack(existingUserReview,scoringRelease);
                if (!favTrack) return null;
                const favName = getTrackDisplayName(
                  favTrack,
                  effectiveTracks.length > 0 ? effectiveTracks : album?.tracks
                );
                return (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs bg-linear-to-r from-amber-500/20 via-yellow-500/10 to-transparent border border-amber-400/40 p-3 rounded-xl text-amber-200 font-medium">
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-base"><InterfaceText>{"⭐"}</InterfaceText></span>
                      <span className="text-amber-400 font-bold uppercase tracking-wider text-[11px]">
                        Canción Favorita:
                      </span>
                    </div>
                    <span
                      className="font-bold text-amber-200 text-sm pl-6 sm:pl-0 truncate"
                      title={favName}
                    >
                      {favName}
                    </span>
                  </div>
                );
              })()}

              {/* Canciones Calificadas */}
              {existingUserReview.track_ratings &&
                Object.keys(existingUserReview.track_ratings).length > 0 && (
                  <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-2.5">
                    <div className="text-white/40 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                      <span><InterfaceText>{"🎵"}</InterfaceText></span> Canciones Calificadas:
                    </div>
                    <div className="flex flex-wrap gap-2 max-h-44 overflow-y-auto custom-scrollbar pr-1">
                      {Object.entries(existingUserReview.track_ratings).map(
                        ([tId, rating], idx) => {
                          const trackName = getTrackDisplayName(
                            tId,
                            effectiveTracks.length > 0
                              ? effectiveTracks
                              : album?.tracks
                          );
                          const isFav = isFavoriteTrackMatch(
                            tId,
                            getReviewFavoriteTrack(existingUserReview,scoringRelease),
                            effectiveTracks.length > 0
                              ? effectiveTracks
                              : album?.tracks,
                            idx
                          );
                          return (
                            <span
                              key={tId}
                              className={`text-xs px-3 py-1.5 rounded-xl border flex items-center gap-2 transition-all ${
                                isFav
                                  ? 'bg-amber-500/20 border-amber-400/40 text-amber-200 font-bold shadow-[0_0_12px_rgba(251,191,36,0.2)]'
                                  : 'bg-black/50 border-white/10 text-white/80'
                              }`}
                            >
                              <span><InterfaceText>{isFav ? '⭐' : '🎵'}</InterfaceText></span>
                              <span
                                className="max-w-[160px] truncate"
                                title={trackName}
                              >
                                {trackName}
                              </span>
                              <span
                                className={`font-bold font-mono ml-1 ${isFav ? 'text-amber-300' : 'text-emerald-300'}`}
                              ><InterfaceText>{" ★ "}</InterfaceText>{rating}
                              </span>
                              {isFav && (
                                <span className="text-[9px] bg-amber-400/20 text-amber-300 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                                  Fav
                                </span>
                              )}
                            </span>
                          );
                        }
                      )}
                    </div>
                  </div>
                )}
            </div>
          </div>
        ) : showReviewForm || isIndividual || isEditing ? (
          <div
            role="group"
            aria-label="Formulario de reseña"
            className={`${composer.composer} ${isModal || embedded ? composer.embedded : ''}`}
          >
            {!isModal && <header className={composer.context}>
              <img className={composer.cover} src={album.image_url || album.imagen || '/musiclub_logo_corchea.png'} alt="" onError={event => {event.currentTarget.onerror=null;event.currentTarget.src='/musiclub_logo_corchea.png';}}/>
              <div className={composer.releaseContext}><strong translate="no">{album.album_name || album.album || 'Tu reseña'}</strong><p translate="no">{album.artist_name || album.artista}</p></div>
              {user && <div className={composer.identity}>{user.avatar && <img src={user.avatar} alt=""/>}<span>{user.name || user.email?.split('@')[0]}</span></div>}
              <p className={composer.draftStatus}><UiIcon name="check" size={14}/>{isEditing ? 'Editando reseña' : 'Borrador automático'}</p>
              {isEditing ? <button type="button" onClick={handleCancelEditing} className="text-xs text-slate-300 hover:text-white px-2 py-2">Cancelar Edición</button> : !isIndividual ? <button type="button" aria-label="Cerrar reseña" className="p-2 text-slate-400 hover:text-white" onClick={()=>{setShowReviewForm(false);onToggleTrackReviews?.();}}><UiIcon name="close" size={18}/></button> : null}
            </header>}

            {!user ? (
              <div className="py-8 sm:py-10 px-4 text-center space-y-4 sm:space-y-5 relative z-10">
                <div className="w-16 h-16 mx-auto rounded-3xl bg-linear-to-tr from-[#f5576c]/20 to-[#f093fb]/20 border border-[#f5576c]/30 flex items-center justify-center text-3xl shadow-[0_0_30px_rgba(245,87,108,0.25)]"><InterfaceText>{" ⭐ "}</InterfaceText></div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h4 className="text-xl sm:text-2xl font-black text-white">
                    Inicia Sesión con Google para Calificar
                  </h4>
                  <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                    Para calificar este álbum, ganar XP y registrar tu
                    puntuación en tu perfil de Musiclub, es obligatorio iniciar
                    sesión con tu cuenta de Google.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={loginWithGoogle}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-3.5 bg-white text-black font-extrabold text-sm rounded-2xl shadow-xl hover:bg-slate-100 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Iniciar Sesión con Google</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                {restoredDraft && <p role="status" className={composer.draftNotice}>
                  {restoredDraft.migrated ? 'Recuperamos tu borrador anterior. Los criterios con notas automáticas quedan pendientes de confirmar.' : 'Retomaste tu borrador en el paso donde lo dejaste. Solo se conservan las notas que seleccionaste.'}
                </p>}
                <nav className={composer.steps} aria-label="Pasos de tu reseña">
                  {shouldShowTracks && effectiveTracks.length > 0 && <button type="button" onClick={()=>setWizardStep('tracks')} aria-current={wizardStep==='tracks'?'step':undefined} aria-label={singleTrackRelease?'1. Calificación':`1. Canciones (${trackProgress}/${effectiveTracks.length})`}>
                    <UiIcon name="music" size={18}/><span>{singleTrackRelease?'1. Calificación':'1. Canciones'}{!singleTrackRelease && <small> ({trackProgress}/{effectiveTracks.length})</small>}</span>
                  </button>}
                  {!singleTrackRelease && <button type="button" onClick={()=>setWizardStep('criteria')} aria-current={wizardStep==='criteria'?'step':undefined}><UiIcon name="sliders" size={18}/><span>{shouldShowTracks&&effectiveTracks.length>0?'2. Criterios':'1. Criterios'}</span></button>}
                  <button type="button" onClick={()=>setWizardStep('summary')} aria-current={wizardStep==='summary'?'step':undefined}><UiIcon name="edit" size={18}/><span>{shouldShowTracks&&effectiveTracks.length>0?(singleTrackRelease?'2. Resumen':'3. Resumen'):'2. Resumen'}</span></button>
                </nav>
                {wizardStep==='tracks' && shouldShowTracks && effectiveTracks.length>0 && currentTrack && <>
                  <ReviewContinuation albumId={album.id} enabled={!!user?.id && !existingUserReview && !loading} onApply={incoming=>setTrackRatings(old=>({...incoming,...old}))}/>
                  <div className={composer.progress}><span>{trackProgress} / {effectiveTracks.length} {effectiveTracks.length===1?'calificada':'calificadas'}</span><div className={composer.progressBar} role="progressbar" aria-label="Canciones calificadas" aria-valuemin={0} aria-valuemax={effectiveTracks.length} aria-valuenow={trackProgress}><i style={{width:`${trackProgress/effectiveTracks.length*100}%`}}/></div></div>
                  <ReviewRatingStep
                    title={getTrackName(currentTrack,safeTrackIndex)}
                    eyebrow={`${new Set(effectiveTracks.map(t=>t.disc_number)).size>1?`Disco ${currentTrack.disc_number} · `:''}Pista #${currentTrack.track_number||safeTrackIndex+1}${formatDuration(currentTrack.duration_ms)?` · ${formatDuration(currentTrack.duration_ms)}`:''}`}
                    icon="music" score={getTrackRating(currentTrack,safeTrackIndex)} max={10}
                    onChange={score=>handleTrackRatingChange(getTrackKey(currentTrack,safeTrackIndex),score)}
                    navigation={!singleTrackRelease && <ReviewTrackNavigator tracks={effectiveTracks} index={safeTrackIndex} onSelect={setCurrentTrackIndex} getName={getTrackName} getKey={getTrackKey} getRating={getTrackRating} isFavorite={(track,index)=>isFavoriteTrackMatch(track,favoriteTrack,effectiveTracks,index)||favoriteTrack===getTrackKey(track,index)}/>}
                    favorite={isFavoriteTrackMatch(currentTrack,favoriteTrack,effectiveTracks,safeTrackIndex)||favoriteTrack===getTrackKey(currentTrack,safeTrackIndex)}
                    onToggleFavorite={singleTrackRelease?undefined:()=>{const key=getTrackKey(currentTrack,safeTrackIndex);const selected=isFavoriteTrackMatch(currentTrack,favoriteTrack,effectiveTracks,safeTrackIndex)||favoriteTrack===key;setFavoriteTrack(selected?null:key);}}
                    onPrevious={()=>{if(currentTrackIndex>0)setCurrentTrackIndex(prev=>prev-1);}} previousDisabled={currentTrackIndex===0}
                    onNext={()=>{if(currentTrackIndex<effectiveTracks.length-1)setCurrentTrackIndex(prev=>prev+1);else setWizardStep(singleTrackRelease?'summary':'criteria');}}
                    nextDisabled={getTrackRating(currentTrack,safeTrackIndex)===undefined}
                    nextLabel={currentTrackIndex<effectiveTracks.length-1?'Siguiente':singleTrackRelease?'Continuar al resumen':'Ir a Criterios'} position={`${safeTrackIndex+1} / ${effectiveTracks.length}`}
                  />
                </>}
                {!singleTrackRelease && wizardStep==='criteria' && <>
                  <div className={composer.progress}><span>{CRITERIOS.filter(c=>ratings[c.id]!==undefined).length} / {CRITERIOS.length} criterios</span><div className={composer.progressBar} role="progressbar" aria-label="Criterios calificados" aria-valuemin={0} aria-valuemax={CRITERIOS.length} aria-valuenow={CRITERIOS.filter(c=>ratings[c.id]!==undefined).length}><i style={{width:`${CRITERIOS.filter(c=>ratings[c.id]!==undefined).length/CRITERIOS.length*100}%`}}/></div></div>
                  <ReviewRatingStep title={currentCriterion.label.substring(currentCriterion.label.indexOf(' ')+1)} eyebrow={`Criterio ${safeCriterionIndex+1} de ${CRITERIOS.length} · Escala 1 a ${currentCriterion.max}`}
                    description={currentCriterion.desc} icon={['sliders','music','edit','bulb','link','repeat','star'][safeCriterionIndex]}
                    score={ratings[currentCriterion.id]} max={currentCriterion.max} scoreLabel={currentCriterion.label.substring(currentCriterion.label.indexOf(' ')+1)} onChange={score=>handleRatingChange(currentCriterion.id,score)}
                    navigation={<ReviewCriteriaNavigator criteria={CRITERIOS} index={safeCriterionIndex} ratings={ratings} onSelect={setCurrentCriterionIndex}/>}
                    onPrevious={()=>{if(currentCriterionIndex>0)setCurrentCriterionIndex(prev=>prev-1);else if(shouldShowTracks&&effectiveTracks.length>0){setWizardStep('tracks');setCurrentTrackIndex(effectiveTracks.length-1);}}}
                    previousDisabled={currentCriterionIndex===0&&(!shouldShowTracks||effectiveTracks.length===0)} onNext={()=>{if(currentCriterionIndex<CRITERIOS.length-1)setCurrentCriterionIndex(prev=>prev+1);else setWizardStep('summary');}}
                    nextDisabled={!ratings[currentCriterion.id]} nextLabel={currentCriterionIndex<CRITERIOS.length-1?'Siguiente':'Ver Resumen'} position={`${safeCriterionIndex+1} / ${CRITERIOS.length}`}
                  />
                </>}

                {/* ======================================================== */}
                {/* STEP 4: RESUMEN Y ENVÍO */}
                {/* ======================================================== */}
                {wizardStep === 'summary' && (
                  <div className={`${composer.summary} space-y-4 sm:space-y-5 animate-fadeIn`} data-single-track={singleTrackRelease}>
                    <div className="bg-white/5 rounded-2xl p-4 sm:p-6 border border-white/10 space-y-4 sm:space-y-5">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-white/10 pb-4">
                        <h6 className="text-white text-base sm:text-lg font-bold flex items-center gap-2">
                          <span><InterfaceText>{"📝"}</InterfaceText></span> Resumen de tu Review
                        </h6>
                        {(() => {
                          const currentReviewScore = getWeightedReviewScore({
                            albums:scoringRelease,
                            track_ratings: trackRatings,
                            rating_produccion: ratings.produccion,
                            rating_composicion: ratings.composicion,
                            rating_letras: ratings.letras,
                            rating_originalidad: ratings.originalidad,
                            rating_cohesion: ratings.cohesion,
                            rating_replay: ratings.replay,
                            rating_general: ratings.general,
                          });
                          const hasScore =
                            currentReviewScore !== null &&
                            currentReviewScore !== undefined &&
                            !isNaN(Number(currentReviewScore));
                          return hasScore ? (
                            <div className="bg-linear-to-r from-emerald-500/20 to-teal-500/20 px-3.5 py-1.5 rounded-full border border-emerald-400/30 text-emerald-300 text-xs sm:text-sm font-bold"><InterfaceText>{singleTrackRelease?' ★ Calificación:':' ★ Promedio Ponderado Final:'}</InterfaceText>{' '}
                              {Number(currentReviewScore).toFixed(2)} / 10
                            </div>
                          ) : null;
                        })()}
                      </div>

                      {/* Resumen de Canciones */}
                      {shouldShowTracks && effectiveTracks.length > 0 && (
                        <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-2.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-white/70 font-semibold flex items-center gap-1.5">
                              <span><InterfaceText>{"🎵"}</InterfaceText></span> Calificaciones de Canciones (
                              {trackProgress}/{effectiveTracks.length})
                            </span>
                            <button
                              type="button"
                              onClick={() => setWizardStep('tracks')}
                              className="text-xs text-[#f093fb] hover:underline font-semibold"
                            ><InterfaceText>{" ✏️ Editar "}</InterfaceText></button>
                          </div>

                          <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto custom-scrollbar pt-1">
                            {effectiveTracks.map((t, idx) => {
                              const score = getTrackRating(t, idx);
                              const trackName = getTrackName(t, idx);
                              const effectiveFav =
                                singleTrackRelease ? null : favoriteTrack ||
                                getTopRatedTrack(
                                  effectiveTracks.reduce((acc, curr, cIdx) => {
                                    const s = getTrackRating(curr, cIdx);
                                    if (s !== undefined)
                                      acc[getTrackKey(curr, cIdx)] = Number(s);
                                    return acc;
                                  }, {}),
                                  false
                                );
                              const isFav =
                                isFavoriteTrackMatch(
                                  t,
                                  effectiveFav,
                                  effectiveTracks,
                                  idx
                                ) || effectiveFav === getTrackKey(t, idx);
                              return (
                                <span
                                  key={getTrackKey(t, idx)}
                                  className={`text-xs px-2.5 py-1 rounded-lg flex items-center gap-1.5 border font-mono ${
                                    isFav
                                      ? 'bg-amber-500/20 text-amber-200 border-amber-400/40 font-bold shadow-sm'
                                      : score !== undefined
                                        ? 'bg-white/5 text-white/80 border-white/10'
                                        : 'bg-red-500/10 text-red-400 border-red-500/20'
                                  }`}
                                >
                                  <span>
                                    <InterfaceText>{isFav
                                      ? '⭐'
                                      : `#${t.track_number || idx + 1}`}</InterfaceText>
                                  </span>
                                  <span className="truncate max-w-[120px]">
                                    {trackName}
                                  </span>
                                  :
                                  <span
                                    className={`font-bold ${isFav ? 'text-amber-300' : 'text-[#f5576c]'}`}
                                  >
                                    {score !== undefined
                                      ? score
                                      : 'Sin calificar'}
                                  </span>
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Resumen de Criterios */}
                      {!singleTrackRelease && <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-2.5">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-white/70 font-semibold flex items-center gap-1.5">
                            <span><InterfaceText>{"📊"}</InterfaceText></span> Criterios del Álbum
                          </span>
                          <button
                            type="button"
                            onClick={() => setWizardStep('criteria')}
                            className="text-xs text-[#f093fb] hover:underline font-semibold"
                          ><InterfaceText>{" ✏️ Editar "}</InterfaceText></button>
                        </div>

                        <div className={composer.summaryCriteria}>
                          {CRITERIOS.map((c) => (
                            <div
                              key={c.id}
                              className="bg-white/5 p-3 rounded-xl border border-white/5 flex flex-col justify-between gap-1"
                            >
                              <span className="text-white/50 text-xs truncate">
                                <InterfaceText>{c.label}</InterfaceText>
                              </span>
                              <span className="font-bold text-white text-base font-mono">
                                {ratings[c.id] ?? 'Sin calificar'} / {c.max}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>}

                      {/* Selección de Canción Favorita (⭐ Track Destacado del Álbum) */}
                      {shouldShowTracks && effectiveTracks.length > 1 && (
                        <div className="bg-linear-to-r from-amber-500/10 via-yellow-500/10 to-amber-500/10 p-4 sm:p-5 rounded-2xl border border-amber-400/30 space-y-3.5 shadow-[0_0_25px_rgba(251,191,36,0.08)]">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                            <div>
                              <h6 className="text-amber-300 text-sm sm:text-base font-bold flex items-center gap-2">
                                <span><InterfaceText>{"⭐"}</InterfaceText></span> ¿Cuál fue tu canción favorita
                                del álbum?
                              </h6>
                              <p className="text-white/60 text-xs mt-0.5">
                                Toca una canción para marcarla con la estrella
                                dorada como tu favorita del disco.
                              </p>
                            </div>
                            {(() => {
                              const effectiveFav =
                                favoriteTrack ||
                                getTopRatedTrack(
                                  effectiveTracks.reduce((acc, t, idx) => {
                                    const s = getTrackRating(t, idx);
                                    if (s !== undefined)
                                      acc[getTrackKey(t, idx)] = Number(s);
                                    return acc;
                                  }, {}),
                                  false
                                );
                              if (!effectiveFav) return null;
                              const favName = getTrackDisplayName(
                                effectiveFav,
                                effectiveTracks
                              );
                              return (
                                <div className="bg-amber-400/20 text-amber-200 border border-amber-400/40 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 self-start sm:self-auto shadow-sm shrink-0">
                                  <span><InterfaceText>{"⭐ Favorita:"}</InterfaceText></span>
                                  <span
                                    translate="no"
                                    className="notranslate track-name truncate max-w-[160px]"
                                  >
                                    {favName}
                                  </span>
                                </div>
                              );
                            })()}
                          </div>

                          {/* Grid de Canciones para Seleccionar la Favorita */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-2.5 max-h-56 overflow-y-auto custom-scrollbar pr-1 pt-1">
                            {effectiveTracks.map((t, idx) => {
                              const tKey = getTrackKey(t, idx);
                              const tName = getTrackName(t, idx);
                              const score = getTrackRating(t, idx);
                              const effectiveFav =
                                favoriteTrack ||
                                getTopRatedTrack(
                                  effectiveTracks.reduce((acc, curr, cIdx) => {
                                    const s = getTrackRating(curr, cIdx);
                                    if (s !== undefined)
                                      acc[getTrackKey(curr, cIdx)] = Number(s);
                                    return acc;
                                  }, {}),
                                  false
                                );
                              const isFav =
                                isFavoriteTrackMatch(
                                  t,
                                  effectiveFav,
                                  effectiveTracks,
                                  idx
                                ) || effectiveFav === tKey;

                              return (
                                <button
                                  key={tKey}
                                  type="button"
                                  onClick={() => setFavoriteTrack(tKey)}
                                  className={`p-3 rounded-xl border text-left transition-all duration-200 flex items-center justify-between gap-2.5 group ${
                                    isFav
                                      ? 'bg-linear-to-r from-amber-500/25 to-yellow-500/20 border-amber-400 text-white shadow-md shadow-amber-500/20 ring-1 ring-amber-400/60 scale-[1.01]'
                                      : 'bg-black/30 border-white/5 hover:bg-white/10 hover:border-amber-400/30 text-white/70'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span
                                      className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                                        isFav
                                          ? 'bg-amber-400 text-black shadow-sm'
                                          : 'bg-white/10 text-white/50'
                                      }`}
                                    >
                                      {new Set(effectiveTracks.map(t=>t.disc_number)).size>1?`D${t.disc_number} · `:''}#{t.track_number || idx + 1}
                                    </span>
                                    <span
                                      translate="no"
                                      className="notranslate track-name text-xs sm:text-sm font-medium truncate"
                                      title={tName}
                                    >
                                      {tName}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    {score !== undefined && (
                                      <span className="text-xs font-mono text-white/50 bg-black/40 px-2 py-0.5 rounded border border-white/5"><InterfaceText>{" ★ "}</InterfaceText>{score}
                                      </span>
                                    )}
                                    <span
                                      className={`text-lg transition-transform group-hover:scale-125 ${
                                        isFav
                                          ? 'text-amber-300 filter drop-shadow'
                                          : 'text-white/20 hover:text-amber-300/80'
                                      }`}
                                    ><InterfaceText>{" ⭐ "}</InterfaceText></span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Pregunta: ¿Cómo te hizo sentir el álbum? (7 Emojis) */}
                      <div className="bg-black/30 p-4 sm:p-5 rounded-2xl border border-white/5 space-y-3.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <h6 className="text-white text-sm sm:text-base font-bold flex items-center gap-2">
                              <span><InterfaceText>{"🎭"}</InterfaceText></span> {singleTrackRelease?'¿Cómo te hizo sentir la canción?':'¿Cómo te hizo sentir el álbum?'}
                            </h6>
                            <p className="text-white/40 text-xs mt-0.5">
                              Selecciona el sentimiento o vibra principal que te
                              provocó al escucharlo.
                            </p>
                          </div>
                          {(() => {
                            const currentScore = getWeightedReviewScore({
                              albums:scoringRelease,
                              track_ratings: trackRatings,
                              rating_produccion: ratings.produccion,
                              rating_composicion: ratings.composicion,
                              rating_letras: ratings.letras,
                              rating_originalidad: ratings.originalidad,
                              rating_cohesion: ratings.cohesion,
                              rating_replay: ratings.replay,
                              rating_general: ratings.general,
                            });
                            const suggested = getEmotionForScore(currentScore);
                            return (
                              <span className="text-xs text-pink-300/90 bg-pink-500/10 px-3 py-1 rounded-xl border border-pink-500/20 self-start sm:self-auto font-mono flex items-center gap-1.5 shrink-0">
                                <span><InterfaceText>{"💡 Sugerido:"}</InterfaceText></span> <MoodIcon mood={suggested.id} size={32}/>{' '}
                                <InterfaceText>{suggested.label}</InterfaceText>
                              </span>
                            );
                          })()}
                        </div>

                        {/* Grid de los 7 Emojis */}
                        <div className={composer.moods}>
                          {EMOTIONS.map((emo) => {
                            const currentScore = getWeightedReviewScore({
                              albums:scoringRelease,
                              track_ratings: trackRatings,
                              rating_produccion: ratings.produccion,
                              rating_composicion: ratings.composicion,
                              rating_letras: ratings.letras,
                              rating_originalidad: ratings.originalidad,
                              rating_cohesion: ratings.cohesion,
                              rating_replay: ratings.replay,
                              rating_general: ratings.general,
                            });
                            const suggested = getEmotionForScore(currentScore);
                            const isSelected = selectedFeeling
                              ? selectedFeeling.toLowerCase() ===
                                  emo.text.toLowerCase() ||
                                selectedFeeling.toLowerCase() ===
                                  emo.label.toLowerCase()
                              : suggested.id === emo.id;

                            return (
                              <button
                                key={emo.id}
                                type="button"
                                aria-label={emo.label}
                                aria-pressed={isSelected}
                                onClick={() => setSelectedFeeling(emo.text)}
                                className={`p-3 sm:p-3.5 rounded-xl border flex flex-col items-center justify-center text-center transition-all duration-200 group relative ${
                                  isSelected
                                    ? `${emo.badgeClass} ring-2 ring-white/50 scale-[1.04] shadow-lg`
                                    : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20 text-white/70'
                                }`}
                                title={emo.description}
                              >
                                <span className="text-2xl sm:text-3xl transition-transform group-hover:scale-110">
                                  <MoodIcon mood={emo.id} size={44}/>
                                </span>
                                <span className="text-xs font-bold mt-2 leading-tight line-clamp-2">
                                  <InterfaceText>{emo.label}</InterfaceText>
                                </span>
                                <span className="text-[10px] opacity-60 mt-1 line-clamp-2 hidden sm:block">
                                  {emo.description}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Campo de Comentario Adicional */}
                      <div>
                        <label className="text-white/70 text-xs sm:text-sm block mb-1.5 font-semibold">
                          ¿Quieres agregar un comentario u opinión general?
                          (Opcional)
                        </label>
                        <textarea
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder={singleTrackRelease?'Escribe tus impresiones de la canción...':'Escribe tus impresiones del álbum...'}
                          rows="3"
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/30 focus:outline-none focus:border-[#f5576c]/60 resize-none transition-colors"
                        />
                      </div>
                    </div>

                    {/* Advertencias / Errores */}
                    {error && (
                      <div className="text-[#f5576c] text-xs sm:text-sm bg-[#f5576c]/10 p-3.5 rounded-xl border border-[#f5576c]/20 flex items-center gap-2">
                        <span><InterfaceText>{"⚠️"}</InterfaceText></span> {error}
                      </div>
                    )}
                    {success && (
                      <div className="bg-emerald-500/15 p-3.5 rounded-xl border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 animate-fadeIn">
                        <div className="flex items-center gap-2 text-emerald-300 text-xs sm:text-sm font-semibold">
                          <span><InterfaceText>{"✅"}</InterfaceText></span> ¡Review enviada con éxito! Muchas gracias.
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowShareModal(true)}
                          className="px-3.5 py-1.5 rounded-xl bg-linear-to-r from-pink-500 to-purple-600 text-white font-bold text-xs shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                          title="Compartir en formato celular / story a redes sociales"
                        >
                          <span><InterfaceText>{"📱"}</InterfaceText></span> Compartir Story
                        </button>
                      </div>
                    )}

                    {/* Botón Final de Envío */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-3">
                      <button
                        type="button"
                        onClick={handleSubmitReview}
                        disabled={
                          isSubmitting || !areAllCriteriaRated ||
                          (shouldShowTracks &&
                            effectiveTracks.length > 0 &&
                            !areAllTracksRated)
                        }
                        className={`w-full sm:flex-1 py-3.5 sm:py-4 px-6 bg-linear-to-r ${
                          isEditing
                            ? 'from-amber-500 via-orange-500 to-amber-500 shadow-amber-500/20'
                            : isIndividual
                              ? 'from-blue-600 to-cyan-500 shadow-blue-500/20'
                              : 'from-[#f5576c] to-[#f093fb] shadow-[#f5576c]/20'
                        } text-white rounded-2xl text-sm sm:text-base font-bold shadow-xl transition-all flex items-center justify-center gap-2 ${
                          isSubmitting || !areAllCriteriaRated ||
                          (shouldShowTracks &&
                            effectiveTracks.length > 0 &&
                            !areAllTracksRated)
                            ? 'opacity-50 cursor-not-allowed'
                            : 'hover:scale-[1.02] active:scale-95'
                        }`}
                      >
                        <InterfaceText>{isSubmitting
                          ? isEditing
                            ? '🔄 Actualizando Review...'
                            : '🔄 Enviando Review...'
                          : isEditing
                            ? '💾 Guardar Cambios de Review'
                            : '📤 Enviar Review Definitiva'}</InterfaceText>
                      </button>

                      {isEditing ? (
                        <button
                          type="button"
                          onClick={handleCancelEditing}
                          className="w-full sm:w-auto py-3.5 sm:py-4 px-6 bg-white/5 border border-white/10 text-white/70 hover:text-white rounded-2xl text-sm hover:bg-white/10 transition-all font-semibold active:scale-95 text-center"
                        >
                          Cancelar Edición
                        </button>
                      ) : !isIndividual ? (
                        <button
                          type="button"
                          onClick={() => {
                            setShowReviewForm(false);
                            if (onToggleTrackReviews) {
                              onToggleTrackReviews();
                            }
                          }}
                          className="w-full sm:w-auto py-3.5 sm:py-4 px-6 bg-white/5 border border-white/10 text-white/50 hover:text-white rounded-2xl text-sm hover:bg-white/10 transition-all font-semibold active:scale-95 text-center"
                        >
                          Cancelar
                        </button>
                      ) : null}
                    </div>

                    {/* Opción de reiniciar borrador */}
                    <div className="text-center pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(
                              '¿Estás seguro de que quieres borrar las respuestas y reiniciar la calificación?'
                            )
                          ) {
                            handleResetDraft();
                          }
                        }}
                        className="text-xs text-white/30 hover:text-rose-300 hover:underline transition-colors font-medium inline-flex items-center gap-1.5 py-1"
                      >
                        <span><InterfaceText>{"🗑️"}</InterfaceText></span> Reiniciar todas las respuestas
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          /* Botón CTA cuando no se ha calificado y el formulario está cerrado */
          <button
            onClick={() => setShowReviewForm(true)}
            className="w-full py-4 bg-linear-to-r from-[#f5576c]/20 via-[#f093fb]/20 to-[#f5576c]/20 hover:from-[#f5576c]/30 hover:via-[#f093fb]/30 hover:to-[#f5576c]/30 border border-[#f5576c]/40 hover:border-[#f5576c]/70 rounded-2xl text-white hover:shadow-xl hover:shadow-[#f5576c]/15 transition-all text-sm font-bold flex items-center justify-center gap-2.5 group"
          >
            <span className="text-lg group-hover:scale-125 transition-transform"><InterfaceText>{" ✍️ "}</InterfaceText></span>
            <span>Dejar tu Review para este Álbum</span>
          </button>
        )}
      </div>

      {/* ======================================================== */}
      {/* SECCIÓN 2: REVIEWS GENERALES DEL ÁLBUM / COMUNIDAD     */}
      {/* ======================================================== */}
      {!hideOtherReviews && (
        <div className="pt-6 border-t border-white/10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
            <div className="flex items-center gap-3">
              <h4 className="text-white/90 text-sm font-bold tracking-wider uppercase flex items-center gap-2">
                {isIndividual ? (
                  <div className="flex items-center gap-2 bg-linear-to-r from-blue-500/20 via-cyan-500/20 to-blue-500/10 px-3 py-1 rounded-full border border-blue-400/30 text-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                    <span className="animate-pulse"><InterfaceText>{"📌"}</InterfaceText></span>
                    <span className="font-semibold text-xs tracking-wider uppercase">
                      Reviews de Álbum Individual
                    </span>
                  </div>
                ) : isFromSpotify ? (
                  <>
                    <span className="text-[#f5576c]"><InterfaceText>{"🎵"}</InterfaceText></span>
                    <span className="text-white/80">Reviews de la Comunidad</span>
                  </>
                ) : (
                  <>
                    <span className="text-[#f5576c]"><InterfaceText>{"🎧"}</InterfaceText></span>
                    <span className="text-white/80">Reviews del Club</span>
                  </>
                )}
                <span className="text-white/60 text-xs font-normal bg-white/10 px-2.5 py-0.5 rounded-full border border-white/5">
                  {reviews.length}
                </span>
              </h4>
            </div>
            {average && (
              <span
                className={`text-sm font-bold px-3 py-1 rounded-full border flex items-center gap-1 shadow-lg ${
                  isIndividual
                    ? 'text-cyan-300 bg-cyan-500/10 border-cyan-400/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                    : 'text-[#f5576c] bg-[#f5576c]/10 border-[#f5576c]/20'
                }`}
              ><InterfaceText>{" ★ "}</InterfaceText>{Number(average).toFixed(1)}/10 Promedio General
              </span>
            )}
          </div>

          {/* Lista de reviews existentes */}
          {loading ? (
            <DetailLoading fullScreen={false} label="Cargando reviews…"/>
          ) : reviews.length > 0 ? (
            <div className="compact-review-grid" aria-label="Reseñas individuales del release">
              {reviews.map(review=><CompactReviewCard key={review.id} review={review} album={album} tracks={effectiveTracks.length?effectiveTracks:album?.tracks || []}/>)}
            </div>
          ) : (
            <div className="text-white/20 text-sm py-6 text-center border border-dashed border-white/5 rounded-xl">
              No hay reviews para este álbum todavía.
              <br className="sm:hidden" />
              <span className="hidden sm:inline"> </span>
              <span className="text-white/10 text-xs">
                ¡Sé el primero en dejar tu review!
              </span>
            </div>
          )}
        </div>
      )}

      {/* Modal para Compartir Review en Redes Sociales (Formato Celular / Stories 9:16) */}
      {showShareModal && (
        <ShareReviewModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          review={existingUserReview || (reviews.length > 0 ? reviews[0] : null)}
          album={album}
          currentUser={user}
        />
      )}
    </div>
  );
}
