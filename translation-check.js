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
    const add = (srcIdx, tm, kind, detail) => issues.push({ srcIdx, tm, kind, detail });
    const byId = new Map();
    (t.modules || []).forEach(tm => { if(tm.sourceUnitId) byId.set(tm.sourceUnitId, tm); });
    const srcIds = new Set();
    (p.modules || []).forEach((m, i) => {
      srcIds.add(m.id);
      const tm = byId.get(m.id);
      if(!tm){ add(i, null, L('وحدة ناقصة', 'Missing unit'), L('الوحدة دي مالهاش نسخة إنجليزية.', 'This unit has no English copy.')); return; }
      if(tm.translationStatus === 'failed') add(i, tm, L('ترجمة فشلت', 'Translation failed'), L('الوحدة لسه بالعربي. دوس «ترجمة البرنامج» تاني عشان تتترجم.', 'Still in Arabic. Press "Translate Program" again.'));
      const title = txt(tm.title), content = txt(tm.content);
      if(!title.trim()) add(i, tm, L('خانة فاضية', 'Empty field'), L('عنوان الوحدة فاضي.', 'Unit title is empty.'));
      else if(AR.test(title) && tm.translationStatus !== 'failed') add(i, tm, L('كلام عربي', 'Arabic text'), L('في العنوان: ', 'In title: ') + arSnip(title));
      if(!content.trim()) add(i, tm, L('خانة فاضية', 'Empty field'), L('شرح الوحدة فاضي.', 'Unit content is empty.'));
      else if(AR.test(content) && tm.translationStatus !== 'failed') add(i, tm, L('كلام عربي', 'Arabic text'), L('في الشرح: ', 'In content: ') + arSnip(content));
      const sq = m.quiz || [], tq = tm.quiz || [];
      if(sq.length !== tq.length) add(i, tm, L('عدد الأسئلة مختلف', 'Question count differs'), L(`العربي ${sq.length} سؤال، والإنجليزي ${tq.length}.`, `Arabic ${sq.length}, English ${tq.length}.`));
      if(tm.translationStatus !== 'failed') tq.forEach((q, qi) => {
        const qt = txt(q.question);
        if(!qt.trim()) add(i, tm, L('خانة فاضية', 'Empty field'), L(`سؤال ${qi + 1} فاضي.`, `Question ${qi + 1} is empty.`));
        else if(AR.test(qt)) add(i, tm, L('كلام عربي', 'Arabic text'), L(`في سؤال ${qi + 1}: `, `In question ${qi + 1}: `) + arSnip(qt));
        (q.options || []).forEach((o, oi) => {
          const ot = txt(o);
          if(!ot.trim()) add(i, tm, L('خانة فاضية', 'Empty field'), L(`سؤال ${qi + 1}: اختيار ${oi + 1} فاضي.`, `Question ${qi + 1}: option ${oi + 1} is empty.`));
          else if(AR.test(ot)) add(i, tm, L('كلام عربي', 'Arabic text'), L(`سؤال ${qi + 1}، اختيار ${oi + 1}: `, `Question ${qi + 1}, option ${oi + 1}: `) + arSnip(ot));
        });
      });
    });
    (t.modules || []).forEach(tm => {
      if(tm.sourceUnitId && !srcIds.has(tm.sourceUnitId)) add(-1, tm, L('وحدة زيادة', 'Extra unit'), L('الوحدة دي في الإنجليزي بس، وأصلها العربي مش موجود.', 'This unit exists only in English; its Arabic source is gone.'));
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
      <div style="font-weight:700;margin-bottom:4px;">${L(`⚠️ لقيت ${r.issues.length} مشكلة في الترجمة:`, `⚠️ Found ${r.issues.length} translation problem(s):`)}</div>${rows}</div>`;
    box.querySelectorAll('button[data-k]').forEach(b => b.addEventListener('click', () => {
      const x = r.issues[Number(b.dataset.k)]; openUnit(r.t, x.tm);
    }));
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
