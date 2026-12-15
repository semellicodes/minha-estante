import { useCallback, useEffect, useState } from 'react';
import { Book } from '../../domain/entities/Book';
import { EMPTY_SHELF_FILTER, ShelfFilter } from '../../domain/entities/ShelfFilter';
import { messageFor } from '../../domain/errors/AppError';
import { useUseCases } from './useUseCases';

const SEARCH_DEBOUNCE_MS = 300;

export interface Shelf {
  readonly books: Book[];
  readonly filter: ShelfFilter;
  readonly searchText: string;
  readonly loading: boolean;
  readonly error: string | null;
  readonly setFilter: (filter: ShelfFilter) => void;
  readonly setSearchText: (value: string) => void;
  readonly reload: () => void;
}

export function useShelf(): Shelf {
  const { listShelf, recallShelfFilter } = useUseCases();
  const [filter, setFilter] = useState<ShelfFilter>(EMPTY_SHELF_FILTER);
  const [searchText, setSearchText] = useState('');
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    const finish = (stored: ShelfFilter) => {
      if (!active) {
        return;
      }
      setFilter(stored);
      setSearchText(stored.search);
      setReady(true);
    };
    recallShelfFilter.execute().then(finish, () => finish(EMPTY_SHELF_FILTER));
    return () => {
      active = false;
    };
  }, [recallShelfFilter]);

  useEffect(() => {
    if (searchText === filter.search) {
      return;
    }
    const timer = setTimeout(
      () => setFilter((current) => ({ ...current, search: searchText })),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [searchText, filter.search]);

  useEffect(() => {
    if (!ready) {
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    listShelf.execute(filter).then(
      (found) => {
        if (active) {
          setBooks(found);
          setLoading(false);
        }
      },
      (cause: unknown) => {
        if (active) {
          setError(messageFor(cause));
          setLoading(false);
        }
      },
    );
    return () => {
      active = false;
    };
  }, [listShelf, filter, ready, reloadToken]);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);

  return { books, filter, searchText, loading, error, setFilter, setSearchText, reload };
}
