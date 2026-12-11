-- Archiving hides a private pending item; it never deletes its rating or a review.
alter table public.rym_reviews add column archived_at timestamptz;
-- Existing owner-only RLS applies. This grants no access to notes or scores.
grant update(archived_at) on public.rym_reviews to authenticated;
