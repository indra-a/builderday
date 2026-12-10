// Client-side persistence of a finished attempt. Never throws; the attempt row is the priority.
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Mission, Profile } from '@/lib/types';
import {
  evaluateBadges,
  levelForXp,
  scoreAttempt,
  toDisplayUnits,
  xpForAttempt,
  type Stars,
} from './index';
import { fetchAttemptRows, fetchEarnedBadgeIds, fetchMissions, toBadgeAttempts } from './missions';

export type AttemptResult = {
  measuredDisplay: number;
  errorPct: number;
  stars: Stars;
  xpGained: number;
  profile: Profile; // updated
  newBadges: string[];
  saved: boolean; // attempt row stored
  snapshotSaved: boolean;
  warnings: string[];
};

export async function finishAttempt(opts: {
  supabase: SupabaseClient | null;
  profile: Profile | null;
  mission: Mission;
  engineValue: number; // mm | deg | mm2
  estimate: number | null; // mission unit
  snapshot: Blob | null;
}): Promise<AttemptResult> {
  const { supabase, profile, mission, engineValue, estimate, snapshot } = opts;
  const measuredDisplay = toDisplayUnits(engineValue, mission.unit);
  const { errorPct, stars } = scoreAttempt(mission, measuredDisplay, estimate);
  const xpGained = xpForAttempt(stars);
  const warnings: string[] = [];
  const base: Profile = profile ?? { id: '', nickname: 'Guest', avatar: '🙂', xp: 0, level: 1 };
  const xp = base.xp + xpGained;
  const updated: Profile = { ...base, xp, level: levelForXp(xp) };
  const result: AttemptResult = {
    measuredDisplay,
    errorPct,
    stars,
    xpGained,
    profile: updated,
    newBadges: [],
    saved: false,
    snapshotSaved: false,
    warnings,
  };
  if (!supabase || !profile) {
    warnings.push('Not signed in: progress was not saved.');
    return result;
  }

  try {
    const attemptId = crypto.randomUUID();
    let snapshotPath: string | null = null;
    if (snapshot) {
      try {
        const path = `${profile.id}/${attemptId}.jpg`;
        const { error } = await supabase.storage
          .from('snapshots')
          .upload(path, snapshot, { contentType: 'image/jpeg', upsert: true });
        if (error) warnings.push('Snapshot was not saved.');
        else {
          snapshotPath = path;
          result.snapshotSaved = true;
        }
      } catch {
        warnings.push('Snapshot was not saved.');
      }
    }

    const { error: insErr } = await supabase.from('attempts').insert({
      id: attemptId,
      user_id: profile.id,
      mission_id: mission.id,
      estimate,
      measured: measuredDisplay,
      error_pct: errorPct,
      stars,
      snapshot_path: snapshotPath,
    });
    if (insErr) {
      warnings.push('Could not save your attempt.');
      return result;
    }
    result.saved = true;

    const { error: profErr } = await supabase
      .from('profiles')
      .update({ xp: updated.xp, level: updated.level })
      .eq('id', profile.id);
    if (profErr) warnings.push('Could not update XP.');

    const [missions, rows, earned] = await Promise.all([
      fetchMissions(supabase),
      fetchAttemptRows(supabase, profile.id),
      fetchEarnedBadgeIds(supabase, profile.id),
    ]);
    const fresh = evaluateBadges(updated, toBadgeAttempts(rows, missions), earned, missions);
    if (fresh.length > 0) {
      const { error: bErr } = await supabase
        .from('user_badges')
        .upsert(
          fresh.map((badge_id) => ({ user_id: profile.id, badge_id })),
          { onConflict: 'user_id,badge_id', ignoreDuplicates: true },
        );
      if (bErr) warnings.push('Could not save badges.');
      else result.newBadges = fresh;
    }
  } catch {
    warnings.push('Something went wrong while saving.');
  }
  return result;
}
