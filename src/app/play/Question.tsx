'use client';

import { useState } from 'react';
import { parseNumber } from '@/lib/ballpark';
import type { Fact } from '@/lib/ballpark';

export function Question({ fact, onGuess }: { fact: Fact; onGuess: (guess: number) => void }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = parseNumber(text);
    if (!(n > 0) || !Number.isFinite(n)) {
      setError(text.trim() === '' ? 'Type a number first.' : 'Try a plain number, like 1500, 2k or 1.5 million.');
      return;
    }
    onGuess(n);
  }

  const words = fact.question.split(' ');

  return (
    <form onSubmit={submit} noValidate className="w-full">
      <h1 className="text-[clamp(2.25rem,8.5vw,3.5rem)] leading-[1.08] tracking-[-0.01em]">
        {words.map((w, i) => (
          <span key={i}>
            <span className="rise inline-block" style={{ animationDelay: `${i * 35}ms` }}>
              {w}
            </span>{' '}
          </span>
        ))}
      </h1>

      <div className="rise mt-12" style={{ animationDelay: `${Math.min(words.length * 35, 700) + 150}ms` }}>
        <label htmlFor="guess" className="sr-only">
          Your guess
        </label>
        <div className="field">
          <input
            id="guess"
            name="guess"
            type="text"
            inputMode="text"
            enterKeyHint="go"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            autoFocus
            placeholder="Your guess"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError('');
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'guess-error' : undefined}
            className="num block w-full rounded-none border-0 bg-transparent py-2 text-[clamp(2.75rem,12vw,4.5rem)] leading-tight text-ink outline-none placeholder:text-rule"
          />
        </div>
        <p id="guess-error" role="alert" className="mono mt-3 min-h-[1.5rem] text-ink">
          {error}
        </p>
        <button type="submit" className="btn mt-6">
          Guess
        </button>
      </div>
    </form>
  );
}
