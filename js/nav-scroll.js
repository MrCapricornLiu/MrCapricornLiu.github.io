(() => {
  const OFFSET = document.querySelector('.blog-post') ? 72 : 42;
  const DURATION = 240;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const norm = p => p.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  const pageKey = norm(location.pathname);
  let rafId = 0;

  // Restore saved scroll position when arriving via a back-link fallback
  try {
    const restoreKey = 'restore:' + pageKey;
    if (sessionStorage.getItem(restoreKey)) {
      sessionStorage.removeItem(restoreKey);
      const savedY = Number(sessionStorage.getItem('scroll:' + pageKey));
      if (savedY > 0) window.scrollTo(0, savedY);
    }
  } catch {}

  window.addEventListener('pagehide', () => {
    try { sessionStorage.setItem('scroll:' + pageKey, String(Math.round(window.scrollY))); } catch {}
  });

  const scrollToHash = hash => {
    if (!hash || hash === '#') return false;
    let target = null;
    try { target = document.querySelector(hash); } catch { return false; }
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

  document.querySelectorAll('.nav a[href^="#"], .prose a[href^="#"], .blog-post a[href^="#"]').forEach(link => {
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
      const navBar = document.querySelector('.nav-links');
      let lastCurrent = null;
      const updateSpy = () => {
        const y = window.scrollY + 120;
        let current = null;
        for (const s of sections) {
          if (s.el.getBoundingClientRect().top + window.scrollY <= y) current = s.link;
        }
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
          current = sections[sections.length - 1].link;
        }
        navLinks.forEach(a => {
          if (a === current) a.setAttribute('aria-current', 'page');
          else a.removeAttribute('aria-current');
        });
        if (current !== lastCurrent) {
          lastCurrent = current;
          if (current && navBar && navBar.scrollWidth > navBar.clientWidth) {
            const barRect = navBar.getBoundingClientRect();
            const linkRect = current.getBoundingClientRect();
            const targetLeft = navBar.scrollLeft + (linkRect.left - barRect.left) - (barRect.width - linkRect.width) / 2;
            navBar.scrollTo({ left: Math.max(0, targetLeft), behavior: reduced.matches ? 'auto' : 'smooth' });
          }
        }
      };
      window.addEventListener('scroll', updateSpy, { passive: true });
      window.addEventListener('resize', updateSpy, { passive: true });
      updateSpy();
    }
  }

  // Floating right-side TOC for long blog posts (auto-generated when article has >= 2 section h2s)
  const postMain = document.querySelector('.blog-post');
  if (postMain) {
    const article = postMain.querySelector('article');
    const headings = article ? Array.from(article.querySelectorAll('h2:not(.post-title)')) : [];
    if (headings.length >= 2) {
      const zhSection = article.querySelector('#chinese');
      const enItems = [];
      const zhItems = [];
      headings.forEach((h, i) => {
        if (!h.id) h.id = `sec-${i + 1}`;
        (zhSection && zhSection.contains(h) ? zhItems : enItems).push(h);
      });

      const aside = document.createElement('aside');
      aside.className = 'post-toc';
      aside.setAttribute('aria-label', 'On this page');

      const title = document.createElement('div');
      title.className = 'post-toc-title';
      title.textContent = 'On this page';
      aside.appendChild(title);

      const tocEntries = [];
      const addGroup = (label, anchor, titleEl, items) => {
        if (!items.length) return;
        if (label) {
          const head = document.createElement('a');
          head.className = 'post-toc-group';
          head.href = anchor;
          head.textContent = label;
          head.addEventListener('click', e => { if (scrollToHash(anchor)) e.preventDefault(); });
          aside.appendChild(head);
        }
        const ul = document.createElement('ul');
        const entries = [];
        if (titleEl) {
          const anchorEl = article.querySelector(anchor) || titleEl;
          entries.push({ el: anchorEl, href: anchor, text: titleEl.textContent.trim() });
        }
        items.forEach(h => {
          entries.push({ el: h, href: `#${h.id}`, text: h.textContent.trim() });
        });
        entries.forEach(({ el, href, text }) => {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = href;
          a.textContent = text;
          a.title = text;
          a.addEventListener('click', e => { if (scrollToHash(href)) e.preventDefault(); });
          li.appendChild(a);
          ul.appendChild(li);
          tocEntries.push({ el, link: a });
        });
        aside.appendChild(ul);
      };

      const enTitle = article.querySelector('#english .post-title') || article.querySelector('h1.post-title');
      const zhTitle = zhSection ? zhSection.querySelector('.post-title') : null;
      const hasBoth = enItems.length && zhItems.length;
      addGroup(hasBoth ? 'English' : '', '#english', enTitle, enItems);
      addGroup(hasBoth ? '中文' : '', '#chinese', zhTitle, zhItems);

      const comments = postMain.querySelector('#comments-title');
      if (comments) {
        const a = document.createElement('a');
        a.className = 'post-toc-group post-toc-comments';
        a.href = '#comments-title';
        a.textContent = 'Comments';
        a.addEventListener('click', e => { if (scrollToHash('#comments-title')) e.preventDefault(); });
        aside.appendChild(a);
        tocEntries.push({ el: comments, link: a });
      }

      document.body.appendChild(aside);

      const updateToc = () => {
        const y = window.scrollY + OFFSET + 36;
        let current = null;
        for (const item of tocEntries) {
          if (item.el.getBoundingClientRect().top + window.scrollY <= y) current = item.link;
        }
        tocEntries.forEach(({ link }) => {
          if (link === current) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      };
      window.addEventListener('scroll', updateToc, { passive: true });
      window.addEventListener('resize', updateToc, { passive: true });
      updateToc();
    }
  }

  // Smart back links: use history.back() when coming directly from the target parent page,
  // otherwise fall back to sessionStorage scroll restoration on normal navigation.
  document.querySelectorAll('a.back-link, .site-footer a[href$="blog.html"], .site-footer a[href$="index.html"]').forEach(link => {
    link.addEventListener('click', e => {
      try {
        const dest = new URL(link.href, location.href);
        const destKey = norm(dest.pathname);
        if (history.length > 1 && document.referrer) {
          const ref = new URL(document.referrer);
          if (ref.origin === dest.origin && norm(ref.pathname) === destKey) {
            e.preventDefault();
            history.back();
            return;
          }
        }
        sessionStorage.setItem('restore:' + destKey, '1');
      } catch {}
    });
  });
  // Floating back-to-top button (appears after scrolling down 420px)
  const topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'back-to-top';
  topBtn.setAttribute('aria-label', 'Back to top');
  topBtn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  topBtn.addEventListener('click', () => {
    if (reduced.matches) {
      window.scrollTo(0, 0);
      return;
    }
    cancelAnimationFrame(rafId);
    const start = window.scrollY;
    if (start < 1) return;
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / DURATION);
      const eased = 1 - Math.pow(1 - p, 3);
      window.scrollTo(0, start * (1 - eased));
      if (p < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
  });
  document.body.appendChild(topBtn);
  const updateTopBtn = () => topBtn.classList.toggle('visible', window.scrollY > 420);
  window.addEventListener('scroll', updateTopBtn, { passive: true });
  updateTopBtn();

  // Touch-friendly tap-to-reveal caption on game tier items (works in all mobile & in-app browsers)
  const tierItems = document.querySelectorAll('.tier-item');
  if (tierItems.length) {
    document.addEventListener('click', e => {
      const item = e.target.closest('.tier-item');
      tierItems.forEach(el => {
        if (el !== item) el.classList.remove('is-active');
      });
      if (item) item.classList.toggle('is-active');
    });
  }

  // Self-healing retry for same-origin images on transient mobile/network failures (up to 2 retries)
  const retryImage = img => {
    if (!(img instanceof HTMLImageElement) || !img.src) return;
    const attempt = Number(img.dataset.imgRetry || 0);
    if (attempt >= 2) return;
    try {
      const url = new URL(img.src, location.href);
      if (url.origin !== location.origin) return;
      img.dataset.imgRetry = String(attempt + 1);
      url.searchParams.set('_r', String(attempt + 1));
      setTimeout(() => { img.src = url.toString(); }, attempt === 0 ? 600 : 1800);
    } catch {}
  };
  document.addEventListener('error', e => {
    if (e.target && e.target.tagName === 'IMG') retryImage(e.target);
  }, true);
  document.querySelectorAll('img').forEach(img => {
    if (img.loading !== 'lazy' && img.complete && img.naturalWidth === 0) retryImage(img);
  });
})();
