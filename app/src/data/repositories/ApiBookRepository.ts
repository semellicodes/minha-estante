import { Book, BookChanges, BookDraft } from '../../domain/entities/Book';
import { BookMetadata } from '../../domain/entities/BookMetadata';
import { BookSearchResult } from '../../domain/entities/BookSearchResult';
import { ShelfFilter } from '../../domain/entities/ShelfFilter';
import { BookRepository } from '../../domain/repositories/BookRepository';
import { BookDto, BookMetadataDto, toBook, toBookMetadata } from '../dto/bookDto';
import { HttpClient } from '../http/HttpClient';

export class ApiBookRepository implements BookRepository {
  constructor(private readonly http: HttpClient) {}

  async list(filter: ShelfFilter): Promise<Book[]> {
    const dtos = await this.http.get<BookDto[]>(`/livros${toQueryString(filter)}`);
    return dtos.map(toBook);
  }

  searchByTitle(query: string): Promise<BookSearchResult[]> {
    return this.http.get<BookSearchResult[]>(`/books/search?q=${encodeURIComponent(query)}`);
  }

  async findById(bookId: string): Promise<Book> {
    return toBook(await this.http.get<BookDto>(`/livros/${bookId}`));
  }

  async create(draft: BookDraft): Promise<Book> {
    return toBook(await this.http.post<BookDto>('/livros', draft));
  }

  async update(bookId: string, changes: BookChanges): Promise<Book> {
    return toBook(await this.http.put<BookDto>(`/livros/${bookId}`, changes));
  }

  remove(bookId: string): Promise<void> {
    return this.http.delete(`/livros/${bookId}`);
  }

  async findMetadataByIsbn(isbn: string): Promise<BookMetadata> {
    return toBookMetadata(await this.http.get<BookMetadataDto>(`/books/isbn/${isbn}`));
  }
}

function toQueryString(filter: ShelfFilter): string {
  const params = new URLSearchParams();
  if (filter.status) {
    params.set('status', filter.status);
  }
  if (filter.genre) {
    params.set('genre', filter.genre);
  }
  if (filter.search.trim()) {
    params.set('search', filter.search.trim());
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}
