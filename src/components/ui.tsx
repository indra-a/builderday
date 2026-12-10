'use client';

import Link from 'next/link';
import { useState } from 'react';
import { buildShareText } from '@/lib/ballpark';

export const btnPrimary =
  'inline-flex min-h-12 items-center justify-center rounded-xl bg-accent px-6 text-base font-semibold text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-50';
export const btnSecondary =
  'inline-flex min-h-12 items-center justify-center rounded-xl border border-line bg-surface px-6 text-base font-semibold text-text transition-colors hover:bg-surface-2';

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-surface p-5 ${className}`}>{children}</section>;
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse-soft rounded-xl bg-surface-2 ${className}`} />;
}

export function PageSkeleton({ label = 'Loading' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-6 w-1/3" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card className="text-center">
      <p role="alert" className="mb-4 text-text">
        {message}
      </p>
      <button type="button" onClick={onRetry} className={btnPrimary}>
        Retry
      </button>
    </Card>
  );
}

/** One coloured square per question: green = strong hit, amber = hit, red = miss. */
export function ResultSquares({ results }: { results: { hit: boolean; score: number }[] }) {
  return (
    <ul className="flex gap-2" aria-label="Results per question">
      {results.map((r, i) => {
        const strong = r.score >= 70;
        const cls = strong ? 'bg-hit' : r.hit ? 'bg-accent' : 'bg-miss';
        const label = strong ? 'strong hit' : r.hit ? 'hit' : 'miss';
        return (
          <li
            key={i}
            className={`num flex h-12 w-12 items-center justify-center rounded-lg text-sm font-bold text-black ${cls}`}
            aria-label={`Question ${i + 1}: ${label}, ${r.score} points`}
          >
            {r.score}
          </li>
        );
      })}
    </ul>
  );
}

export function ShareButton({ dateKey, results }: { dateKey: string; results: { hit: boolean; score: number }[] }) {
  const [msg, setMsg] = useState('');
  async function share() {
    const text = buildShareText(dateKey, results, window.location.origin);
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setMsg('Copied to clipboard');
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return;
      setMsg('Could not share. Copy it manually from the result above.');
    }
  }
  return (
    <div>
      <button type="button" onClick={share} className={btnPrimary}>
        Share
      </button>
      <span role="status" className="ml-3 text-sm text-muted">
        {msg}
      </span>
    </div>
  );
}

export function PracticeLink({ primary = false }: { primary?: boolean }) {
  return (
    <Link href="/play?mode=practice" className={primary ? btnPrimary : btnSecondary}>
      Practice
    </Link>
  );
}
