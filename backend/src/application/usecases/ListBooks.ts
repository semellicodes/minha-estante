import { Book } from '../../domain/entities/Book';
import { BookFilters, BookRepository } from '../../domain/repositories/BookRepository';

export class ListBooks {
  constructor(private readonly books: BookRepository) {}

  execute(userId: string, filters: BookFilters): Promise<Book[]> {
    return this.books.list(userId, filters);
  }
}
