import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { radius, spacing } from '../theme/spacing';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';

type Variant = 'solid' | 'outline' | 'quiet';

interface ActionButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly variant?: Variant;
  readonly disabled?: boolean;
}

export function ActionButton({
  label,
  onPress,
  variant = 'solid',
  disabled = false,
}: ActionButtonProps): React.JSX.Element {
  const { palette } = useTheme();

  const background = variant === 'solid' ? palette.accent : 'transparent';
  const border = variant === 'outline' ? palette.border : 'transparent';
  const textColor = variant === 'solid' ? palette.accentText : palette.textSecondary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: background,
          borderColor: border,
          opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
        },
      ]}
    >
      <AppText variant="meta" style={{ color: textColor }}>
        {label.toUpperCase()}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
  },
});
