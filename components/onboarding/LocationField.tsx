import { View } from 'react-native';
import { FormInput } from './FormInput';
import { theme } from '@/constants/theme';
export function LocationField({
  city,
  region,
  country,
  onCity,
  onRegion,
  onCountry,
}: {
  city: string;
  region: string;
  country: string;
  onCity: (value: string) => void;
  onRegion: (value: string) => void;
  onCountry: (value: string) => void;
}) {
  return (
    <View style={{ gap: theme.spacing.md }}>
      <FormInput
        label="Birth city"
        placeholder="e.g. Mumbai"
        value={city}
        onChangeText={onCity}
        autoCapitalize="words"
      />
      <FormInput
        label="State or region"
        placeholder="Optional"
        value={region}
        onChangeText={onRegion}
        autoCapitalize="words"
      />
      <FormInput
        label="Country"
        placeholder="e.g. India"
        value={country}
        onChangeText={onCountry}
        autoCapitalize="words"
      />
    </View>
  );
}
