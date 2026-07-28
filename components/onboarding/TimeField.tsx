import { StyleSheet, View } from 'react-native';
import { FormInput } from './FormInput';
import { SelectableChip } from './SelectableChip';
import { theme } from '@/constants/theme';
export function TimeField({
  hour,
  minute,
  period,
  disabled,
  onHour,
  onMinute,
  onPeriod,
}: {
  hour: string;
  minute: string;
  period: 'AM' | 'PM';
  disabled: boolean;
  onHour: (value: string) => void;
  onMinute: (value: string) => void;
  onPeriod: (value: 'AM' | 'PM') => void;
}) {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.input}>
          <FormInput
            label="Hour"
            placeholder="HH"
            value={hour}
            onChangeText={onHour}
            keyboardType="number-pad"
            maxLength={2}
            editable={!disabled}
          />
        </View>
        <View style={styles.input}>
          <FormInput
            label="Minute"
            placeholder="MM"
            value={minute}
            onChangeText={onMinute}
            keyboardType="number-pad"
            maxLength={2}
            editable={!disabled}
          />
        </View>
      </View>
      <View style={styles.periods}>
        <SelectableChip
          label="AM"
          selected={period === 'AM'}
          onPress={() => !disabled && onPeriod('AM')}
        />
        <SelectableChip
          label="PM"
          selected={period === 'PM'}
          onPress={() => !disabled && onPeriod('PM')}
        />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { gap: theme.spacing.md },
  row: { flexDirection: 'row', gap: theme.spacing.sm },
  input: { flex: 1 },
  periods: { flexDirection: 'row', gap: theme.spacing.sm },
});
