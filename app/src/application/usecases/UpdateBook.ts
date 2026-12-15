import { Book, BookChanges } from '../../domain/entities/Book';
import { BookRepository } from '../../domain/repositories/BookRepository';

export class UpdateBook {
  constructor(private readonly books: BookRepository) {}

  execute(bookId: string, changes: BookChanges): Promise<Book> {
    return this.books.update(bookId, changes);
  }
}
