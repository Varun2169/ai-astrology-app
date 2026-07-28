import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';
import { migrateGuestProfile } from '@/services/supabase/authService';
import { supabase } from '@/lib/supabase';

type AuthState = {
  isAuthReady: boolean;
  session: Session | null;
  initialize: () => Promise<() => void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  isAuthReady: false,
  session: null,
  initialize: async () => {
    const { data } = await supabase.auth.getSession();
    set({ session: data.session, isAuthReady: true });
    void migrateGuestProfile(data.session);

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, isAuthReady: true });
      void migrateGuestProfile(session);
    });

    return () => subscription.subscription.unsubscribe();
  },
}));
