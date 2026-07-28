import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Switch, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  AppButton,
  AppCard,
  AppHeader,
  AppText,
  BottomNavigation,
  ScreenContainer,
} from '@/components/common';
import { theme } from '@/constants/theme';
import { signOut } from '@/services/supabase/authService';
import {
  applyLocalReminder,
  getNotificationPreferences,
  saveNotificationPreferences,
  type NotificationPreferences,
} from '@/services/supabase/notificationService';
import { useAuthStore } from '@/store/authStore';

export default function AccountScreen() {
  const session = useAuthStore((state) => state.session);
  const [preferences, setPreferences] = useState<NotificationPreferences>();
  const [savingReminder, setSavingReminder] = useState(false);
  useEffect(() => {
    if (!session?.user.id) return;
    void getNotificationPreferences(session.user.id).then(setPreferences).catch(() => undefined);
  }, [session?.user.id]);
  const setDailyReminder = async (enabled: boolean) => {
    if (!session?.user.id || !preferences) return;
    const next = { ...preferences, dailyHoroscopeEnabled: enabled };
    setPreferences(next);
    setSavingReminder(true);
    try {
      await applyLocalReminder(next);
      await saveNotificationPreferences(session.user.id, next);
    } catch (error) {
      setPreferences(preferences);
      Alert.alert('Reminder not changed', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSavingReminder(false);
    }
  };
  const logout = async () => {
    const { error } = await signOut();
    if (error) return Alert.alert('Could not sign out', error.message);
    router.replace('/');
  };
  return (
    <ScreenContainer contentStyle={styles.content}>
      <View style={styles.copy}>
        <AppHeader initial={session?.user.email?.slice(0, 1) ?? 'A'} title="AI Astrology" />
        <AppText variant="display">Your profile</AppText>
        <AppText color="textMuted">Your account and birth details stay private to you.</AppText>
      </View>
      <AppCard style={styles.identityCard}>
        <View style={styles.avatar}>
          <AppText variant="heading" color="background">
            {session?.user.email?.slice(0, 1).toUpperCase() ?? 'A'}
          </AppText>
        </View>
        <View style={styles.identityCopy}>
          <AppText variant="caption" color="gold">
            SIGNED IN
          </AppText>
          <AppText variant="heading" numberOfLines={1}>
            {session?.user.email}
          </AppText>
        </View>
      </AppCard>
      <AppCard style={styles.statusCard}>
        <Ionicons name="cloud-done-outline" size={24} color={theme.colors.success} />
        <View style={styles.identityCopy}>
          <AppText variant="label">Profile sync active</AppText>
          <AppText variant="caption" color="textMuted">
            Your completed onboarding details are saved to your private account.
          </AppText>
        </View>
      </AppCard>
      <AppCard style={styles.reminderCard}>
        <View style={styles.identityCopy}>
          <AppText variant="label">Daily horoscope reminder</AppText>
          <AppText variant="caption" color="textMuted">
            A local reminder at {preferences?.reminderTime ?? '09:00'} in your device time zone.
          </AppText>
        </View>
        <Switch
          value={preferences?.dailyHoroscopeEnabled ?? false}
          disabled={!preferences || savingReminder}
          onValueChange={(value) => void setDailyReminder(value)}
          trackColor={{ false: theme.colors.border, true: theme.colors.violet }}
        />
      </AppCard>
      <AppButton title="View birth profile" onPress={() => router.push('/onboarding/review')} />
      <AppButton title="Sign out" variant="outline" onPress={logout} />
      <BottomNavigation active="profile" authenticated />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: theme.spacing.lg, paddingTop: theme.spacing.sm, paddingBottom: theme.spacing.lg },
  copy: { gap: theme.spacing.sm },
  identityCard: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md },
  avatar: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.gold,
  },
  identityCopy: { flex: 1, gap: 4 },
  statusCard: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md },
  reminderCard: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md },
});
