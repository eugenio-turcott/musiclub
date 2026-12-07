// Call only after authorize(request, {admin:true}); never expose account emails.
export async function annualPreviewMembers(db){
 const members=[];
 for(let offset=0;;offset+=500){
  const {data,error}=await db.from('profiles').select('id,name').order('id').range(offset,offset+499);
  if(error)throw new Error('No pudimos cargar los miembros para la vista previa');
  members.push(...(data||[]).map(({id,name})=>({id,name:name?.trim()||'Miembro de Musiclub'})));
  if((data||[]).length<500)break;
 }
 return members.sort((a,b)=>a.name.localeCompare(b.name,'es'));
}
export async function annualPreviewMember(db,id){
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)){
  throw Object.assign(new Error('Elige un miembro válido para la vista previa'),{status:400});
 }
 const {data,error}=await db.from('profiles').select('id,email').eq('id',id).maybeSingle();
 if(error)throw new Error('No pudimos consultar el miembro seleccionado');
 if(!data?.email)throw Object.assign(new Error('No encontramos la cuenta de ese miembro'),{status:404});
 return {id:data.id,email:data.email};
}
