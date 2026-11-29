/* =====================================================================
   QUICK REVISE LAB — SIMULATIONS (1/2): drawing kit, primary, maths
   Each LAB.sim({...}) attaches itself to chapters that match its rule:
     rule:{cls:[from,to], subj:['Maths'], re:/chapter name pattern/}
   ===================================================================== */
(function(){
'use strict';
const LAB = window.LAB; if (!LAB) return;
const TAU = Math.PI * 2, rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const fmt = (v, d=2) => { const x = +v.toFixed(d); return Object.is(x, -0) ? '0' : String(x); };

/* ---------- drawing kit (shared with sims-2.js) ---------- */
const D = LAB.D = {
  clear(c, bg){ c.ctx.clearRect(0, 0, c.w, c.h); if (bg){ c.ctx.fillStyle = bg; c.ctx.fillRect(0, 0, c.w, c.h); } },
  text(ctx, s, x, y, o={}){
    ctx.save(); ctx.font = `${o.w || 700} ${o.size || 13}px ${o.font || 'Nunito, sans-serif'}`; ctx.fillStyle = o.color || '#1E293B';
    ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'middle'; ctx.fillText(s, x, y); ctx.restore();
  },
  line(ctx, pts, color, lw=2, dash){
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore();
  },
  arrow(ctx, x1, y1, x2, y2, color, lw=2.5, head=9){
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.save(); ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * head * .6, y2 - Math.sin(a) * head * .6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - head * Math.cos(a - .45), y2 - head * Math.sin(a - .45)); ctx.lineTo(x2 - head * Math.cos(a + .45), y2 - head * Math.sin(a + .45)); ctx.closePath(); ctx.fill(); ctx.restore();
  },
  circle(ctx, x, y, r, fill, stroke, lw=2){ ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); if (fill){ ctx.fillStyle = fill; ctx.fill(); } if (stroke){ ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } },
  rrect(ctx, x, y, w, h, r, fill, stroke, lw=2){ ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); if (fill){ ctx.fillStyle = fill; ctx.fill(); } if (stroke){ ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } },
  /* axes: returns {X, Y, ix, iy} mapping maths coords ↔ canvas */
  axes(c, xr, yr, o={}){
    const ctx = c.ctx, pad = o.pad || 22, W = c.w - 2 * pad, H = c.h - 2 * pad;
    const X = x => pad + (x - xr[0]) / (xr[1] - xr[0]) * W, Y = y => pad + H - (y - yr[0]) / (yr[1] - yr[0]) * H;
    const ix = px => xr[0] + (px - pad) / W * (xr[1] - xr[0]), iy = py => yr[0] + (pad + H - py) / H * (yr[1] - yr[0]);
    const sx = o.step || niceStep(xr[1] - xr[0]), sy = o.stepY || niceStep(yr[1] - yr[0]);
    ctx.save(); ctx.lineWidth = 1;
    for (let x = Math.ceil(xr[0] / sx) * sx; x <= xr[1] + 1e-9; x += sx){ ctx.strokeStyle = '#E2E8F0'; ctx.beginPath(); ctx.moveTo(X(x), pad); ctx.lineTo(X(x), pad + H); ctx.stroke(); if (Math.abs(x) > 1e-9 && !o.noLabels) D.text(ctx, fmt(x), X(x), clamp(Y(0) + 10, pad + 6, pad + H + 10), {size:10, color:'#94A3B8'}); }
    for (let y = Math.ceil(yr[0] / sy) * sy; y <= yr[1] + 1e-9; y += sy){ ctx.strokeStyle = '#E2E8F0'; ctx.beginPath(); ctx.moveTo(pad, Y(y)); ctx.lineTo(pad + W, Y(y)); ctx.stroke(); if (Math.abs(y) > 1e-9 && !o.noLabels) D.text(ctx, fmt(y), clamp(X(0) - 4, pad + 10, pad + W), Y(y), {size:10, color:'#94A3B8', align:'right'}); }
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.6;
    if (yr[0] <= 0 && yr[1] >= 0){ ctx.beginPath(); ctx.moveTo(pad, Y(0)); ctx.lineTo(pad + W, Y(0)); ctx.stroke(); }
    if (xr[0] <= 0 && xr[1] >= 0){ ctx.beginPath(); ctx.moveTo(X(0), pad); ctx.lineTo(X(0), pad + H); ctx.stroke(); }
    if (o.xl) D.text(ctx, o.xl, pad + W - 2, clamp(Y(0), pad, pad + H) - 9, {size:11, color:'#475569', align:'right'});
    if (o.yl) D.text(ctx, o.yl, clamp(X(0), pad, pad + W) + 6, pad + 6, {size:11, color:'#475569', align:'left'});
    ctx.restore();
    return {X, Y, ix, iy, pad, W, H};
  },
  plot(ctx, A, f, xr, color, lw=3){
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath(); let pen = false;
    for (let i = 0; i <= 400; i++){ const x = xr[0] + (xr[1] - xr[0]) * i / 400, y = f(x);
      if (!isFinite(y) || Math.abs(y) > 1e4){ pen = false; continue; }
      const px = A.X(x), py = clamp(A.Y(y), -2000, 4000); pen ? ctx.lineTo(px, py) : ctx.moveTo(px, py); pen = true; }
    ctx.stroke(); ctx.restore();
  },
  rot([x, y, z], yaw, pitch){ const cy = Math.cos(yaw), sy = Math.sin(yaw); const X = x * cy + z * sy; let Z = -x * sy + z * cy; const cp = Math.cos(pitch), sp = Math.sin(pitch); const Y = y * cp - Z * sp; Z = y * sp + Z * cp; return [X, Y, Z]; },
  shade(hex, k){ const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; const f = v => clamp(Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255); return `rgb(${f(r)},${f(g)},${f(b)})`; },
  /* drag-to-rotate state for 3D canvases */
  spinner(c, o={}){
    const s = {yaw:o.yaw || .6, pitch:o.pitch || -.35, auto:o.auto !== false, vy:0};
    let lx, ly; c.drag((x, y) => { lx = x; ly = y; s.auto = false; }, (x, y) => { s.yaw += (x - lx) * .012; s.pitch = clamp(s.pitch + (y - ly) * .012, -1.5, 1.5); lx = x; ly = y; });
    s.step = dt => { if (s.auto) s.yaw += dt * (o.speed || .5); };
    return s;
  },
  tone(freq, dur=.6, vol=.15, type='sine'){
    try { const AC = D._ac || (D._ac = new (window.AudioContext || window.webkitAudioContext)()); const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
      o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + .05); } catch(e){}
  }
};
function niceStep(range){ const raw = range / 10, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }

/* number words (Indian system) */
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
const w2 = n => n < 20 ? ONES[n] : TENS[n / 10 | 0] + (n % 10 ? '-' + ONES[n % 10] : '');
const w3 = n => { const hh = n / 100 | 0, r = n % 100; return (hh ? ONES[hh] + ' hundred' + (r ? ' ' : '') : '') + (r || !hh ? w2(r) : ''); };
function words(n){
  if (!n) return 'zero'; const p = [];
  const cr = n / 1e7 | 0; n %= 1e7; const l = n / 1e5 | 0; n %= 1e5; const th = n / 1e3 | 0; n %= 1e3;
  if (cr) p.push(words(cr) + ' crore'); if (l) p.push(w2(l) + ' lakh'); if (th) p.push(w2(th) + ' thousand'); if (n) p.push(w3(n));
  return p.join(' ');
}
LAB.words = words;
const inr = n => Number(n).toLocaleString('en-IN');

/* =====================================================================
   PRE-PRIMARY & PRIMARY
   ===================================================================== */
LAB.sim({id:'count', title:'Count with me', badge:'🧪 Counting sandbox', rule:{cls:[-2, 0], subj:['Maths'], re:/Numbers/},
  intro:'Tap plus to add one more, and count along with me!',
  build(el, L){
    const max = L.cls === -2 ? 5 : L.cls === -1 ? 10 : 20; let n = 1, emo = '🍎';
    const big = L.add('<div class="bigbox"></div>');
    const tray = L.add('<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;min-height:70px;font-size:42px"></div>');
    const row = L.add('<div class="row" style="justify-content:center"></div>');
    const draw = pop => {
      big.innerHTML = `${n}<div style="font-size:22px;color:var(--mut)">${ONES[n] || words(n)}</div>`;
      tray.innerHTML = Array.from({length:n}, (_, i) => `<span style="${i === n - 1 && pop ? 'animation:flyin .4s both' : ''}${i % 5 === 4 ? ';margin-right:14px' : ''}">${emo}</span>`).join('');
    };
    L.btn(row, '➖', () => { if (n > 0){ n--; draw(); L.speak(ONES[n] || String(n)); } });
    L.btn(row, '➕ One more', () => { if (n < max){ n++; draw(true); L.speak(ONES[n] || String(n)); } else L.speak('That is ' + max + '! Well done.'); }, 'pri');
    L.seg(L.add('<div></div>'), [['🍎', '🍎'], ['⭐', '⭐'], ['🐟', '🐟'], ['🎈', '🎈'], ['🚗', '🚗']], '🍎', v => { emo = v; draw(); });
  }});

LAB.sim({id:'addpics', title:'Put together · Take away', badge:'🧪 Picture maths', rule:{cls:[0, 1], subj:['Maths'], re:/Add|Subtract/},
  intro:'Choose two numbers. Put them together to add, or take some away to subtract.',
  build(el, L){
    let a = 4, b = 3, mode = '+';
    const ctl = L.controls();
    const stage = L.add('<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;min-height:90px;font-size:34px"></div>');
    const res = L.out(); res.style.textAlign = 'center';
    const draw = () => {
      if (mode === '-' && b > a) b = a;
      stage.innerHTML = mode === '+'
        ? `<span>${'🍎'.repeat(a)}</span><b style="font-size:40px">+</b><span>${'🍏'.repeat(b)}</span>`
        : `<span>${Array.from({length:a}, (_, i) => `<span class="tk" data-i="${i}">🍎</span>`).join('')}</span>`;
      res.innerHTML = `<span class="big">${a} ${mode === '+' ? '+' : '−'} ${b} = ?</span>`;
    };
    sa = L.slider(ctl, 'First', 0, 9, 1, a, v => { a = v; draw(); });
    sb = L.slider(ctl, 'Second', 0, 9, 1, b, v => { b = v; draw(); });
    var sa, sb;
    L.seg(L.add('<div></div>'), [['+', '➕ Put together'], ['-', '➖ Take away']], '+', v => { mode = v; draw(); });
    L.btn(L.add('<div class="row" style="justify-content:center"></div>'), '▶ Show me', async () => {
      if (mode === '+'){
        stage.innerHTML = Array.from({length:a + b}, (_, i) => `<span class="tk" style="opacity:.25;transition:.3s">${i < a ? '🍎' : '🍏'}</span>`).join('');
        const t = [...stage.querySelectorAll('.tk')];
        for (let i = 0; i < t.length; i++){ t[i].style.opacity = 1; t[i].style.transform = 'scale(1.25)'; await L.speak(ONES[i + 1]); t[i].style.transform = ''; }
        res.innerHTML = `<span class="big">${a} + ${b} = ${a + b}</span>`; L.speak(`${a} plus ${b} is ${a + b}`);
      } else {
        const t = [...stage.querySelectorAll('.tk')];
        for (let i = 0; i < b; i++){ const k = t[t.length - 1 - i]; k.style.transition = '.4s'; k.style.opacity = .2; k.style.transform = 'translateY(-14px) rotate(20deg)'; await L.speak('take away ' + ONES[i + 1]); }
        res.innerHTML = `<span class="big">${a} − ${b} = ${a - b}</span>`; L.speak(`${a} take away ${b} leaves ${a - b}`);
      }
    }, 'pri');
    draw();
  }});

