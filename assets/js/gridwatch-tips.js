import { ApiError } from './gridwatch-api.js';

export const TIP_PAGE_LIMIT = 10;
export const TIP_BOOKMARK_LIMIT = 100;

const TIP_ID_PATTERN = /^\d+$/;

function textValue(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function buildTipQuery({ category = '', search = '', page = 1, limit = TIP_PAGE_LIMIT } = {}) {
  const query = { page, limit };
  const normalizedCategory = textValue(category);
  const normalizedSearch = textValue(search);
  if (normalizedCategory) query.category = normalizedCategory;
  if (normalizedSearch) query.search = normalizedSearch;
  return query;
}

export function tipIdPath(tipId) {
  const id = typeof tipId === 'number' ? String(tipId) : textValue(tipId);
  if (!TIP_ID_PATTERN.test(id) || Number(id) < 1 || !Number.isSafeInteger(Number(id))) {
    throw new ApiError('The service returned an invalid tip identifier.', { code: 'INVALID_RESPONSE' });
  }
  return `/tips/${id}/bookmark`;
}

export function isTipPage(value) {
  return Boolean(value && typeof value === 'object'
    && Array.isArray(value.items)
    && value.pagination && typeof value.pagination === 'object');
}

export function bookmarkIdSet(items = []) {
  return new Set(items
    .map((item) => item?.id)
    .filter((id) => Number.isSafeInteger(id) && id > 0));
}

export function officialTipLabel(value) {
  if (value === true) return 'Official advisory';
  if (value === false) return 'General educational tip';
  return 'Advisory status unavailable';
}

export function bookmarkResponseIsValid(value, tipId) {
  return Boolean(value && typeof value === 'object'
    && Number(value.tipId) === Number(tipId)
    && value.bookmarked === true
    && typeof value.bookmarkedAt === 'string' && value.bookmarkedAt.trim()
    && typeof value.isOfficial === 'boolean');
}
