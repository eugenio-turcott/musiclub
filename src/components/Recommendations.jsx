'use client';
import {displayScore} from '../utils/displayScore.mjs';

import { InterfaceText } from './UiIcon';
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AppHeader } from './AppHeader';
import { Footer } from './Footer';
import { supabaseService } from '../services/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { publicCatalog, clearPublicCatalog } from '../services/publicCatalog';
import { buildGenreRecommendations } from '../utils/genreRecommendations.mjs';
import { GenreLabel } from './GenreLabel';
import { GenreArtwork } from './GenreArtwork';
import { RecommendationGenres } from './RecommendationGenres';
import genreRoutes from '../utils/genreRoutes.cjs';
import genres from '../utils/genreCatalog.cjs';
import {
  buildUserTasteProfile,
  findTasteTwins,
} from '../utils/recommendationEngine';
import { getRecommendedAlbumsByTaste } from '../services/spotifyApi';
import dynamic from 'next/dynamic';
const ReviewSystem = dynamic(() => import('./ReviewSystem').then(module => module.ReviewSystem), { loading: () => <p>Cargando formulario…</p> });
import { notifyContentLoaded } from '../utils/translateCrashGuard';
import {
  SpotifyLogo,
  AppleMusicLogo,
  YouTubeLogo,
  DeezerLogo,
} from './common/PlatformLogos';

