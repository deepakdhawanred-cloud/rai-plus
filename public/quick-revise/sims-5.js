/* =====================================================================
   QUICK REVISE LAB — SIMULATIONS (5): second-layer Maths & Science
   ===================================================================== */
(function(){
'use strict';
const LAB = window.LAB; if (!LAB || !LAB.D) return;
const D = LAB.D, TAU = Math.PI * 2, rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (v, d=2) => { const x = +(+v).toFixed(d); return Object.is(x, -0) ? '0' : String(x); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* =====================================================================
   MATHS
   ===================================================================== */
LAB.sim({id:'hundred', title:'Number chart', badge:'🧪 Number chart', rule:{cls:[-1, 3], subj:['Maths'], re:/Numbers|Tables/},
  intro:'Tap any number to see its tens and ones. Skip count to see beautiful patterns.',
  build(el, L){
    const N = L.cls <= 0 ? 20 : 100, cols = 10;
    const grid = L.add(`<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:3px"></div>`), row = L.add('<div class="row"></div>'), out = L.out();
    const cells = []; for (let n = 1; n <= N; n++){ const b = document.createElement('button'); b.textContent = n; b.style.cssText = 'border-radius:8px;padding:6px 0;font-size:14px;background:#F8FAFC;transition:.25s'; b.onclick = () => tap(n); grid.appendChild(b); cells[n] = b; }
    const clear = () => cells.forEach(c => c && (c.style.background = '#F8FAFC', c.style.color = 'inherit'));
    [2, 5, 10, ...(N > 20 ? [3, 4] : [])].forEach(k => L.btn(row, `Skip ${k}s`, async () => { clear(); for (let n = k; n <= N; n += k){ cells[n].style.background = L.css(); cells[n].style.color = '#fff'; if (N <= 20 || k >= 5) L.speak(String(n)); await sleep(N <= 20 ? 500 : 120); } out.innerHTML = `Counting in ${k}s: ${Array.from({length:Math.floor(N / k)}, (_, i) => (i + 1) * k).slice(0, 12).join(', ')}…`; }));
    L.btn(row, '↺', clear);
    function tap(n){ const t = Math.floor(n / 10), o = n % 10; out.innerHTML = `<span class="big">${n}</span> = <b>${t}</b> tens + <b>${o}</b> ones<br><span style="font-size:22px">${'🟦'.repeat(t)}${'🟨'.repeat(o)}</span><br><small>${n % 2 ? 'odd' : 'even'} number · one more: ${n + 1} · one less: ${n - 1}</small>`; L.speak(String(n)); }
    tap(N <= 20 ? 12 : 47);
  }});

LAB.sim({id:'bond', title:'Number bonds', badge:'🧪 Ten-frame', rule:{cls:[0, 2], subj:['Maths'], re:/Add|Subtract/},
  intro:'Two parts make a whole. Slide to split the whole and see every pair that makes it.',
  build(el, L){
    let W = L.cls <= 0 ? 5 : 10, a = 3;
    const cv = L.canvas(340, 150), ctl = L.controls(), out = L.out();
    const sw = L.slider(ctl, 'Whole', 5, L.cls >= 2 ? 20 : 10, 1, W, v => { W = v; if (a > W) sa.set(W); draw(); });
    const sa = L.slider(ctl, 'First part', 0, 20, 1, a, v => { a = Math.min(v, W); draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const rows = W > 10 ? 2 : 1;
      for (let i = 0; i < Math.max(10, W); i++){ const r = Math.floor(i / 10), c = i % 10, x = 20 + c * 30, y = 20 + r * 34; D.rrect(ctx, x, y, 28, 30, 4, '#F8FAFC', '#CBD5E1', 1.5); if (i < W) D.circle(ctx, x + 14, y + 15, 10, i < a ? '#EF4444' : '#3B82F6'); }
      D.circle(ctx, 170, 115, 18, '#FEF3C7', '#CA8A04', 2); D.text(ctx, String(W), 170, 116, {size:14}); D.line(ctx, [[160, 100], [110, 92]], '#94A3B8', 2); D.line(ctx, [[180, 100], [230, 92]], '#94A3B8', 2);
      D.circle(ctx, 100, 90, 14, '#FEE2E2', '#EF4444', 2); D.text(ctx, String(a), 100, 91, {size:13}); D.circle(ctx, 240, 90, 14, '#DBEAFE', '#3B82F6', 2); D.text(ctx, String(W - a), 240, 91, {size:13});
      out.innerHTML = `<span class="big">${a} + ${W - a} = ${W}</span> · ${W} − ${a} = ${W - a}<br><small>All pairs for ${W}: ${Array.from({length:W + 1}, (_, i) => `${i}+${W - i}`).join(' · ')}</small>`;
    }
    draw();
  }});

LAB.sim({id:'fwall', title:'Fraction wall', badge:'🧪 Fraction wall', rule:{cls:[3, 8], subj:['Maths'], re:/Fraction|Halves|Disguise/},
  intro:'Each row is one whole cut into equal pieces. Tap two pieces to compare them. Pieces that line up are equivalent.',
  build(el, L){
    let pick = [];
    const cv = L.canvas(360, 300), out = L.out();
    const R = [1, 2, 3, 4, 5, 6, 8, 10, 12], rowH = 30, X0 = 40, W = 310;
    cv.drag((x, y) => { const r = Math.floor((y - 10) / rowH); if (r < 0 || r >= R.length || x < X0) return; const d = R[r], k = Math.floor((x - X0) / (W / d)); if (k >= d) return; pick.push([k + 1, d]); pick = pick.slice(-2); draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      R.forEach((d, r) => { for (let k = 0; k < d; k++){ const on = pick.some(p => p[1] === d && p[0] >= k + 1); D.rrect(ctx, X0 + k * W / d + 1, 10 + r * rowH + 2, W / d - 2, rowH - 4, 4, on ? L.css() : `hsl(${r * 38},70%,88%)`); if (W / d > 22) D.text(ctx, d === 1 ? '1' : `1/${d}`, X0 + (k + .5) * W / d, 10 + r * rowH + rowH / 2, {size:10, color:on ? '#fff' : '#334155'}); } D.text(ctx, d === 1 ? 'whole' : `÷${d}`, 18, 10 + r * rowH + rowH / 2, {size:10, color:'#64748B'}); });
      pick.forEach(([n, d], i) => D.line(ctx, [[X0 + n / d * W, 6], [X0 + n / d * W, 290]], i ? '#F59E0B' : '#DC2626', 2, [5, 4]));
      if (pick.length === 2){ const [a, b] = pick, va = a[0] / a[1], vb = b[0] / b[1]; out.innerHTML = Math.abs(va - vb) < 1e-9 ? `<span class="big">${a[0]}/${a[1]} = ${b[0]}/${b[1]}</span> — equivalent fractions! The lines meet.` : `<span class="big">${a[0]}/${a[1]} ${va > vb ? '>' : '<'} ${b[0]}/${b[1]}</span><br><small>${fmt(va, 3)} vs ${fmt(vb, 3)} · difference ${fmt(Math.abs(va - vb), 3)}</small>`; }
      else out.innerHTML = pick.length ? `<b>${pick[0][0]}/${pick[0][1]}</b> picked — tap another piece to compare.` : 'Tap a piece. Pieces fill from the left.';
    }
    draw();
  }});

LAB.sim({id:'decgrid', title:'Decimal grid', badge:'🧪 Hundredths grid', rule:{cls:[5, 8], subj:['Maths'], re:/Decimal|Beyond the Point|Percent/},
  intro:'The big square is one whole, made of a hundred small squares. Each column is one tenth; each little square is one hundredth.',
  build(el, L){
    let n = 37;
    const cv = L.canvas(240, 240), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Shaded squares', 0, 100, 1, n, v => { n = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const s = 22;
      for (let i = 0; i < 100; i++){ const c = Math.floor(i / 10), r = i % 10; D.rrect(ctx, 10 + c * s, 10 + r * s, s - 2, s - 2, 2, i < n ? (c < Math.floor(n / 10) ? L.css() : '#F59E0B') : '#F1F5F9'); }
      out.innerHTML = `<span class="big">${fmt(n / 100, 2)}</span> = ${Math.floor(n / 10)} tenths + ${n % 10} hundredths = <b>${n}/100</b> = <b>${n}%</b><br><small>Place value: 0 . <b>${Math.floor(n / 10) % 10}</b> (tenths) <b>${n % 10}</b> (hundredths)${n === 100 ? ' · one whole!' : ''}</small>`;
    }
    draw();
  }});

LAB.sim({id:'construct', title:'Compass constructions', badge:'✏️ Step-by-step construction', rule:{cls:[6, 9], subj:['Maths'], re:/Constructions|Lines and Angles|Intersecting|Parallel|Three Intersecting/},
  intro:'Watch each construction step by step: only a ruler and a compass are allowed.',
  build(el, L){
    const C = {
      perp:['Perpendicular bisector of AB', ['Draw segment AB.', 'With centre A and radius more than half AB, draw arcs above and below.', 'With centre B and the same radius, draw arcs cutting the first ones at P and Q.', 'Join PQ. It cuts AB at M, at 90°, and AM = MB.']],
      bis:['Bisect an angle', ['Draw ∠ABC.', 'With centre B, draw an arc cutting the arms at D and E.', 'With centres D and E and equal radius, draw arcs meeting at F.', 'Join BF — it bisects the angle into two equal halves.']],
      a60:['Construct a 60° angle', ['Draw ray OA.', 'With centre O, draw an arc cutting OA at P.', 'With centre P and the same radius, cut the arc at Q.', 'Join OQ: ∠QOA = 60° (OPQ is an equilateral triangle).']]
    };
    let k = 'perp', step = 0;
    const cv = L.canvas(340, 240), out = L.out(), row = L.add('<div class="row"></div>');
    L.seg(L.add('<div></div>'), Object.entries(C).map(([a, b]) => [a, b[0]]), 'perp', v => { k = v; step = 0; draw(); });
    L.btn(row, '◀ Back', () => { step = Math.max(0, step - 1); draw(); }); L.btn(row, 'Next step ▶', () => { step = Math.min(3, step + 1); draw(); }, 'pri');
    L.btn(row, '▶ Play all', async () => { for (step = 0; step < 4; step++){ draw(); await sleep(1300); } step = 3; });
    const arc = (ctx, x, y, r, a0, a1, col='#7C3AED') => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, rad(a0), rad(a1)); ctx.stroke(); };
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const col = L.css();
      if (k === 'perp'){ const A = [80, 140], B = [260, 140], r = 115; D.line(ctx, [A, B], '#1E293B', 3); D.text(ctx, 'A', 70, 156); D.text(ctx, 'B', 270, 156);
        if (step >= 1){ arc(ctx, ...A, r, -55, -25); arc(ctx, ...A, r, 25, 55); } if (step >= 2){ arc(ctx, ...B, r, 205, 235); arc(ctx, ...B, r, 125, 155); }
        const h = Math.sqrt(r * r - 90 * 90); if (step >= 2){ D.circle(ctx, 170, 140 - h, 4, col); D.circle(ctx, 170, 140 + h, 4, col); D.text(ctx, 'P', 182, 140 - h); D.text(ctx, 'Q', 182, 140 + h); }
        if (step >= 3){ D.line(ctx, [[170, 140 - h - 10], [170, 140 + h + 10]], col, 3); ctx.strokeStyle = col; ctx.strokeRect(170, 128, 12, 12); D.text(ctx, 'M', 160, 156); } }
      else if (k === 'bis'){ const B = [70, 200], A = [300, 200], Cc = [70 + 230 * Math.cos(rad(-70)), 200 + 230 * Math.sin(rad(-70))]; D.line(ctx, [A, B, Cc], '#1E293B', 3); D.text(ctx, 'B', 60, 212);
        const r = 90, Dp = [70 + r, 200], Ep = [70 + r * Math.cos(rad(-70)), 200 + r * Math.sin(rad(-70))];
        if (step >= 1){ arc(ctx, ...B, r, -75, 5); D.circle(ctx, ...Dp, 4, col); D.circle(ctx, ...Ep, 4, col); D.text(ctx, 'D', Dp[0] + 6, Dp[1] + 12); D.text(ctx, 'E', Ep[0] - 12, Ep[1]); }
        const F = [70 + 150 * Math.cos(rad(-35)), 200 + 150 * Math.sin(rad(-35))];
        if (step >= 2){ arc(ctx, ...Dp, Math.hypot(F[0] - Dp[0], F[1] - Dp[1]), -110, -70); arc(ctx, ...Ep, Math.hypot(F[0] - Ep[0], F[1] - Ep[1]), -20, 20); D.circle(ctx, ...F, 4, col); D.text(ctx, 'F', F[0] + 10, F[1]); }
        if (step >= 3){ D.line(ctx, [B, [70 + 220 * Math.cos(rad(-35)), 200 + 220 * Math.sin(rad(-35))]], col, 3); D.text(ctx, '35°', 140, 192, {size:11, color:col}); D.text(ctx, '35°', 120, 160, {size:11, color:col}); } }
      else { const O = [70, 200], r = 110; D.line(ctx, [O, [310, 200]], '#1E293B', 3); D.text(ctx, 'O', 60, 212); D.text(ctx, 'A', 310, 214);
        if (step >= 1){ arc(ctx, ...O, r, -80, 5); D.circle(ctx, O[0] + r, 200, 4, col); D.text(ctx, 'P', O[0] + r + 4, 214); }
        const Q = [O[0] + r * Math.cos(rad(-60)), 200 + r * Math.sin(rad(-60))];
        if (step >= 2){ arc(ctx, O[0] + r, 200, r, -140, -100); D.circle(ctx, ...Q, 4, col); D.text(ctx, 'Q', Q[0] - 4, Q[1] - 12); }
        if (step >= 3){ D.line(ctx, [O, [O[0] + 220 * Math.cos(rad(-60)), 200 + 220 * Math.sin(rad(-60))]], col, 3); D.line(ctx, [[O[0] + r, 200], Q], '#94A3B8', 1.5, [4, 3]); D.text(ctx, '60°', 105, 185, {size:12, color:col}); } }
      out.innerHTML = `<b>Step ${step + 1} of 4:</b> ${C[k][1][step]}`;
    }
    draw();
  }});

LAB.sim({id:'height', title:'Heights & distances', badge:'🧪 Trigonometry in action', rule:{cls:[10, 11], subj:['Maths'], re:/Applications of Trigonometry|Introduction to Trigonometry/},
  intro:'Stand some distance from a tower and look up at its top. From the distance and the angle of elevation, tan theta gives the height.',
  build(el, L){
    let d = 40, th = 35;
    const cv = L.canvas(360, 230), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Distance from tower (m)', 10, 100, 1, d, v => { d = v; draw(); }); L.slider(ctl, 'Angle of elevation', 10, 75, 1, th, v => { th = v; draw(); }, v => v + '°');
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#F0F9FF'); const h = d * Math.tan(rad(th)), s = Math.min(2.6, 180 / Math.max(h, 1), 280 / d), gx = 330, gy = 205;
      ctx.fillStyle = '#86EFAC'; ctx.fillRect(0, gy, 360, 25);
      D.rrect(ctx, gx - 14, gy - h * s, 28, h * s, 2, '#94A3B8', '#475569', 2); D.text(ctx, '🚩', gx, gy - h * s - 10, {size:16});
      const ox = gx - d * s; D.text(ctx, '🧍', ox, gy - 12, {size:22});
      D.line(ctx, [[ox, gy], [gx, gy - h * s]], '#DC2626', 2.5, [6, 4]); D.line(ctx, [[ox, gy], [gx, gy]], '#334155', 2);
      ctx.strokeStyle = L.css(); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ox, gy, 30, -rad(th), 0); ctx.stroke(); D.text(ctx, th + '°', ox + 42, gy - 10, {size:12, color:L.css()});
      D.text(ctx, d + ' m', (ox + gx) / 2, gy + 14, {size:11}); D.text(ctx, 'h = ' + fmt(h, 1) + ' m', gx - 50, gy - h * s / 2, {size:12, color:'#1E293B'});
      out.innerHTML = `tan ${th}° = height ÷ distance → h = ${d} × tan ${th}° = ${d} × ${fmt(Math.tan(rad(th)), 3)} = <b>${fmt(h, 1)} m</b><br><small>Line of sight to the top = ${fmt(Math.hypot(d, h), 1)} m (hypotenuse). From the top, the angle of depression to you is also ${th}° (alternate angles).</small>`;
    }
    draw();
  }});

