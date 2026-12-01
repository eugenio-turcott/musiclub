import artwork from './interfaceArtwork.cjs';
import bounds from './badgeGlyphBounds.cjs';

export function badgeGlyph(badge){
 const event=badge.event||badge.type==='event',icon=badge.icon||'award';
 const body=event?`<path d="M3 23h18v-4H3ZM7 19v-4h7l2 4M10 15v-5L5 6l11-3v11l-6-4M16 3l3 1M16 14l3-1"/><g data-grammy-detail="${icon}" transform="translate(16 2) scale(.5)" stroke-width="2.6">${artwork.ICON_BODIES[icon]||artwork.ICON_BODIES.award}</g>`:artwork.ICON_BODIES[icon]||artwork.ICON_BODIES.award;
 return {body,viewBox:bounds[(event?'event:':'')+icon]||[0,0,24,24]};
}
