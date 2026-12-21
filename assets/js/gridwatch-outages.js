export const OUTAGE_STATUSES = Object.freeze(['POWER_ON', 'OUTAGE', 'LOW_VOLTAGE']);
export const OUTAGE_STATUS_LABELS = Object.freeze({
  POWER_ON: 'Power available',
  OUTAGE: 'Power outage',
  LOW_VOLTAGE: 'Low voltage / unstable',
});

const AREA_LIMIT = 120;
const NOTES_LIMIT = 5000;
const MAX_DURATION = 2_147_483_647;

function textValue(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function validateOutageReportForm(values = {}) {
  const errors = {};
  const city = textValue(values.city);
  const neighborhood = textValue(values.neighborhood);
  const status = textValue(values.status);
  const notes = textValue(values.notes);
  const durationValue = values.estimatedDurationMinutes === undefined || values.estimatedDurationMinutes === null
    ? ''
    : String(values.estimatedDurationMinutes).trim();
  const hasDuration = durationValue !== '';
  const duration = hasDuration ? Number(durationValue) : null;

  if (city.length < 1 || city.length > AREA_LIMIT) {
    errors.city = `City must be between 1 and ${AREA_LIMIT} characters.`;
  }
  if (neighborhood.length < 1 || neighborhood.length > AREA_LIMIT) {
    errors.neighborhood = `Neighbourhood must be between 1 and ${AREA_LIMIT} characters.`;
  }
  if (!OUTAGE_STATUSES.includes(status)) {
    errors.status = 'Choose a valid power status.';
  }
  if (hasDuration && (!/^\d+$/.test(durationValue) || !Number.isSafeInteger(duration)
      || duration < 0 || duration > MAX_DURATION)) {
    errors.estimatedDurationMinutes = `Estimated duration must be a whole number from 0 to ${MAX_DURATION}.`;
  }
  if (notes.length > NOTES_LIMIT) {
    errors.notes = `Notes must not exceed ${NOTES_LIMIT} characters.`;
  }
  if (!hasDuration && !notes) {
    errors.notes = 'Provide an estimated duration or non-empty notes.';
  }

  if (Object.keys(errors).length > 0) return { valid: false, errors };
  const payload = {
    city,
    neighborhood,
    status,
  };
  if (hasDuration) payload.estimatedDurationMinutes = duration;
  if (notes) payload.notes = notes;
  return {
    valid: true,
    errors: {},
    payload,
  };
}

export function recencySince(value, now = new Date()) {
  if (value === 'all') return undefined;
  const hours = Number(value);
  if (!Number.isFinite(hours) || hours <= 0) return undefined;
  return new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString();
}

export function areaMatches(left, right) {
  return typeof left === 'string' && typeof right === 'string'
    && left.trim().toLowerCase() === right.trim().toLowerCase();
}

export function isRecentReport(reportedAt, now = Date.now()) {
  const timestamp = new Date(reportedAt).getTime();
  return Number.isFinite(timestamp) && timestamp <= now && timestamp >= now - 24 * 60 * 60 * 1000;
}
