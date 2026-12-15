import { Router } from 'express';
import { CreateBook } from '../../../application/usecases/CreateBook';
import { DeleteBook } from '../../../application/usecases/DeleteBook';
import { FindBookMetadataByIsbn } from '../../../application/usecases/FindBookMetadataByIsbn';
import { SearchBooksByTitle } from '../../../application/usecases/SearchBooksByTitle';
import { GetBook } from '../../../application/usecases/GetBook';
import { ListBooks } from '../../../application/usecases/ListBooks';
import { UpdateBook } from '../../../application/usecases/UpdateBook';
import { presentBook } from '../presenters/bookPresenter';
import {
  createBookSchema,
  listBooksQuerySchema,
  searchBooksQuerySchema,
  updateBookSchema,
} from '../validators/bookSchemas';

export interface BookUseCases {
  readonly createBook: CreateBook;
  readonly updateBook: UpdateBook;
  readonly listBooks: ListBooks;
  readonly getBook: GetBook;
  readonly deleteBook: DeleteBook;
  readonly findBookMetadataByIsbn: FindBookMetadataByIsbn;
  readonly searchBooksByTitle: SearchBooksByTitle;
}

const CREATED = 201;
const NO_CONTENT = 204;

export function booksRouter(useCases: BookUseCases, userId: string): Router {
  const router = Router();

  router.get(
    '/livros',
    async (request, response) => {
      const filters = listBooksQuerySchema.parse(request.query);
      const books = await useCases.listBooks.execute(userId, filters);
      response.json(books.map(presentBook));
    },
  );

  router.get(
    '/livros/:id',
    async (request, response) => {
      const book = await useCases.getBook.execute(userId, request.params.id);
      response.json(presentBook(book));
    },
  );

  router.post(
    '/livros',
    async (request, response) => {
      const body = createBookSchema.parse(request.body);
      const book = await useCases.createBook.execute(userId, body);
      response.status(CREATED).json(presentBook(book));
    },
  );

  router.put(
    '/livros/:id',
    async (request, response) => {
      const changes = updateBookSchema.parse(request.body);
      const book = await useCases.updateBook.execute(userId, request.params.id, changes);
      response.json(presentBook(book));
    },
  );

  router.delete(
    '/livros/:id',
    async (request, response) => {
      await useCases.deleteBook.execute(userId, request.params.id);
      response.status(NO_CONTENT).send();
    },
  );

  router.get(
    '/books/isbn/:isbn',
    async (request, response) => {
      const metadata = await useCases.findBookMetadataByIsbn.execute(request.params.isbn);
      response.json(metadata);
    },
  );

  router.get('/books/search', async (request, response) => {
    const { q } = searchBooksQuerySchema.parse(request.query);
    response.json(await useCases.searchBooksByTitle.execute(q));
  });

  return router;
}
