-- An album and its same-title single are separate releases, with separate reviews.
-- Keep uniqueness within each format; never rename or merge the existing rows.
begin;
set local lock_timeout = '5s';
alter table public.albums drop constraint if exists unique_album_artist;
alter table public.albums add constraint unique_album_artist unique nulls not distinct (album_name,artist_name,release_type);
notify pgrst, 'reload schema';
commit;
