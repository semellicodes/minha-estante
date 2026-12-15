import { NotFoundError } from '../../domain/errors/DomainError';
import { normalizeIsbn } from '../../domain/value-objects/Isbn';
import { BookMetadata, BookMetadataProvider } from '../ports/BookMetadataProvider';

export class FindBookMetadataByIsbn {
  constructor(private readonly provider: BookMetadataProvider) {}

  async execute(rawIsbn: string): Promise<BookMetadata> {
    const isbn = normalizeIsbn(rawIsbn);
    const metadata = await this.provider.findByIsbn(isbn);
    if (!metadata) {
      throw new NotFoundError('Nenhum livro encontrado para este codigo de barras.');
    }
    return metadata;
  }
}
