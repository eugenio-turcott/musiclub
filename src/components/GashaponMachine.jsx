
import {displayScore} from '../utils/displayScore.mjs';
import {reviewXPLabel} from '../utils/xpConfig.mjs';
import { InterfaceText, UiIcon } from './UiIcon';
// src/components/GashaponMachine.jsx
import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from 'react';
import { createPortal } from 'react-dom';
import { getWeightedReviewScore } from '../utils/ratingUtils';
import { gashaponSound } from '../utils/gashaponAudio';
import dynamic from 'next/dynamic';
import SoundRoutesExperience from './SoundRoutesExperience';
import {createSoundIndex,buildSoundCandidates,drawSoundCandidate,restoreSoundRoute} from '../utils/soundRoutes.mjs';
import {filterGenreCrossing} from '../utils/genreLibrary.mjs';
import {publicCatalog} from '../services/publicCatalog';
const ReviewSystem=dynamic(()=>import('./ReviewSystem').then(module=>module.ReviewSystem));
import { registerUntranslatableEntities } from '../utils/translateCrashGuard';
import { GashaponReveal } from './GashaponReveal';
import { GenreArtwork } from './GenreArtwork';
import genreCatalog from '../utils/genreCatalog.cjs';
import vinylEditions from '../utils/vinylEditions.cjs';
import { useReleaseLibrary } from './ReleaseLibraryProvider';
import { useSoundJourney } from '../hooks/useSoundJourney';
import { PRESS_GROOVES } from '../utils/soundJourneyState.mjs';
import { GashaponReleaseActions } from './GashaponReleaseActions';
import releaseLibraryHelpers from '../utils/releaseLibrary.cjs';

const renderReleaseTypeBadge = (album) => {
  if (!album) return null;
  const rawType = String(
    album.release_type || album.releaseType || 'ALBUM'
  ).toUpperCase();

  const typeConfig = {
    ALBUM: {
      label: '💿 Álbum',
      cls: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    },
    EP: {
      label: '💽 EP',
      cls: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    },
    SENCILLO: {
      label: '🎵 Sencillo',
      cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    },
    SINGLE: {
      label: '🎵 Sencillo',
      cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    },
    COMPILACION: {
      label: '📚 Compilación',
      cls: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    },
    'EN VIVO': {
      label: '🎤 En Vivo',
      cls: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    },
    SOUNDTRACK: {
      label: '🎬 Soundtrack',
      cls: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    },
    REMIX: {
      label: '🎛️ Remix',
      cls: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30',
    },
  };

  const config = typeConfig[rawType] || {
    label: `💿 ${rawType}`,
    cls: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  };

  return (
    <span
      className={`text-[11px] px-2.5 py-0.5 rounded-full border font-bold ${config.cls}`}
    >
      <InterfaceText>{config.label}</InterfaceText>
    </span>
  );
};

