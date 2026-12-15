import { ValidationError } from '../../domain/errors/DomainError';
import { BookMetadataProvider, BookSearchResult } from '../ports/BookMetadataProvider';

const MIN_QUERY_LENGTH = 2;

export class SearchBooksByTitle {
  constructor(private readonly provider: BookMetadataProvider) {}

  execute(rawQuery: string): Promise<BookSearchResult[]> {
    const query = rawQuery.trim();
    if (query.length < MIN_QUERY_LENGTH) {
      throw new ValidationError('Digite ao menos dois caracteres para buscar.');
    }
    return this.provider.searchByTitle(query);
  }
}
