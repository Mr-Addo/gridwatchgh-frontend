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
import {
  ADMIN_PAGE_LIMIT,
  adminMetricsIsValid,
  adminVerificationIsValid,
  buildAdminOutageQuery,
  buildAdminTipQuery,
  isAdminPage,
  validateAdminTipForm,
} from './gridwatch-admin.js';
import {
  TIP_BOOKMARK_LIMIT,
  TIP_PAGE_LIMIT,
  bookmarkIdSet,
  bookmarkResponseIsValid,
  buildTipQuery,
  isTipPage,
  officialTipLabel,
} from './gridwatch-tips.js';
import { categoryLabel, element, emptyState, loadingIndicator, showMessage, statusIndicator } from './gridwatch-ui.js';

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
  if (context === 'bookmark' && (error?.code === 'CONFLICT' || error?.status === 409)) {
    return 'This tip is already saved.';
  }
  if (context === 'bookmark-remove' && (error?.code === 'NOT_FOUND' || error?.status === 404)) {
    return 'This saved tip was already removed.';
  }
  if (context === 'bookmark' && (error?.code === 'NOT_FOUND' || error?.status === 404)) {
    return 'This tip is no longer available to save.';
  }
  if (context?.startsWith('admin') && error?.status === 401) {
    return 'Your administrator session has expired. Please sign in again.';
  }
  if (context?.startsWith('admin') && error?.status === 403) {
    return 'The service did not grant administrator permission for this action.';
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

function tipText(value, fallback = '') {
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function createTipCard(tip, { auth, bookmarked = false, onBookmarkChange } = {}) {
  const title = tipText(tip?.title, 'Untitled safety tip');
  const card = element('article', { className: 'card tip-card' });
  const header = element('div', { className: 'tip-card-header' });
  const heading = element('div', { className: 'tip-card-heading' });
  heading.append(
    element('p', { text: categoryLabel(tip?.category), className: 'eyebrow tip-category' }),
    element('h3', { text: title }),
  );
  header.append(heading, element('span', {
    text: officialTipLabel(tip?.isOfficial),
    className: `tip-official${tip?.isOfficial === true ? ' tip-official--official' : ''}`,
  }));
  card.append(header);
  card.append(element('p', { text: tipText(tip?.content, 'No content was supplied.'), className: 'tip-content' }));

  const meta = element('p', { className: 'tip-meta' });
  meta.append(document.createTextNode('Published: '), element('time', { text: formatTimestamp(tip?.publishedAt) }));
  if (tip?.bookmarkedAt) {
    meta.append(document.createTextNode(' · Saved: '), element('time', { text: formatTimestamp(tip.bookmarkedAt) }));
  }
  card.append(meta);

  const actions = element('div', { className: 'tip-actions' });
  const message = element('span', { className: 'form-help' });
  message.setAttribute('role', 'status');
  message.setAttribute('aria-live', 'polite');
  let isBookmarked = bookmarked;
  let submitting = false;
  const updateButton = (button) => {
    button.textContent = isBookmarked ? 'Remove saved tip' : 'Save tip';
    button.setAttribute('aria-label', `${isBookmarked ? 'Remove saved tip' : 'Save tip'}: ${title}`);
  };

  if (!auth?.hasSession()) {
    const link = element('a', { text: 'Sign in to save', className: 'button button--secondary' });
    link.href = '#/login';
    link.setAttribute('aria-label', `Sign in to save: ${title}`);
    actions.append(link);
  } else {
    const button = element('button', { className: 'button button--secondary' });
    button.type = 'button';
    updateButton(button);
    button.addEventListener('click', async () => {
      if (submitting) return;
      submitting = true;
      button.disabled = true;
      message.textContent = '';
      const nextState = !isBookmarked;
      button.replaceChildren(loadingIndicator(nextState ? 'Saving…' : 'Removing…'));
      try {
        if (nextState) {
          const result = await auth.bookmarkTip(tip?.id);
          if (!bookmarkResponseIsValid(result, tip?.id)) {
            throw new ApiError('The service returned an unexpected bookmark response.', { code: 'INVALID_RESPONSE' });
          }
          isBookmarked = true;
          message.textContent = 'Tip saved.';
        } else {
          const result = await auth.removeTipBookmark(tip?.id);
          if (result !== null) {
            throw new ApiError('The service returned an unexpected bookmark removal response.', { code: 'INVALID_RESPONSE' });
          }
          isBookmarked = false;
          message.textContent = 'Tip removed from saved tips.';
        }
        updateButton(button);
        onBookmarkChange?.(tip?.id, isBookmarked);
      } catch (error) {
        if (error?.status === 401) {
          auth.setNotice('Your session has expired. Please sign in again.');
          window.location.hash = '#/login';
          return;
        }
        message.textContent = readableError(error, nextState ? 'bookmark' : 'bookmark-remove');
        updateButton(button);
      } finally {
        submitting = false;
        button.disabled = false;
      }
    });
    actions.append(button, message);
  }
  card.append(actions);
  return card;
}

function tipPagination(data, fallbackPage) {
  const totalPages = Number.isSafeInteger(data?.pagination?.totalPages) ? data.pagination.totalPages : 0;
  const page = Number.isSafeInteger(data?.pagination?.page) ? data.pagination.page : fallbackPage;
  const totalItems = Number.isSafeInteger(data?.pagination?.totalItems) ? data.pagination.totalItems : null;
  return { totalPages, page, totalItems };
}

function redirectExpiredTipSession(auth) {
  auth.setNotice('Your session has expired. Please sign in again.');
  window.location.hash = '#/login';
}

function renderTips(outlet, { api, auth, saved = false }) {
  const form = saved ? null : outlet.querySelector('[data-tip-filters]');
  const feed = outlet.querySelector(saved ? '[data-saved-feed]' : '[data-tip-feed]');
  const region = outlet.querySelector(saved ? '[data-saved-message]' : '[data-tip-message]');
  const count = outlet.querySelector(saved ? '[data-saved-count]' : '[data-tip-count]');
  const pagination = outlet.querySelector(saved ? '[data-saved-pagination]' : '[data-tip-pagination]');
  const previous = outlet.querySelector(saved ? '[data-saved-previous]' : '[data-tip-previous]');
  const next = outlet.querySelector(saved ? '[data-saved-next]' : '[data-tip-next]');
  const pageText = outlet.querySelector(saved ? '[data-saved-page]' : '[data-tip-page]');
  let disposed = false;
  let requestId = 0;
  let controller;
  let currentPage = 1;
  const publicBookmarkIds = new Set();

  const getFilters = () => saved
    ? { page: currentPage, limit: TIP_PAGE_LIMIT }
    : buildTipQuery({
      category: form.elements.category.value,
      search: form.elements.search.value,
      page: currentPage,
      limit: TIP_PAGE_LIMIT,
    });

  const setPagination = (data, fallbackPage) => {
    const info = tipPagination(data, fallbackPage);
    currentPage = info.page;
    count.textContent = info.totalItems === null ? '' : `${info.totalItems} tip${info.totalItems === 1 ? '' : 's'}`;
    pagination.hidden = info.totalPages <= 1;
    previous.disabled = info.page <= 1;
    next.disabled = info.totalPages === 0 || info.page >= info.totalPages;
    pageText.textContent = info.totalPages > 0 ? `Page ${info.page} of ${info.totalPages}` : '';
  };

  const load = async (page = 1) => {
    controller?.abort();
    controller = new AbortController();
    const thisRequest = ++requestId;
    currentPage = page;
    if (!saved) publicBookmarkIds.clear();
    feed.replaceChildren(loadingIndicator(saved ? 'Loading saved tips…' : 'Loading safety tips…'));
    showMessage(region, saved ? 'Loading saved tips…' : 'Loading safety tips…', 'info');
    pagination.hidden = true;
    try {
      const data = saved
        ? await auth.getTipBookmarks({ query: { page, limit: TIP_PAGE_LIMIT }, signal: controller.signal })
        : await api.request('/tips', { query: getFilters(), signal: controller.signal });
      if (disposed || thisRequest !== requestId) return;
      if (!isTipPage(data)) throw new ApiError('The service returned an unexpected safety tip feed.', { code: 'INVALID_RESPONSE' });

      let bookmarkWarning = '';
      if (!saved && auth.hasSession()) {
        try {
          let bookmarkData = await auth.getTipBookmarks({ query: { page: 1, limit: TIP_BOOKMARK_LIMIT }, signal: controller.signal });
          if (!isTipPage(bookmarkData)) throw new ApiError('The service returned an unexpected saved tip list.', { code: 'INVALID_RESPONSE' });
          bookmarkIdSet(bookmarkData.items).forEach((id) => publicBookmarkIds.add(id));
          const bookmarkPages = Number.isSafeInteger(bookmarkData.pagination.totalPages)
            ? bookmarkData.pagination.totalPages : 1;
          for (let bookmarkPage = 2; bookmarkPage <= bookmarkPages; bookmarkPage += 1) {
            bookmarkData = await auth.getTipBookmarks({ query: { page: bookmarkPage, limit: TIP_BOOKMARK_LIMIT }, signal: controller.signal });
            if (!isTipPage(bookmarkData)) throw new ApiError('The service returned an unexpected saved tip list.', { code: 'INVALID_RESPONSE' });
            bookmarkIdSet(bookmarkData.items).forEach((id) => publicBookmarkIds.add(id));
          }
        } catch (error) {
          if (error?.status === 401) {
            publicBookmarkIds.clear();
            bookmarkWarning = 'Your session expired. Sign in again to save tips.';
          } else if (error?.code !== 'ABORTED') {
            bookmarkWarning = 'Tips loaded, but saved-tip state could not be refreshed.';
          }
        }
      }
      if (disposed || thisRequest !== requestId) return;
      feed.replaceChildren();
      if (data.items.length === 0) {
        feed.append(emptyState(
          saved ? 'You have no saved tips yet.' : 'No safety tips match these filters.',
          saved ? 'Save a published tip to find it here later.' : 'Try another category or search term. The service returned no published tips.',
        ));
      } else {
        data.items.forEach((tip) => {
          const card = createTipCard(tip, {
            auth,
            bookmarked: saved || publicBookmarkIds.has(tip.id),
            onBookmarkChange: (tipId, isBookmarked) => {
              if (isBookmarked) publicBookmarkIds.add(tipId);
              else publicBookmarkIds.delete(tipId);
              if (saved && !isBookmarked && !disposed) window.setTimeout(() => load(currentPage), 0);
            },
          });
          feed.append(card);
        });
      }
      setPagination(data, page);
      showMessage(region, bookmarkWarning || (data.items.length === 0
        ? (saved ? 'No saved tips were returned by the service.' : 'No published tips were returned by the service.')
        : (saved ? 'Saved tips loaded.' : 'Safety tips loaded.')), bookmarkWarning ? 'warning' : data.items.length === 0 ? 'info' : 'success');
    } catch (error) {
      if (disposed || thisRequest !== requestId || error?.code === 'ABORTED') return;
      feed.replaceChildren(emptyState(
        saved ? 'Saved tips could not be loaded.' : 'Safety tips could not be loaded.',
        readableError(error, saved ? 'saved-tips' : 'tips'),
      ));
      count.textContent = '';
      pagination.hidden = true;
      if (error?.status === 401 && saved) {
        redirectExpiredTipSession(auth);
        return;
      }
      showMessage(region, readableError(error, saved ? 'saved-tips' : 'tips'), 'error');
    }
  };

  const submitFilters = (event) => { event.preventDefault(); load(1); };
  const resetFilters = () => window.setTimeout(() => load(1), 0);
  const previousPage = () => { if (!previous.disabled) load(currentPage - 1); };
  const nextPage = () => { if (!next.disabled) load(currentPage + 1); };
  form?.addEventListener('submit', submitFilters);
  form?.addEventListener('reset', resetFilters);
  previous.addEventListener('click', previousPage);
  next.addEventListener('click', nextPage);
  load(1);
  return () => {
    disposed = true;
    controller?.abort();
    form?.removeEventListener('submit', submitFilters);
    form?.removeEventListener('reset', resetFilters);
    previous.removeEventListener('click', previousPage);
    next.removeEventListener('click', nextPage);
  };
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

function adminPageInfo(data, fallbackPage) {
  const pagination = data?.pagination || {};
  return {
    page: Number.isSafeInteger(pagination.page) ? pagination.page : fallbackPage,
    totalPages: Number.isSafeInteger(pagination.totalPages) ? pagination.totalPages : 0,
    totalItems: Number.isSafeInteger(pagination.totalItems) ? pagination.totalItems : null,
  };
}

function setAdminPagination({ pagination, previous, next, pageText }, data, fallbackPage) {
  const info = adminPageInfo(data, fallbackPage);
  pagination.hidden = info.totalPages <= 1;
  previous.disabled = info.page <= 1;
  next.disabled = info.totalPages === 0 || info.page >= info.totalPages;
  pageText.textContent = info.totalPages > 0 ? `Page ${info.page} of ${info.totalPages}` : '';
  return info;
}

function redirectExpiredAdminSession(auth) {
  auth.setNotice('Your administrator session has expired. Please sign in again.');
  window.location.hash = '#/login';
}

function renderAdminDashboard(outlet, { auth }) {
  const region = outlet.querySelector('[data-admin-dashboard-message]');
  const totalReports = outlet.querySelector('[data-admin-total-reports]');
  const registeredUsers = outlet.querySelector('[data-admin-registered-users]');
  const activeAreaCount = outlet.querySelector('[data-admin-active-area-count]');
  const activeAreas = outlet.querySelector('[data-admin-active-areas]');
  let disposed = false;
  const controller = new AbortController();

  const load = async () => {
    showMessage(region, 'Loading administrator metrics…', 'info');
    activeAreas.replaceChildren(loadingIndicator('Loading active outage areas…'));
    try {
      const data = await auth.getAdminMetrics({ signal: controller.signal });
      if (disposed) return;
      if (!adminMetricsIsValid(data)) throw new ApiError('The service returned an unexpected metrics response.', { code: 'INVALID_RESPONSE' });
      totalReports.textContent = String(data.totalReports);
      registeredUsers.textContent = String(data.registeredUsers);
      activeAreaCount.textContent = String(data.activeOutageAreaCount);
      activeAreas.replaceChildren();
      if (data.activeOutageAreas.length === 0) {
        activeAreas.append(emptyState('No active outage areas.', 'The service returned no areas whose latest report is an outage within the fixed 24-hour window.'));
      } else {
        const list = element('ul', { className: 'admin-area-list-items' });
        data.activeOutageAreas.forEach((area) => {
          list.append(element('li', { text: `${area.city} · ${area.neighborhood}` }));
        });
        activeAreas.append(list);
      }
      showMessage(region, 'Administrator metrics loaded from the service.', 'success');
    } catch (error) {
      if (disposed || error?.code === 'ABORTED') return;
      activeAreas.replaceChildren(emptyState('Metrics could not be loaded.', readableError(error, 'admin-metrics')));
      if (error?.status === 401) redirectExpiredAdminSession(auth);
      showMessage(region, readableError(error, 'admin-metrics'), 'error');
    }
  };
  load();
  return () => { disposed = true; controller.abort(); };
}

function createAdminOutageCard(report, { auth, reload }) {
  const card = element('article', { className: 'card report-card admin-report-card' });
  const heading = element('div');
  heading.append(
    element('h3', { text: `${report.city || 'Unknown city'} · ${report.neighborhood || 'Unknown neighbourhood'}`, className: 'report-location' }),
    element('p', { text: `Reported by ${report.reporter?.displayName || 'Unknown'} · ${formatTimestamp(report.reportedAt)}`, className: 'report-meta' }),
  );
  const header = element('div', { className: 'report-card-header' }, [heading, statusIndicator(report.status)]);
  card.append(header);
  card.append(element('p', {
    text: typeof report.notes === 'string' && report.notes.trim() ? report.notes : 'No notes provided.',
    className: 'report-notes',
  }));

  const details = element('div', { className: 'report-details' });
  const addDetail = (label, value) => {
    const detail = element('div', { className: 'report-detail' });
    detail.append(element('span', { text: label }), element('strong', { text: value }));
    details.append(detail);
  };
  addDetail('Community confirmations', countText(report.communityConfirmationCount));
  addDetail('Verification', report.verificationStatus === 'VERIFIED' ? 'Verified by an administrator' : 'Pending verification');
  addDetail('Removal state', report.removedAt ? `Removed ${formatTimestamp(report.removedAt)}` : 'Visible');
  card.append(details);

  const actions = element('div', { className: 'report-actions admin-report-actions' });
  const message = element('span', { className: 'form-help' });
  message.setAttribute('role', 'status');
  message.setAttribute('aria-live', 'polite');
  let busy = false;
  const setBusy = (button, label) => {
    busy = true;
    button.disabled = true;
    button.replaceChildren(loadingIndicator(label));
  };
  const handleAction = async (button, action) => {
    if (busy) return;
    setBusy(button, action === 'verify' ? 'Verifying…' : 'Removing…');
    message.textContent = '';
    try {
      if (action === 'verify') {
        const result = await auth.verifyAdminOutage(report.id);
        if (!adminVerificationIsValid(result, report.id)) throw new ApiError('The service returned an unexpected verification response.', { code: 'INVALID_RESPONSE' });
      } else {
        const result = await auth.removeAdminOutage(report.id);
        if (result !== null) throw new ApiError('The service returned an unexpected removal response.', { code: 'INVALID_RESPONSE' });
      }
      await reload();
    } catch (error) {
      if (error?.status === 401) {
        redirectExpiredAdminSession(auth);
        return;
      }
      message.textContent = readableError(error, `admin-${action}`);
      busy = false;
      button.disabled = false;
      button.textContent = action === 'verify' ? 'Verify report' : 'Remove report';
    }
  };

  if (report.removedAt) {
    actions.append(element('span', { text: 'Removed from public visibility; retained in moderation history.', className: 'verification' }));
  } else {
    actions.append(element('span', {
      text: report.verificationStatus === 'VERIFIED' ? 'Verified state is server-owned.' : 'Verification does not change community confirmations.',
      className: `verification${report.verificationStatus === 'VERIFIED' ? ' verification--verified' : ''}`,
    }));
    const actionArea = element('div', { className: 'button-row' });
    if (report.verificationStatus !== 'VERIFIED') {
      const verify = element('button', { text: 'Verify report', className: 'button button--secondary' });
      verify.type = 'button';
      verify.addEventListener('click', () => handleAction(verify, 'verify'));
      actionArea.append(verify);
    }
    const remove = element('button', { text: 'Remove report', className: 'button button--danger' });
    remove.type = 'button';
    remove.addEventListener('click', () => {
      if (!busy && window.confirm('Remove this report from public visibility? It will remain in administrative history.')) handleAction(remove, 'remove');
    });
    actionArea.append(remove);
    actions.append(actionArea, message);
  }
  card.append(actions);
  return card;
}

function renderAdminOutages(outlet, { auth }) {
  const form = outlet.querySelector('[data-admin-outage-filters]');
  const feed = outlet.querySelector('[data-admin-outage-feed]');
  const region = outlet.querySelector('[data-admin-outage-message]');
  const count = outlet.querySelector('[data-admin-outage-count]');
  const pagination = outlet.querySelector('[data-admin-outage-pagination]');
  const previous = outlet.querySelector('[data-admin-outage-previous]');
  const next = outlet.querySelector('[data-admin-outage-next]');
  const pageText = outlet.querySelector('[data-admin-outage-page]');
  let disposed = false;
  let requestId = 0;
  let controller;
  let currentPage = 1;

  const getFilters = () => buildAdminOutageQuery({
    city: form.elements.city.value,
    neighborhood: form.elements.neighborhood.value,
    status: form.elements.status.value,
    verificationStatus: form.elements.verificationStatus.value,
    includeRemoved: form.elements.includeRemoved.checked,
    page: currentPage,
    limit: ADMIN_PAGE_LIMIT,
  });

  const load = async (page = 1) => {
    controller?.abort();
    controller = new AbortController();
    const thisRequest = ++requestId;
    currentPage = page;
    feed.replaceChildren(loadingIndicator('Loading reports for review…'));
    showMessage(region, 'Loading reports for review…', 'info');
    pagination.hidden = true;
    try {
      const data = await auth.getAdminOutages({ query: { ...getFilters(), page }, signal: controller.signal });
      if (disposed || thisRequest !== requestId) return;
      if (!isAdminPage(data)) throw new ApiError('The service returned an unexpected administrative report list.', { code: 'INVALID_RESPONSE' });
      feed.replaceChildren();
      if (data.items.length === 0) feed.append(emptyState('No reports match these filters.', 'The service returned no administrative reports for this view.'));
      else data.items.forEach((report) => feed.append(createAdminOutageCard(report, { auth, reload: () => load(currentPage) })));
      const info = setAdminPagination({ pagination, previous, next, pageText }, data, page);
      currentPage = info.page;
      count.textContent = `${data.pagination.totalItems} report${data.pagination.totalItems === 1 ? '' : 's'}`;
      showMessage(region, data.items.length === 0 ? 'No administrative reports were returned.' : 'Reports loaded from the service.', data.items.length === 0 ? 'info' : 'success');
    } catch (error) {
      if (disposed || thisRequest !== requestId || error?.code === 'ABORTED') return;
      feed.replaceChildren(emptyState('Reports could not be loaded.', readableError(error, 'admin-outages')));
      count.textContent = '';
      pagination.hidden = true;
      if (error?.status === 401) redirectExpiredAdminSession(auth);
      showMessage(region, readableError(error, 'admin-outages'), 'error');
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

function createAdminTipCard(tip, { auth, reload }) {
  const card = element('article', { className: 'card tip-card admin-tip-card' });
  const header = element('div', { className: 'tip-card-header' });
  const heading = element('div', { className: 'tip-card-heading' });
  heading.append(element('p', { text: categoryLabel(tip.category), className: 'eyebrow tip-category' }), element('h3', { text: tip.title || 'Untitled advisory' }));
  header.append(heading, element('span', { text: tip.isOfficial === true ? 'Official advisory' : 'General educational tip', className: `tip-official${tip.isOfficial === true ? ' tip-official--official' : ''}` }));
  card.append(header, element('p', { text: tip.content || 'No content was supplied.', className: 'tip-content' }));
  card.append(element('p', { text: `Created: ${formatTimestamp(tip.createdAt)} · Updated: ${formatTimestamp(tip.updatedAt)}`, className: 'tip-meta' }));

  if (tip.isOfficial !== true) {
    card.append(element('p', { text: 'This educational tip is not an official advisory and cannot be edited through the administration endpoint.', className: 'form-help' }));
    return card;
  }

  const form = element('form', { className: 'admin-tip-edit-form' });
  const message = element('div', { className: 'alert alert--info form-message' });
  message.setAttribute('role', 'status');
  message.setAttribute('aria-live', 'polite');
  message.hidden = true;
  const field = (labelText, name, value, type = 'text', maxLength) => {
    const wrapper = element('div', { className: 'form-field' });
    const label = element('label', { text: labelText });
    const control = type === 'textarea' ? element('textarea', { className: 'form-control' }) : element('input', { className: 'form-control' });
    control.name = name;
    control.id = `admin-tip-edit-${name}-${tip.id}`;
    label.htmlFor = control.id;
    control.value = value || '';
    if (maxLength) control.maxLength = maxLength;
    label.append(control);
    wrapper.append(label);
    return { wrapper, control };
  };
  const title = field('Title', 'title', tip.title, 'text', 200);
  const category = field('Category', 'category', tip.category, 'text', 50);
  const content = field('Content', 'content', tip.content, 'textarea', 10_000);
  const publishedWrapper = element('div', { className: 'form-field form-check' });
  const published = element('input');
  published.id = `admin-tip-edit-published-${tip.id}`;
  published.type = 'checkbox';
  published.name = 'isPublished';
  published.checked = tip.isPublished === true;
  publishedWrapper.append(published, element('label', { text: published.checked ? 'Published' : 'Unpublished' }));
  publishedWrapper.querySelector('label').htmlFor = published.id;
  const save = element('button', { text: 'Save advisory changes', className: 'button button--secondary' });
  save.type = 'submit';
  const editMessage = element('span', { className: 'form-help' });
  editMessage.setAttribute('role', 'status');
  editMessage.setAttribute('aria-live', 'polite');
  form.append(message, title.wrapper, category.wrapper, content.wrapper, publishedWrapper, element('div', { className: 'form-actions' }, [save, editMessage]));
  let submitting = false;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitting) return;
    const result = validateAdminTipForm({ title: title.control.value, category: category.control.value, content: content.control.value, isPublished: published.checked }, { partial: true });
    if (!result.valid) {
      showMessage(message, Object.values(result.errors).join(' '), 'error');
      return;
    }
    submitting = true;
    save.disabled = true;
    save.replaceChildren(loadingIndicator('Saving…'));
    editMessage.textContent = '';
    try {
      const updated = await auth.updateAdminTip(tip.id, result.payload);
      if (!updated || Number(updated.id) !== Number(tip.id) || updated.isOfficial !== true) throw new ApiError('The service returned an unexpected advisory response.', { code: 'INVALID_RESPONSE' });
      await reload();
    } catch (error) {
      if (error?.status === 401) {
        redirectExpiredAdminSession(auth);
        return;
      }
      editMessage.textContent = readableError(error, 'admin-tip-edit');
      submitting = false;
      save.disabled = false;
      save.textContent = 'Save advisory changes';
    }
  });
  card.append(form);
  return card;
}

function renderAdminTips(outlet, { auth }) {
  const createForm = outlet.querySelector('[data-admin-tip-create]');
  const createMessage = outlet.querySelector('[data-admin-tip-create-message]');
  const filters = outlet.querySelector('[data-admin-tip-filters]');
  const feed = outlet.querySelector('[data-admin-tip-feed]');
  const region = outlet.querySelector('[data-admin-tip-message]');
  const count = outlet.querySelector('[data-admin-tip-count]');
  const pagination = outlet.querySelector('[data-admin-tip-pagination]');
  const previous = outlet.querySelector('[data-admin-tip-previous]');
  const next = outlet.querySelector('[data-admin-tip-next]');
  const pageText = outlet.querySelector('[data-admin-tip-page]');
  let disposed = false;
  let requestId = 0;
  let controller;
  let currentPage = 1;
  let creating = false;

  const getFilters = (page = currentPage) => {
    const published = filters.elements.published.value;
    return buildAdminTipQuery({
      category: filters.elements.category.value,
      search: filters.elements.search.value,
      published: published === '' ? '' : published === 'true',
      page,
      limit: ADMIN_PAGE_LIMIT,
    });
  };
  const load = async (page = 1) => {
    controller?.abort();
    controller = new AbortController();
    const thisRequest = ++requestId;
    currentPage = page;
    feed.replaceChildren(loadingIndicator('Loading advisories…'));
    showMessage(region, 'Loading advisories…', 'info');
    pagination.hidden = true;
    try {
      const data = await auth.getAdminTips({ query: getFilters(page), signal: controller.signal });
      if (disposed || thisRequest !== requestId) return;
      if (!isAdminPage(data)) throw new ApiError('The service returned an unexpected advisory list.', { code: 'INVALID_RESPONSE' });
      feed.replaceChildren();
      if (data.items.length === 0) feed.append(emptyState('No advisories match these filters.', 'The service returned no administrative tips for this view.'));
      else data.items.forEach((tip) => feed.append(createAdminTipCard(tip, { auth, reload: () => load(currentPage) })));
      const info = setAdminPagination({ pagination, previous, next, pageText }, data, page);
      currentPage = info.page;
      count.textContent = `${data.pagination.totalItems} tip${data.pagination.totalItems === 1 ? '' : 's'}`;
      showMessage(region, data.items.length === 0 ? 'No administrative advisories were returned.' : 'Advisories loaded from the service.', data.items.length === 0 ? 'info' : 'success');
    } catch (error) {
      if (disposed || thisRequest !== requestId || error?.code === 'ABORTED') return;
      feed.replaceChildren(emptyState('Advisories could not be loaded.', readableError(error, 'admin-tips')));
      count.textContent = '';
      pagination.hidden = true;
      if (error?.status === 401) redirectExpiredAdminSession(auth);
      showMessage(region, readableError(error, 'admin-tips'), 'error');
    }
  };

  const createTip = async (event) => {
    event.preventDefault();
    if (creating) return;
    const result = validateAdminTipForm({
      title: createForm.elements.title.value,
      category: createForm.elements.category.value,
      content: createForm.elements.content.value,
      isPublished: createForm.elements.isPublished.checked,
    });
    if (!result.valid) {
      showFormErrors(createForm, result.errors);
      return;
    }
    clearFormErrors(createForm);
    creating = true;
    const submit = createForm.querySelector('[type="submit"]');
    setSubmitting(submit, true, 'Create unpublished advisory');
    try {
      const created = await auth.createAdminTip(result.payload);
      if (!created || !Number.isSafeInteger(created.id) || created.isOfficial !== true) throw new ApiError('The service returned an unexpected advisory response.', { code: 'INVALID_RESPONSE' });
      createForm.reset();
      showMessage(createMessage, 'Advisory created. The server assigned its official status and identifiers.', 'success');
      await load(1);
    } catch (error) {
      if (error?.status === 401) {
        redirectExpiredAdminSession(auth);
        return;
      }
      showMessage(createMessage, readableError(error, 'admin-tip-create'), 'error');
    } finally {
      if (!disposed) {
        creating = false;
        setSubmitting(submit, false, 'Create unpublished advisory');
      }
    }
  };
  createForm.addEventListener('submit', createTip);
  const submitFilters = (event) => { event.preventDefault(); load(1); };
  const resetFilters = () => window.setTimeout(() => load(1), 0);
  const previousPage = () => { if (!previous.disabled) load(currentPage - 1); };
  const nextPage = () => { if (!next.disabled) load(currentPage + 1); };
  filters.addEventListener('submit', submitFilters);
  filters.addEventListener('reset', resetFilters);
  previous.addEventListener('click', previousPage);
  next.addEventListener('click', nextPage);
  load();
  return () => {
    disposed = true;
    controller?.abort();
    createForm.removeEventListener('submit', createTip);
    filters.removeEventListener('submit', submitFilters);
    filters.removeEventListener('reset', resetFilters);
    previous.removeEventListener('click', previousPage);
    next.removeEventListener('click', nextPage);
  };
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
  if (route.name === 'home') {
    const notice = auth.consumeNotice();
    if (notice) {
      const region = element('div', { className: 'container alert alert--warning route-notice', text: notice });
      region.setAttribute('role', 'status');
      region.setAttribute('aria-live', 'polite');
      outlet.prepend(region);
    }
  }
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
  if (route.name === 'tips') return renderTips(outlet, { api, auth });
  if (route.name === 'saved') return renderTips(outlet, { api, auth, saved: true });
  if (route.name === 'report') return renderOutageReport(outlet, { auth });
  if (route.name === 'summary') return renderSummary(outlet, { auth });
  if (route.name === 'admin') return renderAdminDashboard(outlet, { auth });
  if (route.name === 'admin-outages') return renderAdminOutages(outlet, { auth });
  if (route.name === 'admin-tips') return renderAdminTips(outlet, { auth });
  return () => {};
}
