import { NotFoundError } from '../../domain/errors/DomainError';
import { BookRepository } from '../../domain/repositories/BookRepository';

export class DeleteBook {
  constructor(private readonly books: BookRepository) {}

  async execute(userId: string, bookId: string): Promise<void> {
    const book = await this.books.findById(userId, bookId);
    if (!book) {
      throw new NotFoundError('Livro nao encontrado na sua estante.');
    }
    await this.books.delete(userId, bookId);
  }
}
