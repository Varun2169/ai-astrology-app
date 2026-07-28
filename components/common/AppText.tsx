import type { ComponentProps } from 'react';
import { StyleSheet, Text } from 'react-native';
import { theme, type ThemeColor } from '@/constants/theme';

type AppTextProps = ComponentProps<typeof Text> & {
  variant?: 'display' | 'heading' | 'subheading' | 'body' | 'caption' | 'label';
  color?: ThemeColor;
  align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
};

export function AppText({
  variant = 'body',
  color = 'text',
  align,
  style,
  children,
  ...props
}: AppTextProps) {
  return (
    <Text
      style={[
        styles.base,
        styles[variant],
        { color: theme.colors[color], textAlign: align },
        style,
      ]}
      {...props}
    >
      {children ?? ''}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: { fontWeight: theme.fontWeights.regular },
  display: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: theme.fontWeights.bold,
    letterSpacing: -0.7,
  },
  heading: {
    fontSize: theme.typography.heading,
    lineHeight: 31,
    fontWeight: theme.fontWeights.bold,
  },
  subheading: {
    fontSize: theme.typography.subheading,
    lineHeight: 25,
    fontWeight: theme.fontWeights.semibold,
  },
  body: { fontSize: theme.typography.body, lineHeight: 24 },
  caption: { fontSize: theme.typography.caption, lineHeight: 19 },
  label: {
    fontSize: theme.typography.label,
    lineHeight: 20,
    fontWeight: theme.fontWeights.semibold,
  },
});
