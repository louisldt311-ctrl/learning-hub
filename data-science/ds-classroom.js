/* B-612 Data Science Day-by-Day Classroom + Tab Switcher with DS Mentor AI */
(() => {
  'use strict';

  const PROGRESS_KEY = 'lh_ds_progress_v1';
  const LESSONS = window.DS_LESSONS || [];

  let activeTab = 'course'; // 'course' | 'mentor'
  let activeId = LESSONS[0]?.id || '';
  let quizSel = {};
  let quizDone = {};
  let progress = loadProgress();

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}'); } catch { return {}; }
  }
  function saveProgress() {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)); } catch {}
  }
  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function mdInline(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 rounded bg-black/20 font-mono text-[11px] text-amber-200">$1</code>');
  }
  function getLesson() { return LESSONS.find(l => l.id === activeId) || LESSONS[0]; }
  function doneCount() { return LESSONS.filter(l => progress[l.id]?.done).length; }

  function setTab(tab) {
    activeTab = tab;
    document.getElementById('ds-classroom')?.classList.toggle('hidden', tab !== 'course');
    document.getElementById('tutor-root')?.classList.toggle('hidden', tab !== 'mentor');
    const b1 = document.getElementById('ds-tab-course');
    const b2 = document.getElementById('ds-tab-mentor');
    if (b1) b1.className = tab === 'course' ? 'btn-scarf px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap' : 'px-4 py-1.5 rounded-full text-xs font-bold border border-amber-300/30 hover:bg-amber-300/10 whitespace-nowrap';
    if (b2) b2.className = tab === 'mentor' ? 'btn-scarf px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap' : 'px-4 py-1.5 rounded-full text-xs font-bold border border-amber-300/30 hover:bg-amber-300/10 whitespace-nowrap';
  }

  function jumpToMentor(lesson) {
    setTab('mentor');
    const newBtn = document.getElementById('t-new');
    if (newBtn) newBtn.click();
    setTimeout(() => {
      const titleEl = document.getElementById('t-title');
      if (titleEl) {
        titleEl.value = `DS Day ${lesson.day}: ${lesson.title}`;
        titleEl.dispatchEvent(new Event('change'));
      }
      const inp = document.getElementById('t-input');
      if (inp) {
        inp.value = lesson.practicePrompt;
        inp.focus();
      }
    }, 60);
  }

  function renderTabsBar() {
    if (document.getElementById('ds-mode-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'ds-mode-bar';
    bar.className = 'sticky top-0 z-40 topbar backdrop-blur-md';
    bar.innerHTML = `
      <div class="max-w-7xl mx-auto px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
        <a href="../index.html" class="flex items-center gap-2 text-xs font-bold text-amber-400 hover:underline flex-none">
          <img src="../assets/hermit-prince.jpg" alt="Mascot" class="w-7 h-7 rounded-full object-cover ring-1 ring-amber-300/60">
          <span class="hidden sm:inline">← B-612</span>
        </a>
        <div class="flex items-center gap-1.5 overflow-x-auto">
          <button id="ds-tab-course" type="button">🧪 Lộ trình 16 ngày</button>
          <button id="ds-tab-mentor" type="button">💬 DS Mentor AI 1-1</button>
        </div>
        <button onclick="toggleTheme()" id="theme-btn" class="px-2.5 py-1 rounded-full text-xs border border-amber-300/30 bg-amber-300/10 flex-none">📖</button>
      </div>
    `;
    document.body.prepend(bar);
    bar.querySelector('#ds-tab-course').addEventListener('click', () => setTab('course'));
    bar.querySelector('#ds-tab-mentor').addEventListener('click', () => setTab('mentor'));
    const st = document.createElement('style');
    st.textContent = '#tutor-root > header { display: none; }';
    document.head.appendChild(st);
  }

  function renderClassroom() {
    const root = document.getElementById('ds-classroom');
    if (!root) return;
    const l = getLesson();
    if (!l) return;
    const done = doneCount();
    const pct = Math.round((done / LESSONS.length) * 100);
    const lDone = Boolean(progress[l.id]?.done);

    // Group lessons by phase
    const phases = [];
    const seen = new Map();
    LESSONS.forEach(item => {
      if (!seen.has(item.phase)) {
        const arr = [];
        seen.set(item.phase, arr);
        phases.push({ name: item.phase, items: arr });
      }
      seen.get(item.phase).push(item);
    });

    const sel = quizSel[l.id] || {};
    const graded = Boolean(quizDone[l.id]);
    let score = 0;
    if (graded) l.quiz.forEach((q, idx) => { if (sel[idx] === q.answer) score++; });

    root.innerHTML = `
      <main class="relative z-10 max-w-7xl w-full mx-auto px-3 sm:px-5 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <!-- Roadmap Sidebar -->
        <aside class="lg:col-span-3 glass-panel rounded-2xl p-3.5 space-y-3 lg:sticky lg:top-16 lg:max-h-[calc(100dvh-88px)] flex flex-col">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <h2 class="font-display font-bold text-sm">🧪 DS cho CRM &amp; Loyalty</h2>
              <span class="text-[11px] font-mono font-bold text-amber-300">${done}/${LESSONS.length} (${pct}%)</span>
            </div>
            <div class="h-2 rounded-full bg-black/25 overflow-hidden">
              <div class="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all" style="width:${pct}%"></div>
            </div>
          </div>
          <div class="flex-1 overflow-y-auto space-y-3 max-h-60 lg:max-h-none pr-1">
            ${phases.map(ph => `
              <div class="space-y-1">
                <p class="text-[10px] font-bold uppercase tracking-wider text-amber-300 px-1">${esc(ph.name)}</p>
                ${ph.items.map(it => {
                  const isAct = it.id === l.id;
                  const isD = Boolean(progress[it.id]?.done);
                  return `
                    <button data-lid="${it.id}" class="ds-lesson w-full text-left px-2.5 py-1.5 rounded-xl border transition-all flex items-center gap-2 ${
                      isAct ? 'bg-amber-300/15 border-amber-300/60' : 'border-transparent hover:bg-amber-300/10'
                    }">
                      <span class="text-sm flex-none">${isD ? '✅' : it.emoji}</span>
                      <div class="min-w-0">
                        <p class="text-[11px] font-bold truncate">Ngày ${it.day}: ${esc(it.title)}</p>
                        <p class="text-[10px] muted-text">${esc(it.duration)}</p>
                      </div>
                    </button>`;
                }).join('')}
              </div>
            `).join('')}
          </div>
        </aside>

        <!-- Main Lesson Stage -->
        <section class="lg:col-span-9 glass-panel rounded-2xl p-4 sm:p-6 space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-amber-300/15 pb-4">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="ribbon-path">Ngày ${l.day}/${LESSONS.length} • ${esc(l.duration)}</span>
                ${lDone ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">✓ Hoàn thành</span>' : ''}
              </div>
              <h1 class="font-display text-2xl sm:text-3xl font-bold">${l.emoji} ${esc(l.title)}</h1>
              <p class="text-xs sm:text-sm sub-text">${esc(l.subtitle)}</p>
            </div>
            <button id="ds-done" class="px-4 py-2 rounded-full text-xs font-bold border flex-none ${lDone ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300' : 'border-amber-300/40 hover:bg-amber-300/15'}">${lDone ? '✅ Đã học xong' : '✓ Đánh dấu xong'}</button>
          </div>

          <!-- Core Lesson -->
          <div class="space-y-3 text-xs sm:text-sm leading-relaxed">
            <h2 class="font-display font-bold text-base text-amber-300">1. Kiến thức cốt lõi</h2>
            <div class="rounded-2xl p-4 border border-amber-300/20 bg-black/15 space-y-2">
              ${l.concept.map(line => `<p>${mdInline(line)}</p>`).join('')}
            </div>
          </div>

          <!-- Formula / Rule of Thumb -->
          <div class="rounded-2xl p-3.5 border border-cyan-400/30 bg-cyan-500/10">
            <p class="text-[10px] font-bold uppercase tracking-wider text-cyan-300 mb-1">📐 Nguyên tắc nhớ nhanh</p>
            <p class="font-mono text-xs sm:text-sm font-semibold">${esc(l.formula)}</p>
          </div>

          <!-- Deliverable & Pitfall -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
            <div class="rounded-2xl p-4 border border-emerald-400/30 bg-emerald-500/10 space-y-1">
              <p class="text-[10px] font-bold uppercase tracking-wider text-emerald-300">📦 Đầu ra bàn giao DS hôm nay</p>
              <p>${mdInline(l.deliverable)}</p>
            </div>
            <div class="rounded-2xl p-4 border border-rose-400/30 bg-rose-500/10 space-y-1">
              <p class="text-[10px] font-bold uppercase tracking-wider text-rose-300">⚠️ Lỗi dễ mắc</p>
              <p>${mdInline(l.pitfall)}</p>
            </div>
          </div>

          <!-- Quick Check Quiz -->
          <div class="space-y-3 pt-1">
            <div class="flex items-center justify-between">
              <h2 class="font-display font-bold text-base text-amber-300">2. Kiểm tra nhanh (2 câu)</h2>
              ${graded ? `<span class="text-xs font-bold text-emerald-300">Điểm: ${score}/${l.quiz.length}</span>` : ''}
            </div>
            <div class="space-y-3">
              ${l.quiz.map((q, qi) => {
                const pick = sel[qi];
                return `
                  <div class="rounded-2xl p-3.5 border border-amber-300/20 bg-black/15 space-y-2">
                    <p class="text-xs sm:text-sm font-bold">Câu ${qi + 1}. ${esc(q.q)}</p>
                    <div class="grid grid-cols-1 gap-1.5">
                      ${q.options.map((opt, oi) => {
                        let cls = 'border-amber-300/20 bg-black/10 hover:bg-amber-300/15';
                        if (graded) {
                          if (oi === q.answer) cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-200';
                          else if (pick === oi) cls = 'border-rose-400 bg-rose-500/20 text-rose-200';
                        } else if (pick === oi) {
                          cls = 'border-amber-300 bg-amber-300/20';
                        }
                        return `<button data-q="${qi}" data-o="${oi}" class="ds-opt text-left px-3 py-2 rounded-xl border text-xs transition-all">${esc(opt)}</button>`.replace('transition-all">', `transition-all ${cls}">`);
                      }).join('')}
                    </div>
                    ${graded ? `<p class="text-[11px] ${pick === q.answer ? 'text-emerald-300' : 'text-amber-200'}">💡 ${esc(q.explain)}</p>` : ''}
                  </div>`;
              }).join('')}
            </div>
            <button id="ds-grade" class="btn-scarf px-4 py-1.5 rounded-full text-xs font-bold">${graded ? '🔄 Làm lại quiz' : '📝 Chấm điểm'}</button>
          </div>

          <!-- Navigation & AI Mentor CTA -->
          <div class="pt-4 border-t border-amber-300/15 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <button id="ds-prev" ${l.day === 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-full text-xs font-bold border border-amber-300/25 disabled:opacity-35">← Ngày trước</button>
              <button id="ds-next" ${l.day === LESSONS.length ? 'disabled' : ''} class="px-3 py-1.5 rounded-full text-xs font-bold border border-amber-300/25 disabled:opacity-35">Ngày sau →</button>
            </div>
            <button id="ds-practice" class="btn-scarf px-4 py-2 rounded-full text-xs font-bold">🎙️ Thực hành bài này với DS Mentor AI →</button>
          </div>
        </section>
      </main>
    `;

    root.querySelectorAll('.ds-lesson').forEach(b => b.addEventListener('click', () => {
      activeId = b.dataset.lid;
      renderClassroom();
    }));
    root.querySelector('#ds-done').addEventListener('click', () => {
      progress[l.id] = { done: !Boolean(progress[l.id]?.done), date: new Date().toISOString().slice(0, 10) };
      saveProgress();
      renderClassroom();
    });
    root.querySelectorAll('.ds-opt').forEach(b => b.addEventListener('click', () => {
      if (quizDone[l.id]) return;
      quizSel[l.id] = { ...(quizSel[l.id] || {}), [Number(b.dataset.q)]: Number(b.dataset.o) };
      renderClassroom();
    }));
    root.querySelector('#ds-grade').addEventListener('click', () => {
      if (quizDone[l.id]) { delete quizDone[l.id]; delete quizSel[l.id]; }
      else quizDone[l.id] = true;
      renderClassroom();
    });
    root.querySelector('#ds-prev').addEventListener('click', () => {
      const idx = LESSONS.findIndex(x => x.id === l.id);
      if (idx > 0) { activeId = LESSONS[idx - 1].id; renderClassroom(); }
    });
    root.querySelector('#ds-next').addEventListener('click', () => {
      const idx = LESSONS.findIndex(x => x.id === l.id);
      if (idx < LESSONS.length - 1) { activeId = LESSONS[idx + 1].id; renderClassroom(); }
    });
    root.querySelector('#ds-practice').addEventListener('click', () => jumpToMentor(l));
  }

  function boot() {
    renderTabsBar();
    renderClassroom();
    setTab('course');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
