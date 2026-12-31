import {authorize} from '../../../../server/authorize';
import {createClient} from '@supabase/supabase-js';
import {getCoverDrawingRelease} from '../../../../server/catalog';
import {readDrawingAnalysis} from '../../../../server/pintudiscoArtwork';
import {drawingOnPaper} from '../../../../utils/pintudiscoRaster.mjs';
import {coverDrawingResult} from '../../../../utils/coverDrawingScore.mjs';
import {PINTADISCO_CURRENT_RULESET,paintingElapsed,paintingModeXP,paintingTarget,timedPaintingGrade} from '../../../../utils/pintudiscoRules.mjs';
import model from '../../../../data/coverDrawingModel.json';

const uuid = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
const fields = 'id,user_id,album_id,mode,level,ruleset,score,shape,color,composition,xp,started_at,elapsed_seconds,target_seconds,coverage_percent';
const response = (body, status = 200) => Response.json(body, {status, headers:{'Cache-Control':'no-store'}});
const unavailable = () => response({error:'El registro de XP de Pintadisco no está disponible en este momento.'}, 503);
const serviceDb = () => createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL || process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.REACT_APP_SUPABASE_SERVICE_KEY,
  {auth:{persistSession:false, autoRefreshToken:false}},
);

async function accountXP(auth) {
  const {data,error} = await auth.db.from('public_pintudisco_progress').select('total_xp').eq('user_id', auth.user.id).maybeSingle();
  if (error) return null;
  return Number(data?.total_xp || 0);
}

export async function GET(request) {
  const auth = await authorize(request);
  if (auth.error) return auth.error;
  const total = await accountXP(auth);
  return total === null ? unavailable() : response({total});
}

export async function POST(request) {
  const auth = await authorize(request);
  if (auth.error) return auth.error;
  try {
    const {releaseId,mode,ruleset=1} = await request.json();
    const modes = Number.isInteger(ruleset) && paintingModeXP(ruleset);
    if (!uuid.test(releaseId) || !modes || !Object.hasOwn(modes,mode)) {
      return response({error:'La partida no es válida.'}, 400);
    }
    const album = await getCoverDrawingRelease(releaseId);
    if (!album) return response({error:'El release no está disponible.'}, 404);
    const {level,palette} = await readDrawingAnalysis(album,undefined,ruleset);
    const target = ruleset===PINTADISCO_CURRENT_RULESET ? paintingTarget(mode,palette?.length) : 0;
    const {data,error} = await serviceDb().from('pintudisco_rounds')
      .insert({user_id:auth.user.id, album_id:album.id, artwork_url:album.artworkUrl, mode, level, ruleset,
        target_seconds:target||null}).select('id,level,started_at,target_seconds').single();
    return error ? unavailable() : response({roundId:data.id,level:data.level,startedAt:data.started_at,
      targetSeconds:data.target_seconds,serverTime:Date.now()});
  } catch {
    return unavailable();
  }
}

async function drawingInk(request) {
  const bytes = new Uint8Array(64 * 64 * 4);
  if (!request.body || Number(request.headers.get('content-length')) > bytes.length) return null;
  const reader = request.body.getReader();
  let offset = 0;
  try {
    for (;;) {
      const {value, done} = await reader.read();
      if (done) break;
      if (offset + value.length > bytes.length) return null;
      bytes.set(value, offset);
      offset += value.length;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  return offset === bytes.length ? bytes : null;
}

async function roundResult(auth, round) {
  const totalXP = await accountXP(auth);
  const timer = round.ruleset===PINTADISCO_CURRENT_RULESET && round.target_seconds ?
    {completion:Number(round.coverage_percent),targetSeconds:round.target_seconds,elapsedSeconds:round.elapsed_seconds,
      pace:Math.min(100,Math.round(100*round.target_seconds/round.elapsed_seconds))} : {elapsedSeconds:round.elapsed_seconds};
  return response({total:Number(round.score), shape:round.shape, color:round.color, composition:round.composition,
    xp:Number(round.xp), level:Number(round.level), totalXP,...timer});
}

export async function PUT(request) {
  const receivedAt = Date.now();
  const auth = await authorize(request);
  if (auth.error) return auth.error;
  const id = request.headers.get('X-Pintudisco-Round');
  if (!uuid.test(id)) return response({error:'La partida no es válida.'}, 400);
  try {
    const owned = auth.db.from('pintudisco_rounds').select(`${fields},artwork_url`).eq('user_id', auth.user.id).eq('id', id);
    const {data:round,error} = await owned.maybeSingle();
    if (error) return unavailable();
    if (!round) return response({error:'La partida no está disponible.'}, 404);
    if (round.score !== null) return roundResult(auth, round);
    const ink = await drawingInk(request);
    if (!ink) return response({error:'El dibujo no tiene el formato esperado.'}, 400);
    const {pixels,coverage} = drawingOnPaper(ink);
    if (!coverage) return response({error:'Pinta en el lienzo antes de enviarlo.'}, 400);
    const album = await getCoverDrawingRelease(round.album_id);
    if (!album) return response({error:'El release no está disponible.'}, 404);
    if (album.artworkUrl !== round.artwork_url) return response({error:'La portada cambió. Vuelve al campo para iniciar otra partida.'}, 409);
    const elapsed = paintingElapsed(Date.parse(round.started_at),receivedAt);
    let grade;
    if (round.ruleset===PINTADISCO_CURRENT_RULESET && round.target_seconds) {
      const {total,completion} = timedPaintingGrade(coverage,elapsed,round.target_seconds);
      grade = {score:total,coverage_percent:completion};
    } else {
      const analysis = await readDrawingAnalysis(album,undefined,round.ruleset);
      const {total,shape,color,composition} = coverDrawingResult({data:analysis.pixels,width:64,height:64},pixels,coverage,model);
      grade = {score:total,shape,color,composition};
    }
    const update = await serviceDb().from('pintudisco_rounds')
      .update({...grade,elapsed_seconds:elapsed,completed_at:new Date().toISOString()})
      .eq('id', id).eq('user_id', auth.user.id).is('score', null).select(fields).maybeSingle();
    if (update.error) return unavailable();
    if (update.data) return roundResult(auth, update.data);
    const retry = await auth.db.from('pintudisco_rounds').select(fields).eq('id', id).eq('user_id', auth.user.id).maybeSingle();
    return retry.data?.score != null ? roundResult(auth, retry.data) : unavailable();
  } catch {
    return unavailable();
  }
}
