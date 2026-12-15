import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { radius, spacing } from '../theme/spacing';
import { useTheme } from '../theme/ThemeProvider';
import { typography } from '../theme/typography';
import { AppText } from './AppText';

interface LabeledFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly keyboardType?: 'default' | 'number-pad';
  readonly multiline?: boolean;
}

export function LabeledField({
  label,
  value,
  onChange,
  keyboardType = 'default',
  multiline = false,
}: LabeledFieldProps): React.JSX.Element {
  const { palette } = useTheme();

  return (
    <View style={styles.field}>
      <AppText variant="meta" tone="muted">
        {label.toUpperCase()}
      </AppText>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType={keyboardType}
        multiline={multiline}
        accessibilityLabel={label}
        style={[
          styles.input,
          typography.body,
          { color: palette.textPrimary, borderColor: palette.border },
          multiline && styles.multiline,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  input: {
    borderBottomWidth: StyleSheet.hairlineWidth * 2,
    paddingVertical: spacing.sm,
  },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
});
