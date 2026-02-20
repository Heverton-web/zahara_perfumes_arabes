import { createClient } from '@supabase/supabase-js';

// Configuration provided by user
const supabaseUrl = 'https://aleblpdchhaeqycqcdzr.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFsZWJscGRjaGhhZXF5Y3FjZHpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY5NDU4OTIsImV4cCI6MjA4MjUyMTg5Mn0.5EFwvYWzXo48JSTglYprGoYZCmHJuWQbroK9o6e1S-Y';

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false
  },
  global: {
    fetch: (url, options) => fetch(url, options)
  }
});