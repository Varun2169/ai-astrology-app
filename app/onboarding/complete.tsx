import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppCard, AppText, ScreenContainer } from '@/components/common';
import { ContinueButton } from '@/components/onboarding';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/store/appStore';
import { firstName } from '@/utils/profile';
export default function CompletionScreen() {
  const profile = useAppStore((state) => state.profile);
  return (
    <ScreenContainer contentStyle={styles.content}>
      <LinearGradient
        colors={['rgba(66, 37, 115, 0.84)', 'rgba(23, 29, 51, 0.3)']}
        style={styles.hero}
      >
        <View style={styles.check}>
          <Ionicons name="checkmark" size={42} color={theme.colors.background} />
        </View>
        <AppText variant="display" align="center">
          Your profile is ready, {firstName(profile)}
        </AppText>
        <AppText color="textMuted" align="center">
          We’ve saved your birth details securely on this device and prepared them for your future
          cosmic profile.
        </AppText>
      </LinearGradient>
      <AppCard>
        <AppText variant="subheading">What happens next</AppText>
        <AppText color="textMuted" style={styles.note}>
          Your birth chart and AI Astrologer will arrive in future phases. For now, your profile is
          ready whenever you return.
        </AppText>
      </AppCard>
      <ContinueButton title="Explore your home" onPress={() => router.replace('/')} />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  content: { flex: 1, justifyContent: 'center', gap: theme.spacing.xl },
  hero: {
    alignItems: 'center',
    gap: theme.spacing.md,
    padding: theme.spacing.xl,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 210, 31, 0.26)',
  },
  check: {
    width: 82,
    height: 82,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.gold,
    ...theme.shadows.card,
  },
  note: { marginTop: theme.spacing.sm },
});