LAB.sim({id:'trisum', title:'Triangle facts', badge:'🧪 Triangle explorer', rule:{cls:[6, 10], subj:['Maths'], re:/Triangles|Geometric Twins|Angle|Exploring Some Geometrical/},
  intro:'The three angles of any triangle add up to one hundred and eighty degrees. Similar triangles have the same shape, so their sides are in the same ratio.',
  build(el, L){
    let P = [[60, 190], [270, 190], [150, 50]], g = -1, mode = 'sum', k = 1.5;
    const cv = L.canvas(360, 240), out = L.out(), ctl = L.controls();
    L.seg(L.add('<div></div>'), [['sum', '📐 Angle sum (drag corners)'], ['sim', '🔍 Similar triangles']], 'sum', v => { mode = v; draw(); });
    L.slider(ctl, 'Scale factor k (similar)', .5, 2, .1, k, v => { k = v; draw(); });
    cv.drag((x, y) => { g = P.findIndex(p => Math.hypot(p[0] - x, p[1] - y) < 25); }, (x, y) => { if (g >= 0 && mode === 'sum'){ P[g] = [clamp(x, 10, 350), clamp(y, 10, 230)]; draw(); } });
    const ang = i => { const a = P[i], b = P[(i + 1) % 3], c = P[(i + 2) % 3]; const v1 = [b[0] - a[0], b[1] - a[1]], v2 = [c[0] - a[0], c[1] - a[1]]; return deg(Math.acos(clamp((v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2)), -1, 1))); };
    const COL = ['#EF4444', '#3B82F6', '#16A34A'];
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      if (mode === 'sum'){ ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fillStyle = L.css() + '22'; ctx.fill(); ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 3; ctx.stroke();
        const A = [0, 1, 2].map(ang);
        P.forEach((p, i) => { const b = P[(i + 1) % 3], c = P[(i + 2) % 3], a1 = Math.atan2(b[1] - p[1], b[0] - p[0]), a2 = Math.atan2(c[1] - p[1], c[0] - p[0]); let s = a1, e = a2; if (((e - s) % TAU + TAU) % TAU > Math.PI) [s, e] = [e, s]; ctx.beginPath(); ctx.moveTo(...p); ctx.arc(p[0], p[1], 22, s, e); ctx.closePath(); ctx.fillStyle = COL[i]; ctx.fill(); D.circle(ctx, ...p, 7, '#fff', '#1E293B', 2); });
        let a0 = Math.PI; A.forEach((a, i) => { ctx.beginPath(); ctx.moveTo(300, 225); ctx.arc(300, 225, 34, a0, a0 + rad(a)); ctx.closePath(); ctx.fillStyle = COL[i]; ctx.fill(); a0 += rad(a); }); D.line(ctx, [[260, 225], [340, 225]], '#1E293B', 2);
        out.innerHTML = `<span style="color:#EF4444">${Math.round(A[0])}°</span> + <span style="color:#3B82F6">${Math.round(A[1])}°</span> + <span style="color:#16A34A">${Math.round(A[2])}°</span> = <b>${Math.round(A[0] + A[1] + A[2])}°</b><br><small>The three coloured corners fit together on a straight line (180°). An exterior angle = sum of the two opposite interior angles.</small>`; }
      else { const T = [[30, 200], [120, 200], [60, 140]], S = T.map(p => [180 + (p[0] - 30) * k, 200 - (200 - p[1]) * k]);
        [[T, '#3B82F6'], [S, '#EF4444']].forEach(([Q, c]) => { ctx.beginPath(); Q.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fillStyle = c + '33'; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.stroke(); });
        out.innerHTML = `Scale factor k = <b>${k}</b> → every side × ${k}, angles stay the same.<br>Ratio of sides = ${k} : 1 · ratio of areas = k² = <b>${fmt(k * k, 2)}</b> : 1 ${k === 1 ? '· k = 1 → congruent!' : ''}<br><small>Similarity tests: AAA, SSS, SAS (in proportion). Congruence: SSS, SAS, ASA, RHS.</small>`; }
    }
    draw();
  }});

LAB.sim({id:'statdots', title:'Mean, median & mode', badge:'🧪 Data on a number line', rule:{cls:[6, 11], subj:['Maths', 'Economics'], re:/Data|Statistics|Central Tendency|Quantities Combine/},
  intro:'Drag the data points. The mean is the balance point of the see-saw; the median is the middle value; the mode is the most common.',
  build(el, L){
    let v = [3, 5, 5, 6, 8, 9, 12, 15, 18], g = -1;
    const cv = L.canvas(360, 200), out = L.out(), X = x => 20 + x * 16;
    cv.drag((x, y) => { const m = (x - 20) / 16; g = v.reduce((b, val, i) => Math.abs(val - m) < Math.abs(v[b] - m) ? i : b, 0); }, (x) => { if (g >= 0){ v[g] = clamp(Math.round((x - 20) / 16), 0, 20); draw(); } });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const s = [...v].sort((a, b) => a - b), n = v.length, mean = v.reduce((a, b) => a + b, 0) / n, med = s[(n - 1) / 2];
      const cnt = {}; v.forEach(x => cnt[x] = (cnt[x] || 0) + 1); const mx = Math.max(...Object.values(cnt)), modes = Object.keys(cnt).filter(k => cnt[k] === mx);
      const tilt = 0; D.line(ctx, [[X(0), 150], [X(20), 150]], '#92400E', 5);
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.moveTo(X(mean), 152); ctx.lineTo(X(mean) - 12, 175); ctx.lineTo(X(mean) + 12, 175); ctx.fill();
      for (let t = 0; t <= 20; t += 2) D.text(ctx, String(t), X(t), 188, {size:10, color:'#64748B'});
      const st = {}; v.forEach((x, i) => { st[x] = (st[x] || 0) + 1; D.circle(ctx, X(x), 150 - 12 - (st[x] - 1) * 20, 9, mx > 1 && modes.includes(String(x)) ? '#F59E0B' : L.css(), '#fff', 2); });
      D.line(ctx, [[X(med), 20], [X(med), 140]], '#16A34A', 2, [5, 4]); D.text(ctx, 'median', X(med), 14, {size:10, color:'#16A34A'});
      out.innerHTML = `Data: ${s.join(', ')}<br>Mean = ${v.reduce((a, b) => a + b, 0)} ÷ ${n} = <b>${fmt(mean, 2)}</b> (▲ balance point) · Median = <b>${med}</b> · Mode = <b>${mx > 1 ? modes.join(', ') : 'none'}</b> · Range = <b>${s[n - 1] - s[0]}</b><br><small>Drag one point far right: the mean moves a lot, the median barely moves — the median resists extreme values.</small>`;
    }
    draw();
  }});

