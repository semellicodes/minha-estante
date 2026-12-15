import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Book, readingProgress } from '../../domain/entities/Book';
import { readingStatusLabel } from '../../domain/entities/ReadingStatus';
import { spacing } from '../theme/spacing';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';
import { BookCover } from './BookCover';
import { ProgressBar } from './ProgressBar';

const COVER_WIDTH = 52;

interface BookRowProps {
  readonly book: Book;
  readonly onPress: () => void;
}

export function BookRow({ book, onPress }: BookRowProps): React.JSX.Element {
  const { palette } = useTheme();
  const progress = readingProgress(book);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}
    >
      <BookCover uri={book.coverUrl} title={book.title} width={COVER_WIDTH} />
      <View style={styles.text}>
        <AppText variant="bookTitle" numberOfLines={2}>
          {book.title}
        </AppText>
        <AppText variant="author" tone="secondary" numberOfLines={1}>
          {book.author}
        </AppText>
        <View style={styles.footer}>
          <AppText variant="meta" tone="muted">
            {readingStatusLabel(book.status)}
          </AppText>
          {book.status === 'reading' && book.totalPages ? (
            <AppText variant="meta" tone="muted">
              {`${book.pagesRead} de ${book.totalPages}`}
            </AppText>
          ) : null}
        </View>
        {book.status === 'reading' ? <ProgressBar progress={progress} /> : null}
      </View>
      <View style={[styles.divider, { backgroundColor: palette.border }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  text: { flex: 1, gap: spacing.xs },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  divider: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: StyleSheet.hairlineWidth,
  },
});
