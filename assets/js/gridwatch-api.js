export class ApiError extends Error {
  constructor(message, { code = 'HTTP_ERROR', status = 0 } = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

// Callers pass contract paths relative to /api, with query values separately.
// Keeping paths on this base also prevents bearer tokens reaching another host.
export function buildApiUrl(baseUrl, path, query = {}) {
  const base = new URL(baseUrl);
  if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password
      || base.search || base.hash) {
    throw new TypeError('The API base must be an HTTP(S) URL without credentials, query, or hash.');
  }
  if (typeof path !== 'string' || !/^\/[a-zA-Z0-9][a-zA-Z0-9/_-]*$/.test(path)) {
    throw new TypeError('Use an API-relative path and supply query parameters separately.');
  }
  const url = new URL(`${base.href.replace(/\/$/, '')}${path}`);
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
  }
  return url.href;
}

export function createApiClient({ baseUrl, timeoutMs = 20_000, fetchImpl = globalThis.fetch }) {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new TypeError('The request timeout must be a positive finite number.');
  }

  return Object.freeze({
    async request(path, { method = 'GET', query, body, token, signal } = {}) {
      const url = buildApiUrl(baseUrl, path, query);
      method = method.toUpperCase();
      if (!['GET', 'POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
        throw new TypeError('Unsupported HTTP method.');
      }
      if (method === 'GET' && body !== undefined) throw new TypeError('GET cannot contain a body.');
      const headers = new Headers({ Accept: 'application/json' });
      if (token) headers.set('Authorization', `Bearer ${token}`);
      const serializedBody = body === undefined ? undefined : JSON.stringify(body);
      if (serializedBody !== undefined) headers.set('Content-Type', 'application/json');

      const controller = new AbortController();
      const cancel = () => controller.abort();
      let timedOut = false;
      if (signal?.aborted) cancel();
      else signal?.addEventListener('abort', cancel, { once: true });
      const timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, timeoutMs);

      try {
        if (controller.signal.aborted) throw new DOMException('Aborted', 'AbortError');
        const response = await fetchImpl(url, {
          method,
          headers,
          body: serializedBody,
          signal: controller.signal,
          credentials: 'omit',
          cache: 'no-store',
          redirect: 'error',
        });
        if (response.status === 204) return null;

        let payload;
        try {
          payload = await response.json();
        } catch {
          throw new ApiError(
            response.ok ? 'The service returned an unreadable response.' : 'The service could not complete the request.',
            { code: response.ok ? 'INVALID_RESPONSE' : 'HTTP_ERROR', status: response.status },
          );
        }

        if (!response.ok) {
          const error = payload?.error;
          throw new ApiError(
            typeof error?.message === 'string' && error.message.trim()
              ? error.message : 'The service could not complete the request.',
            { code: typeof error?.code === 'string' ? error.code : 'HTTP_ERROR', status: response.status },
          );
        }
        if (!payload || typeof payload !== 'object' || Array.isArray(payload)
            || !Object.hasOwn(payload, 'data')) {
          throw new ApiError('The service returned an unexpected response.', {
            code: 'INVALID_RESPONSE', status: response.status,
          });
        }
        return payload.data;
      } catch (error) {
        if (controller.signal.aborted) {
          throw new ApiError(timedOut ? 'The request took too long. Please try again.' : 'The request was cancelled.', {
            code: timedOut ? 'TIMEOUT' : 'ABORTED',
          });
        }
        if (error instanceof ApiError) throw error;
        throw new ApiError('Cannot reach the service. Check your connection and try again.', { code: 'NETWORK_ERROR' });
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener('abort', cancel);
      }
    },
  });
}
