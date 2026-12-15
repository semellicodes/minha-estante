import { BookRepository } from '../../domain/repositories/BookRepository';

export class RemoveBook {
  constructor(private readonly books: BookRepository) {}

  execute(bookId: string): Promise<void> {
    return this.books.remove(bookId);
  }
}
