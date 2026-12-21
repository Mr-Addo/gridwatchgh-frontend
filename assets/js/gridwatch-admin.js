import { ApiError } from './gridwatch-api.js';

export const ADMIN_PAGE_LIMIT = 10;
export const ADMIN_TIP_LIMITS = Object.freeze({
  title: 200,
  content: 10_000,
  category: 50,
  search: 200,
});

const ADMIN_ID_PATTERN = /^\d+$/;
const OUTAGE_STATUSES = new Set(['POWER_ON', 'OUTAGE', 'LOW_VOLTAGE']);
const VERIFICATION_STATUSES = new Set(['PENDING', 'VERIFIED']);

function textValue(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validPage(value) {
  return Number.isSafeInteger(value) && value > 0;
}

export function adminResourceId(value) {
  const id = typeof value === 'number' ? String(value) : textValue(value);
  if (!ADMIN_ID_PATTERN.test(id) || Number(id) < 1 || !Number.isSafeInteger(Number(id))) {
    throw new ApiError('The service returned an invalid administrative identifier.', { code: 'INVALID_RESPONSE' });
  }
  return id;
}

export function adminOutageActionPath(reportId, action) {
  const id = adminResourceId(reportId);
  if (action === 'verify') return `/admin/outages/${id}/verify`;
  if (action === 'remove') return `/admin/outages/${id}`;
  throw new TypeError('Unsupported administrative outage action.');
}

export function buildAdminOutageQuery({
  city = '',
  neighborhood = '',
  status = '',
  verificationStatus = '',
  includeRemoved = false,
  page = 1,
  limit = ADMIN_PAGE_LIMIT,
} = {}) {
  const query = { page, limit, includeRemoved: Boolean(includeRemoved) };
  const normalizedCity = textValue(city);
  const normalizedNeighborhood = textValue(neighborhood);
  if (normalizedCity) query.city = normalizedCity;
  if (normalizedNeighborhood) query.neighborhood = normalizedNeighborhood;
  if (status) query.status = status;
  if (verificationStatus) query.verificationStatus = verificationStatus;
  return query;
}

export function buildAdminTipQuery({
  category = '',
  search = '',
  published = '',
  page = 1,
  limit = ADMIN_PAGE_LIMIT,
} = {}) {
  const query = { page, limit };
  const normalizedCategory = textValue(category);
  const normalizedSearch = textValue(search);
  if (normalizedCategory) query.category = normalizedCategory;
  if (normalizedSearch) query.search = normalizedSearch;
  if (published === true || published === false) query.published = published;
  return query;
}

export function validateAdminTipForm(values = {}, { partial = false } = {}) {
  const errors = {};
  const payload = {};
  const fields = ['title', 'content', 'category'];

  for (const field of fields) {
    const supplied = values[field] !== undefined;
    if (!supplied && !partial) {
      errors[field] = `${field[0].toUpperCase()}${field.slice(1)} is required.`;
      continue;
    }
    if (!supplied) continue;
    const value = textValue(values[field]);
    if (!value || value.length > ADMIN_TIP_LIMITS[field]) {
      errors[field] = `${field[0].toUpperCase()}${field.slice(1)} must be between 1 and ${ADMIN_TIP_LIMITS[field]} characters.`;
      continue;
    }
    payload[field] = field === 'category' ? value.toUpperCase() : value;
  }

  const publicationSupplied = values.isPublished !== undefined;
  if (publicationSupplied) {
    if (typeof values.isPublished !== 'boolean') errors.isPublished = 'Publication status must be a boolean.';
    else payload.isPublished = values.isPublished;
  } else if (!partial) {
    payload.isPublished = false;
  }

  if (partial && Object.keys(payload).length === 0 && Object.keys(errors).length === 0) {
    errors.form = 'Enter at least one advisory field.';
  }
  return Object.keys(errors).length > 0
    ? { valid: false, errors }
    : { valid: true, errors: {}, payload };
}

export function isAdminPage(value) {
  return Boolean(value && typeof value === 'object'
    && Array.isArray(value.items)
    && value.pagination && typeof value.pagination === 'object'
    && validPage(value.pagination.page)
    && validPage(value.pagination.limit)
    && Number.isSafeInteger(value.pagination.totalItems)
    && value.pagination.totalItems >= 0
    && Number.isSafeInteger(value.pagination.totalPages)
    && value.pagination.totalPages >= 0);
}

export function adminMetricsIsValid(value) {
  return Boolean(value && typeof value === 'object'
    && Number.isSafeInteger(value.totalReports) && value.totalReports >= 0
    && Number.isSafeInteger(value.registeredUsers) && value.registeredUsers >= 0
    && Number.isSafeInteger(value.activeOutageAreaCount) && value.activeOutageAreaCount >= 0
    && value.windowHours === 24
    && Array.isArray(value.activeOutageAreas)
    && value.activeOutageAreas.every((area) => area && typeof area === 'object'
      && typeof area.city === 'string' && area.city.trim()
      && typeof area.neighborhood === 'string' && area.neighborhood.trim()));
}

export function adminVerificationIsValid(value, reportId) {
  return Boolean(value && typeof value === 'object'
    && Number(value.id) === Number(reportId)
    && value.verificationStatus === 'VERIFIED'
    && typeof value.verifiedAt === 'string' && value.verifiedAt.trim());
}

export function isAdminOutageStatus(value) {
  return OUTAGE_STATUSES.has(value);
}

export function isAdminVerificationStatus(value) {
  return VERIFICATION_STATUSES.has(value);
}
