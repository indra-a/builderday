import type { Guess, ScoreResult } from './types';

/** Points halve for every 2x the guess is off (log scale): exact=100, 2x off=50, 4x off=25. */
export function pointScore(guess: number, answer: number): number {
  if (!(guess > 0) || !(answer > 0)) return 0;
  return Math.round(100 * Math.pow(2, -Math.abs(Math.log2(guess / answer))));
}

/** 0 if the range misses the answer. Otherwise tighter is better: width of 1 order of magnitude = 67, 3 orders = 0. */
export function rangeScore(low: number, high: number, answer: number): number {
  if (!(low > 0) || !(high >= low) || !(answer > 0)) return 0;
  if (answer < low || answer > high) return 0;
  const orders = Math.log10(high / low);
  return Math.round(100 * Math.max(0, 1 - orders / 3));
}

export function validateGuess(g: Guess): string | null {
  if (!Number.isFinite(g.low) || !Number.isFinite(g.high) || !(g.low > 0)) return 'Enter a low number above zero.';
  if (g.high < g.low) return 'Your high number must be at least your low number.';
  if (g.point !== null) {
    if (!Number.isFinite(g.point) || !(g.point > 0)) return 'Your best guess must be above zero.';
    if (g.point < g.low || g.point > g.high) return 'Your best guess must sit inside your range.';
  }
  return null;
}

export function scoreGuess(g: Guess, answer: number): ScoreResult {
  const hit = answer >= g.low && answer <= g.high;
  const range = rangeScore(g.low, g.high, answer);
  const point = g.point === null ? null : pointScore(g.point, answer);
  const total = point === null ? range : Math.round(0.6 * range + 0.4 * point);
  return { hit, rangeScore: range, pointScore: point, total };
}

/** How many times too high/low an estimate was. factor >= 1. */
export function factorOff(estimate: number, answer: number): { factor: number; direction: 'high' | 'low' | 'exact' } {
  if (!(estimate > 0) || !(answer > 0)) return { factor: Infinity, direction: 'low' };
  if (estimate === answer) return { factor: 1, direction: 'exact' };
  return estimate > answer
    ? { factor: estimate / answer, direction: 'high' }
    : { factor: answer / estimate, direction: 'low' };
}

/** Geometric midpoint of a range, used as the "centre" when no best guess was given. */
export function rangeCentre(low: number, high: number): number {
  return Math.sqrt(low * high);
}
