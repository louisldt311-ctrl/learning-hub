/* B-612 HSK 1 Online Classroom + Tab Switcher with Tutor 1-1 */
(() => {
  'use strict';

  const PROGRESS_KEY = 'lh_hsk1_progress_v1';
  const LESSONS = window.HSK1_LESSONS || [];

  let activeTab = 'classroom'; // 'classroom' | 'tutor'
  let activeLessonId = LESSONS[0]?.id || '';
  let step = 'vocab'; // 'vocab' | 'grammar' | 'dialogue' | 'quiz'
  let showPinyin = true;
  let showVi = true;
  let slowMode = false;
  let quizSelections = {};
  let quizSubmitted = {};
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
  function getLesson() {
    return LESSONS.find(l => l.id === activeLessonId) || LESSONS[0];
  }
  function completedCount() {
    return LESSONS.filter(l => progress[l.id]?.done).length;
  }

  let currentAudio = null;
  const audioCache = new Map();

  function stopAudio() {
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch {}
      currentAudio = null;
    }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  function buildZhTtsUrl(text) {
    const q = encodeURIComponent(String(text || '').trim().slice(0, 180));
    return `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=zh-CN&q=${q}`;
  }

  function speakZhFallback(text, onDone) {
    const synth = window.speechSynthesis;
    if (!synth) { onDone && onDone(); return; }
    const u = new SpeechSynthesisUtterance(String(text || ''));
    u.lang = 'zh-CN';
    const v = synth.getVoices().find(x => x.lang && x.lang.toLowerCase().startsWith('zh') && /natural|neural|online|google|xiaoxiao|ting-ting/i.test(x.name))
      || synth.getVoices().find(x => x.lang && x.lang.toLowerCase().startsWith('zh'));
    if (v) u.voice = v;
    u.rate = slowMode ? 0.68 : 0.9;
    u.onend = () => { onDone && onDone(); };
    u.onerror = () => { onDone && onDone(); };
    synth.speak(u);
  }

  function resolveLocalAudio(text, preferMale) {
    const map = window.HSK1_AUDIO_MAP || {};
    if (preferMale && map[`M:${text}`]) return map[`M:${text}`];
    return map[text] || null;
  }

  function playZhAudio(text, onDone, preferMale = false) {
    const clean = String(text || '').trim();
    if (!clean) { onDone && onDone(); return; }
    stopAudio();
    const localUrl = resolveLocalAudio(clean, preferMale);
    const url = localUrl || audioCache.get(clean) || buildZhTtsUrl(clean);
    if (!localUrl) audioCache.set(clean, url);
    const a = new Audio();
    if (!localUrl) a.referrerPolicy = 'no-referrer';
    a.src = url;
    a.playbackRate = slowMode ? 0.74 : 1.0;
    currentAudio = a;
    a.onended = () => { if (currentAudio === a) currentAudio = null; onDone && onDone(); };
    a.onerror = () => {
      if (currentAudio === a) currentAudio = null;
      if (localUrl) {
        // Fallback to Google TTS if local MP3 failed
        const fb = new Audio();
        fb.referrerPolicy = 'no-referrer';
        fb.src = buildZhTtsUrl(clean);
        fb.playbackRate = slowMode ? 0.74 : 0.96;
        currentAudio = fb;
        fb.onended = () => { if (currentAudio === fb) currentAudio = null; onDone && onDone(); };
        fb.onerror = () => { if (currentAudio === fb) currentAudio = null; speakZhFallback(clean, onDone); };
        fb.play().catch(() => { if (currentAudio === fb) currentAudio = null; speakZhFallback(clean, onDone); });
      } else {
        speakZhFallback(clean, onDone);
      }
    };
    a.play().catch(() => {
      if (currentAudio === a) currentAudio = null;
      speakZhFallback(clean, onDone);
    });
  }

  function speakZh(text, preferMale = false) {
    playZhAudio(text, null, preferMale);
  }

  function playDialogue(lines) {
    stopAudio();
    let i = 0;
    const next = () => {
      if (i >= lines.length) return;
      const idx = i;
      const line = lines[i++];
      playZhAudio(line.hanzi, () => setTimeout(next, 280), idx % 2 === 1);
    };
    next();
  }

  function setTab(tab) {
    activeTab = tab;
    const classView = document.getElementById('hsk-classroom');
    const tutorView = document.getElementById('tutor-root');
    const bClass = document.getElementById('tab-class');
    const bTutor = document.getElementById('tab-tutor');
    if (classView) classView.classList.toggle('hidden', tab !== 'classroom');
    if (tutorView) tutorView.classList.toggle('hidden', tab !== 'tutor');
    if (bClass) {
      bClass.className = tab === 'classroom'
        ? 'btn-scarf px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap'
        : 'px-4 py-1.5 rounded-full text-xs font-bold border border-amber-300/30 hover:bg-amber-300/10 whitespace-nowrap';
    }
    if (bTutor) {
      bTutor.className = tab === 'tutor'
        ? 'btn-scarf px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap'
        : 'px-4 py-1.5 rounded-full text-xs font-bold border border-amber-300/30 hover:bg-amber-300/10 whitespace-nowrap';
    }
  }

  function jumpToTutorPractice(lesson) {
    setTab('tutor');
    const newBtn = document.getElementById('t-new');
    if (newBtn) newBtn.click();
    setTimeout(() => {
      const titleEl = document.getElementById('t-title');
      if (titleEl) {
        titleEl.value = `HSK1 Bài ${lesson.num}: ${lesson.title}`;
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
    let bar = document.getElementById('zh-mode-bar');
    if (bar) return;
    bar = document.createElement('div');
    bar.id = 'zh-mode-bar';
    bar.className = 'sticky top-0 z-40 topbar backdrop-blur-md';
    bar.innerHTML = `
      <div class="max-w-7xl mx-auto px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
        <a href="../index.html" class="flex items-center gap-2 text-xs font-bold text-amber-400 hover:underline flex-none">
          <img src="../assets/hermit-prince.jpg" alt="Mascot" class="w-7 h-7 rounded-full object-cover ring-1 ring-amber-300/60">
          <span class="hidden sm:inline">← B-612</span>
        </a>
        <div class="flex items-center gap-1.5 overflow-x-auto">
          <button id="tab-class" type="button">🎓 Lớp học HSK 1</button>
          <button id="tab-tutor" type="button">💬 Gia sư AI 1-1</button>
        </div>
        <button onclick="toggleTheme()" id="theme-btn" class="px-2.5 py-1 rounded-full text-xs border border-amber-300/30 bg-amber-300/10 flex-none">📖</button>
      </div>
    `;
    document.body.prepend(bar);
    bar.querySelector('#tab-class').addEventListener('click', () => setTab('classroom'));
    bar.querySelector('#tab-tutor').addEventListener('click', () => setTab('tutor'));

    // Hide duplicate inner header inside tutor-root when running with top mode bar
    const style = document.createElement('style');
    style.textContent = `
      #tutor-root > header { display: none; }
      .hanzi-font { font-family: 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif; }
    `;
    document.head.appendChild(style);
  }

  function renderClassroom() {
    const root = document.getElementById('hsk-classroom');
    if (!root) return;
    const lesson = getLesson();
    if (!lesson) return;
    const done = completedCount();
    const pct = Math.round((done / LESSONS.length) * 100);
    const lDone = Boolean(progress[lesson.id]?.done);

    const stepBtns = [
      ['vocab', '1. Từ vựng'],
      ['grammar', '2. Ngữ pháp'],
      ['dialogue', '3. Hội thoại'],
      ['quiz', '4. Quiz nhanh']
    ].map(([k, label]) => `
      <button data-step="${k}" class="hsk-step px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
        step === k ? 'btn-scarf' : 'border border-amber-300/25 bg-black/10 hover:bg-amber-300/15'
      }">${label}</button>
    `).join('');

    let bodyHtml = '';
    if (step === 'vocab') {
      bodyHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${lesson.vocab.map((v, i) => `
            <div class="rounded-2xl p-4 border border-amber-300/20 bg-black/15 hover:border-amber-300/50 transition-all space-y-1.5">
              <div class="flex items-start justify-between gap-2">
                <span class="hanzi-font text-2xl sm:text-3xl font-bold tracking-wide">${esc(v.hanzi)}</span>
                <button data-say="${esc(v.hanzi)}" class="hsk-say w-9 h-9 rounded-full border border-amber-300/35 bg-amber-300/10 hover:bg-amber-300/25 text-sm flex-none" title="Nghe phát âm">🔊</button>
              </div>
              ${showPinyin ? `<p class="text-xs font-mono font-bold text-amber-300">${esc(v.pinyin)}</p>` : `<p class="text-[11px] muted-text italic">Pinyin đang ẩn</p>`}
              ${showVi ? `<p class="text-sm font-semibold">${esc(v.vi)}</p>` : ''}
              ${v.tip ? `<p class="text-[11px] muted-text leading-snug pt-1 border-t border-amber-300/10">💡 ${esc(v.tip)}</p>` : ''}
            </div>
          `).join('')}
        </div>`;
    } else if (step === 'grammar') {
      bodyHtml = `
        <div class="space-y-4">
          ${lesson.grammar.map((g, i) => `
            <div class="rounded-2xl p-4 sm:p-5 border border-amber-300/25 bg-black/15 space-y-3">
              <div class="flex items-center gap-2">
                <span class="ribbon-path">Mẫu ${i + 1}</span>
                <h3 class="font-display font-bold text-base sm:text-lg">${esc(g.pattern)}</h3>
              </div>
              <p class="text-xs sm:text-sm sub-text leading-relaxed">${esc(g.explain)}</p>
              <div class="space-y-2 pt-1">
                ${g.examples.map(ex => `
                  <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-300/5 border border-amber-300/15">
                    <div class="space-y-0.5 min-w-0">
                      <p class="hanzi-font text-base sm:text-lg font-bold">${esc(ex.hanzi)}</p>
                      ${showPinyin ? `<p class="text-[11px] font-mono text-amber-300">${esc(ex.pinyin)}</p>` : ''}
                      ${showVi ? `<p class="text-xs sub-text">${esc(ex.vi)}</p>` : ''}
                    </div>
                    <button data-say="${esc(ex.hanzi)}" class="hsk-say w-9 h-9 rounded-full border border-amber-300/35 bg-amber-300/10 hover:bg-amber-300/25 text-sm flex-none">🔊</button>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>`;
    } else if (step === 'dialogue') {
      bodyHtml = `
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-2">
            <p class="text-xs sub-text">Nghe từng câu hoặc nghe cả đoạn hội thoại như trên lớp.</p>
            <button id="hsk-play-all" class="btn-scarf px-4 py-1.5 rounded-full text-xs font-bold flex-none">▶️ Nghe cả hội thoại</button>
          </div>
          <div class="space-y-2.5">
            ${lesson.dialogue.map((line, i) => `
              <div class="flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}">
                <div class="max-w-[90%] sm:max-w-[78%] rounded-2xl p-3.5 border ${i % 2 === 0 ? 'border-amber-300/20 bg-black/15 rounded-bl-sm' : 'border-rose-300/30 bg-rose-500/10 rounded-br-sm'} space-y-1">
                  <div class="flex items-center justify-between gap-3">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-amber-300">${esc(line.speaker)}</span>
                    <button data-say="${esc(line.hanzi)}" data-male="${i % 2 === 1 ? '1' : ''}" class="hsk-say text-sm hover:scale-110 transition-transform" title="Nghe câu này">🔊</button>
                  </div>
                  <p class="hanzi-font text-lg font-bold">${esc(line.hanzi)}</p>
                  ${showPinyin ? `<p class="text-xs font-mono text-amber-200">${esc(line.pinyin)}</p>` : ''}
                  ${showVi ? `<p class="text-xs sub-text">${esc(line.vi)}</p>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>`;
    } else if (step === 'quiz') {
      const sel = quizSelections[lesson.id] || {};
      const submitted = Boolean(quizSubmitted[lesson.id]);
      let score = 0;
      if (submitted) lesson.quiz.forEach((q, idx) => { if (sel[idx] === q.answer) score++; });

      bodyHtml = `
        <div class="space-y-4">
          ${lesson.quiz.map((q, idx) => {
            const pick = sel[idx];
            return `
              <div class="rounded-2xl p-4 border border-amber-300/20 bg-black/15 space-y-2.5">
                <p class="text-xs sm:text-sm font-bold">Câu ${idx + 1}. ${esc(q.q)}</p>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  ${q.options.map((opt, oi) => {
                    let cls = 'border-amber-300/20 bg-black/10 hover:bg-amber-300/15';
                    if (submitted) {
                      if (oi === q.answer) cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-200';
                      else if (pick === oi && oi !== q.answer) cls = 'border-rose-400 bg-rose-500/20 text-rose-200';
                    } else if (pick === oi) {
                      cls = 'border-amber-300 bg-amber-300/20';
                    }
                    return `<button data-q="${idx}" data-o="${oi}" class="hsk-opt text-left px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-all ${cls}">${esc(opt)}</button>`;
                  }).join('')}
                </div>
                ${submitted ? `<p class="text-[11px] ${pick === q.answer ? 'text-emerald-300' : 'text-amber-200'}">💡 ${esc(q.explain)}</p>` : ''}
              </div>`;
          }).join('')}
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            ${submitted ? `<span class="text-sm font-bold text-amber-300">Điểm của bạn: ${score}/${lesson.quiz.length} ${score === lesson.quiz.length ? '🎉 Tuyệt vời!' : '— xem lại giải thích nhé!'}</span>` : '<span class="text-xs muted-text">Chọn đáp án rồi bấm Chấm điểm.</span>'}
            <div class="flex gap-2">
              <button id="hsk-grade" class="btn-scarf px-4 py-2 rounded-full text-xs font-bold">${submitted ? '🔄 Chấm lại' : '📝 Chấm điểm'}</button>
              <button id="hsk-done" class="px-4 py-2 rounded-full text-xs font-bold border ${lDone ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300' : 'border-amber-300/40 hover:bg-amber-300/15'}">${lDone ? '✅ Đã hoàn thành' : '✓ Đánh dấu xong bài'}</button>
            </div>
          </div>
        </div>`;
    }

    root.innerHTML = `
      <main class="relative z-10 max-w-7xl w-full mx-auto px-3 sm:px-5 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <!-- Lesson Roadmap Sidebar -->
        <aside class="lg:col-span-3 glass-panel rounded-2xl p-3.5 space-y-3 lg:sticky lg:top-16 lg:max-h-[calc(100dvh-88px)] flex flex-col">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <h2 class="font-display font-bold text-sm">🇨🇳 Lộ trình HSK 1</h2>
              <span class="text-[11px] font-mono font-bold text-amber-300">${done}/${LESSONS.length} (${pct}%)</span>
            </div>
            <div class="h-2 rounded-full bg-black/25 overflow-hidden">
              <div class="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all" style="width:${pct}%"></div>
            </div>
          </div>
          <div class="flex-1 overflow-y-auto space-y-1.5 max-h-60 lg:max-h-none pr-1">
            ${LESSONS.map(l => {
              const isAct = l.id === lesson.id;
              const isDone = Boolean(progress[l.id]?.done);
              return `
                <button data-lid="${l.id}" class="hsk-lesson w-full text-left px-3 py-2 rounded-xl border transition-all flex items-center gap-2.5 ${
                  isAct ? 'bg-amber-300/15 border-amber-300/60' : 'border-transparent hover:bg-amber-300/10'
                }">
                  <span class="text-base flex-none">${isDone ? '✅' : l.emoji}</span>
                  <div class="min-w-0">
                    <p class="text-xs font-bold truncate">Bài ${l.num}: ${esc(l.title)}</p>
                    <p class="text-[10px] muted-text truncate">${esc(l.duration)} • ${l.vocab.length} từ</p>
                  </div>
                </button>`;
            }).join('')}
          </div>
        </aside>

        <!-- Classroom Main Stage -->
        <section class="lg:col-span-9 glass-panel rounded-2xl p-4 sm:p-6 space-y-5">
          <!-- Lesson Header -->
          <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-amber-300/15 pb-4">
            <div class="space-y-1">
              <div class="flex items-center gap-2">
                <span class="ribbon-path">HSK 1 • Bài ${lesson.num}/${LESSONS.length}</span>
                ${lDone ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">✓ Đã học</span>' : ''}
              </div>
              <h1 class="font-display text-2xl sm:text-3xl font-bold">${lesson.emoji} ${esc(lesson.title)}</h1>
              <p class="text-xs sm:text-sm sub-text">${esc(lesson.subtitle)}</p>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 flex-none">
              <button id="tog-pinyin" class="px-2.5 py-1 rounded-full text-[11px] font-bold border ${showPinyin ? 'border-amber-300/60 bg-amber-300/15 text-amber-200' : 'border-amber-300/20 opacity-60'}">Pinyin: ${showPinyin ? 'BẬT' : 'ẨN'}</button>
              <button id="tog-vi" class="px-2.5 py-1 rounded-full text-[11px] font-bold border ${showVi ? 'border-amber-300/60 bg-amber-300/15 text-amber-200' : 'border-amber-300/20 opacity-60'}">Việt: ${showVi ? 'BẬT' : 'ẨN'}</button>
              <button id="tog-slow" class="px-2.5 py-1 rounded-full text-[11px] font-bold border ${slowMode ? 'border-rose-400 bg-rose-500/20 text-rose-200' : 'border-amber-300/20'}">🐢 ${slowMode ? '0.7x' : '1x'}</button>
            </div>
          </div>

          <!-- Step Navigation -->
          <div class="flex items-center gap-2 overflow-x-auto pb-1">${stepBtns}</div>

          <!-- Dynamic Lesson Content -->
          <div class="min-h-[260px]">${bodyHtml}</div>

          <!-- Classroom Footer Navigation & AI Roleplay Bridge -->
          <div class="pt-4 border-t border-amber-300/15 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <button id="hsk-prev" ${lesson.num === 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-full text-xs font-bold border border-amber-300/25 disabled:opacity-35">← Bài trước</button>
              <button id="hsk-next" ${lesson.num === LESSONS.length ? 'disabled' : ''} class="px-3 py-1.5 rounded-full text-xs font-bold border border-amber-300/25 disabled:opacity-35">Bài sau →</button>
            </div>
            <button id="hsk-practice-ai" class="btn-scarf px-4 py-2 rounded-full text-xs font-bold">🎙️ Thực hành nói bài này với Gia sư AI →</button>
          </div>
        </section>
      </main>
    `;

    // Events
    root.querySelectorAll('.hsk-lesson').forEach(b => b.addEventListener('click', () => {
      activeLessonId = b.dataset.lid;
      step = 'vocab';
      renderClassroom();
    }));
    root.querySelectorAll('.hsk-step').forEach(b => b.addEventListener('click', () => {
      step = b.dataset.step;
      renderClassroom();
    }));
    root.querySelectorAll('.hsk-say').forEach(b => b.addEventListener('click', () => speakZh(b.dataset.say, b.dataset.male === '1')));
    root.querySelector('#hsk-play-all')?.addEventListener('click', () => playDialogue(lesson.dialogue));
    root.querySelector('#tog-pinyin').addEventListener('click', () => { showPinyin = !showPinyin; renderClassroom(); });
    root.querySelector('#tog-vi').addEventListener('click', () => { showVi = !showVi; renderClassroom(); });
    root.querySelector('#tog-slow').addEventListener('click', () => { slowMode = !slowMode; renderClassroom(); });
    root.querySelectorAll('.hsk-opt').forEach(b => b.addEventListener('click', () => {
      if (quizSubmitted[lesson.id]) return;
      const qi = Number(b.dataset.q), oi = Number(b.dataset.o);
      quizSelections[lesson.id] = { ...(quizSelections[lesson.id] || {}), [qi]: oi };
      renderClassroom();
    }));
    root.querySelector('#hsk-grade')?.addEventListener('click', () => {
      if (quizSubmitted[lesson.id]) {
        delete quizSubmitted[lesson.id];
        delete quizSelections[lesson.id];
      } else {
        quizSubmitted[lesson.id] = true;
      }
      renderClassroom();
    });
    root.querySelector('#hsk-done')?.addEventListener('click', () => {
      const cur = Boolean(progress[lesson.id]?.done);
      progress[lesson.id] = { done: !cur, date: new Date().toISOString().slice(0, 10) };
      saveProgress();
      renderClassroom();
    });
    root.querySelector('#hsk-prev')?.addEventListener('click', () => {
      const idx = LESSONS.findIndex(l => l.id === lesson.id);
      if (idx > 0) { activeLessonId = LESSONS[idx - 1].id; step = 'vocab'; renderClassroom(); }
    });
    root.querySelector('#hsk-next')?.addEventListener('click', () => {
      const idx = LESSONS.findIndex(l => l.id === lesson.id);
      if (idx < LESSONS.length - 1) { activeLessonId = LESSONS[idx + 1].id; step = 'vocab'; renderClassroom(); }
    });
    root.querySelector('#hsk-practice-ai')?.addEventListener('click', () => jumpToTutorPractice(lesson));
  }

  function boot() {
    renderTabsBar();
    renderClassroom();
    setTab('classroom');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
