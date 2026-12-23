'use client';
import {DetailLoading} from '../components/DetailLoading';
import { InterfaceText } from '../components/UiIcon';
// src/pages/GashaponPage.jsx
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import presentation from '../utils/poolPresentation.cjs';
import { AppHeader } from '../components/AppHeader';
import { Footer } from '../components/Footer';
import { GashaponMachine } from '../components/GashaponMachine';
import { SEO } from '../components/SEO';
import { useAuth } from '../hooks/useAuth';
import { authenticatedFetch } from '../services/authenticatedFetch';
import { LoginModal } from '../components/LoginModal';

export function GashaponPage({ initialAlbums = [] }) {
  const [albums,setAlbums] = useState(initialAlbums);
  const [catalogError,setCatalogError]=useState(''),[catalogLoading,setCatalogLoading]=useState(!initialAlbums.length);
  const refetchAlbums = useCallback(async()=>{setCatalogLoading(true);setCatalogError('');try{const response=await fetch('/api/sound-routes');if(!response.ok)throw new Error();const body=await response.json();if(!Array.isArray(body.albums))throw new Error();setAlbums(body.albums);}catch{setCatalogError('No pudimos preparar los discos. Inténtalo de nuevo en un momento.');}finally{setCatalogLoading(false);}},[]);
  const { user, loading: authLoading, isAdmin, loginWithGoogle, logout } = useAuth();
  const [userReviews,setUserReviews] = useState([]), accountRef=useRef(user?.id);
  accountRef.current=user?.id;
  const refetchUserReviews=useCallback(async()=>{
    const account=user?.id;if(!account)return;
    try{const response=await authenticatedFetch('/api/sound-routes/me');if(!response.ok)return;const data=await response.json();if(accountRef.current===account&&data.viewerId===account)setUserReviews(data.reviews||[]);}catch{/* Discovery remains available without personalization. */}
  },[user?.id]);
  useEffect(()=>{setUserReviews([]);refetchUserReviews();},[refetchUserReviews]);
  useEffect(()=>{if(!initialAlbums.length)refetchAlbums();},[initialAlbums.length,refetchAlbums]);

  const { search } = useLocation();
  const poolId = new URLSearchParams(search).get('pool') || '';
  const [poolScope, setPoolScope] = useState(null);
  useEffect(() => {
    if (!poolId || authLoading) { setPoolScope(null); return; }
    let current = true;
    setPoolScope(null);
    (async () => {
      const access = await supabase.rpc('musiclub_read_pool_season', { p_season: poolId });
      if (access.error || access.data !== true) throw new Error('Sala no disponible');
      const { data, error } = await supabase.from('public_pool_entries').select('album_id,status').eq('season_id', poolId).in('status', ['ACTIVO', 'GANADOR', 'GRADUADO']);
      if (current) setPoolScope({ id: poolId, userId: user?.id || null, entries: data || [], error: !!error });
    })().catch(() => { if (current) setPoolScope({ id: poolId, userId: user?.id || null, entries: [], error: true }); });
    return () => { current = false; };
  }, [poolId, user?.id, authLoading]);
  const scopeMatches = !authLoading && poolScope?.id === poolId && poolScope?.userId === (user?.id || null);
  const scopeReady = !poolId || scopeMatches;
  const scopedAlbums = useMemo(() => poolId ? presentation.poolReleases(albums, scopeMatches ? poolScope.entries : []) : albums, [albums, poolId, poolScope, scopeMatches]);

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  const handleLogin = () => setShowLoginModal(true);

  const handleLoginWithGoogle = async () => {
    setLoginLoading(true);
    const result = await loginWithGoogle();
    setLoginLoading(false);
    if (result.success && !result.redirecting) {
      setShowLoginModal(false);
    }
    return result;
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen cyber-grid p-3 sm:p-6 w-full max-w-full overflow-x-hidden flex flex-col justify-between">
      <SEO
        title="Rutas Sonoras — Gashapon Musical | Musiclub"
        description="Abre cápsulas, conecta discos y explora el mapa de Rutas Sonoras. Tus géneros, tu punto de partida y un nuevo camino en Musiclub."
        url="https://www.musiclub.org/gashapon"
        keywords="Máquina Musical, gashapon musica, descubrir albumes aleatorios, juego musical arcade, musiclub gashapon"
      />
      <div className="max-w-7xl mx-auto w-full">
        {/* Header con navegación completa y login */}
        <AppHeader
          user={user}
          isAdmin={isAdmin}
          onLogin={handleLogin}
          onLogout={handleLogout}
          loading={authLoading}
          showTitle={false}
        />

        {/* Login Modal */}
        <LoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
          onLogin={handleLoginWithGoogle}
          onGoogleLogin={handleLoginWithGoogle}
          loading={loginLoading}
          googleLoading={loginLoading}
        />

        {/* Contenido Principal del Gashapon */}
        <main className="py-4 sm:py-6">
          {catalogLoading&&<p role="status" className="py-3 text-sm text-purple-200">Preparando tus rutas sonoras…</p>}
          {catalogError&&<div role="status" className="mb-4 rounded-xl border border-pink-300/20 p-4 text-sm text-pink-100">{catalogError}<button type="button" className="ml-3 min-h-11 underline" onClick={refetchAlbums}>Volver a intentar</button></div>}
          {poolId && <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-300/20 bg-purple-500/10 p-4 text-sm text-purple-100"><div><p className="font-bold"><InterfaceText>{"🎰 Releases del Pool"}</InterfaceText></p><p className="mt-1 text-xs text-slate-300">Solo propuestas activas, disco elegido e historial de esta temporada.</p></div><Link to="/gashapon" className="min-h-11 rounded-xl border border-white/15 px-3 py-3 text-xs font-bold hover:bg-white/10">Explorar catálogo completo</Link></div>}
          {!scopeReady ? <DetailLoading fullScreen={false} label="Cargando los releases del Pool…"/> : poolScope?.error ? <p role="alert" className="rounded-xl border border-rose-300/20 p-4 text-rose-200">Este Pool no está disponible para tu cuenta. Para una sala privada necesitas una invitación y una sesión válida.</p> : <GashaponMachine
            albums={scopedAlbums}
            collectionLabel={poolId ? 'releases del Pool' : 'releases del catálogo'}
            user={user}
            userReviews={userReviews}
            refetchUserReviews={refetchUserReviews}
            refetchAlbums={refetchAlbums}
          />}
        </main>
      </div>

      <Footer />
    </div>
  );
}

export default GashaponPage;
