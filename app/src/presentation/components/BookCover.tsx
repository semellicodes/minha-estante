import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { radius } from '../theme/spacing';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';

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
    return (
      <View
        style={[styles.placeholder, size, { backgroundColor: palette.coverPlaceholder }]}
        accessibilityLabel={`Sem capa para ${title}`}
      >
        <AppText variant="meta" tone="muted" numberOfLines={3}>
          {title}
        </AppText>
      </View>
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
  placeholder: {
    borderRadius: radius.sm,
    padding: 8,
    justifyContent: 'flex-end',
  },
});
