'use client';

import { useEffect, useRef, useState } from 'react';
import { formatNumber } from '@/lib/ballpark';
import type { Fact } from '@/lib/ballpark';
import type { CrowdStats } from '@/lib/ballpark/remote';
import { logDomain, logPosition, verdictLine } from '@/lib/present';
import { prefersReducedMotion, useCountUp } from '@/components/useCountUp';

const COUNT_DELAY = 150;
const COUNT_MS = 1200;

export function Reveal({
  fact,
  guess,
  score,
  crowd,
  isLast,
  onNext,
}: {
  fact: Fact;
  guess: number;
  score: number;
  crowd: CrowdStats | null | undefined;
  isLast: boolean;
  onNext: () => void;
}) {
  const shownAnswer = useCountUp(fact.answer, COUNT_MS, COUNT_DELAY);
  const shownScore = Math.round(useCountUp(score, 900, 1650));
  const btn = useRef<HTMLButtonElement>(null);
  const born = useRef(0);
  const [placed, setPlaced] = useState(() => prefersReducedMotion());

  useEffect(() => {
    born.current = performance.now();
    btn.current?.focus({ preventScroll: true });
    const t = setTimeout(() => setPlaced(true), 80);
    return () => clearTimeout(t);
  }, []);

  const domain = logDomain([guess, fact.answer], 0.3);
  const guessPos = logPosition(guess, domain) * 100;
  const answerPos = logPosition(fact.answer, domain) * 100;
  const beat = crowd && crowd.n >= 5 && crowd.pctBeaten !== null ? Math.round(crowd.pctBeaten) : null;

  return (
    <div className="w-full">
      <p className="fade text-[1.125rem] leading-snug text-muted">{fact.question}</p>

      <p className="num mt-8 text-[clamp(4rem,19vw,7.5rem)] leading-[0.95] tracking-[-0.02em]" aria-label={`Answer: ${formatNumber(fact.answer)}`}>
        <span aria-hidden>{formatNumber(shownAnswer)}</span>
      </p>

      <p className="mono fade mt-3 text-muted">{fact.unit}</p>

      {/* Log-scale line: your guess, then the truth. */}
      <div className="relative mt-10 h-[84px]" aria-hidden>
        <div className="absolute left-0 right-0 top-1/2 h-px bg-ink/70" />
        <div
          className="absolute top-1/2"
          style={{
            left: `${placed ? guessPos : 50}%`,
            transition: 'left 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) 0.2s',
          }}
        >
          <span className="absolute -top-[22px] h-[22px] w-[2px] -translate-x-1/2 bg-ink" />
          <span className="mono absolute -top-[46px] -translate-x-1/2 whitespace-nowrap text-ink">You</span>
        </div>
        <div className="drop absolute top-1/2" style={{ left: `${answerPos}%`, animationDelay: `${COUNT_DELAY + COUNT_MS + 50}ms` }}>
          <span className="absolute top-0 h-[22px] w-[3px] -translate-x-1/2 bg-accent" />
          <span className="mono absolute top-[28px] -translate-x-1/2 whitespace-nowrap text-ink">Answer</span>
        </div>
      </div>

      <div className="mt-6 flex items-baseline justify-between gap-6">
        <p role="status" className="rise text-[clamp(1.75rem,6.5vw,2.5rem)] leading-tight" style={{ animationDelay: '1600ms' }}>
          {verdictLine(guess, fact.answer)}
        </p>
        <p className="num rise text-[clamp(2.5rem,10vw,3.75rem)] leading-none text-accent" style={{ animationDelay: '1650ms' }} aria-label={`Score: plus ${score}`}>
          <span aria-hidden>+{shownScore}</span>
        </p>
      </div>

      <div className="fade mt-6 space-y-1 text-[1rem] leading-snug text-muted" style={{ animationDelay: '2000ms' }}>
        {fact.context && <p>{fact.context}</p>}
        <p className="mono">
          {fact.source}
          {fact.year ? `, ${fact.year}` : ''}
        </p>
      </div>
      <p className="mono mt-3 min-h-[1.25rem] text-muted">
        {beat !== null && <span className="fade">You beat {beat}% of players</span>}
      </p>

      <button
        ref={btn}
        type="button"
        className="btn fade mt-8"
        style={{ animationDelay: '1500ms' }}
        onClick={() => {
          if (performance.now() - born.current < 400) return;
          onNext();
        }}
      >
        {isLast ? 'Finish' : 'Next'}
      </button>
    </div>
  );
}
