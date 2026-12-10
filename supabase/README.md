# Supabase (project bitkivfjifeaspbvigcz)

- `migrations/0001_init.sql`: tables, RLS, grants, private `snapshots` bucket and its policies. Idempotent.
- `seed.sql`: 16 missions (4 worlds) and 6 badges. Idempotent (upserts).
- `migrations/0002_ballpark.sql`: Ballpark tables `facts` and `guesses`, RLS, grants, and `fact_crowd_stats()` (SECURITY DEFINER; stats are null until a fact has 5+ guesses). Idempotent; leaves the 0001 tables alone.
- `seed_ballpark.sql`: 100 facts across 7 categories. Idempotent (upsert on id).
- `types.ts`: hand-written DB types matching the migration.

## Apply
Easiest: Dashboard -> SQL Editor -> paste `migrations/0001_init.sql`, run, then paste `seed.sql`, run.

Or via CLI/pg with the session pooler (the direct host `db.<ref>.supabase.co` is IPv6-only). This project's pooler is `aws-1-ap-southeast-1.pooler.supabase.com:5432`, user `postgres.bitkivfjifeaspbvigcz`, password = `SUPABASE_DB_PASSWORD` from `.env.local`:

```
psql "postgresql://postgres.bitkivfjifeaspbvigcz:<password>@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres" -f supabase/migrations/0001_init.sql -f supabase/seed.sql
```

### Ballpark (0002)
Same connection as above; apply in order:

```
psql "<conn string>" -f supabase/migrations/0002_ballpark.sql -f supabase/seed_ballpark.sql
```

Or with node `pg` (session pooler, ssl rejectUnauthorized false): run the two files with `client.query(fs.readFileSync(file,'utf8'))`. Anon clients can read `facts`, insert (but not read) `guesses`, and call `rpc('fact_crowd_stats')`.

## Reset
Run in the SQL editor (destroys all data), then re-apply:

```sql
drop table if exists public.user_badges, public.attempts, public.badges, public.missions, public.profiles cascade;
delete from storage.objects where bucket_id = 'snapshots';
delete from storage.buckets where id = 'snapshots';
```

## Auth
Anonymous sign-ins must be enabled: Dashboard -> Authentication -> Providers -> Anonymous Sign-Ins. Anonymous users use the `authenticated` role, so the policies apply to them.
