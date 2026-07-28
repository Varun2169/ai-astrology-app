import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { theme } from '@/constants/theme';
export function ErrorState({
  title,
  message,
  onRetry,
  icon,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
  icon?: ReactNode;
}) {
  return (
    <View style={styles.container}>
      {icon}
      <AppText variant="heading" align="center">
        {title}
      </AppText>
      <AppText color="textMuted" align="center">
        {message}
      </AppText>
      {onRetry && <AppButton title="Try again" variant="outline" onPress={onRetry} />}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
    gap: theme.spacing.md,
  },
});
