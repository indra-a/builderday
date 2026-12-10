# T0: Scaffold, contracts, skeleton (run FIRST, alone)

**Goal:** a runnable Next.js app with the folder skeleton and frozen contracts so T1-T6 can work in parallel without conflicts.

**Owns:** repo root config, `src/lib/types.ts`, skeleton files.

## Steps
1. The folder name `BuilderDay` has capitals, so `create-next-app` refuses it. Scaffold in a temp folder named `mathlens` (use the session scratchpad), then copy everything except `.git` into `D:\BuilderDay` and set `"name": "mathlens"` in `package.json`. Keep the existing `.gitignore` entries (`.env*`, etc.).
2. Next.js App Router, TypeScript, Tailwind, ESLint, `src/` dir, alias `@/*`.
3. Install: `@supabase/supabase-js @supabase/ssr`, dev: `vitest`. Add `npm test` script (`vitest run`).
4. Create `src/lib/types.ts` exactly as in `PROJECT.md` (Contracts).
5. Create stub files with the signatures from `PROJECT.md` that throw `new Error('not implemented')`:
   - `src/lib/measure/index.ts` (T3 fills in)
   - `src/lib/game/index.ts` (T5 fills in)
   - `src/components/camera/MeasureStage.tsx` (T4 fills in; renders a placeholder)
6. Create empty route placeholders: `src/app/worlds/page.tsx`, `src/app/badges/page.tsx`, `src/app/mission/[id]/page.tsx`, `src/app/(auth)/welcome/page.tsx`.
7. `.env.example` with `NEXT_PUBLIC_SUPABASE_URL=`, `NEXT_PUBLIC_SUPABASE_ANON_KEY=`, `SUPABASE_DB_PASSWORD=`. The real `.env.local` already exists and is git-ignored; do not read it aloud.
8. `npm run build` and `npm test` must pass. Commit to `master` ("scaffold").

## Done when
Build passes, skeleton committed, `git worktree add` works for the other tasks.
