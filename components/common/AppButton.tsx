import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { AppText } from './AppText';
import { theme } from '@/constants/theme';

type AppButtonProps = Omit<ComponentProps<typeof Pressable>, 'children' | 'style'> & {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline';
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function AppButton({
  title,
  variant = 'primary',
  loading = false,
  disabled,
  fullWidth = true,
  leftIcon,
  style,
  ...props
}: AppButtonProps) {
  const inactive = disabled || loading;
  const foreground = variant === 'primary' ? 'background' : 'text';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={inactive}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        fullWidth && styles.fullWidth,
        (pressed || inactive) && styles.inactive,
        style,
      ]}
      {...props}
    >
      <View style={styles.content}>
        {loading ? <ActivityIndicator color={theme.colors[foreground]} /> : leftIcon}
        <AppText variant="label" color={foreground}>
          {title}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    paddingHorizontal: theme.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.md,
  },
  fullWidth: { alignSelf: 'stretch' },
  primary: { backgroundColor: theme.colors.gold },
  secondary: { backgroundColor: theme.colors.surfaceElevated },
  outline: {
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  inactive: { opacity: 0.58 },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
  },
});
