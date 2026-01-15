import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../constants';

// Use the imported constants for initialization.
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
