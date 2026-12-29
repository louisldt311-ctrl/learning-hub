(() => {
  'use strict';

  // Share the EXACT same localStorage keys as english-shadowing-hub (same origin!)
  const KEYS = {
    geminiKey: 'sh_gemini_api_key_v2',
    geminiModel: 'sh_gemini_model_v2',
    usageLog: 'sh_token_usage_v1',
    reports: 'lh_finance_reports_v1'
  };

  const FORMAT_META = {
    mba: {
      label: 'Harvard MBA Deep Dive',
      emoji: '🏛️',
      instruction: `Format: Harvard MBA Deep Dive.
- "summary": BLUF (Bottom-Line Up Front) in 2-3 sharp Vietnamese sentences.
- "sections": include cards for: (1) Luận điểm chính & Cơ chế nhân quả (Cause → Effect), (2) Số liệu / Bằng chứng được nêu (nếu có trích rõ nguồn nước ngoài vs VN), (3) Áp dụng thực tế cho người làm việc & đầu tư hướng tới FIRE tại Việt Nam ("So What?").
- "assumptions": 3-4 hidden assumptions, survivorship biases, or fragile premises.
- "counterArguments": 3 sharp critical challenges / counter-evidence (Bull vs Bear tension).
- "actionItems": 3 concrete steps labeled [ADOPT], [MODIFY], or [REJECT].`
    },
    quick: {
      label: 'Tóm tắt 60 giây',
      emoji: '⚡',
      instruction: `Format: 60-Second Executive Brief.
- "summary": 1-2 punchy headline sentences in Vietnamese.
- "sections": 1 card "5 ý đắt giá nhất" (5 concise bullets), 1 card "Con số & sự kiện nổi bật".
- "assumptions": 2 key caveats / things the video skipped.
- "counterArguments": 2 quick opposite viewpoints to stay balanced.
- "actionItems": 1-2 simple takeaways you can remember today.`
    },
    finfluencer: {
      label: 'Phản biện Finfluencer',
      emoji: '🥊',
      instruction: `Format: Finfluencer Reality Check & Fact-Critique (for high-income FIRE-oriented viewer in Vietnam).
- "summary": Verdict on how credible and balanced the video is (BLUF + clear caveat).
- "sections": (1) Tuyên bố chính của diễn giả (Claims), (2) Phe Bò (Bull Case — khi nào đúng), (3) Phe Gấu (Bear Case — khi nào sụp / mất tiền).
- "assumptions": 3-5 Red Flags (promise of high return, cherry-picking, survivorship bias, US-to-VN mismatch, missing fees/taxes/inflation).
- "counterArguments": 3 tough questions you should ask before acting on this advice.
- "actionItems": 2-3 safe checks (always no named stock/fund buy calls).`
    },
    framework: {
      label: 'Framework & Từ khóa',
      emoji: '📚',
      instruction: `Format: Playbook Framework & Financial Vocabulary.
- "summary": The core mental model taught by the video in 2 sentences.
- "sections": (1) Công thức / Framework cốt lõi (step-by-step), (2) 5 thuật ngữ tài chính quan trọng (English term + easy Vietnamese explanation).
- "assumptions": 2-3 scenarios where this framework breaks down.
- "counterArguments": 2 alternative frameworks or criticisms.
- "actionItems": 3 practical steps marked [ADOPT], [MODIFY], [REJECT].`
    }
  };

  let reports = loadJSON(KEYS.reports, []);
  let selectedFormat = 'mba';
  let activeReportId = reports[0]?.id || '';
  let abortCtrl = null;
  let cancelled = false;
  let clockInt = null;

  function loadJSON(k, fb) {
    try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch { return fb; }
  }
  function saveJSON(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  function getKey() { return (localStorage.getItem(KEYS.geminiKey) || '').trim(); }
  function getModel() { return (localStorage.getItem(KEYS.geminiModel) || 'gemini-3.5-flash-lite').trim(); }
  function esc(s) {
    return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
  function fmtTok(n) {
    if (n >= 1e6) return (n/1e6).toFixed(2)+'M';
    if (n >= 1e3) return (n/1e3).toFixed(1)+'k';
    return String(n || 0);
  }
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('opacity-0', 'translate-y-2');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('opacity-0', 'translate-y-2'), 2600);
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

  function parseTimeStr(str) {
    const c = String(str || '').trim();
    if (!c) return null;
    const p = c.split(':').map(Number);
    if (p.some(Number.isNaN)) return null;
    if (p.length === 3) return p[0]*3600 + p[1]*60 + p[2];
    if (p.length === 2) return p[0]*60 + p[1];
    if (p.length === 1) return p[0];
    return null;
  }

  function updateBadges() {
    const hasKey = Boolean(getKey());
    const btn = document.getElementById('key-btn');
    btn.textContent = hasKey ? '🟢 Key OK' : '⚙️ Cài Key';
    const log = loadJSON(KEYS.usageLog, []);
    const today = new Date().toISOString().slice(0, 10);
    const total = log.filter(r => r.day === today).reduce((a, r) => a + Number(r.totalTokens || 0), 0);
    document.getElementById('tok-badge').textContent = `🪙 ${fmtTok(total)}`;
  }

  function recordUsage(model, meta) {
    const log = loadJSON(KEYS.usageLog, []);
    const day = new Date().toISOString().slice(0, 10);
    const p = Number(meta?.promptTokenCount || 0);
    const o = Number(meta?.candidatesTokenCount || 0);
    log.unshift({
      ts: new Date().toISOString(), day, month: day.slice(0, 7),
      action: `Finance (${FORMAT_META[selectedFormat].label})`,
      model, promptTokens: p, outputTokens: o, totalTokens: Number(meta?.totalTokenCount || p + o)
    });
    saveJSON(KEYS.usageLog, log.slice(0, 200));
    updateBadges();
  }

  window.previewVideo = function (val) {
    const vid = extractYouTubeId(val);
    const box = document.getElementById('f-preview');
    if (vid) {
      document.getElementById('f-vid-id').textContent = vid;
      document.getElementById('f-thumb').src = `https://img.youtube.com/vi/${vid}/mqdefault.jpg`;
      box.classList.remove('hidden');
    } else {
      box.classList.add('hidden');
    }
  };

  window.selectFormat = function (fmt) {
    selectedFormat = fmt;
    Object.keys(FORMAT_META).forEach(k => {
      document.getElementById(`fmt-${k}`).classList.toggle('active', k === fmt);
    });
  };

  window.openKeyModal = function () {
    document.getElementById('k-input').value = getKey();
    document.getElementById('k-model').value = getModel();
    document.getElementById('key-modal').classList.remove('hidden');
  };
  window.closeKeyModal = () => document.getElementById('key-modal').classList.add('hidden');
  window.saveKey = function () {
    const k = document.getElementById('k-input').value.trim();
    const m = document.getElementById('k-model').value;
    if (k) localStorage.setItem(KEYS.geminiKey, k);
    else localStorage.removeItem(KEYS.geminiKey);
    localStorage.setItem(KEYS.geminiModel, m);
    updateBadges();
    closeKeyModal();
    showToast(k ? `✓ Đã lưu Key (${m})` : 'Đã xóa Key.');
  };

  function setStatus(msg, tone = 'info') {
    const el = document.getElementById('f-status');
    el.classList.remove('hidden');
    el.textContent = msg;
    el.className = tone === 'ok'
      ? 'text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
      : tone === 'err'
        ? 'text-xs font-bold px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-200 border border-rose-400/30'
        : 'text-xs font-medium px-3 py-1.5 rounded-xl bg-amber-300/15 text-amber-200 border border-amber-300/30';
  }

  window.cancelAnalysis = function () {
    cancelled = true;
    if (abortCtrl) abortCtrl.abort();
    clearInterval(clockInt);
    document.getElementById('f-cancel-btn').classList.add('hidden');
    setStatus('⏹ Đã hủy.', 'info');
  };

  window.analyzeFinanceVideo = async function (e) {
    e.preventDefault();
    const vid = extractYouTubeId(document.getElementById('f-url').value);
    if (!vid) return setStatus('⚠️ Link YouTube chưa hợp lệ!', 'err');

    const apiKey = getKey();
    if (!apiKey) { openKeyModal(); return showToast('Hãy dán Gemini API Key 1 lần nhé!'); }

    const startStr = document.getElementById('f-start').value.trim();
    const endStr = document.getElementById('f-end').value.trim();
    const startSec = startStr ? parseTimeStr(startStr) : null;
    const endSec = endStr ? parseTimeStr(endStr) : null;
    if ((startStr && startSec === null) || (endStr && endSec === null)) {
      return setStatus('⚠️ Định dạng thời gian sai (VD: 0:00, 10:00).', 'err');
    }
    if (startSec !== null && endSec !== null && endSec <= startSec) {
      return setStatus('⚠️ "Đến phút" phải lớn hơn "Từ phút"!', 'err');
    }

    const focusNote = document.getElementById('f-focus').value.trim();
    const meta = FORMAT_META[selectedFormat];

    const videoPart = {
      fileData: { mimeType: 'video/mp4', fileUri: `https://www.youtube.com/watch?v=${vid}` }
    };
    const videoMetadata = {};
    if (startSec !== null) videoMetadata.startOffset = `${Math.floor(startSec)}s`;
    if (endSec !== null) videoMetadata.endOffset = `${Math.floor(endSec)}s`;
    if (Object.keys(videoMetadata).length) videoPart.videoMetadata = videoMetadata;

    const prompt = `Bạn là chuyên gia phân tích tài chính & phản biện theo tư duy Harvard MBA (ngôn ngữ: Tiếng Việt sắc sảo, dễ hiểu, giữ thuật ngữ tài chính tiếng Anh phổ biến).
Hãy xem/nghe kỹ video YouTube này và phân tích theo yêu cầu:

${meta.instruction}
${focusNote ? `\nCâu hỏi trọng tâm người dùng muốn xoáy sâu: "${focusNote}"` : ''}
Lưu ý pháp lý: Không gọi đích danh mã cổ phiếu/quỹ theo kiểu khuyến nghị mua bán; nếu nêu con số lãi kép chỉ nói là "giả định minh họa"; phân biệt rõ số liệu Mỹ/quốc tế vs thực tế Việt Nam.

Trả về DUY NHẤT JSON hợp lệ theo schema.`;

    const schema = {
      type: 'OBJECT',
      required: ['title', 'channel', 'summary', 'sections', 'assumptions', 'counterArguments', 'actionItems', 'keyTerms'],
      properties: {
        title: { type: 'STRING' },
        channel: { type: 'STRING' },
        summary: { type: 'STRING' },
        sections: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            required: ['heading', 'bullets'],
            properties: {
              heading: { type: 'STRING' },
              bullets: { type: 'ARRAY', items: { type: 'STRING' } }
            }
          }
        },
        assumptions: { type: 'ARRAY', items: { type: 'STRING' } },
        counterArguments: { type: 'ARRAY', items: { type: 'STRING' } },
        actionItems: { type: 'ARRAY', items: { type: 'STRING' } },
        keyTerms: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            required: ['term', 'meaning'],
            properties: { term: { type: 'STRING' }, meaning: { type: 'STRING' } }
          }
        }
      }
    };

    const body = JSON.stringify({
      contents: [{ parts: [videoPart, { text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.25 }
    });

    const candidates = [...new Set([getModel(), 'gemini-3.5-flash-lite', 'gemini-2.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash'])];
    const btn = document.getElementById('f-submit-btn');
    const cBtn = document.getElementById('f-cancel-btn');
    btn.disabled = true;
    cBtn.classList.remove('hidden');
    cancelled = false;
    const t0 = Date.now();
    let label = candidates[0];
    const tick = () => {
      btn.innerHTML = `<span class="spinner"></span><span>${esc(label)} (${Math.floor((Date.now()-t0)/1000)}s)</span>`;
    };
    tick();
    clockInt = setInterval(tick, 1000);
    setStatus(`⏳ Đang xem & phân tích video theo format "${meta.label}"...`, 'info');

    try {
      let data = null, used = '', lastErr = null;
      const tried = [];
      for (let i = 0; i < Math.min(candidates.length, 4) && !cancelled; i++) {
        const m = candidates[i];
        label = m; used = m; tick();
        if (i > 0) setStatus(`🔄 Model trước quá tải — tự chuyển sang ${m}...`, 'info');
        abortCtrl = new AbortController();
        const tid = setTimeout(() => abortCtrl && abortCtrl.abort(), 60000);
        try {
          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal: abortCtrl.signal
          });
          clearTimeout(tid);
          const j = await res.json().catch(() => ({}));
          if (res.ok) { data = j; recordUsage(m, j?.usageMetadata); break; }
          tried.push(`${m}: ${res.status}`);
          lastErr = new Error(j?.error?.message || `HTTP ${res.status}`);
          if (res.status === 401 || res.status === 403) throw lastErr;
        } catch (fe) {
          clearTimeout(tid);
          if (cancelled) return;
          tried.push(`${m}: ${fe.name === 'AbortError' ? 'timeout' : 'err'}`);
          lastErr = new Error(fe.name === 'AbortError' ? 'Quá 60 giây chưa phản hồi' : fe.message);
        }
      }
      if (cancelled) return;
      if (!data) throw new Error(`${lastErr?.message || 'Không lấy được phản hồi.'} [${tried.join(', ')}]`);

      const raw = (data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '')
        .replace(/^```json\s*/i,'').replace(/^```\s*/i,'').replace(/```$/i,'').trim();
      const parsed = JSON.parse(raw);

      const report = {
        id: `fin-${vid}-${Date.now()}`,
        videoId: vid,
        sourceUrl: `https://www.youtube.com/watch?v=${vid}`,
        format: selectedFormat,
        formatLabel: `${meta.emoji} ${meta.label}`,
        createdAt: new Date().toISOString(),
        model: used,
        range: (startStr || endStr) ? `${startStr || '0:00'} → ${endStr || 'hết'}` : 'Toàn bộ',
        data: parsed
      };

      reports.unshift(report);
      saveJSON(KEYS.reports, reports);
      activeReportId = report.id;
      renderLibrary();
      renderReport(report);
      setStatus(`✅ Xong trong ${Math.floor((Date.now()-t0)/1000)}s (${used})!`, 'ok');
      showToast('🎉 Đã tạo xong báo cáo phân tích & phản biện!');
    } catch (err) {
      if (!cancelled) setStatus(`❌ ${err.message}`, 'err');
    } finally {
      clearInterval(clockInt);
      abortCtrl = null;
      btn.disabled = false;
      cBtn.classList.add('hidden');
      btn.innerHTML = `<span>✨ Phân tích & Phản biện ngay</span>`;
    }
  };

  window.renderLibrary = function () {
    const q = (document.getElementById('lib-search').value || '').toLowerCase().trim();
    const list = reports.filter(r =>
      !q || (r.data?.title || '').toLowerCase().includes(q) || (r.formatLabel || '').toLowerCase().includes(q)
    );
    document.getElementById('lib-count').textContent = `(${reports.length})`;
    const box = document.getElementById('lib-list');
    if (!list.length) {
      box.innerHTML = `<p class="text-xs muted-text italic py-4 text-center">Chưa có báo cáo nào.</p>`;
      return;
    }
    box.innerHTML = list.map(r => `
      <button onclick="openReport('${esc(r.id)}')" class="w-full text-left p-3 rounded-xl border transition-all ${
        r.id === activeReportId
          ? 'bg-amber-300/15 border-amber-300/60'
          : 'bg-black/15 border-amber-200/10 hover:border-amber-300/35'
      }">
        <p class="text-[10px] font-bold text-amber-300">${esc(r.formatLabel)} • <span class="muted-text font-normal">${esc(r.range)}</span></p>
        <p class="text-xs font-bold mt-1 line-clamp-2">${esc(r.data?.title || 'Untitled')}</p>
        <p class="text-[10px] muted-text mt-1">${new Date(r.createdAt).toLocaleString('vi-VN')}</p>
      </button>
    `).join('');
  };

  window.openReport = function (id) {
    activeReportId = id;
    const r = reports.find(x => x.id === id);
    if (r) renderReport(r);
    renderLibrary();
  };

  window.deleteReport = function (id) {
    if (!confirm('Xóa báo cáo này?')) return;
    reports = reports.filter(r => r.id !== id);
    saveJSON(KEYS.reports, reports);
    activeReportId = reports[0]?.id || '';
    renderLibrary();
    if (reports[0]) renderReport(reports[0]);
    else {
      document.getElementById('report-view').className = 'lg:col-span-8 glass-panel rounded-2xl p-6 text-center space-y-2';
      document.getElementById('report-view').innerHTML = `<p class="text-4xl">🪐</p><p class="font-display font-bold text-lg">Chưa chọn báo cáo nào</p>`;
    }
  };

  function reportToMarkdown(r) {
    const d = r.data || {};
    const lines = [
      `# ${d.title || 'Finance Video Analysis'}`,
      `- **Format:** ${r.formatLabel} | **Range:** ${r.range}`,
      `- **Kênh:** ${d.channel || '—'} | **Nguồn:** ${r.sourceUrl}`,
      '',
      `## BLUF — Kết luận cốt lõi`,
      d.summary || '',
      ''
    ];
    (d.sections || []).forEach(s => {
      lines.push(`## ${s.heading}`, ...(s.bullets || []).map(b => `- ${b}`), '');
    });
    if ((d.assumptions || []).length) {
      lines.push(`## ⚠️ Giả định ngầm & Red Flags`, ...d.assumptions.map(a => `- ${a}`), '');
    }
    if ((d.counterArguments || []).length) {
      lines.push(`## 🥊 Phản biện đa chiều`, ...d.counterArguments.map(c => `- ${c}`), '');
    }
    if ((d.actionItems || []).length) {
      lines.push(`## ✅ Hành động (So What?)`, ...d.actionItems.map(a => `- ${a}`), '');
    }
    if ((d.keyTerms || []).length) {
      lines.push(`## 📚 Thuật ngữ chính`, ...d.keyTerms.map(t => `- **${t.term}**: ${t.meaning}`), '');
    }
    return lines.join('\n');
  }

  window.copyReportMd = function (id) {
    const r = reports.find(x => x.id === id);
    if (!r) return;
    navigator.clipboard.writeText(reportToMarkdown(r))
      .then(() => showToast('✓ Đã copy Markdown (dán thẳng vào Notion/Obsidian)!'))
      .catch(() => showToast('Không copy được clipboard.'));
  };

  function renderReport(r) {
    const d = r.data || {};
    const el = document.getElementById('report-view');
    el.className = 'lg:col-span-8 glass-panel rounded-2xl p-5 sm:p-6 space-y-5 text-left';
    el.innerHTML = `
      <div class="flex flex-wrap items-start justify-between gap-3 border-b border-amber-300/15 pb-4">
        <div class="space-y-1 min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2 text-[11px]">
            <span class="ribbon-path">${esc(r.formatLabel)}</span>
            <span class="muted-text">${esc(r.channel || '')} • ${esc(r.range)}</span>
          </div>
          <h2 class="font-display text-xl sm:text-2xl font-bold leading-snug">${esc(d.title)}</h2>
        </div>
        <div class="flex items-center gap-1.5 flex-none">
          <button onclick="copyReportMd('${esc(r.id)}')" class="px-3 py-1.5 rounded-full text-[11px] font-bold border border-amber-300/35 hover:bg-amber-300/15">📋 Copy MD</button>
          <a href="${esc(r.sourceUrl)}" target="_blank" rel="noopener" class="px-3 py-1.5 rounded-full text-[11px] font-bold border border-amber-300/35 hover:bg-amber-300/15">▶ YouTube</a>
          <button onclick="deleteReport('${esc(r.id)}')" class="px-2.5 py-1.5 rounded-full text-[11px] text-rose-300 hover:bg-rose-500/20">🗑️</button>
        </div>
      </div>

      <!-- Embedded Video -->
      <div class="video-wrap border border-amber-300/20 shadow-lg">
        <iframe src="https://www.youtube.com/embed/${esc(r.videoId)}?rel=0" allowfullscreen loading="lazy"></iframe>
      </div>

      <!-- BLUF Summary -->
      <div class="p-4 rounded-2xl bg-gradient-to-br from-amber-400/20 to-indigo-500/20 border border-amber-300/35 space-y-1">
        <p class="text-[10px] font-bold uppercase tracking-wider text-amber-300">BLUF • Tóm tắt cốt lõi</p>
        <p class="text-sm sm:text-[15px] leading-relaxed font-semibold">${esc(d.summary)}</p>
      </div>

      <!-- Structured Format Sections -->
      <div class="space-y-3">
        ${(d.sections || []).map(s => `
          <div class="p-4 rounded-2xl bg-black/15 border border-amber-200/15 space-y-2">
            <h3 class="font-display font-bold text-base text-amber-200">${esc(s.heading)}</h3>
            <ul class="space-y-1.5 text-sm sub-text">
              ${(s.bullets || []).map(b => `<li class="flex items-start gap-2"><span class="text-amber-400 mt-0.5 flex-none">✦</span><span>${esc(b)}</span></li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>

      <!-- Assumptions / Red Flags -->
      ${(d.assumptions || []).length ? `
        <div class="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/35 space-y-2">
          <h3 class="font-display font-bold text-base text-amber-300">⚠️ Giả định ngầm & Red Flags</h3>
          <ul class="space-y-1.5 text-sm sub-text">
            ${d.assumptions.map(a => `<li class="flex items-start gap-2"><span class="text-amber-400 flex-none">!</span><span>${esc(a)}</span></li>`).join('')}
          </ul>
        </div>
      ` : ''}

      <!-- Counter Arguments -->
      ${(d.counterArguments || []).length ? `
        <div class="p-4 rounded-2xl bg-rose-500/10 border border-rose-400/35 space-y-2">
          <h3 class="font-display font-bold text-base text-rose-300">🥊 Phản biện đa chiều (Critical Challenge)</h3>
          <ul class="space-y-1.5 text-sm sub-text">
            ${d.counterArguments.map(c => `<li class="flex items-start gap-2"><span class="text-rose-400 flex-none">⇄</span><span>${esc(c)}</span></li>`).join('')}
          </ul>
        </div>
      ` : ''}

      <!-- Action Items -->
      ${(d.actionItems || []).length ? `
        <div class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/35 space-y-2">
          <h3 class="font-display font-bold text-base text-emerald-300">✅ Hành động thực tế ("So What?")</h3>
          <ul class="space-y-1.5 text-sm sub-text">
            ${d.actionItems.map(a => `<li class="flex items-start gap-2"><span class="text-emerald-400 flex-none">▸</span><span>${esc(a)}</span></li>`).join('')}
          </ul>
        </div>
      ` : ''}

      <!-- Key Terms -->
      ${(d.keyTerms || []).length ? `
        <div class="p-4 rounded-2xl bg-black/15 border border-amber-200/15 space-y-2.5">
          <h3 class="font-display font-bold text-base text-amber-200">📚 Thuật ngữ tài chính chính</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            ${d.keyTerms.map(t => `
              <div class="p-2.5 rounded-xl bg-white/5 border border-amber-200/10">
                <strong class="text-amber-300">${esc(t.term)}:</strong> <span class="sub-text">${esc(t.meaning)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;
  }

  window.exportReports = function () {
    const blob = new Blob([JSON.stringify({ version: 1, reports }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `finance-analyst-backup-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  window.importReports = function (e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(reader.result);
        if (Array.isArray(d.reports)) {
          const ids = new Set(reports.map(r => r.id));
          d.reports.forEach(r => { if (!ids.has(r.id)) reports.push(r); });
          saveJSON(KEYS.reports, reports);
          renderLibrary();
          if (reports[0]) openReport(reports[0].id);
          showToast('✓ Đã import báo cáo!');
        }
      } catch { showToast('⚠️ Lỗi file JSON.'); }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  // Boot
  updateBadges();
  renderLibrary();
  if (reports[0]) renderReport(reports[0]);
})();
