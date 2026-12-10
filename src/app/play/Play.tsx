'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import {
  DAILY_SIZE,
  dailyDone,
  dateKey,
  pickDaily,
  pickPractice,
  scoreGuess,
  type Fact,
  type Guess,
  type HistoryEntry,
} from '@/lib/ballpark';
import { addHistory, getDeviceId, useHistory } from '@/lib/ballpark/storage';
import { fetchCrowdStats, submitGuess, type CrowdStats } from '@/lib/ballpark/remote';
import { createClient } from '@/lib/supabase/client';
import { ErrorState, PageSkeleton } from '@/components/ui';
import { useFacts } from '@/components/useFacts';
import { QuestionForm } from './QuestionForm';
import { Reveal } from './Reveal';
import { Summary } from './Summary';

type Mode = 'daily' | 'practice';
type Phase = 'ask' | 'reveal' | 'summary';

export default function Play() {
  const params = useSearchParams();
  const mode: Mode = params.get('mode') === 'practice' ? 'practice' : 'daily';
  const history = useHistory();
  const { state, retry } = useFacts();

  if (state.status === 'error') {
    return <ErrorState message="We couldn't load today's questions. Check your connection and try again." onRetry={retry} />;
  }
  if (state.status === 'loading' || history === null) return <PageSkeleton label="Loading questions" />;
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

  const fact = questions[idx];

  function lock(g: Guess) {
    const r = scoreGuess(g, fact.answer);
    const entry: HistoryEntry = {
      factId: fact.id,
      category: fact.category,
      low: g.low,
      high: g.high,
      point: g.point,
      answer: fact.answer,
      score: r.total,
      hit: r.hit,
      date: today,
      mode,
    };
    addHistory(entry);
    setAnswered((a) => ({ ...a, [fact.id]: entry }));
    setPhase('reveal');
    // Fire and forget: never block the UI on the network.
    const supabase = createClient();
    void submitGuess(supabase, { factId: fact.id, deviceId: getDeviceId(), guess: g, score: r.total, hit: r.hit })
      .catch(() => false)
      .then(() => fetchCrowdStats(supabase, fact.id, r.total))
      .catch(() => null)
      .then((s) => setCrowd((c) => ({ ...c, [fact.id]: s })));
  }

  function next() {
    if (idx + 1 >= questions.length) {
      setPhase('summary');
    } else {
      setIdx(idx + 1);
      setPhase('ask');
    }
  }

  if (phase === 'summary') {
    const results = questions.map((q) => answered[q.id]).filter((e): e is HistoryEntry => Boolean(e));
    return <Summary mode={mode} dateKey={today} entries={results} />;
  }

  const entry = answered[fact.id];
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-sm text-muted">
        <span className="num" aria-live="polite">
          {mode === 'daily' ? 'Daily' : 'Practice'} · Question {idx + 1} of {questions.length}
        </span>
        <div className="flex gap-1.5" aria-hidden>
          {questions.map((q, i) => (
            <span
              key={q.id}
              className={`h-1.5 w-6 rounded-full ${i < idx || (i === idx && phase === 'reveal') ? 'bg-accent' : i === idx ? 'bg-text' : 'bg-line'}`}
            />
          ))}
        </div>
      </div>
      {phase === 'ask' || !entry ? (
        <QuestionForm key={fact.id} fact={fact} onLock={lock} />
      ) : (
        <Reveal
          key={fact.id}
          fact={fact}
          entry={entry}
          crowd={crowd[fact.id]}
          crowdLoaded={fact.id in crowd}
          isLast={idx + 1 >= questions.length}
          onNext={next}
        />
      )}
    </div>
  );
}
