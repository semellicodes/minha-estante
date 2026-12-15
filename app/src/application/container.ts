import { API_BASE_URL } from '@env';
import { ApiBookRepository } from '../data/repositories/ApiBookRepository';
import { KeychainBiometricGate } from '../data/native/KeychainBiometricGate';
import { LibraryCoverPicker } from '../data/native/LibraryCoverPicker';
import { NotifeeReminderScheduler } from '../data/native/NotifeeReminderScheduler';
import { StoredPreferencesRepository } from '../data/repositories/StoredPreferencesRepository';
import { HttpClient } from '../data/http/HttpClient';
import { AddBookToShelf } from './usecases/AddBookToShelf';
import { ChooseCoverFromGallery } from './usecases/ChooseCoverFromGallery';
import { FindBookByIsbn } from './usecases/FindBookByIsbn';
import { GetBookDetail } from './usecases/GetBookDetail';
import { ListShelf } from './usecases/ListShelf';
import { ManageBiometricLock } from './usecases/ManageBiometricLock';
import { ManageReadingGoal } from './usecases/ManageReadingGoal';
import { RecallShelfFilter } from './usecases/RecallShelfFilter';
import { RemoveBook } from './usecases/RemoveBook';
import { SearchBooksByTitle } from './usecases/SearchBooksByTitle';
import { ToggleWeeklyReminder } from './usecases/ToggleWeeklyReminder';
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
  readonly toggleWeeklyReminder: ToggleWeeklyReminder;
  readonly manageBiometricLock: ManageBiometricLock;
  readonly chooseCoverFromGallery: ChooseCoverFromGallery;
  readonly searchBooksByTitle: SearchBooksByTitle;
}

export function buildUseCases(): UseCases {
  const books = new ApiBookRepository(new HttpClient(API_BASE_URL));
  const preferences = new StoredPreferencesRepository();
  const scheduler = new NotifeeReminderScheduler();
  const biometrics = new KeychainBiometricGate();
  const coverPicker = new LibraryCoverPicker();

  return {
    listShelf: new ListShelf(books, preferences),
    recallShelfFilter: new RecallShelfFilter(preferences),
    getBookDetail: new GetBookDetail(books),
    updateBook: new UpdateBook(books),
    removeBook: new RemoveBook(books),
    findBookByIsbn: new FindBookByIsbn(books),
    addBookToShelf: new AddBookToShelf(books),
    manageReadingGoal: new ManageReadingGoal(preferences),
    toggleWeeklyReminder: new ToggleWeeklyReminder(preferences, scheduler),
    manageBiometricLock: new ManageBiometricLock(preferences, biometrics),
    chooseCoverFromGallery: new ChooseCoverFromGallery(coverPicker, books),
    searchBooksByTitle: new SearchBooksByTitle(books),
  };
}
