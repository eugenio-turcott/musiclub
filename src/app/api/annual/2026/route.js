import {NextResponse} from 'next/server';
import {authorize} from '../../../../server/authorize';
import {getAnnualCatalog} from '../../../../server/catalog';
import {readPersonalAnnual} from '../../../../server/annualRecap.mjs';
import {buildClubAnnual} from '../../../../utils/annualRecap.mjs';
import {buildAnnualYearbook} from '../../../../utils/annualYearbook.mjs';
import {readAnnualPlaylists} from '../../../../server/annualYearbook.mjs';
import globalSnapshot from '../../../../server/annual2026Global.json';
import {annualAccess} from '../../../../server/annualAccess.mjs';
import {annualPublicDb,annualAdminDb} from '../../../../server/annualNotifications.mjs';
import {annualPreviewMember} from '../../../../server/annualPreview.mjs';
import {readAnnualLeaderboard} from '../../../../server/annualLeaderboard.mjs';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(request){
  try{return await loadAnnual(request);}
  catch(error){
    // Keep the API JSON even if authorization, data access or a calculation throws.
    // Do not log member data or send an exception/HTML document to the browser.
    console.error('annual_2026_load_failed',{name:error?.name||'Error'});
    return NextResponse.json({error:'No pudimos cargar Musiclub 2026. Inténtalo de nuevo en un momento.'},{status:503,headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});
  }
}
async function loadAnnual(request){
  const started=performance.now(),timings=[];
  const auth=await annualAccess(request,{authorize,publicDb:annualPublicDb});if(auth.error)return auth.error;
  timings.push(`auth;dur=${(performance.now()-started).toFixed(1)}`);
  const previewId=new URL(request.url).searchParams.get('member');let personalDb=auth.db,personalUser=auth.user;
  if(previewId!==null){
    try{personalDb=annualAdminDb();personalUser=await annualPreviewMember(personalDb,previewId);}
    catch(error){return NextResponse.json({error:error.message},{status:error.status||503,headers:{'Cache-Control':'private, no-store'}});}
  }
  const timed=async(name,read)=>{const start=performance.now();try{return await read();}finally{timings.push(`${name};dur=${(performance.now()-start).toFixed(1)}`);}};
  const [catalog,personal,playlists,leaders]=await Promise.allSettled([timed('catalog',getAnnualCatalog),timed('personal',()=>personalUser?readPersonalAnnual(personalDb,personalUser):Promise.resolve(null)),timed('playlists',()=>readAnnualPlaylists(auth.db)),timed('leaders',()=>readAnnualLeaderboard(personalUser?.id))]);
  // Never replace a failed personal read with another member's or an empty year.
  if(catalog.status==='rejected'||personal.status==='rejected')throw new Error('Annual data unavailable');
  const calculationStarted=performance.now();
  const yearbook=buildAnnualYearbook(catalog.status==='fulfilled'?catalog.value:null,globalSnapshot,{seed:crypto.randomUUID()});
  const club=buildClubAnnual(catalog.value);
  timings.push(`summary;dur=${(performance.now()-calculationStarted).toFixed(1)}`,`total;dur=${(performance.now()-started).toFixed(1)}`);
  return NextResponse.json({viewerId:auth.user?.id||null,previewId,researchDate:globalSnapshot.asOf,selection:yearbook.clubRanking,yearbook,playlists:playlists.status==='fulfilled'?playlists.value:[],
    club,
    personal:personal.status==='fulfilled'&&personal.value?{...personal.value,clubXP:leaders.status==='fulfilled'?leaders.value.xp:null}:null,leaders:leaders.status==='fulfilled'?leaders.value.leaders:[],
    errors:[...(catalog.status==='rejected'?['No se pudo cargar el resumen del club.']:[]),...(personal.status==='rejected'?['No se pudo cargar tu resumen personal.']:[])],
  },{headers:{'Cache-Control':'private, no-store','Vary':'Authorization','Server-Timing':timings.join(', ')}});
}
