import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppButton, AppHeader, AppInput, AppText, ScreenContainer } from '@/components/common';
import { theme } from '@/constants/theme';
import {
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '@/services/supabase/authService';

export default function AuthScreen() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const submit = async () => {
    if (!email.trim() || password.length < 8) {
      Alert.alert(
        'Check your details',
        'Enter a valid email and a password with at least 8 characters.',
      );
      return;
    }
    setLoading(true);
    const { data, error } = isSignUp
      ? await signUpWithEmail(email, password)
      : await signInWithEmail(email, password);
    setLoading(false);
    if (error) return Alert.alert('Could not continue', error.message);
    if (isSignUp && !data.session) {
      Alert.alert('Verify your email', 'We sent a verification link to your email address.');
      return;
    }
    router.replace('/account');
  };

  const continueWithGoogle = async () => {
    setGoogleLoading(true);
    const { error } = await signInWithGoogle();
    setGoogleLoading(false);
    if (error) return Alert.alert('Could not continue with Google', error.message);
    router.replace('/account');
  };

  return (
    <ScreenContainer scroll contentStyle={styles.content}>
      <AppHeader initial="A" subtitle="Private astrology profile" />
      <View style={styles.copy}>
        <AppText variant="display">
          {isSignUp ? 'Save your cosmic profile' : 'Welcome back'}
        </AppText>
        <AppText color="textMuted">
          {isSignUp
            ? 'Create an account to safely keep your birth details across devices.'
            : 'Sign in to access your saved cosmic profile.'}
        </AppText>
      </View>
      <View style={styles.form}>
        <AppInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          placeholder="you@example.com"
        />
        <AppInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          placeholder="At least 8 characters"
        />
        {!isSignUp && (
          <AppButton
            title="Forgot password?"
            variant="outline"
            onPress={() => router.push('/auth/reset-password')}
          />
        )}
        <AppButton
          title={isSignUp ? 'Create account' : 'Sign in'}
          loading={loading}
          disabled={googleLoading}
          onPress={submit}
        />
        <AppButton
          title="Continue with Google"
          variant="outline"
          loading={googleLoading}
          disabled={loading}
          onPress={() => void continueWithGoogle()}
        />
        <AppButton
          title={isSignUp ? 'I already have an account' : 'Create an account'}
          variant="outline"
          onPress={() => setIsSignUp((value) => !value)}
        />
      </View>
      <AppText variant="caption" color="textMuted" align="center">
        Your birth profile remains private to your account.
      </AppText>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', gap: theme.spacing.xl },
  copy: { gap: theme.spacing.md },
  form: { gap: theme.spacing.md },
});
