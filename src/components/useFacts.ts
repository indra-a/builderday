'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Fact } from '@/lib/ballpark';
import { fetchFacts } from '@/lib/ballpark/remote';
import { createClient } from '@/lib/supabase/client';

export type FactsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; facts: Fact[] };

export function useFacts(): { state: FactsState; retry: () => void } {
  const [state, setState] = useState<FactsState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchFacts(createClient())
      .then((facts) => {
        if (cancelled) return;
        setState(facts.length > 0 ? { status: 'ready', facts } : { status: 'error' });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((a) => a + 1);
  }, []);

  return { state, retry };
}
