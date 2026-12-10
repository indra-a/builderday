// STUB (T0). T3 implements. Units: mm, degrees, mm^2.
import type { Calibration, Point } from '@/lib/types';

const todo = (): never => {
  throw new Error('not implemented');
};

export function calibrate(_a: Point, _b: Point, _realMm: number): Calibration {
  return todo();
}
export function distanceMm(_a: Point, _b: Point, _cal: Calibration): number {
  return todo();
}
export function angleDeg(_a: Point, _vertex: Point, _c: Point): number {
  return todo();
}
export function polygonAreaMm2(_pts: Point[], _cal: Calibration): number {
  return todo();
}
export function perimeterMm(_pts: Point[], _cal: Calibration): number {
  return todo();
}
export const REFERENCE_OBJECTS: { id: string; label: string; widthMm: number }[] = [
  { id: 'credit-card', label: 'Credit card', widthMm: 85.6 },
];
