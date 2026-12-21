// Only text and trusted class names enter these helpers; no HTML strings.
export function element(tag, { text, className } = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  node.append(...children);
  return node;
}

const statuses = Object.freeze({
  POWER_ON: { label: 'Power available', className: 'status--on' },
  OUTAGE: { label: 'Power outage', className: 'status--outage' },
  LOW_VOLTAGE: { label: 'Low voltage / unstable', className: 'status--unstable' },
});

const categories = Object.freeze({
  SAFETY: 'Safety',
  ENERGY_SAVING: 'Energy saving',
  BACKUP_POWER: 'Backup power',
  BATTERY_CARE: 'Battery care',
  OUTAGE_PLANNING: 'Outage planning',
});

export function categoryLabel(value, fallback = 'Uncategorised') {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  const normalized = value.trim().toUpperCase();
  if (Object.hasOwn(categories, normalized)) return categories[normalized];
  return normalized.split('_').map((part) => part.toLowerCase()).join(' ')
    .replace(/^./, (character) => character.toUpperCase());
}

export function statusIndicator(value) {
  const status = Object.hasOwn(statuses, value)
    ? statuses[value] : { label: 'Status unknown', className: 'status--unknown' };
  return element('span', { text: status.label, className: `status ${status.className}` });
}

export function loadingIndicator(message = 'Loading…') {
  const spinner = element('span', { className: 'spinner' });
  spinner.setAttribute('aria-hidden', 'true');
  return element('span', { className: 'loading' }, [spinner, element('span', { text: message })]);
}

// Update an existing live region so assistive technology can announce changes.
export function showMessage(region, message, tone = 'info') {
  const allowedTone = ['info', 'success', 'warning', 'error'].includes(tone) ? tone : 'info';
  region.className = `alert alert--${allowedTone}`;
  region.replaceChildren(element('p', { text: message }));
}

export function emptyState(title, description) {
  return element('div', { className: 'empty-state' }, [
    element('h2', { text: title }),
    element('p', { text: description }),
  ]);
}