export function GashaponMachine({
  albums = [],
  user = null,
  userReviews = [],
  refetchUserReviews = null,
  refetchAlbums = null,
  onReviewSubmitted = null,
}) {
  const releaseLibrary = useReleaseLibrary();
  const [checkingPreferences, setCheckingPreferences] = useState(false);
  const [preferenceMessage, setPreferenceMessage] = useState('');
  // The shared preference store may settle before this streamed page hydrates.
  // Keep the first client render identical to its server-rendered collection.
  const [discoveryReady,setDiscoveryReady]=useState(false);
  useEffect(()=>setDiscoveryReady(true),[]);
  const checkingRef = useRef(false);
  // Estados principales de la máquina:
  // 'IDLE' -> 'CRANKING' -> 'DROPPING' -> 'LANDED' -> 'OPENING' -> 'REVEALED'
  const [machineState, setMachineState] = useState('IDLE');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [crossGenre,setCrossGenre]=useState(null);
  useEffect(() => {
    const genre = genreCatalog.genreKey(new URLSearchParams(window.location.search).get('genero'));
    const cross = genreCatalog.genreKey(new URLSearchParams(window.location.search).get('cruce'));
    if (genre) {setSelectedGenre(genre);if(cross&&cross!==genre)setCrossGenre(cross);}
  }, []); // 'pending' | 'all' | 'ALBUM' | 'EP' | 'SENCILLO'
  const [soundEnabled, setSoundEnabled] = useState(() =>
    gashaponSound.isEnabled()
  );
  const [isFastMode, setIsFastMode] = useState(false);

  // Cápsula seleccionada actualmente
  const [currentCapsule, setCurrentCapsule] = useState(null);
  const [sessionHistory, setSessionHistory] = useState([]);
  const journalAccount = releaseLibrary.account || 'guest';
  const accountReady = discoveryReady && !releaseLibrary.loading;
  const journal = useSoundJourney(journalAccount, selectedGenre, accountReady, sessionHistory);
  const [pressArrival,setPressArrival] = useState(null);
  useEffect(() => {
    if (!pressArrival) return;
    const timer = setTimeout(() => setPressArrival(null),900);
    return () => clearTimeout(timer);
  }, [pressArrival]);
  const [routeMode,setRouteMode]=useState('bridge'),[seedId,setSeedId]=useState(null);
  const [reviewAlbum,setReviewAlbum]=useState(null),[reviewLoading,setReviewLoading]=useState(false);
  const routeStorage=useRef(null),reviewRequest=useRef(0);
  const [sharedRoute,setSharedRoute]=useState([]);
  const soundIndex=useMemo(()=>createSoundIndex(albums,{grouped:true}),[albums]);
  useEffect(()=>{
    const key=`musiclub:sound-route:${releaseLibrary.account||'guest'}`;
    routeStorage.current=null;setSeedId(null);setReviewAlbum(null);reviewRequest.current++;
    try{const restored=restoreSoundRoute(JSON.parse(sessionStorage.getItem(key)||'[]'),soundIndex);
      setSessionHistory(restored.map(row=>makeCapsule(soundIndex.byId.get(row.id).album,row.at)));
    }catch{setSessionHistory([]);}
    routeStorage.current=key;
    const shared=(new URLSearchParams(window.location.search).get('ruta')||'').split(',').filter(id=>soundIndex.byId.has(id)).slice(0,8);
    setSharedRoute(shared.map(id=>soundIndex.byId.get(id).album));
    if(shared.length)setSeedId(shared[shared.length-1]);
  },[releaseLibrary.account,soundIndex]);
  const makeCapsule=(album,at=Date.now(),connection=null)=>{
    const genre=genreCatalog.albumGenreKeys(album)[0];
    const theme=genre?genreCatalog.genreCapsule(genre):{genre:null,name:'Cápsula Musiclub',badge:'Por explorar',glow:'#f57fa2'};
    return {album:{...album,album:album.album||album.album_name,artista:album.artista||album.artist_name,imagen:album.imagen||album.image_url},theme,edition:vinylEditions.drawVinylEdition().id,pulledAt:at,connection};
  };
  const resumeAccountHistory=useCallback(rows=>{
    setSessionHistory(previous=>{
      const restored=rows.map(row=>{const album=soundIndex.byId.get(row.id)?.album;return album&&!releaseLibraryHelpers.isDismissed(album,releaseLibrary.rows)?makeCapsule(album,row.at):null;}).filter(Boolean);
      const next=[...new Map([...restored,...previous].sort((a,b)=>a.pulledAt-b.pulledAt).map(item=>[item.album.id,item])).values()].sort((a,b)=>b.pulledAt-a.pulledAt).slice(0,24);
      return JSON.stringify(next.map(item=>[item.album.id,item.pulledAt]))===JSON.stringify(previous.map(item=>[item.album.id,item.pulledAt]))?previous:next;
    });
  },[soundIndex,releaseLibrary.rows]);

  const [sparks, setSparks] = useState([]);
  const [xpToast, setXpToast] = useState(null);

  // Modal / Popup épico para presentación y apertura cinematográfica
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openingDuration, setOpeningDuration] = useState(2400);
  const [openingStartedAt, setOpeningStartedAt] = useState(0);
  const openingRef = useRef(false);
  const openedDrawRef = useRef(-1);
  const openingTimerRef = useRef(null);
  const drawRef = useRef(0);
  const modalRef = useRef(null);
  const modalOpenerRef = useRef(null);
  const [modalStage, setModalStage] = useState('DROPPING'); // 'DROPPING' | 'READY' | 'OPENING' | 'REVEALED'
  useEffect(() => {
    drawRef.current++; clearTimeout(openingTimerRef.current); openingRef.current = false;
    setCurrentCapsule(null); setMachineState('IDLE'); setIsModalOpen(false);
  }, [releaseLibrary.account]);
  const clearDiscardedCapsule = () => {
    drawRef.current++; clearTimeout(openingTimerRef.current); openingRef.current = false;
    setIsModalOpen(false); setMachineState('IDLE'); setCurrentCapsule(null);
    const key = currentCapsule ? releaseLibraryHelpers.releaseKey(currentCapsule.album) : null;
    setSessionHistory(previous => previous.filter(item => releaseLibraryHelpers.releaseKey(item.album) !== key && !releaseLibraryHelpers.isDismissed(item.album, releaseLibrary.rows)));
    setPreferenceMessage('Release descartado. No volverá a salir hasta que lo reactives en tu historial.');
  };
  useEffect(() => {
    if (currentCapsule && releaseLibraryHelpers.isDismissed(currentCapsule.album, releaseLibrary.rows)) clearDiscardedCapsule();
  }, [releaseLibrary.rows, currentCapsule]);

  // Auto-registrar cápsula actual contra traducción (V.8.11)
  useEffect(() => {
    if (currentCapsule?.album) {
      registerUntranslatableEntities({
        releases: [
          currentCapsule.album.album || currentCapsule.album.album_name,
        ].filter(Boolean),
        artists: [
          currentCapsule.album.artista || currentCapsule.album.artist_name,
        ].filter(Boolean),
      });
    }
  }, [currentCapsule]);

  const containerRef = useRef(null);
  const reviewSectionRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clearTimeout(openingTimerRef.current);
      drawRef.current++;
    };
  }, []);

  // Cerrar modal con tecla Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isModalOpen) {
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  useEffect(() => {
    if (!isModalOpen || !modalRef.current) return;
    const previous = document.activeElement !== document.body ? document.activeElement : modalOpenerRef.current;
    const modal = modalRef.current;
    modal.querySelector('button')?.focus({preventScroll:true});
    const trap = event => {
      if (event.key !== 'Tab') return;
      const controls = [...modal.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),[tabindex="0"]')].filter(element=>element.getClientRects().length);
      const first = controls[0], last = controls[controls.length-1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    modal.addEventListener('keydown',trap);
    return () => {
      modal.removeEventListener('keydown',trap);
      const target = previous?.isConnected && !previous.disabled ? previous : containerRef.current?.querySelector('button[title="¡Toca para ver la cápsula en grande!"]');
      target?.focus?.({preventScroll:true});
    };
  }, [isModalOpen]);

  // Bloquear scroll de la página de fondo cuando el modal esté abierto
  useEffect(() => {
    if (isModalOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isModalOpen]);

  // Map de reviews del usuario por album_id
  const userReviewMap = useMemo(() => {
    const map = new Map();
    userReviews.forEach((rev) => {
      if (rev && rev.album_id) {
        map.set(rev.album_id, rev);
      }
    });
    for(const album of albums){const existing=(album.edition_member_ids||[]).map(id=>map.get(id)).find(Boolean);if(existing)map.set(album.id,existing);}
    return map;
  }, [userReviews,albums]);

  // Pool base: TODOS los releases del catálogo
  const eligibleAlbums = useMemo(() => {
    if (!discoveryReady || !albums || albums.length === 0 || releaseLibrary.loading || releaseLibrary.error) return [];
    return albums.filter(
      (alb) => alb && (alb.id || alb.album || alb.album_name) && !releaseLibraryHelpers.isDismissed(alb, releaseLibrary.rows)
    );
  }, [albums, releaseLibrary.rows, releaseLibrary.loading, releaseLibrary.error,discoveryReady]);

  // Pool de álbumes filtrado según la pestaña activa (Pendientes, Todo el Pool, o por release_type)
  const browsePool = useMemo(() => {
    return eligibleAlbums.filter((alb) => {
      const isReviewed = userReviewMap.has(alb.id);
      const rType = String(
        alb.release_type || alb.releaseType || 'ALBUM'
      ).toUpperCase();

      if (activeFilter === 'pending') {
        return !isReviewed;
      }
      if (activeFilter === 'ALBUM') {
        return rType === 'ALBUM';
      }
      if (activeFilter === 'EP') {
        return rType === 'EP';
      }
      if (activeFilter === 'SENCILLO') {
        return rType === 'SENCILLO' || rType === 'SINGLE';
      }
      // 'all'
      return true;
    });
  }, [eligibleAlbums, activeFilter, userReviewMap]);
  const filteredPool=useMemo(()=>filterGenreCrossing(browsePool,selectedGenre,crossGenre),[browsePool,selectedGenre,crossGenre]);

  const anchorId=seedId||sessionHistory[0]?.album.id||null;
  const candidates=useMemo(()=>buildSoundCandidates(soundIndex,{anchorId,reviews:userReviews,visited:sessionHistory.map(c=>c.album.id),mode:routeMode,allowedIds:filteredPool.map(a=>a.id)}),[soundIndex,anchorId,userReviews,sessionHistory,routeMode,filteredPool]);
  const handleGenreChange = genre => {
    drawRef.current++; clearTimeout(openingTimerRef.current); openingRef.current = false;
    setSelectedGenre(genre);setCrossGenre(null); setCurrentCapsule(null); setMachineState('IDLE'); setIsModalOpen(false);
  };
  const handleCrossChange=genre=>{
    drawRef.current++;clearTimeout(openingTimerRef.current);openingRef.current=false;
    const next=genreCatalog.genreKey(genre);
    setCrossGenre(selectedGenre!=='all'&&next!==selectedGenre?next:null);
    setCurrentCapsule(null);setMachineState('IDLE');setIsModalOpen(false);
  };

  // Toggle de sonido
  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    gashaponSound.setEnabled(next);
    if (next) {
      gashaponSound.playCoinInsert();
    }
  };

  // Lanzar partículas de confeti visual
  const launchParticles = useCallback(() => {
    const colors = [
      '#f5576c',
      '#f093fb',
      '#ffd93d',
      '#6bcb77',
      '#4d96ff',
      '#a855f7',
      '#06b6d4',
    ];
    const newSparks = [];
    for (let i = 0; i < 35; i++) {
      newSparks.push({
        id: Math.random(),
        color: colors[Math.floor(Math.random() * colors.length)],
        left: 50 + (Math.random() * 40 - 20),
        top: 45 + (Math.random() * 30 - 15),
        size: Math.random() * 12 + 6,
        vx: (Math.random() - 0.5) * 120,
        vy: (Math.random() - 0.8) * 140,
        emoji: ['✨', '⭐', '🎵', '💫', '🎶', '💎', '🔥'][
          Math.floor(Math.random() * 7)
        ],
      });
    }
    setSparks(newSparks);
    setTimeout(() => {
      if (isMountedRef.current) setSparks([]);
    }, 1500);
  }, []);

  // Función para tirar de la manivela y girar el Gashapon
  const handleSpinGashapon = async (requestedId) => {
    if (openingRef.current || ['CRANKING','DROPPING','OPENING'].includes(machineState)) return;
    if (filteredPool.length === 0 || checkingRef.current || releaseLibrary.pending.length) return;
    checkingRef.current = true;
    setCheckingPreferences(true); setPreferenceMessage('');
    const beforeDraw = drawRef.current;
    let available;
    try {
      const latest = await releaseLibrary.refresh();
      if (latest.account !== releaseLibrary.account || beforeDraw !== drawRef.current || !isMountedRef.current) return;
      available = filteredPool.filter(album => !releaseLibraryHelpers.isDismissed(album, latest.rows));
    } catch (error) { setPreferenceMessage(error.message); return; }
    finally { checkingRef.current = false; if (isMountedRef.current) setCheckingPreferences(false); }
    if (!available.length) { setPreferenceMessage('No quedan releases con estos filtros. Puedes cambiar los filtros o reactivar alguno en tu historial.'); return; }

    modalOpenerRef.current = document.activeElement;
    const drawId = ++drawRef.current;
    clearTimeout(openingTimerRef.current);
    // 1. Iniciar giro en la máquina
    setMachineState('CRANKING');
    setIsModalOpen(false);

    // The physical machine is gone. Keep only the original capsule reveal.

    const choices=buildSoundCandidates(soundIndex,{anchorId,reviews:userReviews,visited:sessionHistory.map(c=>c.album.id),mode:routeMode,allowedIds:available.map(a=>a.id)});
    const selected=typeof requestedId==='string'?choices.find(c=>c.album.id===requestedId):drawSoundCandidate(choices);
    if(!selected){setMachineState('IDLE');return;}
    const capsuleData=makeCapsule(selected.album,Date.now(),selected.connection);

    setCurrentCapsule(capsuleData);

    const spinDuration = isFastMode ? 180 : 420;

    // 2. Caída de la cápsula por el conducto y apertura del POPUP
    setTimeout(() => {
      if (!isMountedRef.current || drawRef.current !== drawId) return;
      setMachineState('DROPPING');
      setModalStage('DROPPING');
      setIsModalOpen(true);
      gashaponSound.playCapsuleDrop();

      // 3. Cápsula aterriza en el centro del popup
      setTimeout(
        () => {
          if (!isMountedRef.current || drawRef.current !== drawId) return;
          setMachineState('LANDED');
          setModalStage('READY');

          // Si es fast mode, abrir automáticamente
          if (isFastMode) {
            setTimeout(() => { if (isMountedRef.current && drawRef.current === drawId) handleOpenCapsule(capsuleData); }, 450);
          }
        },
        isFastMode ? 300 : 550
      );
    }, spinDuration);
  };

  // Función para abrir la cápsula que cayó (sea en bandeja o en popup)
  const handleOpenCapsule = (capsuleToOpen = currentCapsule) => {
    if (!capsuleToOpen || openingRef.current || openedDrawRef.current === drawRef.current) return;
    openedDrawRef.current = drawRef.current;
    openingRef.current = true;
    modalRef.current?.querySelector('button')?.focus({preventScroll:true});
    const drawId = drawRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 180 : isFastMode ? 1500 : 2400;
    setOpeningDuration(duration);
    setOpeningStartedAt(Date.now());
    setMachineState('OPENING');
    setModalStage('OPENING');
    gashaponSound.playCapsuleOpen();
    openingTimerRef.current = setTimeout(() => {
      if (!isMountedRef.current || drawRef.current !== drawId) return;
      openingRef.current = false;
      setMachineState('REVEALED');
      setModalStage('REVEALED');
      setSeedId(null);
      gashaponSound.playFanfare('epic');
      setSessionHistory(previous => {
        const next=previous.some(item=>item.album.id===capsuleToOpen.album.id)?previous:[capsuleToOpen,...previous.slice(0,23)];
        if(routeStorage.current)try{sessionStorage.setItem(routeStorage.current,JSON.stringify(next.map(item=>({id:item.album.id,at:item.pulledAt}))));}catch{}
        return next;
      });
    }, duration);
  };

  // Ir directamente a calificar desde el modal
  const handleGoToReviewFromModal = async () => {
    if(!currentCapsule)return;
    const request=++reviewRequest.current;
    setIsModalOpen(false);setReviewLoading(true);setPreferenceMessage('');setReviewAlbum(null);
    try{
      const detail=await publicCatalog(currentCapsule.album.id);
      if(request!==reviewRequest.current||!isMountedRef.current)return;
      const album=detail?.album||detail;
      if(!album?.id||!Array.isArray(album.tracks)||!album.tracks.length)throw new Error('El tracklist aún no está disponible. Puedes abrir el release o elegir otro disco.');
      setReviewAlbum(album);
      setTimeout(()=>reviewSectionRef.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'}),50);
    }catch(error){if(request===reviewRequest.current)setPreferenceMessage(error.message||'No se pudo abrir el tracklist. Inténtalo de nuevo.');}
    finally{if(request===reviewRequest.current)setReviewLoading(false);}
  };

  // Re-inspeccionar una cápsula en modal grande desde el historial
  const handleInspectCapsule = (item) => {
    if (releaseLibraryHelpers.isDismissed(item.album, releaseLibrary.rows)) return;
    drawRef.current++; clearTimeout(openingTimerRef.current); openingRef.current = false;
    setCurrentCapsule(item);
    setMachineState('REVEALED');
    setModalStage('REVEALED');
    setIsModalOpen(true);
  };

  const revealedGenre = currentCapsule?.theme.genre;
  const canPress = revealedGenre && journal.scope === journalAccount && accountReady &&
    journal.presses.length < PRESS_GROOVES && !journal.presses.some(row => row.genre === revealedGenre);
  function pressCapsule() {
    if (modalStage !== 'REVEALED' || !canPress || !journal.press(revealedGenre,currentCapsule.album.id)) return;
    setPressArrival({id:currentCapsule.album.id,genre:revealedGenre,account:journalAccount});
    setIsModalOpen(false);
  }

  const disabled=checkingPreferences||releaseLibrary.loading||Boolean(releaseLibrary.error)||releaseLibrary.pending.length>0||['CRANKING','DROPPING','OPENING'].includes(machineState)||!candidates.length;
  return <div ref={containerRef} className="w-full max-w-7xl mx-auto space-y-6 pb-12">
    {(preferenceMessage||releaseLibrary.error)&&<p role="status" className="rounded-xl border border-pink-300/20 bg-slate-950 p-4 text-sm text-pink-100">{preferenceMessage||releaseLibrary.error}</p>}
    {checkingPreferences&&<p role="status" className="text-sm text-slate-300">Comprobando tus descartes…</p>}
    {xpToast&&<p role="status" className="text-emerald-300">{xpToast.message}</p>}
    <SoundRoutesExperience
      albums={browsePool} candidates={candidates} index={soundIndex} sharedRoute={sharedRoute}
      selectedGenre={selectedGenre} onGenre={handleGenreChange} crossGenre={crossGenre} onCross={handleCrossChange}
      mode={routeMode} onMode={setRouteMode} seedId={seedId} onSeed={setSeedId} filter={activeFilter} onFilter={setActiveFilter}
      sound={soundEnabled} onSound={handleToggleSound} fast={isFastMode} onFast={()=>setIsFastMode(value=>!value)}
      history={[...sessionHistory].reverse()} onInspect={handleInspectCapsule} onDraw={handleSpinGashapon}
      machineState={machineState} disabled={disabled} account={journalAccount}
      accountReady={accountReady} journal={journal} onResumeHistory={resumeAccountHistory}
      pressArrival={pressArrival?.account === journalAccount ? pressArrival : null}
      reviews={userReviews} preferences={releaseLibrary.rows}
    />
    <div ref={reviewSectionRef} className="scroll-mt-24">{reviewLoading&&<p role="status">Preparando el tracklist de tu cápsula…</p>}{reviewAlbum&&<ReviewSystem key={reviewAlbum.id} album={reviewAlbum} tracks={reviewAlbum.tracks} user={user} isIndividual onReviewSubmitted={async()=>{gashaponSound.playSuccess();setXpToast({message:'¡Reseña guardada! Tu ruta continúa.'});await refetchUserReviews?.();await refetchAlbums?.();await onReviewSubmitted?.();}}/>}</div>
      {/* =========================================================================
          MODAL POPUP ÉPICO DEL GASHAPON (PORTAL DIRECTO A DOCUMENT.BODY)
          ========================================================================= */}
      {isModalOpen &&
        currentCapsule &&
        createPortal(
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget && modalStage !== 'OPENING') {
                setIsModalOpen(false);
              }
            }}
            className="fixed inset-0 top-0 left-0 right-0 bottom-0 w-full h-full min-h-screen z-[9999999] flex items-center justify-center p-3 sm:p-6 bg-black/95 backdrop-blur-2xl animate-fadeIn overflow-y-auto"
          >
            {/* Fondo con rayos sunburst giratorios */}
            <div className="fixed inset-0 top-0 left-0 right-0 bottom-0 flex items-center justify-center pointer-events-none overflow-hidden">
              <div
                className="w-[650px] h-[650px] sm:w-[900px] sm:h-[900px] rounded-full opacity-10 pointer-events-none"
                style={{
                  background: `conic-gradient(from 0deg, transparent 0deg 15deg, ${currentCapsule.theme.glow} 15deg 30deg, transparent 30deg 45deg, ${currentCapsule.theme.glow} 45deg 60deg, transparent 60deg 75deg, ${currentCapsule.theme.glow} 75deg 90deg, transparent 90deg 105deg, ${currentCapsule.theme.glow} 105deg 120deg, transparent 120deg 135deg, ${currentCapsule.theme.glow} 135deg 150deg, transparent 150deg 165deg, ${currentCapsule.theme.glow} 165deg 180deg, transparent 180deg 195deg, ${currentCapsule.theme.glow} 195deg 210deg, transparent 210deg 225deg, ${currentCapsule.theme.glow} 225deg 240deg, transparent 240deg 255deg, ${currentCapsule.theme.glow} 255deg 270deg, transparent 270deg 285deg, ${currentCapsule.theme.glow} 285deg 300deg, transparent 300deg 315deg, ${currentCapsule.theme.glow} 315deg 330deg, transparent 330deg 345deg, ${currentCapsule.theme.glow} 345deg 360deg)`,
                }}
              ></div>
              <div
                className="absolute w-[450px] h-[450px] sm:w-[600px] sm:h-[600px] rounded-full blur-3xl opacity-20 pointer-events-none"
                style={{ background: currentCapsule.theme.glow }}
              ></div>
            </div>

            {/* Partículas de chispas en el modal */}
            {sparks.map((spark) => (
              <div
                key={spark.id}
                className="fixed pointer-events-none transition-all duration-1000 select-none animate-ping"
                style={{
                  left: `${spark.left}%`,
                  top: `${spark.top}%`,
                  fontSize: `${spark.size * 1.5}px`,
                  zIndex: 60,
                }}
              >
                <InterfaceText>{spark.emoji}</InterfaceText>
              </div>
            ))}

            {/* Tarjeta Contenedora del Modal */}
            <div ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="gashapon-capsule-title" data-gashapon-dialog className="relative z-10 w-full max-w-2xl bg-linear-to-b from-[#1b1933] via-[#121327] to-[#090a16] rounded-3xl p-5 sm:p-8 border-2 border-white/20 shadow-[0_0_80px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col items-center max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden my-auto">
              {/* Botón de Cerrar */}
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 sm:top-5 sm:right-5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white/70 hover:text-white flex items-center justify-center transition-all cursor-pointer z-30 font-bold"
                title="Cerrar modal"
              >
                ✕
              </button>

              <div className="flex w-full flex-col items-center gap-3 py-2 text-center sm:gap-4">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#f57fa2]/25 bg-white/5 px-3 py-1 text-xs font-bold text-[#ffdbe6]"><GenreArtwork genre={currentCapsule.theme.genre} edition={currentCapsule.edition} size={24} className="h-6 w-6" />{currentCapsule.theme.badge}</span>
                  <h3 id="gashapon-capsule-title" className="text-2xl font-black text-white sm:text-3xl">{modalStage === 'REVEALED' ? 'Tu próxima escucha' : currentCapsule.theme.name}</h3>
                  {modalStage !== 'REVEALED' && <p className="text-xs text-white/50 sm:text-sm">{modalStage === 'OPENING' ? 'Tu género abre la puerta a un nuevo release…' : modalStage === 'DROPPING' ? 'Tu cápsula está llegando…' : 'Toca el vinilo y descubre qué te espera.'}</p>}
                </div>
                <GashaponReveal key={currentCapsule.pulledAt} genre={currentCapsule.theme.genre} edition={currentCapsule.edition} stage={modalStage} duration={openingDuration} startedAt={openingStartedAt} album={currentCapsule.album} onOpen={() => handleOpenCapsule(currentCapsule)} />
                {modalStage === 'READY' && <button type="button" onClick={() => handleOpenCapsule(currentCapsule)} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-linear-to-r from-[#f5576c] to-[#f093fb] px-6 py-3 text-sm font-black text-white shadow-lg shadow-[#f57fa2]/20 transition-transform hover:scale-105 active:scale-95">Abrir mi cápsula</button>}
                <p role="status" className="sr-only">{modalStage === 'OPENING' ? 'Abriendo cápsula' : modalStage === 'REVEALED' ? `Descubriste ${currentCapsule.album.album}, de ${currentCapsule.album.artista}` : ''}</p>
              </div>

              {/* FASE 3: ÁLBUM REVELADO EN EL MODAL */}
              {modalStage === 'REVEALED' && currentCapsule?.album && (
                <div className="w-full flex flex-col items-center space-y-5 animate-card-reveal text-center sm:text-left">
                  <div className="w-full py-2">
                    {/* Información del Álbum */}
                    <div className="min-w-0 space-y-2.5 text-center">
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <div className="min-w-0">
                          <h3
                          translate="no"
                          className="notranslate music-title text-xl sm:text-2xl font-black text-white leading-tight"
                          title={currentCapsule.album.album}
                        >
                          {currentCapsule.album.album}
                          </h3>
                          <p
                          translate="no"
                          className="notranslate artist-name text-base font-bold text-white/70"
                          title={currentCapsule.album.artista}
                        >
                          {currentCapsule.album.artista}
                          </p>
                        </div>
                        {canPress && <button type="button" onClick={pressCapsule}
                          aria-label="Prensar en mi vinilo" title="Prensar en mi vinilo"
                          className="relative grid h-12 w-14 shrink-0 place-items-center rounded-xl border border-[#e5ffbf] bg-[#caff98] text-[#192918] shadow-[0_0_20px_#b4f77b66] transition-transform hover:scale-105 active:scale-95">
                          <UiIcon name="vinyl" size={28} tone="inherit"/><UiIcon name="plus" size={13} tone="inherit" className="absolute right-1.5 top-1.5"/>
                        </button>}
                      </div>

                      {/* Badges de soporte */}
                      <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                        {currentCapsule.album.tracks &&
                          Array.isArray(currentCapsule.album.tracks) && (
                            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/80"><InterfaceText>{" 🎵 "}</InterfaceText>{currentCapsule.album.tracks.length} tracks
                            </span>
                          )}

                        {renderReleaseTypeBadge(currentCapsule.album)}

                        {currentCapsule.album.spotify_url && (
                          <a
                            href={currentCapsule.album.spotify_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#1DB954]/20 hover:bg-[#1DB954]/30 text-[#1DB954] border border-[#1DB954]/40 font-bold transition-all flex items-center gap-1"
                          >
                            <span><InterfaceText>{"▶"}</InterfaceText></span> Spotify
                          </a>
                        )}
                      </div>

                      {/* Estado de Calificación */}
                      <div className="pt-1">
                        {userReviewMap.has(currentCapsule.album.id) ? (
                          <span className="inline-flex items-center gap-1 text-xs font-black px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                            <span>✓</span><InterfaceText>{" Ya Calificado (★"}</InterfaceText>{' '}
                            {displayScore((
                              getWeightedReviewScore(
                                userReviewMap.get(currentCapsule.album.id)
                              ) ??
                              userReviewMap.get(currentCapsule.album.id)
                                .rating_general
                            )?.toFixed(1))}
                            )
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-black px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                            <span><InterfaceText>{"⏳"}</InterfaceText></span> Pendiente por Calificar · {reviewXPLabel(currentCapsule.album)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {currentCapsule.connection?.reason&&<p className="w-full rounded-xl border border-pink-300/20 bg-pink-300/10 p-3 text-sm text-pink-100">{currentCapsule.connection.reason}</p>}
                  {/* BOTONES DE ACCIÓN DEL MODAL */}
                  <GashaponReleaseActions album={currentCapsule.album} onDiscard={clearDiscardedCapsule} />
                  <div className="w-full pt-4 border-t border-white/10 flex flex-wrap items-stretch justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      aria-label="Volver a la aguja" title="Volver a la aguja"
                      className="grid h-12 w-14 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-white transition-all hover:bg-white/20 active:scale-95"
                    >
                      <UiIcon name="arrowLeft" size={22} tone="inherit"/>
                    </button>

                    <button
                      type="button"
                      onClick={handleGoToReviewFromModal}
                      className="min-h-12 max-w-full px-4 py-2.5 rounded-xl bg-linear-to-r from-[#f5576c] via-[#e11d48] to-[#f093fb] hover:brightness-110 text-white font-black text-xs sm:text-sm shadow-xl shadow-[#f5576c]/30 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span><InterfaceText>{"⭐"}</InterfaceText></span>
                      <span>¡Calificar Este Release Ahora!</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>;
}

export default GashaponMachine;
