'use client';

import Link from 'next/link';
import { DAILY_SIZE, dailyDone, dailyStreak, dateKey } from '@/lib/ballpark';
import { useHistory } from '@/lib/ballpark/storage';
import { Card, PracticeLink, ResultSquares, ShareButton, Skeleton, btnPrimary } from '@/components/ui';

export default function Home() {
  const history = useHistory();

  return (
    <div className="space-y-8 animate-rise">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">How well do you know what you don&apos;t know?</h1>
        <p className="mt-2 text-muted">Five questions a day. Give a range you are 90% sure contains the answer.</p>
      </div>

      {history === null ? <Skeleton className="h-44 w-full" /> : <DailyCard history={history} />}

      <ul className="space-y-3 text-muted" aria-label="How it works">
        <li>
          <span className="font-semibold text-text">90% range.</span> Pick a low and a high you are 90% sure the truth sits between.
        </li>
        <li>
          <span className="font-semibold text-text">Tight is better.</span> A narrow range that hits scores more.
        </li>
        <li>
          <span className="font-semibold text-text">Misses score zero.</span> So don&apos;t be reckless, and don&apos;t hedge forever.
        </li>
      </ul>

      <div className="flex flex-wrap gap-3">
        <PracticeLink />
        <Link href="/stats" className="inline-flex min-h-12 items-center px-3 font-semibold text-muted underline-offset-4 hover:text-text hover:underline">
          Your stats
        </Link>
      </div>
    </div>
  );
}

function DailyCard({ history }: { history: ReturnType<typeof useHistory> & object }) {
  const key = dateKey();
  const done = dailyDone(history, key);
  const n = new Set(done.map((h) => h.factId)).size;
  const streak = dailyStreak(history, key);
  const complete = n >= DAILY_SIZE;
  const results = done.slice(0, DAILY_SIZE).map((h) => ({ hit: h.hit, score: h.score }));
  const total = results.reduce((s, r) => s + r.score, 0);

  return (
    <Card className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">Daily 5</h2>
        <span className="num text-sm text-muted">
          {streak > 0 ? `${streak}-day streak` : 'No streak yet'}
        </span>
      </div>
      {complete ? (
        <>
          <p className="num text-4xl font-bold">
            {total}
            <span className="text-xl font-medium text-muted"> / {DAILY_SIZE * 100}</span>
          </p>
          <ResultSquares results={results} />
          <div className="flex flex-wrap items-center gap-3">
            <ShareButton dateKey={key} results={results} />
            <Link href="/play?mode=daily" className="min-h-11 content-center px-2 text-sm text-muted underline underline-offset-4 hover:text-text">
              See summary
            </Link>
          </div>
          <p className="text-sm text-muted">Come back tomorrow for a new set.</p>
        </>
      ) : (
        <>
          <p className="text-muted">
            {n === 0 ? 'Not started. Same five questions for everyone today.' : <span className="num">{n} of {DAILY_SIZE} done</span>}
          </p>
          <Link href="/play?mode=daily" className={`${btnPrimary} w-full`}>
            {n === 0 ? 'Start today’s Daily 5' : 'Continue'}
          </Link>
        </>
      )}
    </Card>
  );
}
