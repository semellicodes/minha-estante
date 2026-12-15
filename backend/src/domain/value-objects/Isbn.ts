import { ValidationError } from '../errors/DomainError';

const ISBN_10_LENGTH = 10;
const ISBN_13_LENGTH = 13;
const NON_DIGIT_OR_X = /[^0-9X]/g;

export function normalizeIsbn(raw: string): string {
  const normalized = raw.trim().toUpperCase().replace(NON_DIGIT_OR_X, '');
  if (normalized.length !== ISBN_10_LENGTH && normalized.length !== ISBN_13_LENGTH) {
    throw new ValidationError('ISBN invalido. Informe 10 ou 13 digitos.');
  }
  return normalized;
}
