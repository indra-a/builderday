// Mission/attempt/badge reads. Takes a Supabase client so it works on server and browser. Fails soft.
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Mission } from '@/lib/types';
import type { BadgeAttempt, Stars } from './index';

type MissionRow = {
  id: string;
  world: string;
  world_order: number;
  mission_order: number;
  title: string;
  description: string | null;
  type: Mission['type'];
  kind: Mission['kind'];
  target_value: number | string | null;
  tolerance_pct: number | string;
  unit: Mission['unit'];
};

export function rowToMission(r: MissionRow): Mission {
  return {
    id: r.id,
    world: r.world,
    worldOrder: r.world_order,
    missionOrder: r.mission_order,
    title: r.title,
    description: r.description ?? '',
    type: r.type,
    kind: r.kind,
    targetValue: r.target_value === null ? null : Number(r.target_value),
    tolerancePct: Number(r.tolerance_pct),
    unit: r.unit,
  };
}

export async function fetchMissions(supabase: SupabaseClient | null): Promise<Mission[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('missions')
    .select('*')
    .order('world_order')
    .order('mission_order');
  if (error || !data) return [];
  return (data as MissionRow[]).map(rowToMission);
}

export type AttemptRow = {
  mission_id: string;
  stars: number;
  estimate: number | string | null;
  error_pct: number | string | null;
  created_at: string;
};

export async function fetchAttemptRows(supabase: SupabaseClient | null, userId: string): Promise<AttemptRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('attempts')
    .select('mission_id, stars, estimate, error_pct, created_at')
    .eq('user_id', userId);
  return error || !data ? [] : (data as AttemptRow[]);
}

export function toBadgeAttempts(rows: AttemptRow[], missions: Mission[]): BadgeAttempt[] {
  const byId = new Map(missions.map((m) => [m.id, m]));
  const out: BadgeAttempt[] = [];
  for (const r of rows) {
    const m = byId.get(r.mission_id);
    if (!m) continue;
    out.push({
      missionId: m.id,
      type: m.type,
      world: m.world,
      kind: m.kind,
      stars: Math.max(0, Math.min(3, r.stars)) as Stars,
      errorPct: r.error_pct === null ? 100 : Number(r.error_pct),
      estimate: r.estimate === null ? null : Number(r.estimate),
      createdAt: r.created_at,
    });
  }
  return out;
}

export async function fetchEarnedBadgeIds(supabase: SupabaseClient | null, userId: string): Promise<string[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('user_badges').select('badge_id').eq('user_id', userId);
  return error || !data ? [] : (data as { badge_id: string }[]).map((r) => r.badge_id);
}
