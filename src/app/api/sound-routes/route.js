import {NextResponse} from 'next/server';
import {readSoundRouteCollection} from '../../../server/soundRoutes';
export const dynamic='force-dynamic';
export async function GET(){
 try{return NextResponse.json({albums:await readSoundRouteCollection()},{headers:{'Cache-Control':'public, s-maxage=300, stale-while-revalidate=60'}});}
 catch{return NextResponse.json({error:'No pudimos cargar las rutas. Inténtalo de nuevo.'},{status:503});}
}