LAB.sim({id:'abacus', title:'Place-value abacus', badge:'🧪 Abacus sandbox', rule:{cls:[1, 7], subj:['Maths'], re:/Numbers up to|Big Numbers|Large Numbers|Adding and Subtracting Bigger|Story of Numbers/},
  intro:'Each rod is a place. Add beads to build a number. Ten beads on one rod make one bead on the next rod.',
  build(el, L){
    const N = L.cls <= 1 ? 2 : L.cls <= 3 ? 3 : L.cls <= 5 ? 5 : 8;
    const NAMES = ['Ones', 'Tens', 'Hundreds', 'Thousands', 'Ten thousands', 'Lakhs', 'Ten lakhs', 'Crores'];
    const SH = ['O', 'T', 'H', 'Th', 'TTh', 'L', 'TL', 'Cr'];
    const COL = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6', '#64748B'];
    const d = Array(N).fill(0); d[0] = 3; if (N > 1) d[1] = 2; if (N > 2) d[2] = 1;
    const c = L.canvas(Math.max(240, N * 56), 210);
    const btns = L.add(`<div style="display:grid;grid-template-columns:repeat(${N},1fr);gap:4px"></div>`);
    for (let k = N - 1; k >= 0; k--){
      const col = document.createElement('div'); col.style.cssText = 'display:flex;flex-direction:column;gap:3px';
      L.btn(col, '＋', () => { d[k]++; carry(); draw(); });
      L.btn(col, '－', () => { if (d[k]) d[k]--; draw(); });
      btns.appendChild(col);
    }
    const out = L.out();
    const carry = () => { for (let k = 0; k < N; k++) if (d[k] > 9){ if (k < N - 1){ d[k] -= 10; d[k + 1]++; L.speak(`Ten ${NAMES[k].toLowerCase()} make one ${NAMES[k + 1].toLowerCase().replace(/s$/, '')}!`); } else d[k] = 9; } };
    const draw = () => {
      const ctx = c.ctx; D.clear(c, '#FFFBEB');
      D.rrect(ctx, 6, c.h - 30, c.w - 12, 18, 6, '#92400E');
      for (let k = 0; k < N; k++){
        const x = c.w - (k + .5) * (c.w / N);
        D.line(ctx, [[x, 18], [x, c.h - 30]], '#78350F', 4);
        for (let b = 0; b < d[k]; b++) { D.rrect(ctx, x - 17, c.h - 44 - b * 15, 34, 13, 6, COL[k], '#00000033', 1); }
        D.text(ctx, SH[k], x, 10, {size:12, color:'#78350F'});
        D.text(ctx, String(d[k]), x, c.h - 21, {size:12, color:'#fff'});
      }
      const n = d.reduce((s, v, k) => s + v * Math.pow(10, k), 0);
      const exp = d.map((v, k) => v ? `${inr(v * Math.pow(10, k))}` : '').filter(Boolean).reverse().join(' + ') || '0';
      out.innerHTML = `<div class="big">${inr(n)}</div><div>${words(n)}</div><div style="margin-top:4px"><span class="eq">${exp}</span></div>
        <small>${d.map((v, k) => `${v} ${NAMES[k].toLowerCase()}`).reverse().join(' · ')}</small>`;
    };
    draw();
  }});

LAB.sim({id:'clock', title:'Set the clock', badge:'🧪 Clock sandbox', rule:{cls:[1, 5], subj:['Maths'], re:/Time|Clock/},
  intro:'Drag the long minute hand around the clock. Watch the short hour hand move slowly.',
  build(el, L){
    let T = 3 * 60 + 15;
    const c = L.canvas(260, 260), out = L.out(); out.style.textAlign = 'center';
    const row = L.add('<div class="row" style="justify-content:center"></div>');
    let prevM = null;
    c.drag((x, y) => { prevM = T % 60; set(x, y); }, set, () => L.speak(say()));
    function set(x, y){
      let a = Math.atan2(x - 130, -(y - 130)); if (a < 0) a += TAU;
      const m = Math.round(deg(a) / 6) % 60, pm = T % 60;
      let hh = Math.floor(T / 60);
      if (pm > 45 && m < 15) hh++; else if (pm < 15 && m > 45) hh--;
      T = ((hh * 60 + m) % 720 + 720) % 720; draw();
    }
    L.btn(row, '−5 min', () => { T = (T + 715) % 720; draw(); }); L.btn(row, '+5 min', () => { T = (T + 5) % 720; draw(); });
    L.btn(row, '+1 hour', () => { T = (T + 60) % 720; draw(); }); L.btn(row, '🔊', () => L.speak(say()), 'pri');
    const hr = () => (Math.floor(T / 60) % 12) || 12, mn = () => T % 60;
    function say(){
      const H = hr(), M = mn(), next = H % 12 + 1;
      if (M === 0) return `${H} o'clock`; if (M === 15) return `quarter past ${H}`; if (M === 30) return `half past ${H}`; if (M === 45) return `quarter to ${next}`;
      return M < 30 ? `${M} minutes past ${H}` : `${60 - M} minutes to ${next}`;
    }
    function draw(){
      const ctx = c.ctx; D.clear(c);
      D.circle(ctx, 130, 130, 120, '#fff', '#1E293B', 6);
      for (let i = 0; i < 60; i++){ const a = rad(i * 6), r1 = i % 5 ? 110 : 102; D.line(ctx, [[130 + Math.sin(a) * r1, 130 - Math.cos(a) * r1], [130 + Math.sin(a) * 116, 130 - Math.cos(a) * 116]], '#334155', i % 5 ? 1.2 : 3); }
      for (let i = 1; i <= 12; i++){ const a = rad(i * 30); D.text(ctx, String(i), 130 + Math.sin(a) * 86, 130 - Math.cos(a) * 86, {size:22, w:800, font:'"Baloo 2", sans-serif'}); }
      const ma = rad(mn() * 6), ha = rad((T % 720) / 2);
      D.line(ctx, [[130, 130], [130 + Math.sin(ha) * 58, 130 - Math.cos(ha) * 58]], '#EF4444', 9);
      D.line(ctx, [[130, 130], [130 + Math.sin(ma) * 96, 130 - Math.cos(ma) * 96]], '#2563EB', 5);
      D.circle(ctx, 130, 130, 8, '#1E293B');
      out.innerHTML = `<div class="big">${hr()}:${String(mn()).padStart(2, '0')}</div><div>${say()}</div><small>🔴 short = hour · 🔵 long = minutes · 1 round of the long hand = 60 minutes</small>`;
    }
    draw();
  }});

LAB.sim({id:'money', title:'Fill the purse', badge:'🧪 Money sandbox', rule:{cls:[1, 3], subj:['Maths'], re:/Money/},
  intro:'Tap coins and notes to make exactly the amount on the price tag.',
  build(el, L){
    const VAL = [1, 2, 5, 10, 20, 50, 100]; let target, purse = [];
    const tag = L.out(); tag.style.textAlign = 'center';
    const pane = L.add('<div class="grid-btns"></div>');
    VAL.forEach(v => { const b = L.btn(pane, `<span style="font-size:15px">${v >= 10 ? '💵' : '🪙'}<br>₹${v}</span>`, () => { purse.push(v); draw(); }); });
    const pz = L.add('<div style="min-height:60px;background:#FEF3C7;border-radius:14px;padding:8px;display:flex;flex-wrap:wrap;gap:6px"></div>');
    const row = L.add('<div class="row" style="justify-content:center"></div>');
    L.btn(row, '↩ Undo', () => { purse.pop(); draw(); }); L.btn(row, '🎲 New price', () => { fresh(); draw(); }, 'pri');
    const fresh = () => { target = [7, 12, 15, 18, 25, 33, 40, 56, 75, 99][Math.random() * 10 | 0]; purse = []; };
    const draw = () => {
      const s = purse.reduce((a, b) => a + b, 0);
      pz.innerHTML = purse.map((v, i) => `<button data-i="${i}" style="background:#fff;border-radius:10px;padding:6px 8px">${v >= 10 ? '💵' : '🪙'} ₹${v}</button>`).join('') || '<small style="color:var(--mut)">Your purse is empty</small>';
      pz.querySelectorAll('button').forEach(b => b.onclick = () => { purse.splice(+b.dataset.i, 1); draw(); });
      const ok = s === target;
      tag.innerHTML = `<div>🏷️ Price: <span class="big">₹${target}</span></div><div>In purse: <b>₹${s}</b> ${ok ? '✅ Exactly right!' : s > target ? '⬆ Too much' : `· need ₹${target - s} more`}</div>`;
      if (ok) L.speak(`Well done! ${target} rupees.`);
    };
    fresh(); draw();
  }});

LAB.sim({id:'shapes2d', title:'Draw the shape', badge:'✏️ Whiteboard drawing', rule:{cls:[-2, 1], subj:['Maths'], re:/Shape/},
  intro:'Tap a shape. Watch it being drawn, and count its sides and corners.',
  build(el, L){
    const S = {
      circle:['⚪', 'Circle', 0, '⚽ 🍪 🕐', p => p.arc(130, 110, 80, -Math.PI / 2, Math.PI * 1.5)],
      triangle:['🔺', 'Triangle', 3, '🍕 ⛺ 🔔', p => { p.moveTo(130, 25); p.lineTo(225, 190); p.lineTo(35, 190); p.closePath(); }],
      square:['🟥', 'Square', 4, '🎲 🪟 🧇', p => { p.moveTo(50, 30); p.lineTo(210, 30); p.lineTo(210, 190); p.lineTo(50, 190); p.closePath(); }],
      rect:['▬', 'Rectangle', 4, '📱 🚪 📕', p => { p.moveTo(20, 55); p.lineTo(240, 55); p.lineTo(240, 170); p.lineTo(20, 170); p.closePath(); }],
      oval:['🥚', 'Oval', 0, '🥚 🏉 🪞', p => p.ellipse(130, 110, 110, 70, 0, -Math.PI / 2, Math.PI * 1.5)],
      star:['⭐', 'Star', 10, '⭐ 🌟 🎄', p => { for (let i = 0; i <= 10; i++){ const r = i % 2 ? 38 : 95, a = -Math.PI / 2 + i * Math.PI / 5; const x = 130 + r * Math.cos(a), y = 115 + r * Math.sin(a); i ? p.lineTo(x, y) : p.moveTo(x, y); } }],
      heart:['❤️', 'Heart', 0, '❤️ 💌 🍓', p => { p.moveTo(130, 70); p.bezierCurveTo(130, 20, 40, 20, 40, 80); p.bezierCurveTo(40, 140, 130, 170, 130, 200); p.bezierCurveTo(130, 170, 220, 140, 220, 80); p.bezierCurveTo(220, 20, 130, 20, 130, 70); }]
    };
    if (L.cls >= 0) S.pentagon = ['⬟', 'Pentagon', 5, '🏠 ⚽', p => { for (let i = 0; i <= 5; i++){ const a = -Math.PI / 2 + i * TAU / 5, x = 130 + 92 * Math.cos(a), y = 118 + 92 * Math.sin(a); i ? p.lineTo(x, y) : p.moveTo(x, y); } }];
    const pick = L.add('<div class="grid-btns"></div>');
    const c = L.canvas(260, 220), out = L.out(); out.style.textAlign = 'center';
    let anim = 0;
    Object.entries(S).forEach(([k, s]) => L.btn(pick, s[0], () => drawShape(k)));
    function drawShape(k){
      const s = S[k], my = ++anim, ctx = c.ctx;
      const path = new Path2D(); s[4](path);
      let t0 = performance.now();
      const step = now => {
        if (my !== anim) return;
        const t = Math.min(1, (now - t0) / 1600);
        D.clear(c, '#fff'); ctx.save(); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = L.css();
        ctx.setLineDash([1400 * t, 1400]); ctx.stroke(path); ctx.restore();
        if (t < 1) requestAnimationFrame(step);
        else { ctx.save(); ctx.globalAlpha = .25; ctx.fillStyle = L.css(); ctx.fill(path); ctx.restore(); }
      };
      requestAnimationFrame(step);
      const sides = s[2] ? (k === 'star' ? '10 sides, 10 corners' : `${s[2]} sides · ${s[2]} corners`) : 'no corners · one curved line';
      out.innerHTML = `<div class="big">${s[1]}</div><div>${L.cls >= 0 ? sides : ''}</div><div style="font-size:30px">${s[3]}</div>`;
      L.speak(`${s[1]}. ${L.cls >= 0 && s[2] ? s[2] + ' sides.' : ''}`);
    }
    drawShape('circle');
  }});

