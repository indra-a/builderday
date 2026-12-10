// Pure presentation helpers (no React) so they can be unit-tested.
import { factorOff, rangeCentre } from './ballpark';
import type { Category, Guess, Verdict } from './ballpark';

export const CATEGORY_LABEL: Record<Category, string> = {
  tech: 'Tech',
  finance: 'Money',
  history: 'History',
  geography: 'Geography',
  science: 'Science',
  culture: 'Culture',
  everyday: 'Everyday',
};

export function categoryLabel(c: string): string {
  return (CATEGORY_LABEL as Record<string, string>)[c] ?? c.charAt(0).toUpperCase() + c.slice(1);
}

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

/** Width of a range as high/low, or null if the inputs are not a usable range. */
export function rangeWidth(low: number, high: number): number | null {
  if (!(low > 0) || !(high >= low) || !Number.isFinite(high)) return null;
  return high / low;
}

export function formatFactor(f: number): string {
  if (!Number.isFinite(f)) return '-';
  return f >= 10 ? `${Math.round(f)}x` : `${(Math.round(f * 10) / 10).toFixed(1)}x`;
}

/** Max range points available for a range of this width, if it hits. */
export function maxRangeScore(width: number): number {
  return Math.round(100 * Math.max(0, 1 - Math.log10(width) / 3));
}

export function widthHint(width: number): string {
  if (width < 1.5) return 'Very tight. Pays well, but easy to miss.';
  if (width < 10) return 'Wider is safer, tighter pays more.';
  if (width < 100) return 'Fairly wide and safe. Tighter would pay more.';
  return 'Very wide. Safe, but it will score little.';
}

/** "Your best guess was 3.2x too low." */
export function guessSentence(g: Guess, answer: number): string {
  const est = g.point ?? rangeCentre(g.low, g.high);
  const subject = g.point !== null ? 'Your best guess' : 'The centre of your range';
  const { factor, direction } = factorOff(est, answer);
  if (direction === 'exact' || factor < 1.05) return `${subject} was almost exactly right.`;
  return `${subject} was ${formatFactor(factor)} too ${direction}.`;
}

export function verdictText(v: Verdict, ratePct: number): string {
  switch (v) {
    case 'very-overconfident':
      return `You're very overconfident: your 90% ranges only contain the truth ${ratePct}% of the time. Try making them a lot wider.`;
    case 'overconfident':
      return `You're overconfident: your 90% ranges only contain the truth ${ratePct}% of the time. Try widening them.`;
    case 'well-calibrated':
      return `You're well calibrated: your 90% ranges contain the truth ${ratePct}% of the time. That is rare. Keep tightening carefully.`;
    case 'too-cautious':
      return `You're too cautious: your 90% ranges contain the truth ${ratePct}% of the time. You can afford tighter ranges, which pay more.`;
    default:
      return '';
  }
}
