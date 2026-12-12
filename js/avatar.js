(() => {
  const wrap = document.currentScript.parentElement;
  const alternatives = [
    ['images/avatar-link.webp', 'Link', 'the Legendary Hero', 'video game', 'The Legend of Zelda'],
    ['images/avatar-levi.webp', 'Levi Ackerman', "Humanity's Strongest Soldier", 'anime', 'Attack on Titan']
  ];
  const choices = [0, ...alternatives.map((_, i) => i + 1)];
  const key = 'homepage.avatar.recent';
  let recent = [];
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) recent = saved.filter(i => choices.includes(i)).slice(-2);
  } catch { /* Storage may be unavailable or cleared. */ }
  const available = choices.filter(i => !recent.includes(i));
  const choice = available[Math.floor(Math.random() * available.length)];
  try {
    localStorage.setItem(key, JSON.stringify([...recent, choice].slice(-2)));
  } catch { /* Still show a portrait when storage is disabled. */ }
  if (!choice) return; // Keep the default Frieren portrait and its caption.
  const [src, name, title, medium, series] = alternatives[choice - 1];
  const avatar = wrap.querySelector('.avatar');
  avatar.src = src;
  avatar.alt = name + ' from ' + series;
  const work = document.createElement('em');
  work.textContent = series;
  wrap.querySelector('.avatar-tooltip').replaceChildren(
    `This profile picture features ${name}, ${title}, from one of my favorite ${medium} series, `, work, '.'
  );
})();
