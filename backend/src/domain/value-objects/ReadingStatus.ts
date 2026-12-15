import { ValidationError } from '../errors/DomainError';

export const READING_STATUSES = ['want_to_read', 'reading', 'read'] as const;

export type ReadingStatus = (typeof READING_STATUSES)[number];

export function isReadingStatus(value: string): value is ReadingStatus {
  return (READING_STATUSES as readonly string[]).includes(value);
}

export function parseReadingStatus(value: string): ReadingStatus {
  if (!isReadingStatus(value)) {
    throw new ValidationError(
      `Status invalido. Use um destes: ${READING_STATUSES.join(', ')}.`,
    );
  }
  return value;
}
