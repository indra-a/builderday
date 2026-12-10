import type { Point } from '@/lib/types';

export type Size = { width: number; height: number };
export type Box = { left: number; top: number; width: number; height: number };

/** Where a source (video) of size `src` is drawn inside a box of size `box` with object-fit. */
export function fittedRect(box: Size, src: Size, fit: 'contain' | 'cover'): Box {
  const scale =
    fit === 'contain'
      ? Math.min(box.width / src.width, box.height / src.height)
      : Math.max(box.width / src.width, box.height / src.height);
  const width = src.width * scale;
  const height = src.height * scale;
  return { left: (box.width - width) / 2, top: (box.height - height) / 2, width, height };
}

/**
 * Convert a pointer position (client coords) to source pixels (video/canvas intrinsic pixels).
 * `rect` is the element's getBoundingClientRect(). devicePixelRatio does not matter because the
 * canvas bitmap is in source pixels and CSS scaling is handled by the fitted rect.
 */
export function clientToSource(
  client: Point,
  rect: Box,
  src: Size,
  fit: 'contain' | 'cover' = 'contain',
): Point {
  const f = fittedRect({ width: rect.width, height: rect.height }, src, fit);
  return {
    x: ((client.x - rect.left - f.left) / f.width) * src.width,
    y: ((client.y - rect.top - f.top) / f.height) * src.height,
  };
}

/** CSS pixels per source pixel for the fitted display. */
export function displayScale(rect: Size, src: Size, fit: 'contain' | 'cover' = 'contain'): number {
  return fittedRect(rect, src, fit).width / src.width;
}

export function insideSource(p: Point, src: Size): boolean {
  return p.x >= 0 && p.y >= 0 && p.x <= src.width && p.y <= src.height;
}

/** Index of the nearest point within `radius` (same units as the points), or -1. */
export function hitTest(pts: Point[], p: Point, radius: number): number {
  let best = -1;
  let bestD = radius;
  pts.forEach((q, i) => {
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d <= bestD) {
      bestD = d;
      best = i;
    }
  });
  return best;
}

/** Points needed per mode; null = open ended (area). */
export function maxPoints(mode: 'calibrate' | 'length' | 'angle' | 'area'): number | null {
  return mode === 'angle' ? 3 : mode === 'area' ? null : 2;
}
