import {authorize} from '../../../../server/authorize';
import {getCoverDrawingRelease} from '../../../../server/catalog';
import {guideDatabase} from '../../../../server/pintadiscoGuides';
import {readDrawingAnalysis} from '../../../../server/pintudiscoArtwork';
import {drawingArtwork,drawingThumbnail} from '../../../../utils/coverDrawingSources.mjs';
import {drawingOnPaper} from '../../../../utils/pintudiscoRaster.mjs';
import {coverDrawingResult} from '../../../../utils/coverDrawingScore.mjs';
import {DRAWING_BODY_LIMIT,DRAWING_ID,drawingDraftInput,editableDrawingMode,isDrawingMode} from '../../../../utils/pintadiscoDrawingDraft.mjs';
import {timedPaintingGrade,usesTimedPaintingRules} from '../../../../utils/pintudiscoRules.mjs';
import {pixelModeForRuleset} from '../../../../utils/pintadiscoParameters.mjs';
import model from '../../../../data/coverDrawingModel.json';

const summary = 'id,album_id,mode,title,artist,artwork,preview,progress,completed,updated_at';
const fields = `${summary},drawing,revision,round_id`;
const pageSize = 12;
const reply = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const unavailable = () => reply({error:'No pudimos acceder a tus partidas. Intenta de nuevo.'},503);
const conflict = () => reply({error:'La partida cambió en otra pestaña o dispositivo. Abre la versión guardada en Mi Perfil.'},409);

