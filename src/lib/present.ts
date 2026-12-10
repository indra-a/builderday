// Pure presentation helpers (no React) so they can be unit-tested.
import { factorOff } from './ballpark/score';

export type LogDomain = { min: number; max: number };

/** A log-scale domain that contains every positive value, with padding on both sides. */
export function logDomain(values: number[], padFraction = 0.12): LogDomain {
  const v = values.filter((x) => Number.isFinite(x) && x > 0);
  if (v.length === 0) return { min: 1, max: 10 };
  let lo = Math.log10(Math.min(...v));
  let hi = Math.log10(Math.max(...v));
  if (hi - lo < 0.3) {
    const mid = (hi + lo) / 2;
    lo = mid - 0.15;
    hi = mid + 0.15;
  }
  const pad = (hi - lo) * padFraction;
  return { min: Math.pow(10, lo - pad), max: Math.pow(10, hi + pad) };
}

/** Position of a value on a log scale, 0..1 (clamped). */
export function logPosition(value: number, d: LogDomain): number {
  if (!(value > 0)) return 0;
  const t = (Math.log10(value) - Math.log10(d.min)) / (Math.log10(d.max) - Math.log10(d.min));
  return Math.min(1, Math.max(0, t));
}

export function formatFactor(f: number): string {
  if (!Number.isFinite(f)) return '-';
  return f >= 10 ? `${Math.round(f)}x` : `${(Math.round(f * 10) / 10).toFixed(1)}x`;
}

/** "Spot on." / "2.3x too low." / "5x too high." */
export function verdictLine(guess: number, answer: number): string {
  const { factor, direction } = factorOff(guess, answer);
  if (direction === 'exact' || factor < 1.05) return 'Spot on.';
  const f = formatFactor(factor);
  return `${f.replace('.0x', 'x')} too ${direction}.`;
}

export function easeOutCubic(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - c, 3);
}

/** Value of a count-up from 0 to target after `elapsed` ms of `duration` ms. Ends exactly on target. */
export function countValue(target: number, elapsed: number, duration: number): number {
  if (duration <= 0 || elapsed >= duration) return target;
  return target * easeOutCubic(elapsed / duration);
}

export type Tone = 'good' | 'ok' | 'miss';

export function scoreTone(score: number): Tone {
  return score >= 70 ? 'good' : score >= 40 ? 'ok' : 'miss';
}

const SHARE_SQUARE: Record<Tone, string> = { good: '🟩', ok: '🟨', miss: '🟥' };

export function buildShareText(key: string, scores: number[], url: string): string {
  const total = scores.reduce((s, x) => s + x, 0);
  const squares = scores.map((s) => SHARE_SQUARE[scoreTone(s)]).join('');
  return `Ballpark ${key}\n${squares}\n${total}/${scores.length * 100}\n${url}`;
}
