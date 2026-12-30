'use client';

import {useEffect,useId,useRef,useState} from 'react';
import {UiIcon} from './UiIcon';
import styles from './PintudiscoField.module.css';

export function PintadiscoSearch({active,disabled,onSelect}) {
  const list = useId();
  const input = useRef(null);
  const [query,setQuery] = useState('');
  const [open,setOpen] = useState(false);
  const [selected,setSelected] = useState(-1);
  const [response,setResponse] = useState(null);
  const [attempt,setAttempt] = useState(0);
  const term = query.trim();
  const searching = active && open && (term.length >= 2 || /^[\p{P}\p{S}]$/u.test(term));
  const current = response?.term === term ? response : null;
  const matches = current?.releases || [];

  useEffect(()=>{
    if (!searching) return;
    const controller = new AbortController();
    const timer = setTimeout(async()=>{
      try {
        const result = await fetch(`/api/pinta-el-disco?${new URLSearchParams({buscar:term})}`,{
          signal:AbortSignal.any([controller.signal,AbortSignal.timeout(8000)]),
        });
        if (!result.ok) throw new Error('Búsqueda no disponible');
        const {releases} = await result.json();
        if (!controller.signal.aborted) setResponse({term,releases});
      } catch {
        if (!controller.signal.aborted) setResponse({term,error:'No pudimos buscar portadas. Intenta de nuevo.'});
      }
    },250);
    return ()=>{clearTimeout(timer);controller.abort();};
  },[searching,term,attempt]);

  function choose(release) {
    setOpen(false);
    setQuery('');
    setSelected(-1);
    onSelect(release);
  }

  function keyDown(event) {
    if (event.key === 'Escape') {setOpen(false);setSelected(-1);return;}
    if (!matches.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      setSelected(index => event.key === 'ArrowDown' ? (index+1)%matches.length : index<=0 ? matches.length-1 : index-1);
    }
    if (event.key === 'Enter' && searching) {event.preventDefault();choose(matches[selected] || matches[0]);}
  }

  return <div className={styles.coverSearch} role="search" aria-label="Buscar en Pintadisco"
    onBlur={event=>{if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);}}>
    <UiIcon name="search" size={19}/>
    <input ref={input} type="text" role="combobox" value={query} maxLength={100} disabled={disabled}
      aria-label="Buscar portada por título o artista" placeholder="Buscar portada" autoComplete="off"
      aria-autocomplete="list" aria-expanded={searching} aria-controls={searching ? list : undefined}
      aria-activedescendant={searching && matches[selected] ? `${list}-${selected}` : undefined}
      onFocus={()=>setOpen(true)} onKeyDown={keyDown}
      onChange={event=>{setQuery(event.target.value);setSelected(-1);setOpen(true);setResponse(null);}}/>
    {searching && <div className={styles.searchPanel}>
      {(!current || current.error || !matches.length) && <p role="status">
        {current?.error || (!current ? 'Buscando…' : 'No encontramos portadas.')}
        {current?.error && <button type="button" onClick={()=>{input.current?.focus();setResponse(null);setAttempt(value=>value+1);}}>Reintentar</button>}
      </p>}
      <div id={list} role="listbox" aria-label="Portadas encontradas">
        {matches.map((release,index)=><button type="button" id={`${list}-${index}`} key={release.id}
          role="option" aria-selected={selected===index} tabIndex={-1} onClick={()=>choose(release)}>
          <img src={release.thumb} alt="" width={44} height={44} decoding="async" referrerPolicy="no-referrer"/>
          <span><strong>{release.title}</strong><small>{release.artist}</small></span>
        </button>)}
      </div>
    </div>}
  </div>;
}
