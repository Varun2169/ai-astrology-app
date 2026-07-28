import { forwardRef, useState, type ComponentProps, type ReactNode } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { AppText } from './AppText';
import { theme } from '@/constants/theme';

type AppInputProps = ComponentProps<typeof TextInput> & {
  label?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
};

export const AppInput = forwardRef<TextInput, AppInputProps>(
  (
    {
      label,
      error,
      leftIcon,
      rightIcon,
      editable = true,
      multiline,
      style,
      onFocus,
      onBlur,
      ...props
    },
    ref,
  ) => {
    const [focused, setFocused] = useState(false);
    return (
      <View style={styles.wrapper}>
        {label && (
          <AppText variant="label" style={styles.label}>
            {label}
          </AppText>
        )}
        <View
          style={[
            styles.field,
            focused && styles.focused,
            Boolean(error) && styles.error,
            !editable && styles.disabled,
            multiline && styles.multiline,
          ]}
        >
          {leftIcon}
          <TextInput
            ref={ref}
            editable={editable}
            multiline={multiline}
            placeholderTextColor={theme.colors.textMuted}
            accessibilityLabel={label ?? props.placeholder}
            style={[styles.input, style]}
            onFocus={(event) => {
              setFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setFocused(false);
              onBlur?.(event);
            }}
            {...props}
          />
          {rightIcon}
        </View>
        {error && (
          <AppText variant="caption" color="error">
            {error}
          </AppText>
        )}
      </View>
    );
  },
);
AppInput.displayName = 'AppInput';
const styles = StyleSheet.create({
  wrapper: { gap: theme.spacing.xs },
  label: { marginBottom: theme.spacing.xs },
  field: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: 'rgba(23, 29, 51, 0.92)',
  },
  input: {
    flex: 1,
    color: theme.colors.text,
    fontSize: theme.typography.body,
    paddingVertical: theme.spacing.sm,
  },
  focused: { borderColor: theme.colors.gold },
  error: { borderColor: theme.colors.error },
  disabled: { opacity: 0.55 },
  multiline: { alignItems: 'flex-start', minHeight: 110, paddingVertical: theme.spacing.sm },
});
