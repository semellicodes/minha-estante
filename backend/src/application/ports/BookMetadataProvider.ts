export interface BookMetadata {
  readonly isbn: string;
  readonly title: string;
  readonly author: string;
  readonly coverUrl: string | null;
  readonly synopsis: string | null;
  readonly totalPages: number | null;
  readonly genre: string | null;
}

export interface BookMetadataProvider {
  findByIsbn(isbn: string): Promise<BookMetadata | null>;
}
