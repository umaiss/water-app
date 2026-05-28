import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = 'https://csjlegwjuwxsdcmhnbae.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzamxlZ3dqdXd4c2RjbWhuYmFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4ODIyMTIsImV4cCI6MjA5NTQ1ODIxMn0.Tc-LXFgllzXJKY2uT24rhqS2UqQ0wgEya6ctAhBbI0E';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
