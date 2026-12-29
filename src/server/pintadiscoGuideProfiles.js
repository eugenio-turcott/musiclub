import 'server-only';
import {guideVersion} from '../utils/pintadiscoGuides.mjs';
import {DEFAULT_GUIDE_TUNING} from '../utils/pintadiscoTuning.mjs';

export const profileFields = 'id,settings,note,created_at,started_at,completed_at,progress,run_id';

export async function latestGuideProfile(db) {
  const {data,error}=await db.from('pintadisco_guide_profiles').select(profileFields)
    .order('id',{ascending:false}).limit(1).maybeSingle();
  if(error)throw error;
  return {...(data||{id:0,settings:DEFAULT_GUIDE_TUNING}),version:guideVersion(data?.id)};
}

export async function dispatchPintadiscoGuides() {
  const token=process.env.PINTADISCO_GITHUB_TOKEN;
  if(!token)return {dispatch:'scheduled'};
  try {
    const response=await fetch('https://api.github.com/repos/eugenio-turcott/musiclub/actions/workflows/pintadisco-guides.yml/dispatches',{
      method:'POST',
      headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json',Accept:'application/vnd.github+json',
        'User-Agent':'Musiclub','X-GitHub-Api-Version':'2026-03-10'},
      body:JSON.stringify({ref:'master'}),
      signal:AbortSignal.timeout(5000),
    });
    if(!response.ok){await response.body?.cancel();return {dispatch:'scheduled'};}
    const run=await response.json().catch(()=>null);
    return {dispatch:'github',...(Number.isSafeInteger(run?.workflow_run_id)?{runId:String(run.workflow_run_id)}:{})};
  } catch {
    return {dispatch:'scheduled'};
  }
}