LAB.sim({id:'point3d', title:'A point in 3D space', badge:'🧊 Interactive 3D axes', rule:{cls:[11, 12], subj:['Maths'], re:/Three Dimensional|Vector Algebra/},
  intro:'Every point in space needs three coordinates. Drag to turn the axes; slide x, y and z to move the point.',
  build(el, L){
    let p = [3, 2, 4];
    const cv = L.canvas(340, 280), s = D.spinner(cv, {yaw:.7, pitch:-.4, speed:.25}), ctl = L.controls(), out = L.out();
    ['x', 'y', 'z'].forEach((n, i) => L.slider(ctl, n, -5, 5, 1, p[i], v => { p[i] = v; upd(); }));
    const P = v => { const q = D.rot([v[0], v[2], v[1]], s.yaw, s.pitch); return [170 + q[0] * 24, 140 - q[1] * 24]; };
    function upd(){ const oct = (p[0] >= 0 ? '+' : '−') + (p[1] >= 0 ? '+' : '−') + (p[2] >= 0 ? '+' : '−'); out.innerHTML = `P(${p.join(', ')}) · distance from origin = √(${p.map(x => x * x).join(' + ')}) = <b>${fmt(Math.hypot(...p), 3)}</b><br><small>Octant (${oct}) · as a vector: ${p[0]}î + ${p[1]}ĵ + ${p[2]}k̂ · direction cosines: ${p.map(x => fmt(x / (Math.hypot(...p) || 1), 2)).join(', ')}</small>`; }
    L.loop(dt => {
      s.step(dt); const ctx = cv.ctx; D.clear(cv, '#fff');
      [[[6, 0, 0], '#EF4444', 'x'], [[0, 6, 0], '#16A34A', 'y'], [[0, 0, 6], '#2563EB', 'z']].forEach(([a, c, n]) => { D.line(ctx, [P(a.map(v => -v)), P(a)], c + '66', 1.5); D.arrow(ctx, ...P([0, 0, 0]), ...P(a), c, 2.5, 8); D.text(ctx, n, ...P(a.map(v => v * 1.1)), {size:13, color:c}); });
      const q = P(p), f = P([p[0], p[1], 0]);
      D.line(ctx, [P([p[0], 0, 0]), f, P([0, p[1], 0])], '#94A3B8', 1.5, [4, 3]); D.line(ctx, [f, q], '#94A3B8', 1.5, [4, 3]);
      D.line(ctx, [P([0, 0, 0]), q], L.css(), 2.5); D.circle(ctx, ...q, 7, L.css(), '#fff', 2); D.text(ctx, `P(${p.join(',')})`, q[0] + 10, q[1] - 10, {size:12, align:'left'});
    });
    upd();
  }});

LAB.sim({id:'argand', title:'Complex numbers on the Argand plane', badge:'🧪 Complex plane', rule:{cls:[11, 11], subj:['Maths'], re:/Complex/},
  intro:'A complex number is a point. Its distance from zero is the modulus, its angle is the argument. Multiplying by i turns it ninety degrees.',
  build(el, L){
    let z = [3, 2], A;
    const cv = L.canvas(320, 320), out = L.out(), row = L.add('<div class="row"></div>');
    L.btn(row, '× i (rotate 90°)', () => { z = [-z[1], z[0]]; draw(); }, 'pri'); L.btn(row, 'z̄ (conjugate)', () => { z = [z[0], -z[1]]; draw(); });
    cv.drag((x, y) => { z = [Math.round(A.ix(x) * 2) / 2, Math.round(A.iy(y) * 2) / 2]; draw(); }, (x, y) => { z = [Math.round(A.ix(x) * 2) / 2, Math.round(A.iy(y) * 2) / 2]; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); A = D.axes(cv, [-6, 6], [-6, 6], {step:1, xl:'Re', yl:'Im'});
      const r = Math.hypot(...z), th = Math.atan2(z[1], z[0]);
      D.circle(ctx, A.X(0), A.Y(0), (A.X(r) - A.X(0)), null, '#E2E8F0', 1.5);
      D.arrow(ctx, A.X(0), A.Y(0), A.X(z[0]), A.Y(z[1]), L.css(), 3, 10); D.circle(ctx, A.X(z[0]), A.Y(-z[1]), 5, '#94A3B8');
      ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(A.X(0), A.Y(0), 24, -th, 0, th < 0 ? false : true); ctx.stroke();
      out.innerHTML = `z = <b>${z[0]} ${z[1] >= 0 ? '+' : '−'} ${Math.abs(z[1])}i</b> · |z| = <b>${fmt(r, 3)}</b> · arg z = <b>${fmt(deg(th), 1)}°</b><br><small>Polar form: ${fmt(r, 2)}(cos ${fmt(deg(th), 1)}° + i sin ${fmt(deg(th), 1)}°) · grey dot = conjugate z̄ (mirror in the real axis) · i² = −1</small>`;
    }
    draw();
  }});

LAB.sim({id:'limit', title:'Approaching a limit', badge:'🧪 Limits explorer', rule:{cls:[11, 12], subj:['Maths'], re:/Limits|Continuity/},
  intro:'A limit asks: what value does f of x approach as x gets closer and closer to a point, from both sides?',
  build(el, L){
    const F = {hole:['(x² − 1)/(x − 1)', x => Math.abs(x - 1) < 1e-9 ? NaN : (x * x - 1) / (x - 1), 1, 'Limit = 2, but f(1) is undefined — a hole. Remove it by defining f(1) = 2.'], jump:['x < 1 ? x : x + 1', x => x < 1 ? x : x + 1, 1, 'Left limit 1, right limit 2 — they differ, so no limit: a jump discontinuity.'], cont:['x²', x => x * x, 1, 'Left and right limits equal f(1) = 1 → continuous.'], sin:['sin x / x', x => Math.abs(x) < 1e-9 ? NaN : Math.sin(x) / x, 0, 'The famous limit: sin x / x → 1 as x → 0.']};
    let f = 'hole', h = 1;
    const cv = L.canvas(340, 260), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), Object.entries(F).map(([k, v]) => [k, v[0]]), 'hole', v => { f = v; draw(); });
    L.slider(ctl, 'Distance h from the point', .001, 1, .001, h, v => { h = v; draw(); }, v => fmt(v, 3));
    function draw(){
      const [nm, fn, a, note] = F[f], ctx = cv.ctx; D.clear(cv, '#fff'); const Ax = D.axes(cv, [a - 2.5, a + 2.5], [-1, 4], {step:.5, stepY:1});
      D.plot(ctx, Ax, x => f === 'jump' && x >= a - .005 && x < a ? NaN : fn(x), [a - 2.5, a + 2.5], L.css(), 3);
      if (f === 'hole' || f === 'sin') D.circle(ctx, Ax.X(a), Ax.Y(f === 'hole' ? 2 : 1), 5, '#fff', L.css(), 2.5);
      const l = fn(a - h), r = fn(a + h); D.circle(ctx, Ax.X(a - h), Ax.Y(l), 5, '#DC2626'); D.circle(ctx, Ax.X(a + h), Ax.Y(r), 5, '#2563EB');
      out.innerHTML = `f(x) = ${nm}, x → ${a}<br><span style="color:#DC2626">from the left f(${fmt(a - h, 3)}) = <b>${fmt(l, 4)}</b></span> · <span style="color:#2563EB">from the right f(${fmt(a + h, 3)}) = <b>${fmt(r, 4)}</b></span><br><small>${note}</small>`;
    }
    draw();
  }});

LAB.sim({id:'invtrig', title:'Inverse sine as a reflection', badge:'🧪 Graph sandbox', rule:{cls:[12, 12], subj:['Maths'], re:/Inverse Trigonometric/},
  intro:'Restrict sine to minus pi by two up to pi by two so it is one to one. Reflect it in the line y equals x and you get inverse sine.',
  build(el, L){
    let x = .5;
    const cv = L.canvas(320, 320), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'x', -1, 1, .01, x, v => { x = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const A = D.axes(cv, [-2, 2], [-2, 2], {step:.5});
      D.plot(ctx, A, t => t, [-2, 2], '#CBD5E1', 1.5); D.plot(ctx, A, t => Math.abs(t) <= Math.PI / 2 ? Math.sin(t) : NaN, [-2, 2], '#2563EB', 3); D.plot(ctx, A, t => Math.abs(t) <= 1 ? Math.asin(t) : NaN, [-2, 2], L.css(), 3);
      const y = Math.asin(x); D.circle(ctx, A.X(x), A.Y(y), 6, L.css(), '#fff', 2); D.circle(ctx, A.X(y), A.Y(x), 6, '#2563EB', '#fff', 2); D.line(ctx, [[A.X(x), A.Y(y)], [A.X(y), A.Y(x)]], '#94A3B8', 1, [4, 3]);
      out.innerHTML = `sin⁻¹(${fmt(x, 2)}) = <b>${fmt(y, 3)} rad = ${fmt(deg(y), 1)}°</b><br><small><span style="color:#2563EB">■ sin x</span> on [−π/2, π/2] · ■ sin⁻¹ x on [−1, 1] — mirror images in y = x. Principal value branch: range [−π/2, π/2].</small>`;
    }
    draw();
  }});

