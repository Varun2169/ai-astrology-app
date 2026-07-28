import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common';
import { theme } from '@/constants/theme';
export function DemoPrivacyNotice() {
  return (
    <View style={styles.notice}>
      <Ionicons name="shield-checkmark-outline" size={18} color={theme.colors.violetSoft} />
      <AppText variant="caption" color="textMuted" style={styles.text}>
        Your profile stays on this device until you sign in. You can edit it later at any time.
      </AppText>
    </View>
  );
}
const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
  },
  text: { flex: 1 },
});
