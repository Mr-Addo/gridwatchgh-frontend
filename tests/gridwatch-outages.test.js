import test from 'node:test';
import assert from 'node:assert/strict';
import { createAuthStore } from '../assets/js/gridwatch-auth.js';
import {
  areaMatches,
  isRecentReport,
  recencySince,
  validateOutageReportForm,
} from '../assets/js/gridwatch-outages.js';

class MemoryStorage {
  #values = new Map();
  getItem(key) { return this.#values.get(key) ?? null; }
  setItem(key, value) { this.#values.set(key, String(value)); }
  removeItem(key) { this.#values.delete(key); }
}

test('outage report validation accepts zero and omits server-managed fields', () => {
  const result = validateOutageReportForm({
    city: ' Accra ',
    neighborhood: ' Madina ',
    status: 'OUTAGE',
    estimatedDurationMinutes: '0',
    notes: '',
    reportedAt: 'client value',
    verificationStatus: 'VERIFIED',
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.payload, {
    city: 'Accra',
    neighborhood: 'Madina',
    status: 'OUTAGE',
    estimatedDurationMinutes: 0,
  });
  assert(!Object.hasOwn(result.payload, 'reportedAt'));
  assert(!Object.hasOwn(result.payload, 'communityConfirmationCount'));
});

test('outage report validation accepts notes-only and rejects missing content or invalid status', () => {
  assert.deepEqual(validateOutageReportForm({
    city: 'Accra', neighborhood: 'Madina', status: 'LOW_VOLTAGE', notes: 'Fluctuating supply',
  }).payload, {
    city: 'Accra', neighborhood: 'Madina', status: 'LOW_VOLTAGE', notes: 'Fluctuating supply',
  });
  assert.equal(validateOutageReportForm({
    city: 'Accra', neighborhood: 'Madina', status: 'OUTAGE',
  }).valid, false);
  assert.equal(validateOutageReportForm({
    city: 'Accra', neighborhood: 'Madina', status: 'UNKNOWN', notes: 'x',
  }).valid, false);
});

test('recency filters produce server-compatible ISO timestamps and area matching is normalized', () => {
  const now = new Date('2026-12-21T12:00:00.000Z');
  assert.equal(recencySince('24', now), '2026-12-20T12:00:00.000Z');
  assert.equal(recencySince('all', now), undefined);
  assert.equal(areaMatches('  Accra ', 'accra'), true);
  assert.equal(areaMatches('Madina', 'East Legon'), false);
  assert.equal(isRecentReport('2026-12-21T11:00:00.000Z', now.getTime()), true);
  assert.equal(isRecentReport('2026-12-20T11:00:00.000Z', now.getTime()), false);
});

test('protected outage methods use bearer requests and only the contracted write payload', async () => {
  const calls = [];
  const auth = createAuthStore({
    storage: new MemoryStorage(),
    api: { request: async (path, options) => {
      calls.push({ path, options });
      if (path === '/profiles/me') return { id: 7, city: 'Accra', neighborhood: 'Madina' };
      if (path === '/outages') return { id: 42, verificationStatus: 'PENDING' };
      if (path === '/outages/42/confirm') return { outageId: 42, confirmed: true, communityConfirmationCount: 3 };
      return { area: { city: 'Accra', neighborhood: 'Madina' } };
    } },
  });
  await auth.establishSession({ token: 'test-token', user: { id: 7 } });
  await auth.createOutageReport({ city: 'Accra', neighborhood: 'Madina', status: 'OUTAGE', estimatedDurationMinutes: 0 });
  await auth.confirmOutage(42);
  await auth.getAreaSummary();
  assert.deepEqual(calls.map(({ path }) => path), ['/outages', '/outages/42/confirm', '/outages/summary']);
  assert.equal(calls[0].options.token, 'test-token');
  assert.deepEqual(calls[0].options.body, {
    city: 'Accra', neighborhood: 'Madina', status: 'OUTAGE', estimatedDurationMinutes: 0,
  });
  assert.equal(calls[1].options.method, 'POST');
});
