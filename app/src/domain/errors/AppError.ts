export class AppError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'AppError';
  }
}

export function messageFor(error: unknown): string {
  if (error instanceof AppError) {
    return error.message;
  }
  return 'Algo deu errado. Tente de novo.';
}
