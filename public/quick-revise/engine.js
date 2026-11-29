/* =====================================================================
   QUICK REVISE — ENGINE (no need to edit when adding content)
   ===================================================================== */
(function(){
'use strict';
const QR = window.QR;
const GAMES = QR.games;
const TYPES = {
  platter:{icon:'🍽️',name:'Plate it'}, bins:{icon:'🗂️',name:'Sort it'}, sequence:{icon:'🔗',name:'Chain it'},
  label:{icon:'🏷️',name:'Label it'}, pairs:{icon:'🃏',name:'Match it'}, odd:{icon:'🎯',name:'Spot it'},
  swipe:{icon:'👆',name:'Fact or Myth'}, gaps:{icon:'🧩',name:'Fill it'}
};
const CLASSES = [-2,-1,0,1,2,3,4,5,6,7,8,9,10,11,12];   // -2 Nursery, -1 LKG, 0 UKG
const PRE = {'-2':'Nursery','-1':'LKG','0':'UKG'};
const clsName = c => PRE[c] || `Class ${c}`;
const parseCls = v => { if (v == null || v === '') return null; const k = String(v).toLowerCase(); const m = {nursery:-2, lkg:-1, ukg:0}; if (k in m) return m[k]; const n = parseInt(k, 10); return CLASSES.includes(n) ? n : null; };
const isYoung = c => c <= 2;   // Nursery–Class 2: read-aloud mode
const SUBJ_ORDER = ['EVS','Science','Physics','Chemistry','Biology','Maths','Accountancy','Business Studies','Economics','History','Political Science','Geography','Social Science','Hindi','Sanskrit','English'];
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const h = s => { const d = document.createElement('div'); d.innerHTML = s.trim(); return d.firstElementChild; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const colorOf = s => QR.colors[s] || '#FF6B35';
const app = $('#app'), layer = $('#drag-layer');

/* ---------- saved progress ---------- */
const Q = new URLSearchParams(location.search);
const RP_UID = (Q.get('uid') || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
const RP_LOCKED = Q.get('locked') === '1' && parseCls(Q.get('class')) !== null;
const RP_SCHOOL = (Q.get('school') || 'Rai Plus Class Learning Hub').slice(0, 80);
const RP_NAME = (Q.get('name') || '').slice(0, 40);
const KEY = RP_UID ? `vis-quickrev-v2:${RP_UID}` : 'vis-quickrev-v2';
let P = {stars:{}, xp:0, streak:0, lastDay:'', mute:false, cls:6, subj:{}};
try { Object.assign(P, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch(e){}
if (RP_NAME && !P.name) P.name = RP_NAME;
P.subj = P.subj || {};
const REV = [1, 3, 7, 14, 30, 60];
const dayStr = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const daysBetween = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
function revUpdate(chKey, stars){
  P.rev = P.rev || {}; const t = dayStr(), r = P.rev[chKey];
  const due = !r || daysBetween(r.last, t) >= REV[Math.min(r.n, REV.length - 1)];
  if (stars >= 2){ if (!r) P.rev[chKey] = {n:0, last:t}; else if (due) P.rev[chKey] = {n:Math.min(r.n + 1, REV.length - 1), last:t}; }
  else if (r && due) P.rev[chKey] = {n:Math.max(0, r.n - 1), last:t};
  const R = P.rev[chKey]; return R ? REV[Math.min(R.n, REV.length - 1)] : null;
}
function dueList(cls){
  const t = dayStr(), out = [];
  Object.entries(P.rev || {}).forEach(([k, r]) => { const c = QR.chapters.find(x => x.key === k); if (!c || c.cls !== cls || !c.ids.length) return; const late = daysBetween(r.last, t) - REV[Math.min(r.n, REV.length - 1)]; if (late >= 0) out.push({c, late, n:r.n}); });
  return out.sort((a, b) => b.late - a.late);
}
function applyUI(){ const u = P.ui || {}; document.body.classList.toggle('ts-1', u.ts === 1); document.body.classList.toggle('ts-2', u.ts === 2); document.body.classList.toggle('calm', !!u.calm); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch(e){} };

const S = { cls: parseCls(Q.get('class')) ?? (CLASSES.includes(P.cls) ? P.cls : 6), subject: Q.get('subject') || null, q:'', open:{} };
try {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage({ type: 'RAI_QR_READY', cls: S.cls, locked: RP_LOCKED, games: GAMES.length, chapters: QR.chapters.length }, window.location.origin);
  }
} catch(e){}

/* ---------- sound ---------- */
let AC;
function sfx(k){
  if (P.mute) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime;
    const notes = {ok:[[660,990]], bad:[[240,160]], pop:[[480,620]], win:[[523,523],[659,659],[784,1046]]}[k] || [[440,440]];
    notes.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain(), s = t + i * .09;
      o.type = k === 'bad' ? 'square' : 'triangle';
      o.frequency.setValueAtTime(f[0], s); o.frequency.exponentialRampToValueAtTime(f[1], s + .14);
      g.gain.setValueAtTime(k === 'bad' ? .05 : .11, s); g.gain.exponentialRampToValueAtTime(.0001, s + .22);
      o.connect(g).connect(AC.destination); o.start(s); o.stop(s + .24);
    });
  } catch(e){}
  if (k === 'bad' && navigator.vibrate) try { navigator.vibrate(40); } catch(e){}
}

/* ---------- read-aloud for young learners ---------- */
let SAY_ON = false;
function say(text){
  if (!SAY_ON || P.mute || !text || !window.speechSynthesis) return;
  try {
    const clean = String(text).replace(/<[^>]+>/g, ' ').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, ' ').trim();
    if (!clean) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = /[\u0900-\u097F]/.test(clean) ? 'hi-IN' : 'en-IN';
    u.rate = 0.85; u.pitch = 1.1;
    speechSynthesis.speak(u);
  } catch(e){}
}
const sayIt = it => say(it.say || it.n || it.t || '');

/* ---------- toast + confetti ---------- */
let toastT;
function toast(html, kind){
  say(html);
  const t = $('#toast'); t.className = 'toast ' + (kind || ''); t.innerHTML = html;
  requestAnimationFrame(() => t.classList.add('on'));
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400);
}
function confetti(n){
  const cols = ['#FF6B35','#FACC15','#22C55E','#3B82F6','#EC4899','#8B5CF6'];
  for (let i = 0; i < (n || 70); i++){
    const c = h(`<i class="cf"></i>`);
    c.style.left = Math.random() * 100 + 'vw'; c.style.background = cols[i % cols.length];
    c.style.animationDuration = 1.6 + Math.random() * 1.6 + 's'; c.style.animationDelay = Math.random() * .4 + 's';
    document.body.appendChild(c); setTimeout(() => c.remove(), 3800);
  }
}

/* ---------- item face ---------- */
function face(it, showName){
  const nm = (showName !== false && it.n) ? `<span class="nm">${it.n}</span>` : '';
  if (it.img)  return `<img class="pic" src="${it.img}" alt="${it.n || ''}" draggable="false">${nm}`;
  if (it.html) return `<span class="art">${it.html}</span>${nm}`;
  if (it.t)    return `<span class="tx">${it.t}</span>`;
  const many = it.e && [...it.e].filter(ch => /\p{Extended_Pictographic}/u.test(ch)).length > 2;
  return `<span class="em${many ? ' many' : ''}">${it.e || ''}</span>${nm}`;
}
const short = it => (it.e ? it.e + ' ' : '') + (it.n || it.t || '');

