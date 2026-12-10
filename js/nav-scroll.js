(() => {
  const OFFSET = document.querySelector('.blog-post') ? 72 : 42;
  const DURATION = 240;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafId = 0;

  document.querySelectorAll('.nav a[href^="#"], .blog-post a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const dest = hash === '#top'
        ? 0
        : Math.max(0, Math.min(maxScroll, target.getBoundingClientRect().top + window.scrollY - OFFSET));

      history.pushState(null, '', hash);
      if (reduced.matches) {
        window.scrollTo(0, dest);
        return;
      }

      cancelAnimationFrame(rafId);
      const start = window.scrollY;
      const delta = dest - start;
      if (Math.abs(delta) < 1) return;
      const t0 = performance.now();

      const step = now => {
        const p = Math.min(1, (now - t0) / DURATION);
        const eased = 1 - Math.pow(1 - p, 3);
        window.scrollTo(0, start + delta * eased);
        if (p < 1) rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
    });
  });
})();
