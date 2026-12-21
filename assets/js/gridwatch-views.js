import { ApiError } from './gridwatch-api.js';
import {
  validateLoginForm,
  validateProfileForm,
  validateRegistrationForm,
} from './gridwatch-auth.js';
import { emptyState, loadingIndicator, showMessage, statusIndicator } from './gridwatch-ui.js';

function formValues(form, fields) {
  return Object.fromEntries(fields.map((field) => [field, form.elements.namedItem(field)?.value ?? '']));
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
  return () => {};
}