async function verifyRetry(auth,id,writeId) {
  const {data,error} = await auth.db.from('pintadisco_drawings').select('revision,revision_grade')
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
  const ruleset = Number(query.get('reglas'));
  const current = usesTimedPaintingRules(ruleset);
  try {
    const drawings = auth.db.from('pintadisco_drawings');
    if (id != null || album != null) {
      if (id != null ? !DRAWING_ID.test(id) : !DRAWING_ID.test(album) || !isDrawingMode(mode)) {
        return reply({error:'La partida no es válida.'},400);
      }
      const own = drawings.select(id==null && current ? `${fields},pintudisco_rounds!inner(ruleset)` : fields).eq('user_id',auth.user.id);
      if (id==null && current) own.eq('pintudisco_rounds.ruleset',ruleset);
      const match = id != null ? own.eq('id',id) :
        own.eq('album_id',album).eq('mode',mode).eq('completed',false).order('updated_at',{ascending:false}).limit(1);
      const {data,error} = await match.maybeSingle();
      if (error) return unavailable();
      const roundId = data?.round_id || (!data ? id : null);
      const award = roundId ? await auth.db.from('pintudisco_rounds').select('album_id,mode,score,xp,level,ruleset,started_at,target_seconds')
        .eq('id',roundId).eq('user_id',auth.user.id).maybeSingle() : null;
      if (award?.error) return unavailable();
      const scored = award?.data?.score != null;
      const timing = {ruleset:award?.data?.ruleset,startedAt:award?.data?.started_at,
        targetSeconds:award?.data?.target_seconds,serverTime:Date.now()};
      const draft = data ? {...data,...timing,scored,xp:award?.data?.xp,level:award?.data?.level} : scored ? {
        id,album_id:award.data.album_id,mode:editableDrawingMode(award.data.mode),revision:0,round_id:id,
        completed:true,scored,xp:award.data.xp,level:award.data.level,...timing,
      } : null;
      if (id == null) return reply({draft});
      if (!draft) return reply({error:'La partida no está disponible.'},404);
      const release = await getCoverDrawingRelease(draft.album_id);
      if (!release) return reply({error:'La portada original ya no está disponible para jugar.'},404);
      return reply({draft,release:{...release,artwork:drawingThumbnail(release.artworkUrl),
        cover:`/api/pinta-el-disco/portada/${release.id}?juego=2`}});
    }
    const page = Number(query.get('page') || 0);
    if (!Number.isInteger(page) || page < 0 || page > 5000) return reply({error:'Página no válida.'},400);
    const from = page * pageSize;
    const {data,error} = await auth.db.from('pintadisco_account_history')
      .select(`${summary},score,xp,level,ruleset,round_id,revision,published_at`).eq('user_id',auth.user.id)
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
    const {id,writeId,albumId,mode,revision,progress,preview,completed,drawing,roundId,assessment,revisionSeconds} = draft;
    let gradedRound = false;
    let round;
    if (roundId) {
      const {data,error} = await auth.db.from('pintudisco_rounds').select('mode,score,ruleset,target_seconds')
        .eq('id',roundId).eq('user_id',auth.user.id).eq('album_id',albumId).maybeSingle();
      if (error) return unavailable();
      round = data;
      gradedRound = data?.score != null;
      if (!data || editableDrawingMode(data.mode)!==mode || (!gradedRound && data.ruleset<2)) {
        return reply({error:'La partida de XP no corresponde a este dibujo.'},400);
      }
      const pixel=pixelModeForRuleset(mode,data.ruleset);
      if (pixel && drawing.regions.width!==pixel.side) return reply({error:'La cuadrícula no corresponde a esta partida.'},400);
    }
    if (assessment && !gradedRound) return reply({error:'Esta partida no tiene una nota anterior.'},400);
    const saved = revision ? await auth.db.from('pintadisco_drawings').select('revision,write_id,completed,revising')
      .eq('id',id).eq('user_id',auth.user.id).maybeSingle() : null;
    if (saved?.error) return unavailable();
    if (saved?.data?.write_id===writeId) return verifyRetry(auth,id,writeId);
    if (revision && saved?.data?.revision!==revision) return conflict();
    const revising = Boolean(assessment || saved?.data?.completed || saved?.data?.revising || (gradedRound && id===roundId));
    if (revising && completed && gradedRound && !assessment) {
      return reply({error:'Califica la edición antes de terminarla.'},400);
    }
    let grade;
    let release;
    if (assessment) {
      const ink = Buffer.from(assessment,'base64');
      if (ink.length!==64*64*4) return reply({error:'El dibujo no tiene el formato esperado.'},400);
      const {pixels,coverage} = drawingOnPaper(ink);
      if (!coverage) return reply({error:'Pinta en el lienzo antes de enviarlo.'},400);
      if (usesTimedPaintingRules(round.ruleset) && round.target_seconds) {
        grade = timedPaintingGrade(coverage,revisionSeconds ?? round.target_seconds,round.target_seconds);
      } else {
        release = await getCoverDrawingRelease(albumId);
        if (!release) return reply({error:'La portada original ya no está disponible para jugar.'},404);
        const analysis = await readDrawingAnalysis(release,undefined,2);
        grade = {...coverDrawingResult({data:analysis.pixels,width:64,height:64},pixels,coverage,model),elapsedSeconds:revisionSeconds};
      }
    }
    const change = {progress,preview,completed,drawing,round_id:roundId,write_id:writeId,
      revision:revision+1,updated_at:new Date().toISOString(),published_at:null,revising,
      ...(grade ? {revision_grade:grade} : {})};
    const db = guideDatabase().from('pintadisco_drawings');
    if (revision) {
      const update = db.update(change).eq('id',id).eq('user_id',auth.user.id).eq('album_id',albumId)
        .eq('mode',mode).eq('revision',revision);
      if (roundId) update.or(`round_id.is.null,round_id.eq.${roundId}`);
      else update.is('round_id',null);
      if (completed && !assessment) update.eq('completed',false);
      const {data,error} = await update.select('revision,revision_grade').maybeSingle();
      return error ? unavailable() : data ? reply(data) : verifyRetry(auth,id,writeId);
    }
    release ??= await getCoverDrawingRelease(albumId);
    if (!release) return reply({error:'La portada original ya no está disponible.'},404);
    const {data,error} = await db.insert({...change,id,user_id:auth.user.id,album_id:albumId,mode,
      title:release.title,artist:release.artist,artwork:drawingThumbnail(release.artworkUrl)}).select('revision,revision_grade').single();
    return error?.code === '23505' ? verifyRetry(auth,id,writeId) : error ? unavailable() : reply(data,201);
  } catch {
    return unavailable();
  }
}

export async function PATCH(request) {
  const auth = await authorize(request);
  if (auth.error) return auth.error;
  const {id,revision,publish} = await request.json().catch(()=>null) || {};
  if (!DRAWING_ID.test(id) || !Number.isInteger(revision) || revision<1 || typeof publish!=='boolean') {
    return reply({error:'La partida no es válida.'},400);
  }
  try {
    const {data:entry,error} = await auth.db.from('pintadisco_account_history')
      .select('revision,completed,score,published_at').eq('id',id).eq('user_id',auth.user.id).maybeSingle();
    if (error) return unavailable();
    if (!entry || entry.revision!==revision || (publish && (!entry.completed || entry.score==null))) return conflict();
    if (Boolean(entry.published_at)===publish) return reply({published_at:entry.published_at});
    const {data,error:failure} = await guideDatabase().from('pintadisco_drawings')
      .update({published_at:publish ? new Date().toISOString() : null}).eq('id',id)
      .eq('user_id',auth.user.id).eq('revision',revision).eq('completed',true).select('published_at').maybeSingle();
    return failure ? unavailable() : data ? reply(data) : conflict();
  } catch {return unavailable();}
}
