import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppButton, AppHeader, AppInput, AppText, ScreenContainer } from '@/components/common';
import { theme } from '@/constants/theme';
import { updatePassword } from '@/services/supabase/authService';

export default function UpdatePasswordScreen() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    if (password.length < 8)
      return Alert.alert('Choose a longer password', 'Use at least 8 characters.');
    setLoading(true);
    const { error } = await updatePassword(password);
    setLoading(false);
    if (error) return Alert.alert('Could not update password', error.message);
    Alert.alert('Password updated', 'You can now sign in with your new password.');
    router.replace('/account');
  };
  return (
    <ScreenContainer contentStyle={styles.content}>
      <AppHeader initial="A" subtitle="Account recovery" />
      <View style={styles.copy}>
        <AppText variant="heading">Choose a new password</AppText>
        <AppText color="textMuted">Use at least 8 characters to protect your account.</AppText>
      </View>
      <AppInput
        label="New password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
      />
      <AppButton title="Update password" loading={loading} onPress={submit} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: theme.spacing.lg, paddingTop: theme.spacing.sm },
  copy: { gap: theme.spacing.sm },
});