/* letter tracer for English & Hindi alphabets */
const EN_W = {A:'🍎 Apple', B:'⚽ Ball', C:'🐱 Cat', D:'🐶 Dog', E:'🐘 Elephant', F:'🐟 Fish', G:'🍇 Grapes', H:'🎩 Hat', I:'🍦 Ice cream', J:'🫙 Jar', K:'🪁 Kite', L:'🦁 Lion', M:'🐒 Monkey', N:'🪺 Nest', O:'🍊 Orange', P:'🦜 Parrot', Q:'👑 Queen', R:'🐇 Rabbit', S:'☀️ Sun', T:'🐯 Tiger', U:'☂️ Umbrella', V:'🎻 Violin', W:'⌚ Watch', X:'🎄 Xmas tree', Y:'🧶 Yarn', Z:'🦓 Zebra'};
const HI_W = {'अ':'🍍 अनानास','आ':'🥭 आम','इ':'🏠 इमारत','ई':'🎋 ईख','उ':'🦉 उल्लू','ऊ':'🧶 ऊन','ए':'1️⃣ एक','ऐ':'👓 ऐनक','ओ':'🌧️ ओले','औ':'👩 औरत','क':'🕊️ कबूतर','ख':'🐇 खरगोश','ग':'🐄 गाय','घ':'🏠 घर','ङ':'ङ','च':'🐦 चिड़िया','छ':'☂️ छाता','ज':'🚢 जहाज़','झ':'🚩 झंडा','ञ':'ञ','ट':'🍅 टमाटर','ठ':'🧊 ठंडा','ड':'🥁 डमरू','ढ':'🛡️ ढाल','ण':'ण','त':'🦋 तितली','थ':'🍽️ थाली','द':'🥛 दही','ध':'☀️ धूप','न':'🚰 नल','प':'🪁 पतंग','फ':'🌸 फूल','ब':'🦆 बतख','भ':'🐻 भालू','म':'🐟 मछली','य':'🧘 योग','र':'🚂 रेल','ल':'🏮 लालटेन','व':'🌳 वन','श':'🦁 शेर','ष':'⬡ षट्कोण','स':'🍎 सेब','ह':'🦢 हंस'};
LAB.sim({id:'tracer', title:'Watch & write', badge:'✏️ Whiteboard letters', rule:{cls:[-2, 1], subj:['English', 'Hindi'], re:/Letter|ABC|Capital|Vowel|स्वर|व्यंजन|मात्रा/},
  intro:c => /[ऀ-ॿ]/.test(c.chapter) ? 'किसी अक्षर को छुओ। देखो वह कैसे लिखा जाता है।' : 'Tap a letter. Watch how it is written, then say it with me.',
  build(el, L, ch){
    const name = ch.chapter; let set;
    const range = (a, b, src) => src.slice(src.indexOf(a), src.indexOf(b) + 1);
    const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), SW = 'अ आ इ ई उ ऊ ए ऐ ओ औ'.split(' '), VY = 'क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह'.split(' ');
    if (/A–M|A-M/.test(name)) set = range('A', 'M', ABC); else if (/N–Z|N-Z/.test(name)) set = range('N', 'Z', ABC);
    else if (/Vowel/.test(name)) set = ['A', 'E', 'I', 'O', 'U'];
    else if (/Capital/.test(name)) set = ABC.map(x => x + x.toLowerCase());
    else if (/स्वर/.test(name)) set = SW;
    else if (/क से झ/.test(name)) set = range('क', 'झ', VY); else if (/ट से म/.test(name)) set = range('ट', 'म', VY); else if (/य से ह/.test(name)) set = range('य', 'ह', VY);
    else if (/मात्रा/.test(name)) set = ['का', 'कि', 'की', 'कु', 'कू', 'के', 'कै', 'को', 'कौ', 'कं'];
    else set = ABC;
    const box0 = 0;
    const pick = L.add('<div class="grid-btns"></div>');
    const box = L.add('<div style="background:#fff;border-radius:16px;box-shadow:inset 0 0 0 2px #E2E8F0;display:grid;place-items:center"></div>');
    const out = L.out(); out.style.textAlign = 'center';
    set.forEach(s => L.btn(pick, `<b style="font-size:24px">${s}</b>`, () => show(s)));
    function show(s){
      const hi = /[ऀ-ॿ]/.test(s), key = s[0];
      box.innerHTML = `<svg viewBox="0 0 300 180" style="width:min(100%,420px)"><text x="150" y="${hi ? 128 : 140}" text-anchor="middle" font-size="${s.length > 1 && !hi ? 130 : 140}" font-family="${hi ? 'sans-serif' : '"Baloo 2",Nunito,sans-serif'}" font-weight="800" fill="${L.css()}" fill-opacity="0" stroke="${L.css()}" stroke-width="4" stroke-linejoin="round" style="stroke-dasharray:900;stroke-dashoffset:900;animation:trace 2s ease forwards, tfill .6s 1.9s forwards">${s}</text></svg>`;
      const w = hi ? (HI_W[key] || '') : (EN_W[key.toUpperCase()] || '');
      out.innerHTML = `<div style="font-size:34px">${w}</div>`;
      const word = w.replace(/^\S+\s/, '');
      L.speak(hi ? `${s}. ${s} से ${word}` : `${s.length > 1 ? 'capital ' + s[0] + ', small ' + s[1] : s}. ${s[0]} for ${word}`);
    }
    if (!document.getElementById('trace-kf')) document.head.appendChild(Object.assign(document.createElement('style'), {id:'trace-kf', textContent:'@keyframes trace{to{stroke-dashoffset:0}}@keyframes tfill{to{fill-opacity:.25}}'}));
    show(set[0]);
  }});

/* =====================================================================
   NUMBERS, FRACTIONS, MEASUREMENT
   ===================================================================== */
LAB.sim({id:'fraction', title:'Fraction maker', badge:'🧪 Fraction sandbox', rule:{cls:[3, 8], subj:['Maths'], re:/Fraction|Halves|Decimal|Beyond the Point|Disguise/},
  intro:'The bottom number cuts the whole into equal parts. The top number says how many parts we take.',
  build(el, L){
    let n = 3, d = 4;
    const c = L.canvas(360, 190), ctl = L.controls(), out = L.out();
    const maxTop = L.cls >= 5 ? 24 : 12;
    const sn = L.slider(ctl, 'Top (parts taken)', 0, maxTop, 1, n, v => { n = Math.min(v, L.cls >= 5 ? 2 * d : d); if (n !== v) sn.set(n); draw(); });
    L.slider(ctl, 'Bottom (equal parts)', 1, 12, 1, d, v => { d = v; if (n > (L.cls >= 5 ? 2 * d : d)) sn.set(Math.min(n, L.cls >= 5 ? 2 * d : d)); draw(); });
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    function draw(){
      const ctx = c.ctx; D.clear(c); const col = L.css();
      const pies = Math.max(1, Math.ceil(n / d));
      for (let p = 0; p < pies; p++){
        const cx = 60 + p * 120, cy = 70, r = 52;
        for (let i = 0; i < d; i++){
          const a0 = -Math.PI / 2 + i * TAU / d, a1 = a0 + TAU / d, on = p * d + i < n;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a1); ctx.closePath();
          ctx.fillStyle = on ? col : '#fff'; ctx.fill(); ctx.strokeStyle = '#334155'; ctx.lineWidth = 2; ctx.stroke();
        }
      }
      const bx = 20, bw = 320, by = 140, bh = 26;
      for (let i = 0; i < d; i++){ D.rrect(ctx, bx + i * bw / d, by, bw / d, bh, 0, i < Math.min(n, d) ? col : '#fff', '#334155', 2); }
      D.text(ctx, '0', bx, by + bh + 10, {size:11}); D.text(ctx, '1', bx + bw, by + bh + 10, {size:11});
      D.arrow(ctx, bx + bw * Math.min(n / d, 1), by - 14, bx + bw * Math.min(n / d, 1), by - 1, '#EF4444', 2.5, 8);
      const g = gcd(n, d) || 1;
      out.innerHTML = `<span class="big">${n}/${d}</span> &nbsp; = <b>${fmt(n / d, 3)}</b> = <b>${fmt(n / d * 100, 1)}%</b>
        <div>${g > 1 ? `Simplest form: <span class="eq">${n / g}/${d / g}</span> · ` : ''}Same as <span class="eq">${n * 2}/${d * 2}</span> and <span class="eq">${n * 3}/${d * 3}</span></div>
        <small>${n > d ? 'Improper fraction = ' + Math.floor(n / d) + (n % d ? ` ${n % d}/${d}` : '') + ' (mixed)' : n === d ? 'One whole!' : n * 2 === d ? 'One half!' : n === 0 ? 'Nothing taken' : 'Proper fraction (less than 1)'}</small>`;
    }
  }});

LAB.sim({id:'area', title:'Area & perimeter grid', badge:'🧪 Grid sandbox', rule:{cls:[3, 9], subj:['Maths'], re:/Perimeter|Area|Measuring Space/},
  intro:'Area counts the squares inside. Perimeter walks all the way around the edge.',
  build(el, L){
    let w = 5, hh = 3, fill = 0, walk = 0;
    const c = L.canvas(360, 240), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Length', 1, 13, 1, w, v => { w = v; fill = 0; walk = 0; });
    L.slider(ctl, 'Breadth', 1, 8, 1, hh, v => { hh = v; fill = 0; walk = 0; });
    const S = 24, ox = 24, oy = 22;
    L.loop(dt => {
      fill = Math.min(w * hh, fill + dt * Math.max(8, w * hh * .7)); walk = (walk + dt * 4) % (2 * (w + hh));
      const ctx = c.ctx; D.clear(c, '#fff'); const col = L.css();
      for (let x = 0; x <= 13; x++) D.line(ctx, [[ox + x * S, oy], [ox + x * S, oy + 8 * S]], '#E2E8F0', 1);
      for (let y = 0; y <= 8; y++) D.line(ctx, [[ox, oy + y * S], [ox + 13 * S, oy + y * S]], '#E2E8F0', 1);
      for (let k = 0; k < Math.floor(fill); k++){ const x = k % w, y = k / w | 0; ctx.fillStyle = col + '55'; ctx.fillRect(ox + x * S + 1, oy + y * S + 1, S - 2, S - 2); if (w * hh <= 60) D.text(ctx, String(k + 1), ox + x * S + S / 2, oy + y * S + S / 2, {size:10, color:'#334155'}); }
      ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.strokeRect(ox, oy, w * S, hh * S);
      let p = walk, px, py; if (p < w){ px = p; py = 0; } else if ((p -= w) < hh){ px = w; py = p; } else if ((p -= hh) < w){ px = w - p; py = hh; } else { p -= w; px = 0; py = hh - p; }
      D.circle(ctx, ox + px * S, oy + py * S, 7, '#EF4444', '#fff', 2);
      D.text(ctx, `${w} units`, ox + w * S / 2, oy + hh * S + 12, {size:12, color:'#475569'});
    });
    const upd = () => { out.innerHTML = `Area = ${w} × ${hh} = <b>${w * hh} square units</b> &nbsp;·&nbsp; Perimeter = 2 × (${w} + ${hh}) = <b>${2 * (w + hh)} units</b><br><small>🟪 squares fill the inside (area) · 🔴 the dot walks the boundary (perimeter)${w === hh ? ' · It is a square!' : ''}</small>`; };
    ctl.addEventListener('input', upd); setTimeout(upd, 10);
  }});

