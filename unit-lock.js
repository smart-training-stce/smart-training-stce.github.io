/* unit-lock.js — فتح الوحدات بالترتيب للمتدرب (عبير، 2 يناير 2027).
 * القاعدة: الوحدة الجاية بتتفتح بعد ما المتدرب يسلّم اختبار الوحدة اللي قبلها (مهما كانت درجته)،
 * أو بعد «علّم إنها خلصت» لو الوحدة ملهاش اختبار. الوحدة الأولى مفتوحة دايمًا.
 * اللي المتدرب بدأه أو خلصه قبل كده بيفضل مفتوح. الأدمن والمدربين مش بيتقفل عليهم حاجة.
 * كمان بيشيل زرار «تحميل البرنامج PDF» من عند المتدرب.
 * بيشتغل من جوه unit-view.js. مش بيكتب أي حاجة في قاعدة البيانات.
 */
(function(){
  'use strict';
  const A = () => window.__stceApi || {};
  const T = (ar, en) => (A().TT ? A().TT(ar, en) : ar);
  const esc = s => (A().escapeHtml ? A().escapeHtml(String(s)) : String(s));
  const loc = v => (A().localized ? A().localized(v, (A().state || {}).lang) : (typeof v === 'string' ? v : ''));
  const CSS_ESC = s => (window.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/"/g, '\\"');

  const isTrainee = () => { const s = A().state || {}; return !!s.traineeProfile; };
  const prog = () => { const a = A(); return a.findProgram ? a.findProgram(a.state.selectedProgramId) : null; };
  const done = (p, m) => ((A().state.progress || {}).completed || []).includes(p.id + ':' + m.id);
  function touched(p, m){
    if(done(p, m)) return true;
    try{ const q = A().stceUnitQuizState ? A().stceUnitQuizState(p, m) : 'none'; if(q !== 'none' && q !== 'study') return true; }catch(e){}
    return false;
  }
  // الوحدة مفتوحة؟
  function isOpen(p, i){
    const mods = p.modules || [];
    if(i <= 0) return true;
    if(touched(p, mods[i])) return true;
    return done(p, mods[i - 1]);
  }
  function lockMsg(p, i){
    return T(`🔒 الوحدة دي بتتفتح بعد ما تخلص اختبار الوحدة ${i}`, `🔒 This unit opens after you finish the test of unit ${i}`);
  }

  const CSS = `
  .module-item.ul-locked{opacity:.55}
  .module-item.ul-locked .uv-n{background:#2a3d66!important;color:#cfd8e6!important;box-shadow:none!important}
  .ul-card{background:#17264a;color:#eef2f8;border-radius:20px;padding:28px 20px;text-align:center;max-width:560px;margin:20px auto;line-height:1.8}
  .ul-card .ic{font-size:54px}
  .ul-card h2{color:#fff;margin:6px 0;font-size:21px}
  .ul-card p{color:#a9b4c8;margin:0 0 16px}
  .ul-card button{border:0;border-radius:14px;min-height:50px;padding:0 20px;background:#E8B94A;color:#1a1300;font:inherit;font-weight:800;cursor:pointer}
  .uv-next.ul-locked{opacity:.6}
  `;
  function addCss(){ if(document.getElementById('ulCss')) return; const s = document.createElement('style'); s.id = 'ulCss'; s.textContent = CSS; document.head.appendChild(s); }

  // خريطة الوحدات: قفل + منع الدخول
  function side(sidebar){
    try{
      if(!isTrainee() || !sidebar) return;
      const p = prog(); if(!p) return;
      addCss();
      const pdf = sidebar.querySelector('#downloadProgramPdfBtn'); if(pdf) pdf.remove();
      const mods = p.modules || [];
      let firstLocked = true;
      sidebar.querySelectorAll('.module-item[data-mid]').forEach(el => {
        const i = mods.findIndex(m => m.id === el.dataset.mid); if(i < 0) return;
        if(isOpen(p, i)) return;
        el.classList.add('ul-locked'); el.setAttribute('aria-disabled', 'true');
        el.dataset.ulMsg = lockMsg(p, i);
        const n = el.querySelector('.uv-n'); if(n) n.textContent = '🔒';
        else { const t = el.querySelector('.title'); if(t && !t.dataset.ul){ t.dataset.ul = 1; t.textContent = '🔒 ' + t.textContent; } }
        let st = el.querySelector('.uv-st');
        if(!st){ st = document.createElement('span'); st.className = 'uv-st'; st.style.cssText = 'display:block;font-size:12px;color:#9fb0c9'; (el.querySelector('.title') || el).after(st); }
        st.textContent = firstLocked ? T(`بتتفتح بعد اختبار الوحدة ${i}`, `Opens after unit ${i} test`) : T('مقفولة', 'Locked');
        firstLocked = false;
      });
      if(!sidebar._ulGuard){
        sidebar._ulGuard = true;
        sidebar.addEventListener('click', e => {
          const it = e.target.closest && e.target.closest('.module-item.ul-locked');
          if(!it || !sidebar.contains(it)) return;
          e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
          alert(it.dataset.ulMsg || T('🔒 الوحدة دي لسه مقفولة', '🔒 This unit is still locked'));
        }, true);
      }
    }catch(e){ console.error('unit-lock side failed', e); }
  }

  // لو المتدرب واقف على وحدة مقفولة: بدل الشرح تظهر رسالة
  function guard(main, sidebar){
    try{
      if(!isTrainee() || !main) return false;
      const a = A(), p = prog(); if(!p) return false;
      const mods = p.modules || [];
      const i = mods.findIndex(m => m.id === a.state.selectedModuleId);
      if(i < 0 || isOpen(p, i)) return false;
      addCss();
      let back = i - 1; while(back > 0 && !isOpen(p, back)) back--;
      const bm = mods[back];
      try{ a.stopAllSpeech && a.stopAllSpeech(); }catch(e){}
      main.innerHTML = `<div class="ul-card"><div class="ic">🔒</div><h2>${T('الوحدة دي لسه مقفولة', 'This unit is still locked')}</h2>
        <p>${T(`خلّص اختبار الوحدة ${i} الأول، وبعدها الوحدة دي هتتفتحلك على طول.`, `Finish the test of unit ${i} first, then this unit opens for you.`)}</p>
        <button type="button" id="ulBack">${a.state.lang === 'en' ? '←' : '→'} ${T('ارجع للوحدة', 'Back to unit')} ${back + 1}: ${esc(loc(bm.title))}</button></div>`;
      main.querySelector('#ulBack').addEventListener('click', () => {
        const it = (sidebar || document).querySelector(`.module-item[data-mid="${CSS_ESC(bm.id)}"]`);
        if(it) it.click(); else { a.state.selectedModuleId = bm.id; a.renderAll(); }
      });
      return true;
    }catch(e){ console.error('unit-lock guard failed', e); return false; }
  }

  // زرار «الوحدة الجاية» في آخر الوحدة
  function after(main){
    try{
      if(!isTrainee() || !main) return;
      const a = A(), p = prog(); if(!p) return;
      const mods = p.modules || [];
      const i = mods.findIndex(m => m.id === a.state.selectedModuleId);
      const nb = main.querySelector('.uv-next'); if(!nb || i < 0 || i + 1 >= mods.length) return;
      if(isOpen(p, i + 1)) return;
      addCss();
      nb.classList.add('ul-locked');
      const sm = nb.querySelector('small');
      if(sm) sm.textContent = '🔒 ' + T('بتتفتح بعد ما تخلص اختبار الوحدة دي', 'Opens after you finish this unit\'s test');
    }catch(e){ console.error('unit-lock after failed', e); }
  }

  window.__stceUnitLock = { side, guard, after, isOpen };
})();