/* ---------- drag + tap ---------- */
const Drag = {
  sel:null, locked:false,
  clear(){ if (this.sel) this.sel.classList.remove('sel'); this.sel = null; $$('[data-zone].armed').forEach(z => z.classList.remove('armed')); },
  toggle(el){
    if (this.sel === el) return this.clear();
    this.clear(); this.sel = el; el.classList.add('sel');
    $$('[data-zone]').forEach(z => { if (!z.contains(el)) z.classList.add('armed'); }); sfx('pop');
  },
  item(el, o){
    el.classList.add('dg'); el._o = o; el.tabIndex = 0;
    const tap = () => { if (Drag.locked || el.classList.contains('lock')) return; o.tap ? o.tap(el) : Drag.toggle(el); };
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); tap(); } });
    el.addEventListener('pointerdown', e => {
      if (Drag.locked || el.classList.contains('lock') || (e.button && e.button !== 0)) return;
      e.preventDefault();
      const r = el.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
      let gh = null, hov = null;
      try { el.setPointerCapture(e.pointerId); } catch(_){}
      const mv = ev => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!gh && Math.hypot(dx, dy) > 7){
          gh = el.cloneNode(true); gh.classList.add('drag-ghost'); gh.classList.remove('sel');
          gh.style.width = r.width + 'px'; gh.style.height = r.height + 'px';
          layer.appendChild(gh); el.classList.add('dragging'); Drag.clear();
        }
        if (gh){
          gh.style.transform = `translate(${r.left + dx}px,${r.top + dy}px) rotate(3deg) scale(1.08)`;
          const z = zoneAt(ev.clientX, ev.clientY);
          if (z !== hov){ hov && hov.classList.remove('hover'); hov = z; hov && hov.classList.add('hover'); }
        }
      };
      const up = ev => {
        el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
        if (gh){
          gh.remove(); el.classList.remove('dragging'); hov && hov.classList.remove('hover');
          if (ev.type === 'pointerup'){ const z = zoneAt(ev.clientX, ev.clientY); if (z) o.drop(z, el); }
        } else if (ev.type === 'pointerup') tap();
      };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  },
  zone(z){
    if (!(z.tabIndex >= 0)) z.tabIndex = 0;
    const go = e => { if (!Drag.sel || (e.target.closest && e.target.closest('.dg'))) return; const s = Drag.sel; Drag.clear(); s._o.drop(z, s); };
    z.addEventListener('click', go);
    z.addEventListener('keydown', e => { if (e.key === 'Enter') go(e); });
  }
};
function zoneAt(x, y){ const el = document.elementFromPoint(x, y); return el && el.closest('[data-zone]'); }
const pop = el => { try { el.animate([{transform:'scale(.6)'},{transform:'scale(1.15)'},{transform:'scale(1)'}], {duration:260}); } catch(e){} };

/* =====================================================================
   HOME — class → subject → chapters → games
   ===================================================================== */
const starsHtml = n => [1,2,3].map(k => `<span class="${k <= n ? 'on' : ''}">★</span>`).join('');
const subjectsOf = cls => SUBJ_ORDER.filter(s => QR.chapters.some(c => c.cls === cls && c.subject === s && c.ids.length))
  .concat([...new Set(QR.chapters.filter(c => c.cls === cls && c.ids.length).map(c => c.subject))].filter(s => !SUBJ_ORDER.includes(s)));
const gameById = id => GAMES.find(g => g.id === id);
const starsOf = ids => ids.reduce((a, id) => a + (P.stars[id] || 0), 0);

function tile(g){
  return `<button class="tile" data-id="${g.id}" style="--c:${colorOf(g.subject)}"><span class="ti">${g.icon}</span><span><b>${g.title}</b><small>${g.badge || (TYPES[g.type].icon + ' ' + TYPES[g.type].name)}</small><span class="st">${starsHtml(P.stars[g.id] || 0)}</span></span></button>`;
}

