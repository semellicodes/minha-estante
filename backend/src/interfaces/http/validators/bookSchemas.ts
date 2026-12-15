import { z } from 'zod';
import { READING_STATUSES } from '../../../domain/value-objects/ReadingStatus';

const MIN_RATING = 1;
const MAX_RATING = 5;

const nullableText = z.string().trim().max(5000).nullable().optional();
const positiveInt = z.number().int().positive().nullable().optional();

export const createBookSchema = z.object({
  isbn: z.string('O campo isbn e obrigatorio.').trim().min(1, 'O campo isbn e obrigatorio.'),
  title: z.string('O campo title e obrigatorio.').trim().min(1, 'O campo title e obrigatorio.'),
  author: z.string('O campo author e obrigatorio.').trim().min(1, 'O campo author e obrigatorio.'),
  coverUrl: nullableText,
  synopsis: nullableText,
  totalPages: positiveInt,
  genre: nullableText,
  status: z.enum([...READING_STATUSES], { error: statusMessage }).optional(),
  pagesRead: z.number().int().min(0, 'O campo pagesRead nao pode ser negativo.').optional(),
  rating: z.number().int().min(MIN_RATING).max(MAX_RATING).nullable().optional(),
});

export const updateBookSchema = createBookSchema
  .omit({ isbn: true })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, {
    message: 'Envie ao menos um campo para atualizar.',
  });

export const searchBooksQuerySchema = z.object({
  q: z.string('Informe o que buscar.').trim().min(1, 'Informe o que buscar.'),
});

export const listBooksQuerySchema = z.object({
  status: z.enum([...READING_STATUSES], { error: statusMessage }).optional(),
  genre: z.string().trim().min(1).optional(),
  search: z.string().trim().min(1).optional(),
});

export type CreateBookBody = z.infer<typeof createBookSchema>;
export type UpdateBookBody = z.infer<typeof updateBookSchema>;
export type ListBooksQuery = z.infer<typeof listBooksQuerySchema>;
export type SearchBooksQuery = z.infer<typeof searchBooksQuerySchema>;

function statusMessage(): string {
  return `O campo status aceita apenas: ${READING_STATUSES.join(', ')}.`;
}
