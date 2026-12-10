import type { Profile } from '@/lib/types';
import { createClient } from './server';

/** Server-side: the signed-in kid's profile, or null. */
export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data } = await supabase
    .from('profiles')
    .select('id, nickname, avatar, xp, level')
    .eq('id', auth.user.id)
    .maybeSingle();
  return (data as Profile | null) ?? null;
}
