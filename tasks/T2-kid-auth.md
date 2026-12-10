# T2: Kid sign-in (anonymous auth, nickname, avatar)

**Owns:** `src/lib/supabase/**`, `src/components/auth/**`, `src/app/(auth)/**`, `middleware.ts`. **Depends on:** T0.

## Goal
A kid opens the app, picks a nickname and avatar, and is signed in with no email or typing of personal info.

## Steps
1. `src/lib/supabase/client.ts` (browser) and `server.ts` (server components, via `@supabase/ssr` cookies). Read env `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
2. `middleware.ts`: refresh the session; if there is no session or no profile, redirect to `/welcome`.
3. `/welcome` (in `src/app/(auth)/welcome/`): big friendly screen.
   - Generate 6 random nicknames (Adjective+Animal+number, kid-safe word lists in `src/lib/supabase/names.ts`) with a "shuffle" button. **No free-text names.**
   - Avatar grid of 8-12 emoji or SVG avatars.
   - "Let's go!" calls `supabase.auth.signInAnonymously()`, then inserts a `profiles` row `{ id, nickname, avatar }`, then redirects to `/worlds`.
4. Helper hooks/functions: `getProfile()` (server), `useProfile()` (client), `signOut()` ("switch player").
5. Optional stretch: a 4-digit "save code" to resume on another device. Document the idea only; don't build it unless everything else is done.
6. Vitest tests for the nickname generator (always from the allowed lists, no duplicates in a batch).

## Notes
- The `profiles` table comes from T1. Until it is merged, code against the contract in `PROJECT.md` and mock where needed.
- Kid privacy: store nothing but nickname and avatar. No analytics.

## Done when
A fresh browser lands on `/welcome`, creates a profile, and then reaches `/worlds` with the session persisted across reloads.
