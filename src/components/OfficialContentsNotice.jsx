import content from '../utils/releaseContent.cjs';
import {UiIcon} from './UiIcon';

export function OfficialContentsLink({album}) {
 const info=content.releaseContent(album);
 return info.source&&<a href={info.source.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-300/20">{info.continuous?'Ver el especial en Netflix':'Escuchar en Audible'}<UiIcon name="arrow" size={17}/></a>;
}

export function OfficialContentsNotice({album}) {
 const info=content.releaseContent(album);
 if(!info.nonMusic||!info.source)return null;
 const edition=album.tracks?.[0]?.edition;
 return <aside className="mb-4 rounded-2xl border border-cyan-300/25 bg-linear-to-br from-cyan-400/10 to-purple-400/10 p-4 sm:p-5" aria-label="Formato y contenido oficial">
  <div className="flex items-start gap-3"><UiIcon name={info.icon} size={28}/><div className="min-w-0 flex-1">
   <p className="text-sm font-black text-cyan-200">{info.label}{info.continuous?' · Obra completa':''}</p>
   <p className="mt-1 text-xs leading-relaxed text-slate-300">{info.continuous?
    'Esta ficha presenta el especial completo de Netflix como una sola obra. Se califica de forma general; no se ha inventado una división por canciones o segmentos.':
    'Capítulos oficiales de la edición narrada en inglés, con su orden y duración originales. Se incluyen la introducción y los créditos cuando forman parte de esa edición.'}</p>
   {edition?.narrators?.length>0&&<p className="mt-2 text-xs text-slate-400">Narración: {edition.narrators.join(', ')}</p>}
   <OfficialContentsLink album={album}/>
  </div></div>
 </aside>;
}
