import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { theme } from '@/constants/theme';

type AppCardProps = {
  children: ReactNode;
  title?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};
export function AppCard({ children, title, onPress, style }: AppCardProps) {
  const content = (
    <>
      {title && (
        <AppText variant="subheading" style={styles.title}>
          {title}
        </AppText>
      )}
      {children}
    </>
  );
  const shared = [styles.card, style];
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [shared, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={shared}>{content}</View>
  );
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(28, 35, 58, 0.94)',
    borderWidth: 1,
    borderColor: 'rgba(122, 132, 164, 0.35)',
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    ...theme.shadows.card,
  },
  title: { marginBottom: theme.spacing.sm },
  pressed: { opacity: 0.82 },
});
