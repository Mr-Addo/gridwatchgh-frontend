import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ApiError } from '../assets/js/gridwatch-api.js';
import { createAuthStore } from '../assets/js/gridwatch-auth.js';
import {
  bookmarkIdSet,
  bookmarkResponseIsValid,
  buildTipQuery,
  isTipPage,
  officialTipLabel,
  tipIdPath,
} from '../assets/js/gridwatch-tips.js';

class MemoryStorage {
  #values = new Map();
  getItem(key) { return this.#values.get(key) ?? null; }
  setItem(key, value) { this.#values.set(key, String(value)); }
  removeItem(key) { this.#values.delete(key); }
}

test('tip filters include only trimmed non-empty values and preserve pagination', () => {
  assert.deepEqual(buildTipQuery({ category: ' SAFETY ', search: ' generator ', page: 2, limit: 10 }), {
    category: 'SAFETY', search: 'generator', page: 2, limit: 10,
  });
  assert.deepEqual(buildTipQuery({ category: '', search: '  ', page: 1 }), { page: 1, limit: 10 });
});

test('tip responses and server-owned official indicators are validated without inventing status', () => {
  const page = { items: [{ id: 5, isOfficial: true }], pagination: { page: 1, totalPages: 1, totalItems: 1 } };
  assert.equal(isTipPage(page), true);
  assert.equal(isTipPage({ items: [], pagination: null }), false);
  assert.equal(officialTipLabel(true), 'Official advisory');
  assert.equal(officialTipLabel(false), 'General educational tip');
  assert.equal(officialTipLabel('true'), 'Advisory status unavailable');
  assert.deepEqual([...bookmarkIdSet([{ id: 5 }, { id: 0 }, { id: '6' }, { id: 7 }])], [5, 7]);
});

test('bookmark paths reject unsafe identifiers and successful responses retain server fields', () => {
  assert.equal(tipIdPath(5), '/tips/5/bookmark');
  for (const id of [0, -1, '5/other', '<script>', Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => tipIdPath(id), (error) => error instanceof ApiError && error.code === 'INVALID_RESPONSE');
  }
  assert.equal(bookmarkResponseIsValid({ tipId: 5, bookmarked: true, bookmarkedAt: '2026-12-21T10:00:00.000Z', isOfficial: false }, 5), true);
  assert.equal(bookmarkResponseIsValid({ tipId: 5, bookmarked: true, bookmarkedAt: '', isOfficial: false }, 5), false);
});

test('authenticated tip methods use the contracted endpoints and bearer token', async () => {
  const calls = [];
  const auth = createAuthStore({
    storage: new MemoryStorage(),
    api: { request: async (path, options) => {
      calls.push({ path, options });
      if (options.method === 'DELETE') return null;
      if (path === '/tips/bookmarks') return { items: [], pagination: { page: 1, totalPages: 0, totalItems: 0 } };
      return { tipId: 5, bookmarked: true, bookmarkedAt: '2026-12-21T10:00:00.000Z', isOfficial: true };
    } },
  });
  await auth.establishSession({ token: 'tip-token', user: { id: 7, role: 'user' } });
  await auth.getTipBookmarks({ query: { page: 1, limit: 10 } });
  await auth.bookmarkTip(5);
  await auth.removeTipBookmark(5);
  assert.deepEqual(calls.map(({ path }) => path), ['/tips/bookmarks', '/tips/5/bookmark', '/tips/5/bookmark']);
  assert.equal(calls.every(({ options }) => options.token === 'tip-token'), true);
  assert.equal(calls[1].options.method, 'POST');
  assert.equal(calls[2].options.method, 'DELETE');
});

test('expired bookmark requests clear session and duplicate conflicts remain readable errors', async () => {
  const storage = new MemoryStorage();
  const auth = createAuthStore({
    storage,
    api: { request: async (path) => {
      if (path === '/tips/5/bookmark') throw new ApiError('Already bookmarked', { code: 'CONFLICT', status: 409 });
      throw new ApiError('Expired', { code: 'UNAUTHORIZED', status: 401 });
    } },
  });
  await auth.establishSession({ token: 'expired-tip-token', user: { id: 7 } });
  await assert.rejects(auth.bookmarkTip(5), (error) => error.status === 409 && error.code === 'CONFLICT');
  assert.equal(auth.hasSession(), true);
  await assert.rejects(auth.getTipBookmarks(), (error) => error.status === 401);
  assert.equal(auth.hasSession(), false);
  assert.equal(storage.getItem('gridwatchgh.auth.token'), null);
});

test('tip view keeps server content in text-only DOM APIs and includes all bookmark outcomes', async () => {
  const source = await readFile(new URL('../assets/js/gridwatch-views.js', import.meta.url), 'utf8');
  assert.match(source, /tip-card/);
  assert.match(source, /textContent/);
  assert.match(source, /status === 401/);
  assert.match(source, /status === 409/);
  assert.match(source, /status === 404/);
  assert.doesNotMatch(source, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
});
