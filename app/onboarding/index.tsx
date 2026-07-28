import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppCard, AppText, ScreenContainer } from '@/components/common';
import { ContinueButton, DemoPrivacyNotice } from '@/components/onboarding';
import { theme } from '@/constants/theme';

export default function OnboardingWelcome() {
  return (
    <ScreenContainer contentStyle={styles.content}>
      <LinearGradient
        colors={['rgba(66, 37, 115, 0.84)', 'rgba(23, 29, 51, 0.3)']}
        style={styles.hero}
      >
        <View style={styles.icon}>
          <Ionicons name="sparkles" size={34} color={theme.colors.gold} />
        </View>
        <AppText variant="display" align="center">
          A little closer to your stars
        </AppText>
        <AppText color="textMuted" align="center">
          Your birth details help us prepare personalized astrology insights and, later, meaningful
          conversations with your AI Astrologer.
        </AppText>
      </LinearGradient>
      <AppCard style={styles.card}>
        <View style={styles.point}>
          <Ionicons name="planet-outline" size={20} color={theme.colors.violetSoft} />
          <AppText color="textMuted" style={styles.copy}>
            We’ll use these details to prepare your future cosmic profile.
          </AppText>
        </View>
        <View style={styles.point}>
          <Ionicons name="chatbubble-ellipses-outline" size={20} color={theme.colors.violetSoft} />
          <AppText color="textMuted" style={styles.copy}>
            The AI Astrologer will later use your chart for more personal answers.
          </AppText>
        </View>
      </AppCard>
      <DemoPrivacyNotice />
      <ContinueButton title="Begin Your Journey" onPress={() => router.push('/onboarding/name')} />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  content: { justifyContent: 'center', paddingVertical: theme.spacing.xl, gap: theme.spacing.xl },
  hero: {
    alignItems: 'center',
    gap: theme.spacing.md,
    padding: theme.spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 210, 31, 0.26)',
    borderRadius: theme.radius.lg,
  },
  icon: {
    width: 76,
    height: 76,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: 'rgba(231, 190, 105, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(231, 190, 105, 0.35)',
  },
  card: { gap: theme.spacing.md },
  point: { flexDirection: 'row', gap: theme.spacing.md },
  copy: { flex: 1 },
});
