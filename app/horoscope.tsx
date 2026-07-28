import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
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
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import { getDailyHoroscope, type DailyHoroscope } from '@/services/supabase/horoscopeService';
import { firstName } from '@/utils/profile';

const periods = ['Daily', 'Weekly', 'Monthly'];

export default function HoroscopeScreen() {
  const profile = useAppStore((state) => state.profile);
  const session = useAuthStore((state) => state.session);
  const [horoscope, setHoroscope] = useState<DailyHoroscope>();
  const [generatedAt, setGeneratedAt] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const ready = Boolean(
    session &&
    profile.dateOfBirth &&
    profile.birthCity &&
    profile.birthTimeKnown &&
    profile.birthTime,
  );
  const panchang = horoscope?.panchang;

  const loadHoroscope = async () => {
    if (!session) {
      router.push('/auth');
      return;
    }
    if (!ready) {
      router.push('/onboarding/review');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const result = await getDailyHoroscope();
      setHoroscope(result.horoscope);
      setGeneratedAt(result.generatedAt);
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : 'Could not load your daily horoscope.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer contentStyle={styles.content}>
      <AppHeader
        initial={firstName(profile).slice(0, 1)}
        subtitle={ready ? 'Personalised daily insight' : 'Birth profile needed'}
        onProfilePress={() => router.push(session ? '/account' : '/auth')}
      />
      <View style={styles.copy}>
        <AppText variant="display">Horoscope</AppText>
        <AppText color="textMuted">
          Your daily reading is calculated from your birth chart, dasha, gochar, and Panchang.
        </AppText>
      </View>
      <View style={styles.tabs}>
        {periods.map((period, index) => (
          <Pressable key={period} disabled={index !== 0} style={[styles.tab, index === 0 && styles.tabActive]}>
            <AppText variant="label" color={index === 0 ? 'background' : 'textMuted'}>
              {period}
            </AppText>
          </Pressable>
        ))}
      </View>

      {horoscope ? (
        <>
          <AppCard style={styles.themeCard}>
            <View style={styles.sun}>
              <Ionicons name="sunny-outline" size={36} color={theme.colors.gold} />
            </View>
            <View style={styles.themeCopy}>
              <AppText variant="caption" color="goldSoft">
                TODAY’S THEME
              </AppText>
              <AppText variant="heading">
                {horoscope.theme?.headline ?? 'Your daily chart guidance'}
              </AppText>
              {horoscope.theme?.primary_influence ? (
                <AppText color="textMuted">{horoscope.theme.primary_influence}</AppText>
              ) : null}
            </View>
          </AppCard>

          {horoscope.narrative?.summary ? (
            <AppCard style={styles.summaryCard}>
              <AppText variant="subheading">Your day at a glance</AppText>
              <AppText>{horoscope.narrative.summary}</AppText>
              {horoscope.narrative.opportunity ? (
                <View style={styles.noteRow}>
                  <Ionicons name="sparkles-outline" size={19} color={theme.colors.gold} />
                  <AppText style={styles.noteCopy}>{horoscope.narrative.opportunity}</AppText>
                </View>
              ) : null}
              {horoscope.narrative.caution ? (
                <View style={styles.noteRow}>
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={19}
                    color={theme.colors.violetSoft}
                  />
                  <AppText style={styles.noteCopy}>{horoscope.narrative.caution}</AppText>
                </View>
              ) : null}
              {horoscope.narrative.best_use ? (
                <View style={styles.noteRow}>
                  <Ionicons name="compass-outline" size={19} color={theme.colors.success} />
                  <AppText style={styles.noteCopy}>{horoscope.narrative.best_use}</AppText>
                </View>
              ) : null}
            </AppCard>
          ) : null}

          {horoscope.sections?.length ? (
            <View style={styles.sections}>
              <AppText variant="subheading">Areas of focus</AppText>
              {horoscope.sections.map((section, index) => (
                <AppCard
                  key={`${section.key ?? section.title}-${index}`}
                  style={styles.sectionCard}
                >
                  <View style={styles.sectionHeader}>
                    <AppText variant="label">
                      {section.title ?? section.key ?? 'Daily focus'}
                    </AppText>
                    {typeof section.score === 'number' ? (
                      <AppText variant="label" color="gold">
                        {section.score}/100
                      </AppText>
                    ) : null}
                  </View>
                  {section.summary ? <AppText color="textMuted">{section.summary}</AppText> : null}
                  {section.advice ? <AppText>{section.advice}</AppText> : null}
                </AppCard>
              ))}
            </View>
          ) : null}

          {panchang?.weekday || panchang?.tithi?.name || panchang?.nakshatra?.name ? (
            <AppCard style={styles.panchangCard}>
              <AppText variant="subheading">Today’s Panchang</AppText>
              <AppText color="textMuted">
                {[panchang.weekday, panchang.tithi?.name, panchang.nakshatra?.name]
                  .filter(Boolean)
                  .join(' · ')}
              </AppText>
            </AppCard>
          ) : null}
        </>
      ) : (
        <AppCard style={styles.emptyState}>
          <View style={styles.sun}>
            <Ionicons name="sunny-outline" size={44} color={theme.colors.gold} />
          </View>
          <AppText variant="heading" align="center">
            Your daily insight is ready
          </AppText>
          <AppText color="textMuted" align="center">
            Generate a daily reading based on your actual chart data—not a generic zodiac sign.
          </AppText>
        </AppCard>
      )}
      {error ? <AppText color="error">{error}</AppText> : null}
      {generatedAt ? <AppText variant="caption" color="success">Saved privately to your reading history · {new Date(generatedAt).toLocaleDateString()}</AppText> : null}
      <AppButton
        title={horoscope ? 'Refresh today’s horoscope' : 'Get today’s horoscope'}
        loading={isLoading}
        onPress={() => void loadHoroscope()}
      />
      <AppText variant="caption" color="textMuted" align="center">
        Weekly and monthly insights will appear when verified provider data is available. Astrology is reflective guidance, not a guarantee or professional advice.
      </AppText>
      <BottomNavigation active="home" authenticated={Boolean(session)} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: theme.spacing.sm, paddingBottom: theme.spacing.lg, gap: theme.spacing.lg },
  copy: { gap: theme.spacing.sm },
  tabs: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    padding: 5,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 42,
    borderRadius: theme.radius.pill,
  },
  tabActive: { backgroundColor: theme.colors.gold },
  themeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    backgroundColor: 'rgba(45, 31, 80, 0.58)',
  },
  sun: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: 'rgba(255, 210, 31, 0.11)',
  },
  themeCopy: { flex: 1, gap: theme.spacing.xs },
  summaryCard: { gap: theme.spacing.md },
  noteRow: { flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.sm },
  noteCopy: { flex: 1 },
  sections: { gap: theme.spacing.sm },
  sectionCard: { gap: theme.spacing.sm },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: theme.spacing.md },
  panchangCard: { gap: theme.spacing.xs },
  emptyState: {
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.xxl,
    backgroundColor: 'rgba(45, 31, 80, 0.58)',
  },
});
