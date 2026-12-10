-- MathLens initial schema, RLS and storage.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text,
  avatar text,
  xp int not null default 0,
  level int not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.missions (
  id text primary key,
  world text not null,
  world_order int not null,
  mission_order int not null,
  title text not null,
  description text not null,
  type text not null check (type in ('length','angle','area')),
  kind text not null check (kind in ('find','guess')),
  target_value numeric,
  tolerance_pct numeric not null default 10,
  unit text not null check (unit in ('cm','deg','cm2'))
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mission_id text not null references public.missions(id),
  estimate numeric,
  measured numeric,
  error_pct numeric,
  stars int not null check (stars between 0 and 3),
  snapshot_path text,
  created_at timestamptz not null default now()
);
create index if not exists attempts_user_idx on public.attempts(user_id, created_at desc);

create table if not exists public.badges (
  id text primary key,
  title text not null,
  description text not null,
  icon text
);

create table if not exists public.user_badges (
  user_id uuid not null references public.profiles(id) on delete cascade,
  badge_id text not null references public.badges(id),
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

-- RLS
alter table public.profiles enable row level security;
alter table public.missions enable row level security;
alter table public.attempts enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;

drop policy if exists profiles_select_own on public.profiles;
drop policy if exists profiles_insert_own on public.profiles;
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_select_own on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy profiles_insert_own on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy profiles_update_own on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists attempts_select_own on public.attempts;
drop policy if exists attempts_insert_own on public.attempts;
drop policy if exists attempts_update_own on public.attempts;
create policy attempts_select_own on public.attempts for select to authenticated using (user_id = (select auth.uid()));
create policy attempts_insert_own on public.attempts for insert to authenticated with check (user_id = (select auth.uid()));
create policy attempts_update_own on public.attempts for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists user_badges_select_own on public.user_badges;
drop policy if exists user_badges_insert_own on public.user_badges;
drop policy if exists user_badges_update_own on public.user_badges;
create policy user_badges_select_own on public.user_badges for select to authenticated using (user_id = (select auth.uid()));
create policy user_badges_insert_own on public.user_badges for insert to authenticated with check (user_id = (select auth.uid()));
create policy user_badges_update_own on public.user_badges for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists missions_public_read on public.missions;
drop policy if exists badges_public_read on public.badges;
create policy missions_public_read on public.missions for select to anon, authenticated using (true);
create policy badges_public_read on public.badges for select to anon, authenticated using (true);

-- Storage: private bucket, paths {user_id}/{attempt_id}.jpg
insert into storage.buckets (id, name, public)
values ('snapshots', 'snapshots', false)
on conflict (id) do update set public = false;

drop policy if exists snapshots_select_own on storage.objects;
drop policy if exists snapshots_insert_own on storage.objects;
drop policy if exists snapshots_update_own on storage.objects;
drop policy if exists snapshots_delete_own on storage.objects;
create policy snapshots_select_own on storage.objects for select to authenticated
  using (bucket_id = 'snapshots' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy snapshots_insert_own on storage.objects for insert to authenticated
  with check (bucket_id = 'snapshots' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy snapshots_update_own on storage.objects for update to authenticated
  using (bucket_id = 'snapshots' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'snapshots' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy snapshots_delete_own on storage.objects for delete to authenticated
  using (bucket_id = 'snapshots' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Table privileges (RLS still restricts rows)
grant usage on schema public to anon, authenticated;
grant select on public.missions, public.badges to anon, authenticated;
grant select, insert, update on public.profiles, public.attempts, public.user_badges to authenticated;
