// STUB (T0). T5 implements.
import type { Mission } from '@/lib/types';

const todo = (): never => {
  throw new Error('not implemented');
};

export function scoreAttempt(
  _mission: Mission,
  _measuredDisplayUnits: number,
  _estimate: number | null,
): { errorPct: number; stars: 0 | 1 | 2 | 3 } {
  return todo();
}
export function xpForAttempt(_stars: number): number {
  return todo();
}
export function levelForXp(_xp: number): number {
  return todo();
}
