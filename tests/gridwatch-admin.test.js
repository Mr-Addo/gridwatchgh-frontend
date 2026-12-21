import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ApiError } from '../assets/js/gridwatch-api.js';
import { createAuthStore } from '../assets/js/gridwatch-auth.js';
import {
  adminMetricsIsValid,
  adminOutageActionPath,
  adminResourceId,
  adminVerificationIsValid,
  buildAdminOutageQuery,
  buildAdminTipQuery,
  isAdminPage,
  validateAdminTipForm,
} from '../assets/js/gridwatch-admin.js';

class MemoryStorage {
  #values = new Map();
  getItem(key) { return this.#values.get(key) ?? null; }
  setItem(key, value) { this.#values.set(key, String(value)); }
  removeItem(key) { this.#values.delete(key); }
}

const page = { items: [], pagination: { page: 1, limit: 10, totalItems: 0, totalPages: 0 } };

test('administrative filters preserve false values, pagination and server-owned tip fields', () => {
  assert.deepEqual(buildAdminOutageQuery({
    city: ' Accra ', neighborhood: ' Madina ', status: 'OUTAGE', verificationStatus: 'PENDING',
    includeRemoved: false, page: 2, limit: 10,
  }), {
    city: 'Accra', neighborhood: 'Madina', status: 'OUTAGE', verificationStatus: 'PENDING',
    includeRemoved: false, page: 2, limit: 10,
  });
  assert.deepEqual(buildAdminTipQuery({ category: ' safety ', search: ' generator ', published: false, page: 3, limit: 10 }), {
    category: 'safety', search: 'generator', published: false, page: 3, limit: 10,
  });
  assert.deepEqual(validateAdminTipForm({ title: ' New ', content: ' Advice ', category: ' safety ' }), {
    valid: true, errors: {}, payload: { title: 'New', content: 'Advice', category: 'SAFETY', isPublished: false },
  });
  assert.deepEqual(validateAdminTipForm({ title: 'New', content: 'Advice', category: 'safety', isPublished: true }, { partial: true }).payload, {
    title: 'New', content: 'Advice', category: 'SAFETY', isPublished: true,
  });
  assert.equal(validateAdminTipForm({ title: 'x'.repeat(201), content: 'Advice', category: 'SAFETY' }).valid, false);
  for (const id of [0, -1, '1/2', '<script>', Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => adminResourceId(id), (error) => error instanceof ApiError && error.code === 'INVALID_RESPONSE');
  }
  assert.equal(adminOutageActionPath(42, 'verify'), '/admin/outages/42/verify');
  assert.equal(adminOutageActionPath(42, 'remove'), '/admin/outages/42');
});

test('metrics, paginated responses and verification responses require authoritative shapes', () => {
  assert.equal(isAdminPage(page), true);
  assert.equal(isAdminPage({ ...page, pagination: { ...page.pagination, totalItems: -1 } }), false);
  assert.equal(adminMetricsIsValid({
    totalReports: 4,
    registeredUsers: 8,
    activeOutageAreaCount: 1,
    activeOutageAreas: [{ city: 'Accra', neighborhood: 'Madina' }],
    windowHours: 24,
  }), true);
  assert.equal(adminMetricsIsValid({
    totalReports: 4,
    registeredUsers: 8,
    activeOutageAreaCount: 99,
    activeOutageAreas: [{ city: 'Accra', neighborhood: 'Madina' }],
    windowHours: 24,
  }), true, 'the UI must not recalculate the server-provided count');
  assert.equal(adminMetricsIsValid({ totalReports: 4, registeredUsers: 8, activeOutageAreaCount: 1, activeOutageAreas: [], windowHours: 23 }), false);
  assert.equal(adminVerificationIsValid({ id: 42, verificationStatus: 'VERIFIED', verifiedAt: '2026-12-21T10:00:00.000Z' }, 42), true);
  assert.equal(adminVerificationIsValid({ id: 42, verificationStatus: 'PENDING', verifiedAt: '2026-12-21T10:00:00.000Z' }, 42), false);
});

test('administrative auth methods use contracted endpoints, methods, bearer token and 204 removal', async () => {
  const calls = [];
  const auth = createAuthStore({
    storage: new MemoryStorage(),
    api: { request: async (path, options) => {
      calls.push({ path, options });
      if (options.method === 'DELETE') return null;
      if (path === '/admin/metrics') return { totalReports: 1, registeredUsers: 2, activeOutageAreaCount: 0, activeOutageAreas: [], windowHours: 24 };
      if (path === '/admin/outages/42/verify') return { id: 42, verificationStatus: 'VERIFIED', verifiedAt: '2026-12-21T10:00:00.000Z' };
      if (path === '/admin/tips/5') return { id: 5, isOfficial: true, isPublished: false };
      if (path === '/admin/tips') return { id: 5, isOfficial: true, isPublished: false };
      return page;
    } },
  });
  await auth.establishSession({ token: 'admin-token', user: { id: 9, role: 'admin' } });
  await auth.getAdminMetrics();
  await auth.getAdminOutages({ query: { page: 2, limit: 10, includeRemoved: false } });
  await auth.verifyAdminOutage(42);
  assert.equal(await auth.removeAdminOutage(42), null);
  await auth.getAdminTips({ query: { published: false, page: 1, limit: 10 } });
  await auth.createAdminTip({ title: 'Title', content: 'Content', category: 'SAFETY', isPublished: false });
  await auth.updateAdminTip(5, { title: 'Updated', isPublished: true });

  assert.deepEqual(calls.map(({ path }) => path), [
    '/admin/metrics', '/admin/outages', '/admin/outages/42/verify', '/admin/outages/42',
    '/admin/tips', '/admin/tips', '/admin/tips/5',
  ]);
  assert.equal(calls.every(({ options }) => options.token === 'admin-token'), true);
  assert.equal(calls[2].options.method, 'PATCH');
  assert.equal(calls[3].options.method, 'DELETE');
  assert.equal(calls[5].options.method, 'POST');
  assert.deepEqual(calls[5].options.body, { title: 'Title', content: 'Content', category: 'SAFETY', isPublished: false });
  assert.deepEqual(calls[6].options.body, { title: 'Updated', isPublished: true });
  assert.equal(Object.hasOwn(calls[5].options.body, 'isOfficial'), false);
  assert.equal(Object.hasOwn(calls[5].options.body, 'id'), false);
});

test('401 clears admin session while 403 remains a safe permission error', async () => {
  const expiredStorage = new MemoryStorage();
  const expired = createAuthStore({
    storage: expiredStorage,
    api: { request: async () => { throw new ApiError('expired', { code: 'UNAUTHORIZED', status: 401 }); } },
  });
  await expired.establishSession({ token: 'expired-token', user: { id: 9, role: 'admin' } });
  await assert.rejects(expired.getAdminMetrics(), (error) => error.status === 401);
  assert.equal(expired.hasSession(), false);
  assert.equal(expiredStorage.getItem('gridwatchgh.auth.token'), null);

  const forbidden = createAuthStore({
    storage: new MemoryStorage(),
    api: { request: async () => { throw new ApiError('forbidden', { code: 'FORBIDDEN', status: 403 }); } },
  });
  await forbidden.establishSession({ token: 'valid-token', user: { id: 9, role: 'admin' } });
  await assert.rejects(forbidden.getAdminTips(), (error) => error.status === 403);
  assert.equal(forbidden.hasSession(), true);
});

test('admin UI uses text-only rendering and role-protected hash routes', async () => {
  const [views, app, html, router] = await Promise.all([
    readFile(new URL('../assets/js/gridwatch-views.js', import.meta.url), 'utf8'),
    readFile(new URL('../assets/js/gridwatch-app.js', import.meta.url), 'utf8'),
    readFile(new URL('../index.html', import.meta.url), 'utf8'),
    readFile(new URL('../assets/js/gridwatch-router.js', import.meta.url), 'utf8'),
  ]);
  assert.match(views, /verification does not change community confirmations/i);
  assert.match(views, /window\.confirm\(/);
  assert.match(views, /textContent/);
  assert.doesNotMatch(views, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
  assert.match(app, /user\?\.role === 'admin'/);
  assert.match(app, /adminRoute/);
  assert.match(views, /route-notice/);
  assert.match(html, /data-admin-nav/);
  assert.match(router, /\/admin\/outages/);
});
