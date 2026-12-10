import type { HistoryEntry } from './types';

export type Verdict = 'not-enough-data' | 'very-overconfident' | 'overconfident' | 'well-calibrated' | 'too-cautious';

export type Calibration = {
  n: number;
  hits: number;
  rate: number; // 0..1
  verdict: Verdict;
  byCategory: Record<string, { n: number; rate: number }>;
};

export const MIN_QUESTIONS_FOR_VERDICT = 10;

export function verdictFor(n: number, rate: number): Verdict {
  if (n < MIN_QUESTIONS_FOR_VERDICT) return 'not-enough-data';
  if (rate < 0.5) return 'very-overconfident';
  if (rate < 0.8) return 'overconfident';
  if (rate <= 0.97) return 'well-calibrated';
  return 'too-cautious';
}

export function calibration(history: HistoryEntry[]): Calibration {
  const n = history.length;
  const hits = history.filter((h) => h.hit).length;
  const rate = n === 0 ? 0 : hits / n;
  const cat: Record<string, { n: number; hits: number }> = {};
  for (const h of history) {
    const c = (cat[h.category] ??= { n: 0, hits: 0 });
    c.n += 1;
    if (h.hit) c.hits += 1;
  }
  const byCategory: Calibration['byCategory'] = {};
  for (const [k, v] of Object.entries(cat)) byCategory[k] = { n: v.n, rate: v.hits / v.n };
  return { n, hits, rate, verdict: verdictFor(n, rate), byCategory };
}

export function averageScore(history: HistoryEntry[]): number {
  if (history.length === 0) return 0;
  return Math.round(history.reduce((s, h) => s + h.score, 0) / history.length);
}

function prevDay(key: string): string {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

export const DAILY_SIZE = 5;

export function dailyDone(history: HistoryEntry[], key: string): HistoryEntry[] {
  return history.filter((h) => h.mode === 'daily' && h.date === key);
}

/** Consecutive days with a completed daily set, counting back from today (or yesterday if today isn't done yet). */
export function dailyStreak(history: HistoryEntry[], today: string): number {
  const done = new Set<string>();
  const counts: Record<string, Set<string>> = {};
  for (const h of history) {
    if (h.mode !== 'daily') continue;
    (counts[h.date] ??= new Set()).add(h.factId);
  }
  for (const [d, ids] of Object.entries(counts)) if (ids.size >= DAILY_SIZE) done.add(d);
  let day = done.has(today) ? today : prevDay(today);
  let streak = 0;
  while (done.has(day)) {
    streak += 1;
    day = prevDay(day);
  }
  return streak;
}

export function buildShareText(key: string, results: { hit: boolean; score: number }[], url: string): string {
  const total = results.reduce((s, r) => s + r.score, 0);
  const squares = results.map((r) => (r.score >= 70 ? '🟩' : r.hit ? '🟨' : '🟥')).join('');
  const hits = results.filter((r) => r.hit).length;
  return `Ballpark ${key}\n${squares}\n${total}/${results.length * 100} · ${hits}/${results.length} ranges hit\n${url}`;
}
