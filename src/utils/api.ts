export class TransientHtmlResponseError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'TransientHtmlResponseError';
    this.status = status;
  }
}

export class ApiHttpError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiHttpError';
    this.status = status;
    this.code = code;
  }
}

export function isAuthTerminationError(err: unknown): boolean {
  if (err instanceof ApiHttpError) {
    return err.status === 401 || (err.status === 403 && err.code === 'ACCOUNT_DEACTIVATED');
  }
  return false;
}

type RefreshResult = { token: string; activeSchoolId?: string | null } | null;
type RefreshListener = (result: RefreshResult, errorMessage?: string) => void;

let inFlightRefreshPromise: Promise<RefreshResult> | null = null;
let onSessionRefreshedCallback: RefreshListener | null = null;

export function registerAuthRefreshListener(listener: RefreshListener | null): void {
  onSessionRefreshedCallback = listener;
}

/**
 * Single-flight coalesced refresh call so multiple concurrent 401s across modules or tabs
 * never race or invalidate each other's rotated refresh token.
 */
export async function attemptSilentSessionRefresh(): Promise<RefreshResult> {
  if (inFlightRefreshPromise) return inFlightRefreshPromise;
  inFlightRefreshPromise = (async () => {
    try {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        cache: 'no-store',
        credentials: 'same-origin',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      });
      if (!res.ok) {
        let msg: string | undefined;
        try {
          const body = (await res.json()) as { error?: string };
          msg = body?.error;
        } catch {
          // ignore parse error
        }
        onSessionRefreshedCallback?.(null, msg);
        return null;
      }
      const data = (await res.json()) as { token?: string; activeSchoolId?: string | null };
      if (data?.token) {
        const result = { token: data.token, activeSchoolId: data.activeSchoolId ?? null };
        onSessionRefreshedCallback?.(result);
        return result;
      }
      return null;
    } catch {
      // Transient network failure during refresh must NOT log out the user
      return null;
    } finally {
      inFlightRefreshPromise = null;
    }
  })();
  return inFlightRefreshPromise;
}

export async function parseJsonResponse<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  const rawText = await res.text();
  const trimmed = rawText.trimStart();

  let parsed: unknown = {};
  if (trimmed.length > 0) {
    const looksLikeHtml =
      contentType.toLowerCase().includes('text/html') ||
      trimmed.startsWith('<!') ||
      trimmed.toLowerCase().startsWith('<html');

    if (looksLikeHtml) {
      throw new TransientHtmlResponseError(
        res.ok
          ? 'The backend API returned an HTML page instead of JSON. Please wait a moment for the server to finish starting and try again.'
          : `Authentication/API server is currently unavailable (HTTP ${res.status}). Please retry in a moment.`,
        res.status,
      );
    }

    try {
      parsed = JSON.parse(rawText);
    } catch {
      if (!res.ok) {
        throw new ApiHttpError(`Request failed (${res.status}). Please try again.`, res.status);
      }
      throw new Error('Server returned an invalid JSON response. Please try again.');
    }
  }

  if (!res.ok) {
    const obj = parsed && typeof parsed === 'object' ? (parsed as { error?: unknown; code?: unknown }) : {};
    const errorMsg =
      typeof obj.error === 'string' ? obj.error : `Request failed (${res.status})`;
    const code = typeof obj.code === 'string' ? obj.code : undefined;
    throw new ApiHttpError(errorMsg, res.status, code);
  }

  return parsed as T;
}

function isRetryableMethodOrPath(url: string, method: string): boolean {
  const normalizedMethod = method.toUpperCase();
  if (normalizedMethod === 'GET' || normalizedMethod === 'HEAD') return true;
  // Login is idempotent and safe to retry during server cold-start
  if (normalizedMethod === 'POST' && url.startsWith('/api/auth/login')) return true;
  return false;
}

function isTransientGatewayStatus(status: number): boolean {
  return status === 502 || status === 503 || status === 504;
}

function shouldAttemptAutoRefresh(url: string): boolean {
  if (!url.startsWith('/api/')) return false;
  if (url.startsWith('/api/public/')) return false;
  if (url.startsWith('/api/auth/login')) return false;
  if (url.startsWith('/api/auth/refresh')) return false;
  if (url.startsWith('/api/auth/logout')) return false;
  return true;
}

const DEFAULT_RETRY_DELAYS_MS = [600, 1200, 2200];

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null,
  retryDelaysMs: number[] = DEFAULT_RETRY_DELAYS_MS,
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const buildHeaders = (bearer?: string | null): Record<string, string> => {
    const h: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    };
    if (bearer) {
      h.Authorization = `Bearer ${bearer}`;
    }
    return h;
  };

  const canRetry = isRetryableMethodOrPath(url, method);
  const maxAttempts = canRetry ? retryDelaysMs.length + 1 : 1;

  let lastError: unknown = null;
  let activeBearer = token;
  let didRefresh = false;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      const res = await fetch(url, {
        ...options,
        method,
        cache: 'no-store',
        credentials: 'same-origin',
        headers: buildHeaders(activeBearer),
      });

      // Seamless single-flight refresh on 401 before ever treating the session as expired
      if (res.status === 401 && !didRefresh && shouldAttemptAutoRefresh(url)) {
        didRefresh = true;
        const refreshed = await attemptSilentSessionRefresh();
        if (refreshed?.token) {
          activeBearer = refreshed.token;
          const retryRes = await fetch(url, {
            ...options,
            method,
            cache: 'no-store',
            credentials: 'same-origin',
            headers: buildHeaders(activeBearer),
          });
          return await parseJsonResponse<T>(retryRes);
        }
      }

      if (canRetry && attempt < maxAttempts - 1 && isTransientGatewayStatus(res.status)) {
        await new Promise((resolve) => setTimeout(resolve, retryDelaysMs[attempt]));
        continue;
      }

      return await parseJsonResponse<T>(res);
    } catch (err) {
      lastError = err;
      const isRetryableError =
        err instanceof TransientHtmlResponseError ||
        (err instanceof TypeError && /fetch|network/i.test(err.message));

      if (canRetry && isRetryableError && attempt < maxAttempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, retryDelaysMs[attempt]));
        continue;
      }
      throw err;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Request failed. Please try again.');
}
