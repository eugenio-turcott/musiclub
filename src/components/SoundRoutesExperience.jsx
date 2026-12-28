'use client';

import {useDeferredValue, useEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {Link} from 'react-router-dom';
import dynamic from 'next/dynamic';
import {UiIcon} from './UiIcon';
import {CoverImage} from './CoverImage';
import OrbitalExplorer, {OrbitRecord, PressedDisc} from './OrbitalExplorer';
import {ReleaseLibraryList} from './ReleaseLibraryList';
import {useDialogFocus} from '../hooks/useDialogFocus';
import {PRESS_GROOVES} from '../utils/soundJourneyState.mjs';
import {createGenreLibrary, GENRE_SHELVES, relatedLibraryGenres, searchGenreLibrary} from '../utils/genreLibrary.mjs';
import {genreJourneyModel, journeyReleaseCounts} from '../utils/orbitalJourney.mjs';
import {ROUTE_MODES} from '../utils/soundRoutes.mjs';
import catalog from '../utils/genreCatalog.cjs';
import releaseLibrary from '../utils/releaseLibrary.cjs';
import genreRoutes from '../utils/genreRoutes.cjs';
import styles from './SoundRoutesExperience.module.css';

const OrbitalJourneyShare = dynamic(() => import('./OrbitalJourneyShare'), {ssr:false});
const PAGE_SIZE = 24;
const countText = number => number.toLocaleString('es-MX');

function VinylFlight({flight, onLand}) {
  return createPortal(<div key={flight.id} data-vinyl-flight aria-hidden="true"
    className={styles.vinylFlight} style={{
      left:flight.x, top:flight.y, width:flight.size,
      '--flight-x':`${flight.dx}px`, '--flight-y':`${flight.dy}px`, '--flight-color':flight.genre.color,
    }}
    onAnimationEnd={event => {if (event.target === event.currentTarget) onLand(flight);}}>
    <OrbitRecord genre={flight.genre.id} size={96}/>
  </div>, document.body);
}

function Panel({title, onClose, children}) {
  const ref = useDialogFocus(true, onClose);
  return createPortal(<div className={styles.overlay} onClick={event => {
    if (event.target === event.currentTarget) onClose();
  }}>
    <section ref={ref} className={styles.panel} role="dialog" aria-modal="true" aria-label={title}>
      <header className={styles.panelHeader}>
        <h2>{title}</h2>
        <button type="button" className={styles.iconButton} onClick={onClose} aria-label={`Cerrar ${title.toLowerCase()}`}>
          <UiIcon name="close" size={22} tone="inherit"/>
        </button>
      </header>
      {children}
    </section>
  </div>, document.body);
}

function GenreLibrary({library, selected, explored, onChoose}) {
  const [query, setQuery] = useState('');
  const [shelf, setShelf] = useState('all');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState('discovery');
  const [page, setPage] = useState(0);
  const deferred = useDeferredValue(query);
  const exploredSet = useMemo(() => new Set(explored), [explored]);
  const results = useMemo(() => searchGenreLibrary(library, {query:deferred, shelf, availableOnly, sort}), [library, deferred, shelf, availableOnly, sort]);
  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages - 1);

  return <section aria-label="Viniloteca de géneros" data-genre-library className={styles.panelBody}>
    <form onSubmit={event => {
      event.preventDefault();
      if (results[0]) onChoose(results[0].id, event.currentTarget);
    }}>
      <label className={styles.search}>
        <UiIcon name="search" size={21} tone="inherit"/>
        <input type="search" value={query} placeholder="Busca un género"
          aria-label="Buscar entre todos los géneros" onChange={event => {setQuery(event.target.value);setPage(0);}}/>
      </label>
    </form>
    <div className={styles.filters}>
      <select aria-label="Familia de géneros" value={shelf} onChange={event => {setShelf(event.target.value);setPage(0);}}>
        <option value="all">Todas las familias</option>
        {GENRE_SHELVES.filter(row => row.id !== 'pop').map(row => <option key={row.id} value={row.id}>{row.name}</option>)}
      </select>
      <button type="button" aria-pressed={availableOnly} onClick={() => {setAvailableOnly(!availableOnly);setPage(0);}}>Con discos</button>
      <button type="button" aria-label={sort === 'discovery' ? 'Ordenar géneros de A a Z' : 'Ordenar por releases disponibles'}
        aria-pressed={sort === 'alphabetical'} onClick={() => {setSort(sort === 'discovery' ? 'alphabetical' : 'discovery');setPage(0);}}>A–Z</button>
    </div>
    <p role="status" className={styles.caption}>{countText(results.length)} {results.length === 1 ? 'género' : 'géneros'}</p>
    <div className={styles.genreGrid}>
      {results.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE).map(genre =>
        <button type="button" key={genre.id} data-genre-vinyl={genre.id} aria-label={`Explorar ${genre.name}`}
          aria-pressed={genre.id === selected} onClick={event => onChoose(genre.id, event.currentTarget.querySelector('img'))}>
          <OrbitRecord genre={genre.id} size={54}/>
          <span><strong>{genre.name}</strong><small>{genre.count ? `${genre.count} ${genre.count === 1 ? 'release' : 'releases'}` : 'Sin discos'}</small></span>
          {exploredSet.has(genre.id) && <UiIcon name="check" size={16} tone="inherit"/>}
        </button>)}
    </div>
    {!results.length && <p className={styles.caption}>No encontramos ese género con estos filtros.</p>}
    {pages > 1 && <nav className={styles.pagination} aria-label="Páginas de géneros">
      <button type="button" disabled={!currentPage} onClick={() => setPage(currentPage - 1)} aria-label="Página anterior de géneros"><UiIcon name="arrowLeft" size={19} tone="inherit"/></button>
      <span>{currentPage + 1} / {pages}</span>
      <button type="button" disabled={currentPage === pages - 1} onClick={() => setPage(currentPage + 1)} aria-label="Página siguiente de géneros"><UiIcon name="arrow" size={19} tone="inherit"/></button>
    </nav>}
  </section>;
}

