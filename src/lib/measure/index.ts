// Measure engine. Units: mm, degrees, mm^2. Pure TS, no DOM.
import type { Calibration, Point } from '@/lib/types';

function distPx(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function assertCal(cal: Calibration): void {
  if (!Number.isFinite(cal.pxPerMm) || cal.pxPerMm <= 0) {
    throw new Error('Invalid calibration: pxPerMm must be positive');
  }
}

/** pxPerMm = pixel distance / real width. Throws on zero-length or non-positive realMm. */
export function calibrate(a: Point, b: Point, realMm: number): Calibration {
  if (!Number.isFinite(realMm) || realMm <= 0) {
    throw new Error('realMm must be a positive number');
  }
  const d = distPx(a, b);
  if (!(d > 0)) throw new Error('Calibration points must be different');
  return { pxPerMm: d / realMm };
}

export function distanceMm(a: Point, b: Point, cal: Calibration): number {
  assertCal(cal);
  return distPx(a, b) / cal.pxPerMm;
}

/** Angle at `vertex` in degrees, 0..180. Returns NaN if either arm has zero length. */
export function angleDeg(a: Point, vertex: Point, c: Point): number {
  const ux = a.x - vertex.x;
  const uy = a.y - vertex.y;
  const vx = c.x - vertex.x;
  const vy = c.y - vertex.y;
  if ((ux === 0 && uy === 0) || (vx === 0 && vy === 0)) return NaN;
  const ang = Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy));
  return (ang * 180) / Math.PI;
}

/** Shoelace area in mm^2. Throws with fewer than 3 points. */
export function polygonAreaMm2(pts: Point[], cal: Calibration): number {
  assertCal(cal);
  if (pts.length < 3) throw new Error('Polygon needs at least 3 points');
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    sum += p.x * q.y - q.x * p.y;
  }
  return Math.abs(sum) / 2 / (cal.pxPerMm * cal.pxPerMm);
}

/** Closed-polygon perimeter in mm. Throws with fewer than 3 points. */
export function perimeterMm(pts: Point[], cal: Calibration): number {
  assertCal(cal);
  if (pts.length < 3) throw new Error('Polygon needs at least 3 points');
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    sum += distPx(pts[i], pts[(i + 1) % pts.length]);
  }
  return sum / cal.pxPerMm;
}

export const REFERENCE_OBJECTS: { id: string; label: string; widthMm: number }[] = [
  { id: 'credit-card', label: 'Credit card', widthMm: 85.6 },
  { id: 'a4', label: 'A4 sheet (short side)', widthMm: 210 },
  { id: 'us-letter', label: 'US letter (short side)', widthMm: 215.9 },
  { id: 'euro-1', label: '1-euro coin', widthMm: 23.25 },
  { id: 'us-quarter', label: 'US quarter', widthMm: 24.26 },
];

export const mmToCm = (mm: number): number => mm / 10;
export const mm2ToCm2 = (mm2: number): number => mm2 / 100;

/** Format an engine value (mm, deg, mm2) for display in the given unit. */
export function formatMeasure(value: number, unit: 'cm' | 'deg' | 'cm2'): string {
  if (!Number.isFinite(value)) return '--';
  switch (unit) {
    case 'cm':
      return `${mmToCm(value).toFixed(1)} cm`;
    case 'deg':
      return `${value.toFixed(0)}°`;
    case 'cm2':
      return `${mm2ToCm2(value).toFixed(1)} cm²`;
  }
}
