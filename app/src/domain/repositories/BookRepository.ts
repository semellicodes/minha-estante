import { Book, BookChanges, BookDraft } from '../entities/Book';
import { BookMetadata } from '../entities/BookMetadata';
import { BookSearchResult } from '../entities/BookSearchResult';
import { ShelfFilter } from '../entities/ShelfFilter';

export interface BookRepository {
  list(filter: ShelfFilter): Promise<Book[]>;
  findById(bookId: string): Promise<Book>;
  create(draft: BookDraft): Promise<Book>;
  update(bookId: string, changes: BookChanges): Promise<Book>;
  remove(bookId: string): Promise<void>;
  findMetadataByIsbn(isbn: string): Promise<BookMetadata>;
  searchByTitle(query: string): Promise<BookSearchResult[]>;
}
