import { useCallback, useEffect, useState } from 'react';
import { Book, BookChanges } from '../../domain/entities/Book';
import { messageFor } from '../../domain/errors/AppError';
import { useUseCases } from './useUseCases';

export interface BookDetail {
  readonly book: Book | null;
  readonly loading: boolean;
  readonly saving: boolean;
  readonly error: string | null;
  readonly apply: (changes: BookChanges) => void;
  readonly remove: (onRemoved: () => void) => void;
  readonly pickCover: () => void;
}

export function useBookDetail(bookId: string): BookDetail {
  const { getBookDetail, updateBook, removeBook, chooseCoverFromGallery } = useUseCases();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getBookDetail.execute(bookId).then(
      (found) => {
        if (active) {
          setBook(found);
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
  }, [getBookDetail, bookId]);

  const apply = useCallback(
    (changes: BookChanges) => {
      setSaving(true);
      setError(null);
      updateBook.execute(bookId, changes).then(
        (updated) => {
          setBook(updated);
          setSaving(false);
        },
        (cause: unknown) => {
          setError(messageFor(cause));
          setSaving(false);
        },
      );
    },
    [updateBook, bookId],
  );

  const pickCover = useCallback(() => {
    setSaving(true);
    setError(null);
    chooseCoverFromGallery.execute(bookId).then(
      (updated) => {
        if (updated) {
          setBook(updated);
        }
        setSaving(false);
      },
      (cause: unknown) => {
        setError(messageFor(cause));
        setSaving(false);
      },
    );
  }, [chooseCoverFromGallery, bookId]);

  const remove = useCallback(
    (onRemoved: () => void) => {
      setSaving(true);
      removeBook.execute(bookId).then(onRemoved, (cause: unknown) => {
        setError(messageFor(cause));
        setSaving(false);
      });
    },
    [removeBook, bookId],
  );

  return { book, loading, saving, error, apply, remove, pickCover };
}
