import { Book, NewBookProps } from '../../domain/entities/Book';
import { ConflictError } from '../../domain/errors/DomainError';
import { BookRepository } from '../../domain/repositories/BookRepository';
import { normalizeIsbn } from '../../domain/value-objects/Isbn';

export type CreateBookInput = Omit<NewBookProps, 'id' | 'userId' | 'createdAt'>;

export class CreateBook {
  constructor(private readonly books: BookRepository) {}

  async execute(userId: string, input: CreateBookInput): Promise<Book> {
    const alreadyInShelf = await this.books.findByIsbn(userId, normalizeIsbn(input.isbn));
    if (alreadyInShelf) {
      throw new ConflictError('Este livro ja esta na sua estante.');
    }

    const book = Book.create({ ...input, id: crypto.randomUUID(), userId });
    await this.books.save(book);
    return book;
  }
}
