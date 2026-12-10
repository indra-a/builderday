# T5: Mission flow, scoring, persistence

**Owns:** `src/lib/game/**`, `src/app/mission/**`. **Depends on:** T1, T2, T3, T4 merged into `master` (rebase your branch first).

## Goal
A kid can play a mission end to end and see results saved.

## Steps
1. `src/lib/game/index.ts`: implement `scoreAttempt`, `xpForAttempt`, `levelForXp` per `PROJECT.md`, plus `evaluateBadges(profile, attempts)` returning newly earned badge ids. Vitest tests for all of it, including edge cases (target 0, no estimate).
2. `src/lib/game/missions.ts`: fetch missions (grouped by world, with an unlocked/locked state: a world unlocks when the previous world has at least N stars total or all missions are attempted).
3. `/mission/[id]` page as a step state machine:
   1. **Brief:** show title, description, and a kid-friendly goal.
   2. **Estimate** (only for `guess` missions, and optional "guess first" bonus for `find`): number input or slider in the mission's unit.
   3. **Calibrate:** `<MeasureStage mode="calibrate">`. Remember the calibration for the session (state or sessionStorage) so later missions skip this.
   4. **Measure:** `<MeasureStage mode={mission.type}>`.
   5. **Result:** animated stars, error %, XP gained, new badges, "Next mission" and "Try again".
4. Persistence: insert the `attempts` row, upload the snapshot to Storage `snapshots/{user_id}/{attempt_id}.jpg` (best effort; a failure must not lose the attempt), update `profiles.xp/level`, insert `user_badges`.
5. Convert units between the engine (mm, deg, mm²) and the mission unit (cm, deg, cm²) in one place only.

## Done when
A new kid can finish a mission from each of the four worlds, and the Supabase rows (attempts, xp, badges) are correct.
