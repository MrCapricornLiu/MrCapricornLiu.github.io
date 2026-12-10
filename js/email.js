(() => {
  const btn = document.getElementById('email-copy-btn');
  if (!btn) return;
  const email = ['chliu', 'stu.pku.edu.cn'].join('@');
  const tip = btn.querySelector('.email-tooltip');
  const defaultTip = tip ? tip.textContent : '';
  let timer;

  let tipTimer;
  const resetEmail = () => {
    clearTimeout(timer);
    clearTimeout(tipTimer);
    btn.classList.remove('copied');
    btn.blur();
    tipTimer = setTimeout(() => {
      if (!btn.classList.contains('copied') && tip) tip.textContent = defaultTip;
    }, 180);
  };

  btn.addEventListener('click', async e => {
    e.stopPropagation();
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
    if (tip) tip.textContent = `${email} · Copied!`;
    clearTimeout(timer);
    timer = setTimeout(resetEmail, 2200);
  });

  document.addEventListener('click', e => {
    if (!btn.contains(e.target) && btn.classList.contains('copied')) resetEmail();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && btn.classList.contains('copied')) resetEmail();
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
