import {authorize} from '../../../../server/authorize';
import {getCoverDrawingRelease} from '../../../../server/catalog';
import {guideDatabase} from '../../../../server/pintadiscoGuides';
import {drawingArtwork,drawingThumbnail} from '../../../../utils/coverDrawingSources.mjs';
import {DRAWING_BODY_LIMIT,DRAWING_ID,drawingDraftInput,isDrawingMode} from '../../../../utils/pintadiscoDrawingDraft.mjs';

const summary = 'id,album_id,mode,title,artist,artwork,preview,progress,completed,updated_at';
const fields = `${summary},drawing,revision,round_id`;
const pageSize = 12;
const reply = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const unavailable = () => reply({error:'No pudimos acceder a tus partidas. Intenta de nuevo.'},503);
const conflict = () => reply({error:'La partida cambió en otra pestaña o dispositivo. Abre la versión guardada en Mi Perfil.'},409);

async function verifyRetry(auth,id,writeId) {
  const {data,error} = await auth.db.from('pintadisco_drawings').select('revision')
    .eq('user_id',auth.user.id).eq('id',id).eq('write_id',writeId).maybeSingle();
  return error ? unavailable() : data ? reply(data) : conflict();
}

export async function GET(request) {
  const auth = await authorize(request);
  if (auth.error) return auth.error;
  const query = new URL(request.url).searchParams;
  const id = query.get('id');
  const album = query.get('album');
  const mode = query.get('mode');
  try {
    const drawings = auth.db.from('pintadisco_drawings');
    if (id != null || album != null) {
      if (id != null ? !DRAWING_ID.test(id) : !DRAWING_ID.test(album) || !isDrawingMode(mode)) {
        return reply({error:'La partida no es válida.'},400);
      }
      const own = drawings.select(fields).eq('user_id',auth.user.id);
      const match = id != null ? own.eq('id',id) :
        own.eq('album_id',album).eq('mode',mode).eq('completed',false).order('updated_at',{ascending:false}).limit(1);
      const {data,error} = await match.maybeSingle();
      if (error) return unavailable();
      if (!data) return id == null ? reply({draft:null}) : reply({error:'La partida no está disponible.'},404);
      if (id == null) return reply({draft:data});
      const release = await getCoverDrawingRelease(data.album_id);
      if (!release) return reply({error:'La portada original ya no está disponible para jugar.'},404);
      return reply({draft:data,release:{...release,artwork:drawingThumbnail(release.artworkUrl),
        cover:`/api/pinta-el-disco/portada/${release.id}?juego=2`}});
    }
    const page = Number(query.get('page') || 0);
    if (!Number.isInteger(page) || page < 0 || page > 5000) return reply({error:'Página no válida.'},400);
    const from = page * pageSize;
    const {data,error} = await auth.db.from('pintadisco_account_history')
      .select(`${summary},score,xp,level,ruleset,round_id`).eq('user_id',auth.user.id)
      .order('updated_at',{ascending:false}).order('id',{ascending:false}).range(from,from+pageSize);
    if (error) return unavailable();
    const history = data.slice(0,pageSize).map(item => {
      const original = drawingArtwork(item.artwork);
      return {...item,artwork:original ? drawingThumbnail(original) : null};
    });
    return reply({drawings:history,more:data.length>pageSize});
  } catch {
    return unavailable();
  }
}

async function readBody(request) {
  if (!request.body || Number(request.headers.get('content-length')) > DRAWING_BODY_LIMIT) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let content = '';
  try {
    for (;;) {
      const {value,done} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > DRAWING_BODY_LIMIT) return null;
      content += decoder.decode(value,{stream:true});
    }
    return JSON.parse(content+decoder.decode());
  } catch {
    return null;
  } finally {
    await reader.cancel().catch(()=>{});
  }
}

export async function PUT(request) {
  const auth = await authorize(request);
  if (auth.error) return auth.error;
  const draft = drawingDraftInput(await readBody(request));
  if (!draft || draft.owner !== auth.user.id) return reply({error:'El dibujo no tiene el formato esperado.'},400);
  try {
    const {id,writeId,albumId,mode,revision,progress,preview,completed,drawing,roundId} = draft;
    if (roundId) {
      const {data,error} = await auth.db.from('pintudisco_rounds').select('id')
        .eq('id',roundId).eq('user_id',auth.user.id).eq('album_id',albumId).eq('mode',mode).eq('ruleset',2).maybeSingle();
      if (error) return unavailable();
      if (!data) return reply({error:'La partida de XP no corresponde a este dibujo.'},400);
    }
    const change = {progress,preview,completed,drawing,round_id:roundId,write_id:writeId,
      revision:revision+1,updated_at:new Date().toISOString()};
    const db = guideDatabase().from('pintadisco_drawings');
    if (revision) {
      const {data,error} = await db.update(change).eq('id',id).eq('user_id',auth.user.id).eq('album_id',albumId)
        .eq('mode',mode).eq('revision',revision).eq('completed',false).select('revision').maybeSingle();
      return error ? unavailable() : data ? reply(data) : verifyRetry(auth,id,writeId);
    }
    const release = await getCoverDrawingRelease(albumId);
    if (!release) return reply({error:'La portada original ya no está disponible.'},404);
    const {data,error} = await db.insert({...change,id,user_id:auth.user.id,album_id:albumId,mode,
      title:release.title,artist:release.artist,artwork:drawingThumbnail(release.artworkUrl)}).select('revision').single();
    return error?.code === '23505' ? verifyRetry(auth,id,writeId) : error ? unavailable() : reply(data,201);
  } catch {
    return unavailable();
  }
}
