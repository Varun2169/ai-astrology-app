import { StyleSheet, View } from 'react-native';
import { FormInput } from './FormInput';
import { theme } from '@/constants/theme';
export function DateField({
  day,
  month,
  year,
  onDay,
  onMonth,
  onYear,
}: {
  day: string;
  month: string;
  year: string;
  onDay: (value: string) => void;
  onMonth: (value: string) => void;
  onYear: (value: string) => void;
}) {
  return (
    <View style={styles.row}>
      <FormInput
        label="Day"
        placeholder="DD"
        value={day}
        onChangeText={onDay}
        keyboardType="number-pad"
        maxLength={2}
        style={styles.short}
      />
      <FormInput
        label="Month"
        placeholder="MM"
        value={month}
        onChangeText={onMonth}
        keyboardType="number-pad"
        maxLength={2}
        style={styles.short}
      />
      <FormInput
        label="Year"
        placeholder="YYYY"
        value={year}
        onChangeText={onYear}
        keyboardType="number-pad"
        maxLength={4}
        style={styles.year}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: theme.spacing.sm },
  short: { textAlign: 'center' },
  year: { textAlign: 'center' },
});
