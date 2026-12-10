import { describe, expect, it } from 'vitest';
import {
  buildShareText,
  calibration,
  dailyStreak,
  dateKey,
  factorOff,
  formatNumber,
  parseNumber,
  pickDaily,
  pickPractice,
  pointScore,
  rangeScore,
  scoreGuess,
  validateGuess,
  verdictFor,
  type Fact,
  type HistoryEntry,
} from './index';

const fact = (id: string, category: Fact['category']): Fact => ({
  id,
  category,
  question: id,
  unit: 'm',
  answer: 100,
  year: null,
  source: 's',
  context: null,
  difficulty: 2,
});

describe('scoring', () => {
  it('point score halves per 2x', () => {
    expect(pointScore(100, 100)).toBe(100);
    expect(pointScore(200, 100)).toBe(50);
    expect(pointScore(50, 100)).toBe(50);
    expect(pointScore(400, 100)).toBe(25);
    expect(pointScore(0, 100)).toBe(0);
  });
  it('range score is zero on a miss and rewards tight hits', () => {
    expect(rangeScore(10, 50, 100)).toBe(0);
    expect(rangeScore(100, 100, 100)).toBe(100);
    expect(rangeScore(50, 500, 100)).toBe(67);
    expect(rangeScore(1, 1000, 100)).toBe(0);
    expect(rangeScore(90, 110, 100)).toBeGreaterThan(rangeScore(50, 200, 100));
  });
  it('combines range and point', () => {
    const r = scoreGuess({ low: 50, high: 500, point: 200 }, 100);
    expect(r.hit).toBe(true);
    expect(r.total).toBe(Math.round(0.6 * 67 + 0.4 * 50));
    expect(scoreGuess({ low: 50, high: 500, point: null }, 100).total).toBe(67);
    expect(scoreGuess({ low: 1, high: 10, point: 5 }, 100).hit).toBe(false);
  });
  it('validates guesses', () => {
    expect(validateGuess({ low: 1, high: 2, point: null })).toBeNull();
    expect(validateGuess({ low: 0, high: 2, point: null })).not.toBeNull();
    expect(validateGuess({ low: 5, high: 2, point: null })).not.toBeNull();
    expect(validateGuess({ low: 1, high: 2, point: 3 })).not.toBeNull();
    expect(validateGuess({ low: NaN, high: 2, point: null })).not.toBeNull();
  });
  it('factorOff', () => {
    expect(factorOff(300, 100)).toEqual({ factor: 3, direction: 'high' });
    expect(factorOff(25, 100)).toEqual({ factor: 4, direction: 'low' });
    expect(factorOff(100, 100).direction).toBe('exact');
  });
});

describe('format/parse', () => {
  it('formats', () => {
    expect(formatNumber(8_100_000_000)).toBe('8.1 billion');
    expect(formatNumber(1_234_567)).toBe('1.23 million');
    expect(formatNumber(381)).toBe('381');
    expect(formatNumber(12_345)).toBe('12,345');
    expect(formatNumber(0.0123)).toBe('0.012');
  });
  it('parses shorthand', () => {
    expect(parseNumber('1.5m')).toBe(1_500_000);
    expect(parseNumber('2k')).toBe(2000);
    expect(parseNumber('3 million')).toBe(3_000_000);
    expect(parseNumber('1,200')).toBe(1200);
    expect(parseNumber('abc')).toBeNaN();
    expect(parseNumber('')).toBeNaN();
  });
});

describe('daily', () => {
  const cats = ['tech', 'finance', 'history', 'geography', 'science', 'culture', 'everyday'] as const;
  const facts = Array.from({ length: 40 }, (_, i) => fact(`f${i}`, cats[i % cats.length]));
  it('is deterministic and varies by date', () => {
    const a = pickDaily(facts, '2026-12-10').map((f) => f.id);
    expect(pickDaily([...facts].reverse(), '2026-12-10').map((f) => f.id)).toEqual(a);
    expect(pickDaily(facts, '2026-12-11').map((f) => f.id)).not.toEqual(a);
    expect(a).toHaveLength(5);
  });
  it('uses distinct categories when possible', () => {
    const cs = pickDaily(facts, '2026-12-10').map((f) => f.category);
    expect(new Set(cs).size).toBe(5);
  });
  it('handles small pools', () => {
    expect(pickDaily(facts.slice(0, 3), 'x')).toHaveLength(3);
  });
  it('practice avoids seen ids', () => {
    const seen = new Set(facts.slice(0, 30).map((f) => f.id));
    const p = pickPractice(facts, 5, seen, () => 0.3);
    expect(p.every((f) => !seen.has(f.id))).toBe(true);
  });
  it('dateKey is UTC', () => {
    expect(dateKey(new Date('2026-12-10T23:59:59Z'))).toBe('2026-12-10');
  });
});

const entry = (date: string, factId: string, hit: boolean, mode: 'daily' | 'practice' = 'daily'): HistoryEntry => ({
  factId, category: 'tech', low: 1, high: 2, point: null, answer: 1, score: hit ? 60 : 0, hit, date, mode,
});

describe('stats', () => {
  it('verdicts', () => {
    expect(verdictFor(5, 0.2)).toBe('not-enough-data');
    expect(verdictFor(20, 0.4)).toBe('very-overconfident');
    expect(verdictFor(20, 0.7)).toBe('overconfident');
    expect(verdictFor(20, 0.9)).toBe('well-calibrated');
    expect(verdictFor(20, 1)).toBe('too-cautious');
  });
  it('calibration rate', () => {
    const h = [entry('d', 'a', true), entry('d', 'b', false), entry('d', 'c', true), entry('d', 'd', true)];
    const c = calibration(h);
    expect(c.rate).toBe(0.75);
    expect(c.byCategory.tech.n).toBe(4);
  });
  it('daily streak', () => {
    const day = (d: string) => ['a', 'b', 'c', 'd', 'e'].map((id) => entry(d, id, true));
    const h = [...day('2026-12-08'), ...day('2026-12-09'), ...day('2026-12-10')];
    expect(dailyStreak(h, '2026-12-10')).toBe(3);
    expect(dailyStreak(h, '2026-12-11')).toBe(3); // today not played yet
    expect(dailyStreak(h, '2026-12-12')).toBe(0);
    expect(dailyStreak([...day('2026-12-08'), ...day('2026-12-10')], '2026-12-10')).toBe(1);
    expect(dailyStreak([entry('2026-12-10', 'a', true)], '2026-12-10')).toBe(0); // incomplete set
  });
  it('share text', () => {
    const t = buildShareText('2026-12-10', [{ hit: true, score: 80 }, { hit: true, score: 30 }, { hit: false, score: 0 }], 'https://x');
    expect(t).toContain('🟩🟨🟥');
    expect(t).toContain('110/300');
    expect(t).toContain('2/3');
  });
});
