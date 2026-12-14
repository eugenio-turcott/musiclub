-- An intentional read-only public projection, as in v96: its owner resolves
-- attribution privately while callers receive only an already-public profile ID.
-- Do not expose emails or broaden access to the underlying private tables.
begin;
-- Older cached clients used POST upserts for login. Existing profiles can only
-- be edited explicitly (PATCH); an automatic merge must not reset preferences.
create or replace function public.musiclub_guard_profile_merge() returns trigger
language plpgsql set search_path='' as $$
begin
 if current_setting('request.method',true)='POST'
   and position('resolution=merge-duplicates' in lower(coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'prefer'))>0 then
   raise exception 'El perfil ya existe. Usa una actualización explícita para guardar tus cambios.' using errcode='23505';
 end if;
 return new;
end;
$$;
revoke all on function public.musiclub_guard_profile_merge() from public,anon,authenticated;
create trigger musiclub_profile_explicit_update before update on public.profiles
 for each row execute function public.musiclub_guard_profile_merge();
create or replace view public.public_reviews with (security_barrier=true) as
 select r.id,r.album_id,r.reviewer_name,null::text as reviewer_email,r.created_at,
 r.comment,r.track_ratings,r.rating_produccion,r.rating_composicion,r.rating_letras,
 r.rating_originalidad,r.rating_cohesion,r.rating_replay,r.rating_general,r.feeling,
 r.favorite_track,r.reviewer_avatar,r.is_historical,
 (select case when count(*)=1 then min(p.id::text)::uuid else null end
    from public.profiles p where lower(trim(p.email))=lower(trim(r.reviewer_email))) as user_id
 from public.reviews r;
revoke all on public.public_reviews from anon,authenticated;
grant select on public.public_reviews to anon,authenticated;
comment on view public.public_reviews is 'Public review presentation, private contact fields redacted; user_id is the public profile attribution, independent of display name.';
notify pgrst,'reload schema';
commit;
