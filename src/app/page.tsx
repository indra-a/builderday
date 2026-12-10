'use client';

import Link from 'next/link';
import { DAILY_SIZE, dailyDone, dailyStreak, dateKey } from '@/lib/ballpark';
import { useHistory } from '@/lib/ballpark/storage';
import { ShareLink } from '@/components/ui';

export default function Home() {
  const history = useHistory();
  const key = history ? dateKey() : '';
  const done = history ? dailyDone(history, key) : [];
  const scores = done.slice(0, DAILY_SIZE).map((h) => h.score);
  const complete = scores.length >= DAILY_SIZE;
  const streak = history ? dailyStreak(history, key) : 0;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[640px] flex-col justify-center px-6 pb-24 pt-12">
      <p className="mono rise text-muted" style={{ animationDelay: '0ms' }}>
        Ballpark
      </p>
      <h1
        className="rise mt-6 text-[clamp(3.75rem,17vw,7rem)] leading-[0.92] tracking-[-0.02em]"
        style={{ animationDelay: '80ms' }}
      >
        Can you
        <br />
        <em>guess?</em>
      </h1>

      <div className="rise mt-12 min-h-[56px]" style={{ animationDelay: '260ms' }}>
        {!complete && (
          <Link href="/play?mode=daily" className="btn">
            Play today&rsquo;s 5
          </Link>
        )}
      </div>

      <div className="fade mono mt-6 flex min-h-11 flex-wrap items-center gap-x-5 text-muted" style={{ animationDelay: '600ms' }}>
        {history && complete ? (
          <>
            <span className="num">
              Today: <span className="text-ink">{scores.reduce((a, b) => a + b, 0)}</span>/{DAILY_SIZE * 100}
            </span>
            <ShareLink dateKey={key} scores={scores} />
            <Link href="/play?mode=practice" className="link">
              Play more
            </Link>
          </>
        ) : history && streak > 0 ? (
          <span className="num">{streak} day streak</span>
        ) : null}
      </div>
    </main>
  );
}
