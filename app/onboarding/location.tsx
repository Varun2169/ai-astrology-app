import { useState } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';
import { AppText } from '@/components/common';
import {
  ContinueButton,
  LocationField,
  OnboardingLayout,
  ValidationMessage,
} from '@/components/onboarding';
import { useAppStore } from '@/store/appStore';
import { theme } from '@/constants/theme';
export default function LocationScreen() {
  const profile = useAppStore((state) => state.profile);
  const update = useAppStore((state) => state.updateProfileField);
  const [error, setError] = useState('');
  const next = () => {
    if (!profile.birthCity.trim() || !profile.birthCountry.trim())
      return setError('Please add both your birth city and country.');
    update('birthCity', profile.birthCity.trim());
    update('birthRegion', profile.birthRegion.trim());
    update('birthCountry', profile.birthCountry.trim());
    router.push('/onboarding/preferences');
  };
  return (
    <OnboardingLayout
      step={4}
      title="Where were you born?"
      description="We’ll use this to determine the location context for your future chart."
    >
      <LocationField
        city={profile.birthCity}
        region={profile.birthRegion}
        country={profile.birthCountry}
        onCity={(v) => {
          update('birthCity', v);
          setError('');
        }}
        onRegion={(v) => update('birthRegion', v)}
        onCountry={(v) => {
          update('birthCountry', v);
          setError('');
        }}
      />
      <View style={{ gap: theme.spacing.xs }}>
        <AppText variant="caption" color="violetSoft">
          LOCATION LOOKUP COMING LATER
        </AppText>
        <AppText variant="caption" color="textMuted">
          Coordinates, timezone, and place ID will be added only after you choose a location
          suggestion in a future phase.
        </AppText>
      </View>
      <ValidationMessage message={error} />
      <ContinueButton onPress={next} />
    </OnboardingLayout>
  );
}
