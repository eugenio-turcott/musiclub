// Apply the reviewed December selection without changing the older global score cutoff.
import fs from 'node:fs/promises';
const file=new URL('../src/server/annual2026Global.json',import.meta.url),snapshot=JSON.parse(await fs.readFile(file,'utf8')),curation=JSON.parse(await fs.readFile(new URL('../docs/data/annual-2026-curation-20261207.json',import.meta.url),'utf8'));
for(const r of curation.records){if(!r.catalogId||!r.genres.length||!r.image)throw Error('Incomplete reviewed record: '+r.title);if(r.image.startsWith('/'))await fs.access(new URL('../public'+r.image,import.meta.url));const index=snapshot.releases.findIndex(a=>a.id===r.id);if(index<0)snapshot.releases.push(r);else snapshot.releases[index]={...snapshot.releases[index],...r};}
snapshot.groups.eps=curation.eps;snapshot.groups.singles=curation.singles;snapshot.groups.upcoming=curation.upcoming;snapshot.monthly=curation.monthly;snapshot.curatedAsOf=curation.verifiedAt;
await fs.writeFile(file,JSON.stringify(snapshot,null,2)+'\n');console.log('Applied reviewed curation:',{eps:curation.eps.length,singles:curation.singles.length,upcoming:curation.upcoming.length});
