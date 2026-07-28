import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText, ScreenContainer } from '@/components/common';
import { theme } from '@/constants/theme';
import { OnboardingProgress } from './OnboardingProgress';

type OnboardingLayoutProps = {
  title: string;
  description: string;
  step?: number;
  children: ReactNode;
};

export function OnboardingLayout({ title, description, step, children }: OnboardingLayoutProps) {
  return (
    <ScreenContainer contentStyle={styles.content}>
      <View style={styles.topRow}>
        <BackButton />
        {step !== undefined && <OnboardingProgress step={step} />}
      </View>
      <LinearGradient
        colors={['rgba(63, 39, 108, 0.88)', 'rgba(23, 29, 51, 0.62)']}
        style={styles.heading}
      >
        <View style={styles.eyebrow}>
          <Ionicons name="sparkles" size={13} color={theme.colors.gold} />
          <AppText variant="caption" color="gold">
            YOUR CELESTIAL PROFILE
          </AppText>
        </View>
        <AppText variant="heading">{title}</AppText>
        <AppText color="textMuted">{description}</AppText>
      </LinearGradient>
      {children}
    </ScreenContainer>
  );
}

export function BackButton() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Go back"
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      style={styles.back}
    >
      <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: theme.spacing.lg, paddingBottom: theme.spacing.xl, gap: theme.spacing.xl },
  topRow: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
  },
  heading: {
    gap: theme.spacing.sm,
    padding: theme.spacing.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 210, 31, 0.24)',
    borderRadius: theme.radius.lg,
  },
  eyebrow: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs },
});