function tasksDone(){ let t = {}; try { t = JSON.parse(localStorage.getItem('vis-quickrev-tasks') || '{}'); } catch(e){} const keys = new Set(QR.chapters.filter(c => c.cls === S.cls).map(c => c.key)); return Object.entries(t).filter(([k]) => keys.has(k.split(':')[0])).reduce((a, [, v]) => a + (v || []).length, 0); }
function openSettings(){
  const u = P.ui = P.ui || {}, I = window.QRI18N;
  const seg = (name, opts, cur) => `<div class="set-seg" data-n="${name}">${opts.map(([v, t]) => `<button data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  const o = h(`<div class="overlay"><div class="result settings">
    <h2>⚙️ Settings</h2>
    <label class="set-r"><span>👤 Student name <small>(for the report card)</small></span><input id="set-name" maxlength="40" value="${(P.name || '').replace(/"/g, '&quot;')}" placeholder="e.g. Aarav Yadav"></label>
    ${I ? `<div class="set-r"><span>🌐 Language</span>${seg('lang', [['en', 'English'], ['hi', 'हिंदी']], I.lang)}</div>` : ''}
    <div class="set-r"><span>🔊 Sound</span>${seg('mute', [['0', 'On'], ['1', 'Off']], P.mute ? 1 : 0)}</div>
    <div class="set-r"><span>🔠 Text size</span>${seg('ts', [['0', 'A'], ['1', 'A+'], ['2', 'A++']], u.ts || 0)}</div>
    <div class="set-r"><span>🌿 Calm mode <small>(less animation)</small></span>${seg('calm', [['0', 'Off'], ['1', 'On']], u.calm ? 1 : 0)}</div>
    <button class="btn" data-a="close">Done</button></div></div>`);
  document.body.appendChild(o);
  o.querySelectorAll('.set-seg').forEach(g => g.onclick = e => { const b = e.target.closest('button'); if (!b) return; g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); const v = b.dataset.v, n = g.dataset.n;
    if (n === 'lang') I.set(v); if (n === 'mute') P.mute = v === '1'; if (n === 'ts') u.ts = +v; if (n === 'calm') u.calm = v === '1'; applyUI(); save(); });
  o.querySelector('#set-name').oninput = e => { P.name = e.target.value.trim(); save(); };
  o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-a="close"]')){ o.remove(); renderHome(); } });
}
async function shareCard(R){
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const F = (w, z) => `${w} ${z}px 'Baloo 2', Nunito, system-ui, sans-serif`;
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FF6B35'); g.addColorStop(1, '#7C3AED'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const rr = (X, Y, w, h2, r, c) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h2, r); x.arcTo(X + w, Y + h2, X, Y + h2, r); x.arcTo(X, Y + h2, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); x.fillStyle = c; x.fill(); };
  x.fillStyle = '#fff'; x.font = F(800, 46); x.fillText('⚡ Quick Revise · Progress card', 70, 110);
  x.font = F(600, 30); x.globalAlpha = .9; x.fillText(RP_SCHOOL, 70, 160); x.globalAlpha = 1;
  rr(50, 200, W - 100, H - 260, 40, '#fff');
  x.fillStyle = '#1E293B'; x.font = F(800, 60); x.fillText(P.name || 'My progress', 100, 300);
  x.font = F(600, 32); x.fillStyle = '#64748B'; x.fillText(`${R.className} · ${new Date().toLocaleDateString('en-IN', {day:'numeric', month:'long', year:'numeric'})}`, 100, 350);
  const T = R.total, K = [['🔬', `${T.labsDone}/${T.chapters}`, 'labs explored'], ['⭐', `${T.stars}`, `of ${T.maxStars} stars`], ['🎯', `${T.challenges}`, 'challenges'], ['🔥', `${R.streak}`, 'day streak']];
  K.forEach(([e, v, l], i) => { const X = 100 + i * 225; rr(X, 390, 205, 170, 26, '#F8FAFC'); x.font = F(400, 40); x.fillStyle = '#1E293B'; x.fillText(e, X + 20, 445); x.font = F(800, 44); x.fillText(v, X + 20, 505); x.fillStyle = '#64748B'; x.font = F(600, 22); x.fillText(l, X + 20, 540); });
  let y = 630; x.font = F(800, 34); x.fillStyle = '#1E293B'; x.fillText('Subjects', 100, y); y += 30;
  R.rows.slice(0, 9).forEach(r => { const p = r.maxStars ? r.stars / r.maxStars : 0; y += 62;
    x.fillStyle = '#334155'; x.font = F(700, 30); x.fillText(r.subject, 100, y); x.fillStyle = '#64748B'; x.font = F(600, 24); x.textAlign = 'right'; x.fillText(`${Math.round(p * 100)}% · 🔬 ${r.labsDone}/${r.chapters}`, W - 100, y); x.textAlign = 'left';
    rr(100, y + 14, W - 200, 14, 7, '#F1F5F9'); if (p > 0) rr(100, y + 14, Math.max(14, (W - 200) * p), 14, 7, colorOf(r.subject)); });
  x.fillStyle = '#94A3B8'; x.font = F(600, 24); x.fillText('Play · See · Remember — keep going! 🚀', 100, H - 100);
  window.__lastCard = cv;
  const blob = await new Promise(r => cv.toBlob(r, 'image/png')); if (!blob) return;
  const file = new File([blob], `progress-${R.className.replace(/\s+/g, '-')}.png`, {type:'image/png'});
  try { if (window.claude && typeof window.claude.use === 'function'){ const dl = await window.claude.use('downloads'); if (dl){ try { await dl.save({filename:file.name, data:blob}); } catch(e){ if (e && e.code === 'host_unavailable') alert('Saving is not available in this app. Open the page in a browser to save the card.'); } return; } } } catch(e){}
  try { if (navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file], title:'Quick Revise progress', text:`${P.name || 'My'} progress — ${R.className}`}); return; } } catch(e){ if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function reportData(cls){
  let tk = {}; try { tk = JSON.parse(localStorage.getItem('vis-quickrev-tasks') || '{}'); } catch(e){}
  const rows = subjectsOf(cls).map(sub => {
    const chs = QR.chapters.filter(c => c.cls === cls && c.subject === sub && c.ids.length), ids = chs.flatMap(c => c.ids);
    const labs = window.LAB ? chs.filter(c => window.LAB.done(c.key)).length : 0;
    const ch = Object.entries(tk).filter(([k]) => chs.some(c => c.key === k.split(':')[0])).reduce((a, [, v]) => a + (v || []).length, 0);
    return {subject:sub, chapters:chs.length, labsDone:labs, stars:starsOf(ids), maxStars:ids.length * 3, challenges:ch};
  });
  const sum = k => rows.reduce((a, r) => a + r[k], 0);
  return {cls, className:clsName(cls), rows, total:{chapters:sum('chapters'), labsDone:sum('labsDone'), stars:sum('stars'), maxStars:sum('maxStars'), challenges:sum('challenges')}, streak:P.streak || 0, xp:P.xp || 0, at:new Date().toISOString()};
}
function renderReport(){
  const R = reportData(S.cls), pct = (a, b) => b ? Math.round(a / b * 100) : 0, T = R.total;
  const badge = p => p >= 90 ? '🏆' : p >= 60 ? '🥇' : p >= 30 ? '🥈' : p > 0 ? '🥉' : '🌱';
  document.documentElement.style.setProperty('--c', '#FF6B35');
  app.innerHTML = `<header class="ghead"><button class="x" aria-label="Back">✕</button><div class="gtitle"><b>🏅 My progress report</b><small>${R.className} · Quick Revise</small></div><button class="hd-ic" id="rp-share" title="Share with parents" aria-label="Share with parents">📤</button><button class="tour-btn" id="rp-print">🖨️ Print</button></header>
  <section class="report" id="rp">
    <div class="rp-top"><div><h2>${P.name ? P.name + ' · ' : ''}${R.className} · Progress report</h2><p>${new Date().toLocaleDateString('en-IN', {day:'numeric', month:'long', year:'numeric'})} · ${RP_SCHOOL}</p></div><div class="rp-badge">${badge(pct(T.stars, T.maxStars))}</div></div>
    <div class="rp-kpis"><div><b>${T.labsDone}/${T.chapters}</b><small>🔬 labs explored</small></div><div><b>${T.stars}/${T.maxStars}</b><small>⭐ stars</small></div><div><b>${T.challenges}</b><small>🎯 challenges</small></div><div><b>${R.streak}</b><small>🔥 day streak</small></div></div>
    <table class="rp-t"><tr><th>Subject</th><th>🔬 Labs</th><th>⭐ Stars</th><th>🎯</th><th></th></tr>
    ${R.rows.map(r => { const p = pct(r.stars, r.maxStars); return `<tr><td style="--c:${colorOf(r.subject)}"><i class="rp-dot"></i>${r.subject}</td><td>${r.labsDone}/${r.chapters}</td><td><div class="rp-bar"><i style="width:${p}%;background:${colorOf(r.subject)}"></i></div><small>${r.stars}/${r.maxStars} (${p}%)</small></td><td>${r.challenges}</td><td>${badge(p)}</td></tr>`; }).join('')}</table>
    <p class="rp-note">🌱 start · 🥉 30% · 🥈 60% · 🥇 90% · 🏆 almost everything! Progress is saved on this device.</p>
  </section>`;
  $('.x').onclick = () => { try { history.replaceState(null, '', location.pathname); } catch(e){} renderHome(); };
  $('#rp-share').onclick = () => shareCard(R);
  $('#rp-print').onclick = () => { document.body.classList.add('print-report'); setTimeout(() => { window.print(); setTimeout(() => document.body.classList.remove('print-report'), 500); }, 50); };
  try { history.replaceState(null, '', location.pathname + '?report'); } catch(e){}
  try { (window.parent !== window ? window.parent : window).postMessage({source:'vis-quick-revision', type:'progress-report', report:R}, '*'); } catch(e){}
  window.scrollTo(0, 0);
}
function dueCard(){
  const L = dueList(S.cls); if (!L.length) return '';
  return `<div class="due"><div class="due-h"><b>🔁 Due for revision · ${L.length}</b><small>Quick replay keeps it in memory</small></div><div class="due-l">${L.slice(0, 6).map(x => `<button class="due-i" data-due="${x.c.key}" style="--c:${colorOf(x.c.subject)}"><b>${x.c.chapter}</b><small>${x.c.subject}${x.late > 0 ? ` · ${x.late} day${x.late > 1 ? 's' : ''} late` : ' · today'}</small></button>`).join('')}</div></div>`;
}
function lastLab(){ if (!window.LAB) return ''; let L = null; try { L = JSON.parse(localStorage.getItem('vis-quickrev-last') || 'null'); } catch(e){}
  const c = L && QR.chapters.find(x => x.key === L.key); if (!c || c.cls !== S.cls) return '';
  return `<button class="today cont" data-today="${c.key}" style="--c:${QR.colors[c.subject] || '#6366F1'}"><span style="font-size:30px">↩️</span><span style="flex:1;min-width:0"><b>Continue: ${c.chapter}</b><small>${c.subject}${c.ch != null ? ' · Ch ' + c.ch : ''} · ${window.LAB.done(c.key) ? 'lab done ✅ — revisit it' : 'pick up where you left off'}</small></span><span>›</span></button>`; }
function todayLab(){
  if (!window.LAB) return '';
  const pool = QR.chapters.filter(c => c.cls === S.cls && c.ids.length);
  const left = pool.filter(c => !window.LAB.done(c.key)), list = left.length ? left : pool;
  if (!list.length) return '';
  const d = new Date(), seed = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
  const c = list[seed % list.length];
  return `<button class="today" data-today="${c.key}" style="--c:${QR.colors[c.subject] || '#6366F1'}"><span style="font-size:30px">🔬</span><span style="flex:1;min-width:0"><b>Today's lab: ${c.chapter}</b><small>${c.subject}${c.ch != null ? ' · Ch ' + c.ch : ''} · ${left.length ? left.length + ' labs left to explore' : 'all labs done — revisit one!'}</small></span><span>›</span></button>`;
}
function renderHome(){
  Drag.clear(); Drag.locked = false; SAY_ON = false; document.body.classList.remove('young'); try { speechSynthesis.cancel(); } catch(e){}
  document.documentElement.style.setProperty('--c', '#FF6B35');
  const subs = subjectsOf(S.cls);
  if (!S.subject || !subs.includes(S.subject)) S.subject = (P.subj[S.cls] && subs.includes(P.subj[S.cls])) ? P.subj[S.cls] : subs[0];
  const clsIds = GAMES.filter(g => g.cls === S.cls).map(g => g.id);
  const got = starsOf(clsIds), max = clsIds.length * 3;
  app.innerHTML = `
  <header class="top">
    <div class="brand"><span class="logo">⚡</span><div><b>Quick Revise</b><small>Play · See · Remember</small></div></div>
    <div class="pills"><span class="pill" title="Day streak">🔥 ${P.streak || 0}</span><span class="pill">⭐ ${P.xp || 0}</span>${window.QRI18N ? `<button class="pill" id="lang" aria-label="हिंदी / English">${window.QRI18N.lang === 'hi' ? 'EN' : 'हिं'}</button>` : ''}<button class="pill" id="settings" aria-label="Settings">⚙️</button></div>
  </header>
  <nav class="rail">${(RP_LOCKED ? [S.cls] : CLASSES).map(c => `<button class="chip ${c === S.cls ? 'on' : ''}" data-cls="${c}">${clsName(c)}${RP_LOCKED ? ' · Locked' : ''}</button>`).join('')}</nav>
  <section class="hero">
    <div class="big">🏆</div>
    <div style="flex:1;min-width:0"><h2>${clsName(S.cls)}</h2><p>${got} / ${max} stars · ${clsIds.length} games${window.LAB ? ` · 🔬 ${QR.chapters.filter(c => c.cls === S.cls && c.ids.length && window.LAB.done(c.key)).length}/${QR.chapters.filter(c => c.cls === S.cls && c.ids.length).length} labs${tasksDone() ? ` · 🎯 ${tasksDone()} challenges` : ''}` : ''}</p><div class="meter"><i style="width:${max ? got / max * 100 : 0}%"></i></div></div>
    ${clsIds.length ? `<button class="go" id="surprise">🎲 Surprise</button>` : ''}
  </section>
  ${dueCard()}${lastLab()}${todayLab()}
  <div class="rep-row"><button class="rep-btn" id="report">🏅 My progress report</button>${window.LAB && window.LAB.lesson ? `<button class="rep-btn les-btn" id="lesson">🎒 My lesson${window.LAB.lessonCount() ? ` · ${window.LAB.lessonCount()}` : ''}</button>` : ''}</div>
  <nav class="rail wrap">${subs.map(s => `<button class="chip sm ${s === S.subject ? 'on' : ''}" data-sub="${s}">${s}</button>`).join('')}</nav>
  <input class="search" id="q" type="search" placeholder="🔍 Search a topic… e.g. magnet, cell, acid" value="${S.q.replace(/"/g, '&quot;')}">
  <main id="list"></main>`;
  $$('[data-cls]').forEach(b => b.onclick = () => { if (RP_LOCKED) return; S.cls = +b.dataset.cls; P.cls = S.cls; S.subject = null; S.q = ''; save(); renderHome(); });
  $$('[data-sub]').forEach(b => b.onclick = () => { S.subject = b.dataset.sub; P.subj[S.cls] = S.subject; save(); renderHome(); });
  const mu = $('#mute'); if (mu) mu.onclick = () => { P.mute = !P.mute; save(); renderHome(); };
  $('#q').addEventListener('input', e => { S.q = e.target.value; renderList(); });
  $$('[data-due]').forEach(b => b.onclick = () => { const c = QR.chapters.find(x => x.key === b.dataset.due); if (c) openGame(c.ids[Math.floor(Math.random() * c.ids.length)]); });
  $$('[data-today]').forEach(td => td.onclick = () => window.LAB.open(td.dataset.today));
  const lg = $('#lang'); if (lg) lg.onclick = () => window.QRI18N.toggle();
  const sg = $('#settings'); if (sg) sg.onclick = openSettings;
  const rb = $('#report'); if (rb) rb.onclick = () => renderReport();
  const lb = $('#lesson'); if (lb) lb.onclick = () => window.LAB.lesson(S.cls);
  const sp = $('#surprise');
  if (sp) sp.onclick = () => {
    const pool = GAMES.filter(g => g.cls === S.cls && (P.stars[g.id] || 0) < 3);
    const list = pool.length ? pool : GAMES.filter(g => g.cls === S.cls);
    openGame(list[Math.random() * list.length | 0].id);
  };
  const on = $('.rail .chip.on'); if (on && on.scrollIntoView) try { on.scrollIntoView({inline:'center', block:'nearest'}); } catch(e){}
  renderList();
}

function renderList(){
  const box = $('#list'); if (!box) return;
  const q = S.q.trim().toLowerCase();
  if (q){
    const hits = GAMES.filter(g => g.cls === S.cls && (g.title + ' ' + g.chapter + ' ' + g.subject).toLowerCase().includes(q));
    const sh = [];
    if (window.LAB && window.LAB.simsFor && q.length >= 2) QR.chapters.filter(c => c.cls === S.cls && c.ids.length).forEach(c => window.LAB.simsFor(c).forEach(x => { if ((x.title + ' ' + (x.badge || '') + ' ' + c.chapter).toLowerCase().includes(q) && sh.length < 12) sh.push([c, x]); }));
    const simHtml = sh.length ? `<h4 class="sr-h">🔬 Labs & simulations</h4><div class="sr">${sh.map(([c, x]) => `<button class="sr-i" data-k="${c.key}" data-s="${x.id}" style="--c:${colorOf(c.subject)}"><span>${(x.badge || '🧪').split(' ')[0]}</span><b>${x.title}</b><small>${c.subject} · ${c.chapter}</small></button>`).join('')}</div>` : '';
    box.innerHTML = simHtml + (hits.length ? `${sh.length ? '<h4 class="sr-h">🎮 Games</h4>' : ''}<div class="tiles">${hits.map(tile).join('')}</div>` : (sh.length ? '' : `<div class="empty">No games or labs for “${S.q}” in ${clsName(S.cls)} yet.</div>`));
    $$('.sr-i', box).forEach(b => b.onclick = () => window.LAB.open(b.dataset.k, {sim:b.dataset.s}));
  } else {
    const chs = QR.chapters.filter(c => c.cls === S.cls && c.subject === S.subject && c.ids.length);
    box.innerHTML = chs.map(c => {
      const g = starsOf(c.ids), m = c.ids.length * 3, open = S.open[c.key];
      return `<section class="chap ${open ? 'open' : ''}" style="--c:${colorOf(c.subject)}" data-key="${c.key}">
        <button class="chap-h"><span class="chap-no">${c.ch != null ? c.ch : (c.icon || '•')}</span>
          <span class="chap-t"><b>${c.chapter}</b><small>${window.LAB ? (window.LAB.done(c.key) ? '🔬 Lab ✅ · ' : '🔬 Lab · ') : ''}${c.ids.length} game${c.ids.length === 1 ? '' : 's'} · ${g}/${m} ⭐</small><span class="chap-meter"><i style="width:${g / m * 100}%"></i></span></span>
          <span class="chev">›</span></button>
        <div class="chap-body">${open ? `<div class="chap-acts">${window.LAB ? `<button class="learn">🔬 Learn it · Lab</button>` : ''}<button class="playall">▶ Play whole chapter</button></div><div class="tiles">${c.ids.map(id => tile(gameById(id))).join('')}</div>` : ''}</div>
      </section>`;
    }).join('') || `<div class="empty">Games coming soon ✨</div>`;
    $$('.chap', box).forEach(sec => {
      const key = sec.dataset.key;
      $('.chap-h', sec).onclick = () => { S.open[key] = !S.open[key]; renderList(); };
      const ln = $('.learn', sec);
      if (ln) ln.onclick = () => window.LAB.open(key);
      const pa = $('.playall', sec);
      if (pa) pa.onclick = () => {
        const c = QR.chapters.find(x => x.key === key);
        openGame(c.ids.find(id => (P.stars[id] || 0) < 3) || c.ids[0]);
      };
    });
  }
  $$('.tile', box).forEach(b => b.onclick = () => openGame(b.dataset.id));
}

/* =====================================================================
   GAME SHELL
   ===================================================================== */
let keyHandler = null;
function setKeys(fn){ if (keyHandler) document.removeEventListener('keydown', keyHandler); keyHandler = fn; if (fn) document.addEventListener('keydown', fn); }

function openGame(id){
  const g = gameById(id); if (!g) return renderHome();
  setKeys(null); Drag.clear(); Drag.locked = false;
  $$('.overlay').forEach(o => o.remove());
  S.open[g.chKey] = true;
  SAY_ON = isYoung(g.cls); document.body.classList.toggle('young', SAY_ON);
  document.documentElement.style.setProperty('--c', colorOf(g.subject));
  app.innerHTML = `
    <header class="ghead">
      <button class="x" aria-label="Close">✕</button>
      <div class="gtitle"><b>${g.icon} ${g.title}</b><small>${clsName(g.cls)} · ${g.subject}${g.ch != null ? ' · Ch ' + g.ch : ''} · ${g.chapter}</small></div>
      <div class="gscore"><span class="combo"></span><span class="pts">⭐ 0</span></div>
    </header>
    <div class="bar"><i></i></div>
    <div class="stage"></div>
    <footer class="gfoot"></footer>`;
  window.scrollTo(0, 0);
  $('.x').onclick = () => { setKeys(null); $$('.overlay').forEach(o => o.remove()); renderHome(); };
  const stage = $('.stage'), foot = $('.gfoot');
  stage.addEventListener('click', e => { const r = e.target.closest('.rhead'); if (r) say(r.querySelector('b') ? r.querySelector('b').textContent : ''); });
  const st = {hits:0, miss:0, combo:0, best:0, pts:0, t0:Date.now()};
  const upd = () => {
    $('.pts').textContent = '⭐ ' + st.pts;
    const c = $('.combo'); c.classList.toggle('on', st.combo >= 3); c.textContent = '🔥 x' + st.combo;
  };
  const ctx = {
    st,
    hit(quiet){ st.hits++; st.combo++; st.best = Math.max(st.best, st.combo); st.pts += 10 + Math.min(st.combo, 5) * 2; if (!quiet) sfx('ok'); upd(); },
    miss(w, quiet){ st.miss += (w == null ? 1 : w); st.combo = 0; if (!quiet) sfx('bad'); upd(); },
    progress(i, n){ const b = $('.bar i'); if (b) b.style.width = Math.min(100, i / n * 100) + '%'; },
    tip: toast,
    button(label, fn, disabled){
      foot.innerHTML = ''; if (!label) return;
      const b = h(`<button class="btn">${label}</button>`); b.disabled = !!disabled; b.onclick = fn; foot.appendChild(b);
    },
    concept(c, next){
      const o = h(`<div class="overlay"><div class="ccard">
        <div class="cc-ico">${c.icon || '💡'}</div><h3>${c.title}</h3>${c.text ? `<p>${c.text}</p>` : ''}
        ${c.emojis ? `<div class="cc-em">${c.emojis}</div>` : ''}${c.html || ''}
        <button class="btn">${c.btn || 'Next ▶'}</button></div></div>`);
      document.body.appendChild(o); say(c.title + '. ' + (c.text || ''));
      $('.btn', o).onclick = () => { o.remove(); next && next(); };
    },
    finish(){ setKeys(null); finishGame(g, st); }
  };
  ctx.button(null);
  try { ENGINES[g.type](stage, g, ctx); }
  catch(e){ console.error(e); stage.innerHTML = `<div class="empty">This game has a content error. Please tell your teacher. (${g.id})</div>`; }
}

function nextGameOf(g){
  const list = QR.chapters.filter(c => c.cls === g.cls && c.subject === g.subject).flatMap(c => c.ids).map(gameById);
  return list[(list.indexOf(g) + 1) % list.length];
}

function finishGame(g, st){
  Drag.locked = true;
  const b = $('.bar i'); if (b) b.style.width = '100%';
  const total = st.hits + st.miss, pct = Math.round((total ? st.hits / total : 1) * 100);
  const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
  const xp = pct + stars * 10 + st.best * 2;
  P.stars[g.id] = Math.max(P.stars[g.id] || 0, stars);
  const nextRev = g.chKey ? revUpdate(g.chKey, stars) : null;
  P.xp = (P.xp || 0) + xp;
  const today = new Date().toISOString().slice(0, 10), yest = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  if (P.lastDay !== today){ P.streak = P.lastDay === yest ? (P.streak || 0) + 1 : 1; P.lastDay = today; }
  save();
  sfx('win'); if (stars >= 2) confetti(stars === 3 ? 110 : 50);
  say(['', 'Good try!', 'Great job!', 'Superstar!'][stars]);

  const payload = {source:'vis-quick-revision', type:'game-complete', gameId:g.id, cls:g.cls, subject:g.subject,
    chapterNo:g.ch, chapter:g.chapter, gameType:g.type, title:g.title, accuracy:pct, stars, xp, hits:st.hits, misses:st.miss,
    bestCombo:st.best, timeSec:Math.round((Date.now() - st.t0) / 1000)};
  try { if (window.parent !== window) window.parent.postMessage(payload, '*'); } catch(e){}
  try { window.VISQuickRevision.onComplete && window.VISQuickRevision.onComplete(payload); } catch(e){}

  const nx = nextGameOf(g);
  const sameCh = nx && nx.chKey === g.chKey;
  const o = h(`<div class="overlay"><div class="result">
    <div class="r-stars">${[1,2,3].map(k => `<span class="${k <= stars ? 'on' : ''}" style="animation-delay:${k * .2}s">★</span>`).join('')}</div>
    <h2>${['', 'Nice try! 💪', 'Great job! 🎉', 'Superstar! 🌟'][stars]}</h2>
    <div class="r-stats"><div><b>${pct}%</b><small>accuracy</small></div><div><b>+${xp}</b><small>XP</small></div><div><b>🔥${st.best}</b><small>best combo</small></div></div>
    ${nextRev ? `<div class="r-rev">🔁 Next revision of this chapter: <b>${nextRev === 1 ? 'tomorrow' : 'in ' + nextRev + ' days'}</b></div>` : '<div class="r-rev">🔁 Get 2 ⭐ or more to start revision reminders for this chapter</div>'}
    ${g.ideas && g.ideas.length ? `<div class="r-ideas"><h4>🧠 Remember</h4>${g.ideas.map(([e, t]) => `<div class="idea"><span>${e}</span>${t}</div>`).join('')}</div>` : ''}
    <div class="r-btns"><button class="btn ghost" data-a="again">↻ Again</button>${nx && nx !== g ? `<button class="btn" data-a="next">${sameCh ? 'Next game ▶' : 'Next chapter ▶'}</button>` : ''}</div>
    <button class="link" data-a="home">All chapters</button>
  </div></div>`);
  document.body.appendChild(o);
  o.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (!a) return;
    o.remove();
    if (a.dataset.a === 'again') openGame(g.id);
    else if (a.dataset.a === 'next') openGame(nx.id);
    else renderHome();
  });
}

