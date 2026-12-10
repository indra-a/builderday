import { describe, expect, it } from 'vitest';
import { formatFactor, guessSentence, logDomain, logPosition, maxRangeScore, rangeWidth } from './present';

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

describe('helpers', () => {
  it('range width', () => {
    expect(rangeWidth(10, 32)).toBeCloseTo(3.2);
    expect(rangeWidth(0, 5)).toBeNull();
    expect(rangeWidth(5, 1)).toBeNull();
  });
  it('formats factors', () => {
    expect(formatFactor(3.24)).toBe('3.2x');
    expect(formatFactor(48.6)).toBe('49x');
  });
  it('max range score', () => {
    expect(maxRangeScore(10)).toBe(67);
    expect(maxRangeScore(1)).toBe(100);
  });
  it('sentences', () => {
    expect(guessSentence({ low: 1, high: 100, point: 10 }, 32)).toBe('Your best guess was 3.2x too low.');
    expect(guessSentence({ low: 10, high: 1000, point: null }, 10)).toBe('The centre of your range was 10x too high.');
    expect(guessSentence({ low: 1, high: 100, point: 10 }, 10)).toMatch(/almost exactly/);
  });
});
