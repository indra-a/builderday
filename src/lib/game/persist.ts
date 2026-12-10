// Scores a finished attempt and saves it to local progress. Never throws.
import type { Mission, Profile } from '@/lib/types';
import {
  evaluateBadges,
  levelForXp,
  scoreAttempt,
  toDisplayUnits,
  xpForAttempt,
  type Stars,
} from './index';
import { toBadgeAttempts } from './missions';
import { loadProgress, playerProfile, saveProgress } from './progress';

export type AttemptResult = {
  measuredDisplay: number;
  errorPct: number;
  stars: Stars;
  xpGained: number;
  profile: Profile;
  newBadges: string[];
  saved: boolean;
  warnings: string[];
};

export function finishAttempt(opts: {
  mission: Mission;
  missions: Mission[];
  engineValue: number; // mm | deg | mm2
  estimate: number | null; // mission unit
}): AttemptResult {
  const { mission, missions, engineValue, estimate } = opts;
  const measuredDisplay = toDisplayUnits(engineValue, mission.unit);
  const { errorPct, stars } = scoreAttempt(mission, measuredDisplay, estimate);
  const xpGained = xpForAttempt(stars);
  const prev = loadProgress();
  const xp = prev.xp + xpGained;
  const attempts = [
    ...prev.attempts,
    {
      mission_id: mission.id,
      stars,
      estimate,
      error_pct: Number.isFinite(errorPct) ? errorPct : null,
      created_at: new Date().toISOString(),
    },
  ];
  const next = { xp, attempts, badges: prev.badges };
  const profile = { ...playerProfile(next), level: levelForXp(xp) };
  const newBadges = evaluateBadges(profile, toBadgeAttempts(attempts, missions), prev.badges, missions);
  next.badges = [...prev.badges, ...newBadges];
  const saved = saveProgress(next);
  return {
    measuredDisplay,
    errorPct,
    stars,
    xpGained,
    profile,
    newBadges,
    saved,
    warnings: saved ? [] : ['Could not save your progress on this device.'],
  };
}
