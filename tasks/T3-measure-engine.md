# T3: Measure engine (pure TypeScript + tests)

**Owns:** `src/lib/measure/**`. **Depends on:** T0. No React, no DOM, no Supabase.

## Goal
Pure, well-tested geometry that turns tapped canvas points into real-world measurements.

## Implement (API frozen in `PROJECT.md`)
- `calibrate(a, b, realMm)`: `pxPerMm = dist(a,b) / realMm`. Throw on zero-length or non-positive `realMm`.
- `distanceMm(a, b, cal)`.
- `angleDeg(a, vertex, c)`: 0..180, robust to zero-length arms (throw or return NaN; document it).
- `polygonAreaMm2(pts, cal)`: shoelace formula, absolute value, convert px² to mm² by `pxPerMm²`. Needs 3+ points.
- `perimeterMm(pts, cal)`: closed polygon.
- `REFERENCE_OBJECTS`: credit card (85.6 mm wide), A4 sheet (210 mm), US letter (215.9 mm), a 1-euro coin (23.25 mm), a US quarter (24.26 mm).
- Helpers: `mmToCm`, `mm2ToCm2`, `formatMeasure(value, unit)` for display.

## Tests (Vitest, `src/lib/measure/*.test.ts`)
Known cases: 3-4-5 triangle, a 90° angle, a unit square area, a rotated square (same area), a calibration round trip, degenerate inputs.

## Done when
`npm test` passes and the exported names match `PROJECT.md` exactly (T4 and T5 import them).
