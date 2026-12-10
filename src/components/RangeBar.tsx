import { formatNumber, type Guess } from '@/lib/ballpark';
import { logDomain, logPosition } from '@/lib/present';

/** Log-scale bar: the player's range as a band, best guess as a dot, the truth as a line. */
export function RangeBar({ guess, answer, hit }: { guess: Guess; answer: number; hit: boolean }) {
  const d = logDomain([guess.low, guess.high, answer, ...(guess.point ? [guess.point] : [])]);
  const pct = (v: number) => `${logPosition(v, d) * 100}%`;
  const lo = logPosition(guess.low, d) * 100;
  const hi = logPosition(guess.high, d) * 100;
  const band = hit ? 'bg-hit/30 border-hit' : 'bg-miss/25 border-miss';
  const aPos = logPosition(answer, d);
  return (
    <figure className="my-2">
      <div
        className="relative h-16"
        role="img"
        aria-label={`Log-scale chart. Your range ${formatNumber(guess.low)} to ${formatNumber(guess.high)}${
          guess.point ? `, best guess ${formatNumber(guess.point)}` : ''
        }. Answer ${formatNumber(answer)}.`}
      >
        <div className="absolute inset-x-0 top-8 h-px bg-line" />
        <div
          className={`absolute top-5 h-7 rounded-md border ${band}`}
          style={{ left: `${lo}%`, width: `${Math.max(hi - lo, 0.8)}%` }}
        />
        {guess.point !== null && (
          <div className="absolute top-[26px] h-3 w-3 -translate-x-1/2 rounded-full bg-text" style={{ left: pct(guess.point) }} />
        )}
        <div className="absolute top-2 h-12 w-0.5 -translate-x-1/2 bg-accent" style={{ left: pct(answer) }} />
        <div
          className="absolute top-0 -translate-x-1/2 whitespace-nowrap text-xs font-semibold text-accent"
          style={{ left: `${Math.min(88, Math.max(12, aPos * 100))}%` }}
        >
          Answer
        </div>
      </div>
      <figcaption className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className={`inline-block h-2.5 w-4 rounded-sm border ${band}`} /> Your range
        </span>
        {guess.point !== null && (
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-text" /> Best guess
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-0.5 bg-accent" /> Truth
        </span>
        <span className="ml-auto">log scale</span>
      </figcaption>
    </figure>
  );
}
