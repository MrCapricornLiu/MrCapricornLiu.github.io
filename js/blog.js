(() => {
  const list = document.getElementById('blog-list');
  const bar = document.getElementById('blog-topics');
  const countEl = document.getElementById('blog-count');
  if (!list) return;

  const posts = Array.from(list.querySelectorAll('.post-listing'), entry => ({
    entry,
    topics: new Set(Array.from(entry.querySelectorAll('.post-tag'), tag => tag.textContent.trim()))
  }));

  if (countEl) {
    const n = posts.length;
    countEl.textContent = `${n} ${n === 1 ? 'article' : 'articles'}`;
  }

  if (!bar) return;
  const topics = new Set();
  posts.forEach(post => post.topics.forEach(t => topics.add(t)));
  if (topics.size < 2) return;

  for (const topic of ['', ...topics]) {
    const matches = post => !topic || post.topics.has(topic);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = topic || 'All';
    button.setAttribute('aria-controls', list.id);
    button.setAttribute('aria-pressed', String(!topic));
    button.addEventListener('click', () => {
      for (const item of bar.children) item.setAttribute('aria-pressed', String(item === button));
      posts.forEach(post => { post.entry.hidden = !matches(post); });
    });
    bar.appendChild(button);
  }
})();