LAB.sim({id:'probtree', title:'Probability tree', badge:'🌳 Tree diagram', rule:{cls:[9, 12], subj:['Maths'], re:/Probability|Maybe/},
  intro:'Draw two balls from a bag. A tree shows every outcome; multiply along the branches, add across them.',
  build(el, L){
    let R = 3, B = 2, rep = false;
    const cv = L.canvas(360, 240), ctl = L.controls(), out = L.out();
    L.slider(ctl, '🔴 Red balls', 1, 8, 1, R, v => { R = v; draw(); }); L.slider(ctl, '🔵 Blue balls', 1, 8, 1, B, v => { B = v; draw(); });
    L.seg(L.add('<div></div>'), [['n', 'Without replacement'], ['y', 'With replacement']], 'n', v => { rep = v === 'y'; draw(); });
    const fr = (a, b) => { const g = (x, y) => y ? g(y, x % y) : x, k = g(a, b) || 1; return `${a / k}/${b / k}`; };
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const N = R + B, N2 = rep ? N : N - 1;
      const t = [[R, N, [[rep ? R : R - 1, N2], [B, N2]]], [B, N, [[R, N2], [rep ? B : B - 1, N2]]]];
      const o = [20, 120];
      t.forEach(([a, n, ch], i) => { const p1 = [130, 60 + i * 120]; D.line(ctx, [o, p1], i ? '#3B82F6' : '#EF4444', 2.5); D.text(ctx, `${a}/${n}`, (o[0] + p1[0]) / 2 - 6, (o[1] + p1[1]) / 2 - 8, {size:11}); D.text(ctx, i ? '🔵' : '🔴', ...p1, {size:16});
        ch.forEach(([b, m], j) => { const p2 = [250, 30 + i * 120 + j * 60]; D.line(ctx, [p1, p2], j ? '#3B82F6' : '#EF4444', 2); D.text(ctx, `${b}/${m}`, (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 - 8, {size:11}); D.text(ctx, j ? '🔵' : '🔴', ...p2, {size:14}); D.text(ctx, `= ${fr(a * b, n * m)}`, 300, p2[1], {size:11, align:'left'}); }); });
      const rr = R * (rep ? R : R - 1), bb = B * (rep ? B : B - 1), den = N * N2;
      out.innerHTML = `P(both red) = <b>${fr(rr, den)}</b> · P(both blue) = <b>${fr(bb, den)}</b> · P(one of each) = <b>${fr(den - rr - bb, den)}</b><br><small>${rep ? 'With replacement the second draw is independent.' : 'Without replacement the second draw depends on the first (fewer balls left).'} All outcomes add to 1.</small>`;
    }
    draw();
  }});

const BOD = [
  ['8 + 6 × 2 − 4 ÷ 2', [['6 × 2', '8 + 12 − 4 ÷ 2', 'Multiplication and division first'], ['4 ÷ 2', '8 + 12 − 2', ''], ['8 + 12', '20 − 2', 'Then addition and subtraction, left to right'], ['20 − 2', '18', '']]],
  ['(5 + 3) × 4', [['5 + 3', '8 × 4', 'Brackets first'], ['8 × 4', '32', '']]],
  ['20 − 2 × (3 + 4)', [['3 + 4', '20 − 2 × 7', 'Brackets'], ['2 × 7', '20 − 14', 'Multiply'], ['20 − 14', '6', 'Subtract']]],
  ['2 + 3²  × 2', [['3²', '2 + 9 × 2', 'Orders (powers) come after brackets'], ['9 × 2', '2 + 18', ''], ['2 + 18', '20', '']]],
  ['36 ÷ 6 ÷ 2', [['36 ÷ 6', '6 ÷ 2', 'Same level → left to right'], ['6 ÷ 2', '3', '']]]
];
LAB.sim({id:'bodmas', title:'Order of operations', badge:'🎞️ Step-by-step', rule:{cls:[5, 8], subj:['Maths'], re:/Arithmetic Expressions|Expressions|Brackets/},
  intro:'Brackets, then powers, then division and multiplication, then addition and subtraction. Watch each expression shrink step by step.',
  build(el, L){
    let e = 0, s = 0;
    const box = L.add('<div class="wm"><div class="wm-out" style="color:inherit"></div><div class="wm-note"></div></div>'), row = L.add('<div class="row" style="justify-content:center"></div>');
    L.seg(L.add('<div></div>'), BOD.map((b, i) => [String(i), b[0]]), '0', v => { e = +v; s = 0; draw(); });
    L.btn(row, '◀', () => { s = Math.max(0, s - 1); draw(); }); L.btn(row, 'Next step ▶', () => { s = Math.min(BOD[e][1].length, s + 1); draw(); }, 'pri');
    function draw(){
      const [ex, st] = BOD[e], cur = s ? st[s - 1][1] : ex, nxt = st[s];
      box.querySelector('.wm-out').innerHTML = nxt ? cur.replace(nxt[0], `<span style="background:#FEF08A;border-radius:8px;padding:0 6px">${nxt[0]}</span>`) : `<span class="big">${cur}</span> ✅`;
      box.querySelector('.wm-note').innerHTML = nxt ? `Next: <b>${nxt[0]}</b> ${nxt[2] ? '— ' + nxt[2] : ''}` : `Done! ${ex} = <b>${cur}</b>`;
    }
    draw();
  }});