LAB.sim({id:'angle', title:'Make an angle', badge:'🧪 Angle sandbox', rule:{cls:[4, 7], subj:['Maths'], re:/Angle|Intersecting|Parallel|Constructions|Three Intersecting/},
  intro:'Drag the arm to open the angle. Watch its name change: acute, right, obtuse, straight and reflex.',
  build(el, L){
    let A = 50;
    const c = L.canvas(360, 230), out = L.out(), row = L.add('<div class="row"></div>');
    const cx = 180, cy = 130;
    const set = (x, y) => { let a = deg(Math.atan2(-(y - cy), x - cx)); if (a < 0) a += 360; A = Math.round(a); draw(); };
    c.drag(set, set, () => L.speak(`${A} degrees. ${kind()}`));
    [30, 45, 90, 120, 180, 270, 360].forEach(v => L.btn(row, v + '°', () => { A = v; draw(); L.speak(`${v} degrees. ${kind()}`); }));
    const kind = () => A === 0 ? 'Zero angle' : A < 90 ? 'Acute angle' : A === 90 ? 'Right angle' : A < 180 ? 'Obtuse angle' : A === 180 ? 'Straight angle' : A < 360 ? 'Reflex angle' : 'Complete angle';
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); const col = L.css();
      ctx.save(); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, 100, Math.PI, TAU); ctx.stroke();
      for (let t = 0; t <= 180; t += 10){ const a = rad(t), r1 = t % 30 ? 94 : 88; D.line(ctx, [[cx + Math.cos(a) * r1, cy - Math.sin(a) * r1], [cx + Math.cos(a) * 100, cy - Math.sin(a) * 100]], '#94A3B8', 1); if (t % 30 === 0) D.text(ctx, String(t), cx + Math.cos(a) * 112, cy - Math.sin(a) * 112, {size:10, color:'#94A3B8'}); }
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 46, 0, -rad(A), true); ctx.closePath(); ctx.fillStyle = col + '44'; ctx.fill();
      if (A === 90){ ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(cx, cy - 18, 18, 18); }
      D.arrow(ctx, cx, cy, cx + 150, cy, '#1E293B', 4, 12);
      D.arrow(ctx, cx, cy, cx + Math.cos(rad(A)) * 150, cy - Math.sin(rad(A)) * 150, col, 5, 13);
      D.circle(ctx, cx + Math.cos(rad(A)) * 150, cy - Math.sin(rad(A)) * 150, 10, '#FACC1588', col, 2);
      D.circle(ctx, cx, cy, 5, '#1E293B');
      D.text(ctx, A + '°', cx + Math.cos(rad(A / 2)) * 66, cy - Math.sin(rad(A / 2)) * 66, {size:16, w:800, color:col});
      out.innerHTML = `<span class="big">${A}°</span> &nbsp;<b>${kind()}</b><br><small>Acute &lt; 90° · Right = 90° · Obtuse 90°–180° · Straight = 180° · Reflex 180°–360° · ${A < 180 ? `Its reflex partner: ${360 - A}°` : ''}</small>`;
    }
    draw();
  }});

LAB.sim({id:'numline', title:'Integer hops', badge:'🧪 Number-line sandbox', rule:{cls:[6, 7], subj:['Maths'], re:/Zero|Integers/},
  intro:'Adding a positive number hops right. Adding a negative number hops left. Subtracting is adding the opposite.',
  build(el, L){
    let a = -3, b = 5, op = '+', pos = null, hops = [];
    const c = L.canvas(380, 150), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Start', -10, 10, 1, a, v => { a = v; pos = null; draw(); });
    L.slider(ctl, 'Number', -10, 10, 1, b, v => { b = v; pos = null; draw(); });
    L.seg(L.add('<div></div>'), [['+', '➕ add'], ['-', '➖ subtract']], '+', v => { op = v; pos = null; draw(); });
    L.btn(L.add('<div class="row"></div>'), '▶ Hop!', async () => {
      const move = op === '+' ? b : -b, dir = Math.sign(move); pos = a; hops = []; draw();
      for (let i = 0; i < Math.abs(move); i++){ hops.push([pos, pos + dir]); pos += dir; draw(); D.tone(440 + pos * 20, .12, .08); await new Promise(r => setTimeout(r, 260)); }
      L.speak(`${a} ${op === '+' ? 'plus' : 'minus'} ${b < 0 ? 'negative ' + -b : b} equals ${a + move}`);
    }, 'pri');
    const X = v => 20 + (v + 20) / 40 * 340;
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); const res = op === '+' ? a + b : a - b;
      D.line(ctx, [[10, 100], [370, 100]], '#334155', 2.5);
      for (let v = -20; v <= 20; v++){ D.line(ctx, [[X(v), 94], [X(v), 106]], v ? '#94A3B8' : '#1E293B', v ? 1 : 3); if (v % 5 === 0 || Math.abs(v) <= 2) D.text(ctx, String(v), X(v), 118, {size:10, color:v < 0 ? '#DC2626' : v > 0 ? '#16A34A' : '#1E293B'}); }
      hops.forEach(([p, q]) => { ctx.strokeStyle = L.css(); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X(p), 96); ctx.quadraticCurveTo((X(p) + X(q)) / 2, 62, X(q), 96); ctx.stroke(); });
      D.circle(ctx, X(a), 100, 7, '#64748B'); D.text(ctx, 'start', X(a), 132, {size:10, color:'#64748B'});
      if (pos != null) { D.text(ctx, '🐸', X(pos), 82, {size:22}); }
      D.text(ctx, '⬅ smaller (negative)', 70, 22, {size:11, color:'#DC2626'}); D.text(ctx, 'bigger (positive) ➡', 310, 22, {size:11, color:'#16A34A'});
      out.innerHTML = `<span class="eq">${a} ${op} (${b}) = ${op === '-' ? `${a} + (${-b}) = ` : ''}${res}</span><br><small>${op === '-' ? 'Subtracting a number = adding its opposite. ' : ''}${(op === '+' ? b : -b) >= 0 ? 'Hop right ➡' : '⬅ Hop left'} ${Math.abs(b)} steps.</small>`;
    }
    draw();
  }});

LAB.sim({id:'pythag', title:'Squares on the sides', badge:'🧪 Theorem explorer', rule:{cls:[7, 10], subj:['Maths'], re:/Pythagoras|Triangles|Geometric Twins/},
  intro:'In a right triangle, the square on the longest side equals the two smaller squares added together.',
  build(el, L){
    let a = 3, b = 4;
    const c = L.canvas(360, 330), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Side a', 1, 12, 1, a, v => { a = v; draw(); });
    L.slider(ctl, 'Side b', 1, 12, 1, b, v => { b = v; draw(); });
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff');
      const cc = Math.hypot(a, b), s = 110 / Math.max(a, b);
      const O = [150, 200], A = [O[0] + b * s, O[1]], B = [O[0], O[1] - a * s];
      const sq = (p, q, col, lbl) => {
        const dx = q[0] - p[0], dy = q[1] - p[1];
        const pts = [p, q, [q[0] + dy, q[1] - dx], [p[0] + dy, p[1] - dx]];
        ctx.beginPath(); pts.forEach((v, i) => i ? ctx.lineTo(...v) : ctx.moveTo(...v)); ctx.closePath(); ctx.fillStyle = col + '44'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
        D.text(ctx, lbl, (p[0] + q[0] + dy) / 2, (p[1] + q[1] - dx) / 2, {size:14, w:800, color:col});
      };
      sq(O, B, '#3B82F6', `a² = ${a * a}`); sq(A, O, '#10B981', `b² = ${b * b}`); sq(B, A, '#F59E0B', `c² = ${r2(cc * cc)}`);
      ctx.beginPath(); ctx.moveTo(...O); ctx.lineTo(...A); ctx.lineTo(...B); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeRect(O[0], O[1] - 12, 12, 12);
      const triple = Number.isInteger(r2(cc));
      out.innerHTML = `<span class="eq">${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}</span> → c = √${a * a + b * b} = <b>${fmt(cc, 3)}</b><br><small>${triple ? `🎉 (${a}, ${b}, ${cc}) is a Pythagorean triple — all whole numbers!` : 'Try a = 3, b = 4 or a = 5, b = 12 for whole-number answers.'}</small>`;
    }
    draw();
  }});

/* =====================================================================
   ALGEBRA & GRAPHS
   ===================================================================== */
LAB.sim({id:'linear', title:'Line explorer: y = mx + c', badge:'🧪 Graph sandbox', rule:{cls:[8, 11], subj:['Maths'], re:/Linear|Straight Lines|Two Variables|Algebra Play|Linear Polynomials|Pair of Linear|Proportional/},
  intro:'The slope m tilts the line. The intercept c lifts it up or down. Two lines meet where both equations are true.',
  build(el, L, ch){
    let m = 1, k = 2, two = /Pair/.test(ch.chapter), m2 = -1, k2 = 4;
    const c = L.canvas(340, 320), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Slope m', -5, 5, .5, m, v => { m = v; draw(); });
    L.slider(ctl, 'Intercept c', -8, 8, 1, k, v => { k = v; draw(); });
    const ctl2 = L.controls();
    const s3 = L.slider(ctl2, '2nd slope', -5, 5, .5, m2, v => { m2 = v; draw(); }), s4 = L.slider(ctl2, '2nd intercept', -8, 8, 1, k2, v => { k2 = v; draw(); });
    L.seg(L.add('<div></div>'), [['1', 'One line'], ['2', 'Two lines (a pair)']], two ? '2' : '1', v => { two = v === '2'; ctl2.style.display = two ? '' : 'none'; draw(); });
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); const A = D.axes(c, [-10, 10], [-10, 10], {step:2, xl:'x', yl:'y'});
      D.plot(ctx, A, x => m * x + k, [-10, 10], L.css(), 3.5);
      D.circle(ctx, A.X(0), A.Y(k), 5, '#EF4444');
      let msg = `<span class="eq">y = ${fmt(m)}x ${k >= 0 ? '+' : '−'} ${Math.abs(k)}</span> · slope ${m > 0 ? '↗ rising' : m < 0 ? '↘ falling' : '→ flat'} · y-intercept <b>${k}</b>${m ? ` · x-intercept <b>${fmt(-k / m)}</b>` : ''}`;
      if (two){
        D.plot(ctx, A, x => m2 * x + k2, [-10, 10], '#F59E0B', 3);
        if (m === m2) msg += `<br>${k === k2 ? '♾️ Same line → infinitely many solutions (coincident)' : '∥ Parallel lines → no solution (inconsistent)'}`;
        else { const x = (k2 - k) / (m - m2), y = m * x + k; D.circle(ctx, A.X(x), A.Y(y), 7, '#10B981', '#fff', 2); msg += `<br>Lines meet at <b>(${fmt(x)}, ${fmt(y)})</b> → one unique solution`; }
      }
      out.innerHTML = msg;
    }
    ctl2.style.display = two ? '' : 'none';
  }});

