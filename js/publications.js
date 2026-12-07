(() => {
  const list = document.getElementById('pub-list');
  const bar = document.getElementById('pub-topics');
  const papers = Array.from(list.children, entry => ({
    entry,
    topics: new Set(Array.from(entry.querySelectorAll('.pub-tag'), tag => {
      const label = tag.textContent.trim();
      return label.startsWith('Training Method - ') ? 'Training Method' : label;
    }))
  }));
  // ISO publication dates, or first release dates; missing dates sort last.
  papers.sort((a, b) => (b.entry.dataset.date || '').localeCompare(a.entry.dataset.date || ''));
  papers.forEach(({entry}) => list.appendChild(entry));
  // Keep undated papers beside their chosen anchor, in source order.
  for (const {entry} of papers.slice().reverse()) {
    if (!entry.dataset.after) continue;
    const anchor = document.getElementById(entry.dataset.after);
    if (anchor && anchor.parentElement === list) anchor.after(entry);
  }

  const topics = new Set(['Model Architecture', 'Training Method', 'Inference Optimization',
    'Generative Retrieval & Recommendation', 'Agentic System']);
  papers.forEach(paper => paper.topics.forEach(topic => topics.add(topic)));

  for (const topic of ['', ...topics]) {
    const matches = paper => !topic || paper.topics.has(topic);
    if (!papers.some(matches)) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = topic || 'All';
    button.setAttribute('aria-controls', list.id);
    button.setAttribute('aria-pressed', String(!topic));
    button.addEventListener('click', () => {
      const top = bar.getBoundingClientRect().top;
      for (const item of bar.children) item.setAttribute('aria-pressed', String(item === button));
      papers.forEach(paper => { paper.entry.hidden = !matches(paper); });
      // Preserve the filter's viewport position as the list changes height.
      const shift = bar.getBoundingClientRect().top - top;
      if (shift) window.scrollBy({ top: shift, behavior: 'instant' });
    });
    bar.appendChild(button);
  }
})();
