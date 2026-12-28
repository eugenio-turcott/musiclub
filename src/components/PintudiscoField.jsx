'use client';

import {useEffect, useRef, useState} from 'react';
import {UiIcon} from './UiIcon';
import {paintComplexity, PINTUDISCO_LEVEL_XP} from '../utils/pintudiscoRules.mjs';
import styles from './PintudiscoField.module.css';

const levelNames = {1:'Clara', 2:'Intermedia', 3:'Detallada'};
const formatNames = {ALBUM:'Álbum', EP:'EP', SENCILLO:'Sencillo', SINGLE:'Sencillo', COMPILACION:'Compilación', REMIX:'Remix',
  SOUNDTRACK:'Soundtrack', EN_VIVO:'En vivo', AUDIOLIBRO:'Audiolibro', COMEDIA:'Comedia', EXPERIENCIA_SONORA:'Experiencia sonora'};
const desktopQuery = '(min-width: 760px) and (hover: hover) and (pointer: fine)';

async function coverLevel(source) {
  const image = new Image();
  image.src = source;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  ctx.drawImage(image, 0, 0, 64, 64);
  return paintComplexity(ctx.getImageData(0, 0, 64, 64));
}

export function VinylCapsule({className = '', size = 24}) {
  return <span className={`${styles.capsule} ${className}`} style={{'--glyph-size':`${size}px`}} aria-hidden="true">
    <UiIcon name="disc" size={size} tone="inherit"/>
  </span>;
}

