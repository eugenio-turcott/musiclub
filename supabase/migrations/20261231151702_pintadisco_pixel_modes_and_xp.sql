begin;

alter table public.pintudisco_rounds
  drop constraint pintudisco_rounds_mode_check,
  add constraint pintudisco_rounds_mode_check check (
    (ruleset = 1 and mode in ('easy', 'hard'))
    or (ruleset = 2 and mode in ('easy-a', 'easy-b', 'easy-c', 'medium', 'hard'))
    or (ruleset = 3 and mode in ('easy-a', 'easy-b', 'easy-c', 'pixel-a', 'pixel-b', 'pixel-c', 'medium', 'hard'))
  ),
  add column elapsed_seconds int check (elapsed_seconds > 0),
  add column target_seconds int check (target_seconds > 0),
  add column coverage_percent numeric(4,1) check (coverage_percent between 0 and 100),
  add column reward_score smallint check (reward_score between 0 and 100),
  add column original_xp int check (original_xp >= 0);

alter table public.pintudisco_rounds
  drop constraint pintudisco_rounds_check,
  add constraint pintudisco_rounds_check check (
    (score is null and shape is null and color is null and composition is null and completed_at is null)
    or (score is not null and completed_at is not null and (
      (ruleset = 3 and target_seconds is not null and elapsed_seconds is not null and coverage_percent is not null
        and shape is null and color is null and composition is null)
      or ((ruleset < 3 or target_seconds is null) and shape is not null and color is not null and composition is not null)
    ))
  );

alter table public.pintadisco_drawings
  drop constraint pintadisco_drawings_mode_check,
  add constraint pintadisco_drawings_mode_check check (
    mode in ('easy-a', 'easy-b', 'easy-c', 'pixel-a', 'pixel-b', 'pixel-c', 'medium', 'hard')
  );

-- Historic timings are estimated at 125% of the original benchmark.
-- Use the original saved coverage when it exists, otherwise use the historic grade as a proxy.
with prior as (
  select r.id, r.xp, coalesce(d.progress, r.score) as coverage,
    case
      when d.drawing->'regions'->>'count' is not null
        then greatest(90, round((d.drawing->'regions'->>'count')::integer * 2.5)::int)
      else case r.mode when 'easy-a' then 300 when 'easy-b' then 600 when 'easy-c' then 900 else 600 end
    end as target
  from public.pintudisco_rounds r
  left join lateral (
    select x.progress, x.drawing from public.pintadisco_drawings x
    where x.round_id = r.id and x.user_id = r.user_id and x.completed and not x.revising
      and x.revision_grade is null
    order by x.updated_at desc limit 1
  ) d on true
  where r.ruleset < 3 and r.mode in ('easy', 'easy-a', 'easy-b', 'easy-c')
    and r.completed_at is not null and r.original_xp is null
)
update public.pintudisco_rounds r
set original_xp = prior.xp, coverage_percent = prior.coverage, target_seconds = prior.target,
  elapsed_seconds = ceil(prior.target * 1.25)::int,
  reward_score = round(prior.coverage * (.7 + .3 * prior.target / ceil(prior.target * 1.25)))::smallint
from prior where r.id = prior.id;

alter table public.pintudisco_rounds alter column xp set expression as (
  round(((case level when 1 then 500 when 2 then 1000 else 2000 end)
    + case
        when ruleset = 1 then case mode when 'easy' then 1000 else 5000 end
        when mode = 'easy-a' then 250
        when mode = 'easy-b' then 500
        when mode = 'easy-c' then 1000
        when mode in ('pixel-a', 'pixel-b', 'pixel-c') then 3000
        when mode = 'medium' then case when ruleset = 2 then 3000 else 6000 end
        else case when ruleset = 2 then 6000 else 10000 end
      end) * coalesce(reward_score, score) / 100.0)
);

create or replace view public.pintadisco_museum_drawings with (security_invoker = true) as
  select d.id, d.album_id, d.title, d.artist, d.mode, p.name as member, d.preview, d.published_at,
    coalesce((d.revision_grade->>'total')::smallint, r.score) as score, r.ruleset
  from public.pintadisco_drawings d
  join public.pintudisco_rounds r on r.id = d.round_id and r.user_id = d.user_id
  left join public.public_profiles p on p.id = d.user_id
  where d.published_at is not null and d.completed and r.completed_at is not null;

commit;
