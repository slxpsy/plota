import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = url && key
  ? createClient(url, key, { auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true } })
  : null;

export const requireSupabase = () => {
  if (!supabase) throw new Error('Supabase не налаштовано. Додайте VITE_SUPABASE_URL і VITE_SUPABASE_PUBLISHABLE_KEY у .env.local.');
  return supabase;
};
