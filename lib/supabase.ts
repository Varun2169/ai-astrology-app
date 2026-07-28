import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';
import 'react-native-url-polyfill/auto';

import { env, requirePublicEnv } from '@/lib/env';
import type { Database } from '@/types/database';

export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabasePublishableKey);

export const supabase = createClient<Database>(
  requirePublicEnv('supabaseUrl'),
  requirePublicEnv('supabasePublishableKey'),
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);

if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
