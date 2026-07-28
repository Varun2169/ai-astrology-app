import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppCard, AppText } from '@/components/common';
import { theme } from '@/constants/theme';
export function ReviewSection({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: ReactNode;
}) {
  return (
    <AppCard style={styles.card}>
      <View style={styles.header}>
        <AppText variant="label">{title}</AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit ${title}`}
          onPress={onEdit}
          hitSlop={8}
        >
          <AppText variant="caption" color="gold">
            Edit <Ionicons name="create-outline" size={13} color={theme.colors.gold} />
          </AppText>
        </Pressable>
      </View>
      {children}
    </AppCard>
  );
}
const styles = StyleSheet.create({
  card: { gap: theme.spacing.sm },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
