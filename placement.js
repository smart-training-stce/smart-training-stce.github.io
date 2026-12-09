/* ============================================================================
   placement.js — «اختبار تقييم المستوى» وقياس أثر التدريب (إضافة 9 ديسمبر 2026)
   ملف منفصل: index.html فيه بس نقط ربط صغيرة بتسأل window.__stcePlacement لو موجود.
   لو الملف ده اتشال أو ما اتحمّلش، المنصة بتشتغل زي ما كانت بالظبط من غير الميزة.
   - المتدرب الجديد أول ما يدخل البرنامج، قبل ما يشوف أي حاجة فيه، بيمتحن اختبار تقييم مستوى
     (15 سؤال عشوائي من بنك أسئلة كل الوحدات، 60 ثانية للسؤال، مرة واحدة، والدرجة بس).
   - المتدرب القديم (دخل البرنامج قبل كده أو ليه نشاط أو اختبارات فيه) مش بيمتحنه.
   - الاختبار النهائي فيه نفس أسئلة تقييم المستوى + أسئلة جديدة، والأثر = درجته في نفس الأسئلة قبل وبعد.
   - المحاولة في examAttempts/{tid}_{pid}_pre (kind: 'pre')، وقواعد Firestore جولة 10.
   ============================================================================ */
window.__stcePlacementInstall = function(api){
  const { state, TT, escapeHtml, i18n, localized, stopAllSpeech, renderAll, latestRequestFor, saveRequests,
          stceAttemptId, stceRunExam, stceLoadAttemptsFor, stceFmtDT, stceSnapQuestion, stceShuffle, STCE_Q_SECONDS } = api;
  const STCE_PRE_COUNT = 15;
  const STCE_PRE_PART = 'pre';
  function stcePrePool(p){ return (p && p.modules || []).reduce((s, m) => s + (m.quiz || []).length, 0); }
  function stcePreAttempt(p, t){ t = t || state.traineeProfile; return t ? (state.myAttempts || {})[stceAttemptId(t.id, p.id, STCE_PRE_PART)] : null; }
  // المتدرب محتاج اختبار تقييم المستوى قبل ما يدخل البرنامج؟
  function stcePreNeeded(p, req){
    const t = state.traineeProfile;
    if(!p || !t || !stcePrePool(p)) return false;          // البرنامج ملوش أسئلة: ما نقفلش المتدرب
    const a = stcePreAttempt(p, t);
    if(a) return a.status !== 'submitted';                 // بدأه: لازم يكمّله / خلّصه: مفتوح
    req = req || latestRequestFor(p.id);
    if(req && req.firstEnteredAt) return false;            // متدرب قديم دخل البرنامج قبل الميزة
    const reg = (state.progressRegistry || {})[t.id] || {};
    if(Object.keys(reg).some(k => k.indexOf(p.id + ':') === 0)) return false;   // ليه نشاط قديم في البرنامج
    if(Object.values(state.myAttempts || {}).some(x => x && x.pid === p.id)) return false; // ليه اختبارات قديمة
    return true;
  }
  // شاشة البداية (من غير أي محتوى من البرنامج)
  function stceRenderPlacement(main, p){
    stopAllSpeech();
    main.className = 'panel';
    const a = stcePreAttempt(p);
    const n = Math.min(STCE_PRE_COUNT, stcePrePool(p));
    main.innerHTML = `<div class="card" style="max-width:640px;margin:0 auto;text-align:center;">
      <div style="font-size:42px;">🧭</div>
      <h2 style="margin:6px 0;">${TT('اختبار تقييم المستوى قبل بداية التدريب', 'Placement test before the training')}</h2>
      <div class="hint" style="font-size:15px;margin-bottom:10px;">${escapeHtml(p.title)}</div>
      <div style="text-align:start;line-height:1.9;">
        ${TT('قبل ما تبدأ البرنامج، هتحل اختبار قصير يقيس مستواك دلوقتي.', 'Before you start the program, you will take a short test that measures your current level.')}<br>
        • ${TT(`${n} سؤال، كل سؤال ليه ${STCE_Q_SECONDS} ثانية، ومن غير رجوع لسؤال عدّى.`, `${n} questions, ${STCE_Q_SECONDS} seconds each, no going back.`)}<br>
        • ${TT('مرة واحدة بس، وبعدها البرنامج كله هيتفتحلك.', 'One attempt only; then the whole program opens for you.')}<br>
        • <b>${TT('الاختبار ده مش هيأثر على نتيجتك النهائية ولا على شهادتك.', 'This test does not affect your final result or your certificate.')}</b> ${TT('ماتقلقش لو مش عارف إجابات كتير، ده طبيعي قبل التدريب.', 'Don’t worry if you don’t know many answers; that is normal before training.')}
      </div>
      <div class="row" style="justify-content:center;gap:8px;margin-top:16px;flex-wrap:wrap;">
        <button class="btn btn-primary" id="stcePreStart">📝 ${a ? TT('كمّل الاختبار', 'Continue the test') : TT('ابدأ الاختبار', 'Start the test')}</button>
        <button class="btn btn-ghost" id="stcePreBack">${i18n('back_to_programs_list')}</button>
      </div></div>`;
    document.getElementById('stcePreStart').addEventListener('click', () => stceRunExam(main, p, STCE_PRE_PART));
    document.getElementById('stcePreBack').addEventListener('click', () => { state.traineeView = 'programs'; renderAll(); });
  }
  // بعد ما يخلّص تقييم المستوى: يبدأ عدّاد مدة البرنامج من دلوقتي
  async function stceAfterPlacement(p){
    try{
      const req = latestRequestFor(p.id);
      if(req && !req.firstEnteredAt){ req.firstEnteredAt = Date.now(); await saveRequests(); }
    }catch(e){ console.warn('firstEnteredAt save failed', e); }
  }
  // الأثر: درجته في نفس أسئلة تقييم المستوى قبل وبعد (جوه الاختبار النهائي)
  function stceImpactOf(pre, fin){
    if(!pre || !fin || pre.status !== 'submitted' || fin.status !== 'submitted') return null;
    const finById = {};
    (fin.questions || []).forEach((q, i) => { finById[q.id] = { q, an: (fin.answers || [])[i] || { c: -1 } }; });
    let n = 0, before = 0, after = 0;
    (pre.questions || []).forEach((q, i) => {
      const f = finById[q.id]; if(!f) return;
      n++;
      const an = (pre.answers || [])[i] || { c: -1 };
      if(an.c === q.correct) before++;
      if(f.an.c === f.q.correct) after++;
    });
    if(!n) return null;
    return { n, before, after, prePct: Math.round(100 * before / n), postPct: Math.round(100 * after / n) };
  }
  function stceImpactHtml(im){
    if(!im) return '';
    const d = im.postPct - im.prePct;
    return `<div class="result-banner good" style="margin-top:10px;background:#eef6ff;color:#16213E;border:1px solid #b9d3f0;">📈 ${TT('مستواك', 'Your level')}: ${TT('كنت', 'was')} <b>${im.prePct}%</b> ${TT('وبقيت', 'now')} <b>${im.postPct}%</b> ${d > 0 ? '⬆ +' + d : (d < 0 ? '⬇ ' + d : '')}
      <div class="hint" style="margin-top:4px;">${TT(`في نفس الـ${im.n} سؤال اللي حليتهم في اختبار تقييم المستوى قبل التدريب.`, `On the same ${im.n} questions from your placement test before the training.`)}</div></div>`;
  }

  /* ---------- المحاضر: بنك الأسئلة بالحلول + أثر التدريب ---------- */
  async function stceOpenBankWithAnswers(p){
    const w = window.open('', '_blank');
    if(!w){ alert(TT('المتصفح منع فتح صفحة جديدة. اسمح بالنوافذ المنبثقة للمنصة.', 'The browser blocked the new page. Allow pop-ups for the platform.')); return; }
    w.document.write('<p style="font-family:sans-serif">⏳ …</p>');
    let atts = [];
    try{ atts = (await stceLoadAttemptsFor({ pid: p.id })).filter(a => a.status === 'submitted'); }catch(e){ console.error(e); }
    const stat = {};
    atts.forEach(a => (a.questions || []).forEach((q, i) => {
      const s = stat[q.id] = stat[q.id] || { n: 0, ok: 0 };
      const an = (a.answers || [])[i] || { c: -1 };
      s.n++; if(an.c === q.correct) s.ok++;
    }));
    const e = s => escapeHtml(s == null ? '' : String(s));
    const dir = state.lang === 'en' ? 'ltr' : 'rtl';
    let body = '', total = 0;
    p.modules.forEach((m, mi) => {
      const qs = m.quiz || [];
      if(!qs.length) return;
      body += `<h2>${mi + 1}. ${e(localized(m.title, state.lang))} <span class="u">(${qs.length} ${TT('سؤال', 'questions')})</span></h2>`;
      qs.forEach((q, qi) => {
        total++;
        const opts = localized(q.options, state.lang) || [];
        const c = Number(q.correct) || 0;
        const s = stat[q.id];
        const rate = s && s.n ? Math.round(100 * s.ok / s.n) : null;
        body += `<div class="q"><div class="qt">${qi + 1}. ${e(localized(q.question, state.lang))}</div>
          <ol>${opts.map((op, oi) => `<li class="${oi === c ? 'ok' : ''}">${e(op)}${oi === c ? ' ✅' : ''}</li>`).join('')}</ol>
          <div class="u">${rate === null ? TT('لسه محدش جاوبه', 'Not answered yet') : TT(`جاوبه صح ${rate}% (${s.ok} من ${s.n})`, `Answered correctly by ${rate}% (${s.ok} of ${s.n})`)}</div></div>`;
      });
    });
    w.document.open();
    w.document.write(`<!doctype html><html lang="${state.lang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${TT('بنك الأسئلة بالحلول', 'Question bank with answers')} - ${e(p.title)}</title>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap" rel="stylesheet">
    <style>body{font-family:'Cairo',sans-serif;color:#16213E;margin:0;padding:16px;background:#fff}h1{font-size:22px;margin:0 0 4px}h2{font-size:17px;margin:18px 0 6px;border-bottom:2px solid #E8B94A;padding-bottom:4px}
    .q{border:1px solid #e3e8ef;border-radius:8px;padding:8px 10px;margin:6px 0;break-inside:avoid}.qt{font-weight:700}ol{margin:4px 0;padding-inline-start:22px}li.ok{color:#1d5b26;font-weight:700}
    .u{color:#6b7a90;font-size:12px}.bar{display:flex;gap:8px;margin:0 0 12px}.bar button{font-family:inherit;padding:8px 14px;border-radius:8px;border:1px solid #16213E;background:#16213E;color:#fff;cursor:pointer}
    @media print{.bar{display:none}body{padding:0}}</style></head><body>
    <div class="bar"><button onclick="window.print()">🖨️ ${TT('طباعة / حفظ PDF', 'Print / Save as PDF')}</button></div>
    <h1>${TT('بنك الأسئلة بالحلول', 'Question bank with answers')}</h1>
    <div class="u">${e(p.title)} · ${total} ${TT('سؤال', 'questions')} · ${TT('للمحاضر بس، ماتبعتوش للمتدربين.', 'For lecturers only; do not share with trainees.')}</div>
    ${body || `<p>${TT('البرنامج ده مفيهوش أسئلة لسه.', 'This program has no questions yet.')}</p>`}
    <p class="u" style="margin-top:14px;">${TT('اتطلع', 'Generated')}: ${stceFmtDT(Date.now())}</p></body></html>`);
    w.document.close();
  }
  async function stceImpactRows(p){
    const atts = await stceLoadAttemptsFor({ pid: p.id });
    const byT = {};
    atts.forEach(a => { (byT[a.tid] = byT[a.tid] || {})[a.part] = a; });
    const rows = [];
    Object.keys(byT).forEach(tid => {
      const im = stceImpactOf(byT[tid][STCE_PRE_PART], byT[tid].final);
      const pre = byT[tid][STCE_PRE_PART];
      if(!pre || pre.status !== 'submitted') return;
      const t = (state.traineeProfiles || []).find(x => x.id === tid) || {};
      rows.push({ t, name: t.name || pre.name || '', pre, im, fin: byT[tid].final });
    });
    return rows;
  }
  async function stceRenderImpact(p, box){
    box.innerHTML = `<div class="hint">⏳ ${TT('بنحسب…', 'Calculating…')}</div>`;
    let rows = [];
    try{ rows = await stceImpactRows(p); }catch(e){ console.error(e); box.innerHTML = `<div class="hint" style="color:#b3261e;">${i18n('err_generic_retry')}</div>`; return; }
    const done = rows.filter(r => r.im);
    const avg = k => done.length ? Math.round(done.reduce((s, r) => s + r.im[k], 0) / done.length) : 0;
    const preAvgAll = rows.length ? Math.round(rows.reduce((s, r) => s + (r.pre.pct || 0), 0) / rows.length) : 0;
    // أضعف الوحدات قبل التدريب (من إجابات تقييم المستوى)
    const units = {};
    rows.forEach(r => (r.pre.questions || []).forEach((q, i) => { const u = units[q.unit] = units[q.unit] || { n: 0, ok: 0 }; u.n++; if(((r.pre.answers || [])[i] || {}).c === q.correct) u.ok++; }));
    const weak = Object.keys(units).map(k => ({ k, pct: Math.round(100 * units[k].ok / units[k].n), n: units[k].n })).filter(x => x.n >= 2).sort((a, b) => a.pct - b.pct).slice(0, 3);
    box.innerHTML = `<div style="border:1px solid #e3e8ef;border-radius:10px;padding:10px;margin-top:8px;">
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <div style="flex:1;min-width:120px;"><div class="hint">${TT('حلّوا تقييم المستوى', 'Took the placement test')}</div><div style="font-size:22px;font-weight:800;">${rows.length}</div><div class="hint">${TT('متوسطهم', 'Average')}: ${preAvgAll}%</div></div>
        <div style="flex:1;min-width:120px;"><div class="hint">${TT('خلّصوا النهائي كمان', 'Also finished the final')}</div><div style="font-size:22px;font-weight:800;">${done.length}</div></div>
        <div style="flex:1;min-width:160px;"><div class="hint">${TT('قبل ← بعد (نفس الأسئلة)', 'Before → after (same questions)')}</div><div style="font-size:22px;font-weight:800;">${done.length ? avg('prePct') + '% ← ' + avg('postPct') + '%' : '—'}</div>${done.length ? `<div class="hint">${TT('متوسط التحسن', 'Average gain')}: ${avg('postPct') - avg('prePct') >= 0 ? '+' : ''}${avg('postPct') - avg('prePct')} ${TT('نقطة', 'points')}</div>` : ''}</div>
      </div>
      ${weak.length ? `<div class="hint" style="margin-top:8px;">${TT('أضعف الوحدات قبل التدريب', 'Weakest units before training')}: ${weak.map(w => escapeHtml(w.k) + ' (' + w.pct + '%)').join(' · ')}</div>` : ''}
      ${rows.length ? `<button class="btn btn-ghost" type="button" id="stceImpactCsv" style="margin-top:8px;">📊 ${TT('تحميل الأرقام (Excel)', 'Download figures (Excel)')}</button>` : `<div class="hint" style="margin-top:6px;">${TT('لسه محدش حل اختبار تقييم المستوى في البرنامج ده.', 'Nobody has taken the placement test in this program yet.')}</div>`}
    </div>`;
    const b = document.getElementById('stceImpactCsv');
    if(b) b.addEventListener('click', () => {
      const out = [[TT('الاسم', 'Name'), TT('الجهة', 'Organization'), TT('الرقم القومي', 'National ID'), TT('التليفون', 'Phone'), TT('تقييم المستوى %', 'Placement %'), TT('النهائي %', 'Final %'), TT('نفس الأسئلة قبل %', 'Same questions before %'), TT('نفس الأسئلة بعد %', 'Same questions after %'), TT('التحسن (نقطة)', 'Gain (points)')]];
      rows.forEach(r => out.push([r.name, r.t.org || '', r.t.nationalId || '', r.t.phone || '', r.pre.pct, r.fin && r.fin.status === 'submitted' ? r.fin.pct : '', r.im ? r.im.prePct : '', r.im ? r.im.postPct : '', r.im ? r.im.postPct - r.im.prePct : '']));
      const csv = '﻿' + out.map(r => r.map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
      const aEl = document.createElement('a'); aEl.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); aEl.download = `${TT('أثر التدريب', 'Training impact')} - ${p.title}.csv`;
      document.body.appendChild(aEl); aEl.click(); setTimeout(() => { URL.revokeObjectURL(aEl.href); aEl.remove(); }, 1000);
    });
  }
  // جدول أسئلة محاولة (للتقرير)
  function stceAttemptRowsHtml(a){
    const e = s => escapeHtml(s == null ? '' : String(s));
    return (a.questions || []).map((q, i) => {
      const an = (a.answers || [])[i] || { c: -1 };
      const ok = an.c === q.correct;
      return `<tr><td>${i + 1}</td><td>${e(q.q)}<div class="u">${e(q.unit)}</div></td><td>${an.c === -1 ? (an.to ? '⏱️ ' + TT('انتهى الوقت من غير إجابة', 'Time ran out') : TT('من غير إجابة', 'No answer')) : e(q.options[an.c])}</td><td>${e(q.options[q.correct])}</td><td class="${ok ? 'ok' : 'no'}">${ok ? 1 : 0} ${TT('من', '/')} 1 ${ok ? '✅' : '❌'}</td></tr>`;
    }).join('');
  }

  // ---- نقط الربط اللي index.html بيستخدمها ----
  function buildPre(p){
    const pool = [];
    p.modules.forEach((m, mi) => (m.quiz || []).forEach(q => pool.push(stceSnapQuestion(q, m, mi))));
    return stceShuffle(pool).slice(0, Math.min(STCE_PRE_COUNT, pool.length));
  }
  // أسئلة تقييم المستوى بتاعة المتدرب اللي لازم تدخل في النهائي
  function finalPreQs(p, pool){
    const pre = Object.values(state.myAttempts || {}).find(a => a && a.pid === p.id && a.part === STCE_PRE_PART && a.status === 'submitted');
    if(!pre) return [];
    const ids = new Set((pre.questions || []).map(q => q.id));
    return pool.filter(q => ids.has(q.id));
  }
  // بعد ما يسلّم تقييم المستوى: يبدأ عدّاد المدة، ويشوف درجته بس
  async function after(p, main, a){
    await stceAfterPlacement(p);
    const pct = a.total ? Math.round(100 * a.score / a.total) : 0;
    main.innerHTML = `<div class="card" style="max-width:640px;margin:0 auto;text-align:center;">
      <h2 style="margin-top:0;">${escapeHtml(a.partTitle || '')}</h2>
      <div class="result-banner good">${TT('درجتك قبل التدريب', 'Your score before the training')}: ${a.score} ${TT('من', 'of')} ${a.total} (${pct}%)</div>
      <div class="hint" style="margin:10px 0;">${TT('الدرجة دي مش هتأثر على نتيجتك النهائية. هنقارنها بمستواك في آخر البرنامج عشان تشوف اتعلمت قد إيه.', 'This score does not affect your final result. We will compare it with your level at the end of the program so you can see how much you learned.')}</div>
      <button class="btn btn-primary" id="stceResBack">▶️ ${TT('ابدأ البرنامج', 'Start the program')}</button></div>`;
    document.getElementById('stceResBack').addEventListener('click', () => {
      state.selectedProgramId = p.id;
      if(!state.selectedModuleId || !p.modules.some(m => m.id === state.selectedModuleId)) state.selectedModuleId = p.modules[0] ? p.modules[0].id : null;
      state.traineeView = 'program'; renderAll();
    });
  }
  function impactHtml(p, fin){ return stceImpactHtml(stceImpactOf(stcePreAttempt(p), fin)); }
  function cardLine(p, fin){
    const im = stceImpactOf(stcePreAttempt(p), fin);
    return im ? `<div class="hint" style="margin:4px 0;">📈 ${TT('مستواك', 'Your level')}: ${TT('كنت', 'was')} ${im.prePct}% ${TT('وبقيت', 'now')} ${im.postPct}%</div>` : '';
  }
  function reportHtml(atts, fin){
    const preA = atts.find(a => a.part === STCE_PRE_PART);
    const preIm = stceImpactOf(preA, fin);
    return `<h2>${TT('اختبار تقييم المستوى (قبل التدريب)', 'Placement test (before the training)')}</h2>
  ${preA && preA.status === 'submitted' ? `<p><b>${TT('التاريخ', 'Date')}:</b> ${stceFmtDT(preA.submittedAt)} · <b>${TT('الدرجة', 'Score')}:</b> ${preA.score} ${TT('من', 'of')} ${preA.total} (${preA.pct}%) <span class="u">${TT('(مش بيدخل في النتيجة النهائية)', '(not part of the final result)')}</span></p>
  <table><tr><th>#</th><th>${TT('السؤال', 'Question')}</th><th>${TT('إجابة المتدرب', 'Trainee answer')}</th><th>${TT('الإجابة الصح', 'Correct answer')}</th><th>${TT('الدرجة', 'Score')}</th></tr>${stceAttemptRowsHtml(preA)}</table>
  ${preIm ? `<p class="tot" style="padding:6px;">📈 ${TT('أثر التدريب', 'Training impact')}: ${TT(`في نفس الـ${preIm.n} سؤال، كان ${preIm.prePct}% وبقى ${preIm.postPct}% في الاختبار النهائي`, `on the same ${preIm.n} questions: ${preIm.prePct}% before, ${preIm.postPct}% in the final exam`)} (${preIm.postPct - preIm.prePct >= 0 ? '+' : ''}${preIm.postPct - preIm.prePct}).</p>` : ''}`
  : `<p>${preA ? TT('الاختبار لسه ما اتسلّمش.', 'Not submitted yet.') : TT('المتدرب ما حلّش اختبار تقييم المستوى (متدرب قديم أو البرنامج ماكانش فيه أسئلة وقتها).', 'The trainee did not take the placement test (an earlier trainee, or the program had no questions then).')}</p>`}`;
  }
  function bankButtonsHtml(){
    return `<button class="btn btn-ghost" id="stceBankAnswers" type="button">📖 ${TT('بنك الأسئلة بالحلول', 'Question bank with answers')}</button>
      <button class="btn btn-ghost" id="stceImpactBtn" type="button">📈 ${TT('أثر التدريب', 'Training impact')}</button>`;
  }
  function wireBank(p){
    const b = document.getElementById('stceBankAnswers'), i = document.getElementById('stceImpactBtn');
    if(!b || !i) return;
    const row = i.parentNode; let box = document.getElementById('stceImpactBox');
    if(!box){ box = document.createElement('div'); box.id = 'stceImpactBox'; row.insertAdjacentElement('afterend', box); }
    b.addEventListener('click', () => stceOpenBankWithAnswers(p));
    i.addEventListener('click', () => stceRenderImpact(p, box));
  }
  function reopenMsg(){ return TT('اتمسحت محاولة تقييم المستوى. لو المتدرب ما كانش دخل البرنامج، هيمتحنه تاني أول ما يدخل. ولو كان دخل، مش هيتطلب منه تاني.', 'The placement attempt was deleted. If the trainee had not entered the program yet, they will take it again on entry; otherwise it will not be required again.'); }
  return { needed: stcePreNeeded, render: stceRenderPlacement, buildPre, finalPreQs, after, impactHtml, cardLine, reportHtml, bankButtonsHtml, wireBank, reopenMsg, title: () => TT('اختبار تقييم المستوى', 'Placement test') };
};
// لو المنصة كانت جهزت قبل الملف ده
if(window.__stceApi && !window.__stcePlacement) window.__stcePlacement = window.__stcePlacementInstall(window.__stceApi);
