export interface BookSearchResult {
  readonly isbn: string;
  readonly title: string;
  readonly author: string;
  readonly coverUrl: string | null;
}
