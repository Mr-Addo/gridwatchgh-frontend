import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, buildApiUrl, createApiClient } from '../assets/js/gridwatch-api.js';

const baseUrl = 'https://api.example.test/api';
const json = (payload, status = 200) => new Response(JSON.stringify(payload), { status, headers: { 'Content-Type': 'application/json' } });
const clientWith = (fetchImpl, options = {}) => createApiClient({ baseUrl, fetchImpl, ...options });
const isError = (code, status = 0) => (error) => error instanceof ApiError && error.code === code && error.status === status;

test('URLs keep the API prefix and safely encode search values, zero and false', () => {
  const url = new URL(buildApiUrl(`${baseUrl}/`, '/outages', { city: 'Accra & Tema', page: 0, includeRemoved: false, limit: undefined, since: null }));
  assert.equal(url.pathname, '/api/outages');
  assert.equal(url.searchParams.get('city'), 'Accra & Tema');
  assert.equal(url.searchParams.get('page'), '0');
  assert.equal(url.searchParams.get('includeRemoved'), 'false');
  assert(!url.searchParams.has('limit'));
  assert(!url.searchParams.has('since'));
});

test('URL building rejects external, traversal, encoded, and query-bearing paths', () => {
  for (const path of ['https://elsewhere.test/', '//elsewhere.test/', '/../secret', '/%2e%2e/secret', '/health?token=x', '/health#x', '/a\\b', 'health']) {
    assert.throws(() => buildApiUrl(baseUrl, path), TypeError);
  }
  for (const base of ['file:///api', 'https://user:secret@api.test/api', `${baseUrl}?x=1`, `${baseUrl}#x`]) {
    assert.throws(() => buildApiUrl(base, '/health'), TypeError);
  }
});

test('GET unwraps data, omits cookies and unnecessary content-type, and rejects redirects', async () => {
  const api = clientWith(async (url, options) => {
    assert.equal(url, `${baseUrl}/health`);
    assert.equal(options.method, 'GET');
    assert.equal(options.headers.get('Accept'), 'application/json');
    assert(!options.headers.has('Content-Type'));
    assert(!options.headers.has('Authorization'));
    assert.equal(options.credentials, 'omit');
    assert.equal(options.redirect, 'error');
    assert.equal(options.cache, 'no-store');
    return json({ data: { status: 'ok' } });
  });
  assert.deepEqual(await api.request('/health'), { status: 'ok' });
});

test('JSON writes serialize bodies and accept a per-request bearer token without retaining it', async () => {
  let calls = 0;
  const api = clientWith(async (_url, options) => {
    calls += 1;
    if (calls === 1) {
      assert.equal(options.method, 'PATCH');
      assert.equal(options.headers.get('Authorization'), 'Bearer test-token');
      assert.equal(options.headers.get('Content-Type'), 'application/json');
      assert.deepEqual(JSON.parse(options.body), { city: 'Accra' });
    } else assert(!options.headers.has('Authorization'));
    return json({ data: { city: 'Accra' } });
  });
  await api.request('/profiles/me', { method: 'patch', token: 'test-token', body: { city: 'Accra' } });
  await api.request('/health');
});

test('204 returns null without trying to parse JSON', async () => {
  const api = clientWith(async () => ({ status: 204, json() { assert.fail('204 must not be parsed'); } }));
  assert.equal(await api.request('/tips/1/bookmark', { method: 'DELETE' }), null);
});

test('success data can be null, false, zero, an array, or a paginated object', async () => {
  for (const data of [null, false, 0, [], { items: [], pagination: { totalItems: 0 } }]) {
    assert.deepEqual(await clientWith(async () => json({ data })).request('/health'), data);
  }
});

for (const [status, code] of [[400, 'VALIDATION_ERROR'], [401, 'UNAUTHORIZED'], [403, 'FORBIDDEN'], [404, 'NOT_FOUND'], [409, 'CONFLICT'], [422, 'VALIDATION_ERROR'], [429, 'RATE_LIMITED'], [503, 'UNAVAILABLE']]) {
  test(`HTTP ${status} preserves the API error envelope`, async () => {
    const message = '<img src=x onerror=alert(1)> server text';
    const api = clientWith(async () => json({ error: { code, message } }, status));
    await assert.rejects(api.request('/health'), (error) => isError(code, status)(error) && error.message === message);
  });
}

test('non-JSON HTTP failures have a safe fallback and retain status', async () => {
  const api = clientWith(async () => new Response('<html>proxy error</html>', { status: 502 }));
  await assert.rejects(api.request('/health'), isError('HTTP_ERROR', 502));
});

test('malformed error envelope has a safe fallback', async () => {
  const api = clientWith(async () => json({ error: { message: {}, code: 42 } }, 500));
  await assert.rejects(api.request('/health'), isError('HTTP_ERROR', 500));
});

test('malformed JSON, empty 200 and missing data envelope fail explicitly', async () => {
  for (const response of [new Response(''), new Response('{'), json({ status: 'ok' }), json(null), json([])]) {
    await assert.rejects(clientWith(async () => response).request('/health'), isError('INVALID_RESPONSE', 200));
  }
});

test('fetch rejection becomes a network failure without exposing internal detail', async () => {
  const api = clientWith(async () => { throw new TypeError('private transport detail'); });
  await assert.rejects(api.request('/health'), (error) => isError('NETWORK_ERROR')(error) && !error.message.includes('private'));
});

const abortableFetch = (_url, { signal }) => new Promise((_resolve, reject) => {
  signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
});

test('requests time out and abort the underlying fetch', async () => {
  await assert.rejects(clientWith(abortableFetch, { timeoutMs: 10 }).request('/health'), isError('TIMEOUT'));
});

test('timeout also covers reading a stalled response body', async () => {
  const api = clientWith(async (_url, { signal }) => ({
    status: 200, ok: true,
    json: () => new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true })),
  }), { timeoutMs: 10 });
  await assert.rejects(api.request('/health'), isError('TIMEOUT'));
});

test('caller can cancel an in-flight request', async () => {
  const controller = new AbortController();
  const pending = clientWith(abortableFetch).request('/health', { signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, isError('ABORTED'));
});

test('already-cancelled requests do not fetch', async () => {
  const controller = new AbortController();
  controller.abort();
  const api = clientWith(async () => assert.fail('Must not fetch'));
  await assert.rejects(api.request('/health', { signal: controller.signal }), isError('ABORTED'));
});

test('cleanup removes the caller abort listener after success and failure', async () => {
  for (const fails of [true, false]) {
    let added;
    let removed;
    const signal = { aborted: false, addEventListener: (_type, listener) => { added = listener; }, removeEventListener: (_type, listener) => { removed = listener; } };
    const api = clientWith(async () => { if (fails) throw new Error('offline'); return json({ data: {} }); });
    await api.request('/health', { signal }).catch(() => {});
    assert.equal(typeof added, 'function');
    assert.equal(added, removed);
  }
});

test('invalid timeout and unsupported request options fail before fetch', async () => {
  for (const timeoutMs of [0, -1, NaN, Infinity]) assert.throws(() => clientWith(() => {}, { timeoutMs }), TypeError);
  const api = clientWith(async () => assert.fail('Must not fetch'));
  await assert.rejects(api.request('/health', { body: {} }), TypeError);
  await assert.rejects(api.request('/health', { method: 'TRACE' }), TypeError);
});
