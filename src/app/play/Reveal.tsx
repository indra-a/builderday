'use client';

import { formatNumber, formatValue, scoreGuess, type Fact, type HistoryEntry } from '@/lib/ballpark';
import type { CrowdStats } from '@/lib/ballpark/remote';
import { guessSentence } from '@/lib/present';
import { RangeBar } from '@/components/RangeBar';
import { Card, btnPrimary } from '@/components/ui';

type Props = {
  fact: Fact;
  entry: HistoryEntry;
  crowd: CrowdStats | null | undefined;
  crowdLoaded: boolean;
  isLast: boolean;
  onNext: () => void;
};

export function Reveal({ fact, entry, crowd, crowdLoaded, isLast, onNext }: Props) {
  const guess = { low: entry.low, high: entry.high, point: entry.point };
  const r = scoreGuess(guess, fact.answer);

  return (
    <div className="space-y-5 animate-rise">
      <p className="text-muted">{fact.question}</p>
      <div>
        <p className="num text-4xl font-bold tracking-tight sm:text-5xl">{formatNumber(fact.answer)}</p>
        <p className="text-lg text-muted">
          {fact.unit}
          {fact.year ? <span className="num"> ({fact.year})</span> : null}
        </p>
      </div>

      <p
        className={`inline-block rounded-full px-4 py-1.5 text-sm font-bold tracking-wide ${r.hit ? 'bg-hit/15 text-hit' : 'bg-miss/15 text-miss'}`}
        role="status"
      >
        {r.hit ? 'HIT' : 'MISS'}
        <span className="sr-only">{r.hit ? ': your range contained the answer' : ': your range missed the answer'}</span>
      </p>

      <Card>
        <RangeBar guess={guess} answer={fact.answer} hit={r.hit} />
        <p className="num mt-2 text-sm text-muted">
          Your range: {formatValue(entry.low, fact.unit)} to {formatValue(entry.high, fact.unit)}
        </p>
        <p className="mt-3">{guessSentence(guess, fact.answer)}</p>
      </Card>

      <Card>
        <dl className="num space-y-2">
          <Row label="Range score" value={r.rangeScore} note={r.hit ? undefined : 'missed'} />
          <Row label="Best guess score" value={r.pointScore} note={r.pointScore === null ? 'none given' : undefined} />
          <div className="flex items-baseline justify-between border-t border-line pt-3">
            <dt className="font-semibold">Total</dt>
            <dd className="text-2xl font-bold">
              {entry.score}
              <span className="text-base font-medium text-muted"> / 100</span>
            </dd>
          </div>
        </dl>
      </Card>

      {(fact.context || fact.source) && (
        <div className="space-y-1 text-sm text-muted">
          {fact.context && <p className="text-base text-text">{fact.context}</p>}
          {fact.source && <p>Source: {fact.source}</p>}
        </div>
      )}

      <div aria-live="polite">
        {crowd && crowd.n >= 5 ? (
          <Card>
            <p className="num">
              <span className="font-semibold">{crowd.n.toLocaleString('en-US')} players:</span>{' '}
              {crowd.pctHit !== null && <>{Math.round(crowd.pctHit)}% hit</>}
              {crowd.medianPoint !== null && <>, median guess {formatValue(crowd.medianPoint, fact.unit)}</>}
              {crowd.pctBeaten !== null && <>, you beat {Math.round(crowd.pctBeaten)}%</>}
            </p>
          </Card>
        ) : !crowdLoaded ? (
          <p className="text-sm text-muted">Checking what other players said...</p>
        ) : null}
      </div>

      <button type="button" onClick={onNext} className={`${btnPrimary} w-full`}>
        {isLast ? 'See summary' : 'Next question'}
      </button>
    </div>
  );
}

function Row({ label, value, note }: { label: string; value: number | null; note?: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <dt className="text-muted">
        {label}
        {note && <span className="ml-2 text-xs">({note})</span>}
      </dt>
      <dd className="text-lg font-semibold">{value === null ? '-' : value}</dd>
    </div>
  );
}
