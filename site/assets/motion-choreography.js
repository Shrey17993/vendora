(() => {
  'use strict';
  const page = document.body.dataset.vendoraPage;
  if (page !== 'home') return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const heroArt = document.querySelector('.hero-art');
  if (heroArt) {
    const settle = () => heroArt.classList.add('is-settled');
    if ('requestIdleCallback' in window) window.requestIdleCallback(settle, { timeout: 1200 });
    else window.setTimeout(settle, 900);
    if (!reduced && window.matchMedia?.('(hover:hover) and (pointer:fine) and (min-width: 901px)').matches) {
      let frame = 0, x = 0, y = 0;
      heroArt.addEventListener('pointermove', (event) => {
        const rect = heroArt.getBoundingClientRect();
        x = ((event.clientX - rect.left) / rect.width - .5) * 5;
        y = ((event.clientY - rect.top) / rect.height - .5) * -4;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          heroArt.style.transform = 'perspective(1100px) rotateY(' + x.toFixed(2) + 'deg) rotateX(' + y.toFixed(2) + 'deg) translateY(-2px)';
          frame = 0;
        });
      }, { passive: true });
      heroArt.addEventListener('pointerleave', () => {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        heroArt.style.transform = '';
      });
    }
  }

  if (!reduced && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in-view');
        observer.unobserve(entry.target);
      });
    }, { threshold: .25, rootMargin: '0px 0px -24px 0px' });
    document.querySelectorAll('.journey-five .journey-step, .store-graph').forEach((node) => revealObserver.observe(node));
  } else {
    document.querySelectorAll('.journey-five .journey-step, .store-graph').forEach((node) => node.classList.add('is-in-view'));
  }

  const after = document.querySelector('.transform-after');
  const product = after?.querySelector('.transform-product-card');
  const destination = after?.querySelector('.transform-location-card');
  if (after && product && destination) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'transform-journey-svg');
    svg.setAttribute('viewBox', '0 0 1000 500');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svgNS, 'path');
    svg.append(path);
    after.prepend(svg);

    const draw = () => {
      const bounds = after.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const a = product.getBoundingClientRect();
      const b = destination.getBoundingClientRect();
      const x1 = ((a.right - bounds.left) / bounds.width) * 1000;
      const y1 = ((a.top + a.height * .52 - bounds.top) / bounds.height) * 500;
      const x2 = ((b.left - bounds.left) / bounds.width) * 1000;
      const y2 = ((b.top + b.height * .28 - bounds.top) / bounds.height) * 500;
      const mobile = window.matchMedia('(max-width: 760px)').matches;
      const d = mobile
        ? 'M ' + (x1 + x2) / 2 + ' ' + (y1 + 16) + ' C ' + (x1 + x2) / 2 + ' ' + (y1 + 70) + ', ' + (x1 + x2) / 2 + ' ' + (y2 - 55) + ', ' + (x1 + x2) / 2 + ' ' + (y2 - 10)
        : 'M ' + (x1 + 12) + ' ' + y1 + ' C ' + (x1 + x2) / 2 + ' ' + (y1 - 36) + ', ' + (x1 + x2) / 2 + ' ' + (y2 + 36) + ', ' + (x2 - 12) + ' ' + y2;
      path.setAttribute('d', d);
      const length = path.getTotalLength();
      path.style.strokeDasharray = String(length);
      path.style.strokeDashoffset = after.classList.contains('is-active') ? '0' : String(length);
    };
    const scheduleDraw = () => requestAnimationFrame(draw);
    if ('ResizeObserver' in window) {
      const resizeObserver = new ResizeObserver(scheduleDraw);
      resizeObserver.observe(after);
      resizeObserver.observe(product);
      resizeObserver.observe(destination);
    } else window.addEventListener('resize', scheduleDraw, { passive: true });
    document.querySelectorAll('[data-transform-state="after"]').forEach((button) => button.addEventListener('click', () => {
      scheduleDraw();
      window.setTimeout(scheduleDraw, 80);
    }));
    document.querySelectorAll('[data-transform-state="before"]').forEach((button) => button.addEventListener('click', () => {
      path.style.strokeDashoffset = String(path.getTotalLength());
    }));
    scheduleDraw();
  }
})();