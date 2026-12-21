import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ApiError } from '../assets/js/gridwatch-api.js';
import {
  AUTH_STORAGE_KEY,
  createAuthStore,
  validateLoginForm,
  validateProfileForm,
  validateRegistrationForm,
} from '../assets/js/gridwatch-auth.js';

class MemoryStorage {
  #values = new Map();
  getItem(key) { return this.#values.get(key) ?? null; }
  setItem(key, value) { this.#values.set(key, String(value)); }
  removeItem(key) { this.#values.delete(key); }
}

test('registration validation builds only the contract payload', () => {
  const result = validateRegistrationForm({
    fullName: '  Ama Mensah ',
    email: ' AMA@EXAMPLE.COM ',
    password: 'StrongPassword123!',
    confirmPassword: 'StrongPassword123!',
    city: ' Accra ',
    neighborhood: '',
    preferredBackupPowerSetup: ' Solar inverter ',
    role: 'admin',
    passwordHash: 'not-allowed',
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.payload, {
    fullName: 'Ama Mensah',
    email: 'ama@example.com',
    password: 'StrongPassword123!',
    city: 'Accra',
    preferredBackupPowerSetup: 'Solar inverter',
  });
  assert(!Object.hasOwn(result.payload, 'confirmPassword'));
  assert(!Object.hasOwn(result.payload, 'role'));
  assert(!Object.hasOwn(result.payload, 'passwordHash'));
});

test('registration and login validation cover confirmation, strength, byte, and email rules', () => {
  const registration = validateRegistrationForm({
    fullName: '', email: 'bad', password: 'short', confirmPassword: 'different', city: 'x'.repeat(121),
  });
  assert.equal(registration.valid, false);
  assert.deepEqual(Object.keys(registration.errors).sort(), ['city', 'confirmPassword', 'email', 'fullName', 'password']);
  const longUtf8Password = 'é'.repeat(37);
  assert.equal(validateLoginForm({ email: 'ama@example.com', password: longUtf8Password }).valid, false);
  const login = validateLoginForm({ email: ' AMA@EXAMPLE.COM ', password: 'StrongPassword123!' });
  assert.deepEqual(login.payload, { email: 'ama@example.com', password: 'StrongPassword123!' });
});

test('profile validation sends only supported editable fields and omits blank optional values', () => {
  const result = validateProfileForm({
    fullName: ' Ama Mensah ', city: ' Accra ', neighborhood: '', preferredBackupPowerSetup: ' Battery station ',
    email: 'attacker@example.com', role: 'admin', id: '99', updatedAt: 'now',
  });
  assert.deepEqual(result.payload, {
    fullName: 'Ama Mensah', city: 'Accra', preferredBackupPowerSetup: 'Battery station',
  });
  assert(!Object.hasOwn(result.payload, 'email'));
  assert(!Object.hasOwn(result.payload, 'role'));
  assert(!Object.hasOwn(result.payload, 'id'));
  assert.equal(validateProfileForm({ fullName: 'x'.repeat(121) }).valid, false);
});

test('session establishment and restoration use tab-scoped storage and GET the authoritative profile', async () => {
  const storage = new MemoryStorage();
  const calls = [];
  const api = { request: async (path, options) => {
    calls.push({ path, options });
    return { id: 4, fullName: 'Ama', email: 'ama@example.com', role: 'user', city: 'Accra' };
  } };
  const auth = createAuthStore({ api, storage });
  await auth.establishSession({ token: 'jwt-value', user: { id: 4, fullName: 'Ama', email: 'ama@example.com', role: 'user' } });
  assert.equal(storage.getItem(AUTH_STORAGE_KEY), 'jwt-value');
  assert.equal(auth.getUser().fullName, 'Ama');
  const restored = createAuthStore({ api, storage });
  await restored.restore();
  assert.equal(calls[0].path, '/profiles/me');
  assert.equal(calls[0].options.token, 'jwt-value');
  assert.equal(restored.getUser().city, 'Accra');
});

test('401 clears a session, while network and server failures preserve it', async () => {
  const storage = new MemoryStorage();
  const unauthorized = { request: async () => { throw new ApiError('expired', { code: 'UNAUTHORIZED', status: 401 }); } };
  const auth = createAuthStore({ api: unauthorized, storage });
  await auth.establishSession({ token: 'expired-token', user: { id: 1 } });
  await assert.rejects(auth.getProfile(), (error) => error.status === 401);
  assert.equal(auth.hasSession(), false);
  assert.equal(storage.getItem(AUTH_STORAGE_KEY), null);

  const temporary = { request: async () => { throw new ApiError('offline', { code: 'NETWORK_ERROR' }); } };
  const retainedStorage = new MemoryStorage();
  const retained = createAuthStore({ api: temporary, storage: retainedStorage });
  await retained.establishSession({ token: 'still-valid', user: { id: 1 } });
  await assert.rejects(retained.getProfile(), (error) => error.code === 'NETWORK_ERROR');
  assert.equal(retained.hasSession(), true);
  assert.equal(retainedStorage.getItem(AUTH_STORAGE_KEY), 'still-valid');
});

test('logout clears the token and authenticated user state', async () => {
  const storage = new MemoryStorage();
  const auth = createAuthStore({ api: { request: async () => ({}) }, storage });
  await auth.establishSession({ token: 'jwt-value', user: { id: 1, role: 'admin' } });
  auth.clearSession('Signed out');
  assert.equal(auth.getUser(), null);
  assert.equal(auth.hasSession(), false);
  assert.equal(storage.getItem(AUTH_STORAGE_KEY), null);
});

test('profile view renders profile values as text and contains no HTML injection sink', async () => {
  const source = await readFile(new URL('../assets/js/gridwatch-views.js', import.meta.url), 'utf8');
  assert.match(source, /data-profile-name[^\n]*textContent/);
  assert.match(source, /data-profile-email[^\n]*textContent/);
  assert.match(source, /data-profile-role[^\n]*textContent/);
  assert.doesNotMatch(source, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
});