LAB.sim({id:'quad', title:'Parabola explorer', badge:'🧪 Graph sandbox', rule:{cls:[9, 11], subj:['Maths'], re:/Quadratic|Polynomials|Complex Numbers/},
  intro:'Change a, b and c. Where the curve cuts the x-axis are the roots. The discriminant b squared minus 4 a c tells how many.',
  build(el, L){
    let a = 1, b = -2, k = -3;
    const c = L.canvas(340, 320), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'a', -3, 3, .5, a, v => { a = v || .5; draw(); });
    L.slider(ctl, 'b', -8, 8, 1, b, v => { b = v; draw(); });
    L.slider(ctl, 'c', -10, 10, 1, k, v => { k = v; draw(); });
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); const A = D.axes(c, [-10, 10], [-12, 12], {step:2, stepY:4});
      D.plot(ctx, A, x => a * x * x + b * x + k, [-10, 10], L.css(), 3.5);
      const Dd = b * b - 4 * a * k, vx = -b / (2 * a), vy = a * vx * vx + b * vx + k;
      D.circle(ctx, A.X(vx), A.Y(vy), 5, '#8B5CF6');
      let roots = '';
      if (Dd > 0){ const r1 = (-b - Math.sqrt(Dd)) / (2 * a), r2v = (-b + Math.sqrt(Dd)) / (2 * a); [r1, r2v].forEach(r => D.circle(ctx, A.X(r), A.Y(0), 6, '#EF4444', '#fff', 2)); roots = `two real roots: <b>${fmt(Math.min(r1, r2v))}</b> and <b>${fmt(Math.max(r1, r2v))}</b>`; }
      else if (Dd === 0){ D.circle(ctx, A.X(vx), A.Y(0), 6, '#EF4444', '#fff', 2); roots = `two equal roots: <b>${fmt(vx)}</b>`; }
      else roots = `no real roots — complex: <b>${fmt(-b / (2 * a))} ± ${fmt(Math.sqrt(-Dd) / (2 * Math.abs(a)))}i</b>`;
      out.innerHTML = `<span class="eq">${fmt(a)}x² ${b >= 0 ? '+' : '−'} ${Math.abs(b)}x ${k >= 0 ? '+' : '−'} ${Math.abs(k)} = 0</span><br>D = b² − 4ac = <b>${fmt(Dd)}</b> → ${roots}<br><small>Opens ${a > 0 ? 'upward ∪' : 'downward ∩'} · vertex (${fmt(vx)}, ${fmt(vy)}) · sum of roots −b/a = ${fmt(-b / a)} · product c/a = ${fmt(k / a)}</small>`;
    }
  }});

LAB.sim({id:'trig', title:'Unit circle → sine wave', badge:'🎞️ Animated loop', rule:{cls:[9, 12], subj:['Maths'], re:/Trigonometr|Up and Down/},
  intro:'As the radius turns, its height is the sine and its width is the cosine. Unroll the height and you get the sine wave.',
  build(el, L){
    let A = 30, play = false;
    const c = L.canvas(380, 210), ctl = L.controls(), out = L.out();
    const sA = L.slider(ctl, 'Angle θ', 0, 360, 1, A, v => { A = v; });
    L.btn(L.add('<div class="row"></div>'), '▶ Spin', b => { play = !play; }, 'pri');
    const cx = 95, cy = 105, R = 72;
    L.loop(dt => {
      if (play){ A = (A + dt * 40) % 360; sA.set(Math.round(A)); }
      const ctx = c.ctx; D.clear(c, '#fff'); const t = rad(A), col = L.css();
      D.circle(ctx, cx, cy, R, null, '#CBD5E1', 2);
      D.line(ctx, [[cx - R - 10, cy], [cx + R + 10, cy]], '#94A3B8', 1); D.line(ctx, [[cx, cy - R - 10], [cx, cy + R + 10]], '#94A3B8', 1);
      const px = cx + R * Math.cos(t), py = cy - R * Math.sin(t);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 20, 0, -t, true); ctx.closePath(); ctx.fillStyle = col + '33'; ctx.fill();
      D.line(ctx, [[cx, cy], [px, py]], '#1E293B', 2.5);
      D.line(ctx, [[px, cy], [px, py]], '#EF4444', 4); D.line(ctx, [[cx, cy], [px, cy]], '#2563EB', 4);
      D.circle(ctx, px, py, 6, col);
      const x0 = 190, W = 180;
      D.line(ctx, [[x0, cy], [x0 + W, cy]], '#94A3B8', 1);
      [90, 180, 270, 360].forEach(d => D.text(ctx, d + '°', x0 + W * d / 360, cy + R + 14, {size:10, color:'#94A3B8'}));
      ctx.strokeStyle = '#FCA5A5'; ctx.lineWidth = 2; ctx.beginPath(); for (let d = 0; d <= 360; d += 4){ const x = x0 + W * d / 360, y = cy - R * Math.sin(rad(d)); d ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 3.5; ctx.beginPath(); for (let d = 0; d <= A; d += 2){ const x = x0 + W * d / 360, y = cy - R * Math.sin(rad(d)); d ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      D.line(ctx, [[px, py], [x0 + W * A / 360, py]], '#EF444466', 1.5, [4, 4]);
      const s = Math.sin(t), co = Math.cos(t);
      out.innerHTML = `θ = <b>${Math.round(A)}°</b> &nbsp; <span style="color:#EF4444">sin θ = <b>${fmt(s, 3)}</b></span> &nbsp; <span style="color:#2563EB">cos θ = <b>${fmt(co, 3)}</b></span> &nbsp; tan θ = <b>${Math.abs(co) < 1e-6 ? 'undefined' : fmt(s / co, 3)}</b><br><small>sin²θ + cos²θ = ${fmt(s * s + co * co)} · Quadrant ${A % 90 === 0 ? '(on an axis)' : ['I: all +', 'II: sin +', 'III: tan +', 'IV: cos +'][Math.floor(A / 90) % 4]}</small>`;
    });
  }});

LAB.sim({id:'prob', title:'Toss & roll lab', badge:'🧪 Probability sandbox', rule:{cls:[8, 12], subj:['Maths'], re:/Probability|Maybe/},
  intro:'Toss many times. The more you try, the closer the experimental probability gets to the theoretical one.',
  build(el, L){
    let mode = 'coin', cnt = [], last = '';
    const big = L.add('<div class="bigbox" style="font-size:48px;min-height:56px"></div>');
    const c = L.canvas(360, 180), out = L.out(), row = L.add('<div class="row"></div>');
    L.seg(L.add('<div></div>'), [['coin', '🪙 Coin'], ['dice', '🎲 Dice']], 'coin', v => { mode = v; cnt = Array(v === 'coin' ? 2 : 6).fill(0); last = ''; draw(); });
    const FACE = {coin:['🙂 Heads', '🦁 Tails'], dice:['⚀', '⚁', '⚂', '⚃', '⚄', '⚅']};
    [1, 10, 100, 1000].forEach(n => L.btn(row, `×${n}`, () => { for (let i = 0; i < n; i++){ const r = Math.random() * cnt.length | 0; cnt[r]++; last = r; } D.tone(600, .08, .06); draw(); }, n === 1 ? 'pri' : ''));
    L.btn(row, '↺ Reset', () => { cnt = cnt.map(() => 0); last = ''; draw(); });
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); const N = cnt.reduce((a, b) => a + b, 0), k = cnt.length;
      const bw = 300 / k, th = 1 / k;
      cnt.forEach((v, i) => { const p = N ? v / N : 0, hgt = p * 140 / Math.max(.6, th * 2.2); D.rrect(ctx, 40 + i * bw + 6, 160 - hgt, bw - 12, hgt, 6, L.css()); D.text(ctx, FACE[mode][i].split(' ')[0], 40 + i * bw + bw / 2, 172, {size:13}); D.text(ctx, N ? fmt(p, 2) : '', 40 + i * bw + bw / 2, 150 - hgt, {size:11, color:'#334155'}); });
      const ty = 160 - th * 140 / Math.max(.6, th * 2.2); D.line(ctx, [[34, ty], [346, ty]], '#EF4444', 2, [6, 4]); D.text(ctx, `theory ${fmt(th, 3)}`, 300, ty - 8, {size:10, color:'#EF4444'});
      big.textContent = last === '' ? (mode === 'coin' ? '🪙' : '🎲') : FACE[mode][last];
      out.innerHTML = `Trials: <b>${N}</b> · ${cnt.map((v, i) => `${FACE[mode][i].split(' ')[0]} ${v}`).join(' · ')}<br><small>P(event) = favourable ÷ total. Theoretical P for each = 1/${k} = ${fmt(th, 3)}. ${N >= 500 ? '✅ With many trials, the bars settle near the red line!' : 'Try ×1000 to see the law of large numbers.'}</small>`;
    }
  }});

LAB.sim({id:'data', title:'Make a chart', badge:'🧪 Data sandbox', rule:{cls:[3, 11], subj:['Maths', 'Economics'], re:/Data|Statistics|Central Tendency|Presentation of Data|Organisation of Data/},
  intro:'Tap plus to collect data. See the same data as a bar graph, a pictograph or a pie chart.',
  build(el, L){
    const cat = [['🍎', 'Apple', 6], ['🍌', 'Banana', 4], ['🥭', 'Mango', 8], ['🍇', 'Grapes', 3]];
    let view = 'bar';
    const pane = L.add('<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px"></div>');
    cat.forEach((k, i) => { const col = document.createElement('div'); col.style.cssText = 'display:flex;flex-direction:column;gap:3px;align-items:stretch;text-align:center;font-size:26px'; col.innerHTML = k[0]; L.btn(col, '＋', () => { k[2] = Math.min(15, k[2] + 1); draw(); }); L.btn(col, '－', () => { k[2] = Math.max(0, k[2] - 1); draw(); }); pane.appendChild(col); });
    L.seg(L.add('<div></div>'), [['bar', '📊 Bar graph'], ['pict', '🖼️ Pictograph'], ['pie', '🥧 Pie chart']], 'bar', v => { view = v; draw(); });
    const c = L.canvas(360, 210), out = L.out();
    const COL = ['#EF4444', '#FACC15', '#F97316', '#8B5CF6'];
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); const v = cat.map(k => k[2]), N = v.reduce((a, b) => a + b, 0);
      if (view === 'bar'){ D.line(ctx, [[40, 180], [340, 180]], '#334155', 2); D.line(ctx, [[40, 20], [40, 180]], '#334155', 2);
        for (let y = 0; y <= 15; y += 5){ D.text(ctx, String(y), 30, 180 - y * 10, {size:10, color:'#64748B'}); D.line(ctx, [[40, 180 - y * 10], [340, 180 - y * 10]], '#F1F5F9', 1); }
        cat.forEach((k, i) => { D.rrect(ctx, 60 + i * 72, 180 - k[2] * 10, 44, k[2] * 10, 6, COL[i]); D.text(ctx, k[0], 82 + i * 72, 196, {size:16}); D.text(ctx, String(k[2]), 82 + i * 72, 170 - k[2] * 10, {size:12}); }); }
      else if (view === 'pict'){ cat.forEach((k, i) => { D.text(ctx, k[1], 50, 30 + i * 46, {size:13, align:'right'}); for (let j = 0; j < Math.floor(k[2] / 2); j++) D.text(ctx, k[0], 72 + j * 30, 30 + i * 46, {size:22}); if (k[2] % 2) { ctx.save(); ctx.beginPath(); ctx.rect(72 + Math.floor(k[2] / 2) * 30 - 15, 10 + i * 46, 15, 40); ctx.clip(); D.text(ctx, k[0], 72 + Math.floor(k[2] / 2) * 30, 30 + i * 46, {size:22}); ctx.restore(); } }); D.text(ctx, `Key: ${cat[0][0]} = 2`, 300, 200, {size:12, color:'#64748B'}); }
      else { let a0 = -Math.PI / 2; cat.forEach((k, i) => { const a1 = a0 + (N ? k[2] / N : 0) * TAU; ctx.beginPath(); ctx.moveTo(120, 105); ctx.arc(120, 105, 85, a0, a1); ctx.closePath(); ctx.fillStyle = COL[i]; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); if (k[2]) D.text(ctx, k[0], 120 + Math.cos((a0 + a1) / 2) * 55, 105 + Math.sin((a0 + a1) / 2) * 55, {size:16}); a0 = a1; D.text(ctx, `${k[0]} ${k[1]}: ${N ? Math.round(k[2] / N * 360) : 0}°`, 240, 50 + i * 30, {size:13, align:'left'}); }); }
      const s = [...v].sort((a, b) => a - b), mean = N / 4, med = (s[1] + s[2]) / 2, max = Math.max(...v);
      const mode = cat.filter(k => k[2] === max).map(k => k[1]).join(', ');
      out.innerHTML = `Total <b>${N}</b> · Most popular: <b>${mode}</b>${L.cls >= 6 ? `<br>Mean = ${N} ÷ 4 = <b>${fmt(mean)}</b> · Median = <b>${fmt(med)}</b> · Mode = <b>${max}</b> · Range = <b>${s[3] - s[0]}</b>` : ''}`;
    }
    draw();
  }});

