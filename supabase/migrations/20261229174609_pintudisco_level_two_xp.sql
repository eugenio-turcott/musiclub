begin;

alter table public.pintudisco_rounds
  alter column xp set expression as (
    ((case level when 1 then 500 when 2 then 1000 else 2000 end)
    + (case mode when 'easy' then 1000 else 5000 end)) * score / 100
  );

commit;
