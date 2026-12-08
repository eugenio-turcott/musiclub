-- Administrative RYM operations stay server-only; member RLS is unchanged.
alter table public.rym_imports add column prepared_by uuid references auth.users(id) on delete set null;
revoke insert on public.rym_imports from authenticated;
grant insert(user_id,file_hash,entries,ignored_count) on public.rym_imports to authenticated;
create table public.rym_admin_actions (
 id uuid primary key default gen_random_uuid(),
 actor_id uuid references auth.users(id) on delete set null,
 target_id uuid not null references auth.users(id) on delete cascade,
 batch_id uuid references public.rym_imports(id) on delete set null,
 review_id uuid references public.rym_reviews(id) on delete set null,
 action text not null check(action in ('confirm','link')),
 result jsonb not null,
 created_at timestamptz not null default now()
);
alter table public.rym_admin_actions enable row level security;
revoke all on public.rym_admin_actions from public,anon,authenticated;
grant select,insert on public.rym_admin_actions to service_role;
grant select,insert,update on public.rym_imports,public.rym_reviews to service_role;
create index rym_admin_actions_target_idx on public.rym_admin_actions(target_id,created_at desc);
create index rym_admin_actions_actor_idx on public.rym_admin_actions(actor_id);
create index rym_admin_actions_batch_idx on public.rym_admin_actions(batch_id);
create index rym_admin_actions_review_idx on public.rym_admin_actions(review_id);
create index rym_imports_prepared_by_idx on public.rym_imports(prepared_by) where prepared_by is not null;

create function public.musiclub_admin_confirm_rym_import(p_batch uuid,p_choices jsonb,p_target uuid,p_target_email text,p_actor uuid)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare
 uid uuid:=p_target; email text:=lower(coalesce(p_target_email,''));
 batch public.rym_imports%rowtype; entry jsonb; choice jsonb; target uuid; inserted uuid;
 imported integer:=0; linked integer:=0; pending integer:=0; preserved integer:=0; duplicates integer:=0; skipped integer:=0; answer jsonb;
begin
 if current_user<>'service_role' or p_actor is null then raise exception 'Operación sólo disponible desde el servidor';end if;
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
 insert into public.rym_admin_actions(actor_id,target_id,batch_id,action,result) values(p_actor,uid,batch.id,'confirm',answer);
 return answer;
end $$;
revoke all on function public.musiclub_admin_confirm_rym_import(uuid,jsonb,uuid,text,uuid) from public,anon,authenticated;
grant execute on function public.musiclub_admin_confirm_rym_import(uuid,jsonb,uuid,text,uuid) to service_role;

create function public.musiclub_admin_link_rym_review(p_review uuid,p_album uuid,p_target uuid,p_target_email text,p_actor uuid)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare uid uuid:=p_target; email text:=lower(coalesce(p_target_email,'')); target uuid; row_id uuid;
begin
 if current_user<>'service_role' or p_actor is null then raise exception 'Operación sólo disponible desde el servidor';end if;
 if uid is null or email='' then raise exception 'Inicia sesión';end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
 select id into row_id from public.rym_reviews where id=p_review and user_id=uid for update;
 if not found then raise exception 'Valoración no permitida';end if;
 select coalesce(canonical_album_id,id) into target from public.albums where id=p_album;
 if not found then raise exception 'El release no existe';end if;
 if exists(select 1 from public.reviews r join public.albums a on a.id=r.album_id where lower(r.reviewer_email)=email and coalesce(a.canonical_album_id,a.id)=target) then return jsonb_build_object('status','preserved');end if;
 if exists(select 1 from public.rym_reviews where user_id=uid and album_id=target and id<>p_review) then return jsonb_build_object('status','duplicate');end if;
 update public.rym_reviews set album_id=target where id=p_review and user_id=uid;
 insert into public.rym_admin_actions(actor_id,target_id,review_id,action,result) values(p_actor,uid,p_review,'link',jsonb_build_object('status','linked','album_id',target));
 return jsonb_build_object('status','linked');
end $$;
revoke all on function public.musiclub_admin_link_rym_review(uuid,uuid,uuid,text,uuid) from public,anon,authenticated;
grant execute on function public.musiclub_admin_link_rym_review(uuid,uuid,uuid,text,uuid) to service_role;