function Collection({model, journal, grooves, discoveryHistory, journeyHistory, reviews, preferences, onChoose, onInspect, onShare, onShareEdition, onReset, onCopy}) {
  const counts = journeyReleaseCounts(journeyHistory, reviews, preferences);
  const colors = model.unique.slice(-32).map(genre => genre.color);
  const segments = colors.length ? colors.map((color, i) => `${color} ${i / colors.length * 100}% ${(i + 1) / colors.length * 100}%`).join(', ') : '#383544, #383544';
  const syncLabel = {local:'Guardado en este dispositivo', offline:'Sin conexión · Guardado en este dispositivo', saved:'Guardado en tu cuenta'};
  return <div className={styles.panelBody}>
    <section className={styles.edition} aria-label="Tu edición prensada">
      <div className={styles.editionDisc}><PressedDisc grooves={grooves} miniature/></div>
      <div className={styles.editionGrooves} aria-label={`${grooves.length} de ${PRESS_GROOVES} surcos prensados`}>
        {Array.from({length:PRESS_GROOVES},(_,i) => <span key={i} data-pressed={!!grooves[i]}
          title={grooves[i] ? [grooves[i].genre.name,grooves[i].album?.album].filter(Boolean).join(' · ') : undefined}>
          {grooves[i] ? <OrbitRecord genre={grooves[i].genre.id} size={34}/> : <UiIcon name="vinyl" size={21}/>}
          {grooves[i] && <span className="sr-only">{grooves[i].genre.name}</span>}
        </span>)}
      </div>
      <button className={styles.iconButton} type="button" disabled={grooves.length !== PRESS_GROOVES}
        aria-label="Compartir edición" title="Compartir edición" onClick={onShareEdition}><UiIcon name="share" size={20} tone="inherit"/></button>
    </section>
    <section className={styles.collection} aria-label="Tu vinilo del recorrido">
      <div className={styles.personalRecord} data-journey-vinyl style={{'--segments':segments}} aria-hidden="true">
        <img src="/musiclub_logo_corchea.png" width="52" height="52" alt=""/>
      </div>
      <div>
        <h3>{countText(model.unique.length)} {model.unique.length === 1 ? 'género explorado' : 'géneros explorados'}</h3>
        <p>{counts.opened} cápsulas · {counts.saved} en tu cola · {counts.reviewed} reseñados</p>
        <p role="status">{syncLabel[journal.status] || 'Sincronizando…'}</p>
      </div>
    </section>
    {journal.status === 'offline' && <button type="button" className={styles.textButton} onClick={journal.retry}>Reintentar guardado</button>}
    {model.steps.length > 0 && <ol className={styles.historyGenres} aria-label="Géneros de tu recorrido">
      {model.steps.map((genre, i) => <li key={genre.id + ':' + i}><button type="button" onClick={() => onChoose(genre.id)}>
        <i style={{background:genre.color}}/>{genre.name}</button></li>)}
    </ol>}
    <div className={styles.filters}>
      <button type="button" onClick={() => onShare(model)} disabled={!model.unique.length}><UiIcon name="share" size={17} tone="inherit"/>Compartir mi vinilo</button>
      {model.steps.length > 0 && <button type="button" onClick={onReset}>Nuevo recorrido</button>}
      {discoveryHistory.length > 0 && <button type="button" onClick={onCopy}>Copiar ruta</button>}
    </div>
    <section className={styles.history} aria-label="Tu ruta de descubrimientos">
      <h3>Cápsulas abiertas</h3>
      {discoveryHistory.length ? <ul>{discoveryHistory.slice().reverse().map(item =>
        <li key={item.album.id}><button type="button" onClick={() => onInspect(item)}>
          <CoverImage src={item.album.imagen} alt="" sizes="48px"/><span><strong>{item.album.album}</strong><small>{item.album.artista}</small></span>
          <UiIcon name="arrow" size={18} tone="inherit"/>
        </button></li>)}</ul> : <p className={styles.caption}>Aquí aparecerán tus descubrimientos.</p>}
    </section>
  </div>;
}

