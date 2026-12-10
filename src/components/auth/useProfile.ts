'use client';
import { useEffect, useState } from 'react';
import type { Profile } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';

export function useProfile(): { profile: Profile | null; loading: boolean } {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const user = supabase ? (await supabase.auth.getUser()).data.user : null;
      if (!supabase || !user) {
        if (!cancelled) setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('id, nickname, avatar, xp, level')
        .eq('id', user.id)
        .maybeSingle();
      if (!cancelled) {
        setProfile((data as Profile | null) ?? null);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  return { profile, loading };
}
