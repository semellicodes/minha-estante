import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { BookDraft } from '../../domain/entities/Book';
import { BookMetadata } from '../../domain/entities/BookMetadata';
import { BookSearchResult } from '../../domain/entities/BookSearchResult';
import { READING_STATUSES, ReadingStatus, readingStatusLabel } from '../../domain/entities/ReadingStatus';
import { messageFor } from '../../domain/errors/AppError';
import { ActionButton } from '../components/ActionButton';
import { AppText } from '../components/AppText';
import { BarcodeScanner } from '../components/BarcodeScanner';
import { BookCover } from '../components/BookCover';
import { FilterChip } from '../components/FilterChip';
import { LabeledField } from '../components/LabeledField';
import { useUseCases } from '../hooks/useUseCases';
import { RootStackParamList } from '../navigation/routes';
import { spacing } from '../theme/spacing';
import { useTheme } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'AddBook'>;

type Stage = 'scanning' | 'manual' | 'search' | 'loading' | 'review';

const COVER_WIDTH = 96;
const RESULT_COVER_WIDTH = 44;
const MIN_QUERY_LENGTH = 2;

interface Draft {
  readonly isbn: string;
  readonly title: string;
  readonly author: string;
  readonly genre: string;
  readonly totalPages: string;
  readonly coverUrl: string | null;
  readonly synopsis: string | null;
  readonly status: ReadingStatus;
}

export function AddBookScreen({ navigation }: Props): React.JSX.Element {
  const { palette } = useTheme();
  const { findBookByIsbn, addBookToShelf, searchBooksByTitle } = useUseCases();
  const [stage, setStage] = useState<Stage>('scanning');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [isbnText, setIsbnText] = useState('');
  const [queryText, setQueryText] = useState('');
  const [results, setResults] = useState<BookSearchResult[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);

  const lookUp = useCallback(
    (isbn: string) => {
      setStage('loading');
      setError(null);
      findBookByIsbn.execute(isbn).then(
        (metadata) => {
          setDraft(toDraft(metadata));
          setStage('review');
        },
        (cause: unknown) => {
          setError(messageFor(cause));
          setIsbnText(isbn);
          setStage('manual');
        },
      );
    },
    [findBookByIsbn],
  );

  const search = useCallback(() => {
    setSearching(true);
    setError(null);
    searchBooksByTitle.execute(queryText).then(
      (found) => {
        setResults(found);
        setSearching(false);
      },
      (cause: unknown) => {
        setError(messageFor(cause));
        setSearching(false);
      },
    );
  }, [searchBooksByTitle, queryText]);

  const save = useCallback(() => {
    if (!draft) {
      return;
    }
    setSaving(true);
    setError(null);
    addBookToShelf.execute(toBookDraft(draft)).then(
      () => navigation.goBack(),
      (cause: unknown) => {
        setError(messageFor(cause));
        setSaving(false);
      },
    );
  }, [addBookToShelf, draft, navigation]);

  if (stage === 'loading') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={palette.textMuted} />
        <AppText variant="body" tone="muted">
          Buscando o livro…
        </AppText>
      </View>
    );
  }

  if (stage === 'scanning') {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <AppText variant="body" tone="secondary">
          Aponte a câmera para o código de barras na contracapa.
        </AppText>
        <BarcodeScanner
          active
          onDetected={lookUp}
          onPermissionDenied={() => setStage('manual')}
        />
        <ActionButton
          label="Buscar pelo nome"
          variant="outline"
          onPress={() => setStage('search')}
        />
        <ActionButton
          label="Digitar o ISBN"
          variant="quiet"
          onPress={() => setStage('manual')}
        />
      </ScrollView>
    );
  }

  if (stage === 'search') {
    return (
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {error ? (
          <AppText variant="body" tone="accent">
            {error}
          </AppText>
        ) : null}
        <LabeledField label="Nome do livro" value={queryText} onChange={setQueryText} />
        <ActionButton
          label="Buscar"
          disabled={searching || queryText.trim().length < MIN_QUERY_LENGTH}
          onPress={search}
        />
        {searching ? <ActivityIndicator color={palette.textMuted} /> : null}
        {results?.length === 0 ? (
          <AppText variant="body" tone="muted">
            Nenhum livro encontrado com esse nome.
          </AppText>
        ) : null}
        {results?.map((result) => (
          <SearchResultRow key={result.isbn} result={result} onPress={() => lookUp(result.isbn)} />
        ))}
        <ActionButton label="Usar a câmera" variant="quiet" onPress={() => setStage('scanning')} />
      </ScrollView>
    );
  }

  if (stage === 'manual') {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        {error ? (
          <AppText variant="body" tone="accent">
            {error}
          </AppText>
        ) : null}
        <LabeledField
          label="ISBN"
          value={isbnText}
          onChange={setIsbnText}
          keyboardType="number-pad"
        />
        <ActionButton
          label="Buscar"
          disabled={isbnText.trim().length === 0}
          onPress={() => lookUp(isbnText.trim())}
        />
        <ActionButton label="Usar a câmera" variant="quiet" onPress={() => setStage('scanning')} />
      </ScrollView>
    );
  }

  if (!draft) {
    return <View style={styles.centered} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.head}>
        <BookCover uri={draft.coverUrl} title={draft.title} width={COVER_WIDTH} />
        <View style={styles.headText}>
          <AppText variant="bookTitle">{draft.title}</AppText>
          <AppText variant="author" tone="secondary">
            {draft.author}
          </AppText>
        </View>
      </View>

      <LabeledField
        label="Título"
        value={draft.title}
        onChange={(title) => setDraft({ ...draft, title })}
      />
      <LabeledField
        label="Autor"
        value={draft.author}
        onChange={(author) => setDraft({ ...draft, author })}
      />
      <LabeledField
        label="Gênero"
        value={draft.genre}
        onChange={(genre) => setDraft({ ...draft, genre })}
      />
      <LabeledField
        label="Total de páginas"
        value={draft.totalPages}
        onChange={(totalPages) => setDraft({ ...draft, totalPages })}
        keyboardType="number-pad"
      />

      <View style={styles.section}>
        <AppText variant="meta" tone="muted">
          STATUS
        </AppText>
        <View style={styles.chips}>
          {READING_STATUSES.map((status) => (
            <FilterChip
              key={status}
              label={readingStatusLabel(status)}
              selected={draft.status === status}
              onPress={() => setDraft({ ...draft, status })}
            />
          ))}
        </View>
      </View>

      {error ? (
        <AppText variant="body" tone="accent">
          {error}
        </AppText>
      ) : null}

      <ActionButton
        label="Salvar na estante"
        disabled={saving || draft.title.trim().length === 0}
        onPress={save}
      />
    </ScrollView>
  );
}

