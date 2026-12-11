import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {readCatalogPages} from '../src/server/catalogPages.mjs';
import {packCatalogSnapshot} from '../src/server/catalogSnapshot.mjs';

test('a catalogue beyond the cache limit retains every row in bounded reusable pages',async()=>{
 const rows=Array.from({length:1001},(_,i)=>({id:i,title:'? — Música',tracks:[{id:`recording-${i}`,name:'Grabación original',source_url:randomBytes(1800).toString('base64')}]}));
 assert.ok(packCatalogSnapshot(rows).length>2*1024*1024);
 const saved=new Map();let reads=0;
 const read=async(from,to)=>(reads++,rows.slice(from,to+1));
 const cached=async(from,load)=>{if(!saved.has(from))saved.set(from,await load());return saved.get(from);};
 assert.deepEqual(await readCatalogPages(read,cached),rows);
 assert.equal(reads,5);assert.ok([...saved.values()].every(p=>Buffer.byteLength(JSON.stringify(p))<2*1024*1024));
 assert.deepEqual(await readCatalogPages(read,cached),rows);assert.equal(reads,5);
 saved.clear();rows[0].tracks[0].name='Nombre verificado';
 assert.deepEqual(await readCatalogPages(read,cached),rows);assert.equal(reads,10);
});

test('an empty catalogue and an exact page boundary stay complete; failed pages never become partial success',async()=>{
 assert.deepEqual(await readCatalogPages(async()=>[]),[]);
 const rows=Array.from({length:250},(_,i)=>({id:i}));
 assert.deepEqual(await readCatalogPages(async(from,to)=>rows.slice(from,to+1)),rows);
 await assert.rejects(readCatalogPages(async from=>{if(from)throw Error('Database unavailable');return rows;}),/Database unavailable/);
});
