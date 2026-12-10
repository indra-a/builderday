# MathLens: AR math game for kids

A mobile-first web app where kids point their phone camera at real objects and do hands-on math (length, angle, area) through game missions.

- **Stack:** Next.js (App Router) + TypeScript + Tailwind, Supabase (anonymous auth, Postgres + RLS, Storage), hosted on Vercel.
- **No accounts:** progress is stored in the browser (localStorage); Supabase serves missions and badges (public read-only). Sign-in was removed to keep it simple.
- **Audience:** middle school (about ages 10-13). Playful, bright, short sessions.
- **Supabase project URL:** https://bitkivfjifeaspbvigcz.supabase.co
- **Secrets:** only in `.env.local` (git-ignored) and Vercel env vars. Never commit or print them.

## Scope (MVP)
1. **Kid sign-in:** no email, no PII. Pick a generated nickname + avatar. Supabase **anonymous auth** under the hood.
2. **Measuring:** live camera + canvas overlay. Calibrate scale with a reference object (credit card = 85.6 mm wide), then tap points to measure length, angle, and polygon area/perimeter. No WebXR (iOS Safari lacks it).
3. **Missions:** each mission follows Estimate -> Calibrate -> Measure -> Score. 1-3 stars, XP, levels, badges, worlds that unlock in order.
4. **Persistence:** profile, attempts, and badges in Supabase.

**Out of scope:** teacher/class features, leaderboards, ML object detection, 3D, offline mode, WebXR, payments.

## Worlds & missions
| World | Skill | Example missions |
|---|---|---|
| Ruler Rookie | length, units | "Find something 10 cm long", "Measure your thumb" |
| Guess Master | estimation | estimate first, then measure; closer = more stars |
| Angle Hunter | angles | "Find a 90° corner", "Find an angle under 45°" |
| Shape Builder | area/perimeter | "Find a rectangle with area about 100 cm²" |

Mission `kind`:
- `find`: kid hunts for an object near `target_value`; stars by `|measured - target| / target`.
- `guess`: kid estimates first; stars by `|estimate - measured| / measured`.

## Shared contracts (all sessions MUST follow these)

### Units
The measure engine works in **mm, degrees, mm²**. The game/UI layer converts to cm for display. Missions store `target_value` in the mission's `unit` (`cm`, `deg`, or `cm2`).

### Database schema (owned by T1)
```sql
profiles(id uuid pk references auth.users, nickname text, avatar text,
         xp int default 0, level int default 1, created_at timestamptz default now())
missions(id text pk,              -- slug, e.g. 'ruler-1'
         world text, world_order int, mission_order int,
         title text, description text,
         type text check (type in ('length','angle','area')),
         kind text check (kind in ('find','guess')),
         target_value numeric,    -- null for guess missions
         tolerance_pct numeric,   -- e.g. 10
         unit text check (unit in ('cm','deg','cm2')))
attempts(id uuid pk default gen_random_uuid(), user_id uuid references profiles,
         mission_id text references missions, estimate numeric, measured numeric,
         error_pct numeric, stars int check (stars between 0 and 3),
         snapshot_path text, created_at timestamptz default now())
badges(id text pk, title text, description text, icon text)
user_badges(user_id uuid references profiles, badge_id text references badges,
            earned_at timestamptz default now(), primary key (user_id, badge_id))
```
RLS: kids can read/insert/update only their own `profiles`, `attempts`, `user_badges`. `missions` and `badges` are read-only for everyone. Storage bucket `snapshots` is private, with paths `{user_id}/{attempt_id}.jpg`.

### TypeScript contracts (created by T0 in `src/lib/types.ts`, then treated as frozen)
```ts
export type Point = { x: number; y: number };            // canvas pixels
export type Calibration = { pxPerMm: number };
export type MissionType = 'length' | 'angle' | 'area';
export type MissionKind = 'find' | 'guess';
export type Mission = {
  id: string; world: string; worldOrder: number; missionOrder: number;
  title: string; description: string; type: MissionType; kind: MissionKind;
  targetValue: number | null; tolerancePct: number; unit: 'cm' | 'deg' | 'cm2';
};
export type Profile = { id: string; nickname: string; avatar: string; xp: number; level: number };
export type Attempt = {
  id: string; userId: string; missionId: string; estimate: number | null;
  measured: number; errorPct: number; stars: 0 | 1 | 2 | 3; snapshotPath: string | null;
};
```

