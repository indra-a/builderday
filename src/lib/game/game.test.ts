import { describe, expect, it } from 'vitest';
import type { Mission, Profile } from '@/lib/types';
import {
  buildWorlds,
  evaluateBadges,
  fromDisplayUnits,
  hasStreak,
  isMissionUnlocked,
  levelForXp,
  nextMission,
  scoreAttempt,
  toDisplayUnits,
  xpForAttempt,
  type BadgeAttempt,
} from './index';
import { perimeterMm } from '@/lib/measure';

const mk = (over: Partial<Mission>): Mission => ({
  id: 'x', world: 'W1', worldOrder: 1, missionOrder: 1, title: 't', description: '',
  type: 'length', kind: 'find', targetValue: 10, tolerancePct: 10, unit: 'cm', ...over,
});
const profile = (over: Partial<Profile> = {}): Profile => ({ id: 'u', nickname: 'n', avatar: 'a', xp: 0, level: 1, ...over });

describe('scoreAttempt', () => {
  const find = mk({});
  it('awards stars by thresholds (tol 10)', () => {
    expect(scoreAttempt(find, 10.5, null).stars).toBe(3); // 5%
    expect(scoreAttempt(find, 11, null).stars).toBe(2); // 10%
    expect(scoreAttempt(find, 12, null).stars).toBe(1); // 20%
    expect(scoreAttempt(find, 12.1, null).stars).toBe(0);
  });
  it('computes error pct for find', () => {
    expect(scoreAttempt(find, 9, null).errorPct).toBeCloseTo(10);
  });
  it('guess uses estimate vs measured', () => {
    const g = mk({ kind: 'guess', targetValue: null });
    const r = scoreAttempt(g, 20, 21);
    expect(r.errorPct).toBeCloseTo(5);
    expect(r.stars).toBe(3);
  });
  it('guess without estimate scores 0 stars', () => {
    expect(scoreAttempt(mk({ kind: 'guess', targetValue: null }), 20, null)).toEqual({ errorPct: 100, stars: 0 });
  });
  it('target 0 does not divide by zero', () => {
    const z = mk({ targetValue: 0 });
    expect(scoreAttempt(z, 0, null)).toEqual({ errorPct: 0, stars: 3 });
    expect(scoreAttempt(z, 5, null).stars).toBe(0);
  });
  it('guess with measured 0', () => {
    const g = mk({ kind: 'guess', targetValue: null });
    expect(scoreAttempt(g, 0, 0).stars).toBe(3);
    expect(scoreAttempt(g, 0, 3).errorPct).toBe(100);
  });
  it('find with null target and NaN measured is 0 stars', () => {
    expect(scoreAttempt(mk({ targetValue: null }), 5, null).stars).toBe(0);
    expect(scoreAttempt(find, NaN, null).stars).toBe(0);
  });
});

describe('xp and level', () => {
  it('xp', () => {
    expect([0, 1, 2, 3].map(xpForAttempt)).toEqual([5, 15, 25, 35]);
  });
  it('level', () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(99)).toBe(1);
    expect(levelForXp(100)).toBe(2);
    expect(levelForXp(450)).toBe(5);
    expect(levelForXp(-5)).toBe(1);
  });
});

describe('unit conversion', () => {
  it('converts both ways', () => {
    expect(toDisplayUnits(100, 'cm')).toBe(10);
    expect(toDisplayUnits(10000, 'cm2')).toBe(100);
    expect(toDisplayUnits(90, 'deg')).toBe(90);
    expect(fromDisplayUnits(10, 'cm')).toBe(100);
    expect(fromDisplayUnits(100, 'cm2')).toBe(10000);
    expect(fromDisplayUnits(45, 'deg')).toBe(45);
  });
});

describe('perimeterMm is a closed polygon', () => {
  it('includes the closing edge', () => {
    const sq = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }];
    expect(perimeterMm(sq, { pxPerMm: 1 })).toBe(40);
  });
});

const att = (over: Partial<BadgeAttempt>): BadgeAttempt => ({
  missionId: 'm1', type: 'length', world: 'W1', kind: 'find', stars: 1, errorPct: 20,
  estimate: null, createdAt: '2026-01-10T12:00:00', ...over,
});

