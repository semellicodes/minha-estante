import { Book, BookDraft } from '../../domain/entities/Book';
import { BookRepository } from '../../domain/repositories/BookRepository';

export class AddBookToShelf {
  constructor(private readonly books: BookRepository) {}

  execute(draft: BookDraft): Promise<Book> {
    return this.books.create(draft);
  }
}
