import { Book } from '../../domain/entities/Book';
import { BookRepository } from '../../domain/repositories/BookRepository';

export class GetBookDetail {
  constructor(private readonly books: BookRepository) {}

  execute(bookId: string): Promise<Book> {
    return this.books.findById(bookId);
  }
}
