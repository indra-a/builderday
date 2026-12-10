# T7: Vercel deploy + final QA (run LAST)

**Owns:** `vercel.json`, deploy section of `README.md`. **Depends on:** all other tasks merged.

## Steps
1. Confirm the GitHub remote is connected, then push `master`.
2. Link the Vercel project to the repo. Set env vars in Vercel (Production + Preview): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`. **Do not** put `SUPABASE_DB_PASSWORD` in Vercel (migrations only).
3. In Supabase -> Authentication -> URL configuration, add the Vercel production and preview URLs.
4. QA on a real iPhone (Safari) and an Android phone (Chrome): camera permission, calibration with a credit card, one mission per world, sign-in persistence, offline error states.
5. Fix blocking issues only. Write `README.md`: what it is, how to run locally, how to apply migrations, how to deploy, known limitations (measurements are approximate and assume the measured object lies on the same plane as the reference).

## Done when
A public HTTPS URL works end to end on a phone.
