import { Book } from '../../../domain/entities/Book';

export function presentBook(book: Book): Record<string, unknown> {
  const state = book.toState();
  return { ...state, createdAt: state.createdAt.toISOString() };
}