/* =====================================================================
   GAME ENGINES
   ===================================================================== */
const ENGINES = {};

/* 1. PLATTER */
ENGINES.platter = (stage, g, ctx) => {
  let r = 0;
  const round = () => {
    Drag.locked = false;
    const R = g.rounds[r]; ctx.progress(r, g.rounds.length);
    const has = (it, tag) => it.tags.includes(tag);
    const pos = shuffle(g.items.filter(i => has(i, R.tag))).slice(0, g.perRoundRight || 5);
    const neg = shuffle(g.items.filter(i => !has(i, R.tag) && !(i.also || []).includes(R.tag))).slice(0, (g.perRound || 12) - pos.length);
    stage.innerHTML = `
      <div class="rhead"><span class="rh-ico">${R.icon}</span><div><b>${R.label}</b><small>${R.hint}</small></div></div>
      <div class="plate-wrap"><div class="plate" data-zone="plate"><div class="plate-in"></div><span class="plate-hint">drag or tap ⬇</span></div></div>
      <div class="tray" data-zone="tray"></div>`;
    const plate = $('.plate', stage), pin = $('.plate-in', stage), tray = $('.tray', stage);
    say(R.say || (R.label + '. ' + R.hint));
    const refresh = () => { plate.classList.toggle('has', pin.children.length > 0); ctx.button(`${g.serve || 'Serve'} ${R.icon}`, check, pin.children.length === 0); };
    const move = (el, toPlate) => { (toPlate ? pin : tray).appendChild(el); pop(el); sfx('pop'); if (toPlate) sayIt(el._it); refresh(); };
    shuffle(pos.concat(neg)).forEach(it => {
      const el = h(`<div class="food">${face(it)}</div>`); el._it = it; tray.appendChild(el);
      Drag.item(el, { drop:(z, el) => move(el, z === plate), tap:el => move(el, el.parentNode !== pin) });
    });
    refresh();
    function check(){
      Drag.locked = true; ctx.button(null);
      const fixes = [];
      $$('.food', stage).forEach(el => {
        const it = el._it, good = has(it, R.tag), on = el.parentNode === pin;
        if (on && good){ el.classList.add('ok'); ctx.hit(true); }
        else if (on && !good){ el.classList.add('bad'); ctx.miss(1, true); fixes.push(`<span class="fix">${short(it)} → ${it.tags.map(t => g.tagNames[t] || t).join(' + ')}</span>`); }
        else if (!on && good){ el.classList.add('missed'); ctx.miss(1, true); fixes.push(`<span class="fix m">${short(it)} was ${g.tagNames[R.tag]} too</span>`); }
      });
      sfx(fixes.length ? 'bad' : 'win'); if (!fixes.length) confetti(40);
      setTimeout(() => ctx.concept({
        icon:R.icon, title:R.label, text:R.idea,
        emojis:g.items.filter(i => has(i, R.tag)).map(i => i.e).join(''),
        html:fixes.length ? `<div class="fixes">${fixes.join('')}</div>` : `<div class="fixes"><span class="fix" style="background:var(--okb);color:#166534">Perfect! ✨</span></div>`,
        btn:r < g.rounds.length - 1 ? 'Next round ▶' : 'Finish 🏁'
      }, () => { r++; r < g.rounds.length ? round() : ctx.finish(); }), 1100);
    }
  };
  round();
};

