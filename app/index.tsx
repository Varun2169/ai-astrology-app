import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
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
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import { firstName } from '@/utils/profile';

const quickActions = [
  { label: 'AI Guide', icon: 'sparkles-outline' as const, tone: 'violet' },
  { label: 'Kundli', icon: 'planet-outline' as const, tone: 'gold' },
  { label: 'Horoscope', icon: 'sunny-outline' as const, tone: 'violet' },
  { label: 'Consult', icon: 'people-outline' as const, tone: 'gold' },
];

const timeGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

export default function HomeScreen() {
  const hasCompletedOnboarding = useAppStore((state) => state.hasCompletedOnboarding);
  const profile = useAppStore((state) => state.profile);
  const session = useAuthStore((state) => state.session);
  const hasBirthDetails = Boolean(profile.dateOfBirth && profile.birthCity);
  const name = hasCompletedOnboarding ? firstName(profile) : 'Seeker';

  return (
    <ScreenContainer contentStyle={styles.content}>
      <AppHeader
        initial={name.slice(0, 1)}
        subtitle={hasBirthDetails ? 'Birth profile saved' : 'Complete your birth profile'}
        onProfilePress={() => router.push(session ? '/account' : '/auth')}
      />

      <View style={styles.greeting}>
        <AppText variant="heading">
          {timeGreeting()}, {name}
        </AppText>
        <AppText color="textMuted">A quieter moment to check in with your inner sky.</AppText>
      </View>

      <LinearGradient
        colors={['#2F1F56', '#1B2340', '#171D33']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={[styles.orbit, styles.orbitOne]} />
        <View style={[styles.orbit, styles.orbitTwo]} />
        <View style={styles.heroEyebrow}>
          <Ionicons name="sparkles" size={15} color={theme.colors.gold} />
          <AppText variant="caption" color="gold">
            AI ASTROLOGER
          </AppText>
        </View>
        <AppText variant="heading" style={styles.heroTitle}>
          Ask with intention.
        </AppText>
        <AppText color="textMuted" style={styles.heroCopy}>
          {hasBirthDetails
            ? 'Ask your guide for Vedic, chart-grounded answers using your saved birth profile.'
            : 'Create a birth profile now, so future chart guidance can be made personal.'}
        </AppText>
        <AppButton
          title={hasBirthDetails ? 'Prepare my profile' : 'Add birth details'}
          fullWidth={false}
          leftIcon={<Ionicons name="arrow-forward" size={17} color={theme.colors.background} />}
          onPress={() => router.push(hasBirthDetails ? '/onboarding/review' : '/onboarding')}
          style={styles.heroButton}
        />
      </LinearGradient>

      <View style={styles.sectionHeader}>
        <AppText variant="subheading">Quick insights</AppText>
        <AppText variant="caption" color="textMuted">
          Built around your profile
        </AppText>
      </View>
      <View style={styles.quickGrid}>
        {quickActions.map((action) => (
          <Pressable
            key={action.label}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={() => {
              if (action.label === 'AI Guide') return router.push('/ai-chat');
              if (action.label === 'Kundli') return router.push('/kundli');
              if (action.label === 'Horoscope') return router.push('/horoscope');
              return router.push('/astrologers');
            }}
            style={({ pressed }) => [styles.quickAction, pressed && styles.pressed]}
          >
            <View
              style={[
                styles.quickIcon,
                action.tone === 'gold' ? styles.goldIcon : styles.violetIcon,
              ]}
            >
              <Ionicons
                name={action.icon}
                size={22}
                color={action.tone === 'gold' ? theme.colors.background : theme.colors.text}
              />
            </View>
            <AppText variant="label">{action.label}</AppText>
          </Pressable>
        ))}
      </View>

      <AppCard style={styles.profileCard} onPress={() => router.push('/onboarding/review')}>
        <View style={styles.profileIcon}>
          <Ionicons name="person-outline" size={22} color={theme.colors.gold} />
        </View>
        <View style={styles.profileCopy}>
          <AppText variant="label">Your birth profile</AppText>
          <AppText variant="caption" color="textMuted" numberOfLines={2}>
            {hasBirthDetails
              ? `${profile.dateOfBirth} · ${[profile.birthCity, profile.birthCountry].filter(Boolean).join(', ')}`
              : 'Add your birth date, time, and place to prepare your kundli.'}
          </AppText>
        </View>
        <Ionicons name="chevron-forward" size={20} color={theme.colors.goldSoft} />
      </AppCard>

      <AppCard style={styles.emptyCard}>
        <View style={styles.emptyIcon}>
          <Ionicons name="sunny-outline" size={23} color={theme.colors.gold} />
        </View>
        <View style={styles.profileCopy}>
          <AppText variant="label">Daily guidance, when you’re ready</AppText>
          <AppText variant="caption" color="textMuted">
            Generate a verified, chart-based daily reading whenever you are ready.
          </AppText>
        </View>
      </AppCard>

      <View style={styles.sectionHeader}>
        <AppText variant="subheading">Your journey</AppText>
        {session ? (
          <AppText variant="caption" color="success">
            Synced
          </AppText>
        ) : null}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.journeyRow}
      >
        <AppCard style={styles.journeyCard}>
          <Ionicons name="shield-checkmark-outline" size={22} color={theme.colors.violetSoft} />
          <AppText variant="label">Private by design</AppText>
          <AppText variant="caption" color="textMuted">
            {session
              ? 'Your profile is linked to your account.'
              : 'Your profile stays on this device until you sign in.'}
          </AppText>
        </AppCard>
        <AppCard style={styles.journeyCard}>
          <Ionicons name="chatbubble-ellipses-outline" size={22} color={theme.colors.gold} />
          <AppText variant="label">AI conversations</AppText>
          <AppText variant="caption" color="textMuted">
            Start a chart-grounded conversation with your astrology guide.
          </AppText>
        </AppCard>
      </ScrollView>

      <AppText variant="caption" color="textMuted" align="center" style={styles.disclaimer}>
        Astrology is for personal reflection and entertainment, not professional advice.
      </AppText>
      <BottomNavigation active="home" authenticated={Boolean(session)} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: theme.spacing.sm, paddingBottom: theme.spacing.lg, gap: theme.spacing.lg },
  greeting: { gap: theme.spacing.xs },
  hero: {
    minHeight: 286,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 210, 31, 0.45)',
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    justifyContent: 'flex-end',
    ...theme.shadows.card,
  },
  orbit: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: theme.radius.pill,
  },
  orbitOne: { width: 320, height: 320, right: -78, top: -128 },
  orbitTwo: { width: 205, height: 205, right: -10, top: -67 },
  heroEyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginBottom: 10,
  },
  heroTitle: { fontSize: 30, lineHeight: 37 },
  heroCopy: { maxWidth: '85%', marginTop: theme.spacing.sm },
  heroButton: { alignSelf: 'flex-start', marginTop: theme.spacing.lg },
  sectionHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  quickAction: {
    width: '48.5%',
    minHeight: 132,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(122, 132, 164, 0.36)',
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
  },
  pressed: { opacity: 0.78 },
  quickIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
  },
  goldIcon: { backgroundColor: theme.colors.gold },
  violetIcon: { backgroundColor: theme.colors.violet },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md },
  profileIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: 'rgba(255, 210, 31, 0.12)',
  },
  profileCopy: { flex: 1, gap: 3 },
  emptyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    backgroundColor: 'rgba(45, 31, 80, 0.58)',
  },
  emptyIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: 'rgba(255, 210, 31, 0.11)',
  },
  journeyRow: { gap: theme.spacing.md, paddingRight: theme.spacing.md },
  journeyCard: { width: 242, minHeight: 144, gap: theme.spacing.sm },
  disclaimer: { paddingHorizontal: theme.spacing.md },
});
