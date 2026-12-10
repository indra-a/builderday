'use client';
// Player progress lives in this browser's localStorage (no accounts). Missions and badges come from Supabase.
import { useEffect, useState } from 'react';
import type { Profile } from '@/lib/types';
import { levelForXp } from './index';
import type { AttemptRow } from './missions';

export type Progress = { xp: number; attempts: AttemptRow[]; badges: string[] };

const KEY = 'mathlens.progress.v1';
export const EMPTY_PROGRESS: Progress = { xp: 0, attempts: [], badges: [] };

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY_PROGRESS;
    const p = JSON.parse(raw) as Partial<Progress>;
    return {
      xp: Number.isFinite(p.xp) ? Number(p.xp) : 0,
      attempts: Array.isArray(p.attempts) ? p.attempts : [],
      badges: Array.isArray(p.badges) ? p.badges : [],
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(p: Progress): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

export function playerProfile(p: Progress): Profile {
  return { id: 'local', nickname: 'Explorer', avatar: '🧭', xp: p.xp, level: levelForXp(p.xp) };
}

/** Returns null until mounted (localStorage is not available during SSR). */
export function useProgress(): Progress | null {
  const [p, setP] = useState<Progress | null>(null);
  useEffect(() => setP(loadProgress()), []);
  return p;
}
