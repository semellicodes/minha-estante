import { ReadingStatus } from './ReadingStatus';

export interface Book {
  readonly id: string;
  readonly isbn: string;
  readonly title: string;
  readonly author: string;
  readonly coverUrl: string | null;
  readonly synopsis: string | null;
  readonly totalPages: number | null;
  readonly genre: string | null;
  readonly status: ReadingStatus;
  readonly pagesRead: number;
  readonly rating: number | null;
  readonly createdAt: string;
}

export interface BookDraft {
  readonly isbn: string;
  readonly title: string;
  readonly author: string;
  readonly coverUrl: string | null;
  readonly synopsis: string | null;
  readonly totalPages: number | null;
  readonly genre: string | null;
  readonly status: ReadingStatus;
}

export interface BookChanges {
  readonly status?: ReadingStatus;
  readonly pagesRead?: number;
  readonly rating?: number | null;
  readonly genre?: string | null;
  readonly totalPages?: number;
  readonly coverUrl?: string;
}

export function readingProgress(book: Book): number {
  if (!book.totalPages || book.totalPages <= 0) {
    return 0;
  }
  return Math.min(book.pagesRead / book.totalPages, 1);
}
