import { ReadingStatus } from './ReadingStatus';

export interface ShelfFilter {
  readonly status: ReadingStatus | null;
  readonly genre: string | null;
  readonly search: string;
}

export const EMPTY_SHELF_FILTER: ShelfFilter = {
  status: null,
  genre: null,
  search: '',
};
