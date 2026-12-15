import { Book as PrismaBook, PrismaClient } from '@prisma/client';
import { Book } from '../../domain/entities/Book';
import { BookFilters, BookRepository } from '../../domain/repositories/BookRepository';
import { parseReadingStatus } from '../../domain/value-objects/ReadingStatus';

export class PrismaBookRepository implements BookRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async save(book: Book): Promise<void> {
    await this.prisma.book.create({ data: book.toState() });
  }

  async update(book: Book): Promise<void> {
    const { id, userId, ...fields } = book.toState();
    await this.prisma.book.update({ where: { id }, data: fields });
  }

  async findById(userId: string, bookId: string): Promise<Book | null> {
    const row = await this.prisma.book.findFirst({ where: { id: bookId, userId } });
    return row ? toDomain(row) : null;
  }

  async findByIsbn(userId: string, isbn: string): Promise<Book | null> {
    const row = await this.prisma.book.findUnique({ where: { userId_isbn: { userId, isbn } } });
    return row ? toDomain(row) : null;
  }

  async list(userId: string, filters: BookFilters): Promise<Book[]> {
    const rows = await this.prisma.book.findMany({
      where: {
        userId,
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.genre ? { genre: filters.genre } : {}),
        ...(filters.search
          ? { title: { contains: filters.search, mode: 'insensitive' as const } }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toDomain);
  }

  async delete(userId: string, bookId: string): Promise<void> {
    await this.prisma.book.deleteMany({ where: { id: bookId, userId } });
  }
}

function toDomain(row: PrismaBook): Book {
  return Book.restore({ ...row, status: parseReadingStatus(row.status) });
}