/* 2. BINS */
ENGINES.bins = (stage, g, ctx) => {
  const items = shuffle(g.items.slice()).slice(0, g.count || g.items.length);
  let i = 0, cur = null, busy = false;
  stage.innerHTML = `
    ${g.prompt ? `<div class="rhead"><span class="rh-ico">${g.icon}</span><div><b>${g.prompt}</b>${g.hint ? `<small>${g.hint}</small>` : ''}</div></div>` : ''}
    <div class="deck"><div class="slot"></div><div class="left"></div></div>
    <div class="bins">${g.bins.map(b => `<div class="bin" data-zone="bin" data-b="${b.id}"><div class="bin-ico">${b.icon || ''}</div><b>${b.label}</b>${b.sub ? `<small>${b.sub}</small>` : ''}<div class="pile"></div></div>`).join('')}</div>`;
  const slot = $('.slot', stage), left = $('.left', stage), bins = $$('.bin', stage);
  let timeUp = false, tick = null;
  if (g.timer){
    let t = g.timer;
    left.insertAdjacentHTML('afterend', `<div class="timer">⏱️ <b>${t}</b>s</div>`);
    const tb = $('.timer b', stage);
    tick = setInterval(() => {
      if (!document.body.contains(stage)) return clearInterval(tick);
      t--; tb.textContent = t; if (t <= 10) tb.parentNode.classList.add('low');
      if (t <= 0){ clearInterval(tick); timeUp = true; busy = true; ctx.miss(items.length - i, true); ctx.tip('⏰ Time up!', 'bad'); setTimeout(() => ctx.finish(), 900); }
    }, 1000);
  }
  const binOf = id => g.bins.find(b => b.id === id);
  bins.forEach(b => b.addEventListener('click', () => place(b)));
  if (!SAY_ON) ctx.tip('Drag the card — or tap a bin'); else if (g.prompt) say(g.prompt);
  function next(){
    ctx.progress(i, items.length);
    if (timeUp) return;
    if (i >= items.length){ clearInterval(tick); if (g.timer) ctx.st.pts += Math.max(0, parseInt($('.timer b', stage).textContent, 10)) * 2; return setTimeout(() => ctx.finish(), 300); }
    const it = items[i];
    cur = h(`<div class="card enter">${face(it, g.showNames !== false)}</div>`); cur._it = it;
    slot.innerHTML = ''; slot.appendChild(cur); setTimeout(() => sayIt(it), g.prompt && i === 0 ? 1600 : 150);
    Drag.item(cur, { drop:z => place(z), tap:el => { el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); sayIt(el._it); } });
    left.textContent = `${items.length - i} left`; busy = false;
  }
  function place(b){
    if (busy || !cur || !b.classList.contains('bin')) return;
    busy = true;
    const it = cur._it, ok = it.bin === b.dataset.b;
    const right = bins.find(x => x.dataset.b === it.bin);
    const name = it.n || it.t || '';
    if (ok){ ctx.hit(); b.classList.add('flash-ok'); if (it.tip) ctx.tip(`✓ ${it.e ? it.e + ' ' : ''}${name} · ${it.tip}`, 'ok'); }
    else {
      ctx.miss(); b.classList.add('flash-bad'); right.classList.add('flash-ok');
      ctx.tip(`${it.e ? it.e + ' ' : ''}${name} → ${binOf(it.bin).label}${it.tip ? ' · ' + it.tip : ''}`, 'bad');
    }
    cur.classList.add('gone');
    const mini = it.html ? `<span class="mini ${ok ? '' : 'fix'}">${it.html}</span>`
      : it.e ? `<span class="mini ${ok ? '' : 'fix'}">${it.e}</span>` : `<span class="mini t ${ok ? '' : 'fix'}">${it.t}</span>`;
    setTimeout(() => $('.pile', right).insertAdjacentHTML('beforeend', mini), 250);
    setTimeout(() => { bins.forEach(x => x.classList.remove('flash-ok', 'flash-bad')); i++; next(); }, g.timer ? (ok ? 300 : 1100) : (ok ? (it.tip ? 1100 : 520) : 1900));
  }
  next();
};