export default function PintudiscoField({genre, active, onCapture}) {
  const [desktop, setDesktop] = useState(false);
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState(0);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flight, setFlight] = useState(null);
  const field = useRef(null);
  const excluded = useRef([]);
  const positions = useRef(new Map());
  const launch = useRef(null);
  const flightTimer = useRef(null);
  const pending = useRef(false);

  useEffect(() => {
    const query = window.matchMedia(desktopQuery);
    const sync = () => setDesktop(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => () => clearTimeout(flightTimer.current), []);
  useEffect(() => {
    if (!desktop) return;
    const abort = new AbortController();
    const {signal} = abort;
    const sources = [];
    setCards([]);
    setLoading(true);
    setError('');
    const query = new URLSearchParams({campo:'1', omitir:excluded.current.slice(0, 7).join(',')});
    if (genre) query.set('genero', genre);
    async function load() {
      try {
        const response = await fetch(`/api/pinta-el-disco?${query}`, {signal:AbortSignal.any([signal, AbortSignal.timeout(15000)])});
        if (!response.ok) {
          const body = await response.json().catch(() => null);
          throw new Error(body?.error || 'No se pudo abrir el campo.');
        }
        const {releases} = await response.json();
        if (!Array.isArray(releases) || !releases.length) throw new Error('No hay releases disponibles.');
        if (signal.aborted) return;
        excluded.current = releases.map(release => release.id);
        setCards(releases);
        let next = 0;
        const requestArt = async () => {
          for (; next < releases.length && !signal.aborted;) {
            const release = releases[next++];
            try {
              const art = await fetch(release.cover, {signal:AbortSignal.any([signal, AbortSignal.timeout(11000)])});
              if (!art.ok) throw new Error('Portada no disponible.');
              const blob = await art.blob();
              if (signal.aborted) return;
              const artwork = URL.createObjectURL(blob);
              sources.push(artwork);
              const saved = Number(art.headers.get('X-Pintudisco-Level'));
              const level = saved >= 1 && saved <= 3 ? saved : await coverLevel(artwork);
              if (!signal.aborted) setCards(values => values.map(card => card.id === release.id ? {...card, artwork, level} : card));
            } catch {
              if (!signal.aborted) setCards(values => values.filter(card => card.id !== release.id));
            }
          }
        };
        await Promise.all(Array.from({length:Math.min(4, releases.length)}, requestArt));
      } catch (error) {
        if (!signal.aborted) setError(error.message);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }
    load();
    return () => {abort.abort(); sources.forEach(source => URL.revokeObjectURL(source));};
  }, [desktop, genre, page]);

  const visible = filter ? cards.filter(card => card.level === filter) : cards;
  const available = visible.filter(card => card.level);

  function capture(card) {
    if (!card?.level || pending.current) return;
    pending.current = true;
    const finish = () => {
      pending.current = false;
      setFlight(null);
      onCapture(card);
    };
    const position = positions.current.get(card.id);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !position || !field.current) {
      finish();
      return;
    }
    position.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
    const board = field.current.getBoundingClientRect();
    const target = position.getBoundingClientRect();
    const from = launch.current?.getBoundingClientRect();
    setFlight({
      id:card.id,
      left:target.left + target.width / 2 - board.left,
      top:target.top + target.height / 2 - board.top,
      dx:from ? from.left + from.width / 2 - target.left - target.width / 2 : 0,
      dy:from ? from.top + from.height / 2 - target.top - target.height / 2 : 180,
    });
    flightTimer.current = setTimeout(finish, 660);
  }

  return <section className={styles.field} hidden={!active} aria-label="Campo de portadas">
    <div className={styles.controls}>
      <div className={styles.levels} role="group" aria-label="Complejidad de la portada">
        <button type="button" aria-pressed={filter === 0} onClick={() => setFilter(0)}>Todas</button>
        {[1,2,3].map(level => <button key={level} type="button" data-level={level} aria-pressed={filter === level}
          title={`${levelNames[level]} · ${PINTUDISCO_LEVEL_XP[level].toLocaleString('es-MX')} XP base`}
          onClick={() => setFilter(level)}>Nivel {level}</button>)}
      </div>
      <div className={styles.commands}>
        <button type="button" ref={launch} className={styles.random} disabled={!available.length || Boolean(flight)}
          onClick={() => capture(available[Math.floor(Math.random() * available.length)])}><VinylCapsule/> Azar</button>
        <button type="button" aria-label="Buscar más portadas" title="Buscar más portadas" disabled={Boolean(flight)}
          onClick={() => setPage(value => value + 1)}><UiIcon name="repeat" size={19} tone="inherit"/></button>
      </div>
    </div>
    <div className={styles.shelf} ref={field}>
      {visible.map((card, index) => <button key={card.id} type="button"
        ref={node => {if (node) positions.current.set(card.id, node); else positions.current.delete(card.id);}}
        className={styles.cover} data-level={card.level || undefined} data-caught={flight?.id === card.id ? 'true' : undefined}
        aria-label={`Capturar ${card.title}${card.level ? `, Nivel ${card.level}` : ''}`}
        disabled={!card.level || Boolean(flight)} onClick={() => capture(card)}
        style={{'--tilt':`${[-6,3,-2,6,-4,2][index % 6]}deg`, '--offset':`${[4,-7,10,-1,5,-8][index % 6]}px`}}>
        <span className={styles.sleeve}>
          {card.artwork && <img src={card.artwork} alt="" width={160} height={160}/>}
          {card.level && <b> {card.level}</b>}
          {card.artwork && <span className={styles.aim}><UiIcon name="disc" size={26} tone="inherit"/></span>}
        </span>
        <span className={styles.caption}><strong>{card.title}</strong><small>{formatNames[card.format] || card.format?.replaceAll('_',' ')}</small></span>
      </button>)}
      {flight && <div className={styles.flight} aria-hidden="true" style={{left:flight.left,top:flight.top,'--from-x':`${flight.dx}px`,'--from-y':`${flight.dy}px`}}>
        <VinylCapsule size={29}/>
      </div>}
      {!visible.length && <p className={styles.message} role={error ? 'alert' : 'status'}>
        {error || (loading ? 'Buscando portadas…' : filter ? 'No hay portadas de este nivel en el campo.' : 'No se pudieron cargar las portadas. Prueba con otro campo.')}
      </p>}
    </div>
  </section>;
}
