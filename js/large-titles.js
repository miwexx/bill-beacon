(() => {
  'use strict';
  if (window.__bbLargeTitles3) return;
  window.__bbLargeTitles3 = true;

  const SKIP = new Set(['dashboard', 'today', 'home']);
  const app = document.getElementById('app');
  if (!app) return;

  function apply() {
    const route = typeof currentRoute === 'string' ? currentRoute : '';
    if (SKIP.has(route)) return;

    const nav = app.querySelector('.nav-bar');
    if (!nav || nav.classList.contains('bb-lt-collapsed')) return;
    if (nav.classList.contains('dashboard-nav')) return;
    if (nav.nextElementSibling && nav.nextElementSibling.classList.contains('bb-lt-row')) return;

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

    nav.insertAdjacentElement('afterend', row);
    nav.classList.add('bb-lt-collapsed');
  }

  new MutationObserver(apply).observe(app, { childList: true, subtree: true });
  apply();
})();
