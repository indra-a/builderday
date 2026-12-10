// Game logic: scoring, XP, levels, units, badges. Pure TS, no DOM, no network.
import type { Mission, Profile } from '@/lib/types';

export type Stars = 0 | 1 | 2 | 3;
export type Unit = Mission['unit'];

/** Engine value (mm, deg, mm2) -> mission display unit (cm, deg, cm2). The ONLY place this conversion lives. */
export function toDisplayUnits(engineValue: number, unit: Unit): number {
  switch (unit) {
    case 'cm':
      return engineValue / 10;
    case 'cm2':
      return engineValue / 100;
    case 'deg':
      return engineValue;
  }
}

/** Mission display unit -> engine value (inverse of toDisplayUnits). */
export function fromDisplayUnits(displayValue: number, unit: Unit): number {
  switch (unit) {
    case 'cm':
      return displayValue * 10;
    case 'cm2':
      return displayValue * 100;
    case 'deg':
      return displayValue;
  }
}

export function unitLabel(unit: Unit): string {
  return unit === 'cm2' ? 'cm²' : unit === 'deg' ? '°' : 'cm';
}

function relativeError(actual: number, reference: number): number {
  if (!Number.isFinite(actual) || !Number.isFinite(reference)) return 100;
  if (reference === 0) return actual === 0 ? 0 : 100;
  return (Math.abs(actual - reference) / Math.abs(reference)) * 100;
}

/**
 * find:  error = |measured - target| / target
 * guess: error = |estimate - measured| / measured (no estimate => 100%)
 * stars: err <= tol/2 -> 3, err <= tol -> 2, err <= 2*tol -> 1, else 0
 */
export function scoreAttempt(
  mission: Mission,
  measuredDisplayUnits: number,
  estimate: number | null,
): { errorPct: number; stars: Stars } {
  let errorPct: number;
  if (mission.kind === 'guess') {
    errorPct = estimate === null ? 100 : relativeError(estimate, measuredDisplayUnits);
  } else {
    errorPct = mission.targetValue === null ? 100 : relativeError(measuredDisplayUnits, mission.targetValue);
  }
  const tol = mission.tolerancePct;
  const stars: Stars = errorPct <= tol / 2 ? 3 : errorPct <= tol ? 2 : errorPct <= 2 * tol ? 1 : 0;
  return { errorPct, stars };
}

export function xpForAttempt(stars: number): number {
  return 5 + stars * 10;
}

export function levelForXp(xp: number): number {
  return Math.floor(Math.max(0, xp) / 100) + 1;
}

/** An attempt enriched with what badge rules need. */
export type BadgeAttempt = {
  missionId: string;
  type: Mission['type'];
  world: string;
  kind: Mission['kind'];
  stars: Stars;
  errorPct: number;
  estimate: number | null;
  createdAt: string | Date;
};

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

/** True if the attempts include `days` consecutive local calendar days. */
export function hasStreak(attempts: BadgeAttempt[], days = 3): boolean {
  const set = new Set(attempts.map((a) => dayKey(new Date(a.createdAt))));
  for (const a of attempts) {
    const start = new Date(a.createdAt);
    let ok = true;
    for (let i = 1; i < days; i++) {
      const next = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      if (!set.has(dayKey(next))) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}

/**
 * Badge ids newly earned (not in `alreadyEarned`). `profile` and `attempts` should
 * already include the attempt just made. `missions` is needed for shape-master.
 */
export function evaluateBadges(
  profile: Profile,
  attempts: BadgeAttempt[],
  alreadyEarned: string[] = [],
  missions: Mission[] = [],
): string[] {
  const have = new Set(alreadyEarned);
  const out: string[] = [];
  const add = (id: string, cond: boolean) => {
    if (cond && !have.has(id)) out.push(id);
  };
  add('first-measure', attempts.length > 0);
  add(
    'eagle-eye',
    attempts.some((a) => a.estimate !== null && a.kind === 'guess' && a.errorPct <= 5),
  );
  add('angle-ace', attempts.some((a) => a.type === 'angle' && a.stars === 3));
  const shapeMissions = missions.filter((m) => m.world === 'Shape Builder');
  const done = new Set(attempts.filter((a) => a.stars > 0).map((a) => a.missionId));
  add('shape-master', shapeMissions.length > 0 && shapeMissions.every((m) => done.has(m.id)));
  add('streak-3', hasStreak(attempts, 3));
  add('level-5', profile.level >= 5);
  return out;
}

export * from './worlds';
