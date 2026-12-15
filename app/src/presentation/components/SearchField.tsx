import React from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { radius, spacing } from '../theme/spacing';
import { useTheme } from '../theme/ThemeProvider';
import { typography } from '../theme/typography';

interface SearchFieldProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly placeholder: string;
}

export function SearchField({ value, onChange, placeholder }: SearchFieldProps): React.JSX.Element {
  const { palette } = useTheme();
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={palette.textMuted}
      autoCorrect={false}
      returnKeyType="search"
      accessibilityLabel={placeholder}
      style={[
        styles.field,
        typography.body,
        { color: palette.textPrimary, borderColor: palette.border, backgroundColor: palette.surface },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  field: {
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
});
