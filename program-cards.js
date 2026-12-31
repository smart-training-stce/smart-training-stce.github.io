/* program-cards.js — الشكل الجديد لكروت البرامج عند المتدرب (موافقة عبير 31 ديسمبر 2026)
 * كل كارت: صورة معبّرة + الأيام والوحدات + اسم البرنامج + زرار «📋 السيلابس».
 * زرار السيلابس بيفتح شاشة فيها السيلابس مترقّم والرسوم وزرار «اشترك في البرنامج»،
 * وده بيدوس على زرار الاشتراك الأصلي بتاع المنصة (نفس طلب الاشتراك بالظبط).
 * حالة المتدرب المشترك (ادخل البرنامج، الامتحان النهائي، الشهادة) بتفضل على الكارت زي ما هي.
 * الصور في program-covers.js وبيتحمّل بس لما شاشة البرامج تتفتح.
 * الربط بالمنصة سطرين في index.html: تحميل الملف، وسطر enhance في آخر renderProgramsScreen.
 */
(function(){
  const api = () => window.__stceApi || {};
  const T = (ar, en) => { const f = api().TT; return f ? f(ar, en) : ar; };
  const esc = s => { const f = api().escapeHtml; return f ? f(String(s ?? '')) : String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); };
  const txt = v => typeof v === 'string' ? v : (v && typeof v === 'object' ? (v.ar || v.en || '') : '');
  const PAL = [['#0f3d62','#061a2c'],['#0c4a3e','#03201b'],['#6b3fa0','#2a1446'],['#b5530f','#3d1a04'],['#263238','#0b1013'],['#283593','#0b0f33']];

  let cssDone = false;
  function css(){
    if(cssDone) return; cssDone = true;
    const s = document.createElement('style');
    s.textContent = `
.stce-pc-grid{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr))!important;gap:18px!important}
.stce-pc{background:#17264a!important;color:#f3f5f9!important;border-radius:18px!important;overflow:hidden;padding:0!important;gap:0!important;box-shadow:0 10px 26px rgba(0,0,0,.35)!important}
.stce-pc .pc-cov{position:relative;aspect-ratio:16/10;background:#0b1428;overflow:hidden}
.stce-pc .pc-cov img,.stce-pc .pc-cov svg{width:100%;height:100%;display:block;object-fit:cover}
.stce-pc .pc-cov::after{content:"";position:absolute;inset:auto 0 0 0;height:40%;background:linear-gradient(transparent,rgba(9,16,32,.7));pointer-events:none}
.stce-pc .pc-chips{position:absolute;z-index:1;top:10px;inset-inline-end:12px;display:flex;gap:6px}
.stce-pc .pc-chips span{font-size:13px;background:rgba(0,0,0,.5);color:#fff;border-radius:999px;padding:2px 10px}
.stce-pc .pc-fb{width:100%;height:100%;display:grid;place-items:center;font-size:54px}
.stce-pc .pc-body{padding:12px 16px 16px;display:flex;flex-direction:column;gap:10px;flex:1}
.stce-pc h3{font-size:19px!important;line-height:1.35;margin:0!important;color:#f3f5f9!important}
.stce-pc .pc-syl{min-height:46px;border-radius:12px;border:1.5px solid #f0b429;background:transparent;color:#f3f5f9;font:inherit;font-weight:700;font-size:16px;cursor:pointer}
.stce-pc .pc-syl:hover,.stce-pc .pc-syl:focus-visible{background:#f0b429;color:#1a1300;outline:none}
.stce-pc .pc-hide{display:none!important}
.stce-pc .hint{color:#c9d2e3!important}
.pc-sheet{position:fixed;inset:0;z-index:9999;display:none}
.pc-sheet.on{display:block}
.pc-dim{position:absolute;inset:0;background:rgba(3,8,20,.72)}
.pc-panel{position:absolute;inset-inline:0;bottom:0;margin:auto;max-width:720px;max-height:92vh;background:#14213f;color:#f3f5f9;border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden;animation:pcup .25s ease-out}
@keyframes pcup{from{transform:translateY(40px);opacity:.5}}
@media (prefers-reduced-motion:reduce){.pc-panel{animation:none}}
.pc-ph{position:relative;height:150px;flex:none;background:#0b1428}
.pc-ph img,.pc-ph svg{width:100%;height:100%;display:block;object-fit:cover}
.pc-ph::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 30%,#14213f);pointer-events:none}
.pc-x{position:absolute;z-index:1;top:10px;inset-inline-end:10px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(0,0,0,.55);color:#fff;font-size:20px;cursor:pointer}
.pc-pt{padding:0 18px;margin-top:-34px;position:relative;z-index:1}
.pc-pt h3{font-size:22px;line-height:1.3;margin:0;color:#fff}
.pc-pt .pc-meta{color:#aab4c6;font-size:14px;margin-top:4px}
.pc-list{overflow-y:auto;padding:8px 18px 12px;flex:1}
.pc-list h4{margin:8px 0 6px;font-size:16px;color:#f0b429}
.pc-list ol{margin:0;padding:0;list-style:none;counter-reset:n}
.pc-list li{counter-increment:n;display:flex;gap:10px;padding:9px 0;border-bottom:1px solid #26385f;font-size:15px}
.pc-list li::before{content:counter(n);flex:none;width:28px;height:28px;border-radius:50%;background:#22355f;color:#f0b429;font-size:13px;font-weight:700;display:grid;place-items:center}
.pc-foot{flex:none;padding:12px 18px 18px;border-top:1px solid #26385f;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.pc-price{font-size:14px;color:#aab4c6;line-height:1.3}
.pc-price b{display:block;color:#fff;font-size:18px}
.pc-sub{flex:1;min-height:50px;border:0;border-radius:14px;background:#f0b429;color:#1a1300;font:inherit;font-weight:800;font-size:17px;cursor:pointer}
.pc-state{flex:1;font-weight:700;color:#ffe8a3}`;
    document.head.appendChild(s);
  }

  // الصور: بتتحمّل مرة واحدة
  let loading = false;
  function loadCovers(cb){
    if(window.__stceCovers) return cb();
    if(loading) return;
    loading = true;
    const sc = document.createElement('script');
    sc.src = 'program-covers.js';
    sc.onload = cb;
    sc.onerror = () => { loading = false; };
    document.head.appendChild(sc);
  }
  const coverOf = p => { const c = window.__stceCovers || {}; return c[p.id] || (p.translationOf && c[p.translationOf]) || ''; };
  const coverHtml = (p, i) => {
    const c = coverOf(p);
    if(c) return c.startsWith('<svg') ? c : `<img alt="" src="${c}">`;
    const [a, b] = PAL[i % PAL.length];
    return `<div class="pc-fb" style="background:radial-gradient(circle at 70% 20%,${a},${b})">🎓</div>`;
  };

  let progs = [], sheet = null, lastBtn = null;
  function ensureSheet(){
    if(sheet) return sheet;
    sheet = document.createElement('div');
    sheet.className = 'pc-sheet';
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
    sheet.innerHTML = `<div class="pc-dim"></div><div class="pc-panel">
      <div class="pc-ph"></div><div class="pc-pt"><h3 id="pcT"></h3><div class="pc-meta"></div></div>
      <div class="pc-list"><h4></h4><ol></ol></div><div class="pc-foot"></div></div>`;
    document.body.appendChild(sheet);
    sheet.querySelector('.pc-dim').addEventListener('click', close);
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && sheet.classList.contains('on')) close(); });
    return sheet;
  }
  function close(){
    if(!sheet) return;
    sheet.classList.remove('on'); document.body.style.overflow = '';
    if(lastBtn && document.body.contains(lastBtn)) lastBtn.focus();
  }
  function open(i, card){
    const p = progs[i]; if(!p) return;
    const s = ensureSheet();
    s.querySelector('.pc-ph').innerHTML = coverHtml(p, i) + `<button class="pc-x" type="button" aria-label="${T('إغلاق', 'Close')}">✕</button>`;
    s.querySelector('.pc-x').addEventListener('click', close);
    s.querySelector('#pcT').textContent = txt(p.title);
    const units = (p.modules || []).length;
    s.querySelector('.pc-meta').textContent = [p.durationDays ? T(`${p.durationDays} يوم`, `${p.durationDays} days`) : '', units ? T(`${units} وحدة`, `${units} units`) : ''].filter(Boolean).join(' · ');
    s.querySelector('.pc-list h4').textContent = T('📋 السيلابس: هتتعلم إيه في البرنامج', '📋 Syllabus: what you will learn');
    const syl = (p.syllabus || []).map(txt).filter(x => x && x.trim());
    s.querySelector('.pc-list ol').innerHTML = syl.length ? syl.map(x => `<li>${esc(x)}</li>`).join('') : `<li>${esc(T('السيلابس هيتضاف قريب.', 'Syllabus coming soon.'))}</li>`;
    const foot = s.querySelector('.pc-foot');
    const costEl = card.querySelector('.cost');
    const price = costEl ? `<div class="pc-price">${esc(T('رسوم البرنامج', 'Program fee'))}<b>${esc(costEl.textContent.trim())}</b></div>` : '';
    const enroll = card.querySelector('.enroll-btn');
    if(enroll){
      foot.innerHTML = price + `<button class="pc-sub" type="button">${esc(T('اشترك في البرنامج', 'Enroll in the program'))}</button>`;
      foot.querySelector('.pc-sub').addEventListener('click', () => { close(); enroll.click(); });
    } else {
      foot.innerHTML = price + `<div class="pc-state">${esc(T('حالة اشتراكك ظاهرة على كارت البرنامج.', 'Your enrollment status is shown on the program card.'))}</div>`;
    }
    s.classList.add('on'); document.body.style.overflow = 'hidden';
    s.querySelector('.pc-list').scrollTop = 0;
    s.querySelector('.pc-x').focus();
  }

  function fillCovers(root){
    root.querySelectorAll('.stce-pc .pc-cov[data-i]').forEach(el => {
      const i = +el.dataset.i, p = progs[i]; if(!p) return;
      const chips = el.querySelector('.pc-chips');
      el.innerHTML = coverHtml(p, i); if(chips) el.appendChild(chips);
    });
  }

  function enhance(main, programs){
    try{
      if(!main) return;
      const grid = main.querySelector('.programs-grid'); if(!grid) return;
      css();
      progs = programs || [];
      grid.classList.add('stce-pc-grid');
      const cards = [...grid.children].filter(el => el.classList.contains('program-card'));
      cards.forEach((card, i) => {
        const p = progs[i]; if(!p || card.classList.contains('stce-pc')) return;
        card.classList.add('stce-pc');
        const h3 = card.querySelector('h3');
        // السيلابس والرسوم بيروحوا لشاشة السيلابس
        const syl = card.querySelector('.syllabus-list'); if(syl) syl.classList.add('pc-hide');
        if(h3 && h3.nextElementSibling && h3.nextElementSibling.classList.contains('hint')) h3.nextElementSibling.classList.add('pc-hide');
        const cost = card.querySelector('.cost'); if(cost) cost.classList.add('pc-hide');
        // زرار الاشتراك الأصلي بيتداس من شاشة السيلابس
        const enroll = card.querySelector('.enroll-btn'); if(enroll) enroll.classList.add('pc-hide');
        const body = document.createElement('div'); body.className = 'pc-body';
        while(card.firstChild) body.appendChild(card.firstChild);
        const units = (p.modules || []).length;
        const chips = [p.durationDays ? `<span>⏱ ${esc(T(`${p.durationDays} يوم`, `${p.durationDays} days`))}</span>` : '', units ? `<span>📚 ${esc(T(`${units} وحدة`, `${units} units`))}</span>` : ''].join('');
        const cov = document.createElement('div'); cov.className = 'pc-cov'; cov.dataset.i = i;
        cov.innerHTML = coverHtml(p, i) + `<div class="pc-chips">${chips}</div>`;
        card.appendChild(cov); card.appendChild(body);
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'pc-syl'; btn.textContent = T('📋 السيلابس', '📋 Syllabus');
        btn.addEventListener('click', () => { lastBtn = btn; open(i, card); });
        if(h3) h3.insertAdjacentElement('afterend', btn); else body.prepend(btn);
      });
      if(!window.__stceCovers) loadCovers(() => fillCovers(main));
    }catch(e){ console.warn('program cards', e); }
  }

  window.__stceCards = { enhance };
})();
