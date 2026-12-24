import catalog from './genreCatalog.cjs';
import {genreFamily} from './genreFamilies.cjs';
export const GENRE_AUDIT_VERSION='12.16.0';
const broad=new Set(['pop','rock','electronic','alternative','alternativo','hip hop','latin','classical','jazz','metal','folk','country','soul','r&b','indie']);
const providers={DISCOGS:4,MUSICBRAINZ:4,APPLE:1,DEEZER:1};
const experts=new Set(['DISCOGS','MUSICBRAINZ']);
const unique=values=>[...new Set(values)];
export function genreAuditBaseline(album){
 const raw=Array.isArray(album.genres)?album.genres:[],normalized=catalog.normalizeGenres(raw),unknown=raw.filter(g=>!catalog.genreKey(g));
 const flags=[];
 if(!raw.length)flags.push('missing');
 if(unknown.length)flags.push('unknown');
 if(new Set(raw.map(g=>catalog.genreKey(g))).size<raw.length)flags.push('aliases');
 if(normalized.length&&normalized.every(g=>broad.has(catalog.genreKey(g))))flags.push('broad');
 if(normalized.length===1)flags.push('single');
 return {albumId:album.id,version:GENRE_AUDIT_VERSION,before:raw,normalized,unknown,flags,priority:flags.includes('missing')?0:flags.includes('unknown')?1:flags.includes('broad')?2:3,status:'queued'};
}
// Agreement is counted by independent provider, not by number of editions/tags.
// An artist-level classification is never evidence for a release's own sound.
export function evaluateGenreEvidence(album,evidence=[]){
 const baseline=genreAuditBaseline(album),accepted=evidence.filter(e=>providers[e.provider]&&e.match==='exact'&&['release','release-group'].includes(e.scope)&&e.status==='ok'),votes=new Map();
 for(const source of accepted){for(const name of catalog.normalizeGenres(source.genres)){
  const key=catalog.genreKey(name);if(!votes.has(key))votes.set(key,{key,name,providers:new Set(),expert:false,score:0});const vote=votes.get(key);
  if(!vote.providers.has(source.provider)){vote.providers.add(source.provider);vote.score+=providers[source.provider];vote.expert||=experts.has(source.provider);}
 }}
 const expertSources=accepted.filter(s=>experts.has(s.provider)),expertProviders=unique(expertSources.map(s=>s.provider));
 const expertFamilies=expertProviders.map(provider=>new Set(expertSources.filter(source=>source.provider===provider).flatMap(source=>catalog.normalizeGenres(source.genres).map(genreFamily))));
 const incompatible=expertProviders.length>1&&expertFamilies.length>1&&expertFamilies.every(s=>s.size)&&!expertFamilies.some((s,i)=>expertFamilies.slice(i+1).some(other=>[...s].some(k=>other.has(k))));
 const supported=[...votes.values()].filter(v=>v.providers.size>=2&&v.expert).sort((a,b)=>b.score-a.score||Number(broad.has(a.key))-Number(broad.has(b.key))||a.name.localeCompare(b.name,'es'));
 const allExpertsAgree=expertProviders.length>=2&&supported.some(v=>v.providers.has('DISCOGS')&&v.providers.has('MUSICBRAINZ'))&&!incompatible;
 const confirmedFamilies=new Set(supported.map(v=>genreFamily(v.key)));
 const retained=allExpertsAgree?baseline.normalized.filter(g=>confirmedFamilies.has(genreFamily(g))):baseline.normalized;
 const suggested=catalog.primaryReleaseGenres([...supported.map(v=>v.name),...retained]);
 const status=incompatible?'conflict':allExpertsAgree?'verified':accepted.length?'review':'unmatched';
 const confidence=allExpertsAgree?Math.min(98,85+supported.length*2):supported.length?70:accepted.length?45:0;
 return {...baseline,status,confidence,proposed:suggested,changed:JSON.stringify(baseline.before)!==JSON.stringify(suggested),evidence:evidence.map(s=>({provider:s.provider,status:s.status,match:s.match||null,scope:s.scope||null,url:s.url||null,genres:catalog.normalizeGenres(s.genres),unknown:(s.rawGenres||[]).filter(g=>!catalog.genreKey(g)).slice(0,20),checkedAt:s.checkedAt||null})),reason:incompatible?'Las fuentes especializadas discrepan. Necesita revisión.':allExpertsAgree?'Coincidencias entre fuentes especializadas independientes.':accepted.length?'Evidencia parcial: conserva sus géneros hasta revisarla.':'No hay evidencia suficiente para cambiar la clasificación.'};
}
export function genreAuditSummary(rows){
 const report={releases:rows.length,missing:0,broad:0,single:0,unknown:0,aliases:0,verified:0,review:0,conflict:0,unmatched:0,queued:0,'source-unavailable':0};
 for(const row of rows){for(const flag of row.flags||[])if(flag in report)report[flag]++;if(row.status in report)report[row.status]++;}
 return report;
}
