'use client';
import { createClient } from '@/lib/supabase/client';

/** "Switch player": ends the anonymous session and returns to /welcome. */
export async function signOut(): Promise<void> {
  await createClient()?.auth.signOut();
  window.location.assign('/welcome');
}