LAB.sim({id:'commas', title:'Indian vs international place value', badge:'🧪 Number converter', rule:{cls:[4, 8], subj:['Maths'], re:/Large Numbers|Big Numbers|Story of Numbers|Numbers up to/},
  intro:'The same number can be grouped two ways. India groups by lakhs and crores; the international system groups by thousands and millions.',
  build(el, L){
    let n = 123456789;
    const box = L.add('<div class="wm"></div>'), row = L.add('<div class="row" style="justify-content:center"></div>');
    [[6, 'Lakhs'], [8, 'Crores'], [9, 'Big']].forEach(([d, t]) => L.btn(row, `🎲 ${t}`, () => { n = Math.floor(10 ** (d - 1) + Math.random() * 9 * 10 ** (d - 1)); draw(); }));
    const intl = x => { const u = [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']]; const p = []; u.forEach(([v, w]) => { if (x >= v){ p.push(Math.floor(x / v) + ' ' + w); x %= v; } }); if (x) p.push(String(x)); return p.join(' '); };
    function draw(){
      box.innerHTML = `<div class="wm-out" style="color:inherit">🇮🇳 <b>${n.toLocaleString('en-IN')}</b></div><div class="wm-note">${LAB.words ? LAB.words(n) : ''}</div><div class="wm-out" style="color:#2563EB">🌍 <b>${n.toLocaleString('en-US')}</b></div><div class="wm-note">${intl(n)}</div><small>1 lakh = 100 thousand · 10 lakh = 1 million · 1 crore = 10 million · 100 crore = 1 billion</small>`;
    }
    draw();
  }});

/* =====================================================================
   SCIENCE
   ===================================================================== */
LAB.sim({id:'tester', title:'Material tester', badge:'🧪 Virtual lab bench', rule:{cls:[4, 8], subj:['Science', 'EVS'], re:/Materials Around Us|Magnets|Solids, Liquids|Our Land|Light/},
  intro:'Pick an object and run each test: does a magnet attract it, does light pass through it, does it float, does electricity flow?',
  build(el, L){
    const O = [['🔩', 'Iron nail', 1, 'opaque', 0, 1], ['🥄', 'Steel spoon', 1, 'opaque', 0, 1], ['🪙', 'Copper coin', 0, 'opaque', 0, 1], ['🪵', 'Wood block', 0, 'opaque', 1, 0], ['🧽', 'Rubber eraser', 0, 'opaque', 0, 0], ['🥛', 'Glass', 0, 'transparent', 0, 0], ['🧻', 'Butter paper', 0, 'translucent', 1, 0], ['🧴', 'Plastic bottle', 0, 'translucent', 1, 0], ['🍾', 'Cork', 0, 'opaque', 1, 0], ['📎', 'Steel clip', 1, 'opaque', 0, 1]];
    let o = 0;
    const pick = L.add('<div class="grid-btns"></div>'), st = L.add('<div class="bigbox" style="min-height:70px"></div>'), tests = L.add('<div class="row" style="justify-content:center"></div>'), out = L.out();
    O.forEach((x, i) => L.btn(pick, x[0], () => { o = i; st.innerHTML = `${x[0]} <span style="font-size:20px">${x[1]}</span>`; out.innerHTML = 'Run a test 👇'; }).title = x[1]);
    const T = [['🧲 Magnet', x => x[2] ? '🧲 Attracted — magnetic (iron/steel)' : '❌ Not attracted — non-magnetic'], ['🔦 Light', x => ({opaque:'⬛ Opaque — no light passes, casts a dark shadow', transparent:'🪟 Transparent — clearly see through', translucent:'🌫️ Translucent — some light, blurry view'})[x[3]]], ['💧 Water', x => x[4] ? '🛟 Floats' : '⬇️ Sinks'], ['💡 Circuit', x => x[5] ? '💡 Bulb glows — conductor' : '⚫ Bulb stays off — insulator']];
    T.forEach(([n, f]) => L.btn(tests, n, () => { out.innerHTML = `<b>${O[o][1]}</b>: ${f(O[o])}`; L.speak(f(O[o]).replace(/[^\w\s—-]/g, '')); }, 'pri'));
    st.innerHTML = `${O[0][0]} <span style="font-size:20px">${O[0][1]}</span>`; out.innerHTML = 'Run a test 👇';
  }});

const PLANETS = [['☿️', 'Mercury', .39, .24, '#A8A29E', 'Closest to the Sun; no moons'], ['♀️', 'Venus', .72, .62, '#FCD34D', 'Hottest planet; brightest in our sky (morning/evening star)'], ['🌍', 'Earth', 1, 1, '#3B82F6', 'Our home — the only known planet with life; 1 Moon'], ['♂️', 'Mars', 1.52, 1.88, '#EF4444', 'The red planet; 2 small moons'], ['♃', 'Jupiter', 5.2, 11.9, '#F59E0B', 'Biggest planet; Great Red Spot; many moons'], ['♄', 'Saturn', 9.5, 29.5, '#FDE68A', 'Famous rings of ice and rock'], ['⛢', 'Uranus', 19.2, 84, '#67E8F9', 'Spins on its side'], ['♆', 'Neptune', 30, 165, '#6366F1', 'Farthest planet; strongest winds']];
LAB.sim({id:'solar', title:'The solar system in motion', badge:'🪐 Orbit model', rule:{cls:[5, 9], subj:['Science', 'EVS', 'Social Science'], re:/Beyond Earth|Skies|Earth, Moon|Earth and Space|Solar System|Locating Places/},
  intro:'The planets orbit the Sun. Inner planets race around; outer planets take many years. Tap a planet to learn about it.',
  build(el, L){
    let t = 0, sel = 2, speed = 1;
    const cv = L.canvas(340, 340), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Speed', .2, 5, .2, speed, v => speed = v, v => v + '×');
    const R = d => 30 + Math.log(1 + d * 2.2) * 38;
    cv.drag((x, y) => { let best = -1, bd = 22; PLANETS.forEach((p, i) => { const a = t / p[3]; const px = 170 + Math.cos(a) * R(p[2]), py = 170 + Math.sin(a) * R(p[2]); const d = Math.hypot(px - x, py - y); if (d < bd){ bd = d; best = i; } }); if (best >= 0){ sel = best; upd(); L.speak(PLANETS[best][1] + '. ' + PLANETS[best][5]); } });
    function upd(){ const p = PLANETS[sel]; out.innerHTML = `<b>${p[1]}</b> · ${p[2]} AU from the Sun · one year = <b>${p[3] < 1 ? Math.round(p[3] * 365) + ' Earth days' : p[3] + ' Earth years'}</b><br><small>${p[5]}. (Distances shown on a squeezed scale — the real gaps are huge!)</small>`; }
    L.loop(dt => {
      t += dt * speed * 1.2; const ctx = cv.ctx; D.clear(cv, '#0F172A');
      D.circle(ctx, 170, 170, 16, '#FACC15');
      PLANETS.forEach((p, i) => { const r = R(p[2]), a = t / p[3]; D.circle(ctx, 170, 170, r, null, '#334155', 1); const x = 170 + Math.cos(a) * r, y = 170 + Math.sin(a) * r; D.circle(ctx, x, y, i === 4 ? 8 : i === 5 ? 7 : 5, p[4], i === sel ? '#fff' : null, 2); if (i === 5){ ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 12, 4, .3, 0, TAU); ctx.stroke(); } if (i === sel) D.text(ctx, p[1], x, y - 14, {size:10, color:'#fff'}); });
    });
    upd();
  }});

LAB.sim({id:'seasons', title:'Why we have seasons', badge:'🌏 Orbit model', rule:{cls:[5, 11], subj:['Science', 'Social Science', 'Geography', 'EVS'], re:/Earth, Moon|Skies|Locating Places|Seasons|Solar Radiation|Climate|Motions/},
  intro:'Earth is tilted by twenty three and a half degrees. As it goes around the Sun, first the northern half and then the southern half leans towards the Sun.',
  build(el, L){
    let m = 5, play = false;
    const cv = L.canvas(360, 240), ctl = L.controls(), out = L.out();
    const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const sl = L.slider(ctl, 'Month', 0, 11.9, .1, m, v => m = v, v => MON[Math.floor(v)]);
    L.btn(L.add('<div class="row"></div>'), '⏯ Play a year', () => play = !play, 'pri');
    let last = '';
    L.loop(dt => {
      if (play){ m = (m + dt * 1.5) % 12; sl.set(+m.toFixed(1)); }
      const ctx = cv.ctx; D.clear(cv, '#0F172A'); const cx = 180, cy = 120, a = (m - 5.7) / 12 * TAU;
      ctx.strokeStyle = '#334155'; ctx.beginPath(); ctx.ellipse(cx, cy, 140, 70, 0, 0, TAU); ctx.stroke(); D.circle(ctx, cx, cy, 20, '#FACC15');
      const ex = cx + Math.cos(a) * 140, ey = cy + Math.sin(a) * 70; D.circle(ctx, ex, ey, 14, '#3B82F6');
      const tilt = rad(23.5); D.line(ctx, [[ex - Math.sin(tilt) * -22, ey - 22 * Math.cos(tilt)], [ex + Math.sin(tilt) * -22, ey + 22 * Math.cos(tilt)]], '#fff', 1.5); D.text(ctx, 'N', ex + 10, ey - 24, {size:9, color:'#fff'});
      const decl = 23.5 * Math.sin((m - 2.7) / 12 * TAU), dayDelhi = 12 + 2.4 * Math.sin((m - 2.7) / 12 * TAU);
      const msg = Math.abs(decl) < 4 ? `🌗 <b>Equinox</b> (around 21 Mar / 23 Sep): Sun overhead at the Equator; day = night everywhere.` : decl > 0 ? `☀️ <b>Summer in the north</b> (India)${decl > 21 ? ' — summer solstice, 21 June: Sun overhead at the Tropic of Cancer; longest day' : ''}.` : `❄️ <b>Winter in the north</b>, summer in the south${decl < -21 ? ' — winter solstice, 22 December: Sun overhead at the Tropic of Capricorn; shortest day' : ''}.`;
      D.text(ctx, MON[Math.floor(m)], 30, 20, {size:14, color:'#fff'});
      if (msg !== last){ last = msg; }
      out.innerHTML = `${msg}<br><small>Sun is overhead at about ${fmt(Math.abs(decl), 1)}°${decl >= 0 ? 'N' : 'S'} · day length in Delhi ≈ ${fmt(dayDelhi, 1)} h. Seasons come from the tilt, not from distance to the Sun.</small>`;
    });
  }});

LAB.sim({id:'eclipse', title:'Solar & lunar eclipses', badge:'🌑 Orbit model', rule:{cls:[6, 8], subj:['Science'], re:/Earth, Moon|Beyond Earth|Skies|Light/},
  intro:'An eclipse happens when the Sun, Earth and Moon line up. Moon in the middle: solar eclipse. Earth in the middle: lunar eclipse.',
  build(el, L){
    let a = 0;
    const cv = L.canvas(360, 200), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Moon position', 0, 359, 1, a, v => { a = v; draw(); }, v => v + '°');
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#0F172A'); D.circle(ctx, 30, 100, 40, '#FACC15'); const ex = 230, ey = 100;
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.moveTo(ex, ey - 22); ctx.lineTo(360, ey - 10); ctx.lineTo(360, ey + 10); ctx.lineTo(ex, ey + 22); ctx.fill();
      D.circle(ctx, ex, ey, 22, '#3B82F6'); const mx = ex + Math.cos(rad(a + 180)) * 70, my = ey + Math.sin(rad(a + 180)) * 70 * .5;
      const solar = Math.abs(((a % 360) + 360) % 360) < 8 || Math.abs(a - 360) < 8, lunar = Math.abs(a - 180) < 8;
      if (solar){ ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.beginPath(); ctx.moveTo(mx, my - 8); ctx.lineTo(ex - 22, ey - 3); ctx.lineTo(ex - 22, ey + 3); ctx.lineTo(mx, my + 8); ctx.fill(); }
      D.circle(ctx, mx, my, 8, lunar ? '#B91C1C' : '#E5E7EB');
      out.innerHTML = solar ? '🌑 <b>Solar eclipse</b>: the Moon blocks the Sun for people in its shadow. Happens only on a new moon day. Never look at it directly!' : lunar ? '🔴 <b>Lunar eclipse</b>: the Moon passes through Earth’s shadow and turns coppery red. Happens only on a full moon night.' : 'No eclipse — the three are not in a line. (The Moon’s orbit is tilted, so eclipses don’t happen every month.)';
    }
    draw();
  }});

LAB.sim({id:'eye', title:'Eye defects & glasses', badge:'🧪 Optics simulation', rule:{cls:[10, 12], subj:['Science', 'Physics'], re:/Human Eye|Ray Optics/},
  intro:'In short sight the image forms in front of the retina; a concave lens fixes it. In long sight it forms behind; a convex lens fixes it.',
  build(el, L){
    let def = 'myopia', fix = false;
    const cv = L.canvas(360, 220), out = L.out(), row = L.add('<div class="row"></div>');
    L.seg(L.add('<div></div>'), [['normal', '🙂 Normal eye'], ['myopia', '👓 Myopia (short sight)'], ['hyper', '🔍 Hypermetropia (long sight)']], 'myopia', v => { def = v; fix = false; draw(); });
    L.btn(row, '👓 Put on the correct lens', () => { fix = !fix; draw(); }, 'pri');
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const cx = 230, cy = 110, R = 80;
      D.circle(ctx, cx, cy, R, '#FEF3C7', '#92400E', 3); ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, R - 3, -.6, .6); ctx.stroke(); D.text(ctx, 'retina', cx + R + 6, cy + 40, {size:10, color:'#DC2626', align:'left'});
      ctx.fillStyle = '#BAE6FD'; ctx.beginPath(); ctx.ellipse(cx - R + 14, cy, 10, 32, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#0369A1'; ctx.stroke();
      const focus = def === 'normal' || fix ? cx + R - 3 : def === 'myopia' ? cx + R - 50 : cx + R + 35;
      if (fix && def !== 'normal'){ ctx.strokeStyle = '#7C3AED'; ctx.lineWidth = 3; ctx.beginPath(); if (def === 'myopia'){ ctx.moveTo(60, 60); ctx.quadraticCurveTo(70, 110, 60, 160); ctx.moveTo(80, 60); ctx.quadraticCurveTo(70, 110, 80, 160); } else ctx.ellipse(70, 110, 8, 50, 0, 0, TAU); ctx.stroke(); }
      [-25, 0, 25].forEach(dy => { const lx = cx - R + 14; D.line(ctx, [[10, cy + dy], [lx, cy + dy]], '#F59E0B', 2); D.line(ctx, [[lx, cy + dy], [focus, cy]], '#F59E0B', 2); if (focus < cx + R - 5) D.line(ctx, [[focus, cy], [cx + R - 5, cy - dy * .5]], '#F59E0B', 1.5, [4, 3]); });
      D.circle(ctx, focus, cy, 5, focus > cx + R ? '#F43F5E' : '#16A34A');
      out.innerHTML = def === 'normal' ? 'Rays from far away focus exactly on the retina → clear image. Power of accommodation lets the lens change shape for near objects.' : fix ? `✅ With a <b>${def === 'myopia' ? 'concave (diverging)' : 'convex (converging)'} lens</b> the image falls on the retina again.` : def === 'myopia' ? '❌ Distant objects look blurry: the image forms <b>in front of</b> the retina (eyeball too long or lens too strong).' : '❌ Near objects look blurry: the image forms <b>behind</b> the retina (eyeball too short or lens too weak).';
    }
    draw();
  }});

LAB.sim({id:'echo', title:'Echo & SONAR', badge:'🧪 Sound simulation', rule:{cls:[8, 11], subj:['Science', 'Physics'], re:/Sound|Waves/},
  intro:'Sound bounces back as an echo. Measure the time it takes to return, and you can work out the distance. Ships use this to measure the depth of the sea.',
  build(el, L){
    let med = 'water', dpt = 1500, t = 0, ping = false;
    const V = {air:343, water:1500, steel:5000};
    const cv = L.canvas(340, 240), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), [['air', '🌫️ Air 343 m/s'], ['water', '🌊 Sea water 1500 m/s'], ['steel', '🔩 Steel 5000 m/s']], 'water', v => { med = v; });
    L.slider(ctl, 'Distance to reflector (m)', 50, 4000, 50, dpt, v => dpt = v);
    L.btn(L.add('<div class="row"></div>'), '📡 Send a ping', () => { t = 0; ping = true; D.tone(1200, .15, .1); }, 'pri');
    L.loop(dt => {
      const ctx = cv.ctx; D.clear(cv, med === 'water' ? '#0369A1' : med === 'air' ? '#E0F2FE' : '#94A3B8'); const T = 2 * dpt / V[med];
      if (ping){ t += dt; if (t >= T * 1.0 && ping === true){ ping = 'back'; D.tone(900, .15, .08); } if (t > T + .5) ping = false; }
      ctx.fillStyle = '#78350F'; ctx.fillRect(0, 225, 340, 15); D.text(ctx, med === 'water' ? '🚢' : '🧍', 170, 18, {size:24});
      if (ping){ const f = t / T, y = f < .5 ? 30 + f * 2 * 190 : 220 - (f - .5) * 2 * 190; ctx.strokeStyle = '#FDE047'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(170, y, 24, f < .5 ? .3 : Math.PI + .3, f < .5 ? Math.PI - .3 : TAU - .3); ctx.stroke(); }
      out.innerHTML = `Echo returns after t = 2d ÷ v = 2 × ${dpt} ÷ ${V[med]} = <b>${fmt(T, 2)} s</b> → distance d = v × t ÷ 2<br><small>We hear a separate echo only if it returns after ≥ 0.1 s, so the wall must be at least ~17 m away in air. Bats and dolphins use echolocation.</small>`;
    });
  }});

