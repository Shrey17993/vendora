(() => {
  'use strict';
  const apiBase = (document.querySelector('meta[name="vendora-api-base"]')?.content || '').replace(/\/+$/, '');
  const waNumber = (document.querySelector('meta[name="vendora-whatsapp-number"]')?.content || '').replace(/\D/g, '');
  const makeWaLink = (message) => `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
  const sessionKey = 'vd_session_v1';
  const createSessionId = () => {
    const bytes = new Uint8Array(18);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  };
  let sessionId = '';
  try {
    sessionId = sessionStorage.getItem(sessionKey) || '';
    if (!/^[A-Za-z0-9_-]{12,64}$/.test(sessionId)) {
      sessionId = createSessionId();
      sessionStorage.setItem(sessionKey, sessionId);
    }
  } catch {
    try { sessionId = createSessionId(); } catch { sessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`; }
  }

  const allowedEvents = new Set(['signup_submit_attempt', 'signup_submitted', 'signup_storage_failed', 'whatsapp_fallback_clicked']);
  const track = (type, extra = {}) => {
    if (!apiBase || !allowedEvents.has(type)) return;
    const event = { type, sessionId };
    // Deliberately allow only non-identifying event context. Never spread arbitrary form data.
    if (typeof extra.city === 'string') event.city = extra.city.slice(0, 60);
    if (typeof extra.code === 'string') event.code = extra.code.slice(0, 60);
    try {
      fetch(`${apiBase}/event`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(event), cache: 'no-store'
      }).catch(() => {});
    } catch { /* Analytics never blocks the enquiry journey. */ }
  };
  window.VENDORA_TRACK = track;

  document.querySelectorAll('[data-vendora-enquiry]').forEach((form) => {
    const status = form.querySelector('.form-status');
    const button = form.querySelector('button[type="submit"]');
    const fieldsToClear = ['name', 'phone', 'storeCity', 'contactConsent'];
    fieldsToClear.forEach((name) => {
      const field = form.elements[name];
      field?.addEventListener?.('input', () => field.removeAttribute('aria-invalid'));
      field?.addEventListener?.('change', () => field.removeAttribute('aria-invalid'));
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const fields = Object.fromEntries(new FormData(form).entries());
      const digits = String(fields.phone || '').replace(/\D/g, '');
      const name = String(fields.name || '').trim();
      const city = String(fields.storeCity || '').trim();
      const invalidate = (fieldName, message) => {
        const field = form.elements[fieldName];
        field?.setAttribute?.('aria-invalid', 'true');
        status.textContent = message;
        field?.focus?.();
      };
      if (name.length < 2) { invalidate('name', 'Please enter your name.'); return; }
      if (digits.length < 10 || digits.length > 15) { invalidate('phone', 'Enter a valid WhatsApp number with country code.'); return; }
      if (city.length < 2) { invalidate('storeCity', 'Please enter your store city.'); return; }
      if (fields.contactConsent !== 'yes') { invalidate('contactConsent', 'Please confirm permission to contact you about this enquiry.'); return; }
      // Honeypot: filled automated submissions are not sent to the public API.
      if (String(fields.website || '').trim()) {
        status.textContent = 'Your request could not be submitted. Please try again.';
        return;
      }

      const params = new URLSearchParams(location.search);
      const attribution = {};
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((key) => {
        const value = params.get(key); if (value) attribution[key] = value.slice(0, 120);
      });
      const payload = {
        name, phone: digits, city, storeCity: city,
        contactMethod: 'WhatsApp', contactConsent: 'yes', consent: true,
        website: '', source: 'vendora-retailer-pilot', landingPath: location.pathname.slice(0, 160), attribution
      };
      const original = button?.textContent || 'Request a store walkthrough';
      if (button) { button.disabled = true; button.textContent = 'SENDING REQUEST…'; }
      if (status) status.textContent = 'Submitting your store enquiry securely…';
      track('signup_submit_attempt');
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 12000) : null;
      try {
        if (!apiBase) throw new Error('API_NOT_CONFIGURED');
        const response = await fetch(`${apiBase}/enquiry`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload), cache: 'no-store', ...(controller ? { signal: controller.signal } : {})
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.ok !== true || result.stored !== true) {
          const error = new Error(result.code || 'ENQUIRY_NOT_STORED'); error.code = result.code || 'ENQUIRY_NOT_STORED'; throw error;
        }
        status.textContent = 'Your store enquiry has been received. The VENDORA team can contact you on WhatsApp about this request.';
        track('signup_submitted', { city: city.slice(0, 60) });
        form.querySelector('.vd-wa-fallback')?.remove();
        form.reset();
        fieldsToClear.forEach((fieldName) => form.elements[fieldName]?.removeAttribute?.('aria-invalid'));
      } catch (error) {
        const code = error?.name === 'AbortError' ? 'REQUEST_TIMEOUT' : String(error.code || 'network_error').slice(0, 60);
        track('signup_storage_failed', { code });
        status.textContent = 'Your enquiry was not stored online. You can still send it directly on WhatsApp:';
        if (waNumber.length >= 10) {
          const message = [
            'Hello VENDORA, I would like to request a store walkthrough.', '',
            `Name: ${name}`, `WhatsApp: ${fields.phone}`, `City: ${city}`,
            'Permission to contact me about this store enquiry: given.'
          ].join('\n');
          let link = form.querySelector('.vd-wa-fallback');
          if (!link) {
            link = document.createElement('a'); link.className = 'vd-wa-fallback';
            link.target = '_blank'; link.rel = 'noopener noreferrer';
            form.append(link);
          }
          link.href = makeWaLink(message); link.textContent = 'Continue to WhatsApp ↗';
          link.addEventListener('click', () => track('whatsapp_fallback_clicked'), { once: true });
        }
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
        if (button) { button.disabled = false; button.textContent = original; }
      }
    });
  });

  const menuButton = document.querySelector('.menu-toggle');
  if (menuButton) {
    const sourceNav = document.querySelector('#navLinks, .nav-links, .desktop-nav');
    const sourceLinks = sourceNav
      ? Array.from(sourceNav.querySelectorAll('a')).map((link) => [link.textContent.trim(), link.getAttribute('href')]).filter(([label, href]) => label && href)
      : [
          ['Platform', '/#journey'], ['India vision', '/#india-vision'],
          ['First-store pilot', '/early-access/'], ['Experience', '/showcase/'],
          ['Company', '/investors/'], ['Privacy', '/privacy/'], ['Talk about your store ↗', '/early-access/']
        ];
    const panel = document.createElement('nav');
    panel.id = 'mobile-navigation';
    panel.className = 'menu-panel';
    panel.setAttribute('aria-label', 'Mobile navigation');
    panel.setAttribute('aria-hidden', 'true');
    sourceLinks.forEach(([label, href]) => {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = label;
      panel.append(link);
    });
    document.body.append(panel);
    menuButton.setAttribute('aria-controls', 'mobile-navigation');
    const closeMenu = (restoreFocus = false) => {
      panel.classList.remove('open');
      panel.setAttribute('aria-hidden', 'true');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      document.body.classList.remove('menu-open');
      if (restoreFocus) menuButton.focus();
    };
    menuButton.addEventListener('click', () => {
      const open = !panel.classList.contains('open');
      panel.classList.toggle('open', open);
      panel.setAttribute('aria-hidden', String(!open));
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      document.body.classList.toggle('menu-open', open);
      if (open) panel.querySelector('a')?.focus();
    });
    panel.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && panel.classList.contains('open')) closeMenu(true);
    });
    document.addEventListener('click', (event) => {
      if (panel.classList.contains('open') && !panel.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) closeMenu();
    }, { passive: true });
  }

  const consoleSearch = document.querySelector('.console-search');
  const products = Array.from(document.querySelectorAll('[data-console-product]'));
  const resultsStatus = document.querySelector('[data-console-results]');
  if (consoleSearch) consoleSearch.addEventListener('input', () => {
    const query = consoleSearch.value.trim().toLowerCase();
    let count = 0;
    products.forEach((item) => {
      const visible = query === '' || item.textContent.toLowerCase().includes(query);
      item.hidden = !visible; if (visible) count += 1;
    });
    if (resultsStatus) resultsStatus.textContent = `${count} illustrative sample item${count === 1 ? '' : 's'} ${count ? 'shown' : 'found'}.`;
  });

  const detail = document.querySelector('[data-console-detail]');
  const add = (parent, tag, text, className) => {
    const node = document.createElement(tag); if (className) node.className = className;
    if (text !== undefined) node.textContent = text; parent.append(node); return node;
  };
  products.forEach((button) => {
    button.addEventListener('click', () => {
      products.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      const title = button.dataset.title || 'Sample product';
      const rack = button.dataset.rack || 'B04';
      const colour = button.dataset.colour || 'Sand';
      const size = button.dataset.size || 'M';
      if (!detail) return;
      detail.replaceChildren();
      add(detail, 'div', 'SAMPLE CATALOGUE / SELECTED ITEM', 'rack-label');
      add(detail, 'h3', title);
      add(detail, 'p', `Colour: ${colour} · Size: ${size} · Availability: illustrative sample status`);
      const map = add(detail, 'div', undefined, 'rack-map-mini');
      ['ENTRY', 'A02', 'B03', 'C01', `RACK ${rack}`, 'D02'].forEach((label, index) => add(map, 'i', label, index === 4 ? 'active' : ''));
      add(detail, 'div', 'Demo only. Product, stock and rack data are illustrative and are not connected to a live retailer system.', 'console-note');
    });
  });
})();
