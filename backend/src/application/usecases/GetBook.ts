import { Book } from '../../domain/entities/Book';
import { NotFoundError } from '../../domain/errors/DomainError';
import { BookRepository } from '../../domain/repositories/BookRepository';

export class GetBook {
  constructor(private readonly books: BookRepository) {}

  async execute(userId: string, bookId: string): Promise<Book> {
    const book = await this.books.findById(userId, bookId);
    if (!book) {
      throw new NotFoundError('Livro nao encontrado na sua estante.');
    }
    return book;
  }
}
