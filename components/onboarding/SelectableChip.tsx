import { Pressable, StyleSheet } from 'react-native';
import { AppText } from '@/components/common';
import { theme } from '@/constants/theme';
export function SelectableChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.chip, selected && styles.selected]}
    >
      <AppText variant="caption" color={selected ? 'background' : 'text'}>
        {label}
      </AppText>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
  },
  selected: { borderColor: theme.colors.gold, backgroundColor: theme.colors.gold },
});
