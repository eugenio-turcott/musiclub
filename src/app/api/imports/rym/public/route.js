import {NextResponse} from 'next/server';
export const dynamic='force-dynamic';
export async function GET(){return NextResponse.json({error:'Las importaciones de RYM son reseñas pendientes privadas.'},{status:410,headers:{'Cache-Control':'no-store'}});}
