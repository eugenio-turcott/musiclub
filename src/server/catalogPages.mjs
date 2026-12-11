import {packCatalogSnapshot,unpackCatalogSnapshot} from './catalogSnapshot.mjs';

// Cache bounded database pages rather than one ever-growing assembled catalogue.
// Returning the original rows keeps every recording, edition and review intact.
export const CATALOG_PAGE_SIZE=250;
export async function readCatalogPages(readPage,cachePage) {
 const rows=[];
 for(let from=0;;from+=CATALOG_PAGE_SIZE){
  const read=()=>readPage(from,from+CATALOG_PAGE_SIZE-1);
  const page=cachePage?unpackCatalogSnapshot(await cachePage(from,async()=>packCatalogSnapshot(await read()))):await read();
  rows.push(...page);
  if(page.length<CATALOG_PAGE_SIZE)return rows;
 }
}
