/* translation-check.js — «فاحص الترجمة»
 * بيقارن البرنامج العربي بنسخته الإنجليزية ويطلّع تقرير بالمشاكل.
 * بيقرا البيانات بس: مفيش ذكاء اصطناعي، ومفيش أي كتابة أو حفظ.
 * بيتربط بالمنصة بسطرين في index.html: سطر تحميل الملف، وسطر mount في شاشة تعديل البرنامج.
 */
(function(){
  const AR = /[\u0600-\u06FF]/;
  const api = () => window.__stceApi || {};
  const L = (ar, en) => ((api().state || {}).lang === 'en' ? en : ar);
  const esc = s => { const f = api().escapeHtml; return f ? f(String(s)) : String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); };
  const txt = v => typeof v === 'string' ? v : (v && typeof v === 'object' ? (v.en || '') : '');
  const arTitle = v => { const f = api().localized; return f ? (f(v, 'ar') || '') : txt(v); };
  const short = s => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > 70 ? s.slice(0, 70) + '…' : s; };
  const arSnip = s => { s = String(s || ''); const i = s.search(AR); if(i < 0) return ''; return short(s.slice(Math.max(0, i - 15), i + 55)); };

  function check(p){
    const st = api().state || {};
    const t = (st.programs || []).find(x => x.translationOf === p.id);
    if(!t) return null;
    const issues = [];
    const add = (srcIdx, tm, kind, detail, code) => issues.push({ srcIdx, tm, kind, detail, code: code || 'arabic' });
    const byId = new Map();
    (t.modules || []).forEach(tm => { if(tm.sourceUnitId) byId.set(tm.sourceUnitId, tm); });
    const srcIds = new Set();
    (p.modules || []).forEach((m, i) => {
      srcIds.add(m.id);
      const tm = byId.get(m.id);
      if(!tm){ add(i, null, L('وحدة ناقصة', 'Missing unit'), L('الوحدة دي مالهاش نسخة إنجليزية.', 'This unit has no English copy.'), 'missing'); return; }
      if(tm.translationStatus === 'failed') add(i, tm, L('ترجمة فشلت', 'Translation failed'), L('الوحدة لسه بالعربي.', 'Still in Arabic.'), 'failed');
      const title = txt(tm.title), content = txt(tm.content);
      if(!title.trim()) add(i, tm, L('خانة فاضية', 'Empty field'), L('عنوان الوحدة فاضي.', 'Unit title is empty.'), 'empty');
      else if(AR.test(title) && tm.translationStatus !== 'failed') add(i, tm, L('كلام عربي', 'Arabic text'), L('في العنوان: ', 'In title: ') + arSnip(title));
      if(!content.trim()) add(i, tm, L('خانة فاضية', 'Empty field'), L('شرح الوحدة فاضي.', 'Unit content is empty.'), 'empty');
      else if(AR.test(content) && tm.translationStatus !== 'failed') add(i, tm, L('كلام عربي', 'Arabic text'), L('في الشرح: ', 'In content: ') + arSnip(content));
      const sq = m.quiz || [], tq = tm.quiz || [];
      if(sq.length !== tq.length) add(i, tm, L('عدد الأسئلة مختلف', 'Question count differs'), L(`العربي ${sq.length} سؤال، والإنجليزي ${tq.length}.`, `Arabic ${sq.length}, English ${tq.length}.`), 'count');
      if(tm.translationStatus !== 'failed') tq.forEach((q, qi) => {
        const qt = txt(q.question);
        if(!qt.trim()) add(i, tm, L('خانة فاضية', 'Empty field'), L(`سؤال ${qi + 1} فاضي.`, `Question ${qi + 1} is empty.`), 'empty');
        else if(AR.test(qt)) add(i, tm, L('كلام عربي', 'Arabic text'), L(`في سؤال ${qi + 1}: `, `In question ${qi + 1}: `) + arSnip(qt));
        (q.options || []).forEach((o, oi) => {
          const ot = txt(o);
          if(!ot.trim()) add(i, tm, L('خانة فاضية', 'Empty field'), L(`سؤال ${qi + 1}: اختيار ${oi + 1} فاضي.`, `Question ${qi + 1}: option ${oi + 1} is empty.`), 'empty');
          else if(AR.test(ot)) add(i, tm, L('كلام عربي', 'Arabic text'), L(`سؤال ${qi + 1}، اختيار ${oi + 1}: `, `Question ${qi + 1}, option ${oi + 1}: `) + arSnip(ot));
        });
      });
    });
    (t.modules || []).forEach(tm => {
      if(tm.sourceUnitId && !srcIds.has(tm.sourceUnitId)) add(-1, tm, L('وحدة زيادة', 'Extra unit'), L('الوحدة دي في الإنجليزي بس، وأصلها العربي مش موجود.', 'This unit exists only in English; its Arabic source is gone.'), 'extra');
    });
    return { t, issues };
  }

  function openUnit(t, tm){
    const st = api().state; if(!st) return;
    const enBtn = document.querySelector('#langSwitch button[data-lang="en"]');
    if(enBtn && st.lang !== 'en') enBtn.click();
    st.trainerView = 'program';
    st.trainerSelectedProgramId = t.id;
    st.trainerProgramTab = 'content';
    if(tm){ st.trainerSelectedModuleId = tm.id; st.trainerEditingModule = true; }
    else st.trainerEditingModule = false;
    api().renderAll && api().renderAll();
    window.scrollTo(0, 0);
  }

  function render(box, p){
    const r = check(p);
    if(!r){ box.innerHTML = ''; return; }
    if(!r.issues.length){
      box.innerHTML = `<div style="margin-top:8px;padding:10px 12px;border-radius:10px;background:#e8f5ec;color:#2e7d4f;font-weight:700;">${L('✅ الترجمة سليمة: مفيش مشاكل.', '✅ Translation looks good: no problems found.')}</div>`;
      return;
    }
    const rows = r.issues.map((x, k) => {
      const unit = x.srcIdx >= 0 ? `${x.srcIdx + 1}. ${esc(short(arTitle((p.modules[x.srcIdx] || {}).title)))}` : esc(short(txt(x.tm && x.tm.title)));
      const btn = x.tm ? `<button class="btn btn-ghost" type="button" data-k="${k}" style="padding:4px 10px;font-size:13px;white-space:nowrap;">${L('افتح الوحدة', 'Open unit')}</button>` : '';
      return `<div style="display:flex;gap:8px;align-items:flex-start;justify-content:space-between;padding:8px 0;border-top:1px solid var(--border,#e5e0d5);">
        <div style="min-width:0;"><div style="font-weight:700;">${unit}</div>
        <div class="small"><b style="color:#9a3b41;">${esc(x.kind)}</b> · ${esc(x.detail)}</div></div>${btn}</div>`;
    }).join('');
    box.innerHTML = `<div style="margin-top:8px;padding:10px 12px;border-radius:10px;background:#fbf3f3;">
      <div style="font-weight:700;margin-bottom:4px;">${L(`⚠️ لقيت ${r.issues.length} مشكلة في الترجمة:`, `⚠️ Found ${r.issues.length} translation problem(s):`)}</div>${rows}
      ${fixableUnits(p, r).length ? `<div style="margin-top:10px;"><button class="btn" type="button" id="stceTrFixBtn">${L('🛠 صلّح تلقائيًا', '🛠 Fix automatically')}</button>
      <div class="small" id="stceTrFixMsg" style="margin-top:6px;"></div></div>` : ''}</div>`;
    const fb = box.querySelector('#stceTrFixBtn');
    if(fb) fb.addEventListener('click', () => autoFix(box, p, fb));
    box.querySelectorAll('button[data-k]').forEach(b => b.addEventListener('click', () => {
      const x = r.issues[Number(b.dataset.k)]; openUnit(r.t, x.tm);
    }));
  }

  /* ---------- الإصلاح التلقائي ---------- */
  const RETRANS = new Set(['missing', 'failed', 'empty', 'count']);
  // الوحدات اللي ممكن تتصلّح: لكل وحدة عربية فيها مشكلة، نوع الإصلاح (إعادة ترجمة الوحدة، أو ترجمة الكلام العربي الفاضل بس)
  function fixableUnits(p, r){
    const m = new Map();
    r.issues.forEach(x => {
      if(x.srcIdx < 0) return; // وحدة زيادة: مش بتتصلّح تلقائي (مسح)
      const cur = m.get(x.srcIdx) || { srcIdx: x.srcIdx, tm: x.tm, mode: 'arabic' };
      if(RETRANS.has(x.code)) cur.mode = 'retranslate';
      m.set(x.srcIdx, cur);
    });
    return [...m.values()].sort((a, b) => a.srcIdx - b.srcIdx);
  }
  const parseJson = raw => {
    let t = String(raw || '').trim().replace(/^```json/i, '').replace(/^```/, '').replace(/```$/, '').trim();
    try{ return JSON.parse(t); }catch(e){}
    const i = t.indexOf('{'), j = t.lastIndexOf('}');
    if(i >= 0 && j > i) return JSON.parse(t.slice(i, j + 1));
    throw new Error('bad json');
  };
  const FIX_SYSTEM = `You fix English training material that still contains leftover Arabic words or phrases after machine translation.
Rules:
1. Translate ONLY the Arabic parts into accurate professional technical English. Keep every other character exactly as it is (wording, line breaks, markdown such as "## " and "**", numbers, punctuation).
2. If an Arabic term is followed or preceded by its English equivalent in parentheses, e.g. "السبب (Cause)", keep only the English term once, e.g. "Cause".
3. For "quiz": keep the same number of questions and the same number and order of options. Do not change which option is correct.
4. Return ONLY one JSON object with exactly these keys: "title" (string), "content" (string), "quiz" (array of {"question":"...","options":["..."]}). No text outside the JSON.`;
  async function fixArabic(tm){
    const a = api();
    const quiz = (tm.quiz || []).map(q => ({ question: txt(q.question), options: (q.options || []).map(txt) }));
    const raw = await a.callClaude(FIX_SYSTEM, JSON.stringify({ title: txt(tm.title), content: txt(tm.content), quiz }), 8192);
    const it = parseJson(raw);
    const out = {};
    if(typeof it.title === 'string' && it.title.trim()) out.title = it.title;
    if(typeof it.content === 'string' && it.content.trim()) out.content = it.content;
    const aq = Array.isArray(it.quiz) ? it.quiz : [];
    out.quiz = (tm.quiz || []).map((q, i) => {
      const x = aq[i] || {};
      const question = (typeof x.question === 'string' && x.question.trim()) ? x.question : q.question;
      const options = (Array.isArray(x.options) && x.options.length === (q.options || []).length && x.options.every(o => typeof o === 'string' && o.trim())) ? x.options : q.options;
      return { ...q, question, options, correct: q.correct }; // الإجابة الصحيحة دايمًا من الأصل
    });
    return out;
  }
  const isPinned = (t, tm) => { const pins = ((api().state || {}).ttsPins || {})[t.id]; return !!(tm && pins && pins[String(tm.id)]); };
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  async function autoFix(box, p, btn){
    const a = api(), st = a.state || {};
    if(!a.callClaude || !a.savePrograms || !a.translateOneModule){ alert(L('حدّث الصفحة الأول (ملف المنصة قديم).', 'Refresh the page first (old platform file).')); return; }
    if(st.aiBuildInProgress){ alert(L('فيه عملية ذكاء اصطناعي شغالة دلوقتي. استنى لحد ما تخلص.', 'An AI task is running now. Wait until it finishes.')); return; }
    const r = check(p); if(!r) return;
    const units = fixableUnits(p, r);
    if(!units.length) return;
    const pinned = units.filter(u => isPinned(r.t, u.tm));
    if(pinned.length && !confirm(L(`صوت ${pinned.length} وحدة منهم متربط (${pinned.map(u => u.srcIdx + 1).join('، ')}) وهيتلغي ربطه بعد الإصلاح، عشان الصوت القديم فيه نفس الغلط. تكمّل؟`,
      `Audio is linked for ${pinned.length} of these units (${pinned.map(u => u.srcIdx + 1).join(', ')}); it will be unlinked after the fix. Continue?`))) return;
    if(!confirm(L(`هيتصلّح ${units.length} وحدة، وكل وحدة طلب ذكاء اصطناعي واحد من الحد المجاني. سيب الصفحة مفتوحة لحد ما يخلص. تبدأ؟`,
      `${units.length} unit(s) will be fixed, one AI request each. Keep this page open until it finishes. Start?`))) return;
    const msg = box.querySelector('#stceTrFixMsg');
    const say = h => { if(msg) msg.innerHTML = h; };
    btn.disabled = true; st.aiBuildInProgress = true;
    let ok = 0, bad = [];
    try{
      for(let k = 0; k < units.length; k++){
        const u = units[k], m = p.modules[u.srcIdx], t = r.t;
        if(k > 0){ say(L('⏳ استنى شوية قبل الوحدة الجاية (حد الطلبات المجاني)…', '⏳ Waiting a bit before the next unit (free request limit)…')); await sleep(window.__stceTrFixGap != null ? window.__stceTrFixGap : 13000); }
        say(L(`⏳ بصلّح الوحدة ${u.srcIdx + 1} (${k + 1} من ${units.length})…`, `⏳ Fixing unit ${u.srcIdx + 1} (${k + 1} of ${units.length})…`));
        try{
          let cur = (t.modules || []).find(x => x.sourceUnitId === m.id) || null;
          let patch;
          if(u.mode === 'retranslate' || !cur){
            const tr = await a.translateOneModule(m, (t.syllabus || [])[u.srcIdx]);
            patch = { ...tr, id: cur ? cur.id : tr.id, sourceUnitId: m.id, translationStatus: 'completed' };
          }else{
            patch = { ...cur, ...(await fixArabic(cur)) };
          }
          delete patch.lectureScript; delete patch.lectureScriptLang;
          if(cur){
            if(isPinned(t, cur)) await a.ttsPinClear(t.id, cur);
            const i = t.modules.indexOf(cur); t.modules[i] = patch;
          }else{
            t.modules.push(patch);
            const order = new Map(p.modules.map((x, i) => [x.id, i]));
            t.modules.sort((x, y) => (order.has(x.sourceUnitId) ? order.get(x.sourceUnitId) : 1e9) - (order.has(y.sourceUnitId) ? order.get(y.sourceUnitId) : 1e9));
          }
          if(t.translationStatus !== 'in_progress'){
            const allOk = p.modules.every(sm => (t.modules.find(x => x.sourceUnitId === sm.id) || {}).translationStatus === 'completed');
            t.translationStatus = allOk ? 'complete' : 'complete_with_errors';
          }
          await a.savePrograms();
          ok++;
        }catch(e){ console.error('translation auto-fix failed', e); bad.push(u.srcIdx + 1); }
      }
    }finally{ st.aiBuildInProgress = false; btn.disabled = false; }
    const tail = bad.length ? L(` ما قدرتش أصلّح: ${bad.join('، ')} (غالبًا الحد المجاني خلص). جرّب تاني بعدين.`, ` Could not fix: ${bad.join(', ')} (probably the free limit). Try again later.`) : '';
    render(box, p);
    const m2 = document.createElement('div');
    m2.className = 'small'; m2.style.marginTop = '6px';
    m2.innerHTML = `<b>${L(`🛠 اتصلّح ${ok} من ${units.length} وحدة.`, `🛠 Fixed ${ok} of ${units.length} unit(s).`)}</b>${esc(tail)}`;
    box.prepend(m2);
  }

  function mount(p){
    const sum = document.getElementById('stceTrSum');
    if(!sum || !p || !sum.textContent.trim()) return;
    if(document.getElementById('stceTrCheckBtn')) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = `<button class="btn btn-ghost" id="stceTrCheckBtn" type="button" style="margin-top:8px;">${L('🔎 افحص الترجمة', '🔎 Check translation')}</button><div id="stceTrCheckOut"></div>`;
    sum.insertAdjacentElement('afterend', wrap);
    wrap.querySelector('#stceTrCheckBtn').addEventListener('click', () => render(wrap.querySelector('#stceTrCheckOut'), p));
  }

  window.__stceTrCheck = { mount, check };
})();
