import {NextResponse} from 'next/server';
import {authorize} from '../../../../server/authorize';
import {getPublicCatalog} from '../../../../server/catalog';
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
  const auth=await annualAccess(request,{authorize,publicDb:annualPublicDb});if(auth.error)return auth.error;
  const previewId=new URL(request.url).searchParams.get('member');let personalDb=auth.db,personalUser=auth.user;
  if(previewId!==null){
    try{personalDb=annualAdminDb();personalUser=await annualPreviewMember(personalDb,previewId);}
    catch(error){return NextResponse.json({error:error.message},{status:error.status||503,headers:{'Cache-Control':'private, no-store'}});}
  }
  const [catalog,personal,playlists,leaders]=await Promise.allSettled([getPublicCatalog(),personalUser?readPersonalAnnual(personalDb,personalUser):Promise.resolve(null),readAnnualPlaylists(auth.db),readAnnualLeaderboard(personalUser?.id)]);
  const yearbook=buildAnnualYearbook(catalog.status==='fulfilled'?catalog.value:null,globalSnapshot,{seed:crypto.randomUUID()});
  return NextResponse.json({viewerId:auth.user?.id||null,previewId,researchDate:globalSnapshot.asOf,selection:yearbook.clubRanking,yearbook,playlists:playlists.status==='fulfilled'?playlists.value:[],
    club:catalog.status==='fulfilled'?buildClubAnnual(catalog.value):null,
    personal:personal.status==='fulfilled'&&personal.value?{...personal.value,clubXP:leaders.status==='fulfilled'?leaders.value.xp:null}:null,leaders:leaders.status==='fulfilled'?leaders.value.leaders:[],
    errors:[...(catalog.status==='rejected'?['No se pudo cargar el resumen del club.']:[]),...(personal.status==='rejected'?['No se pudo cargar tu resumen personal.']:[])],
  },{headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});
}
