import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { theme } from '@/constants/theme';

type AppHeaderProps = {
  title?: string;
  subtitle?: string;
  initial?: string;
  onProfilePress?: () => void;
};

export function AppHeader({
  title = 'AI Astrology',
  subtitle,
  initial = 'A',
  onProfilePress,
}: AppHeaderProps) {
  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        disabled={!onProfilePress}
        onPress={onProfilePress}
        style={styles.identity}
      >
        <View style={styles.avatar}>
          <AppText variant="label" color="background">
            {initial.toUpperCase()}
          </AppText>
        </View>
        <View>
          <AppText variant="label">{title}</AppText>
          {subtitle ? (
            <AppText variant="caption" color="textMuted">
              {subtitle}
            </AppText>
          ) : null}
        </View>
      </Pressable>
      <View accessibilityLabel="Notifications are not configured yet" style={styles.bell}>
        <Ionicons name="notifications-outline" color={theme.colors.goldSoft} size={22} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  identity: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  avatar: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.gold,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  bell: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
});
