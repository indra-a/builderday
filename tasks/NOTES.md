# Cross-task notes

## T5 -> T6 (needs a change outside T5's paths)
`src/app/worlds/page.tsx` and `src/app/badges/page.tsx` now read live Supabase data through
`getWorldsView()` / `getBadgesView()`, which use `cookies()`. With Cache Components enabled,
`next build` fails ("uncached or runtime data during prerendering") as soon as
`NEXT_PUBLIC_SUPABASE_ANON_KEY` is set, unless the data access sits inside `<Suspense>`.
Fix: move each page body into an inner async component and export a default page that renders
`<Suspense fallback={...}><Inner /></Suspense>` (same pattern as `src/app/mission/[id]/page.tsx`).
Repro: `NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy npm run build`.
