// Shared starfield + paper grain + shooting stars + theme helper
(function () {
  const THEME_KEY = 'lh_theme_v3';

  function applyTheme(mode) {
    document.body.classList.remove('theme-night', 'theme-day');
    document.body.classList.add(mode === 'day' ? 'theme-day' : 'theme-night');
    const btn = document.getElementById('theme-btn');
    if (btn) btn.textContent = mode === 'day' ? '🌙' : '📖';
    if (btn) btn.title = mode === 'day' ? 'Chuyển sang Đêm sao' : 'Chuyển sang Trang sách giấy ấm';
  }

  window.toggleTheme = function () {
    const next = document.body.classList.contains('theme-day') ? 'night' : 'day';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  };

  function spawnAtmosphere() {
    if (!document.querySelector('.starfield')) {
      const field = document.createElement('div');
      field.className = 'starfield';
      const count = window.innerWidth < 640 ? 38 : 74;
      for (let i = 0; i < count; i++) {
        const s = document.createElement('span');
        s.className = 'star';
        const size = (i % 9 === 0) ? 3.2 : (i % 3 === 0 ? 2.1 : 1.3);
        s.style.width = size + 'px';
        s.style.height = size + 'px';
        s.style.left = (Math.random() * 100).toFixed(2) + '%';
        s.style.top = (Math.random() * 100).toFixed(2) + '%';
        s.style.setProperty('--dur', (3 + Math.random() * 4.5).toFixed(2) + 's');
        s.style.setProperty('--delay', (Math.random() * 5).toFixed(2) + 's');
        field.appendChild(s);
      }
      const s1 = document.createElement('span');
      s1.className = 'shooting-star s1';
      const s2 = document.createElement('span');
      s2.className = 'shooting-star s2';
      field.appendChild(s1);
      field.appendChild(s2);
      document.body.prepend(field);
    }

    if (!document.querySelector('.paper-grain')) {
      const grain = document.createElement('div');
      grain.className = 'paper-grain';
      document.body.prepend(grain);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const saved = localStorage.getItem(THEME_KEY) || 'night';
    applyTheme(saved);
    spawnAtmosphere();
  });
})();
