import { ApiError } from './gridwatch-api.js';
import {
  validateLoginForm,
  validateProfileForm,
  validateRegistrationForm,
} from './gridwatch-auth.js';
import {
  areaMatches,
  isRecentReport,
  recencySince,
  validateOutageReportForm,
} from './gridwatch-outages.js';
import { element, emptyState, loadingIndicator, showMessage, statusIndicator } from './gridwatch-ui.js';

function formValues(form, fields) {
  return Object.fromEntries(fields.map((field) => [field, form.elements.namedItem(field)?.value ?? '']));
}

function textValue(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function errorNode(form, field) {
  return [...form.querySelectorAll('.form-error')].find((node) => node.id.endsWith(`-${field}-error`));
}

function clearFormErrors(form) {
  form.querySelectorAll('.form-error').forEach((node) => { node.textContent = ''; });
  [...form.elements].forEach((control) => control.removeAttribute('aria-invalid'));
}

function showFormErrors(form, errors) {
  clearFormErrors(form);
  const fields = Object.keys(errors);
  for (const field of fields) {
    const control = form.elements.namedItem(field);
    const error = errorNode(form, field);
    control?.setAttribute('aria-invalid', 'true');
    if (error) error.textContent = errors[field];
  }
  form.elements.namedItem(fields[0])?.focus();
}

function formMessage(form) {
  return form.querySelector('[data-form-message]');
}

function hideFormMessage(form) {
  const region = formMessage(form);
  region.hidden = true;
  region.replaceChildren();
}

function setFormMessage(form, message, tone = 'info') {
  const region = formMessage(form);
  region.hidden = false;
  showMessage(region, message, tone);
}

function readableError(error, context) {
  if (error?.code === 'ABORTED') return null;
  if (error?.code === 'NETWORK_ERROR') return 'Cannot reach the service. Check your connection and try again.';
  if (error?.code === 'TIMEOUT') return 'The service took too long to respond. Please try again.';
  if (error?.status === 429 || error?.code === 'RATE_LIMITED') return 'Too many attempts. Please wait a moment before trying again.';
  if (context === 'login' && error?.status === 401) return 'The email or password is incorrect.';
  if (context === 'confirm' && (error?.code === 'CONFLICT' || error?.status === 409)) {
    return 'You have already confirmed this report.';
  }
  if (error?.code === 'CONFLICT' || error?.status === 409) return 'An account with that email already exists.';
  if (error?.status >= 500) return 'The service could not complete that request. Please try again.';
  return typeof error?.message === 'string' && error.message.trim()
    ? error.message
    : 'The service could not complete that request. Please try again.';
}

function setSubmitting(button, isSubmitting, label) {
  button.disabled = isSubmitting;
  button.replaceChildren(isSubmitting ? loadingIndicator('Working…') : document.createTextNode(label));
}

function setupPasswordToggle(root) {
  const toggle = root.querySelector('[data-password-toggle]');
  if (!toggle) return () => {};
  const input = root.querySelector(`#${toggle.getAttribute('aria-controls')}`);
  const update = () => {
    const visible = input.type === 'text';
    input.type = visible ? 'password' : 'text';
    toggle.textContent = visible ? 'Show password' : 'Hide password';
    toggle.setAttribute('aria-pressed', String(!visible));
  };
  toggle.addEventListener('click', update);
  return () => toggle.removeEventListener('click', update);
}

function renderRegistration(outlet, { api, auth }) {
  const form = outlet.querySelector('[data-register-form]');
  const submit = form.querySelector('[type="submit"]');
  const fields = ['fullName', 'email', 'password', 'confirmPassword', 'city', 'neighborhood', 'preferredBackupPowerSetup'];
  let disposed = false;
  let submitting = false;
  const submitForm = async (event) => {
    event.preventDefault();
    if (submitting) return;
    hideFormMessage(form);
    const result = validateRegistrationForm(formValues(form, fields));
    if (!result.valid) {
      showFormErrors(form, result.errors);
      return;
    }
    clearFormErrors(form);
    submitting = true;
    setSubmitting(submit, true, 'Create account');
    try {
      const data = await api.request('/auth/register', { method: 'POST', body: result.payload });
      if (disposed) return;
      await auth.establishSession(data);
      window.location.hash = '#/profile';
    } catch (error) {
      if (disposed) return;
      const message = readableError(error, 'register');
      if (message) setFormMessage(form, message, 'error');
    } finally {
      if (!disposed) {
        submitting = false;
        setSubmitting(submit, false, 'Create account');
      }
    }
  };
  form.addEventListener('submit', submitForm);
  return () => {
    disposed = true;
    form.removeEventListener('submit', submitForm);
  };
}

function renderLogin(outlet, { api, auth }) {
  const form = outlet.querySelector('[data-login-form]');
  const submit = form.querySelector('[type="submit"]');
  const fields = ['email', 'password'];
  let disposed = false;
  let submitting = false;
  const removeToggle = setupPasswordToggle(outlet);
  const notice = auth.consumeNotice();
  if (notice) setFormMessage(form, notice, 'warning');
  const submitForm = async (event) => {
    event.preventDefault();
    if (submitting) return;
    hideFormMessage(form);
    const result = validateLoginForm(formValues(form, fields));
    if (!result.valid) {
      showFormErrors(form, result.errors);
      return;
    }
    clearFormErrors(form);
    submitting = true;
    setSubmitting(submit, true, 'Sign in');
    try {
      const data = await api.request('/auth/login', { method: 'POST', body: result.payload });
      if (disposed) return;
      await auth.establishSession(data);
      window.location.hash = '#/profile';
    } catch (error) {
      if (disposed) return;
      const message = readableError(error, 'login');
      if (message) setFormMessage(form, message, 'error');
    } finally {
      if (!disposed) {
        submitting = false;
        setSubmitting(submit, false, 'Sign in');
      }
    }
  };
  form.addEventListener('submit', submitForm);
  return () => {
    disposed = true;
    removeToggle();
    form.removeEventListener('submit', submitForm);
  };
}

function applyProfile(root, profile) {
  const valueOrEmpty = (value) => typeof value === 'string' ? value : '';
  root.querySelector('[data-profile-name]').textContent = valueOrEmpty(profile.fullName) || 'GridWatch member';
  root.querySelector('[data-profile-email]').textContent = valueOrEmpty(profile.email) || 'Not available';
  root.querySelector('[data-profile-role]').textContent = profile.role === 'admin' ? 'Administrator' : 'Community member';
  const fields = ['fullName', 'city', 'neighborhood', 'preferredBackupPowerSetup'];
  for (const field of fields) root.querySelector(`[name="${field}"]`).value = valueOrEmpty(profile[field]);
  const incomplete = !profile.city || !profile.neighborhood || !profile.preferredBackupPowerSetup;
  const empty = root.querySelector('[data-profile-empty]');
  empty.hidden = !incomplete;
  if (incomplete) empty.replaceChildren(emptyState(
    'Your profile is incomplete.',
    'Add your city, neighbourhood and preferred backup power setup to make this profile more useful in later community phases.',
  ));
}

function renderProfile(outlet, { auth }) {
  const form = outlet.querySelector('[data-profile-form]');
  const save = form.querySelector('[type="submit"]');
  const cancel = form.querySelector('[data-profile-cancel]');
  const fields = ['fullName', 'city', 'neighborhood', 'preferredBackupPowerSetup'];
  let profile;
  let disposed = false;
  let submitting = false;
  const controller = new AbortController();
  const load = async () => {
    const region = formMessage(form);
    region.replaceChildren(loadingIndicator('Loading your profile…'));
    try {
      profile = await auth.getProfile({ signal: controller.signal });
      if (disposed) return;
      applyProfile(outlet, profile);
      showMessage(region, 'Your profile is ready to edit.', 'info');
    } catch (error) {
      if (disposed || error?.code === 'ABORTED') return;
      if (error?.status === 401) {
        auth.setNotice('Please sign in to view your profile.');
        window.location.hash = '#/login';
        return;
      }
      showMessage(region, readableError(error, 'profile'), 'error');
    }
  };
  const submitForm = async (event) => {
    event.preventDefault();
    if (submitting) return;
    const result = validateProfileForm(formValues(form, fields));
    if (!result.valid) {
      showFormErrors(form, result.errors);
      return;
    }
    clearFormErrors(form);
    submitting = true;
    setSubmitting(save, true, 'Save changes');
    try {
      const updated = await auth.updateProfile(result.payload);
      if (disposed) return;
      profile = updated;
      applyProfile(outlet, profile);
      showMessage(formMessage(form), 'Profile updated successfully.', 'success');
    } catch (error) {
      if (disposed) return;
      if (error?.status === 401) {
        auth.setNotice('Please sign in to continue.');
        window.location.hash = '#/login';
        return;
      }
      showMessage(formMessage(form), readableError(error, 'profile'), 'error');
    } finally {
      if (!disposed) {
        submitting = false;
        setSubmitting(save, false, 'Save changes');
      }
    }
  };
  const cancelEdit = () => {
    if (!profile) return;
    applyProfile(outlet, profile);
    clearFormErrors(form);
    showMessage(formMessage(form), 'Your changes were cancelled.', 'info');
  };
  form.addEventListener('submit', submitForm);
  cancel.addEventListener('click', cancelEdit);
  load();
  return () => {
    disposed = true;
    form.removeEventListener('submit', submitForm);
    cancel.removeEventListener('click', cancelEdit);
  };
}

function formatTimestamp(value) {
  const timestamp = new Date(value);
  if (!Number.isFinite(timestamp.getTime())) return 'Timestamp unavailable';
  return new Intl.DateTimeFormat('en-GH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(timestamp);
}

function formatDuration(value) {
  if (!Number.isSafeInteger(value) || value < 0) return 'No estimate provided';
  return `${value} minute${value === 1 ? '' : 's'}`;
}

function countText(value) {
  return Number.isSafeInteger(value) && value >= 0 ? String(value) : '—';
}

function confirmationEligibility(report, user) {
  if (!user || !report || Number(report.reporter?.id) === Number(user.id)) return false;
  if (!isRecentReport(report.reportedAt)) return false;
  return areaMatches(report.city, user.city) && areaMatches(report.neighborhood, user.neighborhood);
}

function createReportCard(report, auth) {
  const card = element('article', { className: 'card report-card' });
  const header = element('div', { className: 'report-card-header' });
  const heading = element('div');
  heading.append(
    element('h3', { text: `${report.city || 'Unknown city'} · ${report.neighborhood || 'Unknown neighbourhood'}`, className: 'report-location' }),
    element('p', { text: `Reported by ${report.reporter?.displayName || 'Unknown'} · Server timestamp: ${formatTimestamp(report.reportedAt)}`, className: 'report-meta' }),
  );
  header.append(heading, statusIndicator(report.status));
  card.append(header);

  card.append(element('p', {
    text: `Notes: ${typeof report.notes === 'string' && report.notes.trim() ? report.notes : 'No notes provided.'}`,
    className: 'report-notes',
  }));

  const details = element('div', { className: 'report-details' });
  const addDetail = (label, value) => {
    const detail = element('div', { className: 'report-detail' });
    detail.append(element('span', { text: label }), element('strong', { text: value }));
    details.append(detail);
  };
  addDetail('Estimated duration', formatDuration(report.estimatedDurationMinutes));
  addDetail('Confirmations', countText(report.communityConfirmationCount));
  card.append(details);

  const actions = element('div', { className: 'report-actions' });
  const verification = element('span', {
    text: report.verificationStatus === 'VERIFIED' ? 'Verified by an administrator' : 'Pending verification',
    className: `verification${report.verificationStatus === 'VERIFIED' ? ' verification--verified' : ''}`,
  });
  const actionArea = element('div');
  const countNode = element('span', { text: countText(report.communityConfirmationCount), className: 'sr-only' });
  countNode.dataset.confirmationCount = String(report.id);
  const user = auth.getUser();

  if (!auth.hasSession()) {
    actionArea.append(element('a', { text: 'Sign in to confirm', className: 'button button--secondary' }, []));
    actionArea.firstChild.href = '#/login';
  } else if (confirmationEligibility(report, user)) {
    const confirm = element('button', { text: 'Confirm this report', className: 'button button--secondary' });
    confirm.type = 'button';
    const message = element('span', { className: 'form-help' });
    confirm.addEventListener('click', async () => {
      if (confirm.disabled) return;
      confirm.disabled = true;
      confirm.replaceChildren(loadingIndicator('Confirming…'));
      message.textContent = '';
      try {
        const result = await auth.confirmOutage(report.id);
        const nextCount = result?.communityConfirmationCount;
        if (!Number.isSafeInteger(nextCount) || nextCount < 0) throw new ApiError('The service returned an unexpected confirmation count.', { code: 'INVALID_RESPONSE' });
        details.querySelectorAll('.report-detail strong')[1].textContent = countText(nextCount);
        confirm.textContent = 'Confirmed';
        countNode.textContent = String(nextCount);
      } catch (error) {
        message.textContent = readableError(error, 'confirm');
        confirm.disabled = false;
        confirm.textContent = 'Confirm this report';
      }
    });
    actionArea.append(confirm, message, countNode);
  } else {
    actionArea.append(element('span', { text: 'Confirmation is limited to recent reports in your area.', className: 'form-help' }));
  }
  actions.append(verification, actionArea);
  card.append(actions);
  return card;
}

function renderUpdates(outlet, { api, auth }) {
  const form = outlet.querySelector('[data-outage-filters]');
  const feed = outlet.querySelector('[data-outage-feed]');
  const region = outlet.querySelector('[data-feed-message]');
  const count = outlet.querySelector('[data-feed-count]');
  const pagination = outlet.querySelector('[data-feed-pagination]');
  const previous = outlet.querySelector('[data-feed-previous]');
  const next = outlet.querySelector('[data-feed-next]');
  const pageText = outlet.querySelector('[data-feed-page]');
  let disposed = false;
  let requestId = 0;
  let controller;
  let currentPage = 1;

  const getFilters = () => {
    const filters = { limit: 10 };
    const city = textValue(form.elements.city.value);
    const neighborhood = textValue(form.elements.neighborhood.value);
    if (city) filters.city = city;
    if (neighborhood) filters.neighborhood = neighborhood;
    if (form.elements.status.value) filters.status = form.elements.status.value;
    const since = recencySince(form.elements.recency.value);
    if (since) filters.since = since;
    return filters;
  };

  const load = async (page = 1) => {
    controller?.abort();
    controller = new AbortController();
    const thisRequest = ++requestId;
    currentPage = page;
    feed.replaceChildren(loadingIndicator('Loading power updates…'));
    showMessage(region, 'Loading power updates…', 'info');
    pagination.hidden = true;
    try {
      const data = await api.request('/outages', { query: { ...getFilters(), page }, signal: controller.signal });
      if (disposed || thisRequest !== requestId) return;
      if (!data || !Array.isArray(data.items) || !data.pagination || typeof data.pagination !== 'object') {
        throw new ApiError('The service returned an unexpected power update feed.', { code: 'INVALID_RESPONSE' });
      }
      feed.replaceChildren();
      if (data.items.length === 0) {
        feed.append(emptyState('No reports match these filters.', 'Try a wider area or recency window. The service returned no visible reports.'));
      } else {
        data.items.forEach((report) => feed.append(createReportCard(report, auth)));
      }
      const totalItems = Number.isSafeInteger(data.pagination.totalItems) ? data.pagination.totalItems : null;
      count.textContent = totalItems === null ? '' : `${totalItems} report${totalItems === 1 ? '' : 's'}`;
      const totalPages = Number.isSafeInteger(data.pagination.totalPages) ? data.pagination.totalPages : 0;
      const serverPage = Number.isSafeInteger(data.pagination.page) ? data.pagination.page : page;
      currentPage = serverPage;
      pagination.hidden = totalPages <= 1;
      previous.disabled = serverPage <= 1;
      next.disabled = totalPages === 0 || serverPage >= totalPages;
      pageText.textContent = totalPages > 0 ? `Page ${serverPage} of ${totalPages}` : '';
      showMessage(region, totalItems === 0 ? 'No visible reports were returned by the service.' : 'Power updates loaded.', 'success');
    } catch (error) {
      if (disposed || thisRequest !== requestId || error?.code === 'ABORTED') return;
      feed.replaceChildren(emptyState('Power updates could not be loaded.', readableError(error, 'feed')));
      count.textContent = '';
      showMessage(region, readableError(error, 'feed'), 'error');
    }
  };

  const submitFilters = (event) => { event.preventDefault(); load(1); };
  const resetFilters = () => window.setTimeout(() => load(1), 0);
  const previousPage = () => { if (!previous.disabled) load(currentPage - 1); };
  const nextPage = () => { if (!next.disabled) load(currentPage + 1); };
  form.addEventListener('submit', submitFilters);
  form.addEventListener('reset', resetFilters);
  previous.addEventListener('click', previousPage);
  next.addEventListener('click', nextPage);
  load();
  return () => {
    disposed = true;
    controller?.abort();
    form.removeEventListener('submit', submitFilters);
    form.removeEventListener('reset', resetFilters);
    previous.removeEventListener('click', previousPage);
    next.removeEventListener('click', nextPage);
  };
}

function renderOutageReport(outlet, { auth }) {
  const form = outlet.querySelector('[data-outage-report-form]');
  const submit = form.querySelector('[type="submit"]');
  const fields = ['city', 'neighborhood', 'status', 'estimatedDurationMinutes', 'notes'];
  const region = formMessage(form);
  let disposed = false;
  let submitting = false;
  let loadingProfile = true;
  const controller = new AbortController();

  const loadProfile = async () => {
    try {
      const profile = await auth.getProfile({ signal: controller.signal });
      if (disposed) return;
      ['city', 'neighborhood'].forEach((field) => {
        form.elements[field].value = typeof profile?.[field] === 'string' ? profile[field] : '';
      });
      loadingProfile = false;
      showMessage(region, profile?.city && profile?.neighborhood
        ? 'Your profile location has been prefilled. Review it before submitting.'
        : 'Your profile has no complete area yet. Add a city and neighbourhood before submitting.', profile?.city && profile?.neighborhood ? 'info' : 'warning');
    } catch (error) {
      if (disposed || error?.code === 'ABORTED') return;
      loadingProfile = false;
      if (error?.status === 401) {
        auth.setNotice('Your session has expired. Please sign in again.');
        window.location.hash = '#/login';
        return;
      }
      showMessage(region, readableError(error, 'profile'), 'error');
    }
  };
  const submitForm = async (event) => {
    event.preventDefault();
    if (submitting || loadingProfile) return;
    const result = validateOutageReportForm(formValues(form, fields));
    if (!result.valid) {
      showFormErrors(form, result.errors);
      return;
    }
    clearFormErrors(form);
    submitting = true;
    setSubmitting(submit, true, 'Submit power update');
    try {
      const report = await auth.createOutageReport(result.payload);
      if (disposed) return;
      if (!report || typeof report !== 'object' || !Number.isSafeInteger(report.id)) {
        throw new ApiError('The service returned an unexpected report response.', { code: 'INVALID_RESPONSE' });
      }
      form.elements.estimatedDurationMinutes.value = '';
      form.elements.notes.value = '';
      showMessage(region, `Power update submitted. Verification: ${typeof report.verificationStatus === 'string' ? report.verificationStatus : 'server-managed'}. Its timestamp and confirmation count are server-managed.`, 'success');
    } catch (error) {
      if (disposed) return;
      if (error?.status === 401) {
        auth.setNotice('Your session has expired. Please sign in again.');
        window.location.hash = '#/login';
        return;
      }
      showMessage(region, readableError(error, 'report'), 'error');
    } finally {
      if (!disposed) {
        submitting = false;
        setSubmitting(submit, false, 'Submit power update');
      }
    }
  };
  form.addEventListener('submit', submitForm);
  loadProfile();
  return () => {
    disposed = true;
    controller.abort();
    form.removeEventListener('submit', submitForm);
  };
}

function renderSummary(outlet, { auth }) {
  const region = outlet.querySelector('[data-summary-message]');
  const content = outlet.querySelector('[data-summary-content]');
  let disposed = false;
  const controller = new AbortController();
  const renderData = (data) => {
    const area = data.area || {};
    const stats = element('div', { className: 'summary-stats' });
    const addStat = (label, value, className = '') => {
      const stat = element('dl', { className: `card summary-stat${className}` });
      stat.append(element('dt', { text: label }), element('dd', { text: countText(value) }));
      stats.append(stat);
    };
    addStat('Reports in 24 hours', data.totalRecentReports);
    addStat('Power available', data.countsByStatus?.POWER_ON);
    addStat('Power outages', data.countsByStatus?.OUTAGE);
    addStat('Low voltage', data.countsByStatus?.LOW_VOLTAGE);

    const latest = element('section', { className: 'card summary-latest' });
    latest.append(element('p', { text: `${area.city || 'Unknown city'} · ${area.neighborhood || 'Unknown neighbourhood'}`, className: 'summary-area' }));
    latest.append(element('h2', { text: 'Latest reported status' }));
    const latestValue = element('div', { className: 'summary-meta' });
    if (typeof data.latestStatus === 'string' && data.latestStatus) {
      latestValue.append(statusIndicator(data.latestStatus), element('p', { text: `Server timestamp: ${formatTimestamp(data.latestReportedAt)}` }));
    } else {
      latestValue.append(element('p', { text: 'No report was returned for this area in the previous 24 hours.' }));
    }
    latest.append(latestValue);

    const recent = element('section', { className: 'card' });
    recent.append(element('p', { text: 'Server-derived reports', className: 'eyebrow' }), element('h2', { text: 'Recent reports' }));
    const reports = Array.isArray(data.reports) ? data.reports : [];
    if (reports.length === 0) {
      recent.append(emptyState('No recent reports.', 'The service returned an empty 24-hour result for this area.'));
    } else {
      const list = element('ul', { className: 'summary-report-list' });
      reports.forEach((report) => {
        const item = element('li', { className: 'summary-report' });
        const copy = element('div');
        copy.append(statusIndicator(report.status), element('p', { text: `Server timestamp: ${formatTimestamp(report.reportedAt)}`, className: 'summary-report-time' }));
        item.append(copy, element('span', { text: `${countText(report.communityConfirmationCount)} confirmation${report.communityConfirmationCount === 1 ? '' : 's'} · ${report.verificationStatus === 'VERIFIED' ? 'Verified' : 'Pending'}`, className: 'summary-meta' }));
        list.append(item);
      });
      recent.append(list);
    }
    content.replaceChildren(stats, latest, recent);
  };

  const load = async () => {
    showMessage(region, 'Loading your area summary…', 'info');
    content.replaceChildren(loadingIndicator('Loading summary…'));
    try {
      const data = await auth.getAreaSummary({ signal: controller.signal });
      if (disposed) return;
      if (!data || typeof data !== 'object' || !data.area || !data.countsByStatus || !Array.isArray(data.reports)) {
        throw new ApiError('The service returned an unexpected area summary.', { code: 'INVALID_RESPONSE' });
      }
      renderData(data);
      showMessage(region, 'Your 24-hour area summary is up to date.', 'success');
    } catch (error) {
      if (disposed || error?.code === 'ABORTED') return;
      content.replaceChildren();
      if (error?.status === 401) {
        auth.setNotice('Your session has expired. Please sign in again.');
        window.location.hash = '#/login';
        return;
      }
      if (error?.status === 422) {
        showMessage(region, 'Complete your city and neighbourhood in Profile to view an area summary.', 'warning');
        const link = element('a', { text: 'Open profile', className: 'button button--secondary' });
        link.href = '#/profile';
        region.append(link);
        return;
      }
      showMessage(region, readableError(error, 'summary'), 'error');
      content.append(emptyState('The area summary is unavailable.', 'Try again after checking your connection.'));
    }
  };
  load();
  return () => { disposed = true; controller.abort(); };
}

export function renderView(route, outlet, { api, auth }) {
  if (route.name === 'not-found') {
    const template = document.querySelector('#not-found-template');
    outlet.replaceChildren(template.content.cloneNode(true));
    outlet.querySelector('[data-empty-state]').append(emptyState(
      'There is no page at this address.',
      'Use the navigation to explore the project or return to the home page.',
    ));
    return () => {};
  }

  const template = document.querySelector(`#${route.name}-template`);
  outlet.replaceChildren(template.content.cloneNode(true));
  outlet.querySelectorAll('[data-power-status]').forEach((node) => {
    node.replaceChildren(statusIndicator(node.dataset.powerStatus));
  });

  if (route.name === 'about') {
    const button = outlet.querySelector('[data-check-connection]');
    const region = outlet.querySelector('[data-connection-message]');
    let controller;
    let disposed = false;
    const checkConnection = async () => {
      if (button.disabled) return;
      controller = new AbortController();
      button.disabled = true;
      region.className = 'alert alert--info';
      region.replaceChildren(loadingIndicator('Checking the service connection…'));
      try {
        const data = await api.request('/health', { signal: controller.signal });
        if (disposed) return;
        if (data?.status !== 'ok' || data?.service !== 'gridwatchgh-backend' || data?.database !== 'connected') {
          throw new ApiError('The service responded, but its readiness could not be confirmed.', { code: 'INVALID_RESPONSE' });
        }
        showMessage(region, 'Connection successful. The service reports that its database is connected. This does not indicate electricity availability.', 'success');
      } catch (error) {
        if (disposed) return;
        showMessage(region, error.code === 'TIMEOUT'
          ? 'The service took too long to respond. It may be waking up; wait a moment and try again.'
          : error.message, 'error');
      } finally {
        if (!disposed) button.disabled = false;
      }
    };
    button.addEventListener('click', checkConnection);
    return () => {
      disposed = true;
      controller?.abort();
      button.removeEventListener('click', checkConnection);
    };
  }
  if (route.name === 'register') return renderRegistration(outlet, { api, auth });
  if (route.name === 'login') return renderLogin(outlet, { api, auth });
  if (route.name === 'profile') return renderProfile(outlet, { auth });
  if (route.name === 'updates') return renderUpdates(outlet, { api, auth });
  if (route.name === 'report') return renderOutageReport(outlet, { auth });
  if (route.name === 'summary') return renderSummary(outlet, { auth });
  return () => {};
}
