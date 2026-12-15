import { AppError } from '../../domain/errors/AppError';

const REQUEST_TIMEOUT_MS = 10000;
const NO_CONTENT = 204;

interface ErrorBody {
  error?: string;
}

export class HttpClient {
  constructor(private readonly baseUrl: string) {}

  get<T>(path: string): Promise<T> {
    return this.request<T>('GET', path);
  }

  post<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>('POST', path, body);
  }

  put<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>('PUT', path, body);
  }

  delete(path: string): Promise<void> {
    return this.request<void>('DELETE', path);
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    }).catch((cause: unknown) => {
      throw new AppError('Nao foi possivel falar com o servidor. Confira a conexao.', { cause });
    });

    if (!response.ok) {
      throw new AppError(await readErrorMessage(response));
    }
    if (response.status === NO_CONTENT) {
      return undefined as T;
    }
    return (await response.json()) as T;
  }
}

// A API sempre responde { error: "mensagem em portugues" }, mas um proxy ou uma
// queda no meio do caminho pode devolver outra coisa.
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as ErrorBody;
    return body.error ?? `Erro ${response.status} no servidor.`;
  } catch {
    return `Erro ${response.status} no servidor.`;
  }
}
