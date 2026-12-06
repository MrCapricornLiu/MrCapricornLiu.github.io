(() => {
  const list = document.getElementById('pub-list');
  const bar = document.getElementById('pub-topics');
  const papers = Array.from(list.children, entry => ({
    entry,
    topics: new Set(Array.from(entry.querySelectorAll('.pub-tag'), tag => tag.textContent.trim()))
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

  const topics = new Set(['Model Architecture', 'Training Methods - Pre-training',
    'Training Methods - Post-training', 'Inference',
    'Generative Retrieval & Recommendation', 'Agentic System']);
  papers.forEach(paper => paper.topics.forEach(topic => topics.add(topic)));

  for (const topic of ['', ...topics]) {
    const matches = paper => !topic || paper.topics.has(topic);
    const count = papers.filter(matches).length;
    if (!count) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = (topic.replace(/^Training Methods - /, '') || 'All') + ' (' + count + ')';
    button.setAttribute('aria-controls', list.id);
    button.setAttribute('aria-pressed', String(!topic));
    button.addEventListener('click', () => {
      for (const item of bar.children) item.setAttribute('aria-pressed', String(item === button));
      papers.forEach(paper => { paper.entry.hidden = !matches(paper); });
    });
    bar.appendChild(button);
  }
})();
