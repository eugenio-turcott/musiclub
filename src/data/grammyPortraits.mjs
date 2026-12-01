// Editorially checked portraits. Provenance: docs/grammy-2027-audit.md.
const portraits={
 'Dmitriy Lipay':'dmitriy-lipay',
 'Silas Brown':'silas-brown',
 'Edgar Barrera':'edgar-barrera',
 'Joybeth Taylor':'joybeth-taylor',
};
export function grammyPortrait(nominee,category){
 if(category?.kind!=='person')return nominee.image_url;
 const file=portraits[nominee.title];
 return file?`/grammys/2027/portraits/${file}.jpg`:nominee.image_url;
}
export const grammyPortraitPosition=name=>name==='Elaine L. Martone'?'25% 35%':name==='Silas Brown'?'50% 20%':'50% 40%';
