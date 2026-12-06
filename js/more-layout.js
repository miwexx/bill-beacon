/* Bill Beacon More layout v2.
   Small add-on loaded after the More tools and Insights scripts.
   - Removes the Needs Review and Monthly Review rows from More.
   - Merges the "Manage" group into "Money tools".
   - Adds a Monthly Review button to the Insights page.
   - Adds Show More / Show Less to the long Monthly Review lists.
   - Stops the app behind a More popup from moving when you drag inside it.
   No financial data is read or written. Delete this file and its <script> to undo. */
(() => {
  'use strict';
  if (window.BillBeaconMoreLayout?.version === 2) return;
  if (
    typeof renderMore !== 'function' ||
    typeof renderInsights !== 'function' ||
    !window.BillBeaconMoreLive
  ) {
    console.error('More layout: load More tools and Insights first.');
    return;
  }

  const previousMore = renderMore;
  renderMore = function () {
    const html = previousMore.apply(this, arguments);
    try {
      const root = document.createElement('div');
      root.innerHTML = html;

      root
        .querySelectorAll('[data-bbml-action="open:review"], [data-bbml-action="open:monthly"]')
        .forEach(node => node.remove());

      const sections = [...root.querySelectorAll('.bbml-section')];
      const byTitle = title =>
        sections.find(
          section =>
            (section.querySelector('h2')?.textContent || '').trim().toLowerCase() === title
        );
      const money = byTitle('money tools');
      const manage = byTitle('manage');
      const target = money?.querySelector('.bbml-group');
      if (target && manage) {
        manage.querySelectorAll('.bbml-row').forEach(row => target.appendChild(row));
        manage.remove();
      }
      return root.innerHTML;
    } catch (error) {
      console.warn('More layout skipped:', error);
      return html;
    }
  };

  const previousInsights = renderInsights;
  renderInsights = function () {
    const html = previousInsights.apply(this, arguments);
    try {
      const root = document.createElement('div');
      root.innerHTML = html;
      if (root.querySelector('[data-bb-monthly-entry]')) return html;

      const pad = root.querySelector('.main-content .content-pad');
      if (!pad) return html;

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'bb-outline-pill';
      button.dataset.bbMonthlyEntry = 'true';
      button.textContent = 'Monthly Review';
      button.style.cssText = 'width:100%;min-height:46px;justify-content:center;';
      button.setAttribute('onclick', "window.BillBeaconMoreLive.open('monthly')");
      pad.insertBefore(button, pad.children[1] || null);
      return root.innerHTML;
    } catch (error) {
      console.warn('Insights Monthly Review entry skipped:', error);
      return html;
    }
  };

  /* Show More / Show Less for long Monthly Review lists. */
  const LIST_LIMITS = { 'latest recorded payments': 5, 'latest activity this month': 5 };
  const expanded = new Set();
  let queued = false;

  function enhanceLists() {
    queued = false;
    const dialog = document.getElementById('bbml-dialog');
    if (!dialog) return;
    dialog.querySelectorAll('.bbml-panel').forEach(panel => {
      if (panel.dataset.bbShowMore) return;
      const key = (panel.querySelector(':scope > h3')?.textContent || '').trim().toLowerCase();
      const limit = LIST_LIMITS[key];
      if (!limit) return;
      panel.dataset.bbShowMore = '1';
      const items = [...panel.querySelectorAll(':scope > .bbml-item')];
      if (items.length <= limit) return;
      const open = expanded.has(key);
      items.forEach((item, index) => {
        if (index >= limit) {
          item.dataset.bbExtra = '1';
          item.style.display = open ? '' : 'none';
        }
      });
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'bbml-outline';
      button.dataset.bbShowToggle = key;
      button.style.marginTop = '10px';
      button.textContent = open ? 'Show Less' : 'Show More';
      panel.appendChild(button);
    });
  }

  document.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest('[data-bb-show-toggle]') : null;
    if (!button) return;
    const panel = button.closest('.bbml-panel');
    if (!panel) return;
    const key = button.dataset.bbShowToggle;
    const open = !expanded.has(key);
    if (open) expanded.add(key);
    else expanded.delete(key);
    panel.querySelectorAll('[data-bb-extra]').forEach(item => {
      item.style.display = open ? '' : 'none';
    });
    button.textContent = open ? 'Show Less' : 'Show More';
  });

  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(enhanceLists);
  }).observe(document.body, { childList: true, subtree: true });

  /* Keep the app behind a More popup still while dragging inside it. */
  let touchStart = null;
  document.addEventListener(
    'touchstart',
    event => {
      const inside = event.target instanceof Element && event.target.closest('dialog#bbml-dialog');
      touchStart = inside && event.touches.length === 1
        ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
        : null;
    },
    { passive: true, capture: true }
  );
  document.addEventListener(
    'touchmove',
    event => {
      if (!touchStart || !event.cancelable || !(event.target instanceof Element)) return;
      if (!event.target.closest('dialog#bbml-dialog')) return;
      const touch = event.touches[0];
      if (!touch) return;
      const dx = touch.clientX - touchStart.x;
      const dy = touch.clientY - touchStart.y;
      if (Math.abs(dx) >= Math.abs(dy)) return;
      const body = event.target.closest('.bbml-dialog-body');
      if (!body) {
        event.preventDefault();
        return;
      }
      const atTop = body.scrollTop <= 0;
      const atBottom = body.scrollTop + body.clientHeight >= body.scrollHeight - 1;
      if (body.scrollHeight <= body.clientHeight + 1 || (dy > 0 && atTop) || (dy < 0 && atBottom)) {
        event.preventDefault();
      }
    },
    { passive: false, capture: true }
  );

  window.BillBeaconMoreLayout = Object.freeze({ version: 2 });
})();
