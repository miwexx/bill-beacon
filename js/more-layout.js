/* Bill Beacon More layout v1.
   Small add-on loaded after the More tools and Insights scripts.
   - Removes the Needs Review and Monthly Review rows from More.
   - Merges the "Manage" group into "Money tools".
   - Adds a Monthly Review button to the Insights page.
   No financial data is read or written. Delete this file and its <script> to undo. */
(() => {
  'use strict';
  if (window.BillBeaconMoreLayout?.version === 1) return;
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

  window.BillBeaconMoreLayout = Object.freeze({ version: 1 });
})();
