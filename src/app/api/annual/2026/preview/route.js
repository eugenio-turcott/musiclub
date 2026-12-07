import {NextResponse} from 'next/server';
import {authorize} from '../../../../../server/authorize';
import {annualAdminDb} from '../../../../../server/annualNotifications.mjs';
import {annualPreviewMembers} from '../../../../../server/annualPreview.mjs';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(request){
 const auth=await authorize(request,{admin:true});if(auth.error)return auth.error;
 try{return NextResponse.json({members:await annualPreviewMembers(annualAdminDb())},{headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});}
 catch{return NextResponse.json({error:'No pudimos cargar los miembros para la vista previa'},{status:503,headers:{'Cache-Control':'private, no-store'}});}
}
