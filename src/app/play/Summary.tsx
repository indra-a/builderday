'use client';

import Link from 'next/link';
import type { HistoryEntry } from '@/lib/ballpark';
import { Card, PracticeLink, ResultSquares, ShareButton, btnSecondary } from '@/components/ui';

export function Summary({ mode, dateKey, entries }: { mode: 'daily' | 'practice'; dateKey: string; entries: HistoryEntry[] }) {
  const results = entries.map((e) => ({ hit: e.hit, score: e.score }));
  const total = results.reduce((s, r) => s + r.score, 0);
  const hits = results.filter((r) => r.hit).length;
  const max = results.length * 100;

  return (
    <div className="space-y-6 animate-rise">
      <div>
        <p className="text-sm text-muted">{mode === 'daily' ? `Daily 5 · ${dateKey}` : 'Practice round'}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Round complete</h1>
      </div>
      <Card className="space-y-4">
        <p className="num text-5xl font-bold">
          {total}
          <span className="text-2xl font-medium text-muted"> / {max}</span>
        </p>
        <p className="num text-muted">
          {hits} of {results.length} ranges contained the truth. Aim for about 9 in 10.
        </p>
        <ResultSquares results={results} />
        {mode === 'daily' && <ShareButton dateKey={dateKey} results={results} />}
      </Card>
      <div className="flex flex-wrap gap-3">
        {mode === 'practice' ? (
          // eslint-disable-next-line @next/next/no-html-link-for-pages
          <a href="/play?mode=practice" className={btnSecondary}>
            Another round
          </a>
        ) : (
          <PracticeLink primary />
        )}
        <Link href="/stats" className={btnSecondary}>
          Your stats
        </Link>
      </div>
    </div>
  );
}
