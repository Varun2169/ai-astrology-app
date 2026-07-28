export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type ApiClientOptions = { baseUrl: string; headers?: HeadersInit; timeoutMs?: number };
type RequestOptions = { headers?: HeadersInit; timeoutMs?: number };

export const createApiClient = ({
  baseUrl,
  headers = {},
  timeoutMs = 10_000,
}: ApiClientOptions) => {
  const request = async <T>(
    path: string,
    init: RequestInit = {},
    options: RequestOptions = {},
  ): Promise<T> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? timeoutMs);
    try {
      const response = await fetch(`${baseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`, {
        ...init,
        headers: { Accept: 'application/json', ...headers, ...options.headers, ...init.headers },
        signal: controller.signal,
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          typeof payload === 'object' &&
          payload &&
          'message' in payload &&
          typeof payload.message === 'string'
            ? payload.message
            : `Request failed with status ${response.status}`;
        throw new ApiError(response.status, message, payload);
      }
      return payload as T;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof Error && error.name === 'AbortError')
        throw new ApiError(408, 'The request timed out.');
      throw new ApiError(0, error instanceof Error ? error.message : 'Network request failed.');
    } finally {
      clearTimeout(timer);
    }
  };
  return {
    get: <T>(path: string, options?: RequestOptions) =>
      request<T>(path, { method: 'GET' }, options),
    post: <TResponse, TBody>(path: string, body: TBody, options?: RequestOptions) =>
      request<TResponse>(
        path,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
        options,
      ),
  };
};
