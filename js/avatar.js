(() => {
  const wrap = document.currentScript.parentElement;
  const alternatives = [
    [
      'images/avatar-link.webp',
      'Link',
      "Hylian Champion, Hero of the Wild, Princess Zelda's appointed knight, wielder of the Master Sword, liberator of the four Divine Beasts, slayer of the Demon King Ganondorf, and savior of Hyrule."
    ],
    [
      'images/avatar-levi.webp',
      'Levi Ackerman',
      "survivor of the Underground, Captain of the Scout Regiment's Special Operations Squad, trusted blade of Commander Erwin Smith, bane of the Beast Titan, and Humanity's Strongest Soldier."
    ]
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
  const [src, name, bio] = alternatives[choice - 1];
  const avatar = wrap.querySelector('.avatar');
  avatar.src = src;
  avatar.alt = name;
  const strong = document.createElement('strong');
  strong.textContent = name;
  wrap.querySelector('.avatar-tooltip').replaceChildren(strong, ` — ${bio}`);
})();
