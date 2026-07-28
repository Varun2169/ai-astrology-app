import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import {
  DateField,
  OnboardingLayout,
  ContinueButton,
  ValidationMessage,
} from '@/components/onboarding';
import { useAppStore } from '@/store/appStore';
const parseDate = (value: string | null) => (value ? value.split('-') : ['', '', '']);
export default function DateOfBirthScreen() {
  const saved = useAppStore((state) => state.profile.dateOfBirth);
  const setBirthDate = useAppStore((state) => state.setBirthDate);
  const [initialYear, initialMonth, initialDay] = useMemo(() => parseDate(saved), [saved]);
  const [day, setDay] = useState(initialDay);
  const [month, setMonth] = useState(initialMonth);
  const [year, setYear] = useState(initialYear);
  const [error, setError] = useState('');
  const next = () => {
    const numericYear = Number(year),
      numericMonth = Number(month),
      numericDay = Number(day);
    const date = new Date(numericYear, numericMonth - 1, numericDay);
    const minimumYear = 1900;
    const valid =
      year.length === 4 &&
      date.getFullYear() === numericYear &&
      date.getMonth() === numericMonth - 1 &&
      date.getDate() === numericDay &&
      date <= new Date() &&
      numericYear >= minimumYear;
    if (!valid) return setError(`Enter a valid date from ${minimumYear} to today.`);
    setBirthDate(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`);
    router.push('/onboarding/time-of-birth');
  };
  return (
    <OnboardingLayout
      step={2}
      title="When were you born?"
      description="Your birth date anchors the foundations of your cosmic profile."
    >
      <DateField
        day={day}
        month={month}
        year={year}
        onDay={(v) => {
          setDay(v);
          setError('');
        }}
        onMonth={(v) => {
          setMonth(v);
          setError('');
        }}
        onYear={(v) => {
          setYear(v);
          setError('');
        }}
      />
      <ValidationMessage message={error} />
      <ContinueButton onPress={next} />
    </OnboardingLayout>
  );
}
