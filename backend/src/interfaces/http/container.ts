import { CreateBook } from '../../application/usecases/CreateBook';
import { DeleteBook } from '../../application/usecases/DeleteBook';
import { FindBookMetadataByIsbn } from '../../application/usecases/FindBookMetadataByIsbn';
import { SearchBooksByTitle } from '../../application/usecases/SearchBooksByTitle';
import { GetBook } from '../../application/usecases/GetBook';
import { ListBooks } from '../../application/usecases/ListBooks';
import { UpdateBook } from '../../application/usecases/UpdateBook';
import { WebBookMetadataProvider } from '../../infrastructure/http/WebBookMetadataProvider';
import { prisma } from '../../infrastructure/prisma/prismaClient';
import { PrismaBookRepository } from '../../infrastructure/prisma/PrismaBookRepository';
import { BookUseCases } from './routes/books';
import { AppConfig } from './config';

export function buildUseCases(config: AppConfig): BookUseCases {
  const books = new PrismaBookRepository(prisma);
  const metadata = new WebBookMetadataProvider(
    config.googleBooksBaseUrl,
    config.googleBooksApiKey,
    config.openLibraryBaseUrl,
  );

  return {
    createBook: new CreateBook(books),
    updateBook: new UpdateBook(books),
    listBooks: new ListBooks(books),
    getBook: new GetBook(books),
    deleteBook: new DeleteBook(books),
    findBookMetadataByIsbn: new FindBookMetadataByIsbn(metadata),
    searchBooksByTitle: new SearchBooksByTitle(metadata),
  };
}