LAB.sim({id:'capacitor', title:'Parallel-plate capacitor', badge:'🧪 Electrostatics simulation', rule:{cls:[12, 12], subj:['Physics'], re:/Capacitance|Electrostatic Potential/},
  intro:'Bigger plates or a smaller gap store more charge. A dielectric between the plates multiplies the capacitance by its dielectric constant.',
  build(el, L){
    let A = 100, d = 2, K = 1, V = 12;
    const cv = L.canvas(340, 200), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Plate area (cm²)', 20, 400, 10, A, v => { A = v; draw(); }); L.slider(ctl, 'Gap (mm)', .5, 10, .5, d, v => { d = v; draw(); }); L.slider(ctl, 'Voltage (V)', 1, 24, 1, V, v => { V = v; draw(); });
    L.seg(L.add('<div></div>'), [['1', 'Air (K=1)'], ['2.5', 'Paper (K≈2.5)'], ['5', 'Glass (K≈5)'], ['80', 'Water (K≈80)']], '1', v => { K = +v; draw(); });
    function draw(){
      const C = 8.85e-12 * K * A * 1e-4 / (d * 1e-3), Q = C * V, U = .5 * C * V * V, ctx = cv.ctx; D.clear(cv, '#fff');
      const h = 40 + A / 4, gap = d * 12, x1 = 170 - gap / 2 - 6, x2 = 170 + gap / 2;
      if (K > 1){ ctx.fillStyle = '#FDE68A88'; ctx.fillRect(x1 + 6, 100 - h / 2, gap - 6, h); }
      D.rrect(ctx, x1, 100 - h / 2, 6, h, 2, '#DC2626'); D.rrect(ctx, x2, 100 - h / 2, 6, h, 2, '#2563EB');
      const nq = Math.min(14, Math.round(Q * 1e10) + 2); for (let i = 0; i < nq; i++){ const y = 100 - h / 2 + (i + .5) * h / nq; D.text(ctx, '+', x1 - 8, y, {size:12, color:'#DC2626'}); D.text(ctx, '−', x2 + 14, y, {size:14, color:'#2563EB'}); if (i % 2 === 0) D.arrow(ctx, x1 + 8, y, x2 - 2, y, '#94A3B8', 1, 5); }
      out.innerHTML = `C = Kε₀A/d = <b>${fmt(C * 1e12, 1)} pF</b> · Q = CV = <b>${fmt(Q * 1e9, 3)} nC</b> · energy U = ½CV² = <b>${fmt(U * 1e9, 2)} nJ</b><br><small>Field between plates E = V/d = ${fmt(V / (d * 1e-3), 0)} V/m (uniform). Inserting a dielectric (K) reduces the field and raises C.</small>`;
    }
    draw();
  }});

LAB.sim({id:'acgen', title:'AC generator', badge:'🎞️ Animated machine', rule:{cls:[10, 12], subj:['Science', 'Physics'], re:/Alternating|Induction|Magnetic Effects/},
  intro:'A coil turning in a magnetic field cuts the field lines at a changing rate, so the voltage rises, falls and reverses: alternating current.',
  build(el, L){
    let w = 2, t = 0, hist = [];
    const cv = L.canvas(360, 220), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Turning speed', .5, 5, .5, w, v => w = v);
    L.loop(dt => {
      t += dt * w; const e = Math.sin(t), ctx = cv.ctx; D.clear(cv, '#fff');
      ctx.fillStyle = '#DC2626'; ctx.fillRect(10, 50, 30, 100); ctx.fillStyle = '#2563EB'; ctx.fillRect(140, 50, 30, 100); D.text(ctx, 'N', 25, 100, {color:'#fff'}); D.text(ctx, 'S', 155, 100, {color:'#fff'});
      for (let y = 60; y <= 140; y += 20) D.line(ctx, [[40, y], [140, y]], '#E2E8F0', 1);
      const c = Math.cos(t); D.line(ctx, [[90 - 40 * c, 70], [90 + 40 * c, 70], [90 + 40 * c, 130], [90 - 40 * c, 130], [90 - 40 * c, 70]], '#B45309', 4);
      hist.push(e); if (hist.length > 170) hist.shift();
      D.line(ctx, [[185, 100], [355, 100]], '#94A3B8', 1); ctx.strokeStyle = L.css(); ctx.lineWidth = 2.5; ctx.beginPath(); hist.forEach((v, i) => { const x = 185 + i, y = 100 - v * 70; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
      D.text(ctx, 'emf', 195, 22, {size:11}); D.text(ctx, 'time →', 330, 112, {size:10, color:'#64748B'});
      out.innerHTML = `emf = NBAω sin ωt · now ${e > 0 ? '+' : ''}${fmt(e, 2)} × peak<br><small>Maximum when the coil plane is parallel to the field (cutting lines fastest); zero when perpendicular. Faster turning → higher peak and frequency. Indian mains: 220 V, 50 Hz.</small>`;
    });
  }});

LAB.sim({id:'emspec', title:'The electromagnetic spectrum', badge:'🧪 Spectrum explorer', rule:{cls:[10, 12], subj:['Science', 'Physics'], re:/Electromagnetic Waves|Colourful|Wave Optics|Dual Nature/},
  intro:'Radio waves, light and X-rays are all the same kind of wave with different wavelengths. Slide along the spectrum.',
  build(el, L){
    let lg = -6.3;
    const BANDS = [[-13, -11, 'γ Gamma rays', '#7C3AED', 'from nuclei; cancer therapy'], [-11, -8, 'X-rays', '#6366F1', 'see bones; airport scanners'], [-8, -6.4, 'Ultraviolet', '#A855F7', 'sun tan; kills germs; ozone absorbs most'], [-6.4, -6.15, 'Visible light', '#22C55E', 'what our eyes see: violet → red'], [-6.15, -3, 'Infrared', '#EF4444', 'heat; TV remotes; night vision'], [-3, -0.5, 'Microwaves', '#F59E0B', 'ovens, radar, mobile phones, Wi-Fi'], [-0.5, 4, 'Radio waves', '#64748B', 'radio, TV broadcasting']];
    const cv = L.canvas(360, 150), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Wavelength (log scale)', -13, 4, .05, lg, v => { lg = v; draw(); }, v => { const m = 10 ** v; return m < 1e-6 ? fmt(m * 1e9, 2) + ' nm' : m < 1e-3 ? fmt(m * 1e6, 2) + ' µm' : m < 1 ? fmt(m * 100, 2) + ' cm' : fmt(m, 1) + ' m'; });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const X = v => 10 + (v + 13) / 17 * 340;
      BANDS.forEach(b => { if (b[2] === 'Visible light'){ const g = ctx.createLinearGradient(X(b[0]), 0, X(b[1]), 0); ['#8B5CF6', '#3B82F6', '#22C55E', '#FACC15', '#F97316', '#EF4444'].forEach((c, i) => g.addColorStop(i / 5, c)); ctx.fillStyle = g; } else ctx.fillStyle = b[3] + '55'; ctx.fillRect(X(b[0]), 30, X(b[1]) - X(b[0]), 40); });
      const k = 2 * Math.PI / (6 + (lg + 13) * 2.2); ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let x = 10; x < 350; x += 1) { const y = 110 + 18 * Math.sin((x - 10) * k); x === 10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
      D.arrow(ctx, X(lg), 14, X(lg), 30, '#DC2626', 2.5, 8);
      D.text(ctx, '← high energy, high frequency', 90, 140, {size:10, color:'#64748B'}); D.text(ctx, 'long wavelength →', 300, 140, {size:10, color:'#64748B'});
      const b = BANDS.find(b => lg >= b[0] && lg < b[1]) || BANDS[6], m = 10 ** lg, f = 3e8 / m;
      out.innerHTML = `<b>${b[2]}</b> — ${b[4]}<br>λ = ${m.toExponential(2)} m · frequency f = c/λ = <b>${f.toExponential(2)} Hz</b> · photon energy ≈ ${(1240e-9 / m).toExponential(2)} eV<br><small>All travel at c = 3 × 10⁸ m/s in vacuum.</small>`;
    }
    draw();
  }});

LAB.sim({id:'bohr', title:'Hydrogen spectrum (Bohr model)', badge:'🧪 Atom simulation', rule:{cls:[11, 12], subj:['Physics', 'Chemistry'], re:/Atoms|Structure of Atom/},
  intro:'An electron jumping down from a higher orbit to a lower one gives out a photon of one exact colour. Jumps to orbit two give visible light.',
  build(el, L){
    let ni = 3, nf = 2, t = 0, run = 0;
    const cv = L.canvas(360, 230), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'From orbit n', 2, 6, 1, ni, v => { ni = v; if (nf >= ni) sf.set(ni - 1); upd(); }); const sf = L.slider(ctl, 'To orbit n', 1, 5, 1, nf, v => { nf = Math.min(v, ni - 1); upd(); });
    L.btn(L.add('<div class="row"></div>'), '⚡ Jump!', () => { t = 0; run = 1; }, 'pri');
    const E = n => -13.6 / (n * n), colOf = l => l < 380 ? '#A855F7' : l < 450 ? '#6366F1' : l < 495 ? '#3B82F6' : l < 570 ? '#22C55E' : l < 590 ? '#FACC15' : l < 620 ? '#F97316' : l < 750 ? '#EF4444' : '#7F1D1D';
    function upd(){ const dE = E(ni) - E(nf), lam = 1240 / dE; out.innerHTML = `ΔE = 13.6(1/${nf}² − 1/${ni}²) = <b>${fmt(dE, 2)} eV</b> → λ = 1240/ΔE = <b>${fmt(lam, 0)} nm</b> (${lam < 400 ? 'ultraviolet' : lam <= 700 ? 'visible' : 'infrared'})<br><small>Series: ${['Lyman (to n=1, UV)', 'Balmer (to n=2, visible)', 'Paschen (to n=3, IR)', 'Brackett (to n=4)', 'Pfund (to n=5)'][nf - 1]} · Energy levels: E = −13.6/n² eV</small>`; }
    L.loop(dt => {
      const ctx = cv.ctx; D.clear(cv, '#0F172A'); const cx = 110, cy = 115;
      for (let n = 1; n <= 6; n++) D.circle(ctx, cx, cy, 12 + n * n * 2.8, null, '#334155', 1);
      D.circle(ctx, cx, cy, 6, '#EF4444');
      if (run){ t += dt; } const f = Math.min(1, t / .6), r = 12 + (ni * ni + (nf * nf - ni * ni) * (run ? f : 0)) * 2.8;
      D.circle(ctx, cx + r * Math.cos(performance.now() / 500), cy + r * Math.sin(performance.now() / 500), 5, '#38BDF8');
      const lam = 1240 / (E(ni) - E(nf));
      if (run && f >= 1){ const px = 230 + (t - .6) * 160; for (let x = 230; x < Math.min(350, px); x++) D.circle(ctx, x, 115 + 8 * Math.sin((x - 230) / (lam / 60)), 1.2, colOf(lam)); if (px > 400) run = 0; }
      for (let n = 1; n <= 6; n++){ const y = 220 + E(n) * 14; D.line(ctx, [[250, y], [350, y]], n === ni || n === nf ? '#FACC15' : '#475569', 1.5); D.text(ctx, `n=${n}`, 360, y, {size:9, color:'#CBD5E1', align:'right'}); }
      D.arrow(ctx, 300, 220 + E(ni) * 14, 300, 220 + E(nf) * 14, colOf(lam), 2.5, 7);
    });
    upd();
  }});

