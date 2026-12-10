# T6: Design system, home, world map, badges

**Owns:** `src/components/ui/**`, `src/app/page.tsx`, `src/app/worlds/**`, `src/app/badges/**`, `src/app/layout.tsx` and `globals.css` styling. **Depends on:** T0. Use **mock data** typed by `src/lib/types.ts` until T1/T2/T5 merge.

## Goal
A bright, game-like, mobile-first UI that makes kids want to tap on things.

## Steps
1. Design tokens in Tailwind (playful palette, rounded-2xl, chunky buttons, large readable font such as Nunito or Baloo via `next/font`). Light theme first.
2. `src/components/ui/`: `Button`, `Card`, `StarRating` (0-3, animatable), `XpBar`, `Badge`, `Avatar`, `WorldCard`, `MissionNode`, `Toast`.
3. `/` redirects to `/worlds`.
4. `/worlds`: a path/map layout of the four worlds, each showing its missions as nodes with stars earned, locked worlds greyed with a lock. Header with avatar, nickname, level, and XP bar. Tapping an unlocked mission goes to `/mission/[id]`.
5. `/badges`: grid of earned and locked badges.
6. Data access goes through a small `src/app/worlds/data.ts` with a `getWorldsView()` function that returns mock data now and is swapped to Supabase later (T5 or T7 wires it).
7. Accessibility: 44px+ touch targets, contrast AA, `prefers-reduced-motion` respected, alt text.

## Done when
`/worlds` and `/badges` look great at 390px wide using mock data, and the UI components are reusable by T2 and T5.
