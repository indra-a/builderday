'use client';

import Link from 'next/link';
import { Squares, ShareLink } from '@/components/ui';
import { useCountUp } from '@/components/useCountUp';

export function Summary({ mode, dateKey, scores }: { mode: 'daily' | 'practice'; dateKey: string; scores: number[] }) {
  const total = scores.reduce((s, x) => s + x, 0);
  const shown = Math.round(useCountUp(total, 1400, 200));

  return (
    <div className="w-full">
      <p className="mono rise text-muted">{mode === 'daily' ? 'Today' : 'Practice'}</p>
      <p className="num mt-4 flex items-baseline gap-4 leading-none" aria-label={`Score: ${total} out of ${scores.length * 100}`}>
        <span aria-hidden className="text-[clamp(6rem,30vw,11rem)] tracking-[-0.03em] text-accent">
          {shown}
        </span>
        <span aria-hidden className="text-[clamp(1.5rem,6vw,2.5rem)] text-muted">
          / {scores.length * 100}
        </span>
      </p>
      <div className="mt-10">
        <Squares scores={scores} delay={500} />
      </div>
      <div className="fade mt-12 flex flex-wrap items-center gap-x-8 gap-y-2" style={{ animationDelay: '1300ms' }}>
        {mode === 'daily' && (
          <ShareLink dateKey={dateKey} scores={scores} className="btn">
            Share
          </ShareLink>
        )}
        {mode === 'daily' ? (
          <Link href="/play?mode=practice" className="link">
            Play more
          </Link>
        ) : (
          // Full navigation so a fresh round is dealt.
          // eslint-disable-next-line @next/next/no-html-link-for-pages
          <a href="/play?mode=practice" className="btn">
            Play more
          </a>
        )}
      </div>
    </div>
  );
}