LAB.sim({id:'symmetry', title:'Mirror drawing', badge:'🧪 Symmetry sandbox', rule:{cls:[3, 7], subj:['Maths'], re:/Symmetry|Patterns|Tilings/},
  intro:'Draw on one side. The mirror line copies it to the other side. That is line symmetry!',
  build(el, L){
    let mode = 'v', col = '#EF4444', last = null;
    const c = L.canvas(320, 320), row = L.add('<div class="row"></div>');
    const base = () => { D.clear(c, '#fff'); const ctx = c.ctx; ctx.save(); ctx.setLineDash([8, 6]); ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2;
      if (mode !== 'h'){ ctx.beginPath(); ctx.moveTo(160, 0); ctx.lineTo(160, 320); ctx.stroke(); } if (mode !== 'v'){ ctx.beginPath(); ctx.moveTo(0, 160); ctx.lineTo(320, 160); ctx.stroke(); } ctx.restore(); };
    L.seg(L.add('<div></div>'), [['v', '↔ 1 line (vertical)'], ['h', '↕ 1 line (horizontal)'], ['b', '✚ 2 lines'], ['r', '❄ 4-fold']], 'v', v => { mode = v; base(); });
    ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'].forEach(k => L.btn(row, `<span style="display:inline-block;width:16px;height:16px;border-radius:50%;background:${k}"></span>`, () => col = k));
    L.btn(row, '🧽 Clear', base);
    const seg = (a, b) => { const ctx = c.ctx; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
      const maps = [p => p]; if (mode === 'v' || mode === 'b') maps.push(p => [320 - p[0], p[1]]); if (mode === 'h' || mode === 'b') maps.push(p => [p[0], 320 - p[1]]); if (mode === 'b') maps.push(p => [320 - p[0], 320 - p[1]]);
      if (mode === 'r') for (let k = 1; k < 4; k++) maps.push(p => { const x = p[0] - 160, y = p[1] - 160, a = k * Math.PI / 2; return [160 + x * Math.cos(a) - y * Math.sin(a), 160 + x * Math.sin(a) + y * Math.cos(a)]; });
      maps.forEach(m => { const A = m(a), B = m(b); ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.stroke(); }); };
    c.drag((x, y) => { last = [x, y]; seg(last, last); }, (x, y) => { seg(last, [x, y]); last = [x, y]; });
    base();
  }});

LAB.sim({id:'ap', title:'Pattern staircase', badge:'🧪 Sequence sandbox', rule:{cls:[6, 11], subj:['Maths'], re:/Progression|Sequences|Patterns in Mathematics|Comes Next/},
  intro:'An arithmetic progression adds the same number every step. A geometric progression multiplies by the same number.',
  build(el, L){
    let a = 2, d = 3, kind = 'ap';
    const c = L.canvas(360, 220), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'First term a', -5, 10, 1, a, v => { a = v; draw(); });
    const sd = L.slider(ctl, 'Common difference / ratio', -4, 5, .5, d, v => { d = v; draw(); });
    if (L.cls >= 10) L.seg(L.add('<div></div>'), [['ap', '➕ AP (add d)'], ['gp', '✖️ GP (multiply r)']], 'ap', v => { kind = v; draw(); });
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff');
      const t = Array.from({length:10}, (_, n) => kind === 'ap' ? a + n * d : a * Math.pow(d, n));
      const mx = Math.max(1, ...t.map(Math.abs)), zero = t.some(v => v < 0) ? 110 : 190, sc = (t.some(v => v < 0) ? 90 : 170) / mx;
      D.line(ctx, [[10, zero], [350, zero]], '#94A3B8', 1.5);
      t.forEach((v, n) => { const x = 18 + n * 34, hh = v * sc; D.rrect(ctx, x, hh >= 0 ? zero - hh : zero, 26, Math.abs(hh), 4, L.css() + (n % 2 ? 'cc' : 'ff')); D.text(ctx, Math.abs(v) < 1e5 ? fmt(v, 1) : v.toExponential(1), x + 13, hh >= 0 ? zero - hh - 9 : zero - hh + 9, {size:10}); D.text(ctx, 'a' + (n + 1), x + 13, zero + (hh >= 0 ? 10 : -10), {size:9, color:'#94A3B8'}); });
      const S = t.reduce((p, q) => p + q, 0);
      out.innerHTML = kind === 'ap'
        ? `<span class="eq">aₙ = a + (n−1)d = ${a} + (n−1)(${d})</span> · a₁₀ = <b>${fmt(t[9])}</b><br>S₁₀ = n/2 (2a + (n−1)d) = <b>${fmt(S)}</b>`
        : `<span class="eq">aₙ = a·rⁿ⁻¹ = ${a}·(${d})ⁿ⁻¹</span> · a₁₀ = <b>${fmt(t[9])}</b><br>S₁₀ = <b>${fmt(S)}</b>${Math.abs(d) < 1 ? ` · sum to infinity = a/(1−r) = <b>${fmt(a / (1 - d))}</b>` : ''}`;
    }
  }});

LAB.sim({id:'coords', title:'Points on the plane', badge:'🧪 Coordinate sandbox', rule:{cls:[6, 11], subj:['Maths'], re:/Coordinate|Orienting|Connecting the Dots/},
  intro:'Drag the two points. See their coordinates, the distance between them, and the midpoint.',
  build(el, L){
    let P = [2, 3], Q = [-4, -2], grab = null;
    const c = L.canvas(330, 330), out = L.out();
    let A;
    c.drag((x, y) => { const m = [A.ix(x), A.iy(y)]; grab = Math.hypot(m[0] - P[0], m[1] - P[1]) < Math.hypot(m[0] - Q[0], m[1] - Q[1]) ? P : Q; mv(x, y); }, mv);
    function mv(x, y){ grab[0] = clamp(Math.round(A.ix(x)), -8, 8); grab[1] = clamp(Math.round(A.iy(y)), -8, 8); draw(); }
    const quad = p => p[0] === 0 || p[1] === 0 ? 'on an axis' : p[0] > 0 ? (p[1] > 0 ? 'Quadrant I' : 'Quadrant IV') : (p[1] > 0 ? 'Quadrant II' : 'Quadrant III');
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); A = D.axes(c, [-8, 8], [-8, 8], {step:1, xl:'x', yl:'y'});
      D.line(ctx, [[A.X(P[0]), A.Y(P[1])], [A.X(Q[0]), A.Y(Q[1])]], L.css(), 3);
      [[P, 'P', '#EF4444'], [Q, 'Q', '#2563EB']].forEach(([p, n, col]) => { D.line(ctx, [[A.X(p[0]), A.Y(0)], [A.X(p[0]), A.Y(p[1])], [A.X(0), A.Y(p[1])]], col + '88', 1.5, [4, 3]); D.circle(ctx, A.X(p[0]), A.Y(p[1]), 9, col, '#fff', 2.5); D.text(ctx, `${n}(${p[0]}, ${p[1]})`, A.X(p[0]) + 12, A.Y(p[1]) - 12, {size:12, color:col, align:'left'}); });
      const M = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]; D.circle(ctx, A.X(M[0]), A.Y(M[1]), 5, '#10B981');
      const dd = Math.hypot(P[0] - Q[0], P[1] - Q[1]);
      out.innerHTML = `P is in <b>${quad(P)}</b>, Q is in <b>${quad(Q)}</b><br>Distance PQ = √[(${P[0]}−${Q[0]})² + (${P[1]}−${Q[1]})²] = <b>${fmt(dd, 3)}</b> · Midpoint <b>(${fmt(M[0])}, ${fmt(M[1])})</b>${P[0] !== Q[0] ? ` · Slope <b>${fmt((P[1] - Q[1]) / (P[0] - Q[0]))}</b>` : ''}`;
    }
    draw();
  }});

