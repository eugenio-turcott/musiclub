import {getPublicRelatedReleases} from '../../../../server/catalog';
export async function GET(request){
 const id=new URL(request.url).searchParams.get('id');
 if(!id||!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id))return Response.json({error:'Release no válido'},{status:400});
 try{return Response.json({albums:await getPublicRelatedReleases(id)},{headers:{'Cache-Control':'public, s-maxage=300, stale-while-revalidate=60'}});}
 catch{return Response.json({error:'No pudimos consultar los releases sugeridos'},{status:503});}
}
