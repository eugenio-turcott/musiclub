
// src/components/GashaponMachine.jsx
import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from 'react';
import { gashaponSound } from '../utils/gashaponAudio';
import dynamic from 'next/dynamic';
import SoundRoutesExperience from './SoundRoutesExperience';
import {createSoundIndex,buildSoundCandidates,drawSoundCandidate,restoreSoundRoute} from '../utils/soundRoutes.mjs';
import {filterGenreCrossing} from '../utils/genreLibrary.mjs';
import {publicCatalog} from '../services/publicCatalog';
const ReviewSystem=dynamic(()=>import('./ReviewSystem').then(module=>module.ReviewSystem));
import { registerUntranslatableEntities } from '../utils/translateCrashGuard';
import genreCatalog from '../utils/genreCatalog.cjs';
import vinylEditions from '../utils/vinylEditions.cjs';
import { useReleaseLibrary } from './ReleaseLibraryProvider';
import { useSoundJourney } from '../hooks/useSoundJourney';
import { PRESS_GROOVES } from '../utils/soundJourneyState.mjs';
import { GashaponCapsuleDialog } from './GashaponCapsuleDialog';
import releaseLibraryHelpers from '../utils/releaseLibrary.cjs';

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
  const makeCapsule=(album,at=Date.now())=>{
    const genre=genreCatalog.albumGenreKeys(album)[0];
    const theme=genre?genreCatalog.genreCapsule(genre):{genre:null,name:'Cápsula Musiclub',badge:'Por explorar',glow:'#f57fa2'};
    return {album:{...album,album:album.album||album.album_name,artista:album.artista||album.artist_name,imagen:album.imagen||album.image_url},theme,edition:vinylEditions.drawVinylEdition().id,pulledAt:at};
  };
  const resumeAccountHistory=useCallback(rows=>{
    setSessionHistory(previous=>{
      const restored=rows.map(row=>{const album=soundIndex.byId.get(row.id)?.album;return album&&!releaseLibraryHelpers.isDismissed(album,releaseLibrary.rows)?makeCapsule(album,row.at):null;}).filter(Boolean);
      const next=[...new Map([...restored,...previous].sort((a,b)=>a.pulledAt-b.pulledAt).map(item=>[item.album.id,item])).values()].sort((a,b)=>b.pulledAt-a.pulledAt).slice(0,24);
      return JSON.stringify(next.map(item=>[item.album.id,item.pulledAt]))===JSON.stringify(previous.map(item=>[item.album.id,item.pulledAt]))?previous:next;
    });
  },[soundIndex,releaseLibrary.rows]);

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
      const target = previous?.isConnected && !previous.disabled ? previous : containerRef.current?.querySelector('button[aria-label="Descubrir un release"]');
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
    const capsuleData=makeCapsule(selected.album);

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
    {isModalOpen && currentCapsule && (
      <GashaponCapsuleDialog capsule={currentCapsule} stage={modalStage} duration={openingDuration}
        startedAt={openingStartedAt} dialogRef={modalRef} review={userReviewMap.get(currentCapsule.album.id)}
        onOpen={() => handleOpenCapsule(currentCapsule)} onClose={() => setIsModalOpen(false)}
        onPress={canPress ? pressCapsule : undefined} onReview={handleGoToReviewFromModal} onDiscard={clearDiscardedCapsule}/>
    )}
    </div>;
}

export default GashaponMachine;