/* 3D solids */
const SOLIDS = {
  cube:{n:'Cube', f:6, e:12, v:8}, cuboid:{n:'Cuboid', f:6, e:12, v:8}, cylinder:{n:'Cylinder', f:3, e:2, v:0},
  cone:{n:'Cone', f:2, e:1, v:1}, sphere:{n:'Sphere', f:1, e:0, v:0}, pyramid:{n:'Square pyramid', f:5, e:8, v:5}, prism:{n:'Triangular prism', f:5, e:9, v:6}
};
function mesh(kind, r, hgt){
  const V = [], F = [];
  const ring = (y, rr, n) => { const s = V.length; for (let i = 0; i < n; i++){ const a = i * TAU / n; V.push([rr * Math.cos(a), y, rr * Math.sin(a)]); } return s; };
  if (kind === 'cube' || kind === 'cuboid'){
    const [a, b, cc] = kind === 'cube' ? [r, r, r] : [r * 1.4, hgt / 2, r * .8];
    [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].forEach(p => V.push([p[0] * a, p[1] * b, p[2] * cc]));
    F.push([0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]);
  } else if (kind === 'cylinder' || kind === 'cone' || kind === 'prism'){
    const n = kind === 'prism' ? 3 : 32, b = ring(-hgt / 2, r, n);
    if (kind === 'cone'){ V.push([0, hgt / 2, 0]); const ap = V.length - 1; for (let i = 0; i < n; i++) F.push([b + i, b + (i + 1) % n, ap]); }
    else { const t = ring(hgt / 2, r, n); for (let i = 0; i < n; i++) F.push([b + i, b + (i + 1) % n, t + (i + 1) % n, t + i]); F.push(Array.from({length:n}, (_, i) => t + n - 1 - i)); }
    F.push(Array.from({length:n}, (_, i) => b + i));
  } else if (kind === 'pyramid'){
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(p => V.push([p[0] * r, -hgt / 2, p[1] * r])); V.push([0, hgt / 2, 0]);
    F.push([3, 2, 1, 0], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]);
  } else {
    const la = 10, lo = 18;
    for (let i = 0; i <= la; i++){ const t = Math.PI * i / la; for (let j = 0; j < lo; j++){ const p = TAU * j / lo; V.push([r * Math.sin(t) * Math.cos(p), r * Math.cos(t), r * Math.sin(t) * Math.sin(p)]); } }
    for (let i = 0; i < la; i++) for (let j = 0; j < lo; j++){ const a = i * lo + j, b = i * lo + (j + 1) % lo; F.push([a, b, b + lo, a + lo]); }
  }
  return {V, F};
}
LAB.draw3d = function(c, M, s, color, o={}){
  const ctx = c.ctx, sc = o.scale || 1, cx = o.cx || c.w / 2, cy = o.cy || c.h / 2;
  const P = M.V.map(v => D.rot(v, s.yaw, s.pitch));
  const faces = M.F.map(f => { const pts = f.map(i => P[i]); const z = pts.reduce((a, p) => a + p[2], 0) / pts.length;
    const [a, b, cc] = pts; const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [cc[0] - a[0], cc[1] - a[1], cc[2] - a[2]];
    const nrm = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], ln = Math.hypot(...nrm) || 1;
    return {pts, z, l:(nrm[0] * -.4 + nrm[1] * .6 + nrm[2] * -.7) / ln}; }).sort((a, b) => b.z - a.z);
  faces.forEach(f => { ctx.beginPath(); f.pts.forEach((p, i) => { const x = cx + p[0] * sc, y = cy - p[1] * sc; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
    ctx.globalAlpha = o.alpha || .92; ctx.fillStyle = D.shade(color, clamp(f.l * .45, -.45, .45)); ctx.fill(); ctx.globalAlpha = 1;
    if (o.edges !== false && f.pts.length <= 4 && M.F.length < 40){ ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.6; ctx.stroke(); } });
};
LAB.sim({id:'solids', title:'3D solids you can turn', badge:'🧊 Interactive 3D model', rule:{cls:[1, 12], subj:['Maths'], re:/Shapes and Patterns|Shapes and Angles|Volume|Surface Area|Math of Space|Three Dimensional|Exploring Some Geometrical/},
  intro:'Drag to turn the solid. Count its faces, edges and corners. For older classes, change the size and watch the area and volume.',
  build(el, L){
    let kind = 'cube', r = 1, hgt = 2;
    const c = L.canvas(340, 250), s = D.spinner(c), out = L.out();
    L.seg(L.add('<div></div>'), Object.entries(SOLIDS).map(([k, v]) => [k, v.n]), 'cube', v => { kind = v; upd(); });
    const ctl = L.controls();
    if (L.cls >= 5){ L.slider(ctl, 'Radius / side r', 1, 7, .5, 3, v => { r = v / 3; upd(); }); L.slider(ctl, 'Height h', 1, 10, .5, 6, v => { hgt = v / 3; upd(); }); }
    function upd(){
      const S = SOLIDS[kind], R = r * 3, H = hgt * 3; let sa = '', vol = '';
      if (L.cls >= 8){
        if (kind === 'cube'){ sa = `6a² = ${fmt(6 * R * R)}`; vol = `a³ = ${fmt(R ** 3)}`; }
        else if (kind === 'cuboid'){ const l = R * 1.4 * 2 / 2, w = R * .8; sa = `2(lb+bh+hl) = ${fmt(2 * (l * w + w * H + H * l))}`; vol = `l×b×h = ${fmt(l * w * H)}`; }
        else if (kind === 'cylinder'){ sa = `2πr(r+h) = ${fmt(2 * Math.PI * R * (R + H))}`; vol = `πr²h = ${fmt(Math.PI * R * R * H)}`; }
        else if (kind === 'cone'){ const l = Math.hypot(R, H); sa = `πr(r+l) = ${fmt(Math.PI * R * (R + l))}, l = ${fmt(l)}`; vol = `⅓πr²h = ${fmt(Math.PI * R * R * H / 3)}`; }
        else if (kind === 'sphere'){ sa = `4πr² = ${fmt(4 * Math.PI * R * R)}`; vol = `⁴⁄₃πr³ = ${fmt(4 / 3 * Math.PI * R ** 3)}`; }
        else if (kind === 'pyramid'){ const a = 2 * R, sl = Math.hypot(R, H); sa = `a² + 2a·l = ${fmt(a * a + 2 * a * sl)}`; vol = `⅓a²h = ${fmt(a * a * H / 3)}`; }
        else { const a = R * Math.sqrt(3); sa = `2·(√3/4)a² + 3a·h = ${fmt(Math.sqrt(3) / 2 * a * a + 3 * a * H)}`; vol = `(√3/4)a²·h = ${fmt(Math.sqrt(3) / 4 * a * a * H)}`; }
      }
      out.innerHTML = `<b>${S.n}</b> · Faces <b>${S.f}</b> · Edges <b>${S.e}</b> · Vertices <b>${S.v}</b>${['cube', 'cuboid', 'pyramid', 'prism'].includes(kind) && L.cls >= 6 ? ` · Euler: F + V − E = ${S.f + S.v - S.e} ✅` : ''}${sa ? `<br>Surface area = <span class="eq">${sa}</span><br>Volume = <span class="eq">${vol}</span><small> (r = ${fmt(R)}, h = ${fmt(H)})</small>` : ''}<br><small>👆 Drag to turn it</small>`;
    }
    L.loop(dt => { s.step(dt); D.clear(c, '#F8FAFC'); const R = kind === 'sphere' ? r * 1.2 : r; LAB.draw3d(c, mesh(kind, R, hgt), s, L.css().length === 7 ? L.css() : '#6366F1', {scale:46 / Math.max(1, Math.max(r, hgt / 2) / 1.6)}); });
    upd();
  }});

/* calculus */
LAB.sim({id:'calc', title:'Slope & area explorer', badge:'🧪 Calculus sandbox', rule:{cls:[11, 12], subj:['Maths'], re:/Derivative|Differentiab|Limits|Integral|Continuity/},
  intro:'The derivative is the slope of the tangent at a point. The integral is the area under the curve.',
  build(el, L){
    const FN = {sq:['x²', x => x * x, x => 2 * x, 'd/dx x² = 2x', x => x ** 3 / 3], cub:['x³ − 3x', x => x ** 3 - 3 * x, x => 3 * x * x - 3, 'd/dx = 3x² − 3', x => x ** 4 / 4 - 1.5 * x * x], sin:['sin x', Math.sin, Math.cos, 'd/dx sin x = cos x', x => -Math.cos(x) + 1], exp:['eˣ', Math.exp, Math.exp, 'd/dx eˣ = eˣ', x => Math.exp(x) - 1]};
    let f = 'sq', x0 = 1, show = 'tan';
    const c = L.canvas(340, 300), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), Object.entries(FN).map(([k, v]) => [k, v[0]]), 'sq', v => { f = v; draw(); });
    L.seg(L.add('<div></div>'), [['tan', '📐 Tangent (derivative)'], ['area', '🟦 Area (integral)']], 'tan', v => { show = v; draw(); });
    L.slider(ctl, 'x', -3, 3, .1, x0, v => { x0 = v; draw(); }, v => fmt(v, 1));
    function draw(){
      const [nm, F, dF, rule, I] = FN[f]; const ctx = c.ctx; D.clear(c, '#fff'); const A = D.axes(c, [-3.5, 3.5], [-4, 8], {step:1, stepY:2});
      if (show === 'area'){ ctx.beginPath(); ctx.moveTo(A.X(0), A.Y(0)); for (let i = 0; i <= 60; i++){ const x = x0 * i / 60; ctx.lineTo(A.X(x), A.Y(F(x))); } ctx.lineTo(A.X(x0), A.Y(0)); ctx.closePath(); ctx.fillStyle = L.css() + '44'; ctx.fill(); }
      D.plot(ctx, A, F, [-3.5, 3.5], L.css(), 3.5);
      const y0 = F(x0), m = dF(x0);
      if (show === 'tan') D.plot(ctx, A, x => y0 + m * (x - x0), [x0 - 2, x0 + 2], '#EF4444', 2.5);
      D.circle(ctx, A.X(x0), A.Y(y0), 6, '#EF4444', '#fff', 2);
      out.innerHTML = show === 'tan' ? `f(x) = ${nm} · at x = ${fmt(x0, 1)}: f = <b>${fmt(y0)}</b>, slope f′(x) = <b>${fmt(m)}</b><br><span class="eq">${rule}</span> <small>${Math.abs(m) < .05 ? '· slope ≈ 0 → a turning point (max/min)!' : m > 0 ? '· increasing ↗' : '· decreasing ↘'}</small>`
        : `∫₀^${fmt(x0, 1)} ${nm} dx = <b>${fmt(I(x0))}</b><br><small>Area above the x-axis counts +, below counts −.</small>`;
    }
  }});

LAB.sim({id:'vector', title:'Add two vectors', badge:'🧪 Vector sandbox', rule:{cls:[11, 12], subj:['Maths', 'Physics'], re:/Vector|Motion in a Plane/},
  intro:'Drag the tips of A and B. Their sum is the diagonal of the parallelogram they make.',
  build(el, L){
    let A = [4, 1], B = [1, 3], g = null, ax;
    const c = L.canvas(330, 330), out = L.out();
    c.drag((x, y) => { const m = [ax.ix(x), ax.iy(y)]; g = Math.hypot(m[0] - A[0], m[1] - A[1]) < Math.hypot(m[0] - B[0], m[1] - B[1]) ? A : B; mv(x, y); }, mv);
    function mv(x, y){ g[0] = clamp(Math.round(ax.ix(x) * 2) / 2, -7, 7); g[1] = clamp(Math.round(ax.iy(y) * 2) / 2, -7, 7); draw(); }
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); ax = D.axes(c, [-8, 8], [-8, 8], {step:2});
      const R = [A[0] + B[0], A[1] + B[1]], O = [ax.X(0), ax.Y(0)], P = v => [ax.X(v[0]), ax.Y(v[1])];
      D.line(ctx, [P(A), P(R), P(B)], '#94A3B8', 1.5, [5, 4]);
      D.arrow(ctx, ...O, ...P(A), '#EF4444', 3.5, 12); D.arrow(ctx, ...O, ...P(B), '#2563EB', 3.5, 12); D.arrow(ctx, ...O, ...P(R), '#10B981', 4.5, 14);
      D.text(ctx, 'A', P(A)[0] + 10, P(A)[1] - 8, {color:'#EF4444', size:14}); D.text(ctx, 'B', P(B)[0] + 10, P(B)[1] - 8, {color:'#2563EB', size:14}); D.text(ctx, 'A+B', P(R)[0] + 14, P(R)[1] - 8, {color:'#10B981', size:14});
      const m = v => Math.hypot(...v), dot = A[0] * B[0] + A[1] * B[1], th = deg(Math.acos(clamp(dot / (m(A) * m(B) || 1), -1, 1)));
      out.innerHTML = `A = ${A[0]}î + ${A[1]}ĵ · B = ${B[0]}î + ${B[1]}ĵ<br>A + B = <b>${R[0]}î + ${R[1]}ĵ</b>, |A + B| = <b>${fmt(m(R))}</b><br>A·B = <b>${fmt(dot)}</b> · angle between = <b>${fmt(th, 1)}°</b>${Math.abs(dot) < 1e-9 ? ' → perpendicular!' : ''}`;
    }
    draw();
  }});

