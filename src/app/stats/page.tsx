'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  MIN_QUESTIONS_FOR_VERDICT,
  averageScore,
  calibration,
  dailyStreak,
  dateKey,
  formatNumber,
  type HistoryEntry,
} from '@/lib/ballpark';
import { loadHistory } from '@/lib/ballpark/storage';
import { categoryLabel, verdictText } from '@/lib/present';
import { Card, PracticeLink, Skeleton, btnPrimary, btnSecondary } from '@/components/ui';

const HISTORY_KEY = 'ballpark.history.v1'; // mirrors src/lib/ballpark/storage.ts (no clear helper exported)
const TARGET = 90;

export default function StatsPage() {
  const [history, setHistory] = useState<HistoryEntry[] | null>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  function clearAll() {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      /* ignore */
    }
    setHistory([]);
    setConfirming(false);
  }

  if (history === null) {
    return (
      <div className="space-y-4" role="status">
        <span className="sr-only">Loading stats</span>
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="space-y-6 animate-rise">
        <h1 className="text-3xl font-bold tracking-tight">Your stats</h1>
        <Card className="space-y-4">
          <p>No answers yet. Play a round and your calibration shows up here.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/play?mode=daily" className={btnPrimary}>
              Play the Daily 5
            </Link>
            <PracticeLink />
          </div>
        </Card>
      </div>
    );
  }

  const cal = calibration(history);
  const ratePct = Math.round(cal.rate * 100);
  const enough = cal.n >= MIN_QUESTIONS_FOR_VERDICT;
  const streak = dailyStreak(history, dateKey());
  const cats = Object.entries(cal.byCategory).sort((a, b) => b[1].n - a[1].n);
  const recent = history.slice(-20).reverse();

  return (
    <div className="space-y-8 animate-rise">
      <h1 className="text-3xl font-bold tracking-tight">Your stats</h1>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Answered" value={String(cal.n)} />
        <Stat label="Avg score" value={String(averageScore(history))} />
        <Stat label="Daily streak" value={String(streak)} />
      </div>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">Calibration</h2>
        <Gauge ratePct={ratePct} muted={!enough} />
        {enough ? (
          <p>{verdictText(cal.verdict, ratePct)}</p>
        ) : (
          <p className="text-muted">
            Answer <span className="num font-semibold text-text">{MIN_QUESTIONS_FOR_VERDICT - cal.n}</span> more to see your calibration. A few answers can mislead.
          </p>
        )}
        <p className="num text-sm text-muted">
          {cal.hits} of {cal.n} ranges contained the truth ({ratePct}%). Target: {TARGET}%.
        </p>
      </Card>

      <section aria-labelledby="cat-h" className="space-y-3">
        <h2 id="cat-h" className="text-lg font-semibold">
          By category
        </h2>
        <ul className="space-y-3">
          {cats.map(([c, v]) => {
            const pct = Math.round(v.rate * 100);
            return (
              <li key={c}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{categoryLabel(c)}</span>
                  <span className="num text-muted">
                    {pct}% hit · {v.n} answered
                  </span>
                </div>
                <div className="relative h-2.5 rounded-full bg-surface-2" role="img" aria-label={`${categoryLabel(c)}: ${pct}% of ranges hit`}>
                  <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                  <div className="absolute -top-1 h-4.5 w-0.5 bg-text/70" style={{ left: `${TARGET}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="recent-h" className="space-y-3">
        <h2 id="recent-h" className="text-lg font-semibold">
          Last {recent.length} answers
        </h2>
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {recent.map((h, i) => (
            <li key={`${h.factId}-${h.date}-${i}`} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm">
                  {categoryLabel(h.category)} · <span className="num text-muted">answer {formatNumber(h.answer)}</span>
                </p>
                <p className="num truncate text-xs text-muted">
                  {h.date} · {h.mode} · range {formatNumber(h.low)} to {formatNumber(h.high)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className={`text-xs font-bold ${h.hit ? 'text-hit' : 'text-miss'}`}>{h.hit ? 'HIT' : 'MISS'}</span>
                <span className="num w-8 text-right font-semibold">{h.score}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line pt-6">
        {confirming ? (
          <div role="alertdialog" aria-labelledby="confirm-h" className="space-y-3">
            <p id="confirm-h">This deletes all answers stored in this browser. It can&apos;t be undone.</p>
            <div className="flex gap-3">
              <button type="button" onClick={clearAll} className="inline-flex min-h-12 items-center rounded-xl bg-miss px-6 font-semibold text-black">
                Yes, delete everything
              </button>
              <button type="button" onClick={() => setConfirming(false)} className={btnSecondary}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="min-h-11 text-sm text-muted underline underline-offset-4 hover:text-text">
            Clear my data
          </button>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="num text-3xl font-bold">{value}</p>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

/** Horizontal gauge: filled bar = your hit rate, vertical line = the 90% target. */
function Gauge({ ratePct, muted }: { ratePct: number; muted: boolean }) {
  return (
    <div>
      <div className="relative pt-6">
        <div className="absolute top-0 whitespace-nowrap text-xs font-semibold text-text" style={{ left: `${TARGET}%`, transform: 'translateX(-80%)' }}>
          Target {TARGET}%
        </div>
        <div className="relative h-5 rounded-full bg-surface-2" role="img" aria-label={`Your hit rate is ${ratePct}%. The target is ${TARGET}%.`}>
          <div className={`h-full rounded-full ${muted ? 'bg-muted' : 'bg-accent'}`} style={{ width: `${ratePct}%` }} />
          <div className="absolute -top-1.5 h-8 w-0.5 bg-text" style={{ left: `${TARGET}%` }} />
        </div>
      </div>
      <div className="num mt-2 flex justify-between text-xs text-muted">
        <span>0%</span>
        <span className="font-semibold text-text">You: {ratePct}%</span>
        <span>100%</span>
      </div>
    </div>
  );
}
