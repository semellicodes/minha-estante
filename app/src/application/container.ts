import { API_BASE_URL } from '@env';
import { ApiBookRepository } from '../data/repositories/ApiBookRepository';
import { StoredPreferencesRepository } from '../data/repositories/StoredPreferencesRepository';
import { HttpClient } from '../data/http/HttpClient';
import { AddBookToShelf } from './usecases/AddBookToShelf';
import { FindBookByIsbn } from './usecases/FindBookByIsbn';
import { GetBookDetail } from './usecases/GetBookDetail';
import { ListShelf } from './usecases/ListShelf';
import { ManageReadingGoal } from './usecases/ManageReadingGoal';
import { RecallShelfFilter } from './usecases/RecallShelfFilter';
import { RemoveBook } from './usecases/RemoveBook';
import { UpdateBook } from './usecases/UpdateBook';

export interface UseCases {
  readonly listShelf: ListShelf;
  readonly recallShelfFilter: RecallShelfFilter;
  readonly getBookDetail: GetBookDetail;
  readonly updateBook: UpdateBook;
  readonly removeBook: RemoveBook;
  readonly findBookByIsbn: FindBookByIsbn;
  readonly addBookToShelf: AddBookToShelf;
  readonly manageReadingGoal: ManageReadingGoal;
}

export function buildUseCases(): UseCases {
  const books = new ApiBookRepository(new HttpClient(API_BASE_URL));
  const preferences = new StoredPreferencesRepository();

  return {
    listShelf: new ListShelf(books, preferences),
    recallShelfFilter: new RecallShelfFilter(preferences),
    getBookDetail: new GetBookDetail(books),
    updateBook: new UpdateBook(books),
    removeBook: new RemoveBook(books),
    findBookByIsbn: new FindBookByIsbn(books),
    addBookToShelf: new AddBookToShelf(books),
    manageReadingGoal: new ManageReadingGoal(preferences),
  };
}
