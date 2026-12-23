-- Genre-only, reversible proposals. Public catalog and review tables retain their policies.
create table public.musiclub_genre_audit (
 album_id uuid primary key references public.albums(id) on delete cascade,
 version text not null default '12.13.0',
 before_genres text[] not null,
 identity_snapshot jsonb not null,
 proposed_genres text[] not null default '{}',
 evidence jsonb not null default '[]', flags text[] not null default '{}',
 status text not null default 'queued' check(status in ('queued','processing','verified','review','conflict','unmatched','applied','reverted','stale')),
 confidence integer not null default 0 check(confidence between 0 and 100),
 priority integer not null default 3, attempts integer not null default 0,
 retry_at timestamptz not null default now(), lease_token uuid, lease_until timestamptz,
 checked_at timestamptz, updated_at timestamptz not null default now(), reason text
);
create index musiclub_genre_audit_queue on public.musiclub_genre_audit(status,retry_at,priority);
create table public.musiclub_genre_source_cache (
 key text primary key, data jsonb not null, expires_at timestamptz not null
);
create table public.musiclub_genre_provider_state (
 provider text primary key, next_at timestamptz not null default now()
);
alter table public.musiclub_genre_audit enable row level security;
alter table public.musiclub_genre_source_cache enable row level security;
alter table public.musiclub_genre_provider_state enable row level security;
revoke all on public.musiclub_genre_audit,public.musiclub_genre_source_cache,public.musiclub_genre_provider_state from public,anon,authenticated;
grant select,insert,update,delete on public.musiclub_genre_audit,public.musiclub_genre_source_cache,public.musiclub_genre_provider_state to service_role;

create function public.musiclub_seed_genre_audit() returns integer
language plpgsql security invoker set search_path=public,pg_temp as $$
declare inserted integer;
begin
 insert into public.musiclub_genre_audit(album_id,before_genres,identity_snapshot,flags,priority)
 select id,coalesce(genres,'{}'),jsonb_build_object('title',album_name,'artist',artist_name,'mbid',mbid),case when coalesce(cardinality(genres),0)=0 then array['missing'] when cardinality(genres)=1 then array['single'] else '{}'::text[] end,
 case when coalesce(cardinality(genres),0)=0 then 0 when cardinality(genres)=1 then 2 else 3 end
 from public.albums on conflict(album_id) do nothing;
 get diagnostics inserted=row_count;
 return inserted;
end $$;

create function public.musiclub_claim_genre_audit(p_token uuid,p_limit integer default 2)
returns setof public.musiclub_genre_audit language plpgsql security invoker set search_path=public,pg_temp as $$
begin
 if not pg_try_advisory_xact_lock(12130001) then return; end if;
 -- One source worker at a time across cron requests and administrators.
 if exists(select 1 from public.musiclub_genre_audit where status='processing' and lease_until>now()) then return; end if;
 return query
 with candidates as (
  select album_id from public.musiclub_genre_audit
  where ((status in ('queued','unmatched') and retry_at<=now() and attempts<5) or (status='processing' and lease_until<now()))
  order by priority,attempts,album_id limit greatest(1,least(4,p_limit)) for update skip locked
 ) update public.musiclub_genre_audit a set status='processing',lease_token=p_token,lease_until=now()+interval '4 minutes',attempts=a.attempts+1,updated_at=now()
 from candidates c where a.album_id=c.album_id returning a.*;
end $$;

create function public.musiclub_apply_genre_audit(p_album uuid,p_revert boolean default false) returns boolean
language plpgsql security invoker set search_path=public,pg_temp as $$
declare audit public.musiclub_genre_audit; current_genres text[]; current_identity jsonb;
begin
 select * into audit from public.musiclub_genre_audit where album_id=p_album for update;
 if not found then return false; end if;
 select coalesce(genres,'{}'),jsonb_build_object('title',album_name,'artist',artist_name,'mbid',mbid) into current_genres,current_identity from public.albums where id=p_album for update;
 if p_revert then
  if audit.status<>'applied' or current_genres is distinct from audit.proposed_genres then return false; end if;
  update public.albums set genres=audit.before_genres where id=p_album;
  update public.musiclub_genre_audit set status='reverted',updated_at=now() where album_id=p_album;
 else
  if audit.status<>'verified' or cardinality(audit.proposed_genres)=0 or current_genres is distinct from audit.before_genres or current_identity is distinct from audit.identity_snapshot then return false; end if;
  update public.albums set genres=audit.proposed_genres where id=p_album;
  update public.musiclub_genre_audit set status='applied',updated_at=now() where album_id=p_album;
 end if;
 return true;
end $$;
revoke all on function public.musiclub_seed_genre_audit(),public.musiclub_claim_genre_audit(uuid,integer),public.musiclub_apply_genre_audit(uuid,boolean) from public,anon,authenticated;
grant execute on function public.musiclub_seed_genre_audit(),public.musiclub_claim_genre_audit(uuid,integer),public.musiclub_apply_genre_audit(uuid,boolean) to service_role;

-- Filled classifications are included, as well as the six currently empty ones.
select public.musiclub_seed_genre_audit();
