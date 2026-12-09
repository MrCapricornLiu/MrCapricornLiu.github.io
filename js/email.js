(() => {
  const btn = document.getElementById('email-copy-btn');
  if (!btn) return;
  const email = ['chliu', 'stu.pku.edu.cn'].join('@');
  const label = btn.querySelector('.email-label');
  const tip = btn.querySelector('.email-tooltip');
  const defaultTip = tip ? tip.textContent : '';
  let timer;

  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    btn.classList.add('copied');
    if (label) label.textContent = 'Copied!';
    if (tip) tip.textContent = `Copied: ${email}`;
    clearTimeout(timer);
    timer = setTimeout(() => {
      btn.classList.remove('copied');
      if (label) label.textContent = 'Email';
      if (tip) tip.textContent = defaultTip;
    }, 2200);
  });

  const wechatBtn = document.getElementById('wechat-btn');
  const wechatWrap = wechatBtn?.closest('.wechat-wrap');
  if (wechatBtn && wechatWrap) {
    wechatBtn.addEventListener('click', e => {
      e.stopPropagation();
      const open = wechatWrap.classList.toggle('open');
      wechatBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', e => {
      if (!wechatWrap.contains(e.target) && wechatWrap.classList.contains('open')) {
        wechatWrap.classList.remove('open');
        wechatBtn.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && wechatWrap.classList.contains('open')) {
        wechatWrap.classList.remove('open');
        wechatBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }
})();
