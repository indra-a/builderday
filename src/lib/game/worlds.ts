// World grouping and unlocking. Pure.
import type { Mission } from '@/lib/types';
import type { Stars } from './index';

/** A world unlocks when the previous world has this many stars OR every mission attempted. */
export const UNLOCK_STARS = 6;

export type BestStars = Record<string, Stars>; // missionId -> best stars; key present = attempted

export type MissionState = { mission: Mission; stars: Stars; attempted: boolean };
export type WorldState = {
  name: string;
  order: number;
  locked: boolean;
  stars: number;
  maxStars: number;
  missions: MissionState[];
};

export function bestStarsFromAttempts(attempts: { missionId: string; stars: number }[]): BestStars {
  const best: BestStars = {};
  for (const a of attempts) {
    const s = Math.max(0, Math.min(3, Math.round(a.stars))) as Stars;
    if (best[a.missionId] === undefined || s > best[a.missionId]) best[a.missionId] = s;
  }
  return best;
}

export function buildWorlds(missions: Mission[], best: BestStars, unlockStars = UNLOCK_STARS): WorldState[] {
  const byWorld = new Map<string, Mission[]>();
  for (const m of missions) byWorld.set(m.world, [...(byWorld.get(m.world) ?? []), m]);
  const groups = [...byWorld.entries()]
    .map(([name, ms]) => ({ name, ms: ms.sort((a, b) => a.missionOrder - b.missionOrder) }))
    .sort((a, b) => a.ms[0].worldOrder - b.ms[0].worldOrder);

  const result: WorldState[] = [];
  for (const { name, ms } of groups) {
    const states = ms.map((mission): MissionState => ({
      mission,
      stars: best[mission.id] ?? 0,
      attempted: best[mission.id] !== undefined,
    }));
    const prev = result[result.length - 1];
    // Stays locked if any earlier world is locked, or the previous world is not yet cleared.
    const locked =
      prev !== undefined &&
      (prev.locked ||
        !(prev.stars >= Math.min(unlockStars, prev.maxStars) || prev.missions.every((x) => x.attempted)));
    result.push({
      name,
      order: ms[0].worldOrder,
      locked,
      stars: states.reduce((s, x) => s + x.stars, 0),
      maxStars: ms.length * 3,
      missions: states,
    });
  }
  return result;
}

/** Whether a mission may be played given the current progress. */
export function isMissionUnlocked(missions: Mission[], best: BestStars, missionId: string): boolean {
  const world = buildWorlds(missions, best).find((w) => w.missions.some((x) => x.mission.id === missionId));
  return world ? !world.locked : false;
}

/** Next mission in play order after `id` (null at the very end). */
export function nextMission(missions: Mission[], id: string): Mission | null {
  const sorted = [...missions].sort((a, b) => a.worldOrder - b.worldOrder || a.missionOrder - b.missionOrder);
  const i = sorted.findIndex((m) => m.id === id);
  return i >= 0 && i + 1 < sorted.length ? sorted[i + 1] : null;
}
