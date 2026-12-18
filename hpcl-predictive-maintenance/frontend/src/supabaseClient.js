import { createClient } from '@supabase/supabase-js';

// Set these in frontend/.env (see .env.example). Only the public anon key
// belongs here, never the service-role key.
const url = process.env.REACT_APP_SUPABASE_URL;
const anonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && anonKey);

export const supabase = createClient(
  url || 'http://localhost:54321',
  anonKey || 'missing-anon-key'
);