LAB.sim({id:'ydse', title:"Young's double slit", badge:'🧪 Interference simulation', rule:{cls:[12, 12], subj:['Physics'], re:/Wave Optics/},
  intro:'Light through two narrow slits makes bright and dark bands. The fringe width depends on wavelength, screen distance and slit gap.',
  build(el, L){
    let lam = 550, d = .3, Dd = 1;
    const cv = L.canvas(360, 200), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Wavelength (nm)', 400, 700, 10, lam, v => { lam = v; draw(); }); L.slider(ctl, 'Slit separation d (mm)', .1, 1, .05, d, v => { d = v; draw(); }); L.slider(ctl, 'Screen distance D (m)', .5, 2, .1, Dd, v => { Dd = v; draw(); });
    const colOf = l => l < 450 ? [99, 102, 241] : l < 495 ? [59, 130, 246] : l < 570 ? [34, 197, 94] : l < 590 ? [250, 204, 21] : l < 620 ? [249, 115, 22] : [239, 68, 68];
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#0F172A'); const beta = lam * 1e-9 * Dd / (d * 1e-3), s = 4000, [r, g, b] = colOf(lam);
      for (let y = 0; y < 200; y++){ const yy = (y - 100) / s, I = Math.cos(Math.PI * d * 1e-3 * yy / (lam * 1e-9 * Dd)) ** 2; ctx.fillStyle = `rgba(${r},${g},${b},${I})`; ctx.fillRect(300, y, 50, 1); }
      ctx.fillStyle = '#94A3B8'; ctx.fillRect(100, 0, 6, 200); ctx.clearRect(100, 100 - d * 30 - 3, 6, 6); ctx.clearRect(100, 100 + d * 30 - 3, 6, 6); ctx.fillStyle = '#0F172A'; ctx.fillRect(100, 100 - d * 30 - 3, 6, 6); ctx.fillRect(100, 100 + d * 30 - 3, 6, 6);
      for (let k = 1; k < 8; k++){ ctx.strokeStyle = `rgba(${r},${g},${b},.25)`; [100 - d * 30, 100 + d * 30].forEach(y => { ctx.beginPath(); ctx.arc(103, y, k * 26, -1, 1); ctx.stroke(); }); }
      D.text(ctx, 'screen', 325, 192, {size:10, color:'#CBD5E1'});
      out.innerHTML = `Fringe width β = λD/d = ${lam}×10⁻⁹ × ${Dd} ÷ ${d}×10⁻³ = <b>${fmt(beta * 1000, 2)} mm</b><br><small>Bright fringes where path difference = nλ; dark where (n + ½)λ. Red light gives wider fringes than blue.</small>`;
    }
    draw();
  }});

LAB.sim({id:'pv', title:'PV diagram: gas processes', badge:'🧪 Thermodynamics simulation', rule:{cls:[11, 11], subj:['Physics', 'Chemistry'], re:/Thermodynamics/},
  intro:'Expand a gas in four different ways. The area under the curve on the pressure-volume graph is the work done by the gas.',
  build(el, L){
    let pr = 'iso', V2 = 3;
    const cv = L.canvas(330, 260), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), [['iso', 'Isothermal (T const)'], ['adi', 'Adiabatic (no heat)'], ['bar', 'Isobaric (P const)'], ['cho', 'Isochoric (V const)']], 'iso', v => { pr = v; draw(); });
    L.slider(ctl, 'Final volume (L)', 1.2, 4, .1, V2, v => { V2 = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const A = D.axes(cv, [0, 4.5], [0, 30], {step:1, stepY:5, xl:'V (L)', yl:'P (atm)'});
      const P1 = 24.6, V1 = 1, g = 1.4;
      const f = {iso:v => P1 * V1 / v, adi:v => P1 * Math.pow(V1 / v, g), bar:() => P1, cho:() => NaN}[pr];
      if (pr !== 'cho'){ ctx.beginPath(); ctx.moveTo(A.X(V1), A.Y(0)); for (let v = V1; v <= V2; v += .02) ctx.lineTo(A.X(v), A.Y(f(v))); ctx.lineTo(A.X(V2), A.Y(0)); ctx.closePath(); ctx.fillStyle = L.css() + '33'; ctx.fill(); D.plot(ctx, A, v => v >= V1 && v <= V2 ? f(v) : NaN, [V1, V2], L.css(), 3); }
      else D.line(ctx, [[A.X(1), A.Y(P1)], [A.X(1), A.Y(P1 / 2)]], L.css(), 3);
      D.plot(ctx, A, v => P1 / v, [.8, 4.5], '#CBD5E1', 1);
      const Lat = 101.3; const W = pr === 'iso' ? P1 * V1 * Math.log(V2 / V1) : pr === 'adi' ? (P1 * V1 - f(V2) * V2) / (g - 1) : pr === 'bar' ? P1 * (V2 - V1) : 0;
      out.innerHTML = `Work done by gas = area = <b>${fmt(W * Lat, 0)} J</b> (1 mol at 300 K)<br><small>${{iso:'W = nRT ln(V₂/V₁); ΔU = 0, so heat in = work out.', adi:'PV^γ = const; Q = 0, so work comes from internal energy — the gas cools. Steeper than the isothermal.', bar:'W = PΔV; heat added raises both U and does work.', cho:'ΔV = 0 → no work; all heat changes internal energy (pressure changes).'}[pr]} First law: ΔU = Q − W.</small>`;
    }
    draw();
  }});

