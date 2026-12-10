(() => {
  "use strict";

  // Do not count local previews or requests without the site's HTTP referrer.
  if (!/^https?:$/.test(location.protocol) || location.hostname !== "mrcapricornliu.github.io") return;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js";
  document.head.appendChild(script);

  const srcVal = document.getElementById("busuanzi_value_page_pv");
  const mirrors = document.querySelectorAll("[data-page-pv]");
  if (srcVal && mirrors.length) {
    const sync = () => {
      const v = srcVal.textContent.trim();
      if (!v) return;
      mirrors.forEach(el => {
        el.textContent = v;
        const wrap = el.closest("[data-page-pv-wrap]");
        if (wrap) wrap.style.display = "inline";
      });
    };
    new MutationObserver(sync).observe(srcVal, { childList: true, characterData: true, subtree: true });
    sync();
  }
})();
