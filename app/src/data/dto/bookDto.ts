import { Book } from '../../domain/entities/Book';
import { BookMetadata } from '../../domain/entities/BookMetadata';
import { isReadingStatus } from '../../domain/entities/ReadingStatus';
import { AppError } from '../../domain/errors/AppError';

export interface BookDto {
  id: string;
  isbn: string;
  title: string;
  author: string;
  coverUrl: string | null;
  synopsis: string | null;
  totalPages: number | null;
  genre: string | null;
  status: string;
  pagesRead: number;
  rating: number | null;
  createdAt: string;
}

export type BookMetadataDto = Omit<BookDto, 'id' | 'status' | 'pagesRead' | 'rating' | 'createdAt'>;

export function toBook(dto: BookDto): Book {
  if (!isReadingStatus(dto.status)) {
    throw new AppError(`O servidor devolveu um status desconhecido: ${dto.status}.`);
  }
  return { ...dto, status: dto.status };
}

export function toBookMetadata(dto: BookMetadataDto): BookMetadata {
  return dto;
}
