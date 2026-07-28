import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common';
import { theme } from '@/constants/theme';
export function OnboardingProgress({ step }: { step: number }) {
  return (
    <View style={styles.wrap}>
      <AppText variant="caption" color="textMuted">
        {step} of 6
      </AppText>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${(step / 6) * 100}%` }]} />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { width: 112, gap: 5 },
  track: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: theme.radius.pill, backgroundColor: theme.colors.gold },
});
