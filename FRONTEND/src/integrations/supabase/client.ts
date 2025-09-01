import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = "https://cfxzbfpwgupsogcfagvf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNmeHpiZnB3Z3Vwc29nY2ZhZ3ZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY0ODIxMjQsImV4cCI6MjA3MjA1ODEyNH0.qVCNgLBgbi8VyT58VsrO57u5lE3M6xijGNuDnq6X74A";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});