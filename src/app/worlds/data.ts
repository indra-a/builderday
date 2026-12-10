import type { Mission, Profile } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/profile";
import { bestStarsFromAttempts, buildWorlds } from "@/lib/game";
import { fetchAttemptRows, fetchEarnedBadgeIds, fetchMissions } from "@/lib/game/missions";

export type MissionView = {
  mission: Mission;
  stars: 0 | 1 | 2 | 3;
  done: boolean;
  locked: boolean;
};

export type WorldView = {
  name: string;
  order: number;
  skill: string;
  emoji: string;
  color: string; // Tailwind bg class
  locked: boolean;
  stars: number;
  maxStars: number;
  missions: MissionView[];
};

export type BadgeView = {
  id: string;
  title: string;
  description: string;
  icon: string;
  earned: boolean;
};

export type WorldsView = { profile: Profile; worlds: WorldView[] };

const WORLD_META: Record<string, { skill: string; emoji: string; color: string }> = {
  "Ruler Rookie": { skill: "Length and units", emoji: "📏", color: "bg-brand-600" },
  "Guess Master": { skill: "Estimation", emoji: "🎯", color: "bg-berry-500" },
  "Angle Hunter": { skill: "Angles", emoji: "📐", color: "bg-mint-500" },
  "Shape Builder": { skill: "Area and perimeter", emoji: "🔷", color: "bg-[#7a4fd6]" },
};
const DEFAULT_META = { skill: "Math adventure", emoji: "⭐", color: "bg-brand-600" };

// DB stores a short icon word; the UI shows an emoji.
const ICON_EMOJI: Record<string, string> = {
  ruler: "📏",
  eagle: "🦅",
  angle: "📐",
  shape: "🔷",
  fire: "🔥",
  star: "⭐",
};

const GUEST: Profile = { id: "", nickname: "Guest", avatar: "🙂", xp: 0, level: 1 };

export async function getWorldsView(): Promise<WorldsView> {
  const supabase = await createClient();
  const profile = (await getProfile()) ?? GUEST;
  const missions = await fetchMissions(supabase);
  const rows = profile.id ? await fetchAttemptRows(supabase, profile.id) : [];
  const best = bestStarsFromAttempts(rows.map((r) => ({ missionId: r.mission_id, stars: r.stars })));
  const worlds = buildWorlds(missions, best).map((w): WorldView => ({
    name: w.name,
    order: w.order,
    ...(WORLD_META[w.name] ?? DEFAULT_META),
    locked: w.locked,
    stars: w.stars,
    maxStars: w.maxStars,
    missions: w.missions.map((s) => ({
      mission: s.mission,
      stars: s.stars,
      done: s.attempted,
      locked: w.locked,
    })),
  }));
  return { profile, worlds };
}

export async function getBadgesView(): Promise<BadgeView[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const profile = await getProfile();
  const { data, error } = await supabase.from("badges").select("id, title, description, icon").order("id");
  if (error || !data) return [];
  const earned = new Set(profile ? await fetchEarnedBadgeIds(supabase, profile.id) : []);
  return (data as { id: string; title: string; description: string; icon: string }[]).map((b) => ({
    id: b.id,
    title: b.title,
    description: b.description,
    icon: ICON_EMOJI[b.icon] ?? b.icon,
    earned: earned.has(b.id),
  }));
}
