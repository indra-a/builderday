// FROZEN contracts (T0). See PROJECT.md. Do not change without coordinating.
export type Point = { x: number; y: number }; // canvas pixels
export type Calibration = { pxPerMm: number };
export type MissionType = 'length' | 'angle' | 'area';
export type MissionKind = 'find' | 'guess';
export type Mission = {
  id: string;
  world: string;
  worldOrder: number;
  missionOrder: number;
  title: string;
  description: string;
  type: MissionType;
  kind: MissionKind;
  targetValue: number | null;
  tolerancePct: number;
  unit: 'cm' | 'deg' | 'cm2';
};
export type Profile = { id: string; nickname: string; avatar: string; xp: number; level: number };
export type Attempt = {
  id: string;
  userId: string;
  missionId: string;
  estimate: number | null;
  measured: number;
  errorPct: number;
  stars: 0 | 1 | 2 | 3;
  snapshotPath: string | null;
};
