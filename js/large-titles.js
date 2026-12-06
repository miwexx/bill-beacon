(() => {
  'use strict';
  if (window.__bbLargeTitles) return;
  window.__bbLargeTitles = true;

  const ROUTES = new Set(['recurring', 'calendar', 'more', 'insights']);
  const app = document.getElementById('app');
  if (!app) return;

  function apply() {
    const route = typeof currentRoute === 'string' ? currentRoute : '';
    if (!ROUTES.has(route)) return;

    const nav = app.querySelector(':scope > .nav-bar');
    const main = app.querySelector(':scope > .main-content');
    if (!nav || !main || main.querySelector(':scope > .bb-lt-row')) return;

    const content = nav.querySelector('.nav-bar-content');
    const titleEl = content && content.querySelector('.nav-title');
    if (!titleEl) return;
    if (content.querySelector('.nav-button[aria-label^="Back"]')) return;

    const title = titleEl.textContent.trim();
    if (!title) return;

    const row = document.createElement('div');
    row.className = 'bb-lt-row';

    const h = document.createElement('h1');
    h.className = 'bb-lt-title';
    h.textContent = title;
    row.appendChild(h);

    const actions = document.createElement('div');
    actions.className = 'bb-lt-actions';
    content.querySelectorAll('button.nav-button').forEach((b) => actions.appendChild(b));
    if (actions.children.length) row.appendChild(actions);

    main.insertBefore(row, main.firstChild);
    nav.classList.add('bb-lt-collapsed');
  }

  new MutationObserver(apply).observe(app, { childList: true });
  apply();
})();
