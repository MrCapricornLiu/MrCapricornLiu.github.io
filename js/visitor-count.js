(() => {
  "use strict";

  // Only track and display counts on the live production site.
  if (!/^https?:$/.test(location.protocol) || location.hostname !== "mrcapricornliu.github.io") return;

  const VERCOUNT_API = "https://events.vercount.one/api/v2/log";
  const CACHE_KEY = "vercount_cache_v1";
  const UV_COOKIE = "vercount_uv_mrcapricornliu_github_io";

  // Historical counts carried over from Busuanzi before migrating (Dec 2026).
  const HISTORICAL_BUSUANZI_PV = 1000;
  const HISTORICAL_BUSUANZI_UV = 400;

  const canonicalPath = location.pathname.replace(/\/index\.html$/, "/") || "/";
  const canonicalUrl = `${location.origin}${canonicalPath}`;

  const sitePvWrap = document.getElementById("gc_container_site_pv");
  const sitePvVal = document.getElementById("gc_site_pv");
  const siteUvWrap = document.getElementById("gc_container_site_uv");
  const siteUvVal = document.getElementById("gc_site_uv");

  const pagePvWrap = document.getElementById("gc_container_page_pv");
  const pagePvVal = document.getElementById("gc_page_pv");
  const pageMirrors = document.querySelectorAll("[data-page-pv]");

  const hasUvCookie = () =>
    document.cookie.split("; ").some(entry => entry === `${UV_COOKIE}=1`);

  const setUvCookie = () => {
    document.cookie = `${UV_COOKIE}=1; path=/; max-age=31536000; samesite=lax`;
  };

  const renderCounts = data => {
    if (!data) return;
    if (sitePvVal && data.site_pv != null) {
      sitePvVal.textContent = (HISTORICAL_BUSUANZI_PV + Number(data.site_pv)).toLocaleString("en-US");
      if (sitePvWrap) sitePvWrap.style.display = "inline";
    }
    if (siteUvVal && data.site_uv != null) {
      siteUvVal.textContent = (HISTORICAL_BUSUANZI_UV + Number(data.site_uv)).toLocaleString("en-US");
      if (siteUvWrap) siteUvWrap.style.display = "inline";
    }
    if ((pagePvVal || pageMirrors.length) && data.page_pv != null) {
      const pageCount = Number(data.page_pv).toLocaleString("en-US");
      if (pagePvVal) {
        pagePvVal.textContent = pageCount;
        if (pagePvWrap) pagePvWrap.style.display = "inline";
      }
      pageMirrors.forEach(el => {
        el.textContent = pageCount;
        const wrap = el.closest("[data-page-pv-wrap]");
        if (wrap) wrap.style.display = "inline";
      });
    }
  };

  const isNewUv = !hasUvCookie();
  if (isNewUv) setUvCookie();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  fetch(VERCOUNT_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: canonicalUrl, isNewUv }),
    signal: controller.signal
  })
    .then(res => {
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(json => {
      const data = json && json.data ? json.data : json;
      if (!data) return;
      renderCounts(data);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      } catch {}
    })
    .catch(() => {
      clearTimeout(timer);
      try {
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) renderCounts(JSON.parse(cached));
      } catch {}
    });

  // Keep GoatCounter running silently in the background for dashboard analytics.
  window.goatcounter = Object.assign({}, window.goatcounter, {
    path: () => canonicalPath
  });
  const gcScript = document.createElement("script");
  gcScript.async = true;
  gcScript.dataset.goatcounter = "https://mrcapricornliu.goatcounter.com/count";
  gcScript.src = "https://gc.zgo.at/count.js";
  document.head.appendChild(gcScript);
})();
