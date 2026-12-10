'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { AVATARS, generateNicknames } from '@/lib/supabase/names';

export default function WelcomeForm() {
  const router = useRouter();
  const [names, setNames] = useState<string[]>([]);
  const [nickname, setNickname] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Random names are generated after mount to avoid an SSR hydration mismatch.
  useEffect(() => {
    setNames(generateNicknames(6));
  }, []);

  const shuffle = () => {
    setNames(generateNicknames(6));
    setNickname(null);
  };

  const go = async () => {
    if (!nickname || !avatar) return;
    const supabase = createClient();
    if (!supabase) {
      setError('The game is not connected yet. Ask a grown-up to check the setup.');
      return;
    }
    setBusy(true);
    setError(null);
    let userId = (await supabase.auth.getUser()).data.user?.id;
    if (!userId) {
      const res = await supabase.auth.signInAnonymously();
      userId = res.data.user?.id;
      if (res.error || !userId) {
        setError('Oops, could not sign in. Try again!');
        setBusy(false);
        return;
      }
    }
    const { error: saveError } = await supabase.from('profiles').upsert({ id: userId, nickname, avatar });
    if (saveError) {
      setError('Oops, could not save your player. Try again!');
      setBusy(false);
      return;
    }
    router.replace('/worlds');
    router.refresh();
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 p-5">
      <h1 className="text-center text-4xl font-extrabold">Welcome to MathLens!</h1>
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xl font-bold">Pick your name</h2>
          <button type="button" onClick={shuffle} className="rounded-full bg-yellow-300 px-4 py-2 font-bold">
            🔀 Shuffle
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {names.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setNickname(n)}
              aria-pressed={nickname === n}
              className={`rounded-2xl border-4 px-2 py-3 text-lg font-bold ${nickname === n ? 'border-indigo-600 bg-indigo-100' : 'border-transparent bg-slate-100'}`}
            >
              {n}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-2 text-xl font-bold">Pick your buddy</h2>
        <div className="grid grid-cols-4 gap-3">
          {AVATARS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAvatar(a)}
              aria-pressed={avatar === a}
              aria-label={`Avatar ${a}`}
              className={`rounded-2xl border-4 py-3 text-4xl ${avatar === a ? 'border-indigo-600 bg-indigo-100' : 'border-transparent bg-slate-100'}`}
            >
              {a}
            </button>
          ))}
        </div>
      </section>
      {error && (
        <p role="alert" className="text-center font-semibold text-red-600">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={go}
        disabled={!nickname || !avatar || busy}
        className="rounded-full bg-indigo-600 py-4 text-2xl font-extrabold text-white disabled:opacity-40"
      >
        {busy ? 'Loading...' : "Let's go!"}
      </button>
    </div>
  );
}
