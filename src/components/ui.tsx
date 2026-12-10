'use client';

import { useState } from 'react';
import { buildShareText, scoreTone } from '@/lib/present';

/** Share today's result. Native share sheet if present, else clipboard with a tiny "Copied". */
export function ShareLink({
  dateKey,
  scores,
  className = 'link',
  children = 'Share',
}: {
  dateKey: string;
  scores: number[];
  className?: string;
  children?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const text = buildShareText(dateKey, scores, window.location.origin);
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* cancelled or blocked: nothing to say */
    }
  }
  return (
    <span className="inline-flex items-center gap-3">
      <button type="button" onClick={share} className={className}>
        {children}
      </button>
      <span role="status" className="mono text-muted">
        {copied ? 'Copied' : ''}
      </span>
    </span>
  );
}

const TONE_BG = { good: 'bg-[var(--good)]', ok: 'bg-[var(--ok)]', miss: 'bg-[var(--miss)]' } as const;

/** One square per question, popping in one by one. */
export function Squares({ scores, delay = 0 }: { scores: number[]; delay?: number }) {
  return (
    <ul className="flex gap-3" aria-label="Score per question">
      {scores.map((s, i) => (
        <li
          key={i}
          className={`pop h-11 w-11 ${TONE_BG[scoreTone(s)]}`}
          style={{ animationDelay: `${delay + i * 120}ms` }}
          aria-label={`Question ${i + 1}: ${s} out of 100`}
        />
      ))}
    </ul>
  );
}

export function Loading() {
  return (
    <p role="status" className="mono blink text-muted">
      Loading
    </p>
  );
}
