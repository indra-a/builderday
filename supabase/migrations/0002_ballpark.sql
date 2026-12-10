-- Ballpark: facts, anonymous guesses, crowd stats. Idempotent; does not touch the 0001 tables.

create table if not exists public.facts (
  id text primary key,
  category text not null check (category in ('tech','finance','history','geography','science','culture','everyday')),
  question text not null,
  unit text not null,
  answer numeric not null check (answer > 0),
  year int,
  source text not null,
  context text,
  difficulty int not null default 2 check (difficulty between 1 and 3)
);

create table if not exists public.guesses (
  id uuid primary key default gen_random_uuid(),
  fact_id text not null references public.facts(id),
  device_id text not null,
  low numeric not null,
  high numeric not null,
  point numeric,
  score int not null,
  hit boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists guesses_fact_idx on public.guesses(fact_id);

alter table public.facts enable row level security;
alter table public.guesses enable row level security;

drop policy if exists facts_public_read on public.facts;
create policy facts_public_read on public.facts for select to anon, authenticated using (true);

drop policy if exists guesses_insert_any on public.guesses;
create policy guesses_insert_any on public.guesses for insert to anon, authenticated
  with check (low > 0 and high >= low and score between 0 and 100);

create or replace function public.fact_crowd_stats(p_fact_id text, p_score int)
returns table (n int, median_point numeric, median_low numeric, median_high numeric, pct_hit numeric, pct_beaten numeric)
language sql
stable
security definer
set search_path = public
as $$
  with g as (select * from public.guesses where fact_id = p_fact_id),
  agg as (
    select
      count(*)::int as n,
      percentile_cont(0.5) within group (order by point) as median_point,
      percentile_cont(0.5) within group (order by low) as median_low,
      percentile_cont(0.5) within group (order by high) as median_high,
      100.0 * avg(case when hit then 1 else 0 end) as pct_hit,
      100.0 * avg(case when score < p_score then 1 else 0 end) as pct_beaten
    from g
  )
  select
    agg.n,
    case when agg.n >= 5 then agg.median_point end,
    case when agg.n >= 5 then agg.median_low end,
    case when agg.n >= 5 then agg.median_high end,
    case when agg.n >= 5 then agg.pct_hit end,
    case when agg.n >= 5 then agg.pct_beaten end
  from agg;
$$;

revoke all on function public.fact_crowd_stats(text, int) from public;
grant execute on function public.fact_crowd_stats(text, int) to anon, authenticated;

-- Table privileges (RLS still restricts rows)
grant usage on schema public to anon, authenticated;
grant select on public.facts to anon, authenticated;
grant insert on public.guesses to anon, authenticated;
