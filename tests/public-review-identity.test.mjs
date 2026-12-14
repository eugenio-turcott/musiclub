import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
test('public attribution survives renames while contacts and private base tables stay inaccessible',async()=>{
 const db=new PGlite();
 try {
  await db.exec(`create role anon;create role authenticated;
   create table public.profiles(id uuid primary key,email text,name text);
   create table public.reviews(id uuid primary key,album_id uuid,reviewer_name text,reviewer_email text,created_at timestamptz,comment text,track_ratings jsonb,rating_produccion numeric,rating_composicion numeric,rating_letras numeric,rating_originalidad numeric,rating_cohesion numeric,rating_replay numeric,rating_general numeric,feeling text,favorite_track text,reviewer_avatar text,is_historical boolean);
   insert into profiles values('00000000-0000-4000-8000-000000000001','Alias@Example.test','Mi nuevo alias');
   insert into reviews(id,reviewer_name,reviewer_email,rating_general) values('00000000-0000-4000-8000-000000000002','Nombre anterior',' alias@example.test ',9);
   alter table profiles enable row level security;alter table reviews enable row level security;`);
  await db.exec(await fs.readFile(new URL('../supabase/migrations/20261214134203_v1291_public_review_identity.sql',import.meta.url),'utf8'));
  await db.exec(`set request.method='POST';set request.headers='{"prefer":"resolution=merge-duplicates,return=representation"}';`);
  await assert.rejects(db.exec("update profiles set name='Google fallback'"),/actualización explícita/);
  await db.exec(`set request.method='PATCH';update profiles set name='Mi alias guardado';reset request.method;reset request.headers;`);
  assert.equal((await db.query('select name from profiles')).rows[0].name,'Mi alias guardado');
  await db.exec('set role anon');
  const rows=(await db.query('select * from public_reviews')).rows;
  assert.equal(rows[0].user_id,'00000000-0000-4000-8000-000000000001');assert.equal(rows[0].reviewer_email,null);assert.equal(Number(rows[0].rating_general),9);
  await assert.rejects(db.query('select email from profiles'),/permission denied/);
  await assert.rejects(db.query('update public_reviews set rating_general=1'),/permission denied/);
  await db.exec(`reset role;
    grant select,update(name) on profiles to authenticated;
    create policy owner_read on profiles for select to authenticated using(id::text=current_setting('request.jwt.claim.sub',true));
    create policy owner_edit on profiles for update to authenticated using(id::text=current_setting('request.jwt.claim.sub',true)) with check(id::text=current_setting('request.jwt.claim.sub',true));
    set request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
    set role authenticated;set request.method='PATCH';update profiles set name='Alias editado por su cuenta';`);
  assert.equal((await db.query('select name from profiles')).rows[0].name,'Alias editado por su cuenta');
  await db.exec(`set request.method='POST';set request.headers='{"prefer":"resolution=merge-duplicates"}';`);
  await assert.rejects(db.exec("update profiles set name='Fallback antiguo'"),/actualización explícita/);
 }finally{await db.close();}
});
