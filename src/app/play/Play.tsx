'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import {
  DAILY_SIZE,
  dailyDone,
  dateKey,
  pickDaily,
  pickPractice,
  pointScore,
  type Fact,
  type HistoryEntry,
} from '@/lib/ballpark';
import { addHistory, getDeviceId, useHistory } from '@/lib/ballpark/storage';
import { fetchCrowdStats, submitGuess, type CrowdStats } from '@/lib/ballpark/remote';
import { createClient } from '@/lib/supabase/client';
import { Loading } from '@/components/ui';
import { useFacts } from '@/components/useFacts';
import { Question } from './Question';
import { Reveal } from './Reveal';
import { Summary } from './Summary';

type Mode = 'daily' | 'practice';
type Phase = 'ask' | 'reveal' | 'summary';

function Shell({ progress, children }: { progress?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[640px] flex-col px-6">
      <header className="flex items-center justify-between pt-4">
        <Link href="/" className="mono -ml-2 flex min-h-11 items-center px-2 text-muted hover:text-ink">
          Ballpark
        </Link>
        <span className="mono num text-muted" aria-label={progress ? `Question ${progress.replace('/', 'of')}` : undefined}>
          {progress}
        </span>
      </header>
      <main className="flex flex-1 flex-col justify-center pb-20 pt-6">{children}</main>
    </div>
  );
}

export default function Play() {
  const params = useSearchParams();
  const mode: Mode = params.get('mode') === 'practice' ? 'practice' : 'daily';
  const history = useHistory();
  const { state, retry } = useFacts();

  if (state.status === 'error') {
    return (
      <Shell>
        <p role="alert" className="text-[1.75rem] leading-tight">
          Couldn&rsquo;t load the questions.
        </p>
        <div className="mt-4">
          <button type="button" onClick={retry} className="link">
            Try again
          </button>
        </div>
      </Shell>
    );
  }
  if (state.status === 'loading' || history === null) {
    return (
      <Shell>
        <Loading />
      </Shell>
    );
  }
  return <Session key={mode} mode={mode} facts={state.facts} initialHistory={history} />;
}

function Session({ mode, facts, initialHistory }: { mode: Mode; facts: Fact[]; initialHistory: HistoryEntry[] }) {
  const [today] = useState(() => dateKey());
  const [questions] = useState<Fact[]>(() =>
    mode === 'daily'
      ? pickDaily(facts, today, DAILY_SIZE)
      : pickPractice(facts, DAILY_SIZE, new Set(initialHistory.map((h) => h.factId))),
  );
  const [answered, setAnswered] = useState<Record<string, HistoryEntry>>(() => {
    if (mode !== 'daily') return {};
    const m: Record<string, HistoryEntry> = {};
    for (const h of dailyDone(initialHistory, today)) m[h.factId] = h;
    return m;
  });
  const [idx, setIdx] = useState(() => {
    if (mode !== 'daily') return 0;
    const first = questions.findIndex((q) => !answered[q.id]);
    return first === -1 ? questions.length : first;
  });
  const [phase, setPhase] = useState<Phase>(idx >= questions.length ? 'summary' : 'ask');
  const [crowd, setCrowd] = useState<Record<string, CrowdStats | null>>({});
  const [leaving, setLeaving] = useState(false);

  const fact = questions[idx];

  function guess(g: number) {
    const score = pointScore(g, fact.answer);
    const hit = score >= 50;
    const entry: HistoryEntry = {
      factId: fact.id,
      category: fact.category,
      low: g,
      high: g,
      point: g,
      answer: fact.answer,
      score,
      hit,
      date: today,
      mode,
    };
    addHistory(entry);
    setAnswered((a) => ({ ...a, [fact.id]: entry }));
    // Swap with a short fade so the screen doesn't jump.
    setLeaving(true);
    setTimeout(() => {
      setPhase('reveal');
      setLeaving(false);
    }, 220);
    // Fire and forget: never block the UI on the network. The DB needs high >= low.
    const supabase = createClient();
    void submitGuess(supabase, { factId: fact.id, deviceId: getDeviceId(), guess: { low: g, high: g, point: g }, score, hit })
      .catch(() => false)
      .then(() => fetchCrowdStats(supabase, fact.id, score))
      .catch(() => null)
      .then((s) => setCrowd((c) => ({ ...c, [fact.id]: s })));
  }

  function next() {
    setLeaving(true);
    setTimeout(() => {
      if (idx + 1 >= questions.length) {
        setPhase('summary');
      } else {
        setIdx(idx + 1);
        setPhase('ask');
      }
      setLeaving(false);
    }, 220);
  }

  if (phase === 'summary') {
    const scores = questions.map((q) => answered[q.id]).filter((e): e is HistoryEntry => Boolean(e)).map((e) => e.score);
    return (
      <Shell>
        <div className={leaving ? 'leaving' : ''}>
          <Summary mode={mode} dateKey={today} scores={scores} />
        </div>
      </Shell>
    );
  }

  const entry = answered[fact.id];
  return (
    <Shell progress={`${idx + 1} / ${questions.length}`}>
      <div className={leaving ? 'leaving' : ''}>
        {phase === 'ask' || !entry ? (
          <Question key={fact.id} fact={fact} onGuess={guess} />
        ) : (
          <Reveal
            key={fact.id}
            fact={fact}
            guess={entry.point ?? entry.low}
            score={entry.score}
            crowd={crowd[fact.id]}
            isLast={idx + 1 >= questions.length}
            onNext={next}
          />
        )}
      </div>
    </Shell>
  );
}
