import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  AppCard,
  AppHeader,
  AppText,
  BottomNavigation,
  ScreenContainer,
} from '@/components/common';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import { firstName } from '@/utils/profile';

const demoAstrologers = [
  { name: 'Aarav Mehta', speciality: 'Vedic chart patterns', status: 'Online', icon: 'moon-outline' as const },
  { name: 'Mira Sharma', speciality: 'Relationships & timing', status: 'Busy', icon: 'heart-outline' as const },
  { name: 'Kabir Rao', speciality: 'Career & practical guidance', status: 'Offline', icon: 'briefcase-outline' as const },
];

export default function AstrologersScreen() {
  const profile = useAppStore((state) => state.profile);
  const session = useAuthStore((state) => state.session);
  const showDemoNotice = () =>
    Alert.alert('Demo only', 'This is a visual demo. No real astrologer, booking, call, payment, or consultation is available.');
  return (
    <ScreenContainer contentStyle={styles.content}>
      <AppHeader
        initial={firstName(profile).slice(0, 1)}
        subtitle="Demo marketplace"
        onProfilePress={() => router.push(session ? '/account' : '/auth')}
      />
      <View style={styles.copy}>
        <AppText variant="display">Consult</AppText>
        <AppText color="textMuted">Explore how a future consultation space could feel.</AppText>
      </View>
      <AppCard style={styles.notice}>
        <Ionicons name="information-circle-outline" size={24} color={theme.colors.gold} />
        <View style={styles.flex}>
          <AppText variant="label">Demo profiles — not real people</AppText>
          <AppText variant="caption" color="textMuted">No calls, chats, bookings, or payments are available.</AppText>
        </View>
      </AppCard>
      <View style={styles.filters}>
        {['All', 'Vedic', 'Career', 'Love'].map((item, index) => (
          <View key={item} style={[styles.filter, index === 0 && styles.filterActive]}>
            <AppText variant="caption" color={index === 0 ? 'background' : 'textMuted'}>{item}</AppText>
          </View>
        ))}
      </View>
      {demoAstrologers.map((astrologer) => (
        <Pressable key={astrologer.name} onPress={showDemoNotice} style={({ pressed }) => [pressed && styles.pressed]}>
          <AppCard style={styles.profileCard}>
            <View style={styles.avatar}><Ionicons name={astrologer.icon} size={27} color={theme.colors.gold} /></View>
            <View style={styles.flex}>
              <View style={styles.nameRow}>
                <AppText variant="heading">{astrologer.name}</AppText>
                <View style={styles.demoBadge}><AppText variant="caption" color="gold">DEMO</AppText></View>
              </View>
              <AppText color="textMuted">{astrologer.speciality}</AppText>
              <AppText variant="caption" color={astrologer.status === 'Online' ? 'success' : 'textMuted'}>{astrologer.status} · Profile preview only</AppText>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.goldSoft} />
          </AppCard>
        </Pressable>
      ))}
      <BottomNavigation active="astrologers" authenticated={Boolean(session)} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: theme.spacing.sm, paddingBottom: theme.spacing.lg, gap: theme.spacing.md },
  copy: { gap: theme.spacing.sm },
  flex: { flex: 1, gap: 4 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, borderColor: 'rgba(255, 210, 31, 0.38)' },
  filters: { flexDirection: 'row', gap: theme.spacing.sm, flexWrap: 'wrap' },
  filter: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: theme.radius.pill, backgroundColor: theme.colors.surface },
  filterActive: { backgroundColor: theme.colors.gold },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md },
  avatar: { width: 56, height: 56, borderRadius: theme.radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(156, 59, 195, 0.28)' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  demoBadge: { borderRadius: theme.radius.pill, borderWidth: 1, borderColor: 'rgba(255, 210, 31, 0.45)', paddingHorizontal: 7, paddingVertical: 3 },
  pressed: { opacity: 0.75 },
});
