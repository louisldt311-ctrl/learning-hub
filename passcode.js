/* B-612 Little Prince 6-digit Passcode Gate
 * Note: Client-side lock for casual privacy (prevents someone using your browser/device
 * from accessing features or your localStorage API key). True security requires a backend.
 */
(function () {
  'use strict';

  const SESSION_KEY = 'b612_unlocked_v1';
  const SALT = 'b612-hermit-salt:';
  const EXPECTED_HASH = '3e7fdf98317757ebb755d544c8164231ef190cf4f2db601816d4f4011f8f660a';
  const PIN_LENGTH = 6;

  // Resolve mascot path cleanly for both root and nested folders (/chinese/, /ai/, /finance/)
  const scriptEl = document.currentScript;
  const baseUrl = scriptEl && scriptEl.src
    ? new URL('.', scriptEl.src).href
    : './';
  const mascotUrl = baseUrl + 'assets/hermit-prince.jpg';

  async function sha256Hex(str) {
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return null;
  }

  function injectStyles() {
    if (document.getElementById('b612-lock-styles')) return;
    const style = document.createElement('style');
    style.id = 'b612-lock-styles';
    style.textContent = `
      #b612-lock-overlay {
        position: fixed; inset: 0; z-index: 99999;
        display: flex; align-items: center; justify-content: center;
        padding: 1rem;
        background: radial-gradient(ellipse at 50% 25%, rgba(31, 45, 99, 0.96) 0%, rgba(11, 16, 40, 0.98) 65%, rgba(5, 8, 22, 0.99) 100%);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        font-family: 'Quicksand', 'Inter', system-ui, sans-serif;
        color: #f8f1e1;
      }
      .b612-lock-card {
        width: 100%; max-width: 340px;
        background: rgba(15, 23, 56, 0.85);
        border: 1px solid rgba(253, 224, 71, 0.28);
        border-radius: 1.75rem;
        padding: 1.75rem 1.5rem;
        text-align: center;
        box-shadow: 0 28px 65px -16px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(253, 224, 71, 0.08);
      }
      .b612-lock-dots {
        display: flex; justify-content: center; gap: 0.65rem; margin: 1.15rem 0 0.6rem;
      }
      .b612-dot {
        width: 14px; height: 14px; border-radius: 9999px;
        border: 1.5px solid rgba(253, 224, 71, 0.45);
        background: transparent;
        transition: transform 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
      }
      .b612-dot.filled {
        background: #fde68a;
        border-color: #fde68a;
        transform: scale(1.15);
        box-shadow: 0 0 10px rgba(253, 224, 71, 0.7);
      }
      .b612-keypad {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.55rem;
        margin-top: 1.1rem;
      }
      .b612-key {
        height: 48px; border-radius: 0.9rem;
        border: 1px solid rgba(253, 224, 71, 0.18);
        background: rgba(255, 255, 255, 0.05);
        color: #fff8e7; font-size: 1.1rem; font-weight: 700;
        cursor: pointer; transition: background 0.14s ease, transform 0.1s ease;
        user-select: none; -webkit-tap-highlight-color: transparent;
      }
      .b612-key:hover { background: rgba(253, 224, 71, 0.16); }
      .b612-key:active { transform: scale(0.95); background: rgba(253, 224, 71, 0.25); }
      @keyframes b612Shake {
        0%, 100% { transform: translateX(0); }
        20%, 60% { transform: translateX(-8px); }
        40%, 80% { transform: translateX(8px); }
      }
      .b612-shake { animation: b612Shake 0.35s ease; }
      #b612-relock-btn {
        position: fixed; bottom: 14px; left: 14px; z-index: 9990;
        width: 34px; height: 34px; border-radius: 9999px;
        border: 1px solid rgba(253, 224, 71, 0.32);
        background: rgba(15, 23, 56, 0.78);
        color: #fde68a; font-size: 14px;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; backdrop-filter: blur(8px);
        opacity: 0.65; transition: opacity 0.2s ease, transform 0.15s ease;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
      }
      #b612-relock-btn:hover { opacity: 1; transform: scale(1.08); }
    `;
    document.head.appendChild(style);
  }

  function addRelockButton() {
    if (document.getElementById('b612-relock-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'b612-relock-btn';
    btn.type = 'button';
    btn.title = 'Khóa nhanh lại (yêu cầu passcode)';
    btn.textContent = '🔒';
    btn.addEventListener('click', () => {
      sessionStorage.removeItem(SESSION_KEY);
      showOverlay();
    });
    document.body.appendChild(btn);
  }

  function showOverlay() {
    if (document.getElementById('b612-lock-overlay')) return;
    injectStyles();

    const relockBtn = document.getElementById('b612-relock-btn');
    if (relockBtn) relockBtn.remove();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let pin = '';
    const overlay = document.createElement('div');
    overlay.id = 'b612-lock-overlay';
    overlay.innerHTML = `
      <div class="b612-lock-card" id="b612-lock-card">
        <img src="${mascotUrl}" alt="Little Prince" style="width:74px;height:74px;border-radius:9999px;object-fit:cover;margin:0 auto 0.7rem;display:block;border:2px solid rgba(253,224,71,0.55);box-shadow:0 8px 24px rgba(251,191,36,0.22);" onerror="this.style.display='none'">
        <div style="font-family:'Fraunces',Georgia,serif;font-size:1.25rem;font-weight:700;color:#fff8e7;">Asteroid B-612</div>
        <p style="font-size:0.75rem;color:#cbd5e1;margin-top:0.25rem;">Nhập passcode 6 số để mở khóa</p>
        <div class="b612-lock-dots" id="b612-dots">
          ${Array.from({ length: PIN_LENGTH }, () => '<span class="b612-dot"></span>').join('')}
        </div>
        <p id="b612-lock-msg" style="font-size:0.72rem;min-height:1.1rem;color:#fda4af;font-weight:600;"></p>
        <div class="b612-keypad" id="b612-keypad">
          ${['1','2','3','4','5','6','7','8','9','C','0','⌫'].map(k => `<button type="button" class="b612-key" data-k="${k}">${k}</button>`).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const card = overlay.querySelector('#b612-lock-card');
    const dots = overlay.querySelectorAll('.b612-dot');
    const msgEl = overlay.querySelector('#b612-lock-msg');

    function updateDots() {
      dots.forEach((d, i) => d.classList.toggle('filled', i < pin.length));
    }

    async function verify() {
      const digest = await sha256Hex(SALT + pin);
      if (!digest) {
        msgEl.textContent = 'Trình duyệt không hỗ trợ SHA-256 (hãy mở bằng https://).';
        return;
      }
      if (digest === EXPECTED_HASH) {
        sessionStorage.setItem(SESSION_KEY, '1');
        document.removeEventListener('keydown', onKeyDown, true);
        overlay.remove();
        document.body.style.overflow = prevOverflow;
        addRelockButton();
      } else {
        msgEl.textContent = 'Sai passcode rồi — thử lại nhé!';
        card.classList.remove('b612-shake');
        void card.offsetWidth;
        card.classList.add('b612-shake');
        setTimeout(() => { pin = ''; updateDots(); }, 280);
      }
    }

    function press(k) {
      msgEl.textContent = '';
      if (k === 'C') { pin = ''; updateDots(); return; }
      if (k === '⌫') { pin = pin.slice(0, -1); updateDots(); return; }
      if (/^[0-9]$/.test(k) && pin.length < PIN_LENGTH) {
        pin += k;
        updateDots();
        if (pin.length === PIN_LENGTH) verify();
      }
    }

    function onKeyDown(e) {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault(); e.stopPropagation(); press(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault(); e.stopPropagation(); press('⌫');
      } else if (e.key === 'Escape') {
        e.preventDefault(); e.stopPropagation(); press('C');
      }
    }

    overlay.querySelector('#b612-keypad').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-k]');
      if (btn) press(btn.dataset.k);
    });
    document.addEventListener('keydown', onKeyDown, true);
  }

  function boot() {
    if (sessionStorage.getItem(SESSION_KEY) === '1') {
      injectStyles();
      addRelockButton();
    } else {
      showOverlay();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
