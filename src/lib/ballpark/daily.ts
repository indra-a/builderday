import type { Fact } from './types';

/** UTC date key so everyone in the world gets the same daily set. */
export function dateKey(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10);
}

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: T[], seed: string): T[] {
  const rand = mulberry32(hash(seed));
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Same date + same fact list => same questions, with as many different categories as possible. */
export function pickDaily(facts: Fact[], key: string, n = 5): Fact[] {
  const sorted = [...facts].sort((x, y) => x.id.localeCompare(y.id));
  const shuffled = seededShuffle(sorted, `ballpark:${key}`);
  const picked: Fact[] = [];
  const seen = new Set<string>();
  for (const f of shuffled) {
    if (picked.length >= n) break;
    if (!seen.has(f.category)) {
      seen.add(f.category);
      picked.push(f);
    }
  }
  for (const f of shuffled) {
    if (picked.length >= n) break;
    if (!picked.includes(f)) picked.push(f);
  }
  return picked;
}

/** Random practice questions, avoiding ones already played when possible. */
export function pickPractice(facts: Fact[], n: number, avoidIds: Set<string>, rand: () => number = Math.random): Fact[] {
  const fresh = facts.filter((f) => !avoidIds.has(f.id));
  const pool = fresh.length >= n ? fresh : facts;
  const a = [...pool];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}