function Settings({library, primary, secondary, mode, onMode, filter, onFilter, sound, onSound, fast, onFast, seedId, onSeed, onCross, index, preferences, onClose, onShareSelection}) {
  const [seedSearch, setSeedSearch] = useState('');
  const related = useMemo(() => relatedLibraryGenres(library, primary?.id, {limit:5}), [library, primary?.id]);
  const needle = seedSearch.trim().toLocaleLowerCase('es');
  const matches = needle.length > 1 ? index.entries.filter(({album}) =>
    `${album.album} ${album.artista}`.toLocaleLowerCase('es').includes(needle)).slice(0, 5) : [];
  return <div className={styles.panelBody}>
    <fieldset className={styles.filters}><legend>Modo</legend>
      {ROUTE_MODES.map(row => <button key={row.id} type="button" aria-pressed={row.id === mode} onClick={() => onMode(row.id)}>{row.name}</button>)}
    </fieldset>
    <fieldset className={styles.filters}><legend>Formato</legend>
      {[['all','Todos los Releases'],['pending','Pendientes por calificar'],['ALBUM','Álbumes'],['EP','EPs'],['SENCILLO','Sencillos']].map(([id,label]) =>
        <button key={id} type="button" aria-pressed={id === filter} onClick={() => onFilter(id)}>{label}</button>)}
    </fieldset>
    <fieldset className={styles.filters}><legend>Cápsula</legend>
      <button type="button" aria-pressed={sound} aria-label={sound ? 'Silenciar sonidos' : 'Activar sonidos'} onClick={onSound}><UiIcon name={sound ? 'volume' : 'muted'} size={18}/>Sonido</button>
      <button type="button" aria-pressed={fast} onClick={onFast}><UiIcon name="bolt" size={18}/>Apertura rápida</button>
    </fieldset>
    <details className={styles.details}>
      <summary>Partir de un disco</summary>
      {seedId && <p>{index.byId.get(seedId)?.album.album} <button className={styles.textButton} type="button" onClick={() => onSeed(null)}>Quitar</button></p>}
      <label className={styles.search}><UiIcon name="search" size={18}/><input type="search" aria-label="Disco de partida" placeholder="Disco o artista"
        value={seedSearch} onChange={event => setSeedSearch(event.target.value)}/></label>
      <div className={styles.filters}>{matches.map(entry => <button key={entry.key} type="button" onClick={() => {onSeed(entry.album.id);onClose();}}>
        {entry.album.album} · {entry.album.artista}
      </button>)}</div>
    </details>
    {primary && <details className={styles.details}>
      <summary>Conectar otro género</summary>
      <div className={styles.filters}>
        {secondary && <button type="button" onClick={() => onCross(null)}>Quitar {secondary.name}</button>}
        {related.map(genre => <button key={genre.id} type="button" aria-pressed={secondary?.id === genre.id}
          onClick={() => onCross(secondary?.id === genre.id ? null : genre.id)}>{genre.name}</button>)}
      </div>
    </details>}
    {primary && <div className={styles.filters}>
      <Link className={styles.textButton} to={genreRoutes.genrePath(primary.id)} onClick={onClose}>
        Ver la página de {primary.name}<UiIcon name="arrow" size={16}/>
      </Link>
      <button type="button" onClick={onShareSelection}><UiIcon name="share" size={16}/>Copiar selección</button>
    </div>}
    <Link className={styles.textButton} to="/profile?tab=later" onClick={onClose}>Tu cola <UiIcon name="arrow" size={16}/></Link>
    <details className={styles.details}><summary>Historial de descartes ({preferences.filter(row => row.gashapon_dismissed).length})</summary><ReleaseLibraryList mode="discarded"/></details>
  </div>;
}

