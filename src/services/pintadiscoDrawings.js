import {authenticatedFetch} from './authenticatedFetch';

const endpoint = '/api/pinta-el-disco/partidas';
const prefix = owner => `musiclub:pintadisco:${owner}:`;
const storageKey = (owner,id) => prefix(owner)+id;
const localRecord = ({snapshot,title,artist,artwork,release,time,scored,xp,level,ruleset,startedAt,targetSeconds}) => ({
  id:snapshot.id,album_id:snapshot.albumId,mode:snapshot.mode,
  revision:snapshot.revision,round_id:snapshot.roundId,completed:snapshot.completed,
  progress:snapshot.progress,preview:snapshot.preview,drawing:snapshot.drawing,title,artist,artwork,updated_at:time,
  local:true,release,scored,xp,level,ruleset,startedAt,targetSeconds,
});

export async function readCoverDrawings(params, signal) {
  const response = await authenticatedFetch(`${endpoint}?${new URLSearchParams(params)}`,{signal,cache:'no-store'});
  if (response.status === 404) return null;
  if (!response.ok) throw Error('No pudimos cargar tus partidas.');
  return response.json();
}

export async function setMuseumExhibit({id,revision,publish}) {
  const response = await authenticatedFetch(endpoint,{method:'PATCH',signal:AbortSignal.timeout(12000),headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id,revision,publish})});
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'No pudimos actualizar tu exhibición.');
  return body;
}

export function localCoverDrawings(owner) {
  try {
    return Object.keys(localStorage).filter(key => key.startsWith(prefix(owner))).flatMap(key => {
      const entry = JSON.parse(localStorage.getItem(key));
      return entry?.snapshot?.owner === owner ? [localRecord(entry)] : [];
    }).sort((a,b) => b.updated_at.localeCompare(a.updated_at));
  } catch {
    return [];
  }
}

export function preferSavedDrawing(remote, local) {
  if (!local) return remote || null;
  if (remote && remote.updated_at > local.updated_at && (remote.completed || remote.id !== local.id)) return remote;
  const round = {scored:remote?.scored ?? local.scored,xp:remote?.xp ?? local.xp,level:remote?.level ?? local.level,
    ruleset:remote?.ruleset ?? local.ruleset,startedAt:remote?.startedAt ?? local.startedAt,
    targetSeconds:remote?.targetSeconds ?? local.targetSeconds,serverTime:remote?.serverTime};
  if (remote?.id === local.id && remote.revision > local.revision) {
    // A conflicting local edit can still be continued as its own drawing.
    return {...local,...round,id:crypto.randomUUID(),revision:0,recovering:local.id};
  }
  return {...local,...round};
}

export async function syncLocalCoverDrawing(owner,id) {
  const key = storageKey(owner,id);
  const original = localStorage.getItem(key);
  const entry = JSON.parse(original);
  if (!entry || entry.snapshot.owner !== owner) return;
  const response = await authenticatedFetch(endpoint,{method:'PUT',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(entry.snapshot)});
  if (!response.ok) throw Error(response.status===409 ?
    'Hay otra versión guardada. Continúa la copia de este dispositivo desde Pintadisco.' : 'Todavía no se pudo sincronizar el dibujo.');
  if (localStorage.getItem(key)===original) localStorage.removeItem(key);
}