### Measure engine API (T3 implements in `src/lib/measure/index.ts`; T4/T5 consume)
```ts
calibrate(a: Point, b: Point, realMm: number): Calibration
distanceMm(a: Point, b: Point, cal: Calibration): number
angleDeg(a: Point, vertex: Point, c: Point): number            // 0..180
polygonAreaMm2(pts: Point[], cal: Calibration): number          // shoelace
perimeterMm(pts: Point[], cal: Calibration): number
REFERENCE_OBJECTS: { id: string; label: string; widthMm: number }[]   // credit card 85.6, A4 210, ...
```

### Camera/canvas component API (T4 implements; T5 consumes)
```tsx
<MeasureStage
  mode="calibrate" | "length" | "angle" | "area"
  calibration={Calibration | null}
  onCalibrated={(cal: Calibration) => void}
  onResult={(value: number /* mm | deg | mm2 */, snapshot: Blob | null) => void}
/>
```

### Game logic API (T5 implements in `src/lib/game/`)
```ts
scoreAttempt(mission: Mission, measuredDisplayUnits: number, estimate: number | null)
  : { errorPct: number; stars: 0 | 1 | 2 | 3 }
// stars: err <= tol/2 -> 3, err <= tol -> 2, err <= 2*tol -> 1, else 0
xpForAttempt(stars): number      // 5 + stars * 10
levelForXp(xp): number           // floor(xp / 100) + 1
```

## Repo layout & file ownership
Each task owns its paths. **Do not edit files outside your task's paths** (except adding dependencies to `package.json`, and adding a line to a shared barrel file if told to). If you need a change elsewhere, write it in `tasks/NOTES.md` under your task ID.

```
src/lib/types.ts            T0 (frozen after T0)
src/lib/supabase/**         T2
src/lib/measure/**          T3
src/lib/game/**             T5
src/components/camera/**    T4
src/components/auth/**      T2
src/components/ui/**        T6
src/app/(auth)/**           T2
src/app/page.tsx, src/app/worlds/**, src/app/badges/**   T6
src/app/mission/**          T5
supabase/**                 T1
vercel.json, README deploy  T7
```

## Task plan
| ID | Task | Depends on | Can run in parallel with |
|---|---|---|---|
| T0 | Scaffold + contracts + skeleton | none | none (do this first) |
| T1 | Supabase schema, RLS, seed, storage | T0 | T2, T3, T4, T6 |
| T2 | Kid sign-in (anonymous auth, nickname/avatar) | T0 | T1, T3, T4, T6 |
| T3 | Measure engine (pure TS + tests) | T0 | T1, T2, T4, T6 |
| T4 | Camera + canvas `MeasureStage` | T0 (codes against T3 API; stub until merged) | T1, T2, T3, T6 |
| T6 | Design system, home, world map, badges UI | T0 | T1, T2, T3, T4 |
| T5 | Mission flow, scoring, persistence | T1, T2, T3, T4 merged | T6 |
| T7 | Vercel deploy + final QA | everything | none |

### Running sessions in parallel
Run T0 first and merge it to `master`. Then give each session its own git worktree and branch so they don't touch the same working tree:
```
git worktree add ../mathlens-t1 -b t1-supabase
git worktree add ../mathlens-t2 -b t2-auth
git worktree add ../mathlens-t3 -b t3-measure
git worktree add ../mathlens-t4 -b t4-camera
git worktree add ../mathlens-t6 -b t6-ui
```
Start each Claude session in its worktree with: *"Read PROJECT.md and tasks/T<N>-*.md, then do that task."* Copy `.env.local` into each worktree (it is git-ignored). Merge in order T1, T2, T3, T4, T6, then run T5, then T7.

## Conventions
- TypeScript strict; no `any`. Tailwind for styling; mobile-first (design at 390px wide).
- Pure logic goes in `src/lib` with Vitest tests; UI stays thin.
- Commit small and often on your branch. Don't merge to `master` yourself unless told to.
- Never commit `.env*`. Never log secrets.
