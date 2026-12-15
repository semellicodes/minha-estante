import { Book, BookChanges } from '../../domain/entities/Book';
import { NotFoundError } from '../../domain/errors/DomainError';
import { BookRepository } from '../../domain/repositories/BookRepository';

export class UpdateBook {
  constructor(private readonly books: BookRepository) {}

  async execute(userId: string, bookId: string, changes: BookChanges): Promise<Book> {
    const current = await this.books.findById(userId, bookId);
    if (!current) {
      throw new NotFoundError('Livro nao encontrado na sua estante.');
    }

    const updated = current.withChanges(changes);
    await this.books.update(updated);
    return updated;
  }
}
