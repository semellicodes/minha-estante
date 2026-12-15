import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { radius, spacing } from '../theme/spacing';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';

interface FilterChipProps {
  readonly label: string;
  readonly selected: boolean;
  readonly onPress: () => void;
}

export function FilterChip({ label, selected, onPress }: FilterChipProps): React.JSX.Element {
  const { palette } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        {
          borderColor: selected ? palette.accent : palette.border,
          backgroundColor: selected ? palette.accent : 'transparent',
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <AppText variant="meta" style={{ color: selected ? palette.accentText : palette.textSecondary }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
});