export default function SoundRoutesExperience({
  albums, candidates, index, mode, onMode, seedId, onSeed, history, onInspect, onDraw,
  machineState, disabled, selectedGenre, onGenre, crossGenre, onCross, filter, onFilter,
  sound, onSound, fast, onFast, account = 'guest', accountReady = true, onResumeHistory, journal, pressArrival,
  reviews = [], preferences = [], sharedRoute = [],
}) {
  const library = useMemo(() => createGenreLibrary(albums), [albums]);
  const resumed = useRef(null);
  const collectionIcon = useRef(null);
  const flightId = useRef(0);
  const [flight, setFlight] = useState(null);
  const [arrival, setArrival] = useState(null);
  const [panel, setPanel] = useState(null);
  const [journeyShare, setJourneyShare] = useState(null);
  const [notice, setNotice] = useState('');
  const primary = library.byId.get(selectedGenre);
  const secondary = library.byId.get(crossGenre);
  const model = useMemo(() => genreJourneyModel(journal.visits, library, journal.explored), [journal.visits, library, journal.explored]);
  const grooves = useMemo(() => journal.presses.map(row => ({
    id:row.id, genre:library.byId.get(row.genre), album:index.byId.get(row.albumId)?.album,
  })).filter(row => row.genre), [journal.presses, library, index]);
  const arrivalGroove = pressArrival && grooves.find(row => row.album?.id === pressArrival.id && row.genre.id === pressArrival.genre);

  useEffect(() => {
    if (!journal.loaded || resumed.current === account) return;
    resumed.current = account;
    const params = new URLSearchParams(window.location.search);
    if (!['genero','viaje','ruta'].some(key => params.has(key))) onGenre(journal.selected || 'all');
  }, [journal.loaded, journal.selected, account, onGenre]);
  useEffect(() => {
    if (accountReady && journal.loaded) onResumeHistory?.(journal.discoveries);
  }, [accountReady, journal.loaded, journal.discoveries, onResumeHistory]);

  const discoveryHistory = useMemo(() => {
    const restored = journal.discoveries.map(row => {
      const album = index.byId.get(row.id)?.album;
      if (!album || releaseLibrary.isDismissed(album, preferences)) return null;
      const genre = catalog.albumGenreKeys(album)[0];
      return {album, theme:genre ? catalog.genreCapsule(genre) : {genre:null}, edition:'standard', pulledAt:row.at};
    }).filter(Boolean);
    return [...new Map([...restored, ...history].sort((a,b) => a.pulledAt - b.pulledAt).map(item => [item.album.id,item])).values()].slice(-24);
  }, [history, journal.discoveries, index, preferences]);

  const journeyHistory = useMemo(() => discoveryHistory.filter(item => !journal.since || item.pulledAt > journal.since), [discoveryHistory,journal.since]);
  const closePanel = () => setPanel(null);
  const currentFlight = flight?.account === account && journal.explored.includes(flight.genre.id) ? flight : null;
  const collectedCount = journal.explored.length - Number(!!currentFlight);

  function chooseGenre(id, source) {
    const genre = library.byId.get(id);
    const target = collectionIcon.current;
    if (genre && target && journal.loaded && accountReady && !journal.explored.includes(id)
      && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const destination = target.getBoundingClientRect();
      const origin = (source || target).getBoundingClientRect();
      const x = origin.left + origin.width / 2;
      const y = origin.top + origin.height / 2;
      setFlight({
        id:++flightId.current, genre, account, x, y,
        size:Math.max(38, Math.min(84, origin.height)),
        dx:destination.left + destination.width / 2 - x,
        dy:destination.top + destination.height / 2 - y,
      });
    }
    resumed.current = account;
    journal.visit(id);
    onGenre(id);
    closePanel();
    setNotice('');
  }
  function landVinyl(landed) {
    setFlight(value => value?.id === landed.id ? null : value);
    setArrival(landed);
  }
  function shareEdition() {
    closePanel();
    const ids = grooves.map(row => row.genre.id);
    setJourneyShare({
      model:genreJourneyModel(ids,library),
      history:grooves.filter(row => row.album).map(row => ({album:row.album})),
      pressing:true,
    });
  }
  async function copyRoute(selection = false) {
    const url = new URL('/orbita-sonora/archivo', window.location.origin);
    if (selection) {
      if (primary) url.searchParams.set('genero', primary.id);
      if (secondary) url.searchParams.set('cruce', secondary.id);
    } else {
      url.searchParams.set('ruta', discoveryHistory.slice(-8).map(item => item.album.id).join(','));
    }
    try {
      await navigator.clipboard.writeText(url.href);
      setNotice(selection ? 'Selección copiada' : 'Ruta copiada');
    } catch {
      setNotice('No se pudo copiar el enlace.');
    }
  }
  const sharedGenres = [...new Set(journal.shared)].map(id => library.byId.get(id)).filter(Boolean);
  const busy = ['CRANKING','DROPPING','OPENING'].includes(machineState);

  return <section className={styles.experience} aria-label="Órbita Sonora">
    <header className={styles.top}>
      <h1>Órbita <em>Sonora</em></h1>
      <div className={styles.topActions}>
        <button type="button" onClick={() => setPanel('library')} aria-label="Abrir géneros" title="Explorar géneros"><UiIcon name="search" size={20} tone="inherit"/><span>Géneros</span></button>
        <button type="button" className={styles.collectionButton} onClick={() => setPanel('collection')} aria-label="Abrir mi vinilo" title="Mi vinilo">
          <i ref={collectionIcon} aria-hidden="true"><UiIcon name="vinyl" size={21} tone="inherit"/></i>
          <span>Mi vinilo</span><b data-explored-count>{collectedCount}</b>
          {arrival?.account === account && <i key={arrival.id} className={styles.vinylArrival}
            style={{'--flight-color':arrival.genre.color}} aria-hidden="true"
            onAnimationEnd={event => {if (event.target === event.currentTarget) setArrival(null);}}/>}
        </button>
        <button type="button" onClick={() => setPanel('settings')} aria-label="Abrir ajustes" title="Ajustes"><UiIcon name="sliders" size={21} tone="inherit"/></button>
      </div>
    </header>
    {(sharedRoute.length > 0 || sharedGenres.length > 0) && <section className={styles.shared} aria-label="Ruta compartida">
      <UiIcon name="route" size={19}/>
      {sharedGenres.map(genre => <button type="button" key={genre.id} onClick={event => chooseGenre(genre.id,event.currentTarget)}>Empezar por {genre.name}</button>)}
      {sharedRoute.map(album => <button type="button" key={album.id} aria-pressed={seedId === album.id} onClick={() => onSeed(album.id)}>{album.album}</button>)}
    </section>}
    <OrbitalExplorer key={account} {...{primary, secondary, candidates, grooves, disabled, busy, onDraw}}
      arrival={arrivalGroove} onClear={() => chooseGenre('all')} onShare={shareEdition}/>
    <Link to="/pintudisco" className={styles.coverGameLink}>
      <UiIcon name="brush" size={22} tone="inherit"/> Pintudisco <span aria-hidden="true">↗</span>
    </Link>

    {panel === 'library' && <Panel title="Géneros" onClose={closePanel}>
      <GenreLibrary library={library} selected={selectedGenre} explored={journal.explored} onChoose={chooseGenre}/>
    </Panel>}
    {panel === 'collection' && <Panel title="Mi vinilo" onClose={closePanel}>
      <Collection {...{model, journal, grooves, discoveryHistory, journeyHistory, reviews, preferences}}
        onChoose={chooseGenre} onInspect={item => {closePanel();onInspect(item);}}
        onShare={selection => {closePanel();setJourneyShare({model:selection,history:[...journeyHistory]});}}
        onShareEdition={shareEdition}
        onReset={() => {journal.reset();onGenre('all');setNotice('');}}
        onCopy={() => copyRoute()}/>
      {notice && <p className={styles.notice} role="status">{notice}</p>}
    </Panel>}
    {panel === 'settings' && <Panel title="Ajustes" onClose={closePanel}>
      <Settings {...{library, primary, secondary, mode, onMode, filter, onFilter, sound, onSound, fast, onFast, seedId, onSeed, onCross, index, preferences}}
        onClose={closePanel} onShareSelection={() => copyRoute(true)}/>
      {notice && <p className={styles.notice} role="status">{notice}</p>}
    </Panel>}
    {journeyShare && <OrbitalJourneyShare {...journeyShare} onClose={() => setJourneyShare(null)}/>}
    {currentFlight && <VinylFlight flight={currentFlight} onLand={landVinyl}/>}
  </section>;
}
