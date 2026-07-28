import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppText } from '@/components/common';
import {
  ContinueButton,
  OnboardingLayout,
  TimeField,
  ValidationMessage,
} from '@/components/onboarding';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/store/appStore';
export default function TimeOfBirthScreen() {
  const profile = useAppStore((state) => state.profile);
  const setBirthTime = useAppStore((state) => state.setBirthTime);
  const existing = profile.birthTime?.split(':') ?? ['', ''];
  const [hour, setHour] = useState(existing[0] || '');
  const [minute, setMinute] = useState(existing[1]?.slice(0, 2) || '');
  const [period, setPeriod] = useState<'AM' | 'PM'>(
    profile.birthTime?.endsWith('PM') ? 'PM' : 'AM',
  );
  const [known, setKnown] = useState(profile.birthTimeKnown);
  const [error, setError] = useState('');
  const next = () => {
    if (!known) {
      setBirthTime(null, false);
      return router.push('/onboarding/location');
    }
    const valid =
      Number(hour) >= 1 && Number(hour) <= 12 && Number(minute) >= 0 && Number(minute) <= 59;
    if (!valid) return setError('Enter a valid time, or choose that your time is unknown.');
    setBirthTime(`${hour.padStart(2, '0')}:${minute.padStart(2, '0')} ${period}`, true);
    router.push('/onboarding/location');
  };
  return (
    <OnboardingLayout
      step={3}
      title="What time were you born?"
      description="An exact birth time improves chart accuracy, but it is completely okay if you don’t know it."
    >
      <TimeField
        hour={hour}
        minute={minute}
        period={period}
        disabled={!known}
        onHour={(value) => {
          setHour(value);
          setError('');
        }}
        onMinute={(value) => {
          setMinute(value);
          setError('');
        }}
        onPeriod={setPeriod}
      />
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: !known }}
        onPress={() => setKnown((value) => !value)}
        style={styles.unknown}
      >
        <View style={[styles.box, !known && styles.checked]}>
          {!known && <AppText color="background">✓</AppText>}
        </View>
        <AppText color="textMuted">I don’t know my exact birth time</AppText>
      </Pressable>
      <ValidationMessage message={error} />
      <ContinueButton onPress={next} />
    </OnboardingLayout>
  );
}
const styles = StyleSheet.create({
  unknown: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  box: {
    width: 22,
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 6,
  },
  checked: { borderColor: theme.colors.gold, backgroundColor: theme.colors.gold },
});
