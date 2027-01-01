/* B-612 Shared Tutor / Debate Engine
 * - Type, record voice, attach photo, attach YouTube (with clip range)
 * - Sessions auto-saved in localStorage, grouped by study date
 * - "Lưu & Tổng kết" creates a recap for each study day
 * Shares the Gemini key + token log with english-shadowing-hub (same origin).
 */
(() => {
  'use strict';

  const CFG = window.TUTOR_CONFIG;
  if (!CFG) return;

  const KEYS = {
    geminiKey: 'sh_gemini_api_key_v2',
    geminiModel: 'sh_gemini_model_v2',
    usageLog: 'sh_token_usage_v1'
  };
  const STORE = `lh_tutor_${CFG.id}_v1`;

  let sessions = loadJSON(STORE, []);
  let activeId = sessions[0]?.id || '';
  let pendingImage = null;
  let recorder = null;
  let recStream = null;
  let recChunks = [];
  let recTimer = null;
  let recStart = 0;
  let sending = false;

  // ---------- Helpers ----------
  function loadJSON(k, fb) {
    try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch { return fb; }
  }
  function persist() {
    try {
      localStorage.setItem(STORE, JSON.stringify(sessions));
    } catch {
      toast('⚠️ Bộ nhớ trình duyệt đầy — hãy Export JSON để sao lưu rồi xóa bớt buổi cũ.');
    }
  }
  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function todayIso() {
    const d = new Date();
    const off = d.getTimezoneOffset();
    return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
  }
  function fmtDate(iso) {
    const [y, m, d] = String(iso || '').split('-');
    return d ? `${d}/${m}/${y}` : iso;
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function getKey() { return (localStorage.getItem(KEYS.geminiKey) || '').trim(); }
  function getModel() { return (localStorage.getItem(KEYS.geminiModel) || 'gemini-3.5-flash-lite').trim(); }

  function toast(msg) {
    const el = document.getElementById('t-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('opacity-0', 'translate-y-2');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('opacity-0', 'translate-y-2'), 2800);
  }

  function fmtText(t) {
    let h = esc(t);
    h = h
      .replace(/^### (.+)$/gm, '<h4 class="font-bold text-amber-500 dark:text-amber-300 mt-2 mb-1">$1</h4>')
      .replace(/^## (.+)$/gm, '<h3 class="font-display font-bold text-base text-amber-500 dark:text-amber-300 mt-2 mb-1">$1</h3>')
      .replace(/^# (.+)$/gm, '<h3 class="font-display font-bold text-base text-amber-500 mt-2 mb-1">$1</h3>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="px-1 rounded bg-black/10 font-mono text-[12px]">$1</code>')
      .replace(/^\s*[-*•] (.+)$/gm, '<div class="flex gap-2 pl-1"><span class="text-amber-400 flex-none">✦</span><span>$1</span></div>')
      .replace(/^\s*(\d+)\. (.+)$/gm, '<div class="flex gap-2 pl-1"><span class="text-amber-400 font-bold flex-none">$1.</span><span>$2</span></div>')
      .replace(/\n{2,}/g, '<div class="h-2"></div>')
      .replace(/\n/g, '<br>');
    return h;
  }

  function extractYouTubeId(input) {
    const s = (input || '').trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
    for (const p of [
      /[?&]v=([a-zA-Z0-9_-]{11})/,
      /youtu\.be\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/live\/([a-zA-Z0-9_-]{11})/
    ]) {
      const m = s.match(p);
      if (m) return m[1];
    }
    return null;
  }
  function parseTime(str) {
    const c = String(str || '').trim();
    if (!c) return null;
    const p = c.split(':').map(Number);
    if (p.some(Number.isNaN)) return null;
    if (p.length === 3) return p[0] * 3600 + p[1] * 60 + p[2];
    if (p.length === 2) return p[0] * 60 + p[1];
    return p[0];
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onloadend = () => { const s = String(r.result || ''); resolve(s.slice(s.indexOf(',') + 1)); };
      r.onerror = () => reject(new Error('Không đọc được file.'));
      r.readAsDataURL(blob);
    });
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const max = 1500;
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * s), h = Math.round(img.height * s);
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        const data = c.toDataURL('image/jpeg', 0.85);
        const ts = Math.min(1, 180 / Math.max(w, h));
        const tc = document.createElement('canvas');
        tc.width = Math.round(w * ts); tc.height = Math.round(h * ts);
        tc.getContext('2d').drawImage(img, 0, 0, tc.width, tc.height);
        URL.revokeObjectURL(url);
        resolve({ b64: data.split(',')[1], mime: 'image/jpeg', thumb: tc.toDataURL('image/jpeg', 0.6) });
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Không đọc được ảnh.')); };
      img.src = url;
    });
  }

  function recordUsage(action, model, meta) {
    const log = loadJSON(KEYS.usageLog, []);
    const day = new Date().toISOString().slice(0, 10);
    const p = Number(meta?.promptTokenCount || 0);
    const o = Number(meta?.candidatesTokenCount || 0);
    log.unshift({
      ts: new Date().toISOString(), day, month: day.slice(0, 7),
      action: `${CFG.shortName}: ${action}`, model,
      promptTokens: p, outputTokens: o, totalTokens: Number(meta?.totalTokenCount || p + o)
    });
    localStorage.setItem(KEYS.usageLog, JSON.stringify(log.slice(0, 200)));
    updateTokenBadge();
  }
  function updateTokenBadge() {
    const el = document.getElementById('t-tok');
    if (!el) return;
    const day = new Date().toISOString().slice(0, 10);
    const total = loadJSON(KEYS.usageLog, []).filter(r => r.day === day).reduce((a, r) => a + Number(r.totalTokens || 0), 0);
    el.textContent = `🪙 ${total >= 1000 ? (total / 1000).toFixed(1) + 'k' : total}`;
  }

  async function callGemini(body, action) {
    const key = getKey();
    if (!key) throw new Error('NO_KEY');
    const models = [...new Set([getModel(), 'gemini-3.5-flash-lite', 'gemini-2.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash'])].slice(0, 4);
    let lastErr = null;
    for (const m of models) {
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 90000);
      let fatal = false;
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(key)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: ctrl.signal
        });
        clearTimeout(tid);
        const j = await res.json().catch(() => ({}));
        if (res.ok) {
          recordUsage(action, m, j?.usageMetadata);
          const text = (j?.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
          if (text) return { text, model: m };
          lastErr = new Error('Model trả về nội dung rỗng (video có thể Private/giới hạn).');
          continue;
        }
        const msg = j?.error?.message || `HTTP ${res.status}`;
        lastErr = new Error(msg);
        if (res.status === 401 || res.status === 403 || /api key not valid/i.test(msg)) fatal = true;
      } catch (e) {
        clearTimeout(tid);
        lastErr = e.name === 'AbortError' ? new Error('Quá 90 giây chưa phản hồi') : e;
      }
      if (fatal) throw lastErr;
    }
    throw lastErr || new Error('Không kết nối được Gemini.');
  }

  // ---------- Sessions ----------
  function getActive() { return sessions.find(s => s.id === activeId) || null; }

  function newSession(silent) {
    const s = {
      id: uid(),
      date: todayIso(),
      createdAt: new Date().toISOString(),
      title: `${CFG.sessionPrefix} ${fmtDate(todayIso())}`,
      context: CFG.contextMode === 'youtube' ? { videoId: '', start: '', end: '', sent: false, videoTitle: '' } : { book: '' },
      messages: [],
      saved: false,
      recap: ''
    };
    sessions.unshift(s);
    activeId = s.id;
    persist();
    pendingImage = null;
    renderAll();
    if (!silent) toast('✨ Đã mở buổi học mới!');
    return s;
  }

  // ---------- Shell ----------
  function renderShell() {
    let root = document.getElementById('tutor-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'tutor-root';
      document.body.prepend(root);
    }
    root.innerHTML = `
      <div id="t-toast" class="fixed bottom-5 right-5 z-[9995] px-4 py-2.5 rounded-xl bg-amber-300 text-indigo-950 text-xs font-bold shadow-xl opacity-0 pointer-events-none transition-all translate-y-2"></div>

      <header class="topbar sticky top-0 z-30 backdrop-blur-md">
        <div class="max-w-7xl mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
          <a href="../index.html" class="flex items-center gap-2 text-xs font-bold text-amber-400 hover:underline flex-none">
            <img src="../assets/hermit-prince.jpg" alt="Mascot" class="w-8 h-8 rounded-full object-cover ring-1 ring-amber-300/60">
            <span>← B-612</span>
          </a>
          <div class="min-w-0 text-center">
            <p class="font-display font-bold text-sm sm:text-base truncate">${CFG.emoji} ${esc(CFG.title)}</p>
            <p class="text-[10px] muted-text truncate hidden sm:block">${esc(CFG.subtitle)}</p>
          </div>
          <div class="flex items-center gap-1.5 flex-none">
            <span id="t-tok" class="hidden sm:inline-flex px-2 py-1 rounded-full text-[10px] font-mono font-bold border border-amber-300/25 bg-amber-300/10">🪙 0</span>
            <button id="t-key-btn" class="px-2.5 py-1 rounded-full text-[11px] font-bold border border-amber-300/30 bg-amber-300/10 hover:bg-amber-300/20">⚙️ Key</button>
            <button onclick="toggleTheme()" id="theme-btn" class="px-2.5 py-1 rounded-full text-xs border border-amber-300/30 bg-amber-300/10">📖</button>
          </div>
        </div>
      </header>

      <main class="relative z-10 max-w-7xl w-full mx-auto px-3 sm:px-5 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <!-- Sessions by study date -->
        <aside class="lg:col-span-3 glass-panel rounded-2xl p-3 space-y-2.5 lg:h-[calc(100dvh-96px)] flex flex-col">
          <button id="t-new" class="btn-scarf w-full py-2.5 rounded-xl text-xs">＋ Buổi học mới hôm nay</button>
          <input id="t-search" placeholder="🔍 Tìm buổi học / nội dung..." class="field-input w-full px-3 py-1.5 text-xs rounded-lg outline-none">
          <div id="t-list" class="flex-1 overflow-y-auto space-y-3 max-h-56 lg:max-h-none pr-1"></div>
          <div class="grid grid-cols-2 gap-1.5 pt-1 border-t border-amber-300/15">
            <button id="t-export-all" class="py-1.5 text-[11px] font-semibold rounded-lg border border-amber-300/25 hover:bg-amber-300/10">⬇️ Export</button>
            <label class="py-1.5 text-[11px] font-semibold rounded-lg border border-amber-300/25 hover:bg-amber-300/10 text-center cursor-pointer">⬆️ Import
              <input id="t-import" type="file" accept=".json" class="hidden">
            </label>
          </div>
        </aside>

        <!-- Chat -->
        <section class="lg:col-span-9 glass-panel rounded-2xl flex flex-col h-[82dvh] lg:h-[calc(100dvh-96px)] overflow-hidden">
          <div id="t-head" class="flex-none px-4 py-3 border-b border-amber-300/15 space-y-2"></div>
          <div id="t-messages" class="flex-1 overflow-y-auto px-3 sm:px-5 py-4 space-y-4 text-[13px] sm:text-sm"></div>
          <div class="flex-none border-t border-amber-300/15 p-3 space-y-2">
            <div id="t-starters" class="flex items-center gap-1.5 overflow-x-auto no-scrollbar"></div>
            <div id="t-pending" class="hidden"></div>
            <div class="flex items-end gap-2">
              <div class="flex flex-col gap-1.5 flex-none">
                <button id="t-rec" title="Ghi âm (tự gửi khi dừng)" class="w-10 h-10 rounded-xl border border-rose-300/40 bg-rose-500/10 hover:bg-rose-500/20 text-base">🎙️</button>
                ${CFG.allowImage ? `
                <label title="Chụp / tải ảnh" class="w-10 h-10 rounded-xl border border-amber-300/35 bg-amber-300/10 hover:bg-amber-300/20 text-base flex items-center justify-center cursor-pointer">📸
                  <input id="t-img" type="file" accept="image/*" capture="environment" class="hidden">
                </label>` : ''}
              </div>
              <textarea id="t-input" rows="3" placeholder="${esc(CFG.placeholder)}"
                class="field-input flex-1 px-3 py-2 text-sm rounded-xl outline-none resize-none"></textarea>
              <button id="t-send" class="btn-scarf px-4 h-10 rounded-xl text-xs font-bold flex-none">Gửi</button>
            </div>
            <p id="t-rec-status" class="hidden text-[11px] font-bold text-rose-400"></p>
          </div>
        </section>
      </main>

      <div id="t-key-modal" class="hidden fixed inset-0 z-[9996] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="glass-panel rounded-2xl p-5 w-full max-w-md space-y-3 shadow-2xl">
          <div class="flex items-center justify-between">
            <h3 class="font-display font-bold">⚙️ Gemini API Key</h3>
            <button id="t-key-close" class="muted-text">✕</button>
          </div>
          <p class="text-[11px] sub-text">Dùng chung key với English Shadowing Hub. Key chỉ lưu trong trình duyệt này, không đẩy lên GitHub.</p>
          <input id="t-key-input" type="password" placeholder="AIzaSy..." class="field-input w-full px-3 py-2 text-xs font-mono rounded-xl outline-none">
          <select id="t-model" class="field-input w-full px-3 py-2 text-xs font-mono rounded-xl outline-none">
            <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Nhanh)</option>
            <option value="gemini-3.6-flash">gemini-3.6-flash (Cân bằng)</option>
            <option value="gemini-3.8-flash">gemini-3.8-flash (Sâu hơn)</option>
            <option value="gemini-2.5-flash">gemini-2.5-flash</option>
          </select>
          <div class="flex justify-end gap-2">
            <button id="t-key-save" class="btn-scarf px-4 py-2 text-xs rounded-xl">Lưu Key</button>
          </div>
        </div>
      </div>
    `;
  }

  // ---------- Sidebar ----------
  function renderList() {
    const box = document.getElementById('t-list');
    const q = (document.getElementById('t-search').value || '').toLowerCase().trim();
    const filtered = sessions.filter(s => !q
      || (s.title || '').toLowerCase().includes(q)
      || (s.recap || '').toLowerCase().includes(q)
      || s.messages.some(m => (m.text || '').toLowerCase().includes(q)));

    if (!filtered.length) {
      box.innerHTML = `<p class="text-xs muted-text italic text-center py-4">${sessions.length ? 'Không tìm thấy.' : 'Chưa có buổi học nào.'}</p>`;
      return;
    }
    const groups = {};
    filtered.forEach(s => { (groups[s.date] = groups[s.date] || []).push(s); });
    const dates = Object.keys(groups).sort((a, b) => b.localeCompare(a));
    box.innerHTML = dates.map(d => `
      <div class="space-y-1">
        <p class="text-[10px] font-bold uppercase tracking-wider text-amber-500 dark:text-amber-300 px-1">📅 ${fmtDate(d)}${d === todayIso() ? ' • Hôm nay' : ''}</p>
        ${groups[d].map(s => `
          <button data-id="${esc(s.id)}" class="t-sess w-full text-left px-2.5 py-2 rounded-xl border transition-all ${
            s.id === activeId ? 'bg-amber-300/15 border-amber-300/60' : 'border-transparent hover:bg-amber-300/10'
          }">
            <p class="text-xs font-bold truncate">${s.saved ? '💾 ' : ''}${esc(s.title)}</p>
            <p class="text-[10px] muted-text">${s.messages.length} tin nhắn${s.context?.videoId ? ' • 🎬' : ''}${s.context?.book ? ' • 📖' : ''}</p>
          </button>
        `).join('')}
      </div>
    `).join('');
    box.querySelectorAll('.t-sess').forEach(b => b.addEventListener('click', () => {
      activeId = b.dataset.id;
      pendingImage = null;
      renderAll();
    }));
  }

  // ---------- Head / Context ----------
  function renderHead() {
    const head = document.getElementById('t-head');
    const s = getActive();
    if (!s) { head.innerHTML = ''; return; }
    const ctx = s.context || {};
    let ctxHtml = '';
    if (CFG.contextMode === 'youtube') {
      ctxHtml = ctx.videoId ? `
        <details class="rounded-xl border border-amber-300/20 bg-black/10" ${s.messages.length ? '' : 'open'}>
          <summary class="px-3 py-1.5 text-[11px] font-semibold cursor-pointer flex items-center justify-between gap-2">
            <span class="truncate">🎬 ${esc(ctx.videoTitle || ctx.videoId)} ${ctx.start || ctx.end ? `(${esc(ctx.start || '0:00')} → ${esc(ctx.end || 'hết')})` : ''}</span>
            <span class="${ctx.sent ? 'text-emerald-400' : 'text-amber-400'} flex-none">${ctx.sent ? '✓ AI đã xem' : '⏳ Gửi kèm lượt tới'}</span>
          </summary>
          <div class="p-2 space-y-2">
            <div class="relative w-full max-w-xl mx-auto" style="aspect-ratio:16/9">
              <iframe class="absolute inset-0 w-full h-full rounded-lg" src="https://www.youtube.com/embed/${esc(ctx.videoId)}?rel=0" allowfullscreen loading="lazy"></iframe>
            </div>
            <button id="t-ctx-clear" class="text-[10px] text-rose-400 hover:underline">✕ Gỡ video khỏi buổi này</button>
          </div>
        </details>` : `
        <div class="grid grid-cols-12 gap-1.5">
          <input id="t-yt-url" placeholder="🎬 Dán link YouTube để cùng phân tích & phản biện..." class="field-input col-span-12 sm:col-span-7 px-3 py-1.5 text-xs rounded-lg outline-none">
          <input id="t-yt-start" placeholder="Từ 0:00" class="field-input col-span-4 sm:col-span-2 px-2 py-1.5 text-xs font-mono rounded-lg outline-none">
          <input id="t-yt-end" placeholder="Đến 10:00" class="field-input col-span-4 sm:col-span-2 px-2 py-1.5 text-xs font-mono rounded-lg outline-none">
          <button id="t-yt-attach" class="col-span-4 sm:col-span-1 px-2 py-1.5 text-xs font-bold rounded-lg border border-amber-300/40 bg-amber-300/10 hover:bg-amber-300/20">📎 Gắn</button>
        </div>`;
    } else if (CFG.contextMode === 'book') {
      ctxHtml = `<input id="t-book" value="${esc(ctx.book || '')}" placeholder="📖 Tên sách / chương đang đọc (VD: Thinking, Fast and Slow — Ch.3)" class="field-input w-full px-3 py-1.5 text-xs rounded-lg outline-none">`;
    }

    head.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <span class="ribbon-path flex-none">📅 ${fmtDate(s.date)}</span>
          <input id="t-title" value="${esc(s.title)}" class="bg-transparent font-display font-bold text-sm sm:text-base outline-none border-b border-transparent focus:border-amber-300/50 min-w-0 flex-1">
        </div>
        <div class="flex items-center gap-1.5 flex-none">
          <button id="t-recap" class="px-3 py-1.5 rounded-full text-[11px] font-bold ${s.saved ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : 'btn-scarf'}">${s.saved ? '💾 Đã lưu • Tổng kết lại' : '💾 Lưu & Tổng kết buổi học'}</button>
          <button id="t-export" title="Xuất Markdown" class="px-2.5 py-1.5 rounded-full text-[11px] border border-amber-300/30 hover:bg-amber-300/10">⬇️ MD</button>
          <button id="t-del" title="Xóa buổi" class="px-2 py-1.5 rounded-full text-[11px] text-rose-400 hover:bg-rose-500/15">🗑️</button>
        </div>
      </div>
      ${ctxHtml}
    `;

    document.getElementById('t-title').addEventListener('change', e => {
      s.title = e.target.value.trim() || s.title;
      persist(); renderList();
    });
    document.getElementById('t-recap').addEventListener('click', makeRecap);
    document.getElementById('t-export').addEventListener('click', () => exportSessionMd(s));
    document.getElementById('t-del').addEventListener('click', () => {
      if (!confirm(`Xóa buổi "${s.title}"?`)) return;
      sessions = sessions.filter(x => x.id !== s.id);
      activeId = sessions[0]?.id || '';
      persist();
      if (!sessions.length) newSession(true); else renderAll();
    });
    document.getElementById('t-yt-attach')?.addEventListener('click', () => attachVideo(
      document.getElementById('t-yt-url').value,
      document.getElementById('t-yt-start').value,
      document.getElementById('t-yt-end').value
    ));
    document.getElementById('t-ctx-clear')?.addEventListener('click', () => {
      s.context = { videoId: '', start: '', end: '', sent: false, videoTitle: '' };
      persist(); renderHead(); renderList();
    });
    document.getElementById('t-book')?.addEventListener('change', e => {
      s.context.book = e.target.value.trim();
      persist(); renderList();
    });
  }

  async function attachVideo(url, start, end) {
    const s = getActive();
    const vid = extractYouTubeId(url);
    if (!vid) return toast('⚠️ Link YouTube chưa hợp lệ!');
    if ((start && parseTime(start) === null) || (end && parseTime(end) === null)) return toast('⚠️ Thời gian sai định dạng (VD: 0:00, 12:30).');
    s.context = { videoId: vid, start: (start || '').trim(), end: (end || '').trim(), sent: false, videoTitle: '' };
    persist();
    renderHead();
    toast('📎 Đã gắn video — bấm Gửi để AI xem & mở màn phân tích!');
    try {
      const o = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${vid}&format=json`).then(r => r.json());
      if (o?.title) {
        s.context.videoTitle = o.title;
        if (!s.messages.length) s.title = o.title.slice(0, 80);
        persist(); renderHead(); renderList();
      }
    } catch { /* title optional */ }
  }

  // ---------- Messages ----------
  function renderMessages() {
    const box = document.getElementById('t-messages');
    const s = getActive();
    if (!s) { box.innerHTML = ''; return; }

    const recapHtml = s.recap ? `
      <div class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/35 space-y-1">
        <p class="text-[10px] font-bold uppercase tracking-wider text-emerald-400">💾 Tổng kết buổi học ${fmtDate(s.date)}</p>
        <div class="leading-relaxed">${fmtText(s.recap)}</div>
      </div>` : '';

    if (!s.messages.length) {
      box.innerHTML = recapHtml + `
        <div class="text-center py-8 px-4 space-y-3 max-w-lg mx-auto">
          <img src="../assets/hermit-prince.jpg" alt="Tutor" class="w-20 h-20 rounded-full object-cover mx-auto ring-2 ring-amber-300/50 float-mascot">
          <p class="font-script text-2xl text-amber-400">${esc(CFG.welcomeQuote)}</p>
          <p class="font-display font-bold text-lg">${esc(CFG.welcomeTitle)}</p>
          <div class="text-xs sub-text leading-relaxed">${CFG.welcomeHtml}</div>
        </div>`;
      return;
    }

    box.innerHTML = recapHtml + s.messages.map((m, i) => {
      const isUser = m.role === 'user';
      const time = m.ts ? new Date(m.ts).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';
      const mediaTag = m.media === 'audio' ? '<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-700 mr-1">🎙️ Voice</span>' : '';
      const videoTag = m.video ? '<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-800 mr-1">🎬 + Video</span>' : '';
      return `
        <div class="flex ${isUser ? 'justify-end' : 'justify-start'} gap-2">
          ${isUser ? '' : '<img src="../assets/hermit-prince.jpg" class="w-7 h-7 rounded-full object-cover ring-1 ring-amber-300/50 flex-none mt-1" alt="">'}
          <div class="max-w-[88%] space-y-1">
            <div class="rounded-2xl px-3.5 py-2.5 leading-relaxed ${
              isUser ? 'bg-amber-400 text-indigo-950 rounded-br-sm' : 'bg-slate-500/10 border border-amber-300/20 rounded-bl-sm'
            }">
              ${m.thumb ? `<img src="${m.thumb}" alt="Ảnh" class="max-w-[180px] rounded-lg mb-2 border border-black/10">` : ''}
              ${mediaTag}${videoTag}
              <div>${isUser ? esc(m.text).replace(/\n/g, '<br>') : fmtText(m.text)}</div>
            </div>
            <div class="flex items-center gap-2 px-1 text-[10px] muted-text ${isUser ? 'justify-end' : ''}">
              <span>${time}</span>
              ${!isUser ? `<button data-i="${i}" class="t-speak hover:text-amber-400" title="Nghe đọc">🔊</button>` : ''}
              <button data-i="${i}" class="t-copy hover:text-amber-400" title="Copy">📋</button>
            </div>
          </div>
        </div>`;
    }).join('');

    box.querySelectorAll('.t-speak').forEach(b => b.addEventListener('click', () => speak(s.messages[+b.dataset.i].text)));
    box.querySelectorAll('.t-copy').forEach(b => b.addEventListener('click', () => {
      navigator.clipboard.writeText(s.messages[+b.dataset.i].text).then(() => toast('✓ Đã copy!'));
    }));
    box.scrollTop = box.scrollHeight;
  }

  let _zhAudio = null;
  function speak(text) {
    const synth = window.speechSynthesis;
    if (_zhAudio) { try { _zhAudio.pause(); } catch {} _zhAudio = null; }
    if (synth) synth.cancel();
    let clean = String(text || '').replace(/[#*`✦]/g, '').replace(/\s+/g, ' ').trim();
    let lang = CFG.ttsLang || 'vi-VN';
    if (CFG.ttsMode === 'cjk') {
      const cjk = clean.match(/[\u3400-\u9fff\uff0c\u3002\uff1f\uff01]+/g);
      if (cjk && cjk.length) {
        clean = cjk.join('，').slice(0, 180);
        lang = 'zh-CN';
        const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=zh-CN&q=${encodeURIComponent(clean)}`;
        const a = new Audio();
        a.referrerPolicy = 'no-referrer';
        a.src = url;
        a.playbackRate = 0.94;
        _zhAudio = a;
        a.onended = () => { if (_zhAudio === a) _zhAudio = null; };
        a.onerror = () => {
          if (_zhAudio === a) _zhAudio = null;
          if (!synth) return;
          const u = new SpeechSynthesisUtterance(clean);
          u.lang = 'zh-CN';
          u.rate = 0.85;
          synth.speak(u);
        };
        a.play().catch(() => a.onerror && a.onerror());
        return;
      }
    }
    if (!synth) return;
    const u = new SpeechSynthesisUtterance(clean.slice(0, 1800));
    u.lang = lang;
    const v = synth.getVoices().find(x => x.lang && x.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()) && /natural|neural|online|google/i.test(x.name))
      || synth.getVoices().find(x => x.lang && x.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
    if (v) u.voice = v;
    u.rate = lang === 'zh-CN' ? 0.85 : 1;
    synth.speak(u);
  }

  function renderStarters() {
    const box = document.getElementById('t-starters');
    const items = (CFG.starters || []).map(st => typeof st === 'string' ? { label: st, text: st } : st);
    box.innerHTML = items.map((st, i) =>
      `<button data-i="${i}" class="t-starter px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border border-amber-300/30 bg-amber-300/10 hover:bg-amber-300/20">${esc(st.label)}</button>`
    ).join('');
    box.querySelectorAll('.t-starter').forEach(b => b.addEventListener('click', () => {
      const inp = document.getElementById('t-input');
      inp.value = items[+b.dataset.i].text;
      inp.focus();
    }));
  }

  function renderPending() {
    const box = document.getElementById('t-pending');
    if (!pendingImage) { box.classList.add('hidden'); box.innerHTML = ''; return; }
    box.classList.remove('hidden');
    box.innerHTML = `
      <div class="inline-flex items-center gap-2 p-1.5 pr-2.5 rounded-xl bg-amber-300/10 border border-amber-300/30 text-[11px]">
        <img src="${pendingImage.thumb}" class="w-12 h-12 object-cover rounded-lg" alt="">
        <span class="font-semibold">📸 Ảnh sẽ gửi kèm</span>
        <button id="t-pending-x" class="text-rose-400 font-bold px-1">✕</button>
      </div>`;
    document.getElementById('t-pending-x').addEventListener('click', () => { pendingImage = null; renderPending(); });
  }

  function renderAll() {
    renderList();
    renderHead();
    renderMessages();
    renderPending();
  }

  // ---------- System prompt ----------
  function buildSystemPrompt(s) {
    const ctx = s.context || {};
    let extra = '';
    if (CFG.contextMode === 'youtube' && ctx.videoId) {
      extra += `\nVideo YouTube của buổi học: "${ctx.videoTitle || ctx.videoId}" (https://www.youtube.com/watch?v=${ctx.videoId})${ctx.start || ctx.end ? `, đoạn ${ctx.start || '0:00'} → ${ctx.end || 'hết'}` : ''}. Video chỉ được gửi kèm ở lượt đầu tiên — các lượt sau hãy dựa vào phần tóm tắt bạn đã viết trong lịch sử hội thoại.`;
    }
    if (CFG.contextMode === 'book' && ctx.book) {
      extra += `\nSách / chương đang đọc: "${ctx.book}".`;
    }
    return `${CFG.systemPrompt}

Quy tắc chung của ứng dụng:
- Hôm nay là ${fmtDate(todayIso())}. Buổi học: "${s.title}".${extra}
- Nếu người dùng gửi TIN NHẮN THOẠI: mở đầu câu trả lời bằng đúng 1 dòng "🗣️ **Bạn nói:** \\"...\\"" (chép lại chính xác lời họ nói), rồi mới trả lời.
- Nếu người dùng gửi ẢNH: mở đầu bằng "📸 **Nội dung ảnh:**" và trích/ghi lại văn bản hoặc ý chính nhìn thấy trong ảnh, rồi mới trả lời.
- Trình bày bằng Markdown gọn: tiêu đề ###, **in đậm** ý chính, gạch đầu dòng. Tránh viết dài lê thê; mỗi lượt tối đa khoảng 250–350 chữ trừ khi tóm tắt video/tài liệu lần đầu.
- Luôn kết thúc bằng câu hỏi để người học trả lời tiếp (trừ khi họ yêu cầu dừng).`;
  }

  function buildHistory(s) {
    const out = [];
    s.messages.forEach(m => {
      const role = m.role === 'user' ? 'user' : 'model';
      let text = m.text;
      if (m.role === 'user' && m.media === 'audio') text = `[Người dùng đã gửi tin nhắn thoại]${m.text && !m.text.startsWith('🎙️') ? '\n' + m.text : ''}`;
      if (m.role === 'user' && m.thumb) text = `[Người dùng đã gửi 1 ảnh]\n${text}`;
      const last = out[out.length - 1];
      if (last && last.role === role) last.parts[0].text += `\n\n${text}`;
      else out.push({ role, parts: [{ text }] });
    });
    return out.slice(-18);
  }

  // ---------- Send ----------
  async function send({ audioBlob = null } = {}) {
    if (sending) return;
    const s = getActive() || newSession(true);
    const inp = document.getElementById('t-input');
    let text = (inp.value || '').trim();

    // Auto-detect YouTube link typed into composer
    if (CFG.contextMode === 'youtube' && !s.context.videoId) {
      const vid = extractYouTubeId(text.match(/https?:\/\/\S+/)?.[0] || '');
      if (vid) {
        await attachVideo(`https://www.youtube.com/watch?v=${vid}`, '', '');
        text = text.replace(/https?:\/\/\S+/, '').trim();
      }
    }

    const includeVideo = CFG.contextMode === 'youtube' && s.context.videoId && !s.context.sent;
    if (!text && !audioBlob && !pendingImage && !includeVideo) return;
    if (!getKey()) { openKeyModal(); return toast('Hãy dán Gemini API Key 1 lần nhé!'); }

    if (!text) {
      text = audioBlob ? '🎙️ (Tin nhắn thoại)'
        : pendingImage ? (CFG.imageKickoff || 'Phân tích ảnh này giúp mình.')
        : (CFG.videoKickoff || 'Hãy xem video và bắt đầu nhé.');
    }

    const history = buildHistory(s);
    const parts = [];
    if (includeVideo) {
      const vp = { fileData: { mimeType: 'video/mp4', fileUri: `https://www.youtube.com/watch?v=${s.context.videoId}` } };
      const st = parseTime(s.context.start), en = parseTime(s.context.end);
      const meta = {};
      if (st !== null) meta.startOffset = `${Math.floor(st)}s`;
      if (en !== null) meta.endOffset = `${Math.floor(en)}s`;
      if (Object.keys(meta).length) vp.videoMetadata = meta;
      parts.push(vp);
    }
    if (audioBlob) {
      parts.push({ inlineData: { mimeType: (audioBlob.type || 'audio/webm').split(';')[0], data: await blobToBase64(audioBlob) } });
    }
    const img = pendingImage;
    if (img) parts.push({ inlineData: { mimeType: img.mime, data: img.b64 } });
    parts.push({ text: audioBlob ? `${text === '🎙️ (Tin nhắn thoại)' ? '' : text + '\n'}(Đây là tin nhắn thoại của tôi — hãy nghe và trả lời.)` : text });

    const userMsg = {
      role: 'user',
      text,
      ts: new Date().toISOString(),
      media: audioBlob ? 'audio' : null,
      thumb: img ? img.thumb : null,
      video: includeVideo || false
    };
    s.messages.push(userMsg);
    if (s.messages.length === 1 && !s.context?.videoTitle && text && !text.startsWith('🎙️')) {
      s.title = text.slice(0, 60);
    }
    s.saved = false;
    inp.value = '';
    pendingImage = null;
    persist();
    renderAll();

    const box = document.getElementById('t-messages');
    const typing = document.createElement('div');
    typing.className = 'flex items-center gap-2 text-xs text-amber-400 italic';
    typing.innerHTML = `<img src="../assets/hermit-prince.jpg" class="w-7 h-7 rounded-full object-cover" alt=""><span>${includeVideo ? 'Đang xem video & chuẩn bị lập luận…' : audioBlob ? 'Đang nghe bạn nói…' : 'Đang suy nghĩ…'}</span>`;
    box.appendChild(typing);
    box.scrollTop = box.scrollHeight;

    sending = true;
    const sendBtn = document.getElementById('t-send');
    sendBtn.disabled = true;
    sendBtn.textContent = '…';

    try {
      const { text: reply } = await callGemini({
        systemInstruction: { parts: [{ text: buildSystemPrompt(s) }] },
        contents: [...history, { role: 'user', parts }],
        generationConfig: { temperature: CFG.temperature ?? 0.55 }
      }, includeVideo ? 'Xem video' : audioBlob ? 'Voice' : img ? 'Ảnh' : 'Chat');

      if (includeVideo) s.context.sent = true;
      s.messages.push({ role: 'model', text: reply, ts: new Date().toISOString() });
      persist();
    } catch (err) {
      const msg = err.message === 'NO_KEY' ? 'Chưa có Gemini API Key.' : err.message;
      s.messages.push({ role: 'model', text: `⚠️ **Lỗi:** ${msg}\n\nBạn có thể bấm Gửi lại (nội dung trên vẫn được lưu).`, ts: new Date().toISOString(), error: true });
      persist();
    } finally {
      sending = false;
      sendBtn.disabled = false;
      sendBtn.textContent = 'Gửi';
      typing.remove();
      renderAll();
    }
  }

  // ---------- Voice ----------
  async function toggleRecord() {
    const btn = document.getElementById('t-rec');
    const status = document.getElementById('t-rec-status');
    if (recorder && recorder.state === 'recording') { recorder.stop(); return; }
    if (!navigator.mediaDevices?.getUserMedia) return toast('⚠️ Cần mở bằng https:// để dùng micro.');
    try {
      recStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg']
        .find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
      recChunks = [];
      try { recorder = mime ? new MediaRecorder(recStream, { mimeType: mime, audioBitsPerSecond: 48000 }) : new MediaRecorder(recStream); }
      catch { recorder = new MediaRecorder(recStream); }
      recorder.ondataavailable = e => { if (e.data && e.data.size) recChunks.push(e.data); };
      recorder.onstop = async () => {
        clearInterval(recTimer);
        recStream.getTracks().forEach(t => t.stop());
        btn.textContent = '🎙️';
        btn.className = 'w-10 h-10 rounded-xl border border-rose-300/40 bg-rose-500/10 hover:bg-rose-500/20 text-base';
        status.classList.add('hidden');
        const blob = new Blob(recChunks, { type: (recorder.mimeType || mime || 'audio/webm').split(';')[0] });
        recorder = null;
        if (blob.size < 1500) return toast('Bản ghi quá ngắn — thử lại nhé!');
        if (blob.size > 18 * 1024 * 1024) return toast('⚠️ Ghi âm quá dài (>18MB). Hãy nói ngắn hơn ~5 phút.');
        await send({ audioBlob: blob });
      };
      recorder.start(300);
      recStart = Date.now();
      btn.textContent = '⏹';
      btn.className = 'w-10 h-10 rounded-xl bg-rose-600 text-white text-base animate-pulse';
      status.classList.remove('hidden');
      const tick = () => {
        const sec = Math.floor((Date.now() - recStart) / 1000);
        status.textContent = `🔴 Đang ghi âm ${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')} — bấm ⏹ để gửi (có thể gõ thêm chữ trước khi dừng)`;
      };
      tick();
      recTimer = setInterval(tick, 500);
    } catch (e) {
      toast(e.name === 'NotAllowedError' ? '🔒 Hãy cho phép Micro trên thanh địa chỉ!' : `❌ Mic lỗi: ${e.message}`);
    }
  }

  // ---------- Recap (save by study day) ----------
  async function makeRecap() {
    const s = getActive();
    if (!s || !s.messages.length) return toast('Buổi học chưa có nội dung để tổng kết.');
    if (!getKey()) { openKeyModal(); return; }
    const btn = document.getElementById('t-recap');
    btn.disabled = true;
    btn.textContent = '⏳ Đang tổng kết…';
    const transcript = s.messages.map(m => `${m.role === 'user' ? 'HỌC VIÊN' : 'GIẢNG VIÊN'}: ${m.text}`).join('\n\n').slice(-24000);
    try {
      const { text } = await callGemini({
        contents: [{ role: 'user', parts: [{ text: `${CFG.recapPrompt}\n\nNgày học: ${fmtDate(s.date)}\nChủ đề: ${s.title}\n\nNỘI DUNG BUỔI HỌC:\n${transcript}` }] }],
        generationConfig: { temperature: 0.3 }
      }, 'Tổng kết buổi');
      s.recap = text;
      s.saved = true;
      s.savedAt = new Date().toISOString();
      persist();
      renderAll();
      toast(`💾 Đã lưu & tổng kết buổi ${fmtDate(s.date)}!`);
    } catch (e) {
      toast(`❌ ${e.message === 'NO_KEY' ? 'Chưa có key' : e.message}`);
      renderHead();
    }
  }

  // ---------- Export / Import ----------
  function exportSessionMd(s) {
    const lines = [`# ${s.title}`, `- Ngày học: ${fmtDate(s.date)}`];
    if (s.context?.videoId) lines.push(`- Video: https://www.youtube.com/watch?v=${s.context.videoId}`);
    if (s.context?.book) lines.push(`- Sách: ${s.context.book}`);
    if (s.recap) lines.push('', '## 💾 Tổng kết', s.recap);
    lines.push('', '## Hội thoại');
    s.messages.forEach(m => lines.push('', `### ${m.role === 'user' ? '🙋 Tôi' : '🌹 ' + CFG.tutorName}`, m.text));
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${CFG.id}-${s.date}-${(s.title || 'session').replace(/[^\w\u00C0-\u1EF9]+/g, '-').slice(0, 40)}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function exportAll() {
    const blob = new Blob([JSON.stringify({ version: 1, planet: CFG.id, sessions }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `b612-${CFG.id}-backup-${todayIso()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function importAll(e) {
    const file = e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        const ids = new Set(sessions.map(x => x.id));
        (d.sessions || []).forEach(x => { if (!ids.has(x.id)) sessions.push(x); });
        sessions.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        persist();
        renderAll();
        toast('✓ Đã import!');
      } catch { toast('⚠️ File JSON lỗi.'); }
    };
    r.readAsText(file, 'utf-8');
    e.target.value = '';
  }

  // ---------- Key modal ----------
  function openKeyModal() {
    document.getElementById('t-key-input').value = getKey();
    document.getElementById('t-model').value = getModel();
    document.getElementById('t-key-modal').classList.remove('hidden');
  }
  function updateKeyBtn() {
    document.getElementById('t-key-btn').textContent = getKey() ? '🟢 Key' : '⚙️ Key';
  }

  // ---------- Boot ----------
  function boot() {
    renderShell();
    if (!sessions.length) newSession(true);
    if (!getActive()) activeId = sessions[0].id;
    renderStarters();
    renderAll();
    updateTokenBadge();
    updateKeyBtn();

    document.getElementById('t-new').addEventListener('click', () => newSession());
    document.getElementById('t-search').addEventListener('input', renderList);
    document.getElementById('t-send').addEventListener('click', () => send());
    document.getElementById('t-rec').addEventListener('click', toggleRecord);
    document.getElementById('t-input').addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    });
    document.getElementById('t-img')?.addEventListener('change', async e => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try { pendingImage = await compressImage(f); renderPending(); toast('📸 Đã đính ảnh — gõ thêm câu hỏi hoặc bấm Gửi.'); }
      catch (err) { toast(`❌ ${err.message}`); }
    });
    document.getElementById('t-export-all').addEventListener('click', exportAll);
    document.getElementById('t-import').addEventListener('change', importAll);
    document.getElementById('t-key-btn').addEventListener('click', openKeyModal);
    document.getElementById('t-key-close').addEventListener('click', () => document.getElementById('t-key-modal').classList.add('hidden'));
    document.getElementById('t-key-save').addEventListener('click', () => {
      const k = document.getElementById('t-key-input').value.trim();
      if (k) localStorage.setItem(KEYS.geminiKey, k); else localStorage.removeItem(KEYS.geminiKey);
      localStorage.setItem(KEYS.geminiModel, document.getElementById('t-model').value);
      document.getElementById('t-key-modal').classList.add('hidden');
      updateKeyBtn();
      toast('✓ Đã lưu key!');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
