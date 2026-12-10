import { describe, expect, it } from 'vitest';
import {
  buildShareText,
  countValue,
  easeOutCubic,
  formatFactor,
  logDomain,
  logPosition,
  scoreTone,
  verdictLine,
} from './present';

describe('log scale', () => {
  it('maps domain edges to 0 and 1 and is monotonic', () => {
    const d = logDomain([10, 1000]);
    expect(d.min).toBeLessThan(10);
    expect(d.max).toBeGreaterThan(1000);
    expect(logPosition(d.min, d)).toBeCloseTo(0);
    expect(logPosition(d.max, d)).toBeCloseTo(1);
    expect(logPosition(10, d)).toBeLessThan(logPosition(100, d));
    expect(logPosition(100, d)).toBeLessThan(logPosition(1000, d));
  });
  it('puts the geometric mean in the middle', () => {
    const d = logDomain([10, 1000], 0);
    expect(logPosition(100, d)).toBeCloseTo(0.5);
  });
  it('clamps and handles degenerate input', () => {
    const d = logDomain([5, 5]);
    expect(d.max).toBeGreaterThan(d.min);
    expect(logPosition(1e9, d)).toBe(1);
    expect(logPosition(-1, d)).toBe(0);
    expect(logDomain([])).toEqual({ min: 1, max: 10 });
  });
});

describe('verdict', () => {
  it('formats factors', () => {
    expect(formatFactor(3.24)).toBe('3.2x');
    expect(formatFactor(48.6)).toBe('49x');
  });
  it('words the verdict', () => {
    expect(verdictLine(10, 23)).toBe('2.3x too low.');
    expect(verdictLine(500, 100)).toBe('5x too high.');
    expect(verdictLine(100, 100)).toBe('Spot on.');
    expect(verdictLine(102, 100)).toBe('Spot on.');
    expect(verdictLine(1, 100)).toBe('100x too low.');
  });
});

describe('count-up', () => {
  it('eases out from 0 to 1', () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5);
    expect(easeOutCubic(2)).toBe(1);
  });
  it('lands exactly on target', () => {
    expect(countValue(342, 0, 1200)).toBe(0);
    expect(countValue(342, 600, 1200)).toBeGreaterThan(171);
    expect(countValue(342, 1200, 1200)).toBe(342);
    expect(countValue(342, 5000, 1200)).toBe(342);
    expect(countValue(7, 10, 0)).toBe(7);
  });
});

describe('share', () => {
  it('tones', () => {
    expect(scoreTone(90)).toBe('good');
    expect(scoreTone(50)).toBe('ok');
    expect(scoreTone(10)).toBe('miss');
  });
  it('builds text', () => {
    expect(buildShareText('2026-01-02', [90, 50, 10], 'https://x.y')).toBe(
      'Ballpark 2026-01-02\n🟩🟨🟥\n150/300\nhttps://x.y',
    );
  });
});
