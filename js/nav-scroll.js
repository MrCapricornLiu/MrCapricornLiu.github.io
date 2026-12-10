(() => {
  const OFFSET = document.querySelector('.blog-post') ? 72 : 42;
  const DURATION = 240;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafId = 0;

  const scrollToHash = hash => {
    if (!hash || hash === '#') return false;
    const target = document.querySelector(hash);
    if (!target) return false;

    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const dest = hash === '#top'
      ? 0
      : Math.max(0, Math.min(maxScroll, target.getBoundingClientRect().top + window.scrollY - OFFSET));

    history.replaceState(null, '', hash);
    if (reduced.matches) {
      window.scrollTo(0, dest);
      return true;
    }

    cancelAnimationFrame(rafId);
    const start = window.scrollY;
    const delta = dest - start;
    if (Math.abs(delta) < 1) return true;
    const t0 = performance.now();

    const step = now => {
      const p = Math.min(1, (now - t0) / DURATION);
      const eased = 1 - Math.pow(1 - p, 3);
      window.scrollTo(0, start + delta * eased);
      if (p < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return true;
  };

  document.querySelectorAll('.nav a[href^="#"], .blog-post a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      if (scrollToHash(link.getAttribute('href'))) e.preventDefault();
    });
  });

  // Scroll-spy active highlight for homepage top navigation
  if (!document.querySelector('.blog-post')) {
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    const sections = navLinks
      .map(a => ({ link: a, el: document.querySelector(a.getAttribute('href')) }))
      .filter(item => item.el);

    if (sections.length) {
      const updateSpy = () => {
        const y = window.scrollY + 120;
        let current = null;
        for (const s of sections) {
          if (s.el.offsetTop <= y) current = s.link;
        }
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
          current = sections[sections.length - 1].link;
        }
        navLinks.forEach(a => {
          if (a === current) a.setAttribute('aria-current', 'page');
          else a.removeAttribute('aria-current');
        });
      };
      window.addEventListener('scroll', updateSpy, { passive: true });
      window.addEventListener('resize', updateSpy, { passive: true });
      updateSpy();
    }
  }

  // Smart back links: restore previous scroll position via history.back() when coming from the target parent page
  document.querySelectorAll('a.back-link, .site-footer a[href$="blog.html"]').forEach(link => {
    link.addEventListener('click', e => {
      if (history.length <= 1 || !document.referrer) return;
      try {
        const ref = new URL(document.referrer);
        const dest = new URL(link.href, location.href);
        const norm = p => p.replace(/\/index\.html$/, '/');
        if (ref.origin === dest.origin && norm(ref.pathname) === norm(dest.pathname)) {
          e.preventDefault();
          history.back();
        }
      } catch {}
    });
  });
})();