/* 3. SEQUENCE */
ENGINES.sequence = (stage, g, ctx) => {
  const n = g.items.length; let tries = 0;
  let order = shuffle(g.items.map((it, k) => Object.assign({}, it, {k})));
  while (n > 1 && order.every((it, k) => it.k === k)) order = shuffle(order);
  stage.innerHTML = `
    <div class="rhead"><span class="rh-ico">${g.head || g.icon || '🔗'}</span><div><b>${g.prompt || 'Put in order'}</b><small>${g.hint || 'Tap or drag in order'}</small></div></div>
    <div class="chain">${g.items.map((_, k) => `<div class="sl" data-zone="slot" data-k="${k}"><span class="no">${k + 1}</span><div class="hold"></div><small class="sub"></small></div>`).join('<span class="arr">➜</span>')}</div>
    <div class="tray pool" data-zone="pool"></div>`;
  const slots = $$('.sl', stage), pool = $('.pool', stage), holdOf = s => $('.hold', s);
  const refresh = () => {
    slots.forEach(s => s.classList.toggle('filled', !!holdOf(s).children.length));
    ctx.progress(slots.filter(s => s.classList.contains('ok')).length, n);
    ctx.button('Check ✓', check, slots.some(s => !holdOf(s).children.length));
  };
  const put = (el, z) => {
    if (z.classList.contains('sl')){
      if (z.classList.contains('ok')) return;
      const hold = holdOf(z), old = hold.firstElementChild;
      if (old && old !== el){ const from = el.parentNode; (from.classList.contains('hold') ? from : pool).appendChild(old); }
      hold.appendChild(el);
    } else pool.appendChild(el);
    pop(el); sfx('pop'); if (z.classList.contains('sl')) sayIt(el._it); refresh();
  };
  say(g.prompt);
  order.forEach(it => {
    const el = h(`<div class="chip-it">${face(it)}</div>`); el._it = it; pool.appendChild(el);
    Drag.item(el, { drop:(z, el) => put(el, z), tap:el => {
      if (el.parentNode === pool){ const s = slots.find(s => !holdOf(s).children.length); if (s) put(el, s); } else put(el, pool);
    }});
  });
  refresh();
  function check(){
    tries++; let bad = 0;
    slots.forEach((s, k) => {
      if (s.classList.contains('ok')) return;
      const el = holdOf(s).firstElementChild;
      if (el._it.k === k){ s.classList.add('ok'); el.classList.add('lock'); ctx.hit(true); $('.sub', s).textContent = g.items[k].sub || ''; }
      else { s.classList.add('bad'); ctx.miss(1, true); bad++; }
    });
    refresh();
    if (!bad){
      sfx('win'); confetti(50); ctx.button(null);
      setTimeout(() => ctx.concept({
        icon:g.reveal ? g.reveal.icon : '🔗', title:g.reveal ? g.reveal.title : 'Chain complete!', text:g.reveal ? g.reveal.text : '',
        html:`<div class="fnlist">${g.items.map(it => `<div class="fn"><span class="e">${it.e || ''}</span><div><b>${it.n || it.t}</b>${it.sub ? ` · ${it.sub}` : ''}</div></div>`).join('')}</div>`,
        btn:'Finish 🏁'
      }, ctx.finish), 800);
    } else {
      sfx('bad');
      const fb = slots.findIndex(s => s.classList.contains('bad'));
      ctx.tip(tries >= 2 ? `💡 Step ${fb + 1}: ${short(g.items[fb])}` : `${n - bad}/${n} right · fix the red ones`, tries >= 2 ? '' : 'bad');
      setTimeout(() => {
        slots.filter(s => s.classList.contains('bad')).forEach(s => { s.classList.remove('bad'); const el = holdOf(s).firstElementChild; if (el) pool.appendChild(el); });
        refresh();
      }, 900);
    }
  }
};