LAB.sim({id:'sets', title:'Venn diagram explorer', badge:'🧪 Venn sandbox', rule:{cls:[11, 11], subj:['Maths'], re:/Sets|Probability|Relations/},
  intro:'Pick an operation. The shaded part of the Venn diagram is the answer set.',
  build(el, L){
    const U = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], SA = [1, 2, 3, 4, 5], SB = [4, 5, 6, 7];
    const OPS = {'A∪B':(a, b) => a || b, 'A∩B':(a, b) => a && b, 'A−B':(a, b) => a && !b, 'B−A':(a, b) => b && !a, "A′":a => !a, "(A∪B)′":(a, b) => !(a || b), 'A△B':(a, b) => a !== b};
    let op = 'A∪B';
    const c = L.canvas(340, 220), out = L.out();
    L.seg(L.add('<div></div>'), Object.keys(OPS).map(k => [k, k]), op, v => { op = v; draw(); });
    const ca = [135, 110], cb = [205, 110], R = 70;
    const pos = {1:[95, 85], 2:[90, 130], 3:[120, 150], 4:[165, 95], 5:[170, 130], 6:[235, 90], 7:[240, 135], 8:[30, 30], 9:[310, 190], 10:[300, 40]};
    function draw(){
      const ctx = c.ctx, im = ctx.createImageData(c.cv.width, c.cv.height), dpr = c.cv.width / c.w, col = L.css(), n = parseInt(col.slice(1), 16);
      for (let py = 0; py < c.cv.height; py += 1) for (let px = 0; px < c.cv.width; px += 1){
        const x = px / dpr, y = py / dpr, a = Math.hypot(x - ca[0], y - ca[1]) < R, b = Math.hypot(x - cb[0], y - cb[1]) < R, k = (py * c.cv.width + px) * 4;
        const on = OPS[op](a, b); im.data[k] = on ? n >> 16 : 255; im.data[k + 1] = on ? n >> 8 & 255 : 255; im.data[k + 2] = on ? n & 255 : 255; im.data[k + 3] = on ? 110 : 255;
      }
      ctx.putImageData(im, 0, 0);
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2; ctx.strokeRect(4, 4, c.w - 8, c.h - 8);
      D.circle(ctx, ...ca, R, null, '#DC2626', 2.5); D.circle(ctx, ...cb, R, null, '#2563EB', 2.5);
      D.text(ctx, 'A', 80, 40, {size:16, color:'#DC2626'}); D.text(ctx, 'B', 262, 40, {size:16, color:'#2563EB'}); D.text(ctx, 'U', 18, 200, {size:14});
      U.forEach(v => D.text(ctx, String(v), ...pos[v], {size:14, w:800}));
      const res = U.filter(v => OPS[op](SA.includes(v), SB.includes(v)));
      out.innerHTML = `U = {1,…,10} · A = {${SA}} · B = {${SB}}<br><b>${op}</b> = {${res.join(', ')}} · n = <b>${res.length}</b>${op === 'A∪B' ? '<br><small>n(A∪B) = n(A) + n(B) − n(A∩B) = 5 + 4 − 2 = 7</small>' : ''}`;
    }
  }});

LAB.sim({id:'matrix', title:'Matrix as a transformation', badge:'🧪 Matrix sandbox', rule:{cls:[12, 12], subj:['Maths'], re:/Matri|Determinant/},
  intro:'A 2 by 2 matrix moves every point of the plane. The determinant tells how much areas stretch.',
  build(el, L){
    let a = 1, b = .5, cc = 0, d = 1;
    const c = L.canvas(320, 320), ctl = L.controls(), out = L.out();
    [['a', 1], ['b', .5], ['c', 0], ['d', 1]].forEach(([n, v]) => L.slider(ctl, n, -3, 3, .5, v, x => { ({a:() => a = x, b:() => b = x, c:() => cc = x, d:() => d = x})[n](); draw(); }));
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); const A = D.axes(c, [-5, 5], [-5, 5], {step:1, noLabels:true});
      const T = (x, y) => [A.X(a * x + b * y), A.Y(cc * x + d * y)];
      ctx.strokeStyle = L.css() + '55'; ctx.lineWidth = 1;
      for (let k = -5; k <= 5; k++){ ctx.beginPath(); ctx.moveTo(...T(k, -5)); ctx.lineTo(...T(k, 5)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(...T(-5, k)); ctx.lineTo(...T(5, k)); ctx.stroke(); }
      ctx.beginPath(); [[0, 0], [1, 0], [1, 1], [0, 1]].forEach((p, i) => i ? ctx.lineTo(...T(...p)) : ctx.moveTo(...T(...p))); ctx.closePath(); ctx.fillStyle = '#FACC1599'; ctx.fill();
      D.arrow(ctx, A.X(0), A.Y(0), ...T(1, 0), '#EF4444', 3.5); D.arrow(ctx, A.X(0), A.Y(0), ...T(0, 1), '#2563EB', 3.5);
      const det = a * d - b * cc;
      out.innerHTML = `<span class="eq">[ ${a} ${b} ; ${cc} ${d} ]</span> · det = ad − bc = <b>${fmt(det)}</b><br><small>🟨 the unit square becomes area |det| = ${fmt(Math.abs(det))}${det < 0 ? ' · negative → the plane is flipped' : ''}${det === 0 ? ' · det 0 → everything squashed onto a line: no inverse!' : ''}</small>`;
    }
  }});

LAB.sim({id:'pascal', title:"Pascal's triangle", badge:'🧪 Counting sandbox', rule:{cls:[11, 11], subj:['Maths'], re:/Binomial|Permutation|Combination/},
  intro:'Each number is the sum of the two above it. Row n gives the coefficients of a plus b to the power n.',
  build(el, L){
    let n = 4, r = 2;
    const tri = L.add('<div style="text-align:center;font-family:\'Baloo 2\';line-height:1.9;overflow-x:auto"></div>'), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'n', 0, 10, 1, n, v => { n = v; r = Math.min(r, n); draw(); }); const sr = L.slider(ctl, 'r', 0, 10, 1, r, v => { r = Math.min(v, n); draw(); });
    const C = (n, k) => { let x = 1; for (let i = 1; i <= k; i++) x = x * (n - i + 1) / i; return Math.round(x); };
    const fact = k => k <= 1 ? 1 : k * fact(k - 1);
    function draw(){
      tri.innerHTML = Array.from({length:11}, (_, i) => `<div>${Array.from({length:i + 1}, (_, k) => `<span style="display:inline-block;min-width:30px;margin:0 2px;border-radius:8px;${i === n ? `background:${k === r ? '#FACC15' : 'color-mix(in srgb,var(--c) 25%,#fff)'}` : 'color:#94A3B8'}">${C(i, k)}</span>`).join('')}</div>`).join('');
      out.innerHTML = `(a + b)<sup>${n}</sup> = ${Array.from({length:n + 1}, (_, k) => `${C(n, k) > 1 ? C(n, k) : ''}${n - k ? 'a' + (n - k > 1 ? `<sup>${n - k}</sup>` : '') : ''}${k ? 'b' + (k > 1 ? `<sup>${k}</sup>` : '') : ''}`).join(' + ')}<br>
        ⁿCᵣ = ${n}C${r} = n!/(r!(n−r)!) = <b>${C(n, r)}</b> (choose) · ⁿPᵣ = n!/(n−r)! = <b>${fact(n) / fact(n - r)}</b> (arrange)`;
    }
  }});

LAB.sim({id:'conic', title:'Conic sections family', badge:'🧪 Curve sandbox', rule:{cls:[11, 11], subj:['Maths'], re:/Conic/},
  intro:'One number, the eccentricity, decides the curve. Zero gives a circle, less than one an ellipse, exactly one a parabola, more than one a hyperbola.',
  build(el, L){
    let e = .5;
    const c = L.canvas(340, 300), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Eccentricity e', 0, 2, .05, e, v => { e = v; draw(); });
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); const A = D.axes(c, [-8, 8], [-7, 7], {step:2}), l = 3;
      ctx.strokeStyle = L.css(); ctx.lineWidth = 3.5; ctx.beginPath(); let pen = false;
      for (let i = 0; i <= 720; i++){ const t = i / 720 * TAU, den = 1 + e * Math.cos(t); if (den <= .02){ pen = false; continue; } const r = l / den, x = r * Math.cos(t), y = r * Math.sin(t); if (Math.abs(x) > 20 || Math.abs(y) > 20){ pen = false; continue; } pen ? ctx.lineTo(A.X(x), A.Y(y)) : ctx.moveTo(A.X(x), A.Y(y)); pen = true; }
      ctx.stroke(); D.circle(ctx, A.X(0), A.Y(0), 6, '#EF4444');
      if (e > 0) D.line(ctx, [[A.X(l / e), A.Y(-7)], [A.X(l / e), A.Y(7)]], '#64748B', 2, [6, 4]);
      const t = e === 0 ? 'Circle' : e < 1 ? 'Ellipse' : Math.abs(e - 1) < .001 ? 'Parabola' : 'Hyperbola';
      out.innerHTML = `e = <b>${fmt(e)}</b> → <b>${t}</b><br><small>🔴 focus · dashed line = directrix. Every point: distance to focus = e × distance to directrix.</small>`;
    }
  }});

LAB.sim({id:'ineq', title:'Feasible region finder', badge:'🧪 Graph sandbox', rule:{cls:[11, 12], subj:['Maths'], re:/Inequalit|Linear Programming/},
  intro:'Each inequality keeps one side of its line. The region kept by all of them is the feasible region. The best answer sits at a corner.',
  build(el, L){
    let k1 = 8, k2 = 10, px = 3, py = 2;
    const c = L.canvas(320, 300), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'x + y ≤', 2, 12, 1, k1, v => { k1 = v; draw(); });
    L.slider(ctl, '2x + y ≤', 2, 16, 1, k2, v => { k2 = v; draw(); });
    L.slider(ctl, 'Profit per x', 1, 6, 1, px, v => { px = v; draw(); });
    L.slider(ctl, 'Profit per y', 1, 6, 1, py, v => { py = v; draw(); });
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); const A = D.axes(c, [-1, 12], [-1, 16], {step:2});
      const ok = (x, y) => x >= 0 && y >= 0 && x + y <= k1 + 1e-9 && 2 * x + y <= k2 + 1e-9;
      ctx.fillStyle = L.css() + '44';
      for (let x = 0; x <= 12; x += .1) for (let y = 0; y <= 16; y += .1) if (ok(x, y)) ctx.fillRect(A.X(x), A.Y(y + .1), A.X(.1) - A.X(0) + .5, A.Y(0) - A.Y(.1) + .5);
      D.plot(ctx, A, x => k1 - x, [-1, 12], '#EF4444', 2.2); D.plot(ctx, A, x => k2 - 2 * x, [-1, 12], '#2563EB', 2.2);
      const xi = k2 - k1, cand = [[0, 0], [0, Math.min(k1, k2)], [Math.min(k1, k2 / 2), 0]]; if (xi > 0 && xi < k1) cand.push([xi, k1 - xi]);
      const pts = cand.filter(p => ok(...p)); let best = pts[0];
      pts.forEach(p => { D.circle(ctx, A.X(p[0]), A.Y(p[1]), 5, '#1E293B'); if (px * p[0] + py * p[1] > px * best[0] + py * best[1]) best = p; });
      D.circle(ctx, A.X(best[0]), A.Y(best[1]), 9, '#FACC15', '#1E293B', 2);
      out.innerHTML = `Maximise Z = ${px}x + ${py}y · corners: ${pts.map(p => `(${fmt(p[0])}, ${fmt(p[1])}) → ${fmt(px * p[0] + py * p[1])}`).join(' · ')}<br>⭐ Best corner <b>(${fmt(best[0])}, ${fmt(best[1])})</b>, Z = <b>${fmt(px * best[0] + py * best[1])}</b>`;
    }
  }});
})();
