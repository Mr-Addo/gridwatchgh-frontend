const routes = Object.freeze({
  '/': Object.freeze({ name: 'home', title: 'Community power awareness' }),
  '/about': Object.freeze({ name: 'about', title: 'About the project' }),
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
