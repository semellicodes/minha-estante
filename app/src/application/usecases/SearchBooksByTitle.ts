import { BookSearchResult } from '../../domain/entities/BookSearchResult';
import { BookRepository } from '../../domain/repositories/BookRepository';

const MIN_QUERY_LENGTH = 2;

export class SearchBooksByTitle {
  constructor(private readonly books: BookRepository) {}

  // Busca curta demais nao vai para a rede: devolve lista vazia.
  async execute(query: string): Promise<BookSearchResult[]> {
    const trimmed = query.trim();
    if (trimmed.length < MIN_QUERY_LENGTH) {
      return [];
    }
    return this.books.searchByTitle(trimmed);
  }
}
