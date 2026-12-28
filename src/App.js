import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LandingPage } from './views/LandingPage';
import { PoolPage } from './views/PoolPage';
import { AlbumsPage } from './views/AlbumsPage';
import { AlbumDetailPage } from './views/AlbumDetailPage';
import { ArtistDetailPage } from './views/ArtistDetailPage';
import { RecommendationsPage } from './views/RecommendationsPage';
import CoverDrawingGame from './components/CoverDrawingGame';
import { PlaylistsPage } from './views/PlaylistsPage';
import { LeaderboardPage } from './views/LeaderboardPage';
import { ReviewsPage } from './views/ReviewsPage';
import { ProfilePage } from './views/ProfilePage';
import { SettingsPage } from './views/SettingsPage';
import { AdminPage } from './views/AdminPage';
import { FAQPage } from './views/FAQPage';
import { PatchNotesPage } from './views/PatchNotesPage';
import { PrivacyPolicy } from './views/PrivacyPolicy';
import { TermsOfService } from './views/TermsOfService';
import { CoverRatingsPage } from './views/CoverRatingsPage';
import { NotFoundPage } from './views/NotFoundPage';
import { ScrollToTop } from './components/ScrollToTop';
import { scheduleUniversalTranslation } from './utils/translateCrashGuard';

function LegacyOrbitRedirect() {
  const {search, hash} = useLocation();
  return <Navigate to={'/pintudisco' + search + hash} replace />;
}

function AppContent() {
  const location = useLocation();
  const [isDelayed, setIsDelayed] = React.useState(false);

  useEffect(() => {
    const savedLang = (() => {
      try {
        return localStorage.getItem('musiclub_selected_lang');
      } catch (e) {
        return 'es';
      }
    })();

    if (!savedLang || savedLang === 'es') {
      setIsDelayed(false);
      scheduleUniversalTranslation(0, 'es');
      return;
    }

    // Delay translation by 2 seconds on navigation/refresh to let React & Supabase load first
    setIsDelayed(true);

    const timer = setTimeout(() => {
      setIsDelayed(false);
      scheduleUniversalTranslation(0, savedLang);
    }, 2000);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div
      id="musiclub-route-container"
      className={isDelayed ? 'notranslate w-full min-h-screen' : 'w-full min-h-screen'}
      translate={isDelayed ? 'no' : undefined}
    >
      <ScrollToTop />
      <Routes>
        {/* Homepage: Modern Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Pool Musical Comunitario & Temporadas */}
        <Route path="/pool" element={<PoolPage />} />
        <Route path="/pool-musical" element={<PoolPage />} />
        <Route path="/temporadas" element={<PoolPage />} />
        <Route path="/season" element={<PoolPage />} />

        {/* Recomendaciones Inteligentes & Para Ti */}
        <Route path="/recomendaciones" element={<RecommendationsPage />} />
        <Route path="/recommendations" element={<RecommendationsPage />} />
        <Route path="/para-ti" element={<RecommendationsPage />} />

        {/* Catálogo General de Lanzamientos */}
        <Route path="/catalogo" element={<AlbumsPage />} />
        <Route path="/catalog" element={<AlbumsPage />} />
        <Route path="/albumes" element={<AlbumsPage />} />
        <Route path="/albums" element={<AlbumsPage />} />

        {/* Páginas Individuales por Formato de Lanzamiento */}
        <Route path="/albumes/:slug" element={<AlbumDetailPage />} />
        <Route path="/albums/:slug" element={<AlbumDetailPage />} />
        <Route path="/eps/:slug" element={<AlbumDetailPage />} />
        <Route path="/ep/:slug" element={<AlbumDetailPage />} />
        <Route path="/sencillos/:slug" element={<AlbumDetailPage />} />
        <Route path="/singles/:slug" element={<AlbumDetailPage />} />
        <Route path="/single/:slug" element={<AlbumDetailPage />} />
        <Route path="/compilaciones/:slug" element={<AlbumDetailPage />} />
        <Route path="/compilations/:slug" element={<AlbumDetailPage />} />
        <Route path="/remixes/:slug" element={<AlbumDetailPage />} />
        <Route path="/remix/:slug" element={<AlbumDetailPage />} />
        <Route path="/release/:slug" element={<AlbumDetailPage />} />
        <Route path="/lanzamiento/:slug" element={<AlbumDetailPage />} />

        {/* Detalle de Artistas */}
        <Route path="/artista/:slug" element={<ArtistDetailPage />} />
        <Route path="/artistas/:slug" element={<ArtistDetailPage />} />
        <Route path="/artist/:slug" element={<ArtistDetailPage />} />
        <Route path="/artists/:slug" element={<ArtistDetailPage />} />

        <Route path="/pintudisco" element={<CoverDrawingGame />} />
        <Route path="/orbita-sonora/*" element={<LegacyOrbitRedirect />} />
        <Route path="/gashapon" element={<LegacyOrbitRedirect />} />
        <Route path="/gacha" element={<LegacyOrbitRedirect />} />

        {/* Leaderboard & Salón de la Fama */}
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/ranking" element={<LeaderboardPage />} />

        {/* Calificación de Portadas de Álbumes */}
        <Route path="/portadas" element={<CoverRatingsPage />} />
        <Route path="/calificar-portadas" element={<CoverRatingsPage />} />
        <Route path="/cover-ratings" element={<CoverRatingsPage />} />
        <Route path="/portada/:slug" element={<CoverRatingsPage />} />

        {/* Reseñas Comunitarias */}
        <Route path="/reviews" element={<ReviewsPage />} />

        {/* Playlists & Buzón Musical */}
        <Route path="/playlists" element={<PlaylistsPage />} />
        <Route path="/playlist" element={<PlaylistsPage />} />
        <Route path="/listas" element={<PlaylistsPage />} />

        {/* Perfil & Configuración */}
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/perfil" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/configuracion" element={<SettingsPage />} />

        {/* Administración */}
        <Route path="/admin" element={<AdminPage />} />

        {/* Información, FAQ, Legal */}
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/preguntas-frecuentes" element={<FAQPage />} />
        <Route path="/ayuda" element={<FAQPage />} />
        <Route path="/patch-notes" element={<PatchNotesPage />} />
        <Route path="/changelog" element={<PatchNotesPage />} />
        <Route path="/novedades" element={<PatchNotesPage />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/privacidad" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/terminos" element={<TermsOfService />} />

        {/* 404 Not Found */}
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}

export function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
