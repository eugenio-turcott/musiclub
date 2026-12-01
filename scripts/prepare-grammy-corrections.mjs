import fs from 'node:fs/promises';
import {grammyCorrectionSql} from './lib/grammy-correction-sql.mjs';
const [input,output]=process.argv.slice(2);
if(!input||!output)throw Error('Uso: node scripts/prepare-grammy-corrections.mjs plan.json salida.sql');
const plan=JSON.parse(await fs.readFile(input,'utf8'));
await fs.writeFile(output,grammyCorrectionSql(plan));
console.log(`Preparado: ${plan.nominees.length} nominados, ${plan.albums.length} releases. No se modificó la base de datos.`);