describe('evaluateBadges', () => {
  it('first-measure', () => {
    expect(evaluateBadges(profile(), [])).toEqual([]);
    expect(evaluateBadges(profile(), [att({})])).toEqual(['first-measure']);
  });
  it('does not re-award', () => {
    expect(evaluateBadges(profile(), [att({})], ['first-measure'])).toEqual([]);
  });
  it('eagle-eye needs a guess within 5%', () => {
    const a = att({ kind: 'guess', estimate: 10, errorPct: 4 });
    expect(evaluateBadges(profile(), [a], ['first-measure'])).toEqual(['eagle-eye']);
    expect(evaluateBadges(profile(), [att({ kind: 'guess', estimate: 10, errorPct: 6 })], ['first-measure'])).toEqual([]);
  });
  it('angle-ace needs 3 stars on an angle mission', () => {
    expect(evaluateBadges(profile(), [att({ type: 'angle', stars: 3 })], ['first-measure'])).toEqual(['angle-ace']);
    expect(evaluateBadges(profile(), [att({ type: 'angle', stars: 2 })], ['first-measure'])).toEqual([]);
  });
  it('shape-master needs every Shape Builder mission done', () => {
    const ms = [mk({ id: 's1', world: 'Shape Builder' }), mk({ id: 's2', world: 'Shape Builder' })];
    const a1 = att({ missionId: 's1', world: 'Shape Builder' });
    const a2 = att({ missionId: 's2', world: 'Shape Builder' });
    expect(evaluateBadges(profile(), [a1], ['first-measure'], ms)).toEqual([]);
    expect(evaluateBadges(profile(), [a1, a2], ['first-measure'], ms)).toEqual(['shape-master']);
    expect(evaluateBadges(profile(), [a1], ['first-measure'], [])).toEqual([]);
  });
  it('streak-3', () => {
    const days = ['2026-01-10T09:00:00', '2026-01-11T09:00:00', '2026-01-12T20:00:00'];
    expect(hasStreak(days.map((d) => att({ createdAt: d })))).toBe(true);
    expect(hasStreak([days[0], days[2]].map((d) => att({ createdAt: d })))).toBe(false);
    expect(hasStreak([])).toBe(false);
  });
  it('level-5', () => {
    expect(evaluateBadges(profile({ level: 5 }), [], [])).toEqual(['level-5']);
    expect(evaluateBadges(profile({ level: 4 }), [], [])).toEqual([]);
  });
});

describe('worlds', () => {
  const ms = [
    mk({ id: 'a1', world: 'A', worldOrder: 1, missionOrder: 1 }),
    mk({ id: 'a2', world: 'A', worldOrder: 1, missionOrder: 2 }),
    mk({ id: 'b1', world: 'B', worldOrder: 2, missionOrder: 1 }),
    mk({ id: 'c1', world: 'C', worldOrder: 3, missionOrder: 1 }),
  ];
  it('first world always open, later locked at start', () => {
    expect(buildWorlds(ms, {}).map((w) => w.locked)).toEqual([false, true, true]);
  });
  it('unlocks when all missions attempted (even 0 stars)', () => {
    const w = buildWorlds(ms, { a1: 0, a2: 0 });
    expect(w.map((x) => x.locked)).toEqual([false, false, true]);
  });
  it('unlocks on enough stars', () => {
    const w = buildWorlds(ms, { a1: 3, a2: 3 });
    expect(w[1].locked).toBe(false);
    expect(w[0].stars).toBe(6);
    expect(w[0].maxStars).toBe(6);
  });
  it('small world uses its own max as threshold', () => {
    expect(buildWorlds(ms, { a1: 3, a2: 3, b1: 3 })[2].locked).toBe(false);
  });
  it('isMissionUnlocked and nextMission', () => {
    expect(isMissionUnlocked(ms, {}, 'a2')).toBe(true);
    expect(isMissionUnlocked(ms, {}, 'b1')).toBe(false);
    expect(isMissionUnlocked(ms, {}, 'nope')).toBe(false);
    expect(nextMission(ms, 'a2')?.id).toBe('b1');
    expect(nextMission(ms, 'c1')).toBeNull();
  });
});
