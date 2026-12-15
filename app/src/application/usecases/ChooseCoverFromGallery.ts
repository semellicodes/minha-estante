import { Book } from '../../domain/entities/Book';
import { BookRepository } from '../../domain/repositories/BookRepository';
import { CoverPicker } from '../../domain/services/CoverPicker';

export class ChooseCoverFromGallery {
  constructor(
    private readonly picker: CoverPicker,
    private readonly books: BookRepository,
  ) {}

  // Devolve null quando a pessoa desiste, para a tela nao mexer em nada.
  async execute(bookId: string): Promise<Book | null> {
    const uri = await this.picker.pick();
    if (uri === null) {
      return null;
    }
    return this.books.update(bookId, { coverUrl: uri });
  }
}
