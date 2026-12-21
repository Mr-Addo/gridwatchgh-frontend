import { ApiError } from './gridwatch-api.js';
import { adminOutageActionPath, adminResourceId } from './gridwatch-admin.js';
import { tipIdPath } from './gridwatch-tips.js';

export const AUTH_STORAGE_KEY = 'gridwatchgh.auth.token';
export const REGISTRATION_LIMITS = Object.freeze({
  fullName: 120,
  city: 120,
  neighborhood: 120,
  preferredBackupPowerSetup: 160,
  email: 254,
  passwordBytes: 72,
});

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EDITABLE_PROFILE_FIELDS = Object.freeze([
  'fullName',
  'city',
  'neighborhood',
  'preferredBackupPowerSetup',
]);

function textValue(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function utf8ByteLength(value) {
  return new TextEncoder().encode(value).length;
}

export function validateRegistrationForm(values = {}) {
  const errors = {};
  const fullName = textValue(values.fullName);
  const email = textValue(values.email).toLowerCase();
  const password = typeof values.password === 'string' ? values.password : '';
  const confirmPassword = typeof values.confirmPassword === 'string' ? values.confirmPassword : '';
  const optionalFields = ['city', 'neighborhood', 'preferredBackupPowerSetup'];

  if (fullName.length < 1 || fullName.length > REGISTRATION_LIMITS.fullName) {
    errors.fullName = `Full name must be between 1 and ${REGISTRATION_LIMITS.fullName} characters.`;
  }
  if (email.length < 3 || email.length > REGISTRATION_LIMITS.email || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
  else if (utf8ByteLength(password) > REGISTRATION_LIMITS.passwordBytes) {
    errors.password = 'Password must not exceed 72 UTF-8 bytes.';
  }
  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';

  for (const field of optionalFields) {
    const value = textValue(values[field]);
    if (value.length > REGISTRATION_LIMITS[field]) {
      errors[field] = `${field === 'preferredBackupPowerSetup' ? 'Preferred backup power setup' : field} must not exceed ${REGISTRATION_LIMITS[field]} characters.`;
    }
  }

  if (Object.keys(errors).length > 0) return { valid: false, errors };
  const payload = { fullName, email, password };
  for (const field of optionalFields) {
    const value = textValue(values[field]);
    if (value) payload[field] = value;
  }
  return { valid: true, errors: {}, payload };
}

export function validateLoginForm(values = {}) {
  const errors = {};
  const email = textValue(values.email).toLowerCase();
  const password = typeof values.password === 'string' ? values.password : '';
  if (email.length < 3 || email.length > REGISTRATION_LIMITS.email || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
  else if (utf8ByteLength(password) > REGISTRATION_LIMITS.passwordBytes) {
    errors.password = 'Password must not exceed 72 UTF-8 bytes.';
  }
  return Object.keys(errors).length > 0
    ? { valid: false, errors }
    : { valid: true, errors: {}, payload: { email, password } };
}

export function validateProfileForm(values = {}) {
  const errors = {};
  const fullName = textValue(values.fullName);
  if (fullName.length < 1 || fullName.length > REGISTRATION_LIMITS.fullName) {
    errors.fullName = `Full name must be between 1 and ${REGISTRATION_LIMITS.fullName} characters.`;
  }
  const payload = {};
  for (const field of EDITABLE_PROFILE_FIELDS) {
    const value = textValue(values[field]);
    if (field !== 'fullName' && value === '') continue;
    if (value.length > REGISTRATION_LIMITS[field]) {
      errors[field] = `${field === 'preferredBackupPowerSetup' ? 'Preferred backup power setup' : field} must not exceed ${REGISTRATION_LIMITS[field]} characters.`;
    } else payload[field] = value;
  }
  if (Object.keys(payload).length === 0 && Object.keys(errors).length === 0) {
    errors.fullName = 'Enter at least one profile value.';
  }
  return Object.keys(errors).length > 0
    ? { valid: false, errors }
    : { valid: true, errors: {}, payload };
}

function storageRead(storage) {
  try { return storage?.getItem(AUTH_STORAGE_KEY) || null; } catch { return null; }
}

function storageWrite(storage, token) {
  try { storage?.setItem(AUTH_STORAGE_KEY, token); } catch { /* Memory state still works for this page. */ }
}

function storageClear(storage) {
  try { storage?.removeItem(AUTH_STORAGE_KEY); } catch { /* Nothing else can be safely cleared. */ }
}

function missingSessionError() {
  return new ApiError('Please sign in to continue.', { code: 'UNAUTHORIZED', status: 401 });
}

export function createAuthStore({ api, storage = globalThis.sessionStorage } = {}) {
  if (!api || typeof api.request !== 'function') throw new TypeError('An API client is required.');

  let token = null;
  let user = null;
  let status = 'idle';
  let notice = '';
  const listeners = new Set();

  const notify = () => {
    const state = Object.freeze({ user, status, hasSession: Boolean(token) });
    listeners.forEach((listener) => listener(state));
  };

  const clearSession = (message = '') => {
    token = null;
    user = null;
    status = 'ready';
    notice = message;
    storageClear(storage);
    notify();
  };

  async function restore() {
    token = storageRead(storage);
    if (!token) {
      status = 'ready';
      notify();
      return null;
    }
    status = 'loading';
    notify();
    try {
      const profile = await api.request('/profiles/me', { token });
      user = profile;
      status = 'ready';
      notify();
      return profile;
    } catch (error) {
      if (error?.status === 401) clearSession('Your session has expired. Please sign in again.');
      else {
        user = null;
        status = 'error';
        notify();
      }
      return null;
    }
  }

  async function establishSession(authData) {
    if (!authData || typeof authData.token !== 'string' || !authData.token.trim() || !authData.user) {
      throw new ApiError('The service returned an unexpected sign-in response.', { code: 'INVALID_RESPONSE' });
    }
    token = authData.token;
    user = authData.user;
    status = 'ready';
    notice = '';
    storageWrite(storage, token);
    notify();
    return user;
  }

  async function protectedRequest(path, options = {}) {
    if (!token) throw missingSessionError();
    try {
      return await api.request(path, { ...options, token });
    } catch (error) {
      if (error?.status === 401) clearSession('Your session has expired. Please sign in again.');
      throw error;
    }
  }

  return Object.freeze({
    clearSession,
    consumeNotice() {
      const current = notice;
      notice = '';
      return current;
    },
    getUser: () => user,
    hasSession: () => Boolean(token),
    getProfile: async (options = {}) => {
      const profile = await protectedRequest('/profiles/me', options);
      user = profile;
      notify();
      return profile;
    },
    getAreaSummary: (options = {}) => protectedRequest('/outages/summary', options),
    getAdminMetrics: (options = {}) => protectedRequest('/admin/metrics', options),
    getAdminOutages: (options = {}) => protectedRequest('/admin/outages', options),
    verifyAdminOutage: (reportId, options = {}) => protectedRequest(adminOutageActionPath(reportId, 'verify'), {
      ...options,
      method: 'PATCH',
    }),
    removeAdminOutage: (reportId, options = {}) => protectedRequest(adminOutageActionPath(reportId, 'remove'), {
      ...options,
      method: 'DELETE',
    }),
    getAdminTips: (options = {}) => protectedRequest('/admin/tips', options),
    createAdminTip: (payload, options = {}) => protectedRequest('/admin/tips', {
      ...options,
      method: 'POST',
      body: payload,
    }),
    updateAdminTip: (tipId, payload, options = {}) => protectedRequest(`/admin/tips/${adminResourceId(tipId)}`, {
      ...options,
      method: 'PATCH',
      body: payload,
    }),
    getTipBookmarks: (options = {}) => protectedRequest('/tips/bookmarks', options),
    bookmarkTip: (tipId, options = {}) => protectedRequest(tipIdPath(tipId), {
      ...options,
      method: 'POST',
    }),
    removeTipBookmark: (tipId, options = {}) => protectedRequest(tipIdPath(tipId), {
      ...options,
      method: 'DELETE',
    }),
    createOutageReport: (payload, options = {}) => protectedRequest('/outages', {
      ...options,
      method: 'POST',
      body: payload,
    }),
    confirmOutage: (reportId, options = {}) => protectedRequest(`/outages/${reportId}/confirm`, {
      ...options,
      method: 'POST',
    }),
    updateProfile: async (updates) => {
      const profile = await protectedRequest('/profiles/me', { method: 'PATCH', body: updates });
      user = profile;
      notify();
      return profile;
    },
    establishSession,
    restore,
    setNotice(message) {
      notice = typeof message === 'string' ? message : '';
    },
    subscribe(listener) {
      if (typeof listener !== 'function') throw new TypeError('A listener function is required.');
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  });
}
