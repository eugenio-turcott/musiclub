'use client';

import {useSyncExternalStore} from 'react';

const names={es:'Pintadisco',en:'Paintdisc',pt:'PintaDisco',fr:'Peins ton disque',de:'Plattenmaler',
  it:'DipingiDisco',nl:'Platenpenseel',tr:'Plak Boya',ja:'ジャケットペイント',ko:'앨범 커버 페인트',
  'zh-CN':'唱片涂绘',ru:'Раскрась пластинку'};

function listen(change){
  window.addEventListener('musiclub:language-changed',change);
  window.addEventListener('storage',change);
  return ()=>{
    window.removeEventListener('musiclub:language-changed',change);
    window.removeEventListener('storage',change);
  };
}
function current(){
  try{return names[localStorage.getItem('musiclub_selected_lang')]||names.es;}catch{return names.es;}
}

export const usePintadiscoName=()=>useSyncExternalStore(listen,current,()=>names.es);
export function PintadiscoName(){return <span translate="no" className="notranslate">{usePintadiscoName()}</span>;}
