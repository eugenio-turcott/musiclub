import content from './releaseContent.cjs';
export const REVIEW_CRITERIA = [
  ['rating_produccion','Producción','sliders',5,'#2b7fff'],
  ['rating_composicion','Composición','music',5,'#00bc7d'],
  ['rating_letras','Letras','review',5,'#fe9a00'],
  ['rating_originalidad','Originalidad','bulb',5,'#ad46ff'],
  ['rating_cohesion','Cohesión','link',5,'#ff2056'],
  ['rating_replay','Replay Value','repeat',5,'#00bba7'],
  ['rating_general','General','star',10,'#f5576c'],
];

export function reviewCriteriaFor(release) {
 if(!content.releaseContent(release).nonMusic)return REVIEW_CRITERIA;
 const labels=['Calidad sonora','Narración e interpretación','Guion y texto','Originalidad','Estructura','Reescucha','General'];
 return REVIEW_CRITERIA.map((row,index)=>[row[0],labels[index],index===1?'headphones':row[2],row[3],row[4]]);
}
