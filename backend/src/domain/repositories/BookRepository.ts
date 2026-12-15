import { Book } from '../entities/Book';
import { ReadingStatus } from '../value-objects/ReadingStatus';

export interface BookFilters {
  readonly status?: ReadingStatus;
  readonly genre?: string;
  readonly search?: string;
}

export interface BookRepository {
  save(book: Book): Promise<void>;
  update(book: Book): Promise<void>;
  findById(userId: string, bookId: string): Promise<Book | null>;
  findByIsbn(userId: string, isbn: string): Promise<Book | null>;
  list(userId: string, filters: BookFilters): Promise<Book[]>;
  delete(userId: string, bookId: string): Promise<void>;
}
