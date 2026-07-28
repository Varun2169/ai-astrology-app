import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common';
import {
  ContinueButton,
  DemoPrivacyNotice,
  OnboardingLayout,
  ReviewSection,
} from '@/components/onboarding';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/store/appStore';
export default function ReviewScreen() {
  const profile = useAppStore((state) => state.profile);
  const complete = useAppStore((state) => state.completeOnboarding);
  const confirm = async () => {
    await complete();
    router.replace('/onboarding/complete');
  };
  return (
    <OnboardingLayout
      step={6}
      title="Review your cosmic profile"
      description="Make sure everything looks right. You can return and edit any detail."
    >
      <View style={styles.sections}>
        <ReviewSection title="Name" onEdit={() => router.push('/onboarding/name')}>
          <AppText>{profile.fullName}</AppText>
          {profile.displayName ? (
            <AppText variant="caption" color="textMuted">
              Shown as {profile.displayName}
            </AppText>
          ) : null}
        </ReviewSection>
        <ReviewSection
          title="Birth details"
          onEdit={() => router.push('/onboarding/date-of-birth')}
        >
          <AppText>{profile.dateOfBirth ?? 'Not set'}</AppText>
          <AppText variant="caption" color="textMuted">
            {profile.birthTimeKnown ? profile.birthTime : 'Birth time unknown'}
          </AppText>
        </ReviewSection>
        <ReviewSection title="Birthplace" onEdit={() => router.push('/onboarding/location')}>
          <AppText>
            {[profile.birthCity, profile.birthRegion, profile.birthCountry]
              .filter(Boolean)
              .join(', ')}
          </AppText>
          <AppText variant="caption" color="textMuted">
            Location coordinates will be added in a later phase.
          </AppText>
        </ReviewSection>
        <ReviewSection title="Preferences" onEdit={() => router.push('/onboarding/preferences')}>
          <AppText variant="caption">
            {profile.interests.length ? profile.interests.join(' · ') : 'No interests selected yet'}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {profile.preferredLanguage} · {profile.explanationStyle}
          </AppText>
        </ReviewSection>
      </View>
      <DemoPrivacyNotice />
      <ContinueButton title="Confirm and create my profile" onPress={() => void confirm()} />
    </OnboardingLayout>
  );
}
const styles = StyleSheet.create({ sections: { gap: theme.spacing.sm } });
