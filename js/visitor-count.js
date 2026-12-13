(() => {
  "use strict";

  // Only track and display counts on the live production site.
  if (!/^https?:$/.test(location.protocol) || location.hostname !== "mrcapricornliu.github.io") return;

  const GC_BASE = "https://mrcapricornliu.goatcounter.com";
  // Historical counts carried over from Busuanzi before migrating to GoatCounter (Dec 2026).
  const HISTORICAL_BUSUANZI_PV = 1000;
  const HISTORICAL_BUSUANZI_UV = 400;
  const canonicalPath = location.pathname.replace(/\/index\.html$/, "/") || "/";

  const parseCount = raw => parseInt(String(raw).replace(/[^\d]/g, ""), 10) || 0;

  window.goatcounter = Object.assign({}, window.goatcounter, {
    path: () => canonicalPath
  });

  const sitePvWrap = document.getElementById("gc_container_site_pv");
  const sitePvVal = document.getElementById("gc_site_pv");
  const siteUvWrap = document.getElementById("gc_container_site_uv");
  const siteUvVal = document.getElementById("gc_site_uv");

  const pagePvWrap = document.getElementById("gc_container_page_pv");
  const pagePvVal = document.getElementById("gc_page_pv");
  const pageMirrors = document.querySelectorAll("[data-page-pv]");

  const fetchJson = async url => {
    try {
      const res = await fetch(url, { mode: "cors", credentials: "omit" });
      if (!res.ok && res.status !== 404) return null;
      return await res.json();
    } catch {
      return null;
    }
  };

  let fetched = false;
  const loadCounts = () => {
    if (fetched) return;
    fetched = true;

    if (sitePvVal || siteUvVal) {
      fetchJson(`${GC_BASE}/counter/TOTAL.json`).then(data => {
        if (!data) return;
        if (sitePvVal && data.count != null) {
          sitePvVal.textContent = (HISTORICAL_BUSUANZI_PV + parseCount(data.count)).toLocaleString("en-US");
          if (sitePvWrap) sitePvWrap.style.display = "inline";
        }
        if (siteUvVal && data.count_unique != null) {
          siteUvVal.textContent = (HISTORICAL_BUSUANZI_UV + parseCount(data.count_unique)).toLocaleString("en-US");
          if (siteUvWrap) siteUvWrap.style.display = "inline";
        }
      });
    }

    if (pagePvVal || pageMirrors.length) {
      fetchJson(`${GC_BASE}/counter/${encodeURIComponent(canonicalPath)}.json`).then(data => {
        if (!data || data.count == null) return;
        if (pagePvVal) {
          pagePvVal.textContent = data.count;
          if (pagePvWrap) pagePvWrap.style.display = "inline";
        }
        pageMirrors.forEach(el => {
          el.textContent = data.count;
          const wrap = el.closest("[data-page-pv-wrap]");
          if (wrap) wrap.style.display = "inline";
        });
      });
    }
  };

  const script = document.createElement("script");
  script.async = true;
  script.dataset.goatcounter = `${GC_BASE}/count`;
  script.src = "https://gc.zgo.at/count.js";
  script.addEventListener("load", () => setTimeout(loadCounts, 400));
  script.addEventListener("error", loadCounts);
  document.head.appendChild(script);

  // Fallback in case count.js is slow or blocked by an extension.
  setTimeout(loadCounts, 2500);
})();
