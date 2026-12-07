import {NextResponse} from 'next/server';
import {authorize} from '../../../../../server/authorize';
import {readAnnualParticipation} from '../../../../../server/annualRecap.mjs';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(request){
 const auth=await authorize(request);if(auth.error)return auth.error;
 const headers={'Cache-Control':'private, no-store','Vary':'Authorization'};
 if(new URL(request.url).searchParams.has('member'))return NextResponse.json({error:'Esta consulta sólo corresponde a tu cuenta'},{status:403,headers});
 try{return NextResponse.json(await readAnnualParticipation(auth.db,auth.user),{headers});}
 catch{return NextResponse.json({error:'No pudimos consultar tu participación'},{status:503,headers});}
}