export function Recommendations({ isPage = false, user: propUser = null, initialAlbums = [] }) {
  const { user: authUser, loading: authLoading, loginWithGoogle } = useAuth();
  const user = propUser || authUser;
  const identity = user?.email || '';
  const [history, setHistory] = useState({ identity: '', reviews: [], loading: false, error: '' });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let cancelled = false;
    if (!identity) { setHistory({ identity: '', reviews: [], loading: false, error: '' }); return; }
    setHistory({ identity, reviews: [], loading: true, error: '' });
    supabaseService.getUserReviews(identity, null, { throwOnError: true })
      .then(reviews => { if (!cancelled) setHistory({ identity, reviews, loading: false, error: '' }); })
      .catch(() => { if (!cancelled) setHistory({ identity, reviews: [], loading: false, error: 'No pudimos leer tu historial. Mientras tanto, te mostramos selecciones de la comunidad.' }); });
    return () => { cancelled = true; };
  }, [identity, revision]);
  const historyReady = !identity || (history.identity === identity && !history.loading);
  const userReviews = useMemo(() => history.identity === identity ? history.reviews : [], [history, identity]);
  const refetchUserReviews = () => setRevision(value => value + 1);

  const [albumsWithStats, setAlbumsWithStats] = useState(initialAlbums);
  const [allReviews, setAllReviews] = useState([]);
  const [allProfiles, setAllProfiles] = useState([]);
  const [catalogLoading, setLoading] = useState(!initialAlbums.length);
  const loading = catalogLoading || authLoading || !historyReady;
  const [error, setError] = useState(null);

  // Vistas y filtros
  const [activeSection, setActiveSection] = useState('club'); // 'club' | 'dna' | 'discoveries'
  const [filterCategory, setFilterCategory] = useState('top90'); // 'top90' | 'all' | 'critics' | 'twins' | 'criteria'
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [showAllGenres, setShowAllGenres] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);
  const discoveryAttempted = useRef(false);
  const [discoveries, setDiscoveries] = useState([]);
  const [loadingDiscoveries, setLoadingDiscoveries] = useState(false);
  const [selectedAlbumForReview, setSelectedAlbumForReview] = useState(null);
  const [selectedAlbumForDetail, setSelectedAlbumForDetail] = useState(null);
  const [proposingAlbumId, setProposingAlbumId] = useState(null);
  const [proposalSuccess, setProposalSuccess] = useState(null);

  // Cargar datos completos del club para alimentar el algoritmo
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const albumsData = await publicCatalog();
      setAlbumsWithStats(albumsData.albums || []);
    } catch (err) {
      console.error('Error cargando datos para recomendaciones:', err);
      setError('No se pudieron cargar los datos para generar recomendaciones.');
    } finally {
      setLoading(false);
      notifyContentLoaded('recommendations');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Preserve the original presentation; genre history drives the ranking.
  const genreData = useMemo(() => buildGenreRecommendations(albumsWithStats, userReviews, {
    authenticated: Boolean(identity && historyReady),
  }), [albumsWithStats, userReviews, identity, historyReady]);
  useEffect(() => {
    let cancelled = false;
    setAllReviews([]); setAllProfiles([]);
    if (genreData.personalized) Promise.all([
      supabaseService.getAllReviews().catch(() => []),
      supabaseService.getAllProfiles().catch(() => []),
    ]).then(([reviews, profiles]) => { if (!cancelled) { setAllReviews(reviews); setAllProfiles(profiles); } });
    return () => { cancelled = true; };
  }, [genreData.personalized, identity, revision]);
  const tasteProfile = useMemo(() => ({
    ...buildUserTasteProfile(user, genreData.personalized ? userReviews : [], albumsWithStats),
    hasHistory: genreData.personalized,
    totalReviews: genreData.ratedCount,
    favoriteGenres: genreData.personalized ? genreData.genreProfile.slice(0, 8).map(genre => genre.name) : [],
  }), [user, userReviews, albumsWithStats, genreData]);
  const tasteTwins = useMemo(() => genreData.personalized ? findTasteTwins(user, userReviews, allReviews, allProfiles) : [],
    [genreData.personalized, user, userReviews, allReviews, allProfiles]);
  const decorate = album => ({ ...album, primaryReason: album.recommendationReason, reasons: [album.recommendationReason], matchBadges: [] });
  const recommendations = genreData.recommendations.map(decorate);
  const criticsTreasures = genreData.acclaimed.map(decorate);
  const twinIds = new Set(tasteTwins.flatMap(twin => twin.favoriteRecommendations.map(review => String(review.album_id))));
  const tasteTwinPicks = recommendations.filter(album => twinIds.has(String(album.id))).slice(0, 8);
  const criteriaPicks = genreData.mostReviewed.map(decorate);
  const topGenre = genreData.genreProfile[0];
  const genreOptions = useMemo(() => genreData.personalized ? genreData.genreProfile : [...genres.genreCounts(genreData.recommendations)].map(([id, count]) => ({id, name: genres.normalizeGenres([id])[0], count})).sort((a,b) => b.count - a.count || a.name.localeCompare(b.name, 'es')), [genreData]);
  useEffect(() => { setVisibleCount(12); }, [filterCategory, selectedGenre, identity]);

  // Apply genre before taking the eight highlighted picks.
  const categoryAlbums = filterCategory === 'critics' ? criticsTreasures
    : filterCategory === 'twins' ? tasteTwinPicks
      : filterCategory === 'criteria' ? criteriaPicks : recommendations;
  const filteredAlbums = genres.filterByGenre(categoryAlbums, selectedGenre);
  const displayedClubAlbums = filterCategory === 'top90' ? filteredAlbums.slice(0, 8) : filteredAlbums;

  // Cargar nuevos descubrimientos musicales fuera del catálogo
  const loadMusicalDiscoveries = useCallback(
    async (isRefresh = false) => {
      if (!genreData.personalized || !tasteProfile || loadingDiscoveries) return;
      if (!isRefresh && discoveries.length > 0) return;

      setLoadingDiscoveries(true);
      try {
        const refreshSeed = isRefresh
          ? Date.now() + Math.random() * 1000
          : Date.now();
        const res = await getRecommendedAlbumsByTaste(
          tasteProfile,
          albumsWithStats,
          8,
          refreshSeed
        );
        if (res.success && res.albums) {
          setDiscoveries(res.albums);
        }
      } catch (err) {
        console.warn('Error cargando descubrimientos musicales:', err);
      } finally {
        setLoadingDiscoveries(false);
      }
    },
    [genreData.personalized, tasteProfile, loadingDiscoveries, discoveries.length, albumsWithStats]
  );

  useEffect(() => {
    if (activeSection === 'discoveries' && genreData.personalized && !discoveryAttempted.current) {
      discoveryAttempted.current = true;
      loadMusicalDiscoveries(false);
    }
  }, [activeSection, genreData.personalized, loadMusicalDiscoveries]);

  useEffect(() => { discoveryAttempted.current = false; setDiscoveries([]); setActiveSection('club'); setShowAllGenres(false); setSelectedGenre('all'); }, [identity]);

  // Agregar un álbum descubierto a la lista de Escuchas Individuales
  const handleAddToIndividualList = async (discoveredAlbum) => {
    if (!user) return;
    setProposingAlbumId(discoveredAlbum.id);
    setProposalSuccess(null);

    try {
      const newAlbumData = {
        albumName: discoveredAlbum.name,
        artistName: discoveredAlbum.artists
          ? discoveredAlbum.artists.join(', ')
          : 'Artista',
        imageUrl: discoveredAlbum.image,
        spotifyLink:
          discoveredAlbum.external_urls?.spotify ||
          `https://open.spotify.com/album/${discoveredAlbum.id}`,
        status: 'INDIVIDUAL',
        addedBy: user?.name || user.email?.split('@')[0] || 'Miembro',
        addedByEmail: user.email,
        tracks: discoveredAlbum.tracks || [],
        reviews_enabled: true,
      };

      await supabaseService.createAlbum(newAlbumData);
      setProposalSuccess(
        `¡"${discoveredAlbum.name}" añadido exitosamente a la lista de Escucha Individual!`
      );

      // Quitar de descubrimientos
      setDiscoveries((prev) => prev.filter((a) => a.id !== discoveredAlbum.id));

      // Recargar catálogo
      await loadData();
    } catch (err) {
      console.error('Error añadiendo álbum a escucha individual:', err);
      alert(`Error al añadir álbum: ${err.message}`);
    } finally {
      setProposingAlbumId(null);
    }
  };

  const handleReviewCompleted = () => {
    setSelectedAlbumForReview(null);
    refetchUserReviews();
    clearPublicCatalog();
    loadData();
  };

  // Color de badge de compatibilidad
  const getCompatibilityColor = (score) => {
    if (score >= 90)
      return 'from-emerald-400 via-teal-300 to-cyan-400 text-slate-950 font-black';
    if (score >= 80)
      return 'from-cyan-400 via-blue-400 to-indigo-500 text-white font-black';
    if (score >= 70) return 'from-purple-400 to-pink-500 text-white font-bold';
    return 'from-amber-400 to-yellow-500 text-slate-950 font-bold';
  };

  return (
    <div data-recommendation-mode={genreData.personalized ? 'personalized' : 'community'} className="w-full max-w-7xl mx-auto space-y-6 sm:space-y-8 pb-16">
      {/* Universal Standard App Header */}
      {isPage && <AppHeader user={user} showTitle={false} />}

      {/* HEADER PRINCIPAL DE LA SECCIÓN DE RECOMENDACIONES */}
      <div className="relative rounded-2xl sm:rounded-3xl p-5 sm:p-8 bg-linear-to-br from-[#14142b] via-[#0d1020] to-[#080913] border border-white/10 shadow-2xl overflow-hidden backdrop-blur-xl">
        <div className="absolute top-0 right-0 w-80 sm:w-96 h-80 sm:h-96 bg-linear-to-bl from-[#f5576c]/20 via-[#f093fb]/10 to-transparent rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -left-20 w-72 sm:w-80 h-72 sm:h-80 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          <div className="space-y-2.5 text-center md:text-left max-w-2xl">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight">
              Para Ti,{' '}
              <span
                translate="no"
                className="notranslate username-tag text-transparent bg-clip-text bg-linear-to-r from-[#f5576c] to-[#f093fb]"
                data-username={user?.name || 'Melómano'}
              >
                {user?.name || 'Melómano'}
              </span>
            </h1>
            <p className="text-white/60 text-sm sm:text-base leading-relaxed">
              {genreData.personalized ? 'Álbumes seleccionados según los géneros que escuchas y cómo los calificas.' : 'Las selecciones del club: discos populares, con más reseñas y buena crítica de la comunidad.'}
            </p>
          </div>

          {/* Tarjeta Resumen de Arquetipo Musical */}
          {tasteProfile.hasHistory ? (
            <div className="w-full md:w-auto shrink-0 bg-black/40 border border-white/15 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl text-center md:text-left min-w-0 md:min-w-[260px] md:max-w-sm">
              <div className="text-[10px] uppercase tracking-wider font-bold text-white/40 mb-1">
                Tu ADN Musical
              </div>
              <div className="flex items-center justify-center md:justify-start gap-2.5 mb-1.5">
                <GenreArtwork genre={topGenre?.id} size={48} className="h-12 w-12 shrink-0" />
                <div>
                  <h3 className="text-white font-extrabold text-sm sm:text-base leading-tight">
                    <Link to={genreRoutes.genrePath(topGenre?.id)} className="hover:text-cyan-300">{topGenre?.name}</Link>
                  </h3>
                  <span className="text-cyan-400 text-xs font-semibold">
                    Tu género con mayor afinidad
                  </span>
                </div>
              </div>
              <p className="text-white/50 text-xs line-clamp-2 leading-relaxed">
                {genreData.ratedCount} lanzamientos calificados · {genreData.genreProfile.length} géneros escuchados
              </p>
            </div>
          ) : (
            <div className="w-full md:w-auto bg-black/40 border border-amber-500/20 rounded-2xl p-4 text-center md:text-left min-w-0 md:min-w-[260px] md:max-w-sm">
              <div className="text-amber-400 font-bold text-sm flex items-center justify-center md:justify-start gap-1.5 mb-1">
                <span><InterfaceText>{"🌱"}</InterfaceText></span> Historial Inicial
              </div>
              <p className="text-white/60 text-xs">
                Has calificado{' '}
                <span
                  translate="no"
                  className="notranslate font-bold text-white"
                  data-stat="number"
                >
                  {genreData.ratedCount}
                </span>{' '}
                lanzamientos. Con diez, las recomendaciones seguirán tus géneros favoritos.
              </p>
            </div>
          )}
        </div>

        {/* NAVEGACIÓN ENTRE SECCIONES DE RECOMENDACIÓN */}
        <div className="flex items-center gap-2 mt-6 pt-6 border-t border-white/10 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            onClick={() => setActiveSection('club')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${
              activeSection === 'club'
                ? 'bg-linear-to-r from-[#f5576c] to-[#f093fb] text-white shadow-lg shadow-[#f5576c]/25'
                : 'text-white/60 hover:text-white bg-white/5 hover:bg-white/10'
            }`}
          >
            <span><InterfaceText>{"💿"}</InterfaceText></span> Para Ti{' '}
            <span translate="no" className="notranslate" data-stat="number">
              ({loading ? '...' : genres.filterByGenre(recommendations, selectedGenre).length})
            </span>
          </button>

          <button
            onClick={() => setActiveSection('dna')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${
              activeSection === 'dna'
                ? 'bg-linear-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25'
                : 'text-white/60 hover:text-white bg-white/5 hover:bg-white/10'
            }`}
          >
            <span><InterfaceText>{"🧬"}</InterfaceText></span> Tu ADN Musical
          </button>

          <button
            onClick={() => setActiveSection('discoveries')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${
              activeSection === 'discoveries'
                ? 'bg-linear-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25'
                : 'text-white/60 hover:text-white bg-white/5 hover:bg-white/10'
            }`}
          >
            <span><InterfaceText>{"🚀"}</InterfaceText></span> Nuevos Descubrimientos
          </button>
        </div>
      </div>

      {/* FEEDBACK DE PROPOSICIÓN */}
      {proposalSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-sm font-semibold flex items-center justify-between">
          <span>{proposalSuccess}</span>
          <button
            onClick={() => setProposalSuccess(null)}
            className="text-emerald-300 hover:text-white text-xs ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {history.error && <p role="alert" className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-sm">{history.error} <button onClick={refetchUserReviews} className="underline font-bold">Volver a intentar</button></p>}
      {/* FEEDBACK DE ERROR */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-sm font-semibold flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => setError(null)}
            className="text-rose-300 hover:text-white text-xs ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* CONTENIDO 1: RECOMENDACIONES DEL CLUB */}
      {activeSection === 'club' && (
        <div className="space-y-6">
          {!loading && genreOptions.length > 0 && <RecommendationGenres key={`${identity}:${genreData.personalized}`} genres={genreOptions} personalized={genreData.personalized} selected={selectedGenre} onSelect={setSelectedGenre} />}
          {/* Barra de Filtros Rápidos */}
          <div className="flex items-center justify-between gap-3 flex-wrap bg-black/40 p-3 sm:p-4 rounded-2xl border border-white/10">
            <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden w-full sm:w-auto">
              <button
                onClick={() => setFilterCategory('top90')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  filterCategory === 'top90'
                    ? 'bg-linear-to-r from-emerald-400 to-teal-500 text-slate-950 font-black shadow-md'
                    : 'text-white/50 hover:text-white bg-white/5'
                }`}
              ><InterfaceText>{" 🌟 "}</InterfaceText>{genreData.personalized ? 'Afinidad por géneros' : 'Selección del club'}{' '}
                <span translate="no" className="notranslate" data-stat="number">
                  ({loading ? '...' : genres.filterByGenre(recommendations, selectedGenre).slice(0, 8).length})
                </span>
              </button>

              <button
                onClick={() => setFilterCategory('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  filterCategory === 'all'
                    ? 'bg-white/20 text-white border border-white/30'
                    : 'text-white/50 hover:text-white bg-white/5'
                }`}
              ><InterfaceText>{" ⚡ Todas las Sugerencias"}</InterfaceText>{' '}
                <span translate="no" className="notranslate" data-stat="number">
                  ({loading ? '...' : genres.filterByGenre(recommendations, selectedGenre).length})
                </span>
              </button>

              {criticsTreasures.length > 0 && (
                <button
                  onClick={() => setFilterCategory('critics')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    filterCategory === 'critics'
                      ? 'bg-cyan-500 text-black font-black'
                      : 'text-white/50 hover:text-white bg-white/5'
                  }`}
                ><InterfaceText>{" 💎 Aclamados del Club"}</InterfaceText>{' '}
                  <span
                    translate="no"
                    className="notranslate"
                    data-stat="number"
                  >
                    ({genres.filterByGenre(criticsTreasures, selectedGenre).length})
                  </span>
                </button>
              )}

              {tasteTwinPicks.length > 0 && (
                <button
                  onClick={() => setFilterCategory('twins')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    filterCategory === 'twins'
                      ? 'bg-indigo-500 text-white font-black'
                      : 'text-white/50 hover:text-white bg-white/5'
                  }`}
                ><InterfaceText>{" 🤝 Melómanos Afines"}</InterfaceText>{' '}
                  <span
                    translate="no"
                    className="notranslate"
                    data-stat="number"
                  >
                    ({genres.filterByGenre(tasteTwinPicks, selectedGenre).length})
                  </span>
                </button>
              )}

              {criteriaPicks.length > 0 && (
                <button
                  onClick={() => setFilterCategory('criteria')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    filterCategory === 'criteria'
                      ? 'bg-amber-400 text-black font-black'
                      : 'text-white/50 hover:text-white bg-white/5'
                  }`}
                ><InterfaceText>{" 📝 Más Reseñados"}</InterfaceText>{' '}
                  <span
                    translate="no"
                    className="notranslate"
                    data-stat="number"
                  >
                    ({genres.filterByGenre(criteriaPicks, selectedGenre).length})
                  </span>
                </button>
              )}
            </div>

            <span className="text-white/40 text-xs font-mono hidden sm:inline">
              {filterCategory === 'top90' ? (
                <>
                  Mostrando{' '}
                  <span
                    translate="no"
                    className="notranslate font-bold text-cyan-300"
                    data-stat="number"
                  >
                    {loading ? '...' : displayedClubAlbums.length}
                  </span>{' '}
                  {genreData.personalized ? 'sugerencias por tus géneros' : 'selecciones de la comunidad'}
                </>
              ) : (
                <>
                  <span
                    translate="no"
                    className="notranslate font-bold text-cyan-300"
                    data-stat="number"
                  >
                    {loading ? '...' : displayedClubAlbums.length}
                  </span>{' '}
                  sugerencias disponibles
                </>
              )}
            </span>
          </div>

          {/* Grilla de Álbumes Recomendados */}
          {loading ? (
            <div
              translate="no"
              className="notranslate py-20 text-center text-white/50"
            >
              <span className="w-3 h-3 bg-[#f5576c] rounded-full animate-ping inline-block mr-2"></span>
              Calculando afinidad con el catálogo...
            </div>
          ) : displayedClubAlbums.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {displayedClubAlbums.slice(0, visibleCount).map((album) => {
                const compatScore = Math.round(album.genreAffinity * 100);
                const badges = album.matchBadges || [];
                const badgeGenre = selectedGenre !== 'all' ? genres.normalizeGenres([selectedGenre])[0] : album.matchingGenres?.[0];

                return (
                  <div
                    key={album.id}
                    data-recommended-release={album.id}
                    className="group relative rounded-3xl p-4 sm:p-5 bg-linear-to-br from-[#121424] to-[#0a0d18] border border-white/10 hover:border-white/25 transition-all duration-300 shadow-xl hover:shadow-2xl flex flex-col justify-between space-y-4"
                  >
                    {/* Badge de compatibilidad superior */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        translate="no"
                        className={`notranslate inline-flex min-w-0 max-w-[70%] items-center gap-1.5 px-2 py-1 rounded-full text-xs bg-linear-to-r ${getCompatibilityColor(
                          compatScore
                        )} shadow-md`}
                        data-stat="genre"
                      >
                        <InterfaceText>{badgeGenre ? <><GenreArtwork genre={badgeGenre} size={24} className="h-6 w-6 shrink-0" /><span className="truncate">{badgeGenre}</span></> : '💿 Selección del club'}</InterfaceText>
                      </span>

                      <span className="text-[11px] font-semibold text-white/50 bg-black/40 px-2.5 py-0.5 rounded-full border border-white/5">
                        <InterfaceText>{album.status === 'GANADOR'
                          ? '👑 Ganador'
                          : album.status === 'ACTIVO'
                            ? '🎰 En Máquina'
                            : album.status === 'INDIVIDUAL'
                              ? '🎧 Escucha Libre'
                              : '💿 Archivo'}</InterfaceText>
                      </span>
                    </div>

                    {/* Portada e Información Básica */}
                    <div className="flex items-start gap-4">
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 border border-white/15 shadow-xl group-hover:scale-105 transition-transform duration-300">
                        <img
                          src={
                            album.image_url ||
                            album.imagen ||
                            '/musiclub_logo_corchea.png'
                          }
                          alt={album.album_name || album.album}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <h3
                          translate="no"
                          className="notranslate music-title text-white font-extrabold text-sm sm:text-base leading-snug line-clamp-2 group-hover:text-cyan-300 transition-colors"
                          data-album={album.album_name || album.album}
                        >
                          {album.album_name || album.album}
                        </h3>
                        <p
                          translate="no"
                          className="notranslate artist-name text-white/60 text-xs font-medium truncate"
                          data-artist={album.artist_name || album.artista}
                        >
                          {album.artist_name || album.artista}
                        </p>

                        <div className="flex items-center gap-2 pt-1">
                          <span
                            translate="no"
                            className="notranslate text-amber-300 font-bold text-xs flex items-center gap-1"
                            data-stat="score"
                          ><InterfaceText>{" ⭐"}</InterfaceText>{' '}
                            {displayScore((
                              album.final_rating ||
                              album.avg_rating ||
                              0
                            ).toFixed(1))}
                          </span>
                          <span className="text-white/30 text-[11px]">•</span>
                          <span
                            translate="no"
                            className="notranslate text-white/40 text-[11px]"
                            data-stat="count"
                          >
                            {album.review_count || 0} reviews
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Explicación algorítmica y Badges de afinidad */}
                    <div className="space-y-2 bg-black/30 p-3 rounded-2xl border border-white/5">
                      <p className="text-white/70 text-xs leading-relaxed line-clamp-2">
                        {album.primaryReason}
                      </p>

                      {badges.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {badges.map((b, idx) => (
                            <span
                              key={idx}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full bg-linear-to-r ${b.color} text-white shadow-sm flex items-center gap-1`}
                            >
                              <span><InterfaceText>{b.emoji}</InterfaceText></span> <InterfaceText>{b.label}</InterfaceText>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Acciones */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                      <button
                        onClick={() => user ? setSelectedAlbumForReview(album) : loginWithGoogle()}
                        className="w-full py-2 px-3 rounded-xl bg-linear-to-r from-[#f5576c] to-[#f093fb] text-white text-xs font-bold hover:opacity-90 active:scale-95 transition-all shadow-md flex items-center justify-center gap-1.5"
                      >
                        <span><InterfaceText>{"⭐"}</InterfaceText></span> Calificar
                      </button>

                      <button
                        onClick={() => setSelectedAlbumForDetail(album)}
                        className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 hover:text-white text-xs font-semibold border border-white/10 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                      >
                        <span><InterfaceText>{"🔍"}</InterfaceText></span> Detalle
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center space-y-4 bg-black/20 rounded-3xl border border-white/5 p-6">
              <div className="text-4xl"><InterfaceText>{"🎉"}</InterfaceText></div>
              <h3 className="text-lg font-bold text-white">
                {selectedGenre === 'all' ? '¡Has calificado todo este segmento!' : 'Sin sugerencias en esta selección'}
              </h3>
              <p className="text-white/50 text-xs sm:text-sm max-w-md mx-auto">
                {selectedGenre === 'all' ? 'No quedan álbumes pendientes en esta categoría. Puedes explorar nuevos descubrimientos o calificar más discos del catálogo.' : 'No hay lanzamientos pendientes de este género en la categoría elegida. Prueba otra categoría o quita el filtro.'}
              </p>
              <button
                onClick={() => { setFilterCategory('all'); setSelectedGenre('all'); }}
                className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-xs transition-all"
              >
                Ver Todas las Sugerencias{' '}
                <span translate="no" className="notranslate" data-stat="number">
                  ({recommendations.length})
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {activeSection === 'club' && !loading && displayedClubAlbums.length > visibleCount && <div className="text-center"><button onClick={() => setVisibleCount(value => value + 12)} className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-xs transition-all">Ver más sugerencias</button></div>}

      {/* CONTENIDO 2: ADN MUSICAL Y CRITERIOS */}
      {activeSection === 'dna' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="rounded-3xl p-6 bg-linear-to-br from-[#121424] to-[#0a0d18] border border-white/10 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-2"><span><InterfaceText>{"📊"}</InterfaceText></span> Tus géneros musicales</h3>
                <p className="text-white/50 text-xs">{genreData.personalized ? 'Tus escuchas y las calificaciones que les diste.' : 'Califica diez lanzamientos para descubrir tu perfil por géneros.'}</p>
              </div>
              <span className="text-xs font-mono bg-white/5 px-3 py-1 rounded-full text-cyan-300 border border-white/10 self-start sm:self-auto">{genreData.ratedCount} lanzamientos calificados</span>
            </div>
            {genreData.personalized && <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(showAllGenres ? genreData.genreProfile : genreData.genreProfile.slice(0,6)).map((genre, index) => <div key={genre.id} className={`rounded-2xl p-4 border transition-all ${index < 3 ? 'bg-linear-to-br from-white/10 to-white/5 border-amber-400/40 shadow-lg shadow-amber-400/10' : 'bg-black/30 border-white/5'}`}>
                  <div className="flex items-center gap-3">
                    <GenreArtwork genre={genre.id} size={48} className="h-12 w-12 shrink-0" />
                    <div className="min-w-0"><h4 className="text-sm font-bold text-white" translate="no"><Link to={genreRoutes.genrePath(genre.id)} className="hover:text-cyan-300">{genre.name}</Link></h4><p className="text-white/50 text-xs">{genre.count} {genre.count === 1 ? 'lanzamiento' : 'lanzamientos'} · {displayScore(genre.average.toFixed(1))}/10</p></div>
                  </div>
                </div>)}
              </div>
              {genreData.genreProfile.length > 6 && <button className="text-xs font-bold text-cyan-300 hover:text-white" aria-expanded={showAllGenres} onClick={() => setShowAllGenres(value => !value)}>{showAllGenres ? 'Ver menos géneros' : `Ver los ${genreData.genreProfile.length} géneros`}</button>}
            </>}
          </div>

          {/* Artistas Pilares y Melómanos Afines */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Artistas con mayor afinidad */}
            <div className="rounded-3xl p-6 bg-linear-to-br from-[#121424] to-[#0a0d18] border border-white/10 shadow-xl space-y-4">
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <span><InterfaceText>{"👑"}</InterfaceText></span> Tus Artistas de Mayor Calificación
              </h3>
              {tasteProfile.topArtists && tasteProfile.topArtists.length > 0 ? (
                <div className="space-y-2.5">
                  {tasteProfile.topArtists.slice(0, 6).map((art, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/5"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          translate="no"
                          className="notranslate w-6 h-6 rounded-full bg-white/10 text-white font-mono text-xs flex items-center justify-center font-bold"
                          data-stat="number"
                        >
                          {idx + 1}
                        </span>
                        <span
                          translate="no"
                          className="notranslate artist-name text-white font-bold text-sm"
                          data-artist={art.name}
                        >
                          {art.name}
                        </span>
                      </div>
                      <span
                        translate="no"
                        className="notranslate text-amber-300 font-bold text-xs"
                        data-stat="score"
                      ><InterfaceText>{" ★ "}</InterfaceText>{displayScore(art.avgScore.toFixed(1))} prom.
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-white/40 text-xs italic">
                  Aún no registras suficientes reseñas para listar artistas
                  destacados.
                </p>
              )}
            </div>

            {/* Melómanos Afines (Taste Twins) */}
            <div className="rounded-3xl p-6 bg-linear-to-br from-[#121424] to-[#0a0d18] border border-white/10 shadow-xl space-y-4">
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <span><InterfaceText>{"🤝"}</InterfaceText></span> Melómanos Afines de Musiclub
              </h3>
              <p className="text-white/50 text-xs">
                Usuarios con quienes tienes la mayor correlación de
                calificaciones en discos compartidos.
              </p>

              {tasteTwins.length > 0 ? (
                <div className="space-y-3">
                  {tasteTwins.slice(0, 5).map((twin, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-black/40 border border-white/10"
                    >
                      <div className="flex items-center gap-3">
                        {twin.avatar_url ? (
                          <img
                            src={twin.avatar_url}
                            alt=""
                            translate="no"
                            className="notranslate w-10 h-10 rounded-full object-cover border border-white/20"
                          />
                        ) : (
                          <div
                            translate="no"
                            className="notranslate w-10 h-10 rounded-full bg-linear-to-tr from-purple-500 to-pink-500 text-white font-black text-sm flex items-center justify-center"
                          >
                            {(twin.name || 'U')[0].toUpperCase()}
                          </div>
                        )}
                        <div>
                          <h4
                            translate="no"
                            className="notranslate username-tag user-name text-white font-bold text-sm"
                            data-username={twin.name}
                          >
                            @{twin.name}
                          </h4>
                          <span className="text-white/40 text-[11px]">
                            <span
                              translate="no"
                              className="notranslate font-semibold"
                              data-stat="count"
                            >
                              {twin.commonAlbumsCount}
                            </span>{' '}
                            álbumes evaluados en común
                          </span>
                        </div>
                      </div>

                      <span
                        translate="no"
                        className="notranslate px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-black"
                        data-stat="percentage"
                      >
                        {twin.similarity}% Afinidad
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-white/40 text-xs space-y-2">
                  <p>
                    Califica más álbumes que otros miembros hayan calificado
                    para desbloquear a tus gemelos de gusto musical.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CONTENIDO 3: NUEVOS DESCUBRIMIENTOS MUSICALES */}
      {activeSection === 'discoveries' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-black/40 p-4 rounded-2xl border border-white/10">
            <div>
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <span><InterfaceText>{"🚀"}</InterfaceText></span> Nuevos Descubrimientos Musicales
              </h3>
              <p className="text-white/50 text-xs">
                Discos fuera del catálogo sugeridos según tu afinidad musical.
                Haz clic en "Escuchar Individual" para agregarlos a tu lista y
                comenzar a calificarlos.
              </p>
            </div>

            <button
              onClick={() => {
                setDiscoveries([]);
                loadMusicalDiscoveries(true);
              }}
              disabled={loadingDiscoveries || !genreData.personalized}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all flex items-center gap-1.5 self-start sm:self-auto disabled:opacity-50 active:scale-95 shadow-md"
            >
              <span><InterfaceText>{"🔄"}</InterfaceText></span> Refrescar Sugerencias
            </button>
          </div>

          {loadingDiscoveries ? (
            <div
              translate="no"
              className="notranslate py-20 text-center text-white/50"
            >
              <span className="w-3 h-3 bg-emerald-400 rounded-full animate-ping inline-block mr-2"></span>
              Explorando nuevos descubrimientos musicales...
            </div>
          ) : discoveries.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {discoveries.map((alb) => {
                const isProposing = proposingAlbumId === alb.id;

                return (
                  <div
                    key={alb.id}
                    className="rounded-3xl p-4 bg-linear-to-br from-[#121424] to-[#0a0d18] border border-white/10 hover:border-emerald-500/50 transition-all shadow-xl flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-3">
                      <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                        <img
                          src={
                            alb.image ||
                            '/musiclub_logo_corchea.png'
                          }
                          alt=""
                          translate="no"
                          className="notranslate w-full h-full object-cover"
                        />
                        <span className="absolute top-2 right-2 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] text-emerald-300 font-bold border border-emerald-400/30"><InterfaceText>{" ✨ Radar Sonoro "}</InterfaceText></span>
                      </div>

                      <div>
                        <h4
                          translate="no"
                          className="notranslate music-title album-name text-white font-extrabold text-sm line-clamp-1"
                          data-album={alb.name}
                        >
                          {alb.name}
                        </h4>
                        <p
                          translate="no"
                          className="notranslate artist-name text-white/60 text-xs line-clamp-1 font-medium"
                          data-artist={alb.artists?.join(', ')}
                        >
                          {alb.artists?.join(', ')}
                        </p>
                      </div>

                      <div className="bg-white/5 p-2.5 rounded-xl text-[11px] text-white/70 leading-relaxed italic border border-white/5">
                        {alb.recommendedBecause}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/10">
                      <button
                        onClick={() => user ? handleAddToIndividualList(alb) : loginWithGoogle()}
                        disabled={isProposing}
                        className="w-full py-2.5 bg-linear-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 text-xs font-black rounded-xl hover:opacity-95 active:scale-95 transition-all shadow-md shadow-emerald-500/20 disabled:opacity-50 flex items-center justify-center gap-1.5"
                      >
                        {isProposing ? (
                          <>
                            <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-950 border-t-transparent animate-spin inline-block"></span>
                            <span>Agregando a la lista...</span>
                          </>
                        ) : (
                          <>
                            <span><InterfaceText>{"🎧"}</InterfaceText></span> Escuchar Individual
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center text-white/40 space-y-2 bg-black/20 rounded-3xl border border-white/5 p-6">
              <p>
                {genreData.personalized ? 'No se encontraron descubrimientos inmediatos. Pulsa en "Refrescar Sugerencias" para explorar nuevos horizontes sonoros.' : 'Con diez lanzamientos calificados, buscaremos descubrimientos fuera del catálogo según tus géneros. Mientras tanto, explora las selecciones de la comunidad en Para Ti.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* MODAL DE RESEÑA (REVIEW SYSTEM) VÍA CREATEPORTAL */}
      {selectedAlbumForReview &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
            onClick={() => setSelectedAlbumForReview(null)}
          >
            <div
              className="bg-[#121424] border border-white/15 rounded-3xl max-w-3xl w-full p-4 sm:p-6 shadow-2xl relative max-h-[92vh] overflow-y-auto my-auto animate-scaleUp"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedAlbumForReview(null)}
                className="absolute top-4 right-4 text-white/50 hover:text-white bg-white/5 hover:bg-white/10 w-8 h-8 rounded-full flex items-center justify-center text-sm z-10 transition-colors"
              >
                ✕
              </button>

              <div className="mb-4 pb-3 border-b border-white/10 flex items-center gap-3">
                <img
                  src={
                    selectedAlbumForReview.image_url ||
                    selectedAlbumForReview.imagen ||
                    '/musiclub_logo_corchea.png'
                  }
                  alt={
                    selectedAlbumForReview.album_name ||
                    selectedAlbumForReview.album
                  }
                  className="w-14 h-14 rounded-xl object-cover border border-white/15"
                />
                <div>
                  <h3
                    translate="no"
                    className="notranslate music-title album-name text-white font-extrabold text-base sm:text-lg"
                    data-album={
                      selectedAlbumForReview.album_name ||
                      selectedAlbumForReview.album
                    }
                  >
                    {selectedAlbumForReview.album_name ||
                      selectedAlbumForReview.album}
                  </h3>
                  <p
                    translate="no"
                    className="notranslate artist-name text-white/60 text-xs"
                    data-artist={
                      selectedAlbumForReview.artist_name ||
                      selectedAlbumForReview.artista
                    }
                  >
                    {selectedAlbumForReview.artist_name ||
                      selectedAlbumForReview.artista}
                  </p>
                </div>
              </div>

              <ReviewSystem
                album={selectedAlbumForReview}
                isIndividual={true}
                user={user}
                onReviewSubmitted={handleReviewCompleted}
              />
            </div>
          </div>,
          document.body
        )}

      {/* MODAL DE DETALLE Y ESTADÍSTICAS DEL ÁLBUM VÍA CREATEPORTAL */}
      {selectedAlbumForDetail &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
            onClick={() => setSelectedAlbumForDetail(null)}
          >
            <div
              className="bg-[#121424] border border-white/15 rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[92vh] overflow-y-auto my-auto animate-scaleUp"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedAlbumForDetail(null)}
                className="absolute top-5 right-5 text-white/50 hover:text-white bg-white/5 hover:bg-white/10 w-9 h-9 rounded-full flex items-center justify-center transition-colors text-lg z-10"
              >
                ✕
              </button>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 border-b border-white/10 pb-6">
                <img
                  src={
                    selectedAlbumForDetail.image_url ||
                    selectedAlbumForDetail.imagen ||
                    '/musiclub_logo_corchea.png'
                  }
                  alt={
                    selectedAlbumForDetail.album_name ||
                    selectedAlbumForDetail.album
                  }
                  className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl object-cover border-2 border-white/15 shadow-2xl shrink-0"
                />

                <div className="flex-1 min-w-0 space-y-2 text-center sm:text-left">
                  <span
                    translate="no"
                    className={`notranslate px-3 py-1 rounded-full text-xs bg-linear-to-r ${getCompatibilityColor(
                      Math.round(selectedAlbumForDetail.genreAffinity * 100)
                    )} inline-block mb-1`}
                    data-stat="score"
                  >
                    <InterfaceText>{genreData.personalized && selectedAlbumForDetail.matchingGenres?.length ? <GenreLabel genre={selectedAlbumForDetail.matchingGenres[0]} size={20} link /> : '💿 Selección del club'}</InterfaceText>
                  </span>
                  <h3
                    translate="no"
                    className="notranslate music-title album-name text-xl sm:text-2xl font-black text-white"
                    data-album={
                      selectedAlbumForDetail.album_name ||
                      selectedAlbumForDetail.album
                    }
                  >
                    {selectedAlbumForDetail.album_name ||
                      selectedAlbumForDetail.album}
                  </h3>
                  <p
                    translate="no"
                    className="notranslate artist-name text-white/70 text-sm font-semibold"
                    data-artist={
                      selectedAlbumForDetail.artist_name ||
                      selectedAlbumForDetail.artista
                    }
                  >
                    {selectedAlbumForDetail.artist_name ||
                      selectedAlbumForDetail.artista}
                  </p>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2">
                    <span
                      translate="no"
                      className="notranslate text-amber-300 font-bold text-xs bg-amber-400/10 border border-amber-400/30 px-3 py-1 rounded-full"
                      data-stat="score"
                    ><InterfaceText>{" ⭐"}</InterfaceText>{' '}
                      {displayScore((
                        selectedAlbumForDetail.final_rating ||
                        selectedAlbumForDetail.avg_rating ||
                        0
                      ).toFixed(1))}{' '}
                      Promedio
                    </span>
                    <span
                      translate="no"
                      className="notranslate text-white/60 text-xs bg-white/5 border border-white/10 px-3 py-1 rounded-full"
                      data-stat="count"
                    ><InterfaceText>{" 📝 "}</InterfaceText>{selectedAlbumForDetail.review_count || 0} Reviews
                    </span>
                  </div>
                </div>
              </div>

              {/* Motivos de compatibilidad */}
              <div className="space-y-2">
                <h4 className="text-xs uppercase font-bold text-white/40 tracking-wider">
                  ¿Por qué te lo recomendamos?
                </h4>
                <div className="space-y-1.5">
                  {selectedAlbumForDetail.reasons?.map((reason, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-black/40 border border-white/5 text-xs text-white/80 flex items-center gap-2"
                    >
                      <span className="text-cyan-400 font-bold">✓</span>{' '}
                      {reason}
                    </div>
                  ))}
                </div>
              </div>

              {/* Tracks del Álbum si están disponibles */}
              {selectedAlbumForDetail.tracks &&
                selectedAlbumForDetail.tracks.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs uppercase font-bold text-white/40 tracking-wider">
                      Lista de Canciones{' '}
                      <span
                        translate="no"
                        className="notranslate"
                        data-stat="count"
                      >
                        ({selectedAlbumForDetail.tracks.length})
                      </span>
                    </h4>
                    <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
                      {selectedAlbumForDetail.tracks.map((t, idx) => {
                        const tName =
                          typeof t === 'string'
                            ? t
                            : t.name || `Pista ${idx + 1}`;
                        return (
                          <div
                            key={idx}
                            className="flex items-center justify-between p-2 rounded-xl bg-black/30 border border-white/5 text-xs text-white/70"
                          >
                            <span
                              translate="no"
                              className="notranslate track-name song-title truncate"
                              data-track={tName}
                            >
                              {idx + 1}. {tName}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              {/* Acciones */}
              <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                <button
                  onClick={() => {
                    const target = selectedAlbumForDetail;
                    setSelectedAlbumForDetail(null);
                    if (user) setSelectedAlbumForReview(target);
                    else loginWithGoogle();
                  }}
                  className="flex-1 py-3 rounded-xl bg-linear-to-r from-[#f5576c] to-[#f093fb] text-white font-bold text-xs hover:opacity-90 transition-all shadow-lg"
                ><InterfaceText>{" ⭐ Calificar Este Álbum Ahora "}</InterfaceText></button>

                {selectedAlbumForDetail.spotify_link && (
                  <a
                    href={selectedAlbumForDetail.spotify_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-xl bg-[#1DB954]/20 text-[#1DB954] hover:bg-[#1DB954]/30 border border-[#1DB954]/30 font-bold text-xs transition-all flex items-center gap-1.5"
                  >
                    <SpotifyLogo className="w-3.5 h-3.5 fill-current" /> Spotify
                  </a>
                )}

                {selectedAlbumForDetail.apple_music_link && (
                  <a
                    href={selectedAlbumForDetail.apple_music_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-xl bg-[#fc3c44]/20 text-[#fc3c44] hover:bg-[#fc3c44]/30 border border-[#fc3c44]/30 font-bold text-xs transition-all flex items-center gap-1.5"
                  >
                    <AppleMusicLogo className="w-3.5 h-3.5 fill-current" />{' '}
                    Apple Music
                  </a>
                )}

                {selectedAlbumForDetail.youtube_link && (
                  <a
                    href={selectedAlbumForDetail.youtube_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30 font-bold text-xs transition-all flex items-center gap-1.5"
                  >
                    <YouTubeLogo className="w-3.5 h-3.5 fill-current" /> YouTube
                  </a>
                )}

                {selectedAlbumForDetail.other_link && (
                  <a
                    href={selectedAlbumForDetail.other_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-xl bg-[#a238ff]/20 text-[#c77dff] hover:bg-[#a238ff]/30 border border-[#a238ff]/30 font-bold text-xs transition-all flex items-center gap-1.5"
                  >
                    <DeezerLogo className="w-3.5 h-3.5 fill-current" /> Deezer
                  </a>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Global Footer when rendered as a Page */}
      {isPage && <Footer />}
    </div>
  );
}

export default Recommendations;
