import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import { readingProgress } from '../../domain/entities/Book';
import { READING_STATUSES, readingStatusLabel } from '../../domain/entities/ReadingStatus';
import { ActionButton } from '../components/ActionButton';
import { AppText } from '../components/AppText';
import { BookCover } from '../components/BookCover';
import { FilterChip } from '../components/FilterChip';
import { LabeledField } from '../components/LabeledField';
import { ProgressBar } from '../components/ProgressBar';
import { RatingInput } from '../components/RatingInput';
import { useBookDetail } from '../hooks/useBookDetail';
import { RootStackParamList } from '../navigation/routes';
import { spacing } from '../theme/spacing';
import { useTheme } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'BookDetail'>;

const COVER_WIDTH = 132;
const PERCENT = 100;
const MIN_TOTAL_PAGES = 1;

export function BookDetailScreen({ route, navigation }: Props): React.JSX.Element {
  const { palette } = useTheme();
  const { book, loading, saving, error, apply, remove, pickCover } = useBookDetail(
    route.params.bookId,
  );
  const [pagesText, setPagesText] = useState('');
  const [totalText, setTotalText] = useState('');

  useEffect(() => {
    if (book) {
      setPagesText(String(book.pagesRead));
      setTotalText(book.totalPages === null ? '' : String(book.totalPages));
    }
  }, [book]);

  if (loading) {
    return <ActivityIndicator color={palette.textMuted} style={styles.loader} />;
  }

  if (!book) {
    return (
      <View style={styles.container}>
        <AppText variant="body" tone="muted">
          {error ?? 'Livro não encontrado.'}
        </AppText>
      </View>
    );
  }

  const progress = readingProgress(book);
  const confirmRemoval = () =>
    Alert.alert('Tirar da estante?', `"${book.title}" sai da sua estante.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Tirar', style: 'destructive', onPress: () => remove(() => navigation.goBack()) },
    ]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.head}>
        <View style={styles.coverColumn}>
          <BookCover uri={book.coverUrl} title={book.title} width={COVER_WIDTH} />
          {book.coverUrl ? null : (
            <ActionButton
              label="Escolher capa"
              variant="outline"
              disabled={saving}
              onPress={pickCover}
            />
          )}
        </View>
        <View style={styles.headText}>
          <AppText variant="title">{book.title}</AppText>
          <AppText variant="author" tone="secondary">
            {book.author}
          </AppText>
          {book.genre ? (
            <AppText variant="meta" tone="muted">
              {book.genre.toUpperCase()}
            </AppText>
          ) : null}
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="meta" tone="muted">
          STATUS
        </AppText>
        <View style={styles.chips}>
          {READING_STATUSES.map((status) => (
            <FilterChip
              key={status}
              label={readingStatusLabel(status)}
              selected={book.status === status}
              onPress={() => apply({ status })}
            />
          ))}
        </View>
      </View>

      {book.totalPages ? (
        <View style={styles.section}>
          <AppText variant="meta" tone="muted">
            PROGRESSO
          </AppText>
          <ProgressBar progress={progress} />
          <AppText variant="body" tone="secondary">
            {`${book.pagesRead} de ${book.totalPages} páginas · ${Math.round(progress * PERCENT)}%`}
          </AppText>
          <LabeledField
            label="Páginas lidas"
            value={pagesText}
            onChange={setPagesText}
            keyboardType="number-pad"
          />
          <ActionButton
            label="Salvar progresso"
            variant="outline"
            disabled={saving || pagesText === String(book.pagesRead)}
            onPress={() => apply({ pagesRead: toPageCount(pagesText) })}
          />
        </View>
      ) : (
        <View style={styles.section}>
          <AppText variant="meta" tone="muted">
            PROGRESSO
          </AppText>
          <AppText variant="body" tone="secondary">
            O Google não informou quantas páginas este livro tem. Informe para
            acompanhar a leitura.
          </AppText>
          <LabeledField
            label="Total de páginas"
            value={totalText}
            onChange={setTotalText}
            keyboardType="number-pad"
          />
          <ActionButton
            label="Salvar total"
            variant="outline"
            disabled={saving || toPageCount(totalText) < MIN_TOTAL_PAGES}
            onPress={() => apply({ totalPages: toPageCount(totalText) })}
          />
        </View>
      )}

      <View style={styles.section}>
        <AppText variant="meta" tone="muted">
          SUA NOTA
        </AppText>
        <RatingInput value={book.rating} onChange={(rating) => apply({ rating })} />
      </View>

      {book.synopsis ? (
        <View style={styles.section}>
          <AppText variant="meta" tone="muted">
            SINOPSE
          </AppText>
          <AppText variant="body" tone="secondary">
            {book.synopsis}
          </AppText>
        </View>
      ) : null}

      {error ? (
        <AppText variant="body" tone="accent">
          {error}
        </AppText>
      ) : null}

      <ActionButton label="Tirar da estante" variant="quiet" onPress={confirmRemoval} />
    </ScrollView>
  );
}

// Campo numerico aceita texto vazio e lixo; a API valida de novo do outro lado.
function toPageCount(text: string): number {
  const parsed = Number.parseInt(text, 10);
  return Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
}

const styles = StyleSheet.create({
  container: { padding: spacing.xl, gap: spacing.xxl, paddingBottom: spacing.xxxl },
  coverColumn: { gap: spacing.md, width: COVER_WIDTH },
  loader: { marginTop: spacing.xxxl },
  head: { flexDirection: 'row', gap: spacing.lg },
  headText: { flex: 1, gap: spacing.sm },
  section: { gap: spacing.md },
  chips: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
});
