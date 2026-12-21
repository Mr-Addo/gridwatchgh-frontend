const routes = Object.freeze({
  '/': Object.freeze({ name: 'home', title: 'Community power awareness' }),
  '/about': Object.freeze({ name: 'about', title: 'About the project' }),
  '/register': Object.freeze({ name: 'register', title: 'Create your account' }),
  '/login': Object.freeze({ name: 'login', title: 'Sign in' }),
  '/profile': Object.freeze({ name: 'profile', title: 'Your profile' }),
  '/updates': Object.freeze({ name: 'updates', title: 'Power updates' }),
  '/outages': Object.freeze({ name: 'updates', title: 'Power updates' }),
  '/tips': Object.freeze({ name: 'tips', title: 'Safety tips' }),
  '/saved': Object.freeze({ name: 'saved', title: 'Saved tips' }),
  '/report': Object.freeze({ name: 'report', title: 'Report a power update' }),
  '/my-area': Object.freeze({ name: 'summary', title: 'My area summary' }),
  '/summary': Object.freeze({ name: 'summary', title: 'My area summary' }),
  '/admin': Object.freeze({ name: 'admin', title: 'Administrator dashboard' }),
  '/admin/outages': Object.freeze({ name: 'admin-outages', title: 'Report moderation' }),
  '/admin/tips': Object.freeze({ name: 'admin-tips', title: 'Advisory administration' }),
});

export function resolveRoute(hash = '') {
  const path = hash === '' || hash === '#' ? '/' : hash.replace(/^#/, '');
  return Object.hasOwn(routes, path)
    ? { ...routes[path], path }
    : { name: 'not-found', title: 'Page not found', path };
}

export function startRouter(onNavigate, browser = window) {
  const navigate = () => onNavigate(resolveRoute(browser.location.hash));
  browser.addEventListener('hashchange', navigate);
  navigate();
  return () => browser.removeEventListener('hashchange', navigate);
}
