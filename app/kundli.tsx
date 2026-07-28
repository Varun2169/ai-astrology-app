import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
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
import { firstName } from '@/utils/profile';
import { getVedicChart, type VedicChart } from '@/services/supabase/astrologyService';

type ChartPlanet = VedicChart['planets'][number];

function planetName(planet: ChartPlanet) {
  return planet.name ?? planet.planet ?? 'Planet';
}

function planetSign(planet: ChartPlanet) {
  return planet.sign ?? planet.sign_name;
}

function degreeText(degree?: number) {
  return typeof degree === 'number' ? `${degree.toFixed(1)}°` : null;
}

function placementText(planet: ChartPlanet) {
  return [
    planetSign(planet),
    typeof planet.house === 'number' ? `House ${planet.house}` : null,
    degreeText(planet.degree),
  ]
    .filter(Boolean)
    .join(' · ');
}

export default function KundliScreen() {
  const profile = useAppStore((state) => state.profile);
  const session = useAuthStore((state) => state.session);
  const [chart, setChart] = useState<VedicChart | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const ready = Boolean(
    session && profile.dateOfBirth && profile.birthCity && profile.birthTimeKnown && profile.birthTime,
  );

  const loadChart = async (force = false) => {
    if (!ready) return;
    setError('');
    setIsLoading(true);
    try {
      const result = await getVedicChart(force);
      setChart(result.chart);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load your chart.');
    } finally {
      setIsLoading(false);
    }
  };

  const ascendant = chart?.ascendant;
  const ascendantNakshatra = ascendant?.nakshatra?.name
    ? `${ascendant.nakshatra.name}${ascendant.nakshatra.pada ? ` · Pada ${ascendant.nakshatra.pada}` : ''}`
    : null;
  const sun = chart?.planets.find((planet) => planetName(planet).toLowerCase() === 'sun');
  const moon = chart?.planets.find((planet) => planetName(planet).toLowerCase() === 'moon');
  const chartHighlights = [
    ascendant?.sign ? { label: 'RISING', value: ascendant.sign, detail: degreeText(ascendant.degree) } : null,
    sun && planetSign(sun)
      ? { label: 'SUN', value: planetSign(sun)!, detail: placementText(sun) }
      : null,
    moon && planetSign(moon)
      ? { label: 'MOON', value: planetSign(moon)!, detail: placementText(moon) }
      : null,
  ].filter((item): item is { label: string; value: string; detail: string | null } => item !== null);

  return (
    <ScreenContainer contentStyle={styles.content}>
      <AppHeader
        initial={firstName(profile).slice(0, 1)}
        subtitle="Your birth chart"
        onProfilePress={() => router.push(session ? '/account' : '/auth')}
      />
      <View style={styles.hero}>
        <View style={styles.chartGlyph}>
          <Ionicons name="planet" size={52} color={theme.colors.gold} />
        </View>
        <AppText variant="display" align="center">
          Your Kundli
        </AppText>
        <AppText color="textMuted" align="center">
          A clear home for your chart, planets, houses, and interpretations.
        </AppText>
      </View>
      <AppCard style={styles.birthCard}>
        <View style={styles.row}>
          <Ionicons name="calendar-outline" size={20} color={theme.colors.goldSoft} />
          <AppText variant="caption" color="textMuted">
            DATE
          </AppText>
          <AppText style={styles.value}>{profile.dateOfBirth ?? 'Not added'}</AppText>
        </View>
        <View style={styles.row}>
          <Ionicons name="time-outline" size={20} color={theme.colors.goldSoft} />
          <AppText variant="caption" color="textMuted">
            TIME
          </AppText>
          <AppText style={styles.value}>
            {profile.birthTimeKnown ? (profile.birthTime ?? 'Not added') : 'Unknown'}
          </AppText>
        </View>
        <View style={styles.row}>
          <Ionicons name="location-outline" size={20} color={theme.colors.goldSoft} />
          <AppText variant="caption" color="textMuted">
            PLACE
          </AppText>
          <AppText style={styles.value}>
            {[profile.birthCity, profile.birthCountry].filter(Boolean).join(', ') || 'Not added'}
          </AppText>
        </View>
      </AppCard>
      {chart ? (
        <>
          <AppCard style={styles.resultsIntro}>
            <AppText variant="subheading">Your chart, simply</AppText>
            <AppText color="textMuted">
              These are the main placements calculated from your saved birth details.
            </AppText>
            <View style={styles.highlightGrid}>
              {chartHighlights.map((highlight) => (
                <View key={highlight.label} style={styles.highlightCard}>
                  <AppText variant="caption" color="goldSoft">
                    {highlight.label}
                  </AppText>
                  <AppText variant="subheading" numberOfLines={1}>
                    {highlight.value}
                  </AppText>
                  {highlight.detail ? (
                    <AppText variant="caption" color="textMuted" numberOfLines={1}>
                      {highlight.detail}
                    </AppText>
                  ) : null}
                </View>
              ))}
            </View>
          </AppCard>
          <AppCard style={styles.dataCard}>
            <AppText variant="subheading">Birth-chart details</AppText>
            <View style={styles.dataRow}>
              <View>
                <AppText variant="label">Ascendant</AppText>
                <AppText variant="caption" color="textMuted">
                  The sign rising at your time of birth
                </AppText>
              </View>
              <AppText style={styles.dataValue}>{ascendant?.sign ?? 'Available in chart'}</AppText>
            </View>
            {ascendantNakshatra ? (
              <View style={styles.dataRow}>
                <View>
                  <AppText variant="label">Birth nakshatra</AppText>
                  <AppText variant="caption" color="textMuted">
                    Lunar constellation at birth
                  </AppText>
                </View>
                <AppText style={styles.dataValue}>{ascendantNakshatra}</AppText>
              </View>
            ) : null}
            {chart.metadata?.timezone_used ? (
              <View style={styles.dataRow}>
                <AppText variant="label">Calculation time zone</AppText>
                <AppText style={styles.dataValue}>{chart.metadata.timezone_used}</AppText>
              </View>
            ) : null}
          </AppCard>
          <AppCard style={styles.dataCard}>
            <AppText variant="subheading">Planetary placements</AppText>
            <AppText color="textMuted">
              Where each planet was placed when you were born.
            </AppText>
            {chart.planets.map((planet, index) => (
              <View key={`${planetName(planet)}-${index}`} style={styles.planetRow}>
                <View style={styles.planetIcon}>
                  <Ionicons name="sparkles" size={16} color={theme.colors.gold} />
                </View>
                <View style={styles.planetCopy}>
                  <AppText variant="label">{planetName(planet)}</AppText>
                  {placementText(planet) ? (
                    <AppText variant="caption" color="textMuted">
                      {placementText(planet)}
                    </AppText>
                  ) : null}
                </View>
              </View>
            ))}
          </AppCard>
          <AppText variant="caption" color="textMuted" align="center">
            This is calculated chart data, not a prediction. Personal explanations come next.
          </AppText>
        </>
      ) : (
        <AppCard style={styles.apiCard}>
          <Ionicons name="cloud-download-outline" size={28} color={theme.colors.violetSoft} />
          <View style={styles.apiCopy}>
            <AppText variant="subheading">Your chart is ready to calculate</AppText>
            <AppText color="textMuted">Generate it securely from your saved birth details.</AppText>
          </View>
        </AppCard>
      )}
      {error ? <AppText color="error">{error}</AppText> : null}
      {ready ? (
        <AppButton
          title={chart ? 'Refresh chart' : 'Generate my chart'}
          loading={isLoading}
          onPress={() => void loadChart(Boolean(chart))}
        />
      ) : (
        <AppButton
          title={session ? 'Add complete birth details' : 'Sign in to generate your chart'}
          onPress={() => router.push(session ? '/onboarding/review' : '/auth')}
        />
      )}
      <BottomNavigation active="kundli" authenticated={Boolean(session)} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: theme.spacing.sm, paddingBottom: theme.spacing.lg, gap: theme.spacing.lg },
  hero: { alignItems: 'center', gap: theme.spacing.sm, paddingVertical: theme.spacing.md },
  chartGlyph: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255, 210, 31, 0.5)',
    backgroundColor: 'rgba(61, 37, 104, 0.58)',
  },
  birthCard: { gap: theme.spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  value: { marginLeft: 'auto', maxWidth: '52%', textAlign: 'right' },
  apiCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    backgroundColor: 'rgba(45, 31, 80, 0.62)',
  },
  apiCopy: { flex: 1, gap: 5 },
  resultsIntro: { gap: theme.spacing.md, backgroundColor: 'rgba(45, 31, 80, 0.62)' },
  highlightGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  highlightCard: {
    flexGrow: 1,
    flexBasis: '30%',
    minWidth: 94,
    gap: 3,
    padding: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 210, 31, 0.23)',
    backgroundColor: 'rgba(11, 16, 35, 0.36)',
  },
  dataCard: { gap: theme.spacing.md },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(122, 132, 164, 0.2)',
  },
  dataValue: { maxWidth: '46%', textAlign: 'right', fontWeight: theme.fontWeights.semibold },
  planetRow: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  planetIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: 'rgba(255, 210, 31, 0.11)',
  },
  planetCopy: { flex: 1, gap: 2 },
});
