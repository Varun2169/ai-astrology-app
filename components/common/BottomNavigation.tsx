import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { AppText } from './AppText';
import { theme } from '@/constants/theme';

type Destination = 'home' | 'ai' | 'kundli' | 'astrologers' | 'profile';

const items: { key: Destination; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'home', label: 'Home', icon: 'sparkles-outline' },
  { key: 'ai', label: 'AI Guide', icon: 'chatbubble-ellipses-outline' },
  { key: 'kundli', label: 'Kundli', icon: 'planet-outline' },
  { key: 'astrologers', label: 'Consult', icon: 'people-outline' },
  { key: 'profile', label: 'Profile', icon: 'person-outline' },
];

export function BottomNavigation({
  active,
  authenticated,
}: {
  active: Destination;
  authenticated: boolean;
}) {
  const navigate = (key: Destination) => {
    if (key === 'home') return router.replace('/');
    if (key === 'profile') return router.push(authenticated ? '/account' : '/auth');
    if (key === 'ai') return router.replace('/ai-chat');
    if (key === 'kundli') return router.replace('/kundli');
    router.replace('/astrologers');
  };

  return (
    <View style={styles.wrap} accessibilityRole="tablist">
      {items.map((item) => {
        const selected = item.key === active;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={item.label}
            onPress={() => navigate(item.key)}
            style={[styles.item, selected && styles.active]}
          >
            <Ionicons
              name={item.icon}
              size={20}
              color={selected ? theme.colors.text : theme.colors.textMuted}
            />
            <AppText variant="caption" color={selected ? 'text' : 'textMuted'} numberOfLines={1}>
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    padding: 8,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(111, 124, 161, 0.25)',
    backgroundColor: '#151B30',
  },
  item: {
    minWidth: 52,
    minHeight: 54,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 2,
    borderRadius: theme.radius.md,
  },
  active: { backgroundColor: theme.colors.violet },
});