/* 4. LABEL */
ENGINES.label = (stage, g, ctx) => {
  const W = g.w || 400, H = g.h || 300, n = g.spots.length; let tries = 0;
  stage.innerHTML = `
    <div class="rhead"><span class="rh-ico">🏷️</span><div><b>Label it</b><small>Drag a name to a number · or tap name → tap number · tap a number to undo</small></div></div>
    <div class="diagram"><svg viewBox="0 0 ${W} ${H}">${g.svg}</svg><div class="pinbox">${g.spots.map((s, k) =>
      `<div class="pin ${s.x / W < .15 ? 'L' : s.x / W > .85 ? 'R' : ''}" data-zone="pin" data-k="${k}" style="left:${s.x / W * 100}%;top:${s.y / H * 100}%"><span class="dot">${k + 1}</span><div class="pl"></div></div>`).join('')}</div></div>
    <div class="tray labels" data-zone="tray"></div>`;
  const pins = $$('.pin', stage), tray = $('.labels', stage), plOf = p => $('.pl', p);
  const refresh = () => {
    pins.forEach(p => p.classList.toggle('filled', !!plOf(p).children.length));
    ctx.progress(pins.filter(p => p.classList.contains('ok')).length, n);
    ctx.button('Check ✓', check, pins.some(p => !plOf(p).children.length));
  };
  const put = (el, z) => {
    if (z.classList.contains('pin')){
      if (z.classList.contains('ok')) return;
      const pl = plOf(z), old = pl.firstElementChild;
      if (old && old !== el){ const from = el.parentNode; (from.classList.contains('pl') ? from : tray).appendChild(old); }
      pl.appendChild(el);
    } else tray.appendChild(el);
    pop(el); sfx('pop'); refresh();
  };
  pins.forEach(p => p.addEventListener('click', () => {
    if (Drag.sel || Drag.locked || p.classList.contains('ok')) return;
    const el = plOf(p).firstElementChild; if (el) put(el, tray);
  }));
  Drag.zone(tray); pins.forEach(Drag.zone);
  shuffle(g.spots.map((s, k) => Object.assign({}, s, {k}))).forEach(s => {
    const el = h(`<div class="lab">${s.n}</div>`); el._it = s; tray.appendChild(el);
    Drag.item(el, {drop:(z, el) => put(el, z)});
  });
  refresh();
  function check(){
    tries++; let bad = 0; Drag.clear();
    pins.forEach((p, k) => {
      if (p.classList.contains('ok')) return;
      const el = plOf(p).firstElementChild;
      if (el._it.k === k){ p.classList.add('ok'); el.classList.add('lock'); ctx.hit(true); }
      else { p.classList.add('bad'); ctx.miss(1, true); bad++; }
    });
    refresh();
    if (!bad){
      sfx('win'); confetti(60); ctx.button(null);
      setTimeout(() => ctx.concept({
        icon:g.icon, title:'What each part does',
        html:`<div class="fnlist">${g.spots.map(s => `<div class="fn"><span class="e">${s.e || '•'}</span><div><b>${s.n}</b>${s.fn ? ' · ' + s.fn : ''}</div></div>`).join('')}</div>`,
        btn:'Finish 🏁'
      }, ctx.finish), 900);
    } else {
      sfx('bad');
      const k = pins.findIndex(p => p.classList.contains('bad'));
      ctx.tip(tries >= 2 ? `💡 ${k + 1} = ${g.spots[k].n}` : `${n - bad}/${n} right · try the red ones again`, tries >= 2 ? '' : 'bad');
      setTimeout(() => {
        pins.filter(p => p.classList.contains('bad')).forEach(p => { p.classList.remove('bad'); const el = plOf(p).firstElementChild; if (el) tray.appendChild(el); });
        refresh();
      }, 900);
    }
  }
};

/* 5. PAIRS */
ENGINES.pairs = (stage, g, ctx) => {
  const cards = shuffle(g.pairs.flatMap((p, k) => [Object.assign({}, p[0], {k, s:0}), Object.assign({}, p[1], {k, s:1})]));
  let open = [], busy = true, done = 0;
  stage.innerHTML = `
    <div class="rhead"><span class="rh-ico">🧠</span><div><b>${g.prompt || 'Match the pairs'}</b><small>Look first 👀 then flip two at a time</small></div></div>
    <div class="mem">${cards.map((c, i) => `<button class="mc open" data-i="${i}"><div class="mc-in"><div class="mc-back">?</div><div class="mc-front s${c.s}">${face(c)}</div></div></button>`).join('')}</div>`;
  const els = $$('.mc', stage);
  ctx.progress(0, g.pairs.length);
  setTimeout(() => { els.forEach(e => e.classList.remove('open')); busy = false; }, Math.min(4500, 1800 + g.pairs.length * 300));
  els.forEach(el => el.onclick = () => {
    if (busy || el.classList.contains('open') || el.classList.contains('done')) return;
    el.classList.add('open'); sfx('pop'); open.push(el); sayIt(cards[+el.dataset.i]);
    if (open.length < 2) return;
    busy = true;
    const [a, b] = open.map(e => cards[+e.dataset.i]);
    if (a.k === b.k){
      setTimeout(() => {
        open.forEach(e => { e.classList.remove('open'); e.classList.add('done'); });
        ctx.hit(); done++; ctx.progress(done, g.pairs.length);
        const A = a.s === 0 ? a : b, B = a.s === 0 ? b : a;
        ctx.tip(`${short(A)} ↔ ${short(B)}`, 'ok');
        open = []; busy = false;
        if (done === g.pairs.length) setTimeout(ctx.finish, 900);
      }, 350);
    } else {
      setTimeout(() => open.forEach(e => e.classList.add('nope')), 300);
      setTimeout(() => { ctx.miss(.5, true); open.forEach(e => e.classList.remove('open', 'nope')); open = []; busy = false; }, 1000);
    }
  });
};

/* 6. ODD ONE OUT */
ENGINES.odd = (stage, g, ctx) => {
  const rounds = shuffle(g.rounds.slice()).slice(0, g.count || g.rounds.length); let r = 0;
  const show = () => {
    ctx.progress(r, rounds.length);
    if (r >= rounds.length) return ctx.finish();
    const R = rounds[r];
    const items = shuffle(R.items.map((it, i) => Object.assign({}, it, {odd:i === R.odd})));
    stage.innerHTML = `
      <div class="rhead"><span class="rh-ico">${R.qe || '🎯'}</span><div><b>${R.q || g.prompt || 'Odd one out'}</b><small>${r + 1} / ${rounds.length}${(g.prompt || R.q) ? (R.q ? ' · tap the matching card' : '') : ' · tap the one that doesn\'t belong'}</small></div></div>
      <div class="odd">${items.map((it, i) => `<button class="ot" data-i="${i}">${face(it)}</button>`).join('')}</div>`;
    let lock = false; if (R.q) say(R.qsay || R.q); else if (r === 0) say(g.prompt || 'Find the odd one out');
    $$('.ot', stage).forEach(b => b.onclick = () => {
      if (lock) return; lock = true;
      const it = items[+b.dataset.i];
      $$('.ot', stage).forEach((x, i) => { if (items[i].odd) x.classList.add('ok'); else if (x !== b) x.classList.add('dim'); });
      if (it.odd){ ctx.hit(); ctx.tip(R.why, 'ok'); } else { b.classList.add('bad'); ctx.miss(); ctx.tip(R.why, 'bad'); }
      setTimeout(() => { r++; show(); }, it.odd ? 1700 : 2600);
    });
  };
  show();
};

