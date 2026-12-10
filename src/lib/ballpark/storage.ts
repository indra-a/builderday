'use client';
// History lives in this browser's localStorage. No accounts.
import { useEffect, useState } from 'react';
import type { HistoryEntry } from './types';

const KEY = 'ballpark.history.v1';
const DEVICE_KEY = 'ballpark.device.v1';

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? (v as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function addHistory(entry: HistoryEntry): boolean {
  try {
    const all = loadHistory();
    // One daily answer per fact per day.
    const dup = all.some((h) => h.mode === 'daily' && entry.mode === 'daily' && h.date === entry.date && h.factId === entry.factId);
    if (dup) return true;
    localStorage.setItem(KEY, JSON.stringify([...all, entry]));
    return true;
  } catch {
    return false;
  }
}

export function getDeviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return 'unknown';
  }
}

/** null until mounted (localStorage is unavailable during SSR). */
export function useHistory(): HistoryEntry[] | null {
  const [h, setH] = useState<HistoryEntry[] | null>(null);
  useEffect(() => setH(loadHistory()), []);
  return h;
}
