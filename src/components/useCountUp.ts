'use client';

import { useEffect, useState } from 'react';
import { countValue } from '@/lib/present';

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Counts from 0 to `target` with ease-out. Reduced motion shows the final value immediately. */
export function useCountUp(target: number, duration = 1200, delay = 0): number {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      setValue(countValue(target, now - start, duration));
      if (now - start < duration) raf = requestAnimationFrame(tick);
    };
    const t = setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
    };
  }, [target, duration, delay]);

  return prefersReducedMotion() ? target : value;
}
