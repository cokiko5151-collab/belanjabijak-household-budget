/** router.js — Simple hash-based page router for BelanjaBijak */

const routes = {};
let currentPage = null;

/** Register a page: id is the DOM element id, path is the hash (e.g. 'dashboard') */
export function registerPage(path, pageId, initFn) {
  routes[path] = { pageId, initFn };
}

/** Navigate to a hash path */
export function navigateTo(path) {
  if (currentPage) {
    const el = document.getElementById(routes[currentPage]?.pageId);
    if (el) el.classList.remove('active');
  }

  const route = routes[path];
  if (!route) {
    navigateTo('dashboard');
    return;
  }

  currentPage = path;
  const el = document.getElementById(route.pageId);
  if (el) el.classList.add('active');

  // Update active nav link
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === '#' + path) a.classList.add('active');
    else a.classList.remove('active');
  });

  // Run page init/refresh
  if (route.initFn) route.initFn();
}

/** Initialize router: listen for hash changes */
export function initRouter() {
  window.addEventListener('hashchange', () => {
    const path = location.hash.slice(1) || 'dashboard';
    navigateTo(path);
  });

  // Initial route
  const path = location.hash.slice(1) || 'dashboard';
  navigateTo(path);
}

/** Show a toast notification */
export function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2200);
}
