# T1: Supabase schema, RLS, seed, storage

**Owns:** `supabase/**`. **Depends on:** T0.

## Goal
The database described in `PROJECT.md` exists in project `bitkivfjifeaspbvigcz`, secured with RLS, seeded with missions and badges.

## Steps
1. `supabase/migrations/0001_init.sql`: tables `profiles, missions, attempts, badges, user_badges` exactly per the contract. Add an RLS policy set: owner-only read/insert/update on `profiles`, `attempts`, `user_badges`; public read on `missions`, `badges`.
2. Create the private storage bucket `snapshots` with policies so a user only accesses paths starting with their own `auth.uid()`.
3. `supabase/seed.sql`: about 16 missions (4 per world: Ruler Rookie, Guess Master, Angle Hunter, Shape Builder; `world_order` 1-4, `mission_order` 1-4) and about 6 badges (First Measure, Eagle Eye (within 5%), Angle Ace, Shape Master, 3-day streak, Level 5). Use kid-friendly titles and descriptions.
4. Apply the migration. The DB password is in `.env.local` as `SUPABASE_DB_PASSWORD` (do not print it). Options: `npx supabase db push --db-url ...` using the Supabase pooler connection string, or ask the user to paste the SQL into the dashboard SQL editor if the connection fails (the direct host can be IPv6-only).
5. Make sure **Anonymous sign-ins are enabled** (Dashboard -> Authentication -> Providers). Tell the user if you can't verify this.
6. Generate TS types if the CLI allows (`supabase gen types typescript`) into `supabase/types.ts`. Do not touch `src/lib/types.ts`.
7. Write `supabase/README.md` with how to apply and reset.

## Done when
Tables, policies, bucket and seed exist; an anonymous user can insert and read only their own attempt (verify with a quick script or SQL); `missions` is readable by anon.

## Needs from user
The project's **anon key** for `.env.local` (`NEXT_PUBLIC_SUPABASE_ANON_KEY`). Dashboard -> Project Settings -> API.
