import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { spacing } from '../theme/spacing';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';

const MARKS = [1, 2, 3, 4, 5];
const MARK_HEIGHT = 22;
const MARK_WIDTH = 3;

interface RatingInputProps {
  readonly value: number | null;
  readonly onChange: (value: number | null) => void;
}

// Cinco marcas na grade em vez de estrelas: a nota e informacao, nao enfeite.
export function RatingInput({ value, onChange }: RatingInputProps): React.JSX.Element {
  const { palette } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.marks}>
        {MARKS.map((mark) => (
          <Pressable
            key={mark}
            onPress={() => onChange(value === mark ? null : mark)}
            accessibilityRole="button"
            accessibilityLabel={`Dar nota ${mark} de 5`}
            accessibilityState={{ selected: value !== null && mark <= value }}
            hitSlop={spacing.sm}
          >
            <View
              style={[
                styles.mark,
                {
                  backgroundColor:
                    value !== null && mark <= value ? palette.accent : palette.border,
                },
              ]}
            />
          </Pressable>
        ))}
      </View>
      <AppText variant="meta" tone="muted">
        {value === null ? 'Sem nota' : `${value} de 5`}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  marks: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-end' },
  mark: { width: MARK_WIDTH, height: MARK_HEIGHT },
});
