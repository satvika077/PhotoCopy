import { createClient } from '@supabase/supabase-js';

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnon) {
  console.error(
    '[Supabase] VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing from ' +
    'client/.env — file uploads will not work. Add them and restart Vite.'
  );
}

/**
 * Supabase client using the anon key.
 * Safe in the browser — the bucket is private and RLS controls access.
 * The service_role key is server-only and never imported here.
 */
export const supabase = supabaseUrl && supabaseAnon
  ? createClient(supabaseUrl, supabaseAnon)
  : null;
