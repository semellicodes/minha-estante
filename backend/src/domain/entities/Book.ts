import { ValidationError } from '../errors/DomainError';
import { normalizeIsbn } from '../value-objects/Isbn';
import { ReadingStatus, parseReadingStatus } from '../value-objects/ReadingStatus';

const MIN_RATING = 1;
const MAX_RATING = 5;
const MIN_PAGES_READ = 0;

export interface BookState {
  readonly id: string;
  readonly userId: string;
  readonly isbn: string;
  readonly title: string;
  readonly author: string;
  readonly coverUrl: string | null;
  readonly synopsis: string | null;
  readonly totalPages: number | null;
  readonly genre: string | null;
  readonly status: ReadingStatus;
  readonly pagesRead: number;
  readonly rating: number | null;
  readonly createdAt: Date;
}

export interface NewBookProps {
  readonly id: string;
  readonly userId: string;
  readonly isbn: string;
  readonly title: string;
  readonly author: string;
  readonly coverUrl?: string | null;
  readonly synopsis?: string | null;
  readonly totalPages?: number | null;
  readonly genre?: string | null;
  readonly status?: string;
  readonly pagesRead?: number;
  readonly rating?: number | null;
  readonly createdAt?: Date;
}

export interface BookChanges {
  readonly title?: string;
  readonly author?: string;
  readonly coverUrl?: string | null;
  readonly synopsis?: string | null;
  readonly totalPages?: number | null;
  readonly genre?: string | null;
  readonly status?: string;
  readonly pagesRead?: number;
  readonly rating?: number | null;
}

const DEFAULT_STATUS: ReadingStatus = 'want_to_read';

export class Book {
  private constructor(private readonly state: BookState) {}

  static create(props: NewBookProps): Book {
    const state: BookState = {
      id: props.id,
      userId: props.userId,
      isbn: normalizeIsbn(props.isbn),
      title: requireText(props.title, 'titulo'),
      author: requireText(props.author, 'autor'),
      coverUrl: optionalText(props.coverUrl),
      synopsis: optionalText(props.synopsis),
      totalPages: validateTotalPages(props.totalPages ?? null),
      genre: optionalText(props.genre),
      status: props.status ? parseReadingStatus(props.status) : DEFAULT_STATUS,
      pagesRead: props.pagesRead ?? MIN_PAGES_READ,
      rating: validateRating(props.rating ?? null),
      createdAt: props.createdAt ?? new Date(),
    };
    return new Book(reconcile(state));
  }

  static restore(state: BookState): Book {
    return new Book(state);
  }

  withChanges(changes: BookChanges): Book {
    const merged: BookState = {
      ...this.state,
      title: changes.title === undefined ? this.state.title : requireText(changes.title, 'titulo'),
      author:
        changes.author === undefined ? this.state.author : requireText(changes.author, 'autor'),
      coverUrl: changes.coverUrl === undefined ? this.state.coverUrl : optionalText(changes.coverUrl),
      synopsis:
        changes.synopsis === undefined ? this.state.synopsis : optionalText(changes.synopsis),
      totalPages:
        changes.totalPages === undefined
          ? this.state.totalPages
          : validateTotalPages(changes.totalPages),
      genre: changes.genre === undefined ? this.state.genre : optionalText(changes.genre),
      status: changes.status === undefined ? this.state.status : parseReadingStatus(changes.status),
      pagesRead: changes.pagesRead === undefined ? this.state.pagesRead : changes.pagesRead,
      rating: changes.rating === undefined ? this.state.rating : validateRating(changes.rating),
    };
    return new Book(reconcile(merged, changes.status !== undefined));
  }

  toState(): BookState {
    return this.state;
  }
}

function requireText(value: string, field: string): string {
  const trimmed = value?.trim() ?? '';
  if (trimmed.length === 0) {
    throw new ValidationError(`O campo ${field} e obrigatorio.`);
  }
  return trimmed;
}

function optionalText(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed.length === 0 ? null : trimmed;
}

function validateTotalPages(value: number | null): number | null {
  if (value === null) {
    return null;
  }
  if (!Number.isInteger(value) || value <= 0) {
    throw new ValidationError('O total de paginas deve ser um numero inteiro maior que zero.');
  }
  return value;
}

function validateRating(value: number | null): number | null {
  if (value === null) {
    return null;
  }
  if (!Number.isInteger(value) || value < MIN_RATING || value > MAX_RATING) {
    throw new ValidationError(`A nota deve ser um inteiro de ${MIN_RATING} a ${MAX_RATING}.`);
  }
  return value;
}

// Progresso e status descrevem a mesma coisa; manter os dois coerentes e regra de negocio,
// nao detalhe de tela: marcar como lido completa as paginas e completar as paginas marca como lido.
function reconcile(state: BookState, statusWasGiven = true): BookState {
  if (!Number.isInteger(state.pagesRead) || state.pagesRead < MIN_PAGES_READ) {
    throw new ValidationError('As paginas lidas devem ser um numero inteiro maior ou igual a zero.');
  }
  if (state.totalPages !== null && state.pagesRead > state.totalPages) {
    throw new ValidationError('As paginas lidas nao podem passar do total de paginas do livro.');
  }

  if (statusWasGiven && state.status === 'read' && state.totalPages !== null) {
    return { ...state, pagesRead: state.totalPages };
  }
  if (statusWasGiven) {
    return state;
  }
  if (state.totalPages !== null && state.pagesRead === state.totalPages) {
    return { ...state, status: 'read' };
  }
  if (state.pagesRead > MIN_PAGES_READ && state.status === 'want_to_read') {
    return { ...state, status: 'reading' };
  }
  return state;
}
