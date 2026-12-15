import { BookMetadata } from '../../domain/entities/BookMetadata';
import { BookRepository } from '../../domain/repositories/BookRepository';

export class FindBookByIsbn {
  constructor(private readonly books: BookRepository) {}

  execute(isbn: string): Promise<BookMetadata> {
    return this.books.findMetadataByIsbn(isbn);
  }
}
