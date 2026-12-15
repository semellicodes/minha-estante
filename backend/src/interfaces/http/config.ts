import { existsSync } from 'node:fs';

const ENV_FILE = '.env';
const DEFAULT_PORT = 3333;
const DEFAULT_GOOGLE_BOOKS_BASE_URL = 'https://www.googleapis.com/books/v1';
const DEFAULT_OPEN_LIBRARY_BASE_URL = 'https://covers.openlibrary.org';
const SEEDED_USER_ID = '00000000-0000-4000-8000-000000000001';

export interface AppConfig {
  readonly port: number;
  readonly googleBooksBaseUrl: string;
  readonly googleBooksApiKey: string | null;
  readonly openLibraryBaseUrl: string;
  readonly userId: string;
}

export function loadConfig(): AppConfig {
  if (existsSync(ENV_FILE)) {
    process.loadEnvFile(ENV_FILE);
  }

  return {
    port: Number(process.env.PORT ?? DEFAULT_PORT),
    googleBooksBaseUrl: process.env.GOOGLE_BOOKS_BASE_URL ?? DEFAULT_GOOGLE_BOOKS_BASE_URL,
    googleBooksApiKey: process.env.GOOGLE_BOOKS_API_KEY || null,
    openLibraryBaseUrl: process.env.OPEN_LIBRARY_BASE_URL ?? DEFAULT_OPEN_LIBRARY_BASE_URL,
    userId: process.env.DEFAULT_USER_ID ?? SEEDED_USER_ID,
  };
}
