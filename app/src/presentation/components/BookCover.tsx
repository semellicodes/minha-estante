import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { radius } from '../theme/spacing';
import { useTheme } from '../theme/ThemeProvider';

const ASPECT_RATIO = 2 / 3;

interface BookCoverProps {
  readonly uri: string | null;
  readonly title: string;
  readonly width: number;
}

export function BookCover({ uri, title, width }: BookCoverProps): React.JSX.Element {
  const { palette } = useTheme();
  const size = { width, height: width / ASPECT_RATIO };

  if (!uri) {
    // A caixa e estreita demais para caber palavra inteira, e o titulo ja aparece ao lado.
    return (
      <View
        style={[styles.cover, size, { backgroundColor: palette.coverPlaceholder }]}
        accessibilityLabel={`Sem capa para ${title}`}
      />
    );
  }

  return (
    <Image
      source={{ uri }}
      style={[styles.cover, size, { backgroundColor: palette.coverPlaceholder }]}
      resizeMode="cover"
      accessibilityLabel={`Capa de ${title}`}
    />
  );
}

const styles = StyleSheet.create({
  cover: { borderRadius: radius.sm },
});
