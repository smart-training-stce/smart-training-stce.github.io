/* unit-view.js — الشكل الجديد لصفحة الوحدة جوه البرنامج (عبير، 1 يناير 2027).
 * بيشتغل بعد ما المنصة ترسم صفحة الوحدة، وبيعيد ترتيب نفس العناصر في شكل جديد:
 * شريط فوق، خريطة وحدات بحالة كل وحدة، صورة كبيرة، أزرار واضحة، والشرح متقسّم أقسام.
 * مش بيغيّر المادة العلمية، ومش بيكتب أي حاجة في قاعدة البيانات.
 * كل الأزرار الأصلية (الصوت، الـ 3D، الـ PDF، خلصت المذاكرة، الاختبار، المدرب الذكي) بتتنقل زي ما هي بشغلها.
 * للرجوع للشكل القديم: شيل سطر <script src="unit-view.js"> من index.html.
 */
(function(){
  'use strict';
  const A = () => window.__stceApi || {};
  const T = (ar, en) => (A().TT ? A().TT(ar, en) : ar);
  const esc = s => (A().escapeHtml ? A().escapeHtml(String(s == null ? '' : s)) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
  const loc = v => (A().localized ? A().localized(v, (A().state || {}).lang) : (typeof v === 'string' ? v : ''));

  /* ---------- الستايل (متقفل على صفحة الوحدة بس) ---------- */
  const CSS = `
  main.panel:has(> .uv){max-width:980px;padding:14px 18px 30px}
  @media(max-width:760px){main.panel:has(> .uv){padding:10px 10px 24px}}
  .uv{--uc:#17264a;--uc2:#1d2f58;--ul:#2a3d66;--ug:#E8B94A;--uok:#2ecc71;--uw:#ff6b6b;--um:#a9b4c8;color:#eef2f8;font-size:16px;line-height:1.85}
  .uv *{box-sizing:border-box;min-width:0}
  .uv-rp{position:fixed;top:0;inset-inline:0;height:4px;z-index:60;pointer-events:none}
  .uv-rp i{display:block;height:100%;width:0;background:var(--ug)}
  .uv-top{position:sticky;top:0;z-index:20;background:rgba(18,28,54,.96);backdrop-filter:blur(6px);border:1px solid var(--ul);border-radius:14px;padding:8px 12px;display:flex;align-items:center;gap:10px;margin-bottom:12px}
  .uv-top button{border:0;border-radius:10px;min-height:42px;padding:0 12px;font:inherit;font-weight:700;cursor:pointer;white-space:nowrap}
  .uv-top .uv-back{background:#22355f;color:#eef2f8}
  .uv-top .uv-map{background:var(--ug);color:#1a1300;font-weight:800}
  .uv-top .pt{flex:1;line-height:1.35}
  .uv-top .pt b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .uv-top .pt small{color:var(--um);font-size:12px;white-space:nowrap}
  .uv-pbar{height:6px;background:#22355f;border-radius:99px;overflow:hidden;margin-top:3px}
  .uv-pbar i{display:block;height:100%;background:var(--uok)}
  @media(min-width:761px){.uv-top .uv-map{display:none}}
  .uv-hero{position:relative;border-radius:20px;overflow:hidden;aspect-ratio:16/7;background:linear-gradient(135deg,#2a3d66,#0b1428);margin-bottom:12px}
  @media(max-width:700px){.uv-hero{aspect-ratio:auto;height:250px}}
  .uv-hero img{width:100%;height:100%;object-fit:cover;display:block}
  .uv-hero .noimg{position:absolute;inset:0;display:grid;place-items:center;font-size:64px;opacity:.5}
  .uv-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(9,16,32,.05) 25%,rgba(9,16,32,.93))}
  .uv-hero .in{position:absolute;inset-inline:0;bottom:0;z-index:1;padding:14px 18px}
  .uv-hero .k{color:var(--ug);font-weight:800;font-size:14px}
  .uv-hero h1{margin:2px 0 8px;font-size:25px;line-height:1.4;color:#fff}
  @media(max-width:600px){.uv-hero h1{font-size:20px}}
  .uv-tags{display:flex;flex-wrap:wrap;gap:6px}
  .uv-tags span{font-size:13px;background:rgba(255,255,255,.16);color:#fff;border-radius:999px;padding:2px 10px}
  .uv-acts{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px}
  .uv-acts > *{flex:1 1 150px}
  .uv-acts .btn{min-height:56px;border-radius:14px!important;border:1.5px solid var(--ul)!important;background:var(--uc)!important;color:#eef2f8!important;font-weight:800;font-size:16px;margin:0!important}
  .uv-acts #speakBtn{flex:2 1 240px;background:var(--ug)!important;border-color:var(--ug)!important;color:#1a1300!important;font-size:17px}
  .uv-ai{display:flex;gap:12px;align-items:flex-start;background:linear-gradient(90deg,#1d2f58,#17264a);border-radius:16px;padding:12px 14px;margin-bottom:12px}
  .uv-ai .ai-hero-avatar{width:52px;height:52px;font-size:26px;border-width:2px}
  .uv-ai .tx{flex:1;font-size:14px;line-height:1.6}
  .uv-ai .ai-hero-greet{font-size:16px;margin:0}
  .uv-ai .ai-hero-text{font-size:14px}
  .uv-ai .quick-actions{margin:8px 0 0;gap:6px}
  .uv-ai .quick-action-btn{flex:0 0 auto;min-width:0;flex-direction:row;gap:5px;padding:5px 12px;border-radius:999px;background:#22355f;color:#eef2f8;border:1px solid var(--ul);font-size:13px;min-height:36px;box-shadow:none}
  .uv-toc{position:sticky;top:66px;z-index:15;background:rgba(18,28,54,.96);backdrop-filter:blur(6px);display:flex;gap:6px;overflow-x:auto;padding:8px 4px;margin-bottom:8px;border-radius:12px;scrollbar-width:none}
  .uv-toc::-webkit-scrollbar{display:none}
  .uv-toc a{flex:none;text-decoration:none;color:#eef2f8;background:var(--uc);border:1px solid var(--ul);border-radius:999px;padding:4px 12px;font-size:14px;font-weight:700;white-space:nowrap}
  .uv-toc a.on{background:var(--ug);color:#1a1300;border-color:var(--ug)}
  .uv-sec{background:var(--uc);border-radius:18px;padding:16px 18px;margin-bottom:14px;scroll-margin-top:130px}
  .uv-sec h2{display:flex;align-items:center;gap:10px;margin:0 0 10px;font-size:20px;line-height:1.45;color:#fff}
  .uv-sec h2 i{font-style:normal;flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#22355f;font-size:21px}
  .uv-sec h3{margin:14px 0 6px;font-size:17px;color:var(--ug)}
  .uv-sec p{margin:0 0 10px}
  .uv-sec b,.uv-sec strong{color:#ffe08a}
  .uv-sec code{background:#0b1428;border-radius:6px;padding:0 5px;direction:ltr;unicode-bidi:isolate}
  .uv-items{display:grid;gap:8px;margin:6px 0 12px}
  .uv-items > div{display:flex;gap:10px;align-items:flex-start;background:var(--uc2);border-radius:12px;padding:10px 12px}
  .uv-items .num{flex:none;min-width:30px;height:30px;padding:0 4px;border-radius:999px;background:var(--ug);color:#1a1300;font-weight:800;display:grid;place-items:center;font-size:14px;line-height:1}
  .uv-items > div > span:last-child{flex:1}
  .uv-items ul{margin:6px 0 0;padding-inline-start:20px}
  .uv-items li{margin-bottom:3px}
  .uv-sec.warn{border:1px solid #6b2a35}
  .uv-sec.warn .uv-items > div{background:#3a1820}
  .uv-sec.warn .uv-items .num{background:var(--uw);color:#fff}
  .uv-sec.key .uv-items > div{background:#173d2a}
  .uv-sec.key .uv-items .num{background:var(--uok);color:#06200f}
  .uv-sec.sum{background:linear-gradient(135deg,#2a3a20,#17264a);border:1.5px solid var(--ug)}
  .uv-tbl{overflow-x:auto;margin:6px 0 12px}
  .uv-tbl table{border-collapse:collapse;width:100%;font-size:14px}
  .uv-tbl th,.uv-tbl td{border:1px solid var(--ul);padding:6px 8px;text-align:start;vertical-align:top}
  .uv-tbl th{background:#22355f}
  .uv-vid{background:var(--uc);border-radius:18px;padding:14px 16px;margin-bottom:14px}
  .uv-vid .hd{display:flex;align-items:center;gap:12px}
  .uv-vid .ic{flex:none;width:50px;height:50px;border-radius:14px;background:rgba(255,59,59,.15);display:grid;place-items:center;font-size:26px}
  .uv-vid .hd b{flex:1;font-size:16px}
  .uv-vid .video-link{background:#ff3b3b;color:#fff!important;border-radius:12px;padding:10px 16px;margin:0;font-weight:800;white-space:nowrap}
  .uv-vid .video-embed{margin-top:12px}
  @media(max-width:600px){.uv-vid .hd{flex-wrap:wrap}.uv-vid .video-link{width:100%;justify-content:center}}
  .uv-end{background:var(--uc);border-radius:18px;padding:14px 16px;display:grid;gap:10px;margin-bottom:10px}
  .uv-end .row{margin:0!important;display:grid!important;gap:10px}
  .uv-end .btn{min-height:52px;border-radius:14px!important;font-size:16px;font-weight:800;width:100%;margin:0!important}
  .uv-end #markDoneBtn{background:var(--uok)!important;color:#06200f!important;border:0!important}
  .uv-end .badge{justify-self:start}
  .uv-end .uv-next{min-height:52px;border-radius:14px;border:1.5px solid var(--ul);background:var(--uc2);color:#eef2f8;font:inherit;font-weight:700;text-align:start;padding:6px 14px;line-height:1.45;cursor:pointer}
  .uv-end .uv-next small{display:block;color:var(--um);font-weight:400}

  /* خريطة الوحدات */
  .uv-side .uv-sh{display:flex;align-items:center;gap:8px;margin:6px 0 4px}
  .uv-side .uv-sh b{flex:1;color:#eef2f8;font-size:16px}
  .uv-side .uv-x{display:none;border:0;background:#22355f;color:#eef2f8;border-radius:10px;min-width:42px;min-height:42px;font-size:18px;cursor:pointer}
  .uv-stat{display:flex;align-items:center;gap:12px;margin:6px 0 10px;color:#eef2f8}
  .uv-stat small{display:block;color:var(--text-muted-light,#9fb0c9);font-size:12px}
  .uv-cont{width:100%;min-height:46px;border:0;border-radius:12px;background:#E8B94A;color:#1a1300;font:inherit;font-weight:800;margin-bottom:10px;cursor:pointer}
  .uv-legend{display:flex;flex-wrap:wrap;gap:8px;font-size:12px;color:#9fb0c9;margin-bottom:8px}
  .uv-legend span{display:flex;align-items:center;gap:4px}
  .uv-legend i{width:10px;height:10px;border-radius:50%;display:inline-block}
  aside.sidebar:has(.uv-side) .module-item{display:flex;gap:10px;align-items:flex-start;background:transparent;border:0;border-radius:12px;padding:7px 6px;margin:0;color:#eef2f8;position:relative}
  aside.sidebar:has(.uv-side) .module-item::before{content:"";position:absolute;top:0;bottom:0;inset-inline-start:21px;width:2px;background:#2a3d66}
  aside.sidebar:has(.uv-side) .module-item:hover{background:#1d2f58}
  aside.sidebar:has(.uv-side) .module-item.active{background:#2a3a20;outline:1.5px solid #E8B94A}
  aside.sidebar:has(.uv-side) .module-item .idx{display:none}
  aside.sidebar:has(.uv-side) .module-item .title{font-size:14px;font-weight:600;line-height:1.5;margin:0}
  aside.sidebar:has(.uv-side) .module-item .tally{margin:0;font-size:12px;color:#9fb0c9}
  aside.sidebar:has(.uv-side) .module-item .tally:empty{display:none}
  .uv-n{flex:none;width:26px;height:26px;margin:2px 3px 0;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;background:#2a3d66;color:#cfd8e6;position:relative;z-index:1;font-family:inherit}
  .st-done .uv-n{background:#2ecc71;color:#06200f}
  .st-quiz .uv-n{background:#8e6cff;color:#fff}
  .st-wait .uv-n{background:#5b6b8f;color:#fff}
  .module-item.active .uv-n{background:#E8B94A;color:#1a1300;box-shadow:0 0 0 4px rgba(232,185,74,.25)}
  .uv-st{display:block;font-size:12px;color:#9fb0c9}
  .st-quiz .uv-st{color:#c9b8ff}
  @media(max-width:760px){
    aside.sidebar:has(.uv-side){position:fixed;inset:0;z-index:70;width:auto;background:rgba(3,8,20,.7);padding:0;border:0;display:none}
    aside.sidebar:has(.uv-side).uv-open{display:block}
    aside.sidebar:has(.uv-side) > .uv-drawer{position:absolute;inset-block:0;inset-inline-start:0;width:min(88vw,340px);overflow-y:auto;background:var(--paper-2,#1B2A4A);padding:14px}
    .uv-side .uv-x{display:block}
  }
  @media(min-width:761px){aside.sidebar:has(.uv-side) > .uv-drawer{display:contents}}
  @media (prefers-reduced-motion:reduce){.uv *{transition:none!important;animation:none!important}}
  `;
  function addCss(){ if(document.getElementById('uvCss')) return; const s = document.createElement('style'); s.id = 'uvCss'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- أدوات ---------- */
  const curProgram = () => { const a = A(); return a.findProgram ? a.findProgram(a.state.selectedProgramId) : null; };
  const isDone = (p, mm) => ((A().state.progress || {}).completed || []).includes(p.id + ':' + mm.id);
  function qState(p, mm){ try{ return A().stceUnitQuizState ? A().stceUnitQuizState(p, mm) : 'none'; }catch(e){ return 'none'; } }
  function ring(pct, size){
    const r = size * .4, c = 2 * Math.PI * r, h = size / 2;
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${h}" cy="${h}" r="${r}" stroke="#22355f" stroke-width="${size*.11}" fill="none"/><circle cx="${h}" cy="${h}" r="${r}" stroke="#2ecc71" stroke-width="${size*.11}" fill="none" stroke-dasharray="${c}" stroke-dashoffset="${c - c*pct/100}" stroke-linecap="round" transform="rotate(-90 ${h} ${h})"/><text x="${h}" y="${h+5}" text-anchor="middle" font-size="${size*.24}" font-weight="800" fill="#fff">${pct}%</text></svg>`;
  }
  function coverFor(p){
    const c = window.__stceCovers; if(!c) return '';
    return c[p.id] || (p.translationOf && c[p.translationOf]) || '';
  }
  function loadCovers(cb){
    if(window.__stceCovers){ cb(); return; }
    let s = document.getElementById('uvCoversJs');
    if(!s){ s = document.createElement('script'); s.id = 'uvCoversJs'; s.src = 'program-covers.js'; document.head.appendChild(s); }
    s.addEventListener('load', cb, {once:true});
  }

  /* ---------- من markdown لأقسام ---------- */
  const SEC = [
    [/أخطاء|الانتباه|تحذير|مخاطر|mistake|error|warning|pitfall|avoid/i, '⚠️', 'warn'],
    [/خلاصة|ملخص|summary|conclusion|recap/i, '⭐', 'sum'],
    [/نظري|مفهوم|مفاهيم|مبدأ|theory|concept|principle|how .* works/i, '⚙️', 'key'],
    [/مقدم|أهمية|introduction|importance|overview/i, '🎯', ''],
    [/خطوات|تنفيذ|طريقة|إجراء|steps|procedure|implement|how to/i, '🛠️', ''],
    [/مكونات|مستلزمات|أدوات|خامات|معدات|components|tools|materials|equipment/i, '🧰', ''],
    [/أمثلة|مثال|تطبيق|example|application|case/i, '🧩', ''],
    [/أمان|سلامة|safety/i, '🦺', ''],
    [/فحص|قياس|اختبار|test|measur|inspect/i, '🔎', '']
  ];
  function inl(s){
    return esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>');
  }
  function shortLabel(h){
    let s = h.replace(/^(المحور|الجزء|القسم)\s+\S+\s*[:：-]\s*/, '').replace(/^(Part|Section|Axis)\s+\S+\s*[:：-]\s*/i, '').replace(/[:：].*$/, '').trim();
    const w = s.split(/\s+/); if(w.length > 3) s = w.slice(0, 3).join(' ') + '…';
    return s || h.slice(0, 18);
  }
  function parse(md){
    const secs = []; let cur = null, last = null;
    const ensure = () => { if(!cur){ cur = {h: '', blocks: []}; secs.push(cur); } };
    const lines = String(md || '').replace(/\r/g, '').split('\n');
    for(let i = 0; i < lines.length; i++){
      const raw = lines[i].replace(/\s+$/, ''), t = raw.trim();
      if(!t){ last = null; continue; }
      let mm;
      if((mm = t.match(/^#{3,6}\s*(.*)$/))){ ensure(); cur.blocks.push({type:'h3', t: mm[1].replace(/\*\*/g, '')}); last = null; continue; }
      if((mm = t.match(/^#{1,2}\s*(.*)$/))){ cur = {h: mm[1].replace(/\*\*/g, '').trim(), blocks: []}; secs.push(cur); last = null; continue; }
      ensure();
      if(/^(-{3,}|\*{3,}|_{3,})$/.test(t)) { last = null; continue; }
      if(/^\|.*\|$/.test(t)){
        const cells = t.slice(1, -1).split('|').map(x => x.trim());
        if(cells.every(x => /^:?-{2,}:?$/.test(x))) continue;
        if(last && last.type === 'tbl') last.rows.push(cells); else { last = {type:'tbl', rows:[cells]}; cur.blocks.push(last); }
        continue;
      }
      const ind = /^\s{2,}/.test(raw) || /^\t/.test(raw);
      const mNum = t.match(/^(\d+)[.)]\s+(.*)$/), mDot = t.match(/^[-*•]\s+(.*)$/);
      if(ind && (mDot || mNum) && last && (last.type === 'num' || last.type === 'dot') && last.items.length){
        last.items[last.items.length - 1].sub.push((mDot || mNum)[mDot ? 1 : 2]); continue;
      }
      if(mNum){ if(last && last.type === 'num') last.items.push({t: mNum[2], n: mNum[1], sub: []}); else { last = {type:'num', items:[{t: mNum[2], n: mNum[1], sub: []}]}; cur.blocks.push(last); } continue; }
      if(mDot){ if(last && last.type === 'dot') last.items.push({t: mDot[1], sub: []}); else { last = {type:'dot', items:[{t: mDot[1], sub: []}]}; cur.blocks.push(last); } continue; }
      if(/^>\s?/.test(t)){ cur.blocks.push({type:'p', t: t.replace(/^>\s?/, '')}); last = null; continue; }
      cur.blocks.push({type:'p', t}); last = null;
    }
    return secs.filter(s => s.blocks.length || s.h);
  }
  function renderSecs(secs){
    return secs.map((s, k) => {
      const hit = SEC.find(x => x[0].test(s.h)) || [null, '📘', ''];
      const cls = hit[2];
      const head = s.h || T('شرح الوحدة', 'Unit content');
      s.label = s.h ? shortLabel(s.h) : head;
      const body = s.blocks.map(b => {
        if(b.type === 'p') return `<p>${inl(b.t)}</p>`;
        if(b.type === 'h3') return `<h3>${inl(b.t)}</h3>`;
        if(b.type === 'tbl') return `<div class="uv-tbl"><table>${b.rows.map((r, i) => `<tr>${r.map(c => i ? `<td>${inl(c)}</td>` : `<th>${inl(c)}</th>`).join('')}</tr>`).join('')}</table></div>`;
        const mark = it => b.type === 'num' ? esc(it.n) : (cls === 'warn' ? '!' : cls === 'key' ? '💡' : '•');
        return `<div class="uv-items">${b.items.map(it => `<div><span class="num">${mark(it)}</span><span>${inl(it.t)}${it.sub.length ? `<ul>${it.sub.map(x => `<li>${inl(x)}</li>`).join('')}</ul>` : ''}</span></div>`).join('')}</div>`;
      }).join('');
      return `<section class="uv-sec ${cls}" id="uvs${k}"><h2><i>${hit[1]}</i><span>${esc(head)}</span></h2>${body}</section>`;
    }).join('');
  }

  /* ---------- خريطة الوحدات ---------- */
  function side(sidebar){
    try{
      const a = A(); const p = curProgram(); if(!p || !sidebar || !sidebar.querySelector('.module-item')) return;
      addCss();
      sidebar.classList.remove('uv-open');
      const mods = p.modules || [];
      const doneN = mods.filter(mm => isDone(p, mm)).length;
      const pct = mods.length ? Math.round(doneN / mods.length * 100) : 0;
      const items = sidebar.querySelectorAll('.module-item');
      items.forEach((el, i) => {
        const mm = mods.find(x => x.id === el.dataset.mid) || mods[i]; if(!mm) return;
        const done = isDone(p, mm), q = qState(p, mm), active = el.classList.contains('active');
        let st = '', lab = '';
        if(done){ st = 'st-done'; lab = '✓ ' + T('خلصت', 'Done'); }
        else if(q === 'released' || q === 'inprogress'){ st = 'st-quiz'; lab = '📝 ' + T('اختبارها مستنيك', 'Test is waiting'); }
        else if(q === 'waiting'){ st = 'st-wait'; lab = '⏳ ' + T('مستني الاختبار', 'Waiting for test'); }
        if(active) lab = T('إنت هنا', 'You are here');
        if(st) el.classList.add(st);
        const n = document.createElement('span'); n.className = 'uv-n'; n.textContent = done && !active ? '✓' : String(i + 1);
        const box = document.createElement('span'); box.style.flex = '1';
        const title = el.querySelector('.title'), tally = el.querySelector('.tally');
        if(title) box.appendChild(title);
        if(lab){ const s = document.createElement('span'); s.className = 'uv-st'; s.textContent = lab; box.appendChild(s); }
        if(tally){ tally.textContent = tally.textContent.replace(/^[\s✓✔️]*(تم|Done)?\s*·?\s*/, '').trim(); if(tally.textContent) tally.textContent = '🏅 ' + tally.textContent; box.appendChild(tally); }
        el.prepend(n); el.appendChild(box);
      });
      const next = mods.findIndex(mm => !isDone(p, mm));
      const curIdx = mods.findIndex(mm => mm.id === a.state.selectedModuleId);
      const head = document.createElement('div'); head.className = 'uv-side';
      head.innerHTML = `
        <div class="uv-sh"><b>🗺️ ${T('خريطة الوحدات', 'Units map')}</b><button type="button" class="uv-x" aria-label="${T('إغلاق', 'Close')}">✕</button></div>
        <div class="uv-stat">${ring(pct, 64)}<div><b>${doneN} ${T('من', 'of')} ${mods.length} ${T('وحدة', 'units')}</b><small>${T('نسبة إنجاز البرنامج', 'Program completion')}</small></div></div>
        ${next >= 0 && next !== curIdx ? `<button type="button" class="uv-cont">▶ ${T('كمّل من الوحدة', 'Continue from unit')} ${next + 1}</button>` : ''}
        <div class="uv-legend"><span><i style="background:#2ecc71"></i>${T('خلصت', 'Done')}</span><span><i style="background:#8e6cff"></i>${T('اختبارها مستنيك', 'Test waiting')}</span><span><i style="background:#E8B94A"></i>${T('إنت هنا', 'You are here')}</span><span><i style="background:#2a3d66"></i>${T('لسه', 'Not yet')}</span></div>`;
      const firstItem = items[0];
      firstItem.parentNode.insertBefore(head, firstItem);
      const drawer = document.createElement('div'); drawer.className = 'uv-drawer';
      while(sidebar.firstChild) drawer.appendChild(sidebar.firstChild);
      sidebar.appendChild(drawer);
      head.querySelector('.uv-x').addEventListener('click', () => sidebar.classList.remove('uv-open'));
      if(!sidebar._uvBg){ sidebar._uvBg = true; sidebar.addEventListener('click', e => { if(e.target === sidebar) sidebar.classList.remove('uv-open'); }); }
      const cont = head.querySelector('.uv-cont');
      if(cont) cont.addEventListener('click', () => { const it = sidebar.querySelector(`.module-item[data-mid="${CSS_ESC(mods[next].id)}"]`); if(it){ scrollTo(0, 0); it.click(); } });
      items.forEach(el => el.addEventListener('click', () => { try{ scrollTo(0, 0); }catch(e){} }));
    }catch(e){ console.error('unit-view side failed', e); }
    finally{ if(window.__stceUnitLock) window.__stceUnitLock.side(sidebar); }
  }
  const CSS_ESC = s => (window.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/"/g, '\\"');

  /* ---------- صفحة الوحدة ---------- */
  function enhance(main, sidebar){
    try{
      const a = A(); const p = curProgram(); if(!p || !main) return;
      const L = window.__stceUnitLock;
      if(L && L.guard(main, sidebar)) { side(sidebar); return; } // unit-lock.js: الوحدة مقفولة
      const card = main.querySelector(':scope > .card');
      const text = card && card.querySelector('.content-text');
      if(!text) { side(sidebar); return; }
      addCss();
      const mods = p.modules || [];
      const m = (a.findModule ? a.findModule(p, a.state.selectedModuleId) : null) || mods.find(x => x.id === a.state.selectedModuleId);
      if(!m) return;
      const idx = mods.indexOf(m);
      const doneN = mods.filter(mm => isDone(p, mm)).length;
      const pct = mods.length ? Math.round(doneN / mods.length * 100) : 0;
      const title = loc(m.title);
      const banner = main.firstElementChild && !main.firstElementChild.classList.contains('ai-hero') && main.firstElementChild !== card ? main.firstElementChild : null;
      const hero = main.querySelector(':scope > .ai-hero');
      const qa = main.querySelector(':scope > .quick-actions');
      const img = card.querySelector('.content-img');
      const vid = card.querySelector('.video-embed, .video-link');
      const row = card.querySelector('.row');
      const speak = document.getElementById('speakBtn'), pdf = document.getElementById('downloadPdfBtn'), v3d = document.getElementById('view3DBtn');

      const uv = document.createElement('div'); uv.className = 'uv';
      const nextM = mods[idx + 1];
      uv.innerHTML = `
        <div class="uv-rp"><i></i></div>
        <div class="uv-top"><button type="button" class="uv-back">${a.state.lang === 'en' ? '←' : '→'} ${T('البرامج', 'Programs')}</button>
          <div class="pt"><b>${esc(p.title)}</b><div class="uv-pbar"><i style="width:${pct}%"></i></div><small>${T('خلصت', 'Done')} ${doneN}/${mods.length} · ${pct}%</small></div>
          <button type="button" class="uv-map">🗺️ ${T('الوحدات', 'Units')}</button></div>
        <div class="uv-slot-banner"></div>
        <section class="uv-hero"><div class="in"><div class="k">${T('الوحدة', 'Unit')} ${idx + 1} ${T('من', 'of')} ${mods.length}</div><h1>${esc(title)}</h1><div class="uv-tags"></div></div></section>
        <div class="uv-acts"></div>
        <div class="uv-ai"></div>
        <nav class="uv-toc"></nav>
        <div class="uv-body"></div>
        <div class="uv-vid"><div class="hd"><div class="ic">🎥</div><b>${T('فيديوهات مقترحة عن الموضوع ده', 'Suggested videos on this topic')}</b></div></div>
        <div class="uv-end"></div>`;
      const $ = s => uv.querySelector(s);

      if(banner) $('.uv-slot-banner').appendChild(banner);
      // الصورة: صورة الوحدة، ولو مفيش أو فشلت: صورة البرنامج
      const heroEl = $('.uv-hero');
      const setFallback = () => {
        const put = () => { const c = coverFor(p); const old = heroEl.querySelector('img, .noimg'); if(old) old.remove();
          if(c){ const im = new Image(); im.alt = ''; im.src = c; heroEl.prepend(im); } else { const d = document.createElement('div'); d.className = 'noimg'; d.textContent = '🎓'; heroEl.prepend(d); } };
        if(window.__stceCovers) put(); else { put(); loadCovers(put); }
      };
      if(m.imageUrl){ const im = new Image(); im.alt = ''; im.src = m.imageUrl; im.onerror = setFallback; heroEl.prepend(im); } else setFallback();
      // العلامات
      const tags = ['🎧 ' + T('شرح صوتي', 'Audio explanation')];
      if(v3d) tags.push('🧊 ' + T('فيه موديل 3D', '3D model'));
      if(m.quiz && m.quiz.length) tags.push('📝 ' + T('فيها اختبار', 'Has a test'));
      if(m.videoId) tags.push('🎥 ' + T('فيديو', 'Video'));
      if(isDone(p, m)) tags.push('✓ ' + T('خلصتها', 'Completed'));
      $('.uv-tags').innerHTML = tags.map(t => `<span>${esc(t)}</span>`).join('');
      // الأزرار (نفس الأزرار الأصلية بشغلها)
      [speak, v3d, pdf].forEach(b => { if(b) $('.uv-acts').appendChild(b); });
      // المدرب الذكي
      if(hero){
        const av = hero.querySelector('.ai-hero-avatar'), greet = hero.querySelector('.ai-hero-greet'), tx = hero.querySelector('.ai-hero-text');
        const box = $('.uv-ai'); if(av) box.appendChild(av);
        const t = document.createElement('div'); t.className = 'tx'; if(greet) t.appendChild(greet); if(tx) t.appendChild(tx); if(qa) t.appendChild(qa);
        box.appendChild(t);
      } else if(qa){ $('.uv-ai').appendChild(qa); }
      // الشرح
      const secs = parse(loc(m.content));
      $('.uv-body').innerHTML = renderSecs(secs);
      if(secs.length > 1) $('.uv-toc').innerHTML = secs.map((s, k) => `<a href="#uvs${k}" data-k="${k}">${esc(s.label)}</a>`).join('');
      else $('.uv-toc').remove();
      const toc = $('.uv-toc');
      if(toc) toc.addEventListener('click', e => { const l = e.target.closest('a'); if(!l) return; e.preventDefault(); const s = document.getElementById('uvs' + l.dataset.k); if(s) s.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block:'start'}); });
      // الفيديو
      if(vid){ if(vid.classList.contains('video-link')){ vid.textContent = '▶ ' + T('شوف الفيديوهات', 'Watch videos'); vid.rel = 'noopener'; $('.uv-vid .hd').appendChild(vid); } else $('.uv-vid').appendChild(vid); }
      else $('.uv-vid').remove();
      // آخر الوحدة: خلصت المذاكرة / الاختبار + الوحدة الجاية
      const end = $('.uv-end');
      if(row && row.children.length) end.appendChild(row);
      if(nextM){
        const nb = document.createElement('button'); nb.type = 'button'; nb.className = 'uv-next';
        nb.innerHTML = `${a.state.lang === 'en' ? '→' : '←'} ${T('الوحدة الجاية', 'Next unit')}<small>${idx + 2}. ${esc(loc(nextM.title))}</small>`;
        nb.addEventListener('click', () => { const it = (sidebar || document).querySelector(`.module-item[data-mid="${CSS_ESC(nextM.id)}"]`); scrollTo(0, 0); if(it) it.click(); else { a.stopAllSpeech && a.stopAllSpeech(); a.state.selectedModuleId = nextM.id; a.renderAll(); } });
        end.appendChild(nb);
      }
      if(!end.children.length) end.remove();

      // شيل الشكل القديم وحط الجديد
      if(hero) hero.remove(); if(qa && qa.parentNode === main) qa.remove();
      card.remove();
      main.prepend(uv);

      $('.uv-back').addEventListener('click', () => { const b = document.getElementById('backToProgramsList'); if(b) b.click(); else { a.stopAllSpeech && a.stopAllSpeech(); a.state.traineeView = 'programs'; a.renderAll(); } });
      $('.uv-map').addEventListener('click', () => { if(sidebar) sidebar.classList.add('uv-open'); });

      side(sidebar);
      if(L) L.after(main);
      onScroll();
    }catch(e){ console.error('unit-view enhance failed', e); }
  }

  /* شريط القراءة والقسم الحالي */
  function onScroll(){
    const uv = document.querySelector('main .uv'); if(!uv) return;
    const h = document.documentElement, rp = uv.querySelector('.uv-rp i');
    if(rp) rp.style.width = Math.min(100, (h.scrollTop || document.body.scrollTop) / Math.max(1, h.scrollHeight - h.clientHeight) * 100) + '%';
    const toc = uv.querySelector('.uv-toc'); if(!toc) return;
    let on = 0; uv.querySelectorAll('.uv-sec').forEach((s, k) => { if(s.getBoundingClientRect().top < 170) on = k; });
    [...toc.children].forEach((l, k) => { const was = l.classList.contains('on'); l.classList.toggle('on', k === on); if(k === on && !was){ try{ toc.scrollTo({left: l.offsetLeft - toc.clientWidth / 2 + l.offsetWidth / 2}); }catch(e){} } });
  }
  addEventListener('scroll', onScroll, {passive:true});

  window.__stceUnitView = { enhance, side, _parse: parse };
})();