export function createDrawingWriter({owner,release,mode,ruleset,draft,round,onStatus}) {
  const id = draft?.id || crypto.randomUUID();
  const key = storageKey(owner,id);
  const metadata = {title:release.title,artist:release.artist,artwork:release.artwork || release.thumb || release.cover,release,
    scored:draft?.scored,xp:draft?.xp,level:draft?.level,ruleset,
    startedAt:draft?.startedAt,targetSeconds:draft?.targetSeconds};
  let revision = draft?.revision || 0;
  let read = null;
  let pending = null;
  let inFlight = null;
  let timer = null;
  let lastUpload = 0;
  let closed = false;
  let conflicted = false;
  let completed = false;
  let settledRound = draft?.round_id || null;
  let roundResolved = false;
  Promise.resolve(round).then(session => {
    settledRound ||= session?.roundId;
    metadata.startedAt ||= session?.startedAt;
    metadata.targetSeconds ??= session?.targetSeconds;
  }).catch(()=>{}).finally(()=>{roundResolved=true;});

  function keep(record) {
    try {localStorage.setItem(key, JSON.stringify(record)); return true;}
    catch {return false;}
  }

  function capture() {
    if (!read) return;
    try {
      const snapshot = {id,writeId:crypto.randomUUID(),owner,albumId:release.id,mode,revision,completed,roundId:settledRound,...read()};
      read = null;
      pending = {snapshot,...metadata,time:new Date().toISOString()};
      keep(pending);
    } catch {
      onStatus('No pudimos preparar el dibujo para guardarlo.');
    }
  }

  async function flush(keepalive = false) {
    clearTimeout(timer);
    timer = null;
    capture();
    if (!pending || conflicted) return;
    if (inFlight) return inFlight;
    const record = pending;
    const operation = async () => {
      // Unload can only send a small request. The local copy covers larger drawings.
      if (!keepalive && !roundResolved) await Promise.resolve(round).catch(()=>{});
      record.snapshot.revision = revision;
      record.snapshot.roundId = settledRound;
      const body = JSON.stringify(record.snapshot);
      if (keepalive && body.length > 60000) return;
      try {
        const response = await authenticatedFetch(endpoint,{method:'PUT',
          headers:{'Content-Type':'application/json'},body,keepalive,signal:AbortSignal.timeout(record.snapshot.assessment ? 25000 : 12000)});
        if (!response.ok) {
          conflicted = response.status === 409;
          const savedLocally = keep(pending || record);
          onStatus(conflicted ? 'Hay otra versión guardada. Tu copia está en este dispositivo.' :
            savedLocally ? 'Guardado en este dispositivo. Falta sincronizar.' : 'No pudimos guardar. Intenta de nuevo.');
          return;
        }
        const stored = await response.json();
        ({revision} = stored);
        if (pending === record) {
          pending = null;
          try {
            const latest = JSON.parse(localStorage.getItem(key));
            if (latest?.time === record.time) localStorage.removeItem(key);
            if (draft?.recovering) {
              const oldKey = storageKey(owner,draft.recovering);
              const previous = JSON.parse(localStorage.getItem(oldKey));
              if (previous?.time === draft.updated_at) localStorage.removeItem(oldKey);
            }
          } catch {}
        } else if (pending) {
          pending.snapshot.revision = revision;
          keep(pending);
        }
        if (!pending && !read) onStatus('Guardado en Mi Perfil');
        return stored;
      } catch {
        onStatus(keep(pending || record) ? 'Guardado en este dispositivo. Falta sincronizar.' : 'No pudimos guardar. Intenta de nuevo.');
      }
    };
    lastUpload = Date.now();
    inFlight = operation();
    try {return await inFlight;}
    finally {
      inFlight = null;
      if ((pending && pending !== record) || read) {
        if (closed) void flush();
        else schedule();
      }
    }
  }

  function schedule() {
    if (timer !== null) return;
    timer = setTimeout(() => {void flush();},Math.max(650,3000-(Date.now()-lastUpload)));
  }

  return {
    async edit(next, finished, completedRound, assessment, revisionSeconds) {
      if (completedRound) settledRound = completedRound;
      if (assessment && pending?.snapshot.assessment && !read) return flush();
      read = assessment ? () => ({...next(),assessment,revisionSeconds}) : next;
      completed = finished;
      onStatus('Guardando partida…');
      if (finished) {
        if (assessment && inFlight) await inFlight;
        return flush();
      }
      else schedule();
    },
    flush,
    close() {
      closed = true;
      return flush();
    },
  };
}
