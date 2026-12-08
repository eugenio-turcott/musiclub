-- Imported history deliberately never enters reviews/public_reviews. Existing
-- annual, Pool, notification, scoring and XP queries keep their native inputs.
create table public.rym_imports (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 file_hash text not null check(file_hash ~ '^[0-9a-f]{64}$'),
 entries jsonb not null check(jsonb_typeof(entries)='array' and jsonb_array_length(entries) between 1 and 2000 and octet_length(entries::text)<=5000000),
 ignored_count integer not null default 0 check(ignored_count>=0),
 status text not null default 'draft' check(status in ('draft','completed')),
 result jsonb,
 created_at timestamptz not null default now(),
 confirmed_at timestamptz,
 unique(user_id,file_hash)
);
create table public.rym_reviews (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 batch_id uuid not null references public.rym_imports(id),
 source_release_id text not null check(source_release_id ~ '^[0-9]{1,20}$'),
 source_title text not null check(length(source_title) between 1 and 500),
 source_artist text not null check(length(source_artist) between 1 and 500),
 source_year integer check(source_year between 1000 and 9999),
 rating integer not null check(rating between 1 and 10),
 review_title text not null default '' check(length(review_title)<=500),
 review_text text not null default '' check(length(review_text)<=20000),
 album_id uuid references public.albums(id) on delete set null,
 imported_at timestamptz not null default now(),
 unique(user_id,source_release_id)
);
create unique index rym_reviews_user_album_unique on public.rym_reviews(user_id,album_id) where album_id is not null;
create index rym_reviews_album_idx on public.rym_reviews(album_id) where album_id is not null;
create index rym_reviews_batch_idx on public.rym_reviews(batch_id);
create index rym_reviews_history_idx on public.rym_reviews(user_id,imported_at desc,id);
alter table public.rym_imports enable row level security;
alter table public.rym_reviews enable row level security;
revoke all on public.rym_imports,public.rym_reviews from public,anon,authenticated;
grant select,insert on public.rym_imports to authenticated;
grant update(status,result,confirmed_at) on public.rym_imports to authenticated;
grant select on public.rym_reviews to authenticated;
grant select(id,user_id,album_id,source_title,source_artist,source_year,rating,review_title,review_text) on public.rym_reviews to anon;
grant insert on public.rym_reviews to authenticated;
grant update(album_id) on public.rym_reviews to authenticated;
create policy rym_draft_own_read on public.rym_imports for select to authenticated using(user_id=(select auth.uid()));
create policy rym_draft_own_insert on public.rym_imports for insert to authenticated with check(user_id=(select auth.uid()) and status='draft' and result is null and confirmed_at is null);
create policy rym_draft_own_update on public.rym_imports for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy rym_history_own_read on public.rym_reviews for select to authenticated using(user_id=(select auth.uid()));
create policy rym_history_public_linked on public.rym_reviews for select to anon,authenticated using(album_id is not null);
create policy rym_history_own_insert on public.rym_reviews for insert to authenticated with check(user_id=(select auth.uid()) and exists(select 1 from public.rym_imports b where b.id=batch_id and b.user_id=(select auth.uid())));
create policy rym_history_own_link on public.rym_reviews for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));

create view public.public_rym_reviews with(security_invoker=true) as
 select r.id,r.user_id,r.album_id,p.name as reviewer_name,p.avatar_url as reviewer_avatar,
 r.source_title,r.source_artist,r.source_year,r.rating,r.review_title,r.review_text
 from public.rym_reviews r join public.public_profiles p on p.id=r.user_id
 where r.album_id is not null;
revoke all on public.public_rym_reviews from public,anon,authenticated;
grant select on public.public_rym_reviews to anon,authenticated;

create function public.musiclub_confirm_rym_import(p_batch uuid,p_choices jsonb)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare
 uid uuid:=auth.uid(); email text:=lower(coalesce(auth.jwt()->>'email',''));
 batch public.rym_imports%rowtype; entry jsonb; choice jsonb; target uuid; inserted uuid;
 imported integer:=0; linked integer:=0; pending integer:=0; preserved integer:=0; duplicates integer:=0; skipped integer:=0; answer jsonb;
