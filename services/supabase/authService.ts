import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { saveBirthProfile } from '@/services/supabase/profileService';
import { useAppStore } from '@/store/appStore';

const redirectTo = Linking.createURL('auth/callback');

WebBrowser.maybeCompleteAuthSession();

export async function signUpWithEmail(email: string, password: string) {
  return supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      emailRedirectTo: redirectTo,
      data: {
        full_name: useAppStore.getState().profile.fullName.trim() || undefined,
        display_name: useAppStore.getState().profile.displayName.trim() || undefined,
      },
    },
  });
}

export async function signInWithEmail(email: string, password: string) {
  return supabase.auth.signInWithPassword({ email: email.trim(), password });
}

export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      queryParams: { prompt: 'select_account' },
    },
  });

  if (error || !data.url) return { error: error ?? new Error('Google sign-in could not start.') };

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') {
    return {
      error: new Error(
        result.type === 'cancel' ? 'Google sign-in was cancelled.' : 'Google sign-in did not finish.',
      ),
    };
  }

  const { error: callbackError } = await completeAuthCallback(result.url);
  return { error: callbackError };
}

export async function sendPasswordReset(email: string) {
  return supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
}

export async function updatePassword(password: string) {
  return supabase.auth.updateUser({ password });
}

export async function signOut() {
  return supabase.auth.signOut();
}

export async function completeAuthCallback(url: string) {
  const parsed = new URL(url);
  const code = parsed.searchParams.get('code');
  if (code) return supabase.auth.exchangeCodeForSession(code);

  const params = new URLSearchParams(parsed.hash.replace(/^#/, ''));
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (!accessToken || !refreshToken)
    throw new Error('This verification link is incomplete or has expired.');

  return supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
}

export async function migrateGuestProfile(session: Session | null) {
  if (!session || !useAppStore.getState().hasCompletedOnboarding) return;
  await saveBirthProfile(session.user.id, useAppStore.getState().profile);
}
