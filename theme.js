// Shared starfield + theme helper for Learning Hub (Chibi Hermit / Little Prince)
(function () {
  const THEME_KEY = 'lh_theme_v2';

  function applyTheme(mode) {
    document.body.classList.remove('theme-night', 'theme-day');
    document.body.classList.add(mode === 'day' ? 'theme-day' : 'theme-night');
    const btn = document.getElementById('theme-btn');
    if (btn) btn.textContent = mode === 'day' ? '🌙' : '✨';
  }

  window.toggleTheme = function () {
    const next = document.body.classList.contains('theme-day') ? 'night' : 'day';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  };

  function spawnStars() {
    if (document.querySelector('.starfield')) return;
    const field = document.createElement('div');
    field.className = 'starfield';
    const count = window.innerWidth < 640 ? 34 : 62;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'star';
      const size = (i % 7 === 0) ? 3.2 : (i % 3 === 0 ? 2.2 : 1.4);
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (Math.random() * 100).toFixed(2) + '%';
      s.style.setProperty('--dur', (2.8 + Math.random() * 4.2).toFixed(2) + 's');
      s.style.setProperty('--delay', (Math.random() * 4).toFixed(2) + 's');
      field.appendChild(s);
    }
    document.body.prepend(field);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const saved = localStorage.getItem(THEME_KEY) || 'night';
    applyTheme(saved);
    spawnStars();
  });
})();
