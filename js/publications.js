(() => {
  const list = document.getElementById('pub-list');
  const bar = document.getElementById('pub-topics');
  if (!list || !bar) return;
  const papers = Array.from(list.children, entry => ({
    entry,
    topics: new Set(Array.from(entry.querySelectorAll('.pub-tag'), tag => {
      const label = tag.textContent.trim();
      if (label.startsWith('Training Method - ')) return 'Training Method';
      if (label.startsWith('AI + ')) return 'AI + X';
      return label;
    }))
  }));

  const topics = new Set(['Model Architecture', 'Training Method', 'Inference Optimization',
    'Generative Retrieval & Recommendation', 'Agentic System', 'AI + X']);
  papers.forEach(paper => paper.topics.forEach(topic => topics.add(topic)));

  for (const topic of ['', 'Selected', ...topics]) {
    const matches = paper => topic === 'Selected'
      ? paper.entry.matches('[data-first-author], [data-selected]')
      : !topic
        ? !paper.entry.hasAttribute('data-exclude-all')
        : paper.topics.has(topic);
    if (!papers.some(matches)) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = topic || 'All';
    button.dataset.text = button.textContent;
    button.setAttribute('aria-controls', list.id);
    button.setAttribute('aria-pressed', String(!topic));
    button.addEventListener('click', () => {
      const top = bar.getBoundingClientRect().top;
      for (const item of bar.children) item.setAttribute('aria-pressed', String(item === button));
      papers.forEach(paper => { paper.entry.hidden = !matches(paper); });
      // Preserve the filter's viewport position as the list changes height.
      const shift = bar.getBoundingClientRect().top - top;
      if (shift) window.scrollBy(0, shift);
    });
    bar.appendChild(button);
  }
})();
