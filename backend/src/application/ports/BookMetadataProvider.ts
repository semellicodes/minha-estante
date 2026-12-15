export interface BookMetadata {
  readonly isbn: string;
  readonly title: string;
  readonly author: string;
  readonly coverUrl: string | null;
  readonly synopsis: string | null;
  readonly totalPages: number | null;
  readonly genre: string | null;
}

// O resultado de busca e enxuto de proposito: a tela so mostra capa, titulo e
// autor, e os dados completos vem depois pelo ISBN do item escolhido.
export interface BookSearchResult {
  readonly isbn: string;
  readonly title: string;
  readonly author: string;
  readonly coverUrl: string | null;
}

export interface BookMetadataProvider {
  findByIsbn(isbn: string): Promise<BookMetadata | null>;
  searchByTitle(query: string): Promise<BookSearchResult[]>;
}