/* 7. SWIPE — fact or myth */
ENGINES.swipe = (stage, g, ctx) => {
  const cards = shuffle(g.cards.slice()).slice(0, g.count || g.cards.length); let i = 0, busy = false, cur = null;
  stage.innerHTML = `
    <div class="rhead"><span class="rh-ico">👆</span><div><b>Fact or Myth?</b><small>Swipe → fact · ← myth · or tap a button</small></div></div>
    <div class="swipe-wrap"></div>
    <div class="sbtns"><button class="sb m">✗ Myth</button><button class="sb f">✓ Fact</button></div>`;
  const wrap = $('.swipe-wrap', stage);
  $('.sb.m', stage).onclick = () => decide(false);
  $('.sb.f', stage).onclick = () => decide(true);
  setKeys(e => { if (e.key === 'ArrowLeft') decide(false); if (e.key === 'ArrowRight') decide(true); });
  function next(){
    ctx.progress(i, cards.length);
    if (i >= cards.length) return setTimeout(ctx.finish, 300);
    wrap.innerHTML = '';
    if (cards[i + 1]) wrap.appendChild(h(`<div class="scard back"><div class="stxt">${cards[i + 1].text}</div></div>`));
    cur = h(`<div class="scard"><span class="stamp l">MYTH</span><span class="stamp r">FACT</span><div class="stxt">${cards[i].text}</div></div>`);
    wrap.appendChild(cur); bind(cur); busy = false;
  }
  function bind(el){
    let sx = null, dx = 0;
    el.addEventListener('pointerdown', e => { if (busy) return; sx = e.clientX; dx = 0; try { el.setPointerCapture(e.pointerId); } catch(_){} el.style.transition = 'none'; });
    el.addEventListener('pointermove', e => {
      if (sx == null) return; dx = e.clientX - sx;
      el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
      $('.stamp.r', el).style.opacity = Math.max(0, dx / 100); $('.stamp.l', el).style.opacity = Math.max(0, -dx / 100);
    });
    const end = () => {
      if (sx == null) return; sx = null; el.style.transition = '';
      if (Math.abs(dx) > 90) decide(dx > 0);
      else { el.style.transform = ''; $$('.stamp', el).forEach(s => s.style.opacity = 0); }
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  function decide(saysFact){
    if (busy || !cur) return; busy = true;
    const c = cards[i], ok = saysFact === c.fact, el = cur;
    const fly = dir => { el.style.transition = 'transform .4s, opacity .4s'; el.style.transform = `translateX(${dir * 130}%) rotate(${dir * 20}deg)`; el.style.opacity = 0; };
    $$('.stamp', el).forEach(s => s.style.opacity = 0);
    $('.stamp.' + (c.fact ? 'r' : 'l'), el).style.opacity = 1;
    if (ok){
      ctx.hit(); if (c.fix) ctx.tip(`${c.fact ? '✓' : '✗'} ${c.fix}`, 'ok');
      fly(saysFact ? 1 : -1); setTimeout(() => { i++; next(); }, c.fix ? 1000 : 500);
    } else {
      ctx.miss(); el.style.transform = ''; el.classList.add('wrong');
      el.insertAdjacentHTML('beforeend', `<div class="fixline">${c.fact ? '✓ This is a FACT' : '✗ This is a MYTH'}${c.fix ? ' — ' + c.fix : ''}</div>`);
      setTimeout(() => { fly(c.fact ? 1 : -1); setTimeout(() => { i++; next(); }, 400); }, 2600);
    }
  }
  next();
};

/* 8. GAPS — fill the blanks */
ENGINES.gaps = (stage, g, ctx) => {
  const lines = shuffle(g.lines.slice());
  const pool = [...new Set(g.lines.flatMap(l => [...l.s.matchAll(/\[(.+?)\]/g)].map(m => m[1])).concat(g.extra || []))];
  let r = 0;
  const show = () => {
    ctx.progress(r, lines.length);
    if (r >= lines.length) return ctx.finish();
    const L = lines[r], bits = L.s.split(/\[(.+?)\]/);
    const ans = bits.filter((_, i) => i % 2);
    const extra = shuffle(pool.filter(a => !ans.includes(a))).slice(0, Math.max(2, 5 - ans.length));
    const bank = shuffle(ans.concat(extra));
    stage.innerHTML = `
      <div class="rhead"><span class="rh-ico">🧩</span><div><b>Fill it</b><small>${r + 1} / ${lines.length} · tap words · tap a blank to undo</small></div></div>
      <div class="gline">${bits.map((p, i) => i % 2 ? `<span class="blank"></span>` : p).join('')}</div>
      <div class="wbank">${bank.map((w, i) => `<button class="word" data-w="${i}">${w}</button>`).join('')}</div>`;
    const blanks = $$('.blank', stage), words = $$('.word', stage); let tries = 0, done = false;
    const state = () => ctx.button('Check ✓', check, blanks.some(b => b.dataset.w == null));
    words.forEach(w => w.onclick = () => {
      if (done) return;
      const b = blanks.find(b => b.dataset.w == null); if (!b) return;
      b.dataset.w = w.dataset.w; b.textContent = bank[w.dataset.w]; b.classList.add('f'); w.classList.add('used'); sfx('pop'); state();
    });
    blanks.forEach(b => b.onclick = () => {
      if (done || b.dataset.w == null || b.classList.contains('ok')) return;
      words[b.dataset.w].classList.remove('used'); delete b.dataset.w; b.textContent = ''; b.classList.remove('f'); state();
    });
    state();
    function check(){
      tries++; let bad = 0;
      blanks.forEach((b, k) => {
        if (b.classList.contains('ok')) return;
        if (bank[b.dataset.w] === ans[k]){ b.classList.add('ok'); ctx.hit(true); } else { b.classList.add('bad'); ctx.miss(1, true); bad++; }
      });
      if (!bad){ done = true; sfx('ok'); ctx.button(null); setTimeout(() => { r++; show(); }, 1000); return; }
      sfx('bad');
      if (tries >= 2){
        done = true; ctx.button(null);
        blanks.forEach((b, k) => { if (b.classList.contains('bad')){ b.textContent = ans[k]; b.classList.remove('bad'); b.classList.add('shown'); } });
        ctx.tip('💡 Read it once — then move on');
        setTimeout(() => { r++; show(); }, 2400);
      } else setTimeout(() => {
        blanks.forEach(b => { if (b.classList.contains('bad')){ words[b.dataset.w].classList.remove('used'); delete b.dataset.w; b.textContent = ''; b.classList.remove('bad', 'f'); } });
        state();
      }, 800);
    }
  };
  show();
};

/* =====================================================================
   PUBLIC API + BOOT
   ===================================================================== */
window.VISQuickRevision = {
  games: GAMES, chapters: QR.chapters,
  open: openGame, home: (cls, subject, key) => { if (CLASSES.includes(cls)){ S.cls = cls; S.subject = subject || null; S.q = ''; if (key) S.open[key] = true; } renderHome(); }, clsName, lab: (key, sim) => window.LAB && window.LAB.open(key, {sim:sim || ''}), shareCard: () => shareCard(reportData(S.cls)), settings: () => openSettings(), report: cls => reportData(cls == null ? S.cls : cls), due: cls => dueList(cls == null ? S.cls : cls).map(x => ({chapterKey:x.c.key, chapter:x.c.chapter, subject:x.c.subject, daysLate:x.late, stage:x.n})), showReport: () => renderReport(),
  progress: () => JSON.parse(JSON.stringify(P)),
  onComplete: null,
  onLabComplete: null
};
applyUI();
if (Q.get('lab') && window.LAB && QR.chapters.some(c => c.key === Q.get('lab'))) window.LAB.open(Q.get('lab'), {sim:Q.get('sim') || ''});
else if (Q.get('report') != null) renderReport();
else if (Q.get('lesson') != null && window.LAB && window.LAB.lesson) (Q.get('lesson') ? window.LAB.openShared(Q.get('lesson'), Q.get('t') || '') : window.LAB.lesson());
else if (Q.get('game') && gameById(Q.get('game'))) openGame(Q.get('game'));
else renderHome();
})();
