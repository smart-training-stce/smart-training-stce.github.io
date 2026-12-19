/* visits.js — «عدد الزيارات»
 * 1) بيعدّ زيارة واحدة لكل متصفح في اليوم (الريفريش وتكرار الفتح في نفس اليوم مش بيتحسبوا).
 *    مش بيعدّ زيارات المحاضر/الأدمن.
 * 2) بيعرض كارت في لوحة المحاضر (للـ Super Admin بس): النهارده، آخر 7 أيام، الإجمالي، ورسم آخر 30 يوم.
 * التخزين: Firestore visits/{YYYY-MM-DD} و visits/_total، حقل count بس (قواعد جولة 11).
 * بيتربط بالمنصة بسطرين في index.html: سطر تحميل الملف، وسطر mount في لوحة التحكم.
 */
(function(){
  const V = '10.14.1';
  const base = `https://www.gstatic.com/firebasejs/${V}/`;
  let fb = null;
  async function load(){
    if(fb) return fb;
    const [app, auth, fs] = await Promise.all([
      import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')
    ]);
    fb = { app, auth, fs };
    return fb;
  }
  // تاريخ اليوم بتوقيت القاهرة
  function dayKey(d){
    const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' });
    return f.format(d || new Date());
  }
  const LS = 'stce-visit-day';
  const firstUser = auth => new Promise(res => {
    let done = false;
    const off = fb.auth.onAuthStateChanged(auth, u => { if(!done){ done = true; try{ off(); }catch(e){} res(u); } });
    setTimeout(() => { if(!done){ done = true; res(auth.currentUser); } }, 8000);
  });

  async function count(){
    try{
      const today = dayKey();
      try{ if(localStorage.getItem(LS) === today) return; }catch(e){}
      await load();
      const app = fb.app.getApp();
      // المحاضر/الأدمن مش بيتحسب
      let tApp = null; try{ tApp = fb.app.getApp('trainerApp'); }catch(e){}
      if(tApp){ const tu = await firstUser(fb.auth.getAuth(tApp)); if(tu) return; }
      const auth = fb.auth.getAuth(app);
      let u = auth.currentUser;
      if(!u){
        u = await new Promise(res => {
          const off = fb.auth.onAuthStateChanged(auth, x => { if(x){ try{ off(); }catch(e){} res(x); } });
          setTimeout(() => res(auth.currentUser), 15000);
        });
      }
      if(!u) return;
      const db = fb.fs.getFirestore(app);
      const inc = fb.fs.increment(1);
      await fb.fs.setDoc(fb.fs.doc(db, 'visits', today), { count: inc }, { merge: true });
      await fb.fs.setDoc(fb.fs.doc(db, 'visits', '_total'), { count: inc }, { merge: true });
      try{ localStorage.setItem(LS, today); }catch(e){}
    }catch(e){ console.warn('visit count skipped', e && e.message); }
  }

  const api = () => window.__stceApi || {};
  const L = (ar, en) => ((api().state || {}).lang === 'en' ? en : ar);
  const fmt = n => Number(n || 0).toLocaleString('en-US');

  async function readStats(){
    await load();
    const db = fb.fs.getFirestore(fb.app.getApp('trainerApp'));
    const days = [];
    const now = new Date();
    for(let i = 29; i >= 0; i--) days.push(dayKey(new Date(now.getTime() - i * 86400000)));
    const snaps = await Promise.all([...days, '_total'].map(k => fb.fs.getDoc(fb.fs.doc(db, 'visits', k))));
    const val = s => (s.exists() && Number(s.data().count)) || 0;
    const series = days.map((k, i) => ({ k, n: val(snaps[i]) }));
    return { series, today: series[29].n, week: series.slice(23).reduce((a, x) => a + x.n, 0), total: val(snaps[30]) };
  }

  function chart(series){
    const W = 600, H = 120, pad = 4, max = Math.max(1, ...series.map(x => x.n));
    const bw = (W - pad * 2) / series.length;
    const bars = series.map((x, i) => {
      const h = Math.round((x.n / max) * (H - 22));
      const X = (pad + i * bw + 1).toFixed(1), Y = H - 16 - h;
      return `<rect x="${X}" y="${Y}" width="${(bw - 2).toFixed(1)}" height="${Math.max(h, x.n ? 2 : 0)}" rx="2" fill="#c9a227"><title>${x.k}: ${x.n}</title></rect>`;
    }).join('');
    const lab = i => `<text x="${(pad + i * bw + bw / 2).toFixed(1)}" y="${H - 3}" font-size="10" text-anchor="middle" fill="#8a8a8a">${series[i].k.slice(5)}</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;" role="img" aria-label="${L('زيارات آخر 30 يوم', 'Visits, last 30 days')}">
      <line x1="0" y1="${H - 16}" x2="${W}" y2="${H - 16}" stroke="#e5e0d5"/>${bars}${lab(0)}${lab(14)}${lab(29)}</svg>`;
  }

  async function mountCard(host){
    try{
      if(!host) return;
      await load();
      let tApp; try{ tApp = fb.app.getApp('trainerApp'); }catch(e){ return; }
      const tu = fb.auth.getAuth(tApp).currentUser;
      if(!tu || String(tu.email || '').toLowerCase() !== 'abeersalah415@gmail.com') return; // Super Admin بس
      const box = document.createElement('div');
      box.id = 'stceVisitsCard';
      box.innerHTML = `<h3 style="margin-top:28px;">${L('👁️ عدد الزيارات', '👁️ Visits')}</h3><div class="card"><div class="small">${L('⏳ بيحمّل…', '⏳ Loading…')}</div></div>`;
      const old = document.getElementById('stceVisitsCard'); if(old) old.remove();
      host.insertAdjacentElement('afterend', box);
      let s;
      try{ s = await readStats(); }
      catch(e){
        box.querySelector('.card').innerHTML = `<div class="small">${L('مش قادر أقرا الزيارات. اتأكد إن قواعد Firebase جولة 11 اتنشرت.', 'Cannot read visits. Make sure Firebase rules round 11 are published.')}</div>`;
        return;
      }
      box.querySelector('.card').innerHTML = `
        <div class="stat-grid" style="margin-bottom:12px;">
          <div class="stat-card"><div class="stat-num">${fmt(s.today)}</div><div class="stat-label">${L('زيارات النهارده', 'Today')}</div></div>
          <div class="stat-card"><div class="stat-num">${fmt(s.week)}</div><div class="stat-label">${L('آخر 7 أيام', 'Last 7 days')}</div></div>
          <div class="stat-card"><div class="stat-num">${fmt(s.total)}</div><div class="stat-label">${L('الإجمالي', 'Total')}</div></div>
        </div>
        <div class="small" style="margin-bottom:4px;">${L('آخر 30 يوم (كل متصفح بيتحسب مرة واحدة في اليوم، وزياراتك كمحاضر مش بتتحسب):', 'Last 30 days (each browser counts once a day; trainer visits are not counted):')}</div>
        ${chart(s.series)}`;
    }catch(e){ console.warn('visits card', e); }
  }

  window.__stceVisits = { mountCard, count };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(count, 1500));
  else setTimeout(count, 1500);
})();
