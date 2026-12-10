// Supabase reads/writes. Everything fails soft so the game still works offline.
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Category, Fact, Guess } from './types';

type FactRow = {
  id: string;
  category: Category;
  question: string;
  unit: string;
  answer: number | string;
  year: number | null;
  source: string;
  context: string | null;
  difficulty: number;
};

export function rowToFact(r: FactRow): Fact {
  return {
    id: r.id,
    category: r.category,
    question: r.question,
    unit: r.unit,
    answer: Number(r.answer),
    year: r.year,
    source: r.source,
    context: r.context,
    difficulty: (r.difficulty >= 1 && r.difficulty <= 3 ? r.difficulty : 2) as 1 | 2 | 3,
  };
}

export async function fetchFacts(supabase: SupabaseClient | null): Promise<Fact[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('facts').select('*').order('id');
  if (error || !data) return [];
  return (data as FactRow[]).map(rowToFact);
}

export type CrowdStats = {
  n: number;
  medianPoint: number | null;
  medianLow: number | null;
  medianHigh: number | null;
  pctHit: number | null;
  pctBeaten: number | null;
};

export async function submitGuess(
  supabase: SupabaseClient | null,
  p: { factId: string; deviceId: string; guess: Guess; score: number; hit: boolean },
): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('guesses').insert({
    fact_id: p.factId,
    device_id: p.deviceId,
    low: p.guess.low,
    high: p.guess.high,
    point: p.guess.point,
    score: p.score,
    hit: p.hit,
  });
  return !error;
}

type CrowdRow = {
  n: number;
  median_point: number | string | null;
  median_low: number | string | null;
  median_high: number | string | null;
  pct_hit: number | string | null;
  pct_beaten: number | string | null;
};

const num = (v: number | string | null | undefined) => (v === null || v === undefined ? null : Number(v));

export async function fetchCrowdStats(
  supabase: SupabaseClient | null,
  factId: string,
  score: number,
): Promise<CrowdStats | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('fact_crowd_stats', { p_fact_id: factId, p_score: score });
  if (error || !data) return null;
  const row = (Array.isArray(data) ? data[0] : data) as CrowdRow | undefined;
  if (!row) return null;
  return {
    n: Number(row.n),
    medianPoint: num(row.median_point),
    medianLow: num(row.median_low),
    medianHigh: num(row.median_high),
    pctHit: num(row.pct_hit),
    pctBeaten: num(row.pct_beaten),
  };
}
