begin;

alter table public.pintudisco_rounds
  drop constraint pintudisco_rounds_mode_check,
  add constraint pintudisco_rounds_mode_check check (
    (ruleset = 1 and mode in ('easy', 'hard'))
    or (ruleset = 2 and mode in ('easy-a', 'easy-b', 'easy-c', 'medium', 'hard'))
    or (ruleset in (3, 4) and mode in ('easy-a', 'easy-b', 'easy-c', 'pixel-a', 'pixel-b', 'pixel-c', 'medium', 'hard'))
  ),
  drop constraint pintudisco_rounds_check,
  add constraint pintudisco_rounds_check check (
    (score is null and shape is null and color is null and composition is null and completed_at is null)
    or (score is not null and completed_at is not null and (
      (ruleset in (3, 4) and target_seconds is not null and elapsed_seconds is not null and coverage_percent is not null
        and shape is null and color is null and composition is null)
      or ((ruleset < 3 or target_seconds is null) and shape is not null and color is not null and composition is not null)
    ))
  );

-- Historical rounds use their original award, including v3 Pixel Art.
alter table public.pintudisco_rounds alter column xp set expression as (
  round(((case level when 1 then 500 when 2 then 1000 else 2000 end)
    + case
        when ruleset = 1 then case mode when 'easy' then 1000 else 5000 end
        when mode = 'easy-a' then 250
        when mode = 'easy-b' then 500
        when mode = 'easy-c' then 1000
        when mode = 'pixel-a' and ruleset = 4 then 1500
        when mode = 'pixel-b' and ruleset = 4 then 2000
        when mode in ('pixel-a', 'pixel-b', 'pixel-c') then 3000
        when mode = 'medium' then case when ruleset = 2 then 3000 else 6000 end
        else case when ruleset = 2 then 6000 else 10000 end
      end) * coalesce(reward_score, score) / 100.0)
);

commit;
