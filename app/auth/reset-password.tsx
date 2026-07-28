import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppButton, AppHeader, AppInput, AppText, ScreenContainer } from '@/components/common';
import { theme } from '@/constants/theme';
import { sendPasswordReset } from '@/services/supabase/authService';

export default function ResetPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    if (!email.trim())
      return Alert.alert('Email required', 'Enter the email address for your account.');
    setLoading(true);
    const { error } = await sendPasswordReset(email);
    setLoading(false);
    if (error) return Alert.alert('Could not send reset email', error.message);
    Alert.alert('Check your email', 'We sent a secure password-reset link.');
    router.back();
  };
  return (
    <ScreenContainer contentStyle={styles.content}>
      <AppHeader initial="A" subtitle="Account recovery" />
      <View style={styles.copy}>
        <AppText variant="heading">Reset your password</AppText>
        <AppText color="textMuted">We’ll send a secure link to your inbox.</AppText>
      </View>
      <AppInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <AppButton title="Send reset link" loading={loading} onPress={submit} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: theme.spacing.lg, paddingTop: theme.spacing.sm },
  copy: { gap: theme.spacing.sm },
});
