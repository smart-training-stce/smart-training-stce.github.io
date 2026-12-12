/* ============================================================================
   notifications.js — «جرس إشعارات المتدرب» (إضافة 12 ديسمبر 2026)
   ملف منفصل: index.html فيه بس سطر تحميل الملف، وسطر في renderAll بيقول للجرس يتحدّث.
   لو الملف ده اتشال، المنصة بتشتغل زي ما هي بالظبط.
   - بيقرا البيانات اللي متحمّلة أصلًا عند المتدرب (الاشتراكات، الاختبارات المبعوتة،
     ميعاد النهائي، الشهادة)، فمفيش أي قراءات زيادة من Firebase ولا قواعد جديدة.
   - «اللي المتدرب شافه» بيتحفظ على جهازه (localStorage)، والحساب مربوط بالجهاز أصلًا.
   ============================================================================ */
(function(){
  const api = () => window.__stceApi;
  const LS = k => { try{ return JSON.parse(localStorage.getItem(k) || 'null'); }catch(e){ return null; } };
  const LSset = (k, v) => { try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
  let btn = null, panel = null, toastShown = {};

  function css(){
    if(document.getElementById('stceNotifCss')) return;
    const s = document.createElement('style'); s.id = 'stceNotifCss';
    s.textContent = `
    #stceBell{position:relative;margin-inline-start:6px;padding:6px 12px;font-size:18px;line-height:1}
    #stceBell .n{position:absolute;top:-4px;inset-inline-end:-4px;min-width:20px;height:20px;border-radius:10px;background:#d93025;color:#fff;font:700 12px/20px Cairo,sans-serif;padding:0 5px;text-align:center}
    #stceNotifPanel{position:fixed;top:64px;inset-inline-end:12px;width:min(380px,calc(100vw - 24px));max-height:70vh;overflow:auto;background:#fff;color:#16213E;border-radius:14px;box-shadow:0 12px 34px rgba(0,0,0,.25);z-index:9999;border:1px solid #e3e8ef}
    #stceNotifPanel h3{margin:0;padding:12px 14px 4px;font-size:17px}
    #stceNotifPanel .hint0{padding:0 14px 8px;color:#6b7a90;font-size:13px;border-bottom:1px solid #eef1f6}
    #stceNotifPanel .it{display:flex;gap:10px;padding:10px 14px;border-bottom:1px solid #eef1f6;align-items:flex-start}
    #stceNotifPanel .it.new{background:#fff8e6}
    #stceNotifPanel .ic{font-size:20px;line-height:1.3}
    #stceNotifPanel .tx{flex:1;font-size:14px;line-height:1.6}
    #stceNotifPanel .d{color:#6b7a90;font-size:12px}
    #stceNotifPanel .go{margin-top:6px;padding:6px 12px;font-size:13px}
    #stceNotifPanel .empty{padding:18px 14px;color:#6b7a90;text-align:center}
    #stceNotifToast{position:fixed;bottom:84px;left:50%;transform:translateX(-50%);background:#16213E;color:#fff;padding:10px 16px;border-radius:12px;z-index:9999;font:600 14px Cairo,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3);max-width:calc(100vw - 32px);cursor:pointer}
    `;
    document.head.appendChild(s);
  }

  function items(){
    const A = api(); if(!A) return [];
    const { state, TT, localized, stceAttemptId } = A;
    const t = state.traineeProfile; if(!t) return [];
    const out = [];
    const prog = pid => (state.programs || []).find(p => p.id === pid);
    const att = id => (state.myAttempts || {})[id];
    const done = id => { const a = att(id); return a && a.status === 'submitted'; };
    // 1،2: الاشتراكات
    (state.requests || []).filter(r => r.traineeId === t.id).forEach(r => {
      const p = prog(r.programId); if(!p) return;
      if(r.status === 'approved') out.push({ id: 'sub-ok-' + r.id, at: r.approvedAt || r.at || 0, ic: '✅',
        tx: TT(`اشتراكك في «${p.title}» اتقبل.`, `Your enrollment in “${p.title}” was approved.`), go: TT('ادخل البرنامج', 'Enter the program'), act: { k: 'enter', pid: p.id } });
      if(r.status === 'rejected') out.push({ id: 'sub-no-' + r.id + '-' + (r.reviewedAt || 0), at: r.reviewedAt || r.at || 0, ic: '❌',
        tx: TT(`طلب اشتراكك في «${p.title}» اترفض.`, `Your enrollment request for “${p.title}” was rejected.`) + (r.rejectReason ? ' ' + TT('السبب: ', 'Reason: ') + r.rejectReason : ''), go: TT('شوف التفاصيل', 'See details'), act: { k: 'list', pid: p.id } });
    });
    // 3،4: الاختبارات
    const ex = t.exams || {};
    Object.keys(ex).forEach(key => {
      const i = key.indexOf(':'); const pid = key.slice(0, i), part = key.slice(i + 1);
      const p = prog(pid); if(!p || part === 'pre') return;
      const v = ex[key] || {};
      if(part === 'final'){
        if(done(stceAttemptId(t.id, pid, 'final')) || !v.opensAt) return;
        const when = A.stceFmtDT(v.opensAt);
        out.push({ id: 'fin-' + pid + '-' + v.opensAt, at: v.at || v.opensAt, ic: '📅',
          tx: TT(`ميعاد الاختبار النهائي في «${p.title}»: ${when}.`, `Final exam for “${p.title}”: ${when}.`), go: TT('روح للبرنامج', 'Go to the program'), act: { k: 'list', pid } });
        const now = Date.now();
        if(now >= v.opensAt && (!v.closesAt || now <= v.closesAt)) out.push({ id: 'finopen-' + pid + '-' + v.opensAt, at: v.opensAt, ic: '🟢',
          tx: TT(`الاختبار النهائي في «${p.title}» مفتوح دلوقتي.`, `The final exam for “${p.title}” is open now.`) + (v.closesAt ? ' ' + TT('لحد ', 'Until ') + A.stceFmtDT(v.closesAt) : ''), go: TT('ابدأ', 'Start'), act: { k: 'list', pid } });
        return;
      }
      const mi = p.modules.findIndex(m => m.id === part); if(mi < 0) return;
      if(done(stceAttemptId(t.id, pid, part))) return;
      out.push({ id: 'ut-' + key + '-' + (v.at || 0), at: v.at || 0, ic: '📝',
        tx: TT(`اختبار الوحدة ${mi + 1} «${localized(p.modules[mi].title, state.lang)}» في «${p.title}» مستنيك.`, `The test for unit ${mi + 1} “${localized(p.modules[mi].title, state.lang)}” in “${p.title}” is waiting for you.`), go: TT('ابدأ', 'Start'), act: { k: 'unit', pid, mid: part } });
    });
    // 5: الشهادة
    const certs = t.certs || {};
    Object.keys(certs).forEach(pid => {
      const c = certs[pid] || {}; const p = prog(pid);
      if(!p || c.status !== 'released') return;
      out.push({ id: 'cert-' + pid + '-' + (c.releasedAt || 0), at: c.releasedAt || 0, ic: '🎓',
        tx: TT(`شهادتك في «${p.title}» جاهزة.`, `Your certificate for “${p.title}” is ready.`), go: TT('حمّلها', 'Download it'), act: { k: 'list', pid } });
    });
    return out.sort((a, b) => (b.at || 0) - (a.at || 0));
  }

  const seenKey = () => 'stce-notif-seen-' + ((api() && api().state.traineeProfile) || {}).id;
  const seen = () => new Set(LS(seenKey()) || []);
  function markAll(list){ const s = seen(); list.forEach(x => s.add(x.id)); LSset(seenKey(), Array.from(s).slice(-300)); }

  function act(a){
    const A = api(); if(!A) return;
    const { state, renderAll } = A;
    close();
    state.traineeView = 'programs'; renderAll();
    const card = () => document.querySelector(`.enter-btn[data-pid="${a.pid}"]`);
    if(a.k === 'enter' || a.k === 'unit'){
      const b = card();
      if(b){ b.click(); if(a.k === 'unit') setTimeout(() => { if(state.traineeView === 'program' && state.selectedProgramId === a.pid){ state.selectedModuleId = a.mid; renderAll(); } }, 600); return; }
    }
    setTimeout(() => { const b = card(); const el = b ? (b.closest('.card') || b) : document.getElementById('main'); if(el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 50);
  }

  function close(){ if(panel){ panel.remove(); panel = null; } }
  function open(){
    const A = api(); if(!A) return;
    const { TT, escapeHtml, stceFmtDT } = A;
    close();
    const list = items(), s = seen();
    panel = document.createElement('div'); panel.id = 'stceNotifPanel';
    panel.innerHTML = `<h3>🔔 ${TT('الإشعارات', 'Notifications')}</h3><div class="hint0">${TT('هنا هتلاقي كل جديد في حسابك.', 'Everything new in your account appears here.')}</div>` +
      (list.length ? list.map((x, i) => `<div class="it ${s.has(x.id) ? '' : 'new'}"><div class="ic">${x.ic}</div><div class="tx">${escapeHtml(x.tx)}${x.at ? `<div class="d">${escapeHtml(stceFmtDT(x.at))}</div>` : ''}<div><button class="btn btn-ghost go" data-i="${i}">${escapeHtml(x.go)}</button></div></div></div>`).join('')
        : `<div class="empty">${TT('مفيش إشعارات لسه.', 'No notifications yet.')}</div>`);
    document.body.appendChild(panel);
    panel.querySelectorAll('.go').forEach(b => b.addEventListener('click', () => act(list[+b.dataset.i].act)));
    markAll(list); badge();
    setTimeout(() => document.addEventListener('click', outside, { once: true }), 0);
  }
  function outside(e){ if(panel && !panel.contains(e.target) && e.target !== btn){ close(); } else if(panel){ document.addEventListener('click', outside, { once: true }); } }

  function badge(){
    if(!btn) return;
    const s = seen(); const n = items().filter(x => !s.has(x.id)).length;
    let b = btn.querySelector('.n');
    if(n){ if(!b){ b = document.createElement('span'); b.className = 'n'; btn.appendChild(b); } b.textContent = n > 9 ? '9+' : n; }
    else if(b) b.remove();
    return n;
  }
  function toast(n){
    const A = api(); const t = A.state.traineeProfile; if(!n || toastShown[t.id]) return;
    toastShown[t.id] = true;
    const d = document.createElement('div'); d.id = 'stceNotifToast';
    d.textContent = '🔔 ' + A.TT(`عندك ${n} ${n === 1 ? 'إشعار جديد' : 'إشعارات جديدة'}، دوس هنا تشوفها.`, `You have ${n} new notification${n === 1 ? '' : 's'}. Tap to see.`);
    d.addEventListener('click', () => { d.remove(); open(); });
    document.body.appendChild(d); setTimeout(() => d.remove(), 6000);
  }

  function refresh(){
    const A = api(); if(!A) return;
    const { state, TT } = A;
    css();
    const t = state.traineeProfile;
    const show = state.role === 'trainee' && t && (!t.accountStatus || t.accountStatus === 'approved') && !(A.stceTraineeLocked && A.stceTraineeLocked());
    if(!show){ if(btn) btn.style.display = 'none'; close(); return; }
    if(!btn){
      btn = document.createElement('button'); btn.type = 'button'; btn.id = 'stceBell'; btn.className = 'btn btn-ghost';
      btn.textContent = '🔔';
      btn.addEventListener('click', e => { e.stopPropagation(); panel ? close() : open(); });
      const ref = document.getElementById('stceLogoutBtn');
      if(ref && ref.parentNode) ref.parentNode.insertBefore(btn, ref); else document.body.appendChild(btn);
    }
    btn.style.display = '';
    btn.title = TT('الإشعارات', 'Notifications');
    toast(badge());
  }
  window.__stceNotif = { refresh, items };
})();
