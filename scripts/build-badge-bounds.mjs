import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {ALL_BADGE_DESCRIPTORS,badgePresentation} from '../src/utils/badgeIcons.mjs';
import {badgeGlyph} from '../src/utils/badgeArtwork.mjs';
const entries=ALL_BADGE_DESCRIPTORS.map(raw=>{const b=badgePresentation(raw);return {key:(b.event?'event:':'')+b.icon,body:badgeGlyph(b).body};});
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage();await page.setContent('<body></body>');
 const bounds=await page.evaluate(entries=>Object.fromEntries(entries.map(({key,body})=>{
  const host=document.createElement('div');host.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg"><g>${body}</g></svg>`;document.body.append(host);
  const b=host.querySelector('svg>g').getBBox(),side=Math.max(b.width,b.height)+3.2;
  const result=[b.x+(b.width-side)/2,b.y+(b.height-side)/2,side,side].map(n=>Math.round(n*10000)/10000);host.remove();return [key,result];
 })),entries);
 await writeFile('src/utils/badgeGlyphBounds.cjs','// Optical bounds generated from the native badge drawings.\nmodule.exports='+JSON.stringify(bounds,null,2)+';\n');
 console.log(`Normalized ${Object.keys(bounds).length} badge drawings.`);
}finally{await browser.close();}
