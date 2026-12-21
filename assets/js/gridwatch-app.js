import { createApiClient } from './gridwatch-api.js';
import { createAuthStore } from './gridwatch-auth.js';
import { getConfig } from './gridwatch-config.js';
import { resolveRoute, startRouter } from './gridwatch-router.js';
import { renderView } from './gridwatch-views.js';

const config = getConfig();
const api = createApiClient({ baseUrl: config.apiBaseUrl, timeoutMs: config.requestTimeoutMs });
const auth = createAuthStore({ api, storage: window.sessionStorage });
const outlet = document.querySelector('#main-content');
const menuButton = document.querySelector('#menu-toggle');
const navigation = document.querySelector('#primary-navigation');
const mobile = window.matchMedia('(max-width: 70rem)');

function closeMenu({ restoreFocus = false } = {}) {
  menuButton.setAttribute('aria-expanded', 'false');
  navigation.hidden = mobile.matches;
  if (restoreFocus) menuButton.focus();
}

function adaptNavigation() {
  const focusWillHide = mobile.matches && navigation.contains(document.activeElement);
  const menuHadFocus = document.activeElement === menuButton;
  menuButton.hidden = !mobile.matches;
  closeMenu({ restoreFocus: focusWillHide });
  if (!mobile.matches && menuHadFocus) navigation.querySelector('a').focus();
}

function renderNavigation(user) {
  const signedIn = Boolean(user);
  const isAdmin = user?.role === 'admin';
  navigation.querySelectorAll('[data-guest-nav]').forEach((item) => { item.hidden = signedIn; });
  navigation.querySelectorAll('[data-auth-nav]').forEach((item) => { item.hidden = !signedIn; });
  navigation.querySelectorAll('[data-admin-nav]').forEach((item) => { item.hidden = !isAdmin; });
  navigation.querySelector('[data-admin-group]').hidden = !isAdmin;
}

menuButton.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  navigation.hidden = expanded;
});
navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (link && mobile.matches) closeMenu({ restoreFocus: true });
  if (event.target.closest('[data-logout]')) {
    auth.clearSession('You have been signed out.');
    window.location.hash = '#/login';
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    closeMenu({ restoreFocus: true });
  }
});
mobile.addEventListener('change', adaptNavigation);
adaptNavigation();

document.querySelector('.skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  outlet.focus();
  outlet.scrollIntoView();
});

let disposeView = () => {};
let firstRender = true;

function navigate(route) {
  const protectedRoute = ['profile', 'report', 'summary', 'saved'].includes(route.name);
  const adminRoute = ['admin', 'admin-outages', 'admin-tips'].includes(route.name);
  if (protectedRoute && !auth.getUser()) {
    auth.setNotice(`Please sign in to view ${route.name === 'profile' ? 'your profile' : 'this page'}.`);
    if (window.location.hash !== '#/login') window.location.hash = '#/login';
    return;
  }
  if (adminRoute && !auth.getUser()) {
    auth.setNotice('Please sign in to access administrator tools.');
    if (window.location.hash !== '#/login') window.location.hash = '#/login';
    return;
  }
  if (adminRoute && auth.getUser()?.role !== 'admin') {
    auth.setNotice('Administrator access is required for that page.');
    if (window.location.hash !== '#/') window.location.hash = '#/';
    return;
  }
  disposeView();
  closeMenu();
  disposeView = renderView(route, outlet, { api, auth });
  document.title = `${route.title} | GridWatch GH`;
  navigation.querySelectorAll('a').forEach((link) => {
    if (link.hash === `#${route.path}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (!firstRender) {
    outlet.querySelector('h1')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  firstRender = false;
}

async function initialize() {
  renderNavigation(null);
  await auth.restore();
  renderNavigation(auth.getUser());
  auth.subscribe(({ user }) => {
    renderNavigation(user);
    if (!user && ['profile', 'report', 'summary', 'saved', 'admin', 'admin-outages', 'admin-tips'].includes(resolveRoute(window.location.hash).name)) {
      auth.setNotice('Your session has expired. Please sign in again.');
      window.location.hash = '#/login';
    }
  });
  startRouter(navigate);
}

initialize();
