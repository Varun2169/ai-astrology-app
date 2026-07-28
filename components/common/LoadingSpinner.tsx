import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { theme } from '@/constants/theme';
export function LoadingSpinner({ message }: { message?: string }) {
  return (
    <View accessibilityRole="progressbar" style={styles.container}>
      <ActivityIndicator size="large" color={theme.colors.gold} />
      {message && <AppText color="textMuted">{message}</AppText>}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
});