begin
 if uid is null or email='' then raise exception 'Inicia sesión para importar'; end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
 select * into batch from public.rym_imports where id=p_batch and user_id=uid for update;
 if not found then raise exception 'Importación no permitida'; end if;
 if batch.status='completed' then return batch.result; end if;
 if jsonb_typeof(p_choices) is distinct from 'array' or jsonb_array_length(p_choices)<>jsonb_array_length(batch.entries)
  or exists(select 1 from jsonb_array_elements(p_choices) c where jsonb_typeof(c)<>'object' or c->>'sourceId' is null or not exists(select 1 from jsonb_array_elements(batch.entries)e where e->>'sourceId'=c->>'sourceId'))
  or (select count(distinct c->>'sourceId') from jsonb_array_elements(p_choices)c)<>jsonb_array_length(p_choices)
 then raise exception 'Revisa la selección'; end if;
 for entry in select * from jsonb_array_elements(batch.entries) loop
  select c into choice from jsonb_array_elements(p_choices)c where c->>'sourceId'=entry->>'sourceId';
  if jsonb_typeof(choice->'skip') is distinct from 'boolean' then raise exception 'Selección no válida'; end if;
  if (choice->>'skip')::boolean then skipped:=skipped+1;continue; end if;
  if exists(select 1 from public.rym_reviews where user_id=uid and source_release_id=entry->>'sourceId') then duplicates:=duplicates+1;continue;end if;
  target:=null;
  if choice->>'albumId' is not null then
   select coalesce(canonical_album_id,id) into target from public.albums where id=(choice->>'albumId')::uuid;
   if not found then raise exception 'El release seleccionado ya no existe'; end if;
   if exists(select 1 from public.reviews r join public.albums a on a.id=r.album_id where lower(r.reviewer_email)=email and coalesce(a.canonical_album_id,a.id)=target) then preserved:=preserved+1;continue;end if;
   -- Keep a second source edition privately rather than discard or overwrite it.
   if exists(select 1 from public.rym_reviews where user_id=uid and album_id=target) then target:=null;end if;
  end if;
  inserted:=null;
  insert into public.rym_reviews(user_id,batch_id,source_release_id,source_title,source_artist,source_year,rating,review_title,review_text,album_id)
   values(uid,batch.id,entry->>'sourceId',entry->>'title',entry->>'artist',nullif(entry->>'year','')::integer,(entry->>'rating')::integer,coalesce(entry->>'reviewTitle',''),coalesce(entry->>'review',''),target)
   on conflict do nothing returning id into inserted;
  if inserted is null then duplicates:=duplicates+1;else imported:=imported+1;if target is null then pending:=pending+1;else linked:=linked+1;end if;end if;
 end loop;
 answer:=jsonb_build_object('imported',imported,'linked',linked,'pending',pending,'preserved',preserved,'duplicates',duplicates,'skipped',skipped);
 update public.rym_imports set status='completed',result=answer,confirmed_at=now() where id=batch.id and user_id=uid;
 return answer;
end $$;
revoke all on function public.musiclub_confirm_rym_import(uuid,jsonb) from public,anon;
grant execute on function public.musiclub_confirm_rym_import(uuid,jsonb) to authenticated;

create function public.musiclub_link_rym_review(p_review uuid,p_album uuid)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); email text:=lower(coalesce(auth.jwt()->>'email','')); target uuid; row_id uuid;
begin
 if uid is null or email='' then raise exception 'Inicia sesión';end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
 select id into row_id from public.rym_reviews where id=p_review and user_id=uid for update;
 if not found then raise exception 'Valoración no permitida';end if;
 select coalesce(canonical_album_id,id) into target from public.albums where id=p_album;
 if not found then raise exception 'El release no existe';end if;
 if exists(select 1 from public.reviews r join public.albums a on a.id=r.album_id where lower(r.reviewer_email)=email and coalesce(a.canonical_album_id,a.id)=target) then return jsonb_build_object('status','preserved');end if;
 if exists(select 1 from public.rym_reviews where user_id=uid and album_id=target and id<>p_review) then return jsonb_build_object('status','duplicate');end if;
 update public.rym_reviews set album_id=target where id=p_review and user_id=uid;
 return jsonb_build_object('status','linked');
end $$;
revoke all on function public.musiclub_link_rym_review(uuid,uuid) from public,anon;
grant execute on function public.musiclub_link_rym_review(uuid,uuid) to authenticated;
