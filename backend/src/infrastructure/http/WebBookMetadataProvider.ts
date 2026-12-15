import {
  BookMetadata,
  BookMetadataProvider,
  BookSearchResult,
} from '../../application/ports/BookMetadataProvider';
import { ExternalServiceError } from '../../domain/errors/DomainError';

interface GoogleBooksIndustryIdentifier {
  type?: string;
  identifier?: string;
}

interface GoogleBooksVolumeInfo {
  title?: string;
  industryIdentifiers?: GoogleBooksIndustryIdentifier[];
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
const COVER_TIMEOUT_MS = 4000;
const EDITION_SEARCH_LIMIT = 5;
const TITLE_SEARCH_LIMIT = 20;
const ISBN_13 = 'ISBN_13';
const TOO_MANY_REQUESTS = 429;
const NOT_FOUND = 404;

// Os dados do livro vem do Google Books. A capa tem caminho proprio porque o
// Google nao tem imagem para boa parte das edicoes brasileiras, e capa vazia
// esvazia a estante inteira: ela e o peso visual da tela.
export class WebBookMetadataProvider implements BookMetadataProvider {
  constructor(
    private readonly baseUrl: string,
    private readonly apiKey: string | null,
    private readonly openLibraryBaseUrl: string,
  ) {}

  async findByIsbn(isbn: string): Promise<BookMetadata | null> {
    const response = await this.request(this.volumesUrl(`isbn:${isbn}`));
    const payload = (await response.json()) as GoogleBooksResponse;
    const volumeInfo = payload.items?.[0]?.volumeInfo;
    if (!volumeInfo?.title) {
      return null;
    }

    const author = volumeInfo.authors?.join(', ') ?? UNKNOWN_AUTHOR;
    return {
      isbn,
      title: volumeInfo.title,
      author,
      coverUrl: await this.findCover(isbn, volumeInfo, author),
      synopsis: volumeInfo.description ?? null,
      totalPages: volumeInfo.pageCount && volumeInfo.pageCount > 0 ? volumeInfo.pageCount : null,
      genre: volumeInfo.categories?.[0] ?? null,
    };
  }

  // So entram resultados com ISBN-13: a estante identifica livro por ISBN, e
  // sem ele o item nao teria como ser salvo. Edicoes repetidas sao descartadas.
  async searchByTitle(query: string): Promise<BookSearchResult[]> {
    const url = this.volumesUrl(query);
    url.searchParams.set('maxResults', String(TITLE_SEARCH_LIMIT));
    const response = await this.request(url);
    const payload = (await response.json()) as GoogleBooksResponse;

    const seen = new Set<string>();
    const results: BookSearchResult[] = [];
    for (const item of payload.items ?? []) {
      const volumeInfo = item.volumeInfo;
      const isbn = isbn13Of(volumeInfo);
      if (!volumeInfo?.title || !isbn || seen.has(isbn)) {
        continue;
      }
      seen.add(isbn);
      results.push({
        isbn,
        title: volumeInfo.title,
        author: volumeInfo.authors?.join(', ') ?? UNKNOWN_AUTHOR,
        coverUrl: toHttps(
          volumeInfo.imageLinks?.thumbnail ?? volumeInfo.imageLinks?.smallThumbnail,
        ),
      });
    }
    return results;
  }

  // Em ordem: a imagem da propria edicao, a capa do Open Library pelo ISBN e,
  // por ultimo, outra edicao do mesmo livro. Nenhuma falha aqui derruba a
  // busca: sem capa o livro ainda entra na estante.
  private async findCover(
    isbn: string,
    volumeInfo: GoogleBooksVolumeInfo,
    author: string,
  ): Promise<string | null> {
    const fromEdition = toHttps(
      volumeInfo.imageLinks?.thumbnail ?? volumeInfo.imageLinks?.smallThumbnail,
    );
    if (fromEdition) {
      return fromEdition;
    }
    return (
      (await this.openLibraryCover(isbn)) ??
      (await this.coverFromAnotherEdition(volumeInfo.title ?? '', author))
    );
  }

  private async openLibraryCover(isbn: string): Promise<string | null> {
    // default=false e obrigatorio: sem ele o Open Library devolve um GIF
    // transparente de 43 bytes em vez de 404, e todo livro pareceria ter capa.
    const url = `${this.openLibraryBaseUrl}/b/isbn/${isbn}-L.jpg?default=false`;
    const response = await quietFetch(url, 'HEAD');
    if (!response || response.status === NOT_FOUND) {
      return null;
    }
    return response.ok || isRedirect(response.status) ? url : null;
  }

  private async coverFromAnotherEdition(title: string, author: string): Promise<string | null> {
    if (!title) {
      return null;
    }
    const url = this.volumesUrl(`intitle:${title} inauthor:${author}`);
    url.searchParams.set('maxResults', String(EDITION_SEARCH_LIMIT));
    const response = await quietFetch(url.toString(), 'GET');
    if (!response?.ok) {
      return null;
    }
    const payload = (await response.json().catch(() => null)) as GoogleBooksResponse | null;
    for (const item of payload?.items ?? []) {
      const cover = toHttps(
        item.volumeInfo?.imageLinks?.thumbnail ?? item.volumeInfo?.imageLinks?.smallThumbnail,
      );
      if (cover) {
        return cover;
      }
    }
    return null;
  }

  private volumesUrl(query: string): URL {
    const url = new URL(`${this.baseUrl}/volumes`);
    url.searchParams.set('q', query);
    if (this.apiKey) {
      url.searchParams.set('key', this.apiKey);
    }
    return url;
  }

  private async request(url: URL): Promise<Response> {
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

function isbn13Of(volumeInfo: GoogleBooksVolumeInfo | undefined): string | null {
  const found = volumeInfo?.industryIdentifiers?.find((id) => id.type === ISBN_13);
  return found?.identifier ?? null;
}

// A busca de capa e melhor-esforco: o erro vira ausencia de capa, nunca falha
// da busca do livro. Por isso nao propaga, diferente de request().
async function quietFetch(url: string, method: 'GET' | 'HEAD'): Promise<Response | null> {
  return fetch(url, {
    method,
    redirect: 'manual',
    signal: AbortSignal.timeout(COVER_TIMEOUT_MS),
  }).catch(() => null);
}

function isRedirect(status: number): boolean {
  return status >= 300 && status < 400;
}

// Duas correcoes na URL que o Google devolve: ela vem em http, que o Android
// bloqueia por cleartext, e em zoom=1, que sao 128px de largura e aparecem
// borrados numa tela de alta densidade. zoom=2 entrega cerca de 300px.
function toHttps(url: string | undefined): string | null {
  if (!url) {
    return null;
  }
  return url.replace(/^http:\/\//, 'https://').replace(/([?&])zoom=1(&|$)/, '$1zoom=2$2');
}