function SearchResultRow({
  result,
  onPress,
}: {
  readonly result: BookSearchResult;
  readonly onPress: () => void;
}): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.result, { opacity: pressed ? 0.6 : 1 }]}
    >
      <BookCover uri={result.coverUrl} title={result.title} width={RESULT_COVER_WIDTH} />
      <View style={styles.headText}>
        <AppText variant="bookTitle" numberOfLines={2}>
          {result.title}
        </AppText>
        <AppText variant="author" tone="secondary" numberOfLines={1}>
          {result.author}
        </AppText>
      </View>
    </Pressable>
  );
}

// O genero do Google vem em ingles e baguncado; fica preenchido mas editavel.
function toDraft(metadata: BookMetadata): Draft {
  return {
    isbn: metadata.isbn,
    title: metadata.title,
    author: metadata.author,
    genre: metadata.genre ?? '',
    totalPages: metadata.totalPages ? String(metadata.totalPages) : '',
    coverUrl: metadata.coverUrl,
    synopsis: metadata.synopsis,
    status: 'want_to_read',
  };
}

function toBookDraft(draft: Draft): BookDraft {
  const pages = Number.parseInt(draft.totalPages, 10);
  return {
    isbn: draft.isbn,
    title: draft.title.trim(),
    author: draft.author.trim(),
    genre: draft.genre.trim() || null,
    totalPages: Number.isNaN(pages) || pages <= 0 ? null : pages,
    coverUrl: draft.coverUrl,
    synopsis: draft.synopsis,
    status: draft.status,
  };
}

const styles = StyleSheet.create({
  container: { padding: spacing.xl, gap: spacing.xl, paddingBottom: spacing.xxxl },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  head: { flexDirection: 'row', gap: spacing.lg },
  result: { flexDirection: 'row', gap: spacing.lg, alignItems: 'center' },
  headText: { flex: 1, gap: spacing.xs },
  section: { gap: spacing.md },
  chips: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
});
