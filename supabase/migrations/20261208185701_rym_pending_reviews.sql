-- Imported RYM rows are private work-in-progress, including already linked rows.
drop policy if exists rym_history_public_linked on public.rym_reviews;
revoke all on public.public_rym_reviews from public,anon,authenticated;
revoke all on public.rym_reviews from anon;
revoke select(id,user_id,album_id,source_title,source_artist,source_year,rating,review_title,review_text) on public.rym_reviews from anon;

-- Completion is explicit. Its historic origin cannot become fresh activity by editing.
-- Existing reviews retain their original status and their ratings are never rewritten.
alter table public.reviews add column is_historical boolean not null default false;
create function public.musiclub_preserve_rym_review_origin()
returns trigger language plpgsql security invoker set search_path=public,pg_temp as $$
begin
 if TG_OP='UPDATE' then new.is_historical:=old.is_historical;return new;end if;
 new.is_historical:=exists(
  select 1 from public.rym_reviews source join public.albums a on a.id=source.album_id
  join public.albums target on target.id=new.album_id
  where source.user_id=(select auth.uid())
   and lower(new.reviewer_email)=lower(coalesce(auth.jwt()->>'email',''))
   and coalesce(a.canonical_album_id,a.id)=coalesce(target.canonical_album_id,target.id)
 );
 return new;
end $$;
revoke all on function public.musiclub_preserve_rym_review_origin() from public,anon,authenticated;
create trigger musiclub_rym_review_origin before insert or update on public.reviews
 for each row execute function public.musiclub_preserve_rym_review_origin();
create or replace view public.public_reviews as
 select id,album_id,reviewer_name,null::text as reviewer_email,created_at,comment,track_ratings,
 rating_produccion,rating_composicion,rating_letras,rating_originalidad,rating_cohesion,rating_replay,
 rating_general,feeling,favorite_track,reviewer_avatar,is_historical from public.reviews;
