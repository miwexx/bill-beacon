/* Bill Beacon More extras v1.
   - Transactions: show brand logos (Klarna, Target, ...) instead of colored initials when the merchant is recognised.
   - Savings Plan: swiping back from a sub-screen (like Create savings fund) returns to the Savings Plan list.
   - Savings Plan: opening Archived plans keeps the scroll position.
   Display only. No financial data is read or written. Delete this file and its <script> to undo. */
(() => {
  'use strict';
  if (window.BillBeaconMoreExtras?.version === 1) return;

  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const escapeRegExp = value => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const PLAN_PROVIDERS = [
    [/klarna/i, 'Klarna'],
    [/afterpay/i, 'Afterpay'],
    [/affirm/i, 'Affirm'],
    [/sezzle/i, 'Sezzle'],
    [/\bzip\b/i, 'Zip'],
    [/paypal.*pay.*later/i, 'PayPal Pay Later']
  ];

  const EXTRA_MERCHANTS = [
    ['target', 'target.com'], ['walmart', 'walmart.com'], ['amazon', 'amazon.com'], ['costco', 'costco.com'],
    ['starbucks', 'starbucks.com'], ['mcdonald', 'mcdonalds.com'], ['dunkin', 'dunkindonuts.com'],
    ['chipotle', 'chipotle.com'], ['uber', 'uber.com'], ['lyft', 'lyft.com'], ['apple', 'apple.com'],
    ['google', 'google.com'], ['paypal', 'paypal.com'], ['venmo', 'venmo.com'], ['cash app', 'cash.app'],
    ['home depot', 'homedepot.com'], ['lowe', 'lowes.com'], ['best buy', 'bestbuy.com'],
    ['cvs', 'cvs.com'], ['walgreens', 'walgreens.com'], ['kroger', 'kroger.com'], ['publix', 'publix.com'],
    ['aldi', 'aldi.us'], ['shell', 'shell.com'], ['exxon', 'exxon.com'], ['chevron', 'chevron.com']
  ];

  function logoFor(name, initials) {
    const text = String(name || '');
    try {
      if (typeof paymentPlanVisual === 'function') {
        for (const [pattern, provider] of PLAN_PROVIDERS) {
          if (pattern.test(text)) return { html: paymentPlanVisual(provider, 40), transparent: true };
        }
      }
      if (typeof getBillBrand === 'function' && typeof billVisual === 'function') {
        const brand = getBillBrand(text);
        const exact = brand && Array.isArray(brand.terms) &&
          brand.terms.some(term => new RegExp('\\b' + escapeRegExp(term) + '\\b', 'i').test(text));
        if (exact) return { html: billVisual({ name: text }, 40), transparent: false };
      }
      const lower = text.toLowerCase();
      const hit = EXTRA_MERCHANTS.find(([key]) => lower.includes(key));
      if (hit && typeof billLogoUrl === 'function') {
        const url = billLogoUrl({ domain: hit[1] });
        return {
          html: '<img src="' + esc(url) + '" alt="" width="40" height="40" data-i="' + esc(initials) + '" ' +
            'style="display:block;width:100%;height:100%;object-fit:contain;transform:scale(1.15)" ' +
            'onerror="var p=this.parentNode;p.textContent=this.dataset.i;p.style.background=p.dataset.bg;p.style.color=\'#fff\'">',
          transparent: false
        };
      }
    } catch (error) {
      console.warn('Merchant logo skipped:', error);
    }
    return null;
  }

  /* Logo choice depends only on the merchant name, so remember it between renders. */
  const logoCache = new Map();
  function cachedLogoFor(name, initials) {
    const key = name + '\u0000' + initials;
    if (logoCache.has(key)) return logoCache.get(key);
    const logo = logoFor(name, initials);
    if (logoCache.size > 500) logoCache.clear();
    logoCache.set(key, logo);
    return logo;
  }

  if (typeof renderTransactions === 'function') {
    const previousTransactions = renderTransactions;
    renderTransactions = function () {
      const html = previousTransactions.apply(this, arguments);
      try {
        const root = document.createElement('div');
        root.innerHTML = html;
        root.querySelectorAll('button[onclick*="openTransactionDetails"]').forEach(row => {
          const icon = row.firstElementChild;
          const name = row.children[1]?.firstElementChild?.textContent || '';
          if (!icon || !name) return;
          const logo = cachedLogoFor(name, (icon.textContent || '').trim());
          if (!logo) return;
          icon.dataset.bg = icon.style.background || icon.style.backgroundColor || '';
          icon.style.background = logo.transparent ? 'transparent' : '#ffffff';
          icon.style.overflow = 'hidden';
          icon.innerHTML = logo.html;
        });
        return root.innerHTML;
      } catch (error) {
        console.warn('Transaction logos skipped:', error);
        return html;
      }
    };
  }

  /* Savings Plan: swipe back from a sub-screen returns to the list, not to More. */
  document.addEventListener(
    'billbeacon:popup-back',
    event => {
      const dialog = event.target;
      if (!(dialog instanceof Element) || dialog.id !== 'bbml-dialog') return;
      const title = (dialog.querySelector('#bbml-dialog-title')?.textContent || '').trim().toLowerCase();
      if (title !== 'savings plan') return;
      const body = dialog.querySelector('.bbml-dialog-body');
      if (!body) return;
      const buttons = [...body.querySelectorAll('button')];
      if (buttons.some(button => /create savings fund/i.test(button.textContent))) return;
      const back = buttons.find(button => /^(cancel|back|close|done)$/i.test(button.textContent.trim()));
      if (back) {
        event.preventDefault();
        back.click();
      }
    },
    true
  );

  /* Savings Plan: keep the scroll position when Archived plans opens or closes. */
  let keep = null;
  function restoreScroll() {
    if (!keep) return;
    const body = keep.body.isConnected ? keep.body : document.querySelector('#bbml-dialog .bbml-dialog-body');
    if (body && Math.abs(body.scrollTop - keep.top) > 1) body.scrollTop = keep.top;
    if (performance.now() < keep.until) requestAnimationFrame(restoreScroll);
    else keep = null;
  }
  document.addEventListener(
    'click',
    event => {
      const summary = event.target instanceof Element ? event.target.closest('.bbsv-archived > summary') : null;
      const body = summary?.closest('.bbml-dialog-body');
      if (body) keep = { body, top: body.scrollTop, until: performance.now() + 500 };
    },
    true
  );
  document.addEventListener(
    'toggle',
    event => {
      if (event.target instanceof Element && event.target.matches('.bbsv-archived')) {
        requestAnimationFrame(restoreScroll);
      }
    },
    true
  );

  window.BillBeaconMoreExtras = Object.freeze({ version: 1 });
})();
