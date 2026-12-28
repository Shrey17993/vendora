(() => {
  'use strict';
  const path = location.pathname;
  const page = path.startsWith('/showcase/') ? 'showcase' : (path.startsWith('/kiosk/') ? 'kiosk' : 'home');
  document.body.dataset.vendoraPage = page;

  const progress = document.createElement('div');
  progress.id = 'vendora-scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  const progressFill = document.createElement('span');
  progress.append(progressFill);
  document.body.append(progress);

  let scrollFrame = 0;
  const paintScroll = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / max));
    progressFill.style.width = (ratio * 100) + '%';
    const header = document.querySelector('.site-header');
    if (header) header.classList.toggle('scrolled', window.scrollY > 24);
    scrollFrame = 0;
  };
  window.addEventListener('scroll', () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(paintScroll);
  }, { passive: true });
  paintScroll();

  const make = (tag, className, value, parent) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined && value !== null) node.textContent = value;
    if (parent) parent.append(node);
    return node;
  };

  if (page === 'home') {
    const hero = document.querySelector('.hero');
    const copy = hero?.querySelector('.hero-copy');
    if (hero && copy && !hero.querySelector('.hero-signal-card')) {
      const card = make('aside', 'hero-signal-card');
      card.setAttribute('aria-hidden', 'true');
      const head = make('div', 'hero-signal-head', null, card);
      make('b', '', 'A STORE, MADE FINDABLE', head);
      make('span', '', 'ILLUSTRATIVE SAMPLE', head);
      const product = make('div', 'hero-signal-product', null, card);
      make('div', 'hero-signal-garment', null, product);
      const productText = make('div', '', null, product);
      make('small', '', 'PRODUCT / VARIANT', productText);
      make('b', '', 'Pastel embroidered kurta', productText);
      make('em', '', 'Blush · Size M', productText);
      const location = make('div', 'hero-signal-location', null, card);
      make('span', 'hero-signal-pin', '⌖', location);
      const locationText = make('div', '', null, location);
      make('small', '', 'SAMPLE FLAGSHIP / PHYSICAL LOCATION', locationText);
      make('b', '', 'Level 01 · Zone B03 · Aisle 04 · Rack 03', locationText);
      const flow = make('div', 'hero-signal-flow', null, card);
      make('span', '', 'SHOPPER INTENT', flow);
      make('i', '', '→', flow);
      make('span', '', 'EXACT VARIANT', flow);
      make('i', '', '→', flow);
      make('span', '', 'RACK LOCATION', flow);
      hero.append(card);

      if (window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
        hero.addEventListener('pointermove', (event) => {
          const box = hero.getBoundingClientRect();
          const dx = (event.clientX - box.left) / Math.max(1, box.width) - .5;
          const dy = (event.clientY - box.top) / Math.max(1, box.height) - .5;
          card.style.setProperty('--card-x', (dx * -7).toFixed(1) + 'px');
          card.style.setProperty('--card-y', (dy * -5).toFixed(1) + 'px');
        }, { passive: true });
        hero.addEventListener('pointerleave', () => {
          card.style.setProperty('--card-x', '0px');
          card.style.setProperty('--card-y', '0px');
        });
      }
    }

    const nav = document.querySelector('.nav-links');
    if (nav && !Array.from(nav.querySelectorAll('a')).some((link) => /\/showcase\/?$/.test(link.getAttribute('href') || ''))) {
      const link = make('a', '', 'Showcase', nav);
      link.href = '/showcase/';
    }
  }

  const groups = [
    '.route', '.step', '.evidence article', '.journey-step', '.value-card',
    '.trust-card', '.spectrum-card', '.capability-card', '.retailer-point',
    '.pilot-step', '.pilot-metrics > div', '.faq-list details', '.connected-item'
  ];
  const animated = new Set(document.querySelectorAll('.reveal'));
  groups.forEach((selector) => document.querySelectorAll(selector).forEach((node) => {
    node.classList.add('motion-reveal');
    animated.add(node);
  }));

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced && 'IntersectionObserver' in window) {
    document.body.classList.add('motion-ready');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    animated.forEach((node) => {
      const siblings = node.parentElement ? Array.from(node.parentElement.children) : [];
      const index = siblings.indexOf(node);
      if (index >= 0 && index < 5) node.style.transitionDelay = (index * 70) + 'ms';
      observer.observe(node);
    });
  } else {
    animated.forEach((node) => node.classList.add('is-visible'));
  }

  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const active = link.getAttribute('href') === '#' + entry.target.id;
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-28% 0px -62% 0px' });
    sections.forEach((section) => navObserver.observe(section));
  }
})();