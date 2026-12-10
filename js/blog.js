(() => {
  const list = document.getElementById('blog-list');
  const countEl = document.getElementById('blog-count');
  if (!list || !countEl) return;
  const n = list.querySelectorAll('.post-listing').length;
  countEl.textContent = `${n} ${n === 1 ? 'article' : 'articles'}`;
})();
