import { Book } from '../../domain/entities/Book';
import { ShelfFilter } from '../../domain/entities/ShelfFilter';
import { BookRepository } from '../../domain/repositories/BookRepository';
import { PreferencesRepository } from '../../domain/repositories/PreferencesRepository';

export class ListShelf {
  constructor(
    private readonly books: BookRepository,
    private readonly preferences: PreferencesRepository,
  ) {}

  // O filtro usado fica guardado no dispositivo, entao listar e lembrar andam juntos.
  async execute(filter: ShelfFilter): Promise<Book[]> {
    await this.preferences.saveShelfFilter(filter);
    return this.books.list(filter);
  }
}
