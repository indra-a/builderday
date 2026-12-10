import type { Mission, Profile } from "@/lib/types";

// Mock data now; swap the bodies of these functions for Supabase queries later (T5/T7).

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

const m = (
  id: string,
  world: string,
  worldOrder: number,
  missionOrder: number,
  title: string,
  description: string,
  type: Mission["type"],
  kind: Mission["kind"],
  targetValue: number | null,
  unit: Mission["unit"],
): Mission => ({
  id, world, worldOrder, missionOrder, title, description, type, kind,
  targetValue, tolerancePct: 10, unit,
});

const MISSIONS: Mission[] = [
  m("ruler-1", "Ruler Rookie", 1, 1, "Find something 10 cm long", "Hunt for an object about 10 cm long.", "length", "find", 10, "cm"),
  m("ruler-2", "Ruler Rookie", 1, 2, "Measure your thumb", "How long is your thumb?", "length", "find", 6, "cm"),
  m("ruler-3", "Ruler Rookie", 1, 3, "Find something 20 cm long", "Hunt for an object about 20 cm long.", "length", "find", 20, "cm"),
  m("guess-1", "Guess Master", 2, 1, "Guess a pencil", "Estimate first, then measure.", "length", "guess", null, "cm"),
  m("guess-2", "Guess Master", 2, 2, "Guess a phone", "Estimate first, then measure.", "length", "guess", null, "cm"),
  m("angle-1", "Angle Hunter", 3, 1, "Find a 90° corner", "Find a right angle.", "angle", "find", 90, "deg"),
  m("angle-2", "Angle Hunter", 3, 2, "Find an angle under 45°", "Find a sharp angle.", "angle", "find", 40, "deg"),
  m("shape-1", "Shape Builder", 4, 1, "Rectangle of about 100 cm²", "Find a rectangle near 100 cm².", "area", "find", 100, "cm2"),
  m("shape-2", "Shape Builder", 4, 2, "Triangle of about 50 cm²", "Find a triangle near 50 cm².", "area", "find", 50, "cm2"),
];

const WORLD_META: Record<string, { skill: string; emoji: string; color: string }> = {
  "Ruler Rookie": { skill: "Length and units", emoji: "📏", color: "bg-brand-600" },
  "Guess Master": { skill: "Estimation", emoji: "🎯", color: "bg-berry-500" },
  "Angle Hunter": { skill: "Angles", emoji: "📐", color: "bg-mint-500" },
  "Shape Builder": { skill: "Area and perimeter", emoji: "🔷", color: "bg-[#7a4fd6]" },
};

const MOCK_STARS: Record<string, 0 | 1 | 2 | 3> = { "ruler-1": 3, "ruler-2": 2, "ruler-3": 1, "guess-1": 2 };

export async function getWorldsView(): Promise<WorldsView> {
  const profile: Profile = { id: "mock-user", nickname: "SpeedyOtter", avatar: "🦦", xp: 135, level: 2 };
  const names = [...new Set(MISSIONS.map((x) => x.world))];
  let prevComplete = true;
  const worlds = names.map((name): WorldView => {
    const ms = MISSIONS.filter((x) => x.world === name).sort((a, b) => a.missionOrder - b.missionOrder);
    const locked = !prevComplete;
    let prevDone = true;
    const missions = ms.map((mission): MissionView => {
      const stars = MOCK_STARS[mission.id] ?? 0;
      const done = stars > 0;
      const view = { mission, stars, done, locked: locked || !prevDone };
      prevDone = done;
      return view;
    });
    prevComplete = missions.every((x) => x.done);
    return {
      name,
      order: ms[0].worldOrder,
      ...WORLD_META[name],
      locked,
      stars: missions.reduce((s, x) => s + x.stars, 0),
      maxStars: missions.length * 3,
      missions,
    };
  });
  return { profile, worlds };
}

export async function getBadgesView(): Promise<BadgeView[]> {
  return [
    { id: "first-measure", title: "First Measure", description: "Finish your first mission", icon: "🌟", earned: true },
    { id: "three-stars", title: "Perfect Score", description: "Get 3 stars on a mission", icon: "🏆", earned: true },
    { id: "sharp-eye", title: "Sharp Eye", description: "Guess within 5%", icon: "👁️", earned: false },
    { id: "right-angle", title: "Right Angle", description: "Find a 90° corner", icon: "📐", earned: false },
    { id: "shape-pro", title: "Shape Pro", description: "Master Shape Builder", icon: "🔷", earned: false },
    { id: "level-5", title: "Level 5", description: "Reach level 5", icon: "🚀", earned: false },
  ];
}