LAB.sim({id:'spring', title:'Spring-mass oscillator', badge:'🧪 SHM simulation', rule:{cls:[11, 11], subj:['Physics'], re:/Oscillations|Waves|Mechanical Properties of Solids/},
  intro:'Pull the mass and let go. It oscillates in simple harmonic motion: a stiffer spring is faster, a heavier mass is slower.',
  build(el, L){
    let m = 1, k = 20, A = 40, t = 0, hist = [];
    const cv = L.canvas(360, 220), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Mass (kg)', .2, 5, .1, m, v => { m = v; hist = []; }); L.slider(ctl, 'Spring constant k (N/m)', 5, 100, 5, k, v => { k = v; hist = []; }); L.slider(ctl, 'Amplitude', 10, 60, 5, A, v => A = v);
    L.loop(dt => {
      t += dt; const w = Math.sqrt(k / m), x = A * Math.cos(w * t), ctx = cv.ctx; D.clear(cv, '#fff');
      D.rrect(ctx, 10, 30, 10, 160, 2, '#475569'); const mx = 110 + x; const pts = []; for (let i = 0; i <= 16; i++) pts.push([20 + (mx - 20) * i / 16, 110 + (i % 2 ? -12 : 12) * (i && i < 16 ? 1 : 0)]); D.line(ctx, pts, '#64748B', 2);
      D.rrect(ctx, mx, 90, 36, 40, 6, L.css()); D.text(ctx, m + 'kg', mx + 18, 110, {size:10, color:'#fff'}); D.line(ctx, [[110, 140], [110, 150]], '#94A3B8', 2);
      hist.push(x); if (hist.length > 160) hist.shift(); ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2; ctx.beginPath(); hist.forEach((v, i) => { const X = 190 + i, Y = 110 - v; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke(); D.line(ctx, [[190, 110], [350, 110]], '#E2E8F0', 1);
      out.innerHTML = `T = 2π√(m/k) = <b>${fmt(TAU / w, 2)} s</b> · frequency <b>${fmt(w / TAU, 2)} Hz</b><br><small>Restoring force F = −kx (towards the centre). Speed is greatest at the centre, zero at the ends. The x–t graph is a cosine wave.</small>`;
    });
  }});

const PT = [['H', 1, 1, 1, 2.20, 37, 'nm'], ['He', 18, 1, 2, 0, 31, 'ng'], ['Li', 1, 2, 3, .98, 152, 'm'], ['Be', 2, 2, 4, 1.57, 111, 'm'], ['B', 13, 2, 5, 2.04, 88, 'md'], ['C', 14, 2, 6, 2.55, 77, 'nm'], ['N', 15, 2, 7, 3.04, 74, 'nm'], ['O', 16, 2, 8, 3.44, 66, 'nm'], ['F', 17, 2, 9, 3.98, 64, 'nm'], ['Ne', 18, 2, 10, 0, 69, 'ng'],
  ['Na', 1, 3, 11, .93, 186, 'm'], ['Mg', 2, 3, 12, 1.31, 160, 'm'], ['Al', 13, 3, 13, 1.61, 143, 'm'], ['Si', 14, 3, 14, 1.90, 117, 'md'], ['P', 15, 3, 15, 2.19, 110, 'nm'], ['S', 16, 3, 16, 2.58, 104, 'nm'], ['Cl', 17, 3, 17, 3.16, 99, 'nm'], ['Ar', 18, 3, 18, 0, 97, 'ng'], ['K', 1, 4, 19, .82, 231, 'm'], ['Ca', 2, 4, 20, 1.00, 197, 'm']];
LAB.sim({id:'ptable', title:'Periodic table trends', badge:'🧪 Interactive table', rule:{cls:[9, 11], subj:['Chemistry', 'Science'], re:/Periodicity|Classification of Elements|Periodic|Atom/},
  intro:'Tap an element. Colour the table by atomic size or electronegativity to see the trends across periods and down groups.',
  build(el, L){
    let mode = 'type', sel = PT[10];
    const cv = L.canvas(360, 200), out = L.out();
    L.seg(L.add('<div></div>'), [['type', 'Metal / non-metal'], ['rad', 'Atomic radius'], ['en', 'Electronegativity']], 'type', v => { mode = v; draw(); });
    const pos = e => { const g = e[1], col = g <= 2 ? g - 1 : g - 10; return [10 + col * 43, 15 + (e[2] - 1) * 44]; };
    cv.drag((x, y) => { const e = PT.find(e => { const [px, py] = pos(e); return x >= px && x <= px + 40 && y >= py && y <= py + 40; }); if (e){ sel = e; draw(); } });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      PT.forEach(e => { const [x, y] = pos(e); let c;
        if (mode === 'type') c = {m:'#BFDBFE', nm:'#BBF7D0', md:'#FDE68A', ng:'#E9D5FF'}[e[6]];
        else if (mode === 'rad') c = `hsl(20,85%,${92 - e[5] / 231 * 50}%)`; else c = e[4] ? `hsl(200,80%,${92 - e[4] / 4 * 55}%)` : '#F1F5F9';
        D.rrect(ctx, x, y, 40, 40, 6, c, e === sel ? '#1E293B' : '#fff', e === sel ? 3 : 1); D.text(ctx, e[0], x + 20, y + 18, {size:15}); D.text(ctx, String(e[3]), x + 8, y + 7, {size:8, color:'#475569'});
        if (mode !== 'type') D.text(ctx, mode === 'rad' ? String(e[5]) : e[4] ? String(e[4]) : '—', x + 20, y + 33, {size:8, color:'#334155'}); });
      const val = sel[3] <= 2 ? sel[3] : sel[3] <= 10 ? sel[3] - 2 : sel[3] - 10;
      out.innerHTML = `<b>${sel[0]}</b> · Z = ${sel[3]} · group ${sel[1]}, period ${sel[2]} · ${({m:'metal', nm:'non-metal', md:'metalloid', ng:'noble gas'})[sel[6]]} · radius ${sel[5]} pm · electronegativity ${sel[4] || '—'}<br><small>Across a period → atoms get smaller and more electronegative (more protons pull harder). Down a group → atoms get bigger and more metallic.</small>`;
    }
    draw();
  }});

LAB.sim({id:'dihybrid', title:'Dihybrid cross 9 : 3 : 3 : 1', badge:'🧪 Genetics simulation', rule:{cls:[10, 12], subj:['Science', 'Biology'], re:/Heredity|Inheritance/},
  intro:'Cross two pea plants that are both round-yellow but carry hidden genes. Sixteen boxes reveal Mendel’s famous nine three three one ratio.',
  build(el, L){
    const g = ['RY', 'Ry', 'rY', 'ry'];
    const grid = L.add('<div></div>'), out = L.out();
    const ph = s => (s.includes('R') ? 'round' : 'wrinkled') + '-' + (s.includes('Y') ? 'yellow' : 'green');
    const icon = s => (s.includes('Y') ? '🟡' : '🟢') + (s.includes('R') ? '⚪' : '〰️');
    const cnt = {};
    grid.innerHTML = `<table class="mx" style="max-width:380px;margin:auto"><tr class="on"><th>♂ \\ ♀</th>${g.map(x => `<th>${x}</th>`).join('')}</tr>${g.map(a => `<tr class="on"><th>${a}</th>${g.map(b => { const s = a[0] + b[0] + a[1] + b[1], p = ph(s); cnt[p] = (cnt[p] || 0) + 1; return `<td style="font-size:12px">${s.replace(/(r)(R)/, '$2$1').replace(/(y)(Y)/, '$2$1')}<br>${icon(s)}</td>`; }).join('')}</tr>`).join('')}</table>`;
    out.innerHTML = `Parents: <b>RrYy × RrYy</b> → ${Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<b>${v}</b> ${k}`).join(' : ')}<br><small>Each gene sorts independently into gametes (law of independent assortment). R (round) and Y (yellow) are dominant.</small>`;
  }});

LAB.sim({id:'belljar', title:'How we breathe (bell-jar model)', badge:'🧪 Body mechanics', rule:{cls:[7, 11], subj:['Science', 'Biology'], re:/Breathing|Respiration|Life Processes in Animals/},
  intro:'Pull the diaphragm down. The chest space gets bigger, pressure inside falls, and air rushes into the lungs.',
  build(el, L){
    let pos = 0, auto = true, t = 0;
    const cv = L.canvas(300, 260), ctl = L.controls(), out = L.out();
    const sl = L.slider(ctl, 'Pull the diaphragm', 0, 1, .01, 0, v => { pos = v; auto = false; }, v => v > .5 ? 'down' : 'up');
    L.btn(L.add('<div class="row"></div>'), '⏯ Auto breathe', () => auto = !auto, 'pri');
    let last = '';
    L.loop(dt => {
      if (auto){ t += dt; pos = (1 - Math.cos(t * 1.6)) / 2; }
      const ctx = cv.ctx; D.clear(cv, '#fff'); const dy = pos * 40, lung = 26 + pos * 14;
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(150, 20); ctx.lineTo(150, 60); ctx.moveTo(150, 60); ctx.lineTo(115, 90); ctx.moveTo(150, 60); ctx.lineTo(185, 90); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(70, 40); ctx.quadraticCurveTo(60, 120, 70, 190); ctx.lineTo(230, 190); ctx.quadraticCurveTo(240, 120, 230, 40); ctx.closePath(); ctx.strokeStyle = '#94A3B8'; ctx.stroke();
      D.circle(ctx, 112, 112, lung, '#FCA5A5', '#DC2626', 2); D.circle(ctx, 188, 112, lung, '#FCA5A5', '#DC2626', 2);
      ctx.fillStyle = '#F59E0B'; ctx.beginPath(); ctx.moveTo(70, 190); ctx.quadraticCurveTo(150, 190 - 30 + dy * 1.5, 230, 190); ctx.lineTo(230, 196); ctx.quadraticCurveTo(150, 196 - 30 + dy * 1.5, 70, 196); ctx.fill();
      D.text(ctx, 'diaphragm', 150, 225 + 0, {size:10, color:'#B45309'}); D.arrow(ctx, 150, 0 + (pos > .5 ? 2 : 14), 150, pos > .5 ? 16 : 2, '#0EA5E9', 3, 8);
      const msg = pos > .5 ? '⬇ <b>Inhale</b>: diaphragm contracts and flattens, ribs move up and out → chest volume ↑ → pressure ↓ → air rushes in.' : '⬆ <b>Exhale</b>: diaphragm relaxes and domes up → chest volume ↓ → pressure ↑ → air pushed out.';
      if (msg !== last){ last = msg; out.innerHTML = msg + '<br><small>Balloons = lungs · rubber sheet = diaphragm · jar = chest cavity · Y-tube = trachea and bronchi.</small>'; }
    });
  }});

LAB.sim({id:'enzyme', title:'Enzyme activity', badge:'🧪 Biochemistry simulation', rule:{cls:[10, 12], subj:['Biology', 'Science', 'Chemistry'], re:/Biomolecules|Digest|Life Processes/},
  intro:'Each enzyme works best at its own temperature and pH. Too hot, and it loses its shape forever: denaturation.',
  build(el, L){
    let T = 37, pH = 7, enz = 'amylase';
    const E = {amylase:['Salivary amylase', 6.8, 'starch → maltose (mouth)'], pepsin:['Pepsin', 2, 'proteins → peptides (stomach)'], trypsin:['Trypsin', 8, 'proteins → peptides (small intestine)']};
    const cv = L.canvas(360, 200), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), Object.entries(E).map(([k, v]) => [k, v[0]]), 'amylase', v => { enz = v; draw(); });
    L.slider(ctl, 'Temperature (°C)', 0, 80, 1, T, v => { T = v; draw(); }); L.slider(ctl, 'pH', 1, 12, .1, pH, v => { pH = v; draw(); });
    const aT = t => t < 37 ? Math.max(0, t / 37) ** 1.6 : Math.max(0, 1 - (t - 37) / 18) ** 1.2, aP = p => Math.exp(-((p - E[enz][1]) ** 2) / 2.2);
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      const g = (x0, f, xr, val, lbl) => { D.line(ctx, [[x0, 170], [x0 + 160, 170]], '#475569', 1.5); D.line(ctx, [[x0, 20], [x0, 170]], '#475569', 1.5); ctx.strokeStyle = L.css(); ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i <= 160; i++){ const x = xr[0] + (xr[1] - xr[0]) * i / 160, y = 170 - f(x) * 140; i ? ctx.lineTo(x0 + i, y) : ctx.moveTo(x0 + i, y); } ctx.stroke(); const px = x0 + (val - xr[0]) / (xr[1] - xr[0]) * 160; D.circle(ctx, px, 170 - f(val) * 140, 6, '#DC2626'); D.text(ctx, lbl, x0 + 80, 188, {size:11}); };
      g(15, aT, [0, 80], T, 'temperature →'); g(190, aP, [1, 12], pH, 'pH →');
      const act = aT(T) * aP(pH);
      out.innerHTML = `${E[enz][0]} (${E[enz][2]}) · activity <b>${Math.round(act * 100)}%</b><br><small>${T > 50 ? '🔥 Denatured — the active site has changed shape; it will not recover on cooling.' : T < 15 ? '🧊 Slow — molecules move slowly, but the enzyme is not destroyed.' : 'Best near body temperature (37°C).'} Optimum pH ≈ ${E[enz][1]}. Lock-and-key: substrate fits the active site.</small>`;
    }
    draw();
  }});

[
 {id:'pollinate', title:'From flower to fruit', rule:{cls:[6, 12], subj:['Science', 'Biology'], re:/Reproduce|Reproduction|Sexual Reproduction in Flowering|Flower/}, tok:'🐝', loop:false, n:[['🌸', 'Flower opens', 60, 50, 'Stamens make pollen; the pistil holds the ovules.'], ['🐝', 'Pollination', 175, 50, 'Bees, wind or water carry pollen to a stigma.'], ['🧬', 'Pollen tube grows', 290, 140, 'It grows down the style to the ovule.'], ['💞', 'Fertilisation', 230, 250, 'Male gamete fuses with the egg → zygote.'], ['🌰', 'Seed forms', 110, 250, 'Ovule becomes the seed; the zygote becomes the embryo.'], ['🍎', 'Fruit develops', 60, 140, 'Ovary becomes the fruit protecting the seeds.']]},
 {id:'cellresp', title:'How cells get energy', rule:{cls:[10, 11], subj:['Science', 'Biology'], re:/Respiration in Plants|Life Processes$|^Life Processes/}, tok:'⚡', loop:false, n:[['🍬', 'Glucose', 60, 50, 'From food (or photosynthesis in plants).'], ['✂️', 'Glycolysis (cytoplasm)', 175, 50, 'Glucose → 2 pyruvate + a little ATP. No oxygen needed.'], ['🔀', 'With or without O₂?', 290, 140, 'Without O₂: fermentation → ethanol + CO₂ (yeast) or lactic acid (muscles).'], ['🔄', 'Krebs cycle (mitochondria)', 230, 250, 'With O₂, pyruvate is broken down fully; CO₂ released.'], ['⛓️', 'Electron transport chain', 110, 250, 'Most ATP is made here; O₂ accepts electrons → water.'], ['🔋', 'ATP — energy currency', 60, 140, 'About 36–38 ATP per glucose in aerobic respiration.']]}
].forEach(LAB.journey);
})();
