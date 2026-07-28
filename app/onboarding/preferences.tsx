import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppText } from '@/components/common';
import { ContinueButton, OnboardingLayout, SelectableChip } from '@/components/onboarding';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/store/appStore';
import { interestOptions, type ExplanationStyle, type PreferredLanguage } from '@/types/profile';
const languages: PreferredLanguage[] = ['English', 'Hindi', 'Hinglish'];
const styles: ExplanationStyle[] = [
  'Simple explanations',
  'Traditional',
  'Detailed',
  'Practical guidance',
];
export default function PreferencesScreen() {
  const profile = useAppStore((state) => state.profile);
  const update = useAppStore((state) => state.updateProfileField);
  const toggle = useAppStore((state) => state.toggleInterest);
  return (
    <OnboardingLayout
      step={5}
      title="What feels most relevant?"
      description="Choose a few optional interests to help shape your future AI Astrologer experience."
    >
      <View style={layout.section}>
        <AppText variant="label">Your interests</AppText>
        <View style={layout.chips}>
          {interestOptions.map((interest) => (
            <SelectableChip
              key={interest}
              label={interest}
              selected={profile.interests.includes(interest)}
              onPress={() => toggle(interest)}
            />
          ))}
        </View>
      </View>
      <View style={layout.section}>
        <AppText variant="label">Preferred language</AppText>
        <View style={layout.chips}>
          {languages.map((language) => (
            <SelectableChip
              key={language}
              label={language}
              selected={profile.preferredLanguage === language}
              onPress={() => update('preferredLanguage', language)}
            />
          ))}
        </View>
      </View>
      <View style={layout.section}>
        <AppText variant="label">Astrology style</AppText>
        <View style={layout.chips}>
          {styles.map((style) => (
            <SelectableChip
              key={style}
              label={style}
              selected={profile.explanationStyle === style}
              onPress={() => update('explanationStyle', style)}
            />
          ))}
        </View>
      </View>
      <ContinueButton
        title="Review your details"
        onPress={() => router.push('/onboarding/review')}
      />
    </OnboardingLayout>
  );
}
const layout = StyleSheet.create({
  section: { gap: theme.spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
});
