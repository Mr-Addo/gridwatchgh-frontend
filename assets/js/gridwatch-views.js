import { ApiError } from './gridwatch-api.js';
import { emptyState, loadingIndicator, showMessage, statusIndicator } from './gridwatch-ui.js';

export function renderView(route, outlet, { api }) {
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

  if (route.name !== 'about') return () => {};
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
