import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useMemo } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Book } from '../../domain/entities/Book';
import { READING_STATUSES, readingStatusLabel } from '../../domain/entities/ReadingStatus';
import { AppText } from '../components/AppText';
import { BookRow } from '../components/BookRow';
import { FilterChip } from '../components/FilterChip';
import { Screen } from '../components/Screen';
import { SearchField } from '../components/SearchField';
import { useShelf } from '../hooks/useShelf';
import { RootStackParamList } from '../navigation/routes';
import { spacing } from '../theme/spacing';
import { useTheme } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'Shelf'>;

export function ShelfScreen({ navigation }: Props): React.JSX.Element {
  const { palette } = useTheme();
  const { books, filter, searchText, loading, error, setFilter, setSearchText, reload } = useShelf();

  useFocusEffect(useCallback(() => reload(), [reload]));

  const genres = useMemo(() => collectGenres(books), [books]);

  return (
    <Screen>
      <FlatList
        data={books}
        keyExtractor={(book) => book.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <AppText variant="display">Estante</AppText>
              <Pressable
                onPress={() => navigation.navigate('Profile')}
                accessibilityRole="button"
                accessibilityLabel="Abrir perfil"
                hitSlop={spacing.md}
              >
                <AppText variant="meta" tone="accent">
                  PERFIL
                </AppText>
              </Pressable>
            </View>

            <SearchField value={searchText} onChange={setSearchText} placeholder="Buscar por título" />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chips}
            >
              <FilterChip
                label="Todos"
                selected={filter.status === null}
                onPress={() => setFilter({ ...filter, status: null })}
              />
              {READING_STATUSES.map((status) => (
                <FilterChip
                  key={status}
                  label={readingStatusLabel(status)}
                  selected={filter.status === status}
                  onPress={() => setFilter({ ...filter, status })}
                />
              ))}
            </ScrollView>

            {genres.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chips}
              >
                <FilterChip
                  label="Todo gênero"
                  selected={filter.genre === null}
                  onPress={() => setFilter({ ...filter, genre: null })}
                />
                {genres.map((genre) => (
                  <FilterChip
                    key={genre}
                    label={genre}
                    selected={filter.genre === genre}
                    onPress={() => setFilter({ ...filter, genre })}
                  />
                ))}
              </ScrollView>
            ) : null}

            {error ? (
              <AppText variant="body" tone="accent">
                {error}
              </AppText>
            ) : null}
          </View>
        }
        renderItem={({ item }: { item: Book }) => (
          <BookRow
            book={item}
            onPress={() => navigation.navigate('BookDetail', { bookId: item.id })}
          />
        )}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator color={palette.textMuted} style={styles.loader} />
          ) : (
            <AppText variant="body" tone="muted" style={styles.empty}>
              {error ? 'Não foi possível carregar a estante.' : 'Nenhum livro por aqui ainda.'}
            </AppText>
          )
        }
      />

      <Pressable
        onPress={() => navigation.navigate('AddBook')}
        accessibilityRole="button"
        accessibilityLabel="Adicionar livro"
        style={({ pressed }) => [
          styles.addButton,
          { backgroundColor: palette.accent, opacity: pressed ? 0.8 : 1 },
        ]}
      >
        <AppText variant="meta" style={{ color: palette.accentText }}>
          ADICIONAR LIVRO
        </AppText>
      </Pressable>
    </Screen>
  );
}

// O filtro de gênero sai do que ja existe na estante, nao de uma lista fixa.
function collectGenres(books: Book[]): string[] {
  const genres = new Set<string>();
  for (const book of books) {
    if (book.genre) {
      genres.add(book.genre);
    }
  }
  return [...genres].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl * 2 },
  header: { gap: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.sm },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  chips: { gap: spacing.sm, paddingRight: spacing.xl },
  loader: { marginTop: spacing.xxxl },
  empty: { marginTop: spacing.xxxl, textAlign: 'center' },
  addButton: {
    position: 'absolute',
    left: spacing.xl,
    right: spacing.xl,
    bottom: spacing.xl,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    borderRadius: 4,
  },
});
