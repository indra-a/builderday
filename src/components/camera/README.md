# camera / MeasureStage

`<MeasureStage mode calibration onCalibrated onResult />` (API in PROJECT.md).

- The camera only works on **HTTPS or localhost**. On a phone use the Vercel preview or a tunnel (e.g. `cloudflared tunnel --url http://localhost:3000`).
- Points are stored in **video pixels** (the canvas bitmap is the video's native size, both use `object-fit: contain`), so calibration and measurements stay consistent regardless of screen size or devicePixelRatio. See `geometry.ts`.
- `Use this` returns the value (mm | deg | mm2) and a JPEG snapshot (frame + overlay). `Freeze` pauses the video so you can fine-tune the points.
- Dev playground: `/dev/camera` (returns 404 in production builds).
