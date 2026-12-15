import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import {
  ConflictError,
  DomainError,
  ExternalServiceError,
  NotFoundError,
  ValidationError,
} from '../../domain/errors/DomainError';

const STATUS_BY_ERROR = new Map<Function, number>([
  [ValidationError, 400],
  [NotFoundError, 404],
  [ConflictError, 409],
  [ExternalServiceError, 502],
]);

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction,
): void {
  if (error instanceof ZodError) {
    response.status(400).json({ error: firstZodMessage(error) });
    return;
  }

  if (error instanceof DomainError) {
    const status = STATUS_BY_ERROR.get(error.constructor) ?? 400;
    response.status(status).json({ error: error.message });
    return;
  }

  console.error('Erro inesperado:', error);
  response.status(500).json({ error: 'Erro inesperado no servidor. Tente novamente.' });
}

function firstZodMessage(error: ZodError): string {
  const issue = error.issues[0];
  if (!issue) {
    return 'Dados invalidos.';
  }
  const field = issue.path.join('.');
  return field ? `${field}: ${issue.message}` : issue.message;
}
