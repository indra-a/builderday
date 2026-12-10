'use client';

import { useState } from 'react';
import { formatNumber, parseNumber, validateGuess, type Fact, type Guess } from '@/lib/ballpark';
import { categoryLabel, maxRangeScore, rangeWidth, formatFactor, widthHint } from '@/lib/present';
import { btnPrimary } from '@/components/ui';

function parseOpt(s: string): number | null {
  return s.trim() === '' ? null : parseNumber(s);
}

export function DifficultyDots({ level }: { level: number }) {
  return (
    <span className="flex items-center gap-1" role="img" aria-label={`Difficulty ${level} of 3`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={`h-2 w-2 rounded-full ${i <= level ? 'bg-accent' : 'bg-line'}`} />
      ))}
    </span>
  );
}

export function QuestionForm({ fact, onLock }: { fact: Fact; onLock: (g: Guess) => void }) {
  const [low, setLow] = useState('');
  const [high, setHigh] = useState('');
  const [point, setPoint] = useState('');
  const [error, setError] = useState<string | null>(null);

  const l = parseOpt(low);
  const h = parseOpt(high);
  const p = parseOpt(point);
  const width = l !== null && h !== null && !Number.isNaN(l) && !Number.isNaN(h) ? rangeWidth(l, h) : null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (l === null || Number.isNaN(l)) return setError(low.trim() === '' ? 'Enter a low number.' : "We couldn't read your low number. Try 1500, 1.5k or 2 million.");
    if (h === null || Number.isNaN(h)) return setError(high.trim() === '' ? 'Enter a high number.' : "We couldn't read your high number. Try 1500, 1.5k or 2 million.");
    if (p !== null && Number.isNaN(p)) return setError("We couldn't read your best guess. Try 1500, 1.5k or 2 million.");
    const g: Guess = { low: l, high: h, point: p };
    const err = validateGuess(g);
    if (err) return setError(err);
    setError(null);
    onLock(g);
  }

  const field =
    'num min-h-12 w-full rounded-xl border border-line bg-bg px-4 text-lg text-text placeholder:text-muted/60 focus:border-accent';

  return (
    <form onSubmit={submit} noValidate className="space-y-6 animate-rise">
      <div className="space-y-3">
        <div className="flex items-center gap-3 text-sm">
          <span className="rounded-full border border-line bg-surface px-3 py-1 text-muted">{categoryLabel(fact.category)}</span>
          <DifficultyDots level={fact.difficulty} />
        </div>
        <h1 className="text-2xl font-bold leading-snug tracking-tight">{fact.question}</h1>
        <p className="text-muted">
          Answer in <span className="font-semibold text-text">{fact.unit}</span>
          {fact.year ? <span className="num"> (as of {fact.year})</span> : null}. Give a range you are 90% sure contains the truth.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="low" className="mb-1.5 block text-sm font-medium">
            Low
          </label>
          <input id="low" inputMode="decimal" autoComplete="off" placeholder="e.g. 500" value={low} onChange={(e) => { setLow(e.target.value); setError(null); }} className={field} aria-describedby="hint" />
        </div>
        <div>
          <label htmlFor="high" className="mb-1.5 block text-sm font-medium">
            High
          </label>
          <input id="high" inputMode="decimal" autoComplete="off" placeholder="e.g. 2k" value={high} onChange={(e) => { setHigh(e.target.value); setError(null); }} className={field} aria-describedby="hint" />
        </div>
      </div>
      <div>
        <label htmlFor="point" className="mb-1.5 block text-sm font-medium">
          Best guess <span className="font-normal text-muted">(optional)</span>
        </label>
        <input id="point" inputMode="decimal" autoComplete="off" value={point} onChange={(e) => { setPoint(e.target.value); setError(null); }} className={field} aria-describedby="hint" />
        <p className="mt-1.5 text-sm text-muted">Must sit inside your range. Worth up to 40% of the score.</p>
      </div>

      <div id="hint" className="min-h-12 text-sm" aria-live="polite">
        {error ? (
          <p role="alert" className="font-medium text-miss">
            {error}
          </p>
        ) : width !== null ? (
          <p className="text-muted">
            <span className="num font-semibold text-text">Spans {formatFactor(width)}</span>
            {' · '}hit and it&apos;s worth up to <span className="num">{maxRangeScore(width)}</span> range points. {widthHint(width)}
          </p>
        ) : (
          <p className="text-muted">
            Shorthand works: 1.5k, 2m, 3 million. Your range {l !== null && h !== null && !Number.isNaN(l) && !Number.isNaN(h) ? `of ${formatNumber(l)} to ${formatNumber(h)} ` : ''}
            will show how wide it is.
          </p>
        )}
      </div>

      <button type="submit" className={`${btnPrimary} w-full`}>
        Lock it in
      </button>
    </form>
  );
}
