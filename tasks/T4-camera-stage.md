# T4: Camera + canvas `MeasureStage`

**Owns:** `src/components/camera/**`. **Depends on:** T0 (imports the T3 API; use the stubs until T3 merges, or copy the signatures locally and swap on merge).

## Goal
A reusable component that shows the live rear camera and lets the kid tap points to calibrate and measure.

## Component API (frozen)
```tsx
<MeasureStage
  mode="calibrate" | "length" | "angle" | "area"
  calibration={Calibration | null}
  onCalibrated={(cal) => void}
  onResult={(value /* mm | deg | mm2 */, snapshot /* Blob | null */) => void}
/>
```

## Steps
1. `useCamera` hook: `getUserMedia({ video: { facingMode: { ideal: 'environment' } } })`, handles permission denied, no camera, and stops tracks on unmount. Friendly kid-readable error states.
2. `<video playsInline muted>` fills the screen, with a `<canvas>` overlay on top. Convert pointer coordinates to canvas pixels correctly (devicePixelRatio and object-fit).
3. Interaction:
   - `calibrate`: show a reference-object picker (default credit card). The kid taps the two ends of the object's width; calls `calibrate()` from T3, then `onCalibrated`.
   - `length`: tap 2 points, draw the line plus a live label in cm.
   - `angle`: tap 3 points (middle = vertex), draw the arc and label in degrees.
   - `area`: tap 3+ points, a "Done" button closes the polygon; label shows cm² (and optionally the perimeter).
   - Draggable points for fine adjustment (large 44px+ touch targets), "Undo" and "Reset".
4. "Freeze" button: capture the current frame plus overlay into a `Blob` (JPEG), so measuring happens on a still image (steadier for kids). The snapshot is passed to `onResult`.
5. Build a dev page at `src/components/camera/dev/` or `/dev/camera` (remove or guard it before release) to try each mode without the game.
6. Needs HTTPS or localhost for the camera; note this in a short `README` in the folder. Test on a real phone via the Vercel preview or a local tunnel.

## Done when
All four modes work on a phone browser (iOS Safari and Android Chrome), results are plausible against a real ruler, and `onResult` returns the right units.
