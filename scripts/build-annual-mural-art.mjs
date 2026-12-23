// Offline, reproducible artwork build. The verified originals are cached locally;
// generating the mural never spends Spotify requests or embeds private rankings.
import fs from 'node:fs/promises';
import mural from '../src/server/annual2026Mural.json' with {type:'json'};
import {buildCubistArt} from './annual-cubist-art.mjs';
const out=new URL('../public/annual/2026/cubist-grammys/',import.meta.url);
for(const piece of mural.releases){
 if(!/^[-a-z0-9]+$/.test(piece.id)||!/^\/annual\/2026\/[-a-zA-Z0-9/.]+\.webp$/.test(piece.cover)||piece.cover.includes('..'))throw Error('Invalid cached artwork path');
 const outputs=['.webp','-detail.webp','.png','.svg'].map(suffix=>new URL(piece.id+suffix,out));
 const exists=await Promise.all(outputs.map(file=>fs.access(file).then(()=>true,()=>false)));
 if(exists.every(Boolean)&&!process.argv.includes('--force'))continue;
 console.log(await buildCubistArt(piece,out,{sourceFile:new URL('../public'+piece.cover,import.meta.url)}));
}
const pieces=mural.releases.map(({id,title,artist,catalogPath})=>({id,title,artist,description:`La portada de ${title}, de ${artist}, reinterpretada con planos cubistas y recortes irregulares.`,catalogPath}));
await fs.writeFile(new URL('../src/data/annual2026Art.mjs',import.meta.url),'// Public artwork only: no ranks, scores, personal data or research are serialized.\nexport const ANNUAL_ART = '+JSON.stringify(pieces,null,2)+'.map(piece=>({...piece,assetId:piece.id,src:`/annual/2026/cubist-grammys/${piece.id}.webp`,detailSrc:`/annual/2026/cubist-grammys/${piece.id}-detail.webp`,download:`/annual/2026/cubist-grammys/${piece.id}.png`}));\n');
console.log(`Mural ready: ${pieces.length} distinct album covers.`);
