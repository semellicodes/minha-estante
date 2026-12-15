import { BookMetadata, BookMetadataProvider } from '../../application/ports/BookMetadataProvider';
import { ExternalServiceError } from '../../domain/errors/DomainError';

interface GoogleBooksVolumeInfo {
  title?: string;
  authors?: string[];
  description?: string;
  pageCount?: number;
  categories?: string[];
  imageLinks?: { thumbnail?: string; smallThumbnail?: string };
}

interface GoogleBooksResponse {
  totalItems?: number;
  items?: { volumeInfo?: GoogleBooksVolumeInfo }[];
}

const UNKNOWN_AUTHOR = 'Autor desconhecido';
const REQUEST_TIMEOUT_MS = 8000;
const TOO_MANY_REQUESTS = 429;

export class GoogleBooksProvider implements BookMetadataProvider {
  constructor(
    private readonly baseUrl: string,
    private readonly apiKey: string | null,
  ) {}

  async findByIsbn(isbn: string): Promise<BookMetadata | null> {
    const response = await this.request(isbn);
    const payload = (await response.json()) as GoogleBooksResponse;
    const volumeInfo = payload.items?.[0]?.volumeInfo;
    if (!volumeInfo?.title) {
      return null;
    }

    return {
      isbn,
      title: volumeInfo.title,
      author: volumeInfo.authors?.join(', ') ?? UNKNOWN_AUTHOR,
      coverUrl: toHttps(volumeInfo.imageLinks?.thumbnail ?? volumeInfo.imageLinks?.smallThumbnail),
      synopsis: volumeInfo.description ?? null,
      totalPages: volumeInfo.pageCount && volumeInfo.pageCount > 0 ? volumeInfo.pageCount : null,
      genre: volumeInfo.categories?.[0] ?? null,
    };
  }

  private async request(isbn: string): Promise<Response> {
    const url = new URL(`${this.baseUrl}/volumes`);
    url.searchParams.set('q', `isbn:${isbn}`);
    if (this.apiKey) {
      url.searchParams.set('key', this.apiKey);
    }

    const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }).catch(
      (cause: unknown) => {
        throw new ExternalServiceError(
          'Nao foi possivel falar com o Google Books. Verifique sua conexao.',
          { cause },
        );
      },
    );

    if (response.status === TOO_MANY_REQUESTS) {
      throw new ExternalServiceError(
        'Muitas consultas ao Google Books agora. Tente de novo em alguns instantes.',
      );
    }
    if (!response.ok) {
      throw new ExternalServiceError(
        `O Google Books respondeu com erro ${response.status}. Tente de novo mais tarde.`,
      );
    }
    return response;
  }
}

// O Google devolve as capas em http, que o Android bloqueia por cleartext.
function toHttps(url: string | undefined): string | null {
  if (!url) {
    return null;
  }
  return url.replace(/^http:\/\//, 'https://');
}
