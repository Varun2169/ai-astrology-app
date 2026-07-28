import { useState } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';
import {
  FormInput,
  OnboardingLayout,
  ContinueButton,
  ValidationMessage,
} from '@/components/onboarding';
import { useAppStore } from '@/store/appStore';
import { theme } from '@/constants/theme';
export default function NameScreen() {
  const profile = useAppStore((state) => state.profile);
  const update = useAppStore((state) => state.updateProfileField);
  const [error, setError] = useState('');
  const next = () => {
    const name = profile.fullName.trim();
    if (name.length < 2) return setError('Please enter your full name (at least 2 characters).');
    update('fullName', name);
    update('displayName', profile.displayName.trim());
    router.push('/onboarding/date-of-birth');
  };
  return (
    <OnboardingLayout
      step={1}
      title="What should we call you?"
      description="This helps make your future insights feel personal."
    >
      <View style={{ gap: theme.spacing.md }}>
        <FormInput
          label="Full name"
          placeholder="Your full name"
          value={profile.fullName}
          onChangeText={(value) => {
            update('fullName', value);
            setError('');
          }}
          autoCapitalize="words"
          autoFocus
        />
        <ValidationMessage message={error} />
        <FormInput
          label="Preferred display name"
          placeholder="Optional — what we can call you"
          value={profile.displayName}
          onChangeText={(value) => update('displayName', value)}
          autoCapitalize="words"
        />
      </View>
      <ContinueButton onPress={next} />
    </OnboardingLayout>
  );
}
