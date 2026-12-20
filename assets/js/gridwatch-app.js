import { getConfig } from './gridwatch-config.js';
import { createApiClient } from './gridwatch-api.js';
import { startRouter } from './gridwatch-router.js';
import { renderView } from './gridwatch-views.js';

const config = getConfig();
const api = createApiClient({ baseUrl: config.apiBaseUrl, timeoutMs: config.requestTimeoutMs });
const outlet = document.querySelector('#main-content');
const menuButton = document.querySelector('#menu-toggle');
const navigation = document.querySelector('#primary-navigation');
const mobile = window.matchMedia('(max-width: 40rem)');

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

menuButton.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  navigation.hidden = expanded;
});
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a') && mobile.matches) closeMenu({ restoreFocus: true });
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    closeMenu({ restoreFocus: true });
  }
});
mobile.addEventListener('change', adaptNavigation);
adaptNavigation();

// The skip link changes focus without competing with hash routes or history.
document.querySelector('.skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  outlet.focus();
  outlet.scrollIntoView();
});

let disposeView = () => {};
let firstRender = true;
startRouter((route) => {
  disposeView();
  closeMenu();
  disposeView = renderView(route, outlet, { api });
  document.title = `${route.title} | GridWatch GH`;
  navigation.querySelectorAll('a').forEach((link) => {
    if (link.hash === `#${route.path}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (!firstRender) {
    outlet.querySelector('h1').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  firstRender = false;
});
