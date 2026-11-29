/* =====================================================================
   QUICK REVISE LAB — SIMULATIONS (3): more Maths, Science, Commerce,
   Economics and Geography. Uses LAB.D (sims.js) and LAB.journey (sims-2.js).
   ===================================================================== */
(function(){
'use strict';
const LAB = window.LAB; if (!LAB || !LAB.D || !LAB.journey) return;
const D = LAB.D, TAU = Math.PI * 2, rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (v, d=2) => { const x = +(+v).toFixed(d); return Object.is(x, -0) ? '0' : String(x); };
const inr = v => '₹' + Math.round(v).toLocaleString('en-IN');
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* =====================================================================
   MATHS
   ===================================================================== */
LAB.sim({id:'array', title:'Multiplication array', badge:'🧪 Array sandbox', rule:{cls:[2, 5], subj:['Maths'], re:/Tables|Multiplication|Factors and Multiples|Division/},
  intro:'Rows times columns. Count the dots by skip counting, then turn the array around: the answer stays the same.',
  build(el, L){
    let r = 3, c = 5, hl = -1, turned = false;
    const cv = L.canvas(340, 230), ctl = L.controls(), out = L.out(), row = L.add('<div class="row"></div>');
    L.slider(ctl, 'Rows', 1, 10, 1, r, v => { r = v; hl = -1; draw(); }); L.slider(ctl, 'Dots in each row', 1, 10, 1, c, v => { c = v; hl = -1; draw(); });
    L.btn(row, '🔢 Skip count', async () => { for (let i = 0; i < (turned ? c : r); i++){ hl = i; draw(); await L.speak(String((i + 1) * (turned ? r : c))); } }, 'pri');
    L.btn(row, '🔄 Turn it', () => { turned = !turned; hl = -1; draw(); });
    L.btn(row, '➗ Share it', async () => { L.speak(`${r * c} shared into ${r} equal rows gives ${c} each`); });
    function draw(){
      const R = turned ? c : r, C = turned ? r : c, ctx = cv.ctx; D.clear(cv, '#fff');
      const s = Math.min(300 / C, 200 / R), ox = (340 - s * C) / 2, oy = (230 - s * R) / 2;
      for (let i = 0; i < R; i++){ if (i <= hl) D.rrect(ctx, ox - 2, oy + i * s + 2, s * C + 4, s - 4, 10, L.css() + '22'); for (let j = 0; j < C; j++) D.circle(ctx, ox + j * s + s / 2, oy + i * s + s / 2, s * .32, i <= hl ? L.css() : '#F59E0B'); if (i <= hl) D.text(ctx, String((i + 1) * C), ox + s * C + 14, oy + i * s + s / 2, {size:12, color:L.css()}); }
      const n = r * c, pairs = []; for (let k = 1; k * k <= n; k++) if (n % k === 0) pairs.push(`${k} × ${n / k}`);
      out.innerHTML = `<span class="big">${R} × ${C} = ${n}</span> ${turned ? `(same as ${C} × ${R})` : ''}<br><small>${n} ÷ ${r} = ${c} · ${n} ÷ ${c} = ${r}${L.cls >= 4 ? ` · Factor pairs of ${n}: ${pairs.join(', ')}${pairs.length === 1 && n > 1 ? ' → prime!' : ''}` : ''}</small>`;
    }
    draw();
  }});

LAB.sim({id:'sieve', title:'Prime number sieve', badge:'🧪 Number sandbox', rule:{cls:[4, 10], subj:['Maths'], re:/Prime|Factors|Number Play|Real Numbers|World of Numbers|Story of Numbers/},
  intro:'Cross out the multiples of 2, 3, 5 and 7. The numbers left standing are primes. Tap any number to see its prime factors.',
  build(el, L){
    const grid = L.add('<div style="display:grid;grid-template-columns:repeat(10,1fr);gap:3px"></div>'), row = L.add('<div class="row"></div>'), out = L.out();
    const cells = []; const st = Array(101).fill(0);
    for (let n = 1; n <= 100; n++){ const b = document.createElement('button'); b.textContent = n; b.style.cssText = 'border-radius:8px;padding:6px 0;font-size:13px;background:#F8FAFC;transition:.25s'; b.onclick = () => tap(n); grid.appendChild(b); cells[n] = b; }
    const COL = {2:'#FCA5A5', 3:'#FDE68A', 5:'#A7F3D0', 7:'#BFDBFE'};
    [2, 3, 5, 7].forEach(p => L.btn(row, `✖ multiples of ${p}`, async () => { for (let m = p * 2; m <= 100; m += p){ if (!st[m]){ st[m] = p; cells[m].style.background = COL[p]; cells[m].style.textDecoration = 'line-through'; cells[m].style.opacity = .55; await sleep(25); } } cells[p].style.background = L.css(); cells[p].style.color = '#fff'; finish(); }));
    L.btn(row, '↺', () => { st.fill(0); for (let n = 1; n <= 100; n++) cells[n].style.cssText += ';background:#F8FAFC;color:inherit;text-decoration:none;opacity:1'; out.innerHTML = 'Start crossing out!'; });
    const fac = n => { const f = []; let m = n; for (let p = 2; p * p <= m; p++) while (m % p === 0){ f.push(p); m /= p; } if (m > 1) f.push(m); return f; };
    function finish(){ const left = []; for (let n = 2; n <= 100; n++) if (!st[n]) left.push(n); if ([2, 3, 5, 7].every(p => st[p * 2])) { left.forEach(n => { cells[n].style.background = L.css(); cells[n].style.color = '#fff'; }); out.innerHTML = `🎉 The ${left.length} primes up to 100 are left standing! <small>1 is neither prime nor composite.</small>`; } }
    function tap(n){ const f = fac(n); out.innerHTML = n === 1 ? '1 is neither prime nor composite.' : f.length === 1 ? `<b>${n}</b> is <b>prime</b> — only 1 and ${n} divide it.` : `<b>${n}</b> = <span class="eq">${f.join(' × ')}</span> (composite) · factors: ${Array.from({length:n}, (_, i) => i + 1).filter(k => n % k === 0).join(', ')}`; }
    out.innerHTML = 'Tap a button to cross out multiples, or tap any number.';
  }});

LAB.sim({id:'balance', title:'Balance the equation', badge:'🧪 Algebra balance', rule:{cls:[6, 9], subj:['Maths'], re:/Unknown|Letter-Numbers|Expressions|Equation|Algebra/},
  intro:'An equation is a balance. Whatever you do to one side, do to the other, until x is alone.',
  build(el, L){
    let a, b, c, x, tilt = 0, msg = '';
    const cv = L.canvas(360, 220), out = L.out(), row = L.add('<div class="row"></div>');
    const fresh = () => { x = 1 + Math.random() * 8 | 0; a = 1 + Math.random() * 3 | 0; b = Math.random() * 7 | 0; c = a * x + b; tilt = 0; msg = 'Make x alone on one side.'; draw(); };
    L.btn(row, '− 1 from both sides', () => { if (b > 0){ b--; c--; msg = 'Balanced! Same on both sides.'; } else msg = 'No more weights to remove.'; draw(); }, 'pri');
    L.btn(row, `÷ both sides`, () => { if (b === 0 && a > 1){ c /= a; msg = `Divided both sides by ${a}.`; a = 1; } else msg = b ? 'Remove the weights first.' : 'Already one x!'; draw(); });
    L.btn(row, '😈 − 1 from left only', () => { if (b > 0){ tilt = -1; b--; msg = '⚠️ Not balanced! You must do the same to both sides.'; draw(); setTimeout(() => { b++; tilt = 0; msg = 'Undone. Always keep it balanced.'; draw(); }, 1600); } });
    L.btn(row, '🎲 New', fresh);
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const t = tilt * .12, cx = 180, cy = 120;
      D.line(ctx, [[cx, 200], [cx, cy]], '#475569', 6); ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.moveTo(cx - 30, 205); ctx.lineTo(cx + 30, 205); ctx.lineTo(cx, 180); ctx.fill();
      const lx = cx - 120 * Math.cos(t), ly = cy - 120 * Math.sin(t) * -1, rx = cx + 120 * Math.cos(t), ry = cy + 120 * Math.sin(t) * -1;
      D.line(ctx, [[lx, ly], [rx, ry]], '#1E293B', 5);
      const pan = (px, py, items) => { D.line(ctx, [[px - 50, py + 30], [px, py], [px + 50, py + 30]], '#94A3B8', 1.5); D.rrect(ctx, px - 60, py + 30, 120, 8, 4, '#64748B');
        items.forEach((it, i) => { const col = i % 5, rw = i / 5 | 0, X = px - 52 + col * 21, Y = py + 8 - rw * 21; it === 'x' ? (D.rrect(ctx, X, Y, 19, 19, 4, L.css()), D.text(ctx, 'x', X + 9.5, Y + 10, {color:'#fff', size:13})) : (D.circle(ctx, X + 9.5, Y + 10, 8, '#F59E0B', '#92400E', 1.5), D.text(ctx, '1', X + 9.5, Y + 10.5, {size:9})); }); };
      pan(lx, ly - 40, [...Array(a).fill('x'), ...Array(b).fill(1)]); pan(rx, ry - 40, Array(Math.min(c, 30)).fill(1));
      out.innerHTML = `<span class="eq">${a > 1 ? a : ''}x${b ? ' + ' + b : ''} = ${fmt(c)}</span> &nbsp; ${a === 1 && b === 0 ? `🎉 <b>x = ${fmt(c)}</b> — check: ${a}×${fmt(c)} = ${fmt(c)} ✔` : ''}<br><small>${msg}</small>`;
    }
    fresh();
  }});

LAB.sim({id:'powers', title:'Squares, cubes & powers', badge:'🧪 Powers sandbox', rule:{cls:[7, 9], subj:['Maths'], re:/Square and A Cube|Power Play|Exponents|Squares/},
  intro:'A square number makes a square of dots, a cube number makes a cube of blocks, and doubling again and again grows unbelievably fast.',
  build(el, L){
    let n = 4, mode = 'sq';
    const cv = L.canvas(340, 250), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), [['sq', '⬛ n² square'], ['cube', '🧊 n³ cube'], ['dbl', '📄 2ⁿ doubling']], 'sq', v => { mode = v; draw(); });
    L.slider(ctl, 'n', 1, 12, 1, n, v => { n = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const col = L.css();
      if (mode === 'sq'){ const s = Math.min(220 / n, 30), ox = 170 - s * n / 2, oy = 125 - s * n / 2; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D.rrect(ctx, ox + j * s + 1, oy + i * s + 1, s - 2, s - 2, 3, (i === n - 1 || j === n - 1) ? '#F59E0B' : col);
        out.innerHTML = `<span class="big">${n}² = ${n * n}</span><br><small>🟧 The orange L adds the next odd number: ${n * n} − ${(n - 1) * (n - 1)} = ${2 * n - 1}. Squares are sums of odd numbers: ${Array.from({length:n}, (_, i) => 2 * i + 1).join(' + ')}. √${n * n} = ${n}.</small>`; }
      else if (mode === 'cube'){ const k = Math.min(n, 7), s = Math.min(26, 150 / k), ox = 170, oy = 200;
        const iso = (x, y, z) => [ox + (x - y) * s * .87, oy - z * s + (x + y) * s * .5 - k * s * .5];
        for (let z = 0; z < k; z++) for (let y = k - 1; y >= 0; y--) for (let x = k - 1; x >= 0; x--){ if (x && y && z < k - 1 && x < k - 1 && y < k - 1) continue;
          const P = (dx, dy, dz) => iso(x + dx, y + dy, z + dz), f = (pts, c) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#0003'; ctx.lineWidth = .8; ctx.stroke(); };
          f([P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)], D.shade(col.length === 7 ? col : '#6366F1', .35)); f([P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)], col.length === 7 ? col : '#6366F1'); f([P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)], D.shade(col.length === 7 ? col : '#6366F1', -.3)); }
        out.innerHTML = `<span class="big">${n}³ = ${n ** 3}</span>${n > 7 ? ' <small>(drawing shows 7³)</small>' : ''}<br><small>${n} layers of ${n} × ${n}. ∛${n ** 3} = ${n}. Hardy–Ramanujan: 1729 = 1³ + 12³ = 9³ + 10³.</small>`; }
      else { const v = 2 ** n; const k = Math.min(v, 256), s = Math.max(4, Math.min(22, 300 / Math.sqrt(k) - 1)), per = Math.floor(320 / (s + 1));
        for (let i = 0; i < k; i++) D.rrect(ctx, 10 + (i % per) * (s + 1), 10 + (i / per | 0) * (s + 1), s, s, 2, col);
        out.innerHTML = `<span class="big">2<sup>${n}</sup> = ${v.toLocaleString('en-IN')}</span><br><small>Fold a paper ${n} times → ${v} layers. 2¹⁰ = 1024 ≈ a thousand · 2³⁰ ≈ a billion! a<sup>m</sup> × a<sup>n</sup> = a<sup>m+n</sup>.</small>`; }
    }
  }});

LAB.sim({id:'circle', title:'Unroll the circle', badge:'🎞️ Animated proof', rule:{cls:[6, 10], subj:['Maths'], re:/Circle|Perimeter and Area|Mensuration/},
  intro:'Roll a circle along a line: one turn covers a bit more than three diameters. That is pi. Cut a circle into slices and it rearranges into a rectangle of area pi r squared.',
  build(el, L){
    let r = 30, mode = 'roll', t = 0, n = 12, play = true;
    const cv = L.canvas(360, 220), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), [['roll', '⭕ Circumference (roll)'], ['area', '🍕 Area (slices → rectangle)']], 'roll', v => { mode = v; t = 0; play = true; });
    L.slider(ctl, 'Radius', 15, 45, 1, r, v => { r = v; t = 0; }); L.slider(ctl, 'Slices', 4, 32, 2, n, v => n = v);
    L.btn(L.add('<div class="row"></div>'), '↻ Replay', () => { t = 0; play = true; }, 'pri');
    L.loop(dt => {
      if (play){ t = Math.min(1, t + dt * .3); }
      const ctx = cv.ctx; D.clear(cv, '#fff'); const col = L.css();
      if (mode === 'roll'){ const C = TAU * r, x0 = 20, y0 = 170, x = x0 + C * t;
        D.line(ctx, [[x0, y0], [x0 + C, y0]], '#E2E8F0', 4); D.line(ctx, [[x0, y0], [x, y0]], col, 5);
        for (let k = 1; k <= 3; k++) { D.line(ctx, [[x0 + 2 * r * k, y0 + 8], [x0 + 2 * r * k, y0 + 18]], '#64748B', 2); D.text(ctx, k + 'd', x0 + 2 * r * k, y0 + 28, {size:11, color:'#64748B'}); }
        const ang = t * TAU; D.circle(ctx, x, y0 - r, r, '#fff', '#334155', 2.5); ctx.save(); ctx.translate(x, y0 - r); ctx.rotate(ang); ctx.beginPath(); ctx.arc(0, 0, r, Math.PI / 2, Math.PI / 2 + TAU * (1 - t)); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.stroke(); D.line(ctx, [[0, 0], [0, r]], '#EF4444', 2); ctx.restore();
        out.innerHTML = `Circumference = 2πr = 2 × 3.14 × ${r} = <b>${fmt(C, 1)}</b> · diameter ${2 * r}<br><small>C ÷ d = <b>${fmt(Math.PI, 4)}…</b> for every circle — that ratio is π (≈ 22/7).</small>`; }
      else { const cx = 80, cy = 100, e = t * t * (3 - 2 * t), w = Math.PI * r;
        for (let i = 0; i < n; i++){ const a0 = i * TAU / n - Math.PI / 2, mid = a0 + Math.PI / n;
          const tx = 170 + (i / 2 | 0) * (w * 2 / n) + (i % 2 ? w / n : 0) - w / 2 + 40, ty = i % 2 ? 140 - r : 140, rotT = i % 2 ? Math.PI / 2 : -Math.PI / 2;
          const X = cx + (tx - cx) * e, Y = cy + (ty - cy) * e, R0 = mid, R1 = rotT, rot = R0 + (R1 - R0) * e;
          ctx.save(); ctx.translate(X, Y); ctx.rotate(rot - mid); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a0, a0 + TAU / n); ctx.closePath(); ctx.fillStyle = i % 2 ? col : D.shade(col.length === 7 ? col : '#6366F1', .4); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); }
        out.innerHTML = `Area = πr² = 3.14 × ${r}² = <b>${fmt(Math.PI * r * r, 1)}</b><br><small>The slices make a near-rectangle: length = half the circumference (πr), height = r → area πr × r. More slices → straighter edges.</small>`; }
    });
  }});

LAB.sim({id:'identity', title:'Algebra identities as areas', badge:'🧪 Area model', rule:{cls:[8, 9], subj:['Maths'], re:/Identities|Distribute|Multiply|Algebraic/},
  intro:'A square of side a plus b splits into a squared, b squared and two rectangles a b. That is why a plus b, all squared, equals a squared plus two a b plus b squared.',
  build(el, L){
    let a = 5, b = 3, mode = 'sq';
    const cv = L.canvas(320, 260), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), [['sq', '(a + b)²'], ['dif', '(a + b)(a − b)']], 'sq', v => { mode = v; draw(); });
    L.slider(ctl, 'a', 2, 9, 1, a, v => { a = v; if (b >= a) b = a - 1; draw(); }); L.slider(ctl, 'b', 1, 8, 1, b, v => { b = Math.min(v, a - 1); draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const s = 200 / (a + b), ox = 60, oy = 30;
      const box = (x, y, w, h, col, t) => { D.rrect(ctx, ox + x * s, oy + y * s, w * s, h * s, 0, col, '#fff', 2); if (w * s > 26 && h * s > 18) D.text(ctx, t, ox + (x + w / 2) * s, oy + (y + h / 2) * s, {size:13, color:'#1E293B'}); };
      if (mode === 'sq'){ box(0, 0, a, a, '#93C5FD', `a² = ${a * a}`); box(a, 0, b, a, '#FDE68A', `ab`); box(0, a, a, b, '#FDE68A', `ab = ${a * b}`); box(a, a, b, b, '#FCA5A5', `b²`);
        out.innerHTML = `<span class="eq">(a + b)² = a² + 2ab + b²</span><br>(${a} + ${b})² = ${a * a} + ${2 * a * b} + ${b * b} = <b>${(a + b) ** 2}</b>`; }
      else { box(0, 0, a, a - b, '#93C5FD', `a(a−b)`); box(a, 0, b, a - b, '#86EFAC', `b(a−b)`); box(0, a - b, a, b, '#F1F5F9', 'cut away'); box(a - b, a - b, b, b, '#FCA5A5', 'b²');
        out.innerHTML = `<span class="eq">(a + b)(a − b) = a² − b²</span><br>(${a + b})(${a - b}) = ${a * a} − ${b * b} = <b>${a * a - b * b}</b><br><small>The green strip moves beside the blue one to make a rectangle (a+b) by (a−b).</small>`; }
    }
  }});

LAB.sim({id:'quadri', title:'Quadrilateral shape-shifter', badge:'🧪 Geometry sandbox', rule:{cls:[8, 9], subj:['Maths'], re:/Quadrilateral/},
  intro:'Drag the corners. The shape tells you its family: trapezium, parallelogram, rhombus, rectangle or square. The angles always add to 360 degrees.',
  build(el, L){
    let P = [[80, 60], [260, 60], [260, 190], [80, 190]], g = -1;
    const cv = L.canvas(340, 250), out = L.out(), row = L.add('<div class="row"></div>');
    const PRE = {Square:[[100, 50], [230, 50], [230, 180], [100, 180]], Rectangle:[[60, 70], [280, 70], [280, 180], [60, 180]], Rhombus:[[170, 30], [270, 120], [170, 210], [70, 120]], Parallelogram:[[110, 60], [290, 60], [230, 190], [50, 190]], Trapezium:[[120, 60], [220, 60], [290, 190], [50, 190]], Kite:[[170, 30], [250, 100], [170, 220], [90, 100]]};
    Object.keys(PRE).forEach(k => L.btn(row, k, () => { P = PRE[k].map(p => p.slice()); draw(); }));
    cv.drag((x, y) => { g = P.findIndex(p => Math.hypot(p[0] - x, p[1] - y) < 30); }, (x, y) => { if (g >= 0){ P[g] = [clamp(Math.round(x / 10) * 10, 10, 330), clamp(Math.round(y / 10) * 10, 10, 240)]; draw(); } });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fillStyle = L.css() + '33'; ctx.fill(); ctx.strokeStyle = L.css(); ctx.lineWidth = 3; ctx.stroke();
      const v = i => [P[(i + 1) % 4][0] - P[i][0], P[(i + 1) % 4][1] - P[i][1]], len = i => Math.hypot(...v(i));
      const par = (i, j) => Math.abs(v(i)[0] * v(j)[1] - v(i)[1] * v(j)[0]) < 1e-6 * len(i) * len(j) + 1;
      const ang = i => { const a = [P[(i + 3) % 4][0] - P[i][0], P[(i + 3) % 4][1] - P[i][1]], b = v(i); return deg(Math.acos(clamp((a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b)), -1, 1))); };
      const A = [0, 1, 2, 3].map(ang), S = [0, 1, 2, 3].map(len), eq = (x, y) => Math.abs(x - y) < 2;
      P.forEach((p, i) => { D.circle(ctx, p[0], p[1], 9, '#fff', L.css(), 3); D.text(ctx, Math.round(A[i]) + '°', p[0] + (p[0] < 170 ? -26 : 26), p[1] + (p[1] < 125 ? -12 : 14), {size:12}); });
      const p1 = par(0, 2), p2 = par(1, 3), right = A.every(a => Math.abs(a - 90) < 1.5), allEq = S.every(s => eq(s, S[0]));
      const type = p1 && p2 ? (right ? (allEq ? 'Square' : 'Rectangle') : allEq ? 'Rhombus' : 'Parallelogram') : (p1 || p2) ? 'Trapezium' : (eq(S[0], S[3]) && eq(S[1], S[2])) || (eq(S[0], S[1]) && eq(S[2], S[3])) ? 'Kite' : 'Quadrilateral';
      out.innerHTML = `<b>${type}</b> · angle sum = ${A.map(a => Math.round(a)).join(' + ')} = <b>${Math.round(A.reduce((x, y) => x + y, 0))}°</b><br><small>${p1 && p2 ? 'Both pairs of opposite sides parallel.' : p1 || p2 ? 'Exactly one pair of parallel sides.' : 'No parallel sides.'} Every square is a rectangle and a rhombus; every rectangle is a parallelogram.</small>`;
    }
    draw();
  }});

LAB.sim({id:'interest', title:'Simple vs compound interest', badge:'🧪 Money growth', rule:{cls:[7, 12], subj:['Maths', 'Social Science', 'Economics'], re:/Interest|Percent|Comparing Quantities|Banks and the Magic|Personal Finances|Money and Credit|Proportional/},
  intro:'Simple interest grows by the same amount every year. Compound interest earns interest on interest, so it grows faster and faster.',
  build(el, L){
    let P = 10000, R = 10, T = 10;
    const cv = L.canvas(360, 230), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Principal ₹', 1000, 100000, 1000, P, v => { P = v; draw(); }, v => inr(v)); L.slider(ctl, 'Rate % per year', 1, 20, .5, R, v => { R = v; draw(); }); L.slider(ctl, 'Years', 1, 25, 1, T, v => { T = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const ci = y => P * Math.pow(1 + R / 100, y), si = y => P * (1 + R * y / 100), mx = ci(T);
      const bw = 320 / T;
      for (let y = 1; y <= T; y++){ const x = 30 + (y - 1) * bw; const h1 = si(y) / mx * 180, h2 = ci(y) / mx * 180; D.rrect(ctx, x + 2, 205 - h2, bw / 2 - 2, h2, 3, '#10B981'); D.rrect(ctx, x + bw / 2, 205 - h1, bw / 2 - 2, h1, 3, '#60A5FA'); if (T <= 12 || y % 5 === 0) D.text(ctx, String(y), x + bw / 2, 215, {size:9, color:'#64748B'}); }
      D.line(ctx, [[28, 205], [350, 205]], '#334155', 1.5);
      const A1 = si(T), A2 = ci(T);
      out.innerHTML = `<span style="color:#2563EB">■ Simple</span>: SI = PRT/100 = <b>${inr(A1 - P)}</b>, amount <b>${inr(A1)}</b><br><span style="color:#059669">■ Compound</span>: A = P(1 + R/100)ᵀ = <b>${inr(A2)}</b>, interest <b>${inr(A2 - P)}</b><br><small>Extra from compounding: <b>${inr(A2 - A1)}</b>. Rule of 72: money doubles in about 72 ÷ ${R} ≈ ${fmt(72 / R, 1)} years.</small>`;
    }
  }});

LAB.sim({id:'euclid', title:"Euclid's HCF with squares", badge:'🎞️ Animated algorithm', rule:{cls:[6, 10], subj:['Maths'], re:/Algorithm|Real Numbers|Common Ground|HCF|Prime Time/},
  intro:'Fill a rectangle with the biggest squares possible, then repeat on what is left. The last square that fits exactly is the highest common factor.',
  build(el, L){
    let A = 24, B = 18, steps = [], shown = 0;
    const cv = L.canvas(340, 250), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'a', 2, 60, 1, A, v => { A = v; plan(); }); L.slider(ctl, 'b', 2, 60, 1, B, v => { B = v; plan(); });
    L.btn(L.add('<div class="row"></div>'), '▶ Run the algorithm', async () => { for (shown = 0; shown <= steps.length; shown++){ draw(); await sleep(450); } shown = steps.length; }, 'pri');
    function plan(){ steps = []; let x = 0, y = 0, w = Math.max(A, B), h = Math.min(A, B); const log = [];
      while (w > 0 && h > 0){ const q = Math.floor(w / h); for (let k = 0; k < q; k++) steps.push(w >= h && (steps.length % 1 === 0) ? [x, y, h, w, k] : 0); log.push(`${w} = ${q} × ${h} + ${w % h}`); const r = w % h; w = h; h = r; }
      plan.log = log; shown = 0; build(); draw(); }
    let sq = [];
    function build(){ sq = []; let x = 0, y = 0, w = Math.max(A, B), h = Math.min(A, B), horiz = true;
      while (w > 0 && h > 0){ const q = Math.floor(w / h); for (let k = 0; k < q; k++) sq.push(horiz ? [x + k * h, y, h] : [x, y + k * h, h]); if (horiz) x += q * h; else y += q * h; const r = w % h; w = h; h = r; horiz = !horiz; }
      steps = sq; }
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const W = Math.max(A, B), H = Math.min(A, B), s = Math.min(300 / W, 200 / H), ox = 20, oy = 20;
      D.rrect(ctx, ox, oy, W * s, H * s, 0, '#F8FAFC', '#334155', 2);
      const COLS = ['#93C5FD', '#FDE68A', '#86EFAC', '#FCA5A5', '#C4B5FD', '#FDBA74'];
      const sizes = [...new Set(sq.map(q => q[2]))];
      sq.slice(0, shown).forEach(([x, y, z]) => D.rrect(ctx, ox + x * s + 1, oy + y * s + 1, z * s - 2, z * s - 2, 2, COLS[sizes.indexOf(z) % 6]));
      const h = gcd(A, B);
      out.innerHTML = `${(plan.log || []).map(l => `<span class="eq">${l}</span>`).join(' ')}<br>HCF(${A}, ${B}) = <b>${h}</b> · LCM = a×b ÷ HCF = <b>${A * B / h}</b>${h === 1 ? ' · co-prime!' : ''}`;
    }
    plan();
  }});

LAB.sim({id:'functions', title:'Arrow diagram: is it a function?', badge:'🧪 Mapping sandbox', rule:{cls:[11, 12], subj:['Maths'], re:/Relations and Functions/},
  intro:'Tap an element in A, then one in B, to draw an arrow. A function sends every element of A to exactly one element of B.',
  build(el, L){
    const A = ['1', '2', '3', '4'], B = ['a', 'b', 'c', 'd']; let map = {0:0, 1:1, 2:2, 3:3}, pick = null;
    const cv = L.canvas(320, 230), out = L.out(), row = L.add('<div class="row"></div>');
    const PRE = {'One-one & onto':{0:0, 1:1, 2:2, 3:3}, 'Many-one':{0:0, 1:0, 2:1, 3:2}, 'Constant':{0:2, 1:2, 2:2, 3:2}, 'Not a function':{0:0, 1:1}};
    Object.keys(PRE).forEach(k => L.btn(row, k, () => { map = {...PRE[k]}; pick = null; draw(); }));
    const pa = i => [80, 40 + i * 50], pb = i => [240, 40 + i * 50];
    cv.drag((x, y) => { const ia = A.findIndex((_, i) => Math.hypot(...[pa(i)[0] - x, pa(i)[1] - y]) < 24), ib = B.findIndex((_, i) => Math.hypot(...[pb(i)[0] - x, pb(i)[1] - y]) < 24);
      if (ia >= 0){ pick = ia; } else if (ib >= 0 && pick != null){ map[pick] = ib; pick = null; } draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      ctx.beginPath(); ctx.ellipse(80, 115, 45, 105, 0, 0, TAU); ctx.ellipse(240, 115, 45, 105, 0, 0, TAU); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2; ctx.stroke();
      Object.entries(map).forEach(([i, j]) => D.arrow(ctx, pa(+i)[0] + 16, pa(+i)[1], pb(j)[0] - 16, pb(j)[1], L.css(), 2.5, 9));
      A.forEach((a, i) => { D.circle(ctx, ...pa(i), 15, pick === i ? '#FACC15' : '#EFF6FF', '#2563EB', 2); D.text(ctx, a, ...pa(i), {size:14}); });
      B.forEach((b, i) => { D.circle(ctx, ...pb(i), 15, '#FEF2F2', '#DC2626', 2); D.text(ctx, b, ...pb(i), {size:14}); });
      D.text(ctx, 'A (domain)', 80, 224, {size:11, color:'#64748B'}); D.text(ctx, 'B (co-domain)', 240, 224, {size:11, color:'#64748B'});
      const imgs = Object.values(map), isF = A.every((_, i) => i in map), one = new Set(imgs).size === imgs.length, onto = B.every((_, j) => imgs.includes(j));
      out.innerHTML = isF ? `✅ <b>Function</b> · ${one ? 'one-one' : 'many-one'} · ${onto ? 'onto' : 'into'}${one && onto ? ' → <b>bijective</b> (has an inverse!)' : ''}<br><small>Range = {${[...new Set(imgs)].sort().map(j => B[j]).join(', ')}}</small>` : `❌ <b>Not a function</b> — some element of A has no arrow. <small>Tap it, then tap its partner in B.</small>`;
    }
    draw();
  }});

LAB.sim({id:'slopefield', title:'Slope field explorer', badge:'🧪 Differential equations', rule:{cls:[12, 12], subj:['Maths'], re:/Differential Equations/},
  intro:'Each little line shows the slope dy by dx at that point. Tap anywhere to draw the solution curve passing through it.',
  build(el, L){
    const FN = {'x':(x, y) => x, 'y':(x, y) => y, '−x/y':(x, y) => -x / y, 'x + y':(x, y) => x + y, 'sin x':(x) => Math.sin(x)};
    const SOL = {'x':'y = x²/2 + C', 'y':'y = Ceˣ', '−x/y':'x² + y² = C (circles)', 'x + y':'y = Ceˣ − x − 1', 'sin x':'y = −cos x + C'};
    let f = 'x', curves = [];
    const cv = L.canvas(320, 320), out = L.out(); let A;
    L.seg(L.add('<div></div>'), Object.keys(FN).map(k => [k, 'dy/dx = ' + k]), 'x', v => { f = v; curves = []; draw(); });
    cv.drag((px, py) => { curves.push([A.ix(px), A.iy(py)]); draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); A = D.axes(cv, [-4, 4], [-4, 4], {step:1});
      for (let x = -3.75; x < 4; x += .5) for (let y = -3.75; y < 4; y += .5){ const m = FN[f](x, y); if (!isFinite(m)) continue; const a = Math.atan(m), d = .18; D.line(ctx, [[A.X(x - d * Math.cos(a)), A.Y(y - d * Math.sin(a))], [A.X(x + d * Math.cos(a)), A.Y(y + d * Math.sin(a))]], '#94A3B8', 1.5); }
      curves.forEach(([x0, y0]) => [1, -1].forEach(dir => { let x = x0, y = y0; ctx.strokeStyle = L.css(); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(A.X(x), A.Y(y));
        for (let i = 0; i < 600; i++){ const m = FN[f](x, y); if (!isFinite(m)) break; const h = .02 * dir / Math.sqrt(1 + m * m); x += h; y += m * h; if (Math.abs(x) > 4.5 || Math.abs(y) > 4.5) break; ctx.lineTo(A.X(x), A.Y(y)); } ctx.stroke(); }));
      curves.forEach(([x, y]) => D.circle(ctx, A.X(x), A.Y(y), 4, '#EF4444'));
      out.innerHTML = `<span class="eq">dy/dx = ${f}</span> → general solution <b>${SOL[f]}</b><br><small>Each tap picks a different constant C — one particular solution through that point.</small>`;
    }
    draw();
  }});

LAB.sim({id:'ruler', title:'Measure with a ruler', badge:'🧪 Measuring sandbox', rule:{cls:[2, 6], subj:['Maths', 'Science'], re:/Measurement/},
  intro:'Drag the object onto the ruler. Read where it starts and where it ends. Length is the difference.',
  build(el, L){
    const OBJ = {pencil:['✏️ Pencil', 12.5, '#F59E0B'], eraser:['🧽 Eraser', 4, '#F472B6'], key:['🔑 Key', 6.2, '#94A3B8'], leaf:['🍃 Leaf', 8.7, '#22C55E'], crayon:['🖍️ Crayon', 9, '#EF4444']};
    let o = 'pencil', x = 1.5;
    const cv = L.canvas(360, 170), out = L.out();
    L.seg(L.add('<div></div>'), Object.entries(OBJ).map(([k, v]) => [k, v[0]]), 'pencil', v => { o = v; x = 1.5; draw(); });
    const S = 22, ox = 15;
    let grab = null; cv.drag((px) => { grab = px - (ox + x * S); }, (px) => { x = clamp(Math.round(((px - grab) - ox) / S * 10) / 10, 0, 15 - OBJ[o][1]); draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const [n, len, col] = OBJ[o];
      D.rrect(ctx, ox - 6, 90, 15 * S + 12, 60, 6, '#FEF3C7', '#CA8A04', 2);
      for (let mm = 0; mm <= 150; mm++){ const X = ox + mm / 10 * S, h = mm % 10 === 0 ? 18 : mm % 5 === 0 ? 12 : 7; D.line(ctx, [[X, 90], [X, 90 + h]], '#78350F', mm % 10 ? .8 : 1.5); if (mm % 10 === 0) D.text(ctx, String(mm / 10), X, 120, {size:11, color:'#78350F'}); }
      D.text(ctx, 'cm', ox + 15 * S - 8, 140, {size:10, color:'#78350F'});
      D.rrect(ctx, ox + x * S, 50, len * S, 26, 10, col, '#1E293B', 1.5); D.text(ctx, n.split(' ')[0], ox + x * S + 14, 63, {size:16});
      D.line(ctx, [[ox + x * S, 76], [ox + x * S, 92]], '#DC2626', 1.5, [3, 2]); D.line(ctx, [[ox + (x + len) * S, 76], [ox + (x + len) * S, 92]], '#DC2626', 1.5, [3, 2]);
      out.innerHTML = `Starts at <b>${fmt(x, 1)} cm</b>, ends at <b>${fmt(x + len, 1)} cm</b> → length = ${fmt(x + len, 1)} − ${fmt(x, 1)} = <b>${len} cm</b> = ${len * 10} mm<br><small>Tip: start at 0 to make it easy, and look straight down at the mark (not from the side).</small>`;
    }
    draw();
  }});

LAB.sim({id:'vernier', title:'Vernier calipers', badge:'🧪 Measuring instrument', rule:{cls:[9, 11], subj:['Science', 'Physics'], re:/Units and Measurements|Measurement|Exploration: Entering/},
  intro:'Slide the jaw. Read the main scale just before the vernier zero, then find the vernier line that matches a main-scale line.',
  build(el, L){
    let d = 23.4;
    const cv = L.canvas(380, 170), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Opening (move the jaw)', 0, 60, .1, d, v => { d = v; draw(); }, v => '');
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const s = 5.6, ox = 20, y0 = 70, X = mm => ox + mm * s;
      D.rrect(ctx, 6, y0 - 34, 370, 34, 4, '#E2E8F0', '#475569', 1.5);
      for (let mm = 0; mm <= 64; mm++){ const h = mm % 10 === 0 ? 16 : mm % 5 === 0 ? 11 : 7; D.line(ctx, [[X(mm), y0], [X(mm), y0 - h]], '#1E293B', 1); if (mm % 10 === 0) D.text(ctx, String(mm / 10), X(mm), y0 - 24, {size:10}); }
      D.rrect(ctx, X(d) - 2, y0, 10 * .9 * s + 10, 34, 4, '#BFDBFE', '#1D4ED8', 1.5);
      for (let k = 0; k <= 10; k++){ const vx = X(d) + k * .9 * s; const match = Math.abs(((d + k * .9) % 1 + 1) % 1) < .05 || Math.abs(((d + k * .9) % 1 + 1) % 1 - 1) < .05; D.line(ctx, [[vx, y0], [vx, y0 + (k % 5 ? 9 : 14)]], match ? '#DC2626' : '#1D4ED8', match ? 2.5 : 1); if (k % 5 === 0) D.text(ctx, String(k), vx, y0 + 24, {size:9, color:'#1D4ED8'}); }
      D.rrect(ctx, X(0) - 14, y0 - 34, 14, 110, 2, '#64748B'); D.rrect(ctx, X(d), y0 + 34, 14, 50, 2, '#3B82F6');
      ctx.fillStyle = '#FDE68A'; ctx.fillRect(X(0), y0 + 50, d * s, 26); D.text(ctx, 'object', X(d / 2), y0 + 63, {size:10});
      const msr = Math.floor(d + 1e-9), vc = Math.round((d - msr) * 10) % 10;
      out.innerHTML = `Main scale reading = <b>${msr} mm</b> · matching vernier line = <b>${vc}</b> (🔴) · least count = 1 MSD − 1 VSD = 1 − 0.9 = <b>0.1 mm</b><br>Reading = ${msr} + ${vc} × 0.1 = <b>${fmt(msr + vc / 10, 1)} mm = ${fmt((msr + vc / 10) / 10, 2)} cm</b>`;
    }
    draw();
  }});

/* =====================================================================
   SCIENCE
   ===================================================================== */
LAB.sim({id:'separate', title:'Separation methods lab', badge:'🎞️ Animated methods', rule:{cls:[6, 9], subj:['Science'], re:/Separation|Mixtures/},
  intro:'Pick a mixture. Each mixture needs the right method, chosen from the difference between its parts: size, weight, magnetism or boiling point.',
  build(el, L, ch){
    const M = {
      sieve:['🪨 Pebbles + flour', 'Sieving', 'Small flour particles pass through the holes; pebbles stay on top.'],
      winnow:['🌾 Grain + husk', 'Winnowing', 'Wind blows the light husk away; heavy grains fall straight down.'],
      magnet:['🧲 Iron filings + sand', 'Magnetic separation', 'Iron is attracted to the magnet; sand is not.'],
      filter:['🏖️ Sand + water', 'Filtration', 'Water passes through filter paper; sand stays behind (residue).'],
      evap:['🧂 Salt + water', 'Evaporation', 'Water turns to vapour on heating; salt crystals are left behind.'],
      chrom:['🖊️ Ink colours', 'Chromatography', 'Colours travel up the paper at different speeds and separate.'],
      distil:['🍶 Alcohol + water', 'Distillation', 'The liquid with the lower boiling point evaporates first and is condensed.']
    };
    const keys = Object.keys(M).filter(k => ch.cls >= 9 || !['chrom', 'distil'].includes(k));
    let k = 'sieve', t = 0, run = false, pts = [];
    const cv = L.canvas(340, 230), out = L.out();
    L.seg(L.add('<div></div>'), keys.map(x => [x, M[x][0]]), 'sieve', v => { k = v; t = 0; run = false; seed(); });
    L.btn(L.add('<div class="row"></div>'), '▶ Separate!', () => { t = 0; run = true; seed(); }, 'pri');
    function seed(){ pts = Array.from({length:60}, (_, i) => ({x:120 + Math.random() * 100, y:40 + Math.random() * 40, a:i % 3 === 0, r:Math.random()})); out.innerHTML = `<b>${M[k][0]}</b> → method: <b>${M[k][1]}</b><br><small>${M[k][2]}</small>`; }
    L.loop(dt => {
      if (run) t = Math.min(1, t + dt * .25);
      const ctx = cv.ctx; D.clear(cv, '#fff'); const e = t;
      if (k === 'sieve'){ D.rrect(ctx, 100, 100, 140, 10, 3, '#94A3B8'); for (let x = 104; x < 240; x += 8) D.line(ctx, [[x, 100], [x, 110]], '#fff', 2); D.rrect(ctx, 110, 180, 120, 40, 6, '#E2E8F0');
        pts.forEach(p => { if (p.a) D.circle(ctx, p.x, Math.min(94, p.y + e * 60), 7, '#78716C'); else D.circle(ctx, p.x, p.y + e * (190 - p.y) * (p.r < e * 1.4 ? 1 : 0), 2.5, '#FDE68A', '#CA8A04', .6); }); }
      else if (k === 'winnow'){ D.text(ctx, '💨', 40, 120, {size:30}); pts.forEach(p => { const y = p.y + e * 150; if (p.a) D.text(ctx, '〰', p.x + e * 160 * (1 - p.r * .4), p.y + e * 90, {size:12, color:'#CA8A04'}); else D.circle(ctx, p.x, Math.min(205, y), 4, '#D97706'); }); D.text(ctx, 'grain', 170, 222, {size:11}); D.text(ctx, 'husk →', 300, 140, {size:11}); }
      else if (k === 'magnet'){ const my = 30; ctx.fillStyle = '#DC2626'; ctx.fillRect(150, my - 10, 20, 30); ctx.fillStyle = '#2563EB'; ctx.fillRect(170, my - 10, 20, 30); pts.forEach(p => { const y = 180 + p.r * 30; if (p.a) D.line(ctx, [[p.x, y + (my + 26 - y) * e], [p.x + 5, y + (my + 26 - y) * e]], '#334155', 2); else D.circle(ctx, p.x + (p.r - .5) * 20, y, 3, '#FBBF24'); }); }
      else if (k === 'filter'){ ctx.beginPath(); ctx.moveTo(110, 50); ctx.lineTo(230, 50); ctx.lineTo(178, 120); ctx.lineTo(162, 120); ctx.closePath(); ctx.fillStyle = '#F8FAFC'; ctx.fill(); ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.stroke(); D.line(ctx, [[170, 120], [170, 150]], '#475569', 6);
        ctx.fillStyle = '#7DD3FC'; ctx.fillRect(130, 220 - 50 * e, 80, 50 * e); ctx.strokeRect(130, 160, 80, 60); for (let i = 0; i < 25; i++) D.circle(ctx, 150 + (i * 13) % 40, 110 - (i * 7) % 18, 3, '#D97706'); if (run && t < 1) for (let i = 0; i < 3; i++) D.circle(ctx, 170, 125 + ((performance.now() / 6 + i * 13) % 35), 2.5, '#0EA5E9'); D.text(ctx, 'residue', 260, 100, {size:11}); D.text(ctx, 'filtrate', 260, 200, {size:11}); }
      else if (k === 'evap'){ D.text(ctx, '🔥', 170, 215, {size:26}); ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(110, 120); ctx.quadraticCurveTo(170, 200, 230, 120); ctx.stroke(); ctx.fillStyle = '#7DD3FCaa'; ctx.beginPath(); const lv = 125 + e * 40; ctx.moveTo(118, lv - 2); ctx.quadraticCurveTo(170, 190 - e * 6, 222, lv - 2); ctx.closePath(); if (e < .97) ctx.fill();
        for (let i = 0; i < 8; i++) if (run && e < 1) D.text(ctx, '〰', 130 + i * 12, 100 - ((performance.now() / 20 + i * 15) % 60), {size:11, color:'#94A3B8'}); if (e > .5) for (let i = 0; i < 14 * (e - .5) * 2; i++) D.rrect(ctx, 140 + (i * 17) % 60, 160 + (i % 3) * 5, 5, 5, 1, '#fff', '#64748B', 1); }
      else if (k === 'chrom'){ D.rrect(ctx, 150, 20, 40, 190, 2, '#fff', '#CBD5E1', 2); ctx.fillStyle = '#BAE6FD'; ctx.fillRect(130, 195, 80, 20); [['#2563EB', .9], ['#DC2626', .6], ['#FACC15', .35], ['#16A34A', .75]].forEach(([c, sp], i) => D.circle(ctx, 162 + (i % 2) * 16, 185 - e * 150 * sp, 5, c)); D.text(ctx, 'solvent rises ↑', 260, 120, {size:11}); }
      else { D.text(ctx, '🔥', 70, 210, {size:22}); D.circle(ctx, 70, 160, 32, '#E0F2FE', '#475569', 2); ctx.fillStyle = '#7DD3FC'; ctx.fillRect(45, 165, 50, 22 - e * 8); D.line(ctx, [[90, 135], [250, 95]], '#64748B', 10); D.line(ctx, [[90, 135], [250, 95]], '#E0F2FE', 5); D.rrect(ctx, 240, 140, 50, 60, 6, '#fff', '#475569', 2); ctx.fillStyle = '#FDE68A'; ctx.fillRect(242, 198 - 40 * e, 46, 40 * e); if (run && t < 1) D.circle(ctx, 255, 105 + ((performance.now() / 8) % 35), 3, '#F59E0B'); D.text(ctx, 'condenser (cold water)', 170, 90, {size:10, color:'#475569'}); D.text(ctx, 'alcohol (boils at 78°C)', 265, 215, {size:10}); }
    });
    seed();
  }});

const REACT = [
  ['H₂ + O₂ → H₂O', [{H:2}, {O:2}], [{H:2, O:1}], [2, 1, 2]], ['Mg + O₂ → MgO', [{Mg:1}, {O:2}], [{Mg:1, O:1}], [2, 1, 2]],
  ['CH₄ + O₂ → CO₂ + H₂O', [{C:1, H:4}, {O:2}], [{C:1, O:2}, {H:2, O:1}], [1, 2, 1, 2]], ['N₂ + H₂ → NH₃', [{N:2}, {H:2}], [{N:1, H:3}], [1, 3, 2]],
  ['Na + Cl₂ → NaCl', [{Na:1}, {Cl:2}], [{Na:1, Cl:1}], [2, 1, 2]], ['Fe + O₂ → Fe₂O₃', [{Fe:1}, {O:2}], [{Fe:2, O:3}], [4, 3, 2]],
  ['Fe + H₂O → Fe₃O₄ + H₂', [{Fe:1}, {H:2, O:1}], [{Fe:3, O:4}, {H:2}], [3, 4, 1, 4]], ['C₃H₈ + O₂ → CO₂ + H₂O', [{C:3, H:8}, {O:2}], [{C:1, O:2}, {H:2, O:1}], [1, 5, 3, 4]],
  ['KClO₃ → KCl + O₂', [{K:1, Cl:1, O:3}], [{K:1, Cl:1}, {O:2}], [2, 2, 3]], ['Zn + HCl → ZnCl₂ + H₂', [{Zn:1}, {H:1, Cl:1}], [{Zn:1, Cl:2}, {H:2}], [1, 2, 1, 1]]
];
LAB.sim({id:'balanceeq', title:'Balance the chemical equation', badge:'🧪 Equation balancer', rule:{cls:[9, 11], subj:['Science', 'Chemistry'], re:/Chemical Reactions|Redox|Basic Concepts|Atoms and Molecules/},
  intro:'Atoms are never created or destroyed. Change the numbers in front of each substance until every atom count matches on both sides.',
  build(el, L){
    let ri = 0, co = [];
    const box = L.add('<div style="text-align:center"></div>'), tab = L.add('<div></div>'), out = L.out(), row = L.add('<div class="row"></div>');
    L.seg(L.add('<div></div>'), REACT.map((r, i) => [String(i), r[0].split(' → ')[1]]), '0', v => { ri = +v; co = Array(REACT[ri][1].length + REACT[ri][2].length).fill(1); draw(); });
    L.btn(row, '💡 Hint', () => { const r = REACT[ri]; const i = co.findIndex((c, k) => c !== r[3][k]); if (i >= 0){ co[i] = r[3][i]; draw(); } });
    function draw(){
      const r = REACT[ri], names = r[0].split(' → ').flatMap((s, side) => s.split(' + ').map(n => [n, side]));
      box.innerHTML = names.map(([n, side], i) => `${i === r[1].length ? '<b style="font-size:22px"> → </b>' : i ? ' + ' : ''}<span style="display:inline-flex;align-items:center;gap:2px;background:#F8FAFC;border-radius:10px;padding:4px"><button data-i="${i}" data-d="-1" class="sbtn" style="padding:2px 8px">−</button><b style="font-size:22px;color:var(--c);min-width:18px">${co[i] > 1 ? co[i] : ''}</b><b style="font-size:20px">${n}</b><button data-i="${i}" data-d="1" class="sbtn" style="padding:2px 8px">+</button></span>`).join('');
      box.querySelectorAll('button').forEach(b => b.onclick = () => { const i = +b.dataset.i; co[i] = clamp(co[i] + +b.dataset.d, 1, 9); draw(); });
      const cnt = (side, off) => { const t = {}; side.forEach((sp, k) => Object.entries(sp).forEach(([a, n]) => t[a] = (t[a] || 0) + n * co[off + k])); return t; };
      const Lc = cnt(r[1], 0), Rc = cnt(r[2], r[1].length), atoms = [...new Set([...Object.keys(Lc), ...Object.keys(Rc)])];
      const ok = atoms.every(a => Lc[a] === Rc[a]);
      tab.innerHTML = `<table class="mx" style="max-width:360px;margin:auto"><tr class="on"><th>Atom</th><th>Left</th><th>Right</th><th></th></tr>${atoms.map(a => `<tr class="on"><td><b>${a}</b></td><td>${'●'.repeat(Math.min(Lc[a] || 0, 12))} ${Lc[a] || 0}</td><td>${'●'.repeat(Math.min(Rc[a] || 0, 12))} ${Rc[a] || 0}</td><td>${Lc[a] === Rc[a] ? '✅' : '❌'}</td></tr>`).join('')}</table>`;
      out.innerHTML = ok ? `🎉 <b>Balanced!</b> Mass is conserved: same atoms on both sides.` : 'Not balanced yet — fix the ❌ rows. Change only the big numbers in front, never the small ones inside a formula.';
    }
    co = Array(REACT[0][1].length + REACT[0][2].length).fill(1); draw();
  }});

LAB.sim({id:'reactivity', title:'Displacement reactions', badge:'🧪 Virtual chemistry lab', rule:{cls:[7, 10], subj:['Science'], re:/Metals and Non-metals/},
  intro:'A more reactive metal pushes a less reactive metal out of its salt solution. Metals above hydrogen also give hydrogen gas with acid.',
  build(el, L){
    const SER = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', 'H', 'Cu', 'Ag', 'Au'];
    const MET = {Mg:'#CBD5E1', Al:'#E2E8F0', Zn:'#94A3B8', Fe:'#64748B', Pb:'#475569', Cu:'#B45309', Ag:'#E5E7EB', Au:'#EAB308'};
    const SOL = {CuSO4:['CuSO₄ (blue)', 'Cu', '#3B82F6'], FeSO4:['FeSO₄ (pale green)', 'Fe', '#A7F3D0'], ZnSO4:['ZnSO₄ (colourless)', 'Zn', '#F1F5F9'], AgNO3:['AgNO₃ (colourless)', 'Ag', '#F8FAFC'], HCl:['dilute HCl', 'H', '#F8FAFC']};
    let m = 'Zn', s = 'CuSO4', t = 0;
    const cv = L.canvas(340, 220), out = L.out();
    L.seg(L.add('<div><b>Metal:</b> </div>'), Object.keys(MET).map(k => [k, k]), 'Zn', v => { m = v; t = 0; });
    L.seg(L.add('<div><b>Solution:</b> </div>'), Object.entries(SOL).map(([k, v]) => [k, v[0]]), 'CuSO4', v => { s = v; t = 0; });
    L.loop(dt => {
      t = Math.min(1, t + dt * .3); const ctx = cv.ctx; D.clear(cv, '#fff');
      const [nm, sm, col] = SOL[s], react = SER.indexOf(m) < SER.indexOf(sm), e = react ? t : 0;
      ctx.fillStyle = col; ctx.globalAlpha = .7; ctx.fillRect(110, 70, 120, 130); ctx.globalAlpha = 1;
      if (react && s !== 'HCl'){ ctx.fillStyle = m === 'Zn' || m === 'Mg' || m === 'Al' ? '#F1F5F9' : m === 'Fe' ? '#A7F3D0' : '#F1F5F9'; ctx.globalAlpha = e * .8; ctx.fillRect(110, 70, 120, 130); ctx.globalAlpha = 1; }
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(105, 40); ctx.lineTo(110, 40); ctx.lineTo(110, 200); ctx.lineTo(230, 200); ctx.lineTo(230, 40); ctx.lineTo(235, 40); ctx.stroke();
      D.rrect(ctx, 160, 20, 20, 160, 4, MET[m], '#334155', 1.5);
      if (react && s !== 'HCl'){ ctx.fillStyle = SOL[s][1] === 'Cu' ? '#B45309' : SOL[s][1] === 'Ag' ? '#E5E7EB' : '#475569'; ctx.globalAlpha = e; ctx.fillRect(157, 80, 26, 100); ctx.globalAlpha = 1; }
      if (react && s === 'HCl') for (let i = 0; i < 10; i++) D.circle(ctx, 150 + (i * 9) % 40, 190 - ((performance.now() / (8 + i) + i * 20) % 120), 3, '#fff', '#64748B', 1);
      D.text(ctx, m, 170, 12, {size:13});
      const prod = s === 'HCl' ? `${m}Cl₂ + H₂↑` : `${m}${s.replace(/^(Cu|Fe|Zn|Ag)/, '').replace('SO4', 'SO₄').replace('NO3', '(NO₃)')} + ${sm}`;
      out.innerHTML = react ? `✅ <b>Reaction!</b> ${m} is more reactive than ${sm === 'H' ? 'hydrogen' : sm}.<br><span class="eq">${m} + ${nm.split(' ')[0]} → ${prod}</span>${s === 'CuSO4' ? '<br><small>Blue colour fades; a reddish-brown copper coat forms on the metal.</small>' : s === 'HCl' ? '<br><small>Bubbles of hydrogen gas — it burns with a pop!</small>' : ''}` : `❌ <b>No reaction</b> — ${m} is less reactive than ${sm === 'H' ? 'hydrogen' : sm} (or the same metal).`;
      D.text(ctx, 'Reactivity: ' + SER.join(' > '), 170, 214, {size:9, color:'#64748B'});
    });
  }});

LAB.sim({id:'change', title:'Physical or chemical change?', badge:'🎞️ Before → after', rule:{cls:[6, 7], subj:['Science'], re:/Changes Around Us|Changes|Nature's Treasures/},
  intro:'Watch each change happen. If a new substance forms, it is a chemical change. If only shape, size or state changes, it is a physical change.',
  build(el, L){
    const C = [['🧊', '💧', 'Melting ice', 'physical', true, 'Only the state changes (solid → liquid). Freeze it again!'], ['📄', '🔥⬛', 'Burning paper', 'chemical', false, 'Ash, smoke and heat — new substances form.'], ['🔩', '🟫', 'Rusting iron', 'chemical', false, 'Iron + oxygen + water → rust (iron oxide).'], ['🥚', '🍳', 'Cooking an egg', 'chemical', false, 'Proteins change permanently.'], ['🍬', '🥤', 'Dissolving sugar', 'physical', true, 'Evaporate the water to get sugar back.'], ['📄', '✂️📄', 'Cutting paper', 'physical', false, 'Only size and shape change; it is still paper.'], ['🥛', '🍶', 'Milk to curd', 'chemical', false, 'Bacteria make new substances.'], ['🍎', '🟤', 'Cut apple turns brown', 'chemical', false, 'Reacts with oxygen in air.'], ['🕯️', '💧🕯️', 'Wax melting', 'physical', true, 'Melted wax hardens again.'], ['💧', '☁️', 'Boiling water', 'physical', true, 'Steam condenses back to water.']];
    let i = 0;
    const st = L.add('<div class="bigbox" style="min-height:90px;display:flex;align-items:center;justify-content:center;gap:16px"></div>'), out = L.out(), pick = L.add('<div class="grid-btns"></div>');
    C.forEach((c, k) => L.btn(pick, c[0], () => show(k)).title = c[2]);
    function show(k){ i = k; const c = C[k]; st.innerHTML = `<span>${c[0]}</span><span style="font-size:30px;color:var(--mut)">→</span><span style="animation:flyin .7s .4s both">${c[1]}</span>`;
      out.innerHTML = `<b>${c[2]}</b> → <b style="color:${c[3] === 'chemical' ? '#DC2626' : '#2563EB'}">${c[3] === 'chemical' ? '⚗️ Chemical change' : '💧 Physical change'}</b><br>New substance? <b>${c[3] === 'chemical' ? 'Yes' : 'No'}</b> · Easily reversed? <b>${c[4] ? 'Yes' : 'No'}</b><br><small>${c[5]}</small>`;
      L.speak(`${c[2]}. ${c[3]} change.`); }
    show(0);
  }});

LAB.sim({id:'energyramp', title:'Energy skate ramp', badge:'🧪 Energy simulation', rule:{cls:[9, 11], subj:['Science', 'Physics'], re:/Work, Energy|Work and Energy/},
  intro:'At the top the ball has potential energy. As it rolls down, it turns into kinetic energy and back again. Friction turns some into heat.',
  build(el, L){
    let h0 = 4, fric = false, s = null, heat = 0, m = 1;
    const cv = L.canvas(360, 240), ctl = L.controls(), out = L.out(), row = L.add('<div class="row"></div>');
    L.slider(ctl, 'Release height (m)', 1, 5, .5, h0, v => { h0 = v; reset(); }); L.slider(ctl, 'Mass (kg)', 1, 5, 1, m, v => m = v);
    L.btn(row, '🧊 Friction on/off', () => { fric = !fric; reset(); }); L.btn(row, '↺ Release again', reset, 'pri');
    const k = .25, Y = x => k * x * x, X0 = Math.sqrt;
    function reset(){ s = {x:-Math.sqrt(h0 / k), v:0}; heat = 0; }
    reset();
    L.loop(dt => {
      for (let i = 0; i < 6; i++){ const h = dt / 6, sl = 2 * k * s.x, th = Math.atan(sl), a = -9.8 * Math.sin(th) - (fric ? .08 * 9.8 * Math.cos(th) * Math.sign(s.v) : 0); const v0 = s.v; s.v += a * h; s.x += s.v * Math.cos(th) * h; if (fric) heat += .08 * 9.8 * Math.cos(th) * Math.abs(s.v * h) * m; if (fric && Math.abs(s.v) < .05 && Math.abs(s.x) < .1){ s.v = 0; } }
      const ctx = cv.ctx; D.clear(cv, '#F0F9FF'); const sc = 34, cx = 180, cy = 215, P = x => [cx + x * sc, cy - Y(x) * sc];
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = -4.6; x <= 4.6; x += .1) { const p = P(x); x === -4.6 ? ctx.moveTo(...p) : ctx.lineTo(...p); } ctx.stroke();
      const p = P(s.x); D.circle(ctx, p[0], p[1] - 10, 10, L.css(), '#1E293B', 2);
      const PE = m * 9.8 * Y(s.x), KE = .5 * m * s.v * s.v, TOT = m * 9.8 * h0, bar = (x, v, col, n) => { const hh = v / TOT * 130; D.rrect(ctx, x, 150 - hh, 26, hh, 4, col); D.text(ctx, n, x + 13, 160, {size:10}); };
      bar(14, PE, '#2563EB', 'PE'); bar(46, KE, '#16A34A', 'KE'); bar(78, Math.min(heat, TOT), '#EF4444', 'heat');
      out.innerHTML = `PE = mgh = <b>${fmt(PE, 1)} J</b> · KE = ½mv² = <b>${fmt(KE, 1)} J</b>${fric ? ` · heat <b>${fmt(heat, 1)} J</b>` : ''} · total <b>${fmt(PE + KE + (fric ? heat : 0), 1)} J</b><br><small>${fric ? 'Friction converts mechanical energy into heat — the ball stops lower each time.' : 'No friction: PE + KE stays constant — energy is conserved!'} Speed at bottom = √(2gh) = ${fmt(Math.sqrt(2 * 9.8 * h0), 1)} m/s.</small>`;
    });
  }});

LAB.sim({id:'lever', title:'Lever lab', badge:'🧪 Simple machines', rule:{cls:[9, 11], subj:['Science', 'Physics'], re:/Simple Machines|Work, Energy|System of Particles|Rotational/},
  intro:'Load times load arm equals effort times effort arm. A longer effort arm means less effort: that is mechanical advantage.',
  build(el, L){
    let W = 60, la = 1, ea = 3, eff = 20;
    const cv = L.canvas(360, 200), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Load (N)', 10, 100, 5, W, v => { W = v; draw(); }); L.slider(ctl, 'Load arm (m)', .5, 3, .25, la, v => { la = v; draw(); }); L.slider(ctl, 'Effort arm (m)', .5, 3, .25, ea, v => { ea = v; draw(); }); L.slider(ctl, 'Your effort (N)', 0, 200, 5, eff, v => { eff = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const need = W * la / ea, net = eff * ea - W * la, t = clamp(net / 120, -.3, .3), cx = 180, cy = 130, s = 50;
      ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.moveTo(cx - 20, cy + 50); ctx.lineTo(cx + 20, cy + 50); ctx.lineTo(cx, cy); ctx.fill();
      const P = d => [cx + d * s * Math.cos(t), cy + d * s * Math.sin(t)];
      D.line(ctx, [P(-3.2), P(3.2)], '#92400E', 8);
      const lp = P(-la), ep = P(ea); D.rrect(ctx, lp[0] - 18, lp[1] - 34, 36, 30, 6, '#64748B'); D.text(ctx, W + ' N', lp[0], lp[1] - 19, {size:11, color:'#fff'});
      D.arrow(ctx, ep[0], ep[1] - 70, ep[0], ep[1] - 8, '#16A34A', 4, 11); D.text(ctx, eff + ' N', ep[0] + 22, ep[1] - 50, {size:12, color:'#16A34A'});
      out.innerHTML = `Effort needed = load × load arm ÷ effort arm = ${W} × ${la} ÷ ${ea} = <b>${fmt(need, 1)} N</b> · MA = load/effort = <b>${fmt(W / need, 2)}</b><br>${Math.abs(net) < 5 ? '⚖️ <b>Balanced!</b>' : net > 0 ? '⬇ Effort side goes down — load lifts!' : '⬆ Not enough effort — load stays down.'}<br><small>Class I lever (fulcrum in the middle): see-saw, scissors. Class II: nutcracker. Class III: tongs, your forearm.</small>`;
    }
    draw();
  }});

LAB.sim({id:'herd', title:'How vaccines protect everyone', badge:'🧪 Disease spread simulation', rule:{cls:[8, 12], subj:['Science', 'Biology'], re:/Health|Disease|Microbes|Immun/},
  intro:'An infection spreads from person to person. Vaccinated people do not catch it, and when enough people are vaccinated, the infection dies out. That is herd immunity.',
  build(el, L){
    const W = 20, H = 13; let vac = 30, g = [], days = 0, run = false, acc = 0;
    const cv = L.canvas(340, 230), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Vaccinated %', 0, 95, 5, vac, v => { vac = v; reset(); });
    L.btn(L.add('<div class="row"></div>'), '🦠 Start outbreak', () => { reset(); run = true; }, 'pri');
    function reset(){ g = Array.from({length:W * H}, () => ({s:Math.random() * 100 < vac ? 'V' : 'S', d:0})); [37, 130, 200].forEach(i => { if (g[i].s === 'S') g[i].s = 'I'; else g[i] = {s:'I', d:0}; }); days = 0; run = false; draw(); }
    function step(){ const nx = g.map(c => ({...c}));
      g.forEach((c, i) => { if (c.s !== 'I') return; const x = i % W, y = i / W | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) return; const j = Y * W + X; if (g[j].s === 'S' && Math.random() < .45) nx[j].s = 'I'; }); nx[i].d++; if (nx[i].d > 4) nx[i].s = 'R'; });
      g = nx; days++; if (!g.some(c => c.s === 'I')) run = false; draw(); }
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const s = 16;
      g.forEach((c, i) => D.text(ctx, {S:'🙂', I:'🤒', R:'😌', V:'💉'}[c.s], 10 + (i % W) * s + 6, 12 + (i / W | 0) * s + 4, {size:13}));
      const n = k => g.filter(c => c.s === k).length, hit = n('I') + n('R'), sus = W * H - n('V');
      out.innerHTML = `Day <b>${days}</b> · 🤒 sick now <b>${n('I')}</b> · 😌 recovered <b>${n('R')}</b> · 💉 protected <b>${n('V')}</b><br>${!run && days ? `Outbreak over: <b>${Math.round(hit / Math.max(1, sus) * 100)}%</b> of unvaccinated people caught it.` : ''}<br><small>Try 20% vs 70% vaccinated. With enough 💉, the germ can't find new people and fizzles out — even the unvaccinated are protected.</small>`;
    }
    L.loop(dt => { if (run){ acc += dt; if (acc > .35){ acc = 0; step(); } } });
    reset();
  }});

LAB.sim({id:'equil', title:'Reaction rate & equilibrium', badge:'🧪 Reaction simulation', rule:{cls:[11, 12], subj:['Chemistry'], re:/Equilibrium|Kinetics/},
  intro:'A turns into B and B turns back into A. Soon both rates are equal: dynamic equilibrium. Heat it, or add more A, and watch the balance shift.',
  build(el, L){
    let T = 300, N = Array(80).fill('A'), hist = [], t = 0;
    const cv = L.canvas(360, 230), ctl = L.controls(), out = L.out(), row = L.add('<div class="row"></div>');
    L.slider(ctl, 'Temperature (K)', 250, 450, 10, T, v => T = v);
    L.btn(row, '➕ Add 30 A (Le Chatelier)', () => { N = N.concat(Array(30).fill('A')).slice(-140); }); L.btn(row, '↺ Restart', () => { N = Array(80).fill('A'); hist = []; t = 0; }, 'pri');
    const pos = Array.from({length:140}, () => [10 + Math.random() * 150, 10 + Math.random() * 200]);
    L.loop(dt => {
      t += dt; const kf = .5 * Math.exp(-2000 * (1 / T - 1 / 300)), kb = .25 * Math.exp(-4000 * (1 / T - 1 / 300));
      N = N.map(x => x === 'A' ? (Math.random() < kf * dt ? 'B' : 'A') : (Math.random() < kb * dt ? 'A' : 'B'));
      const a = N.filter(x => x === 'A').length, b = N.length - a; hist.push([a, b]); if (hist.length > 300) hist.shift();
      const ctx = cv.ctx; D.clear(cv, '#fff'); ctx.strokeStyle = '#CBD5E1'; ctx.strokeRect(6, 6, 160, 214);
      N.forEach((x, i) => { const p = pos[i]; p[0] = clamp(p[0] + (Math.random() - .5) * T / 60, 12, 160); p[1] = clamp(p[1] + (Math.random() - .5) * T / 60, 12, 214); D.circle(ctx, p[0], p[1], 4.5, x === 'A' ? '#3B82F6' : '#EF4444'); });
      D.line(ctx, [[180, 210], [355, 210]], '#475569', 1.5); D.line(ctx, [[180, 20], [180, 210]], '#475569', 1.5);
      [[0, '#3B82F6'], [1, '#EF4444']].forEach(([k, col]) => { ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); hist.forEach((h, i) => { const x = 180 + i / 300 * 175, y = 210 - h[k] / 140 * 185; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); });
      out.innerHTML = `<span style="color:#3B82F6">● A</span> <b>${a}</b> ⇌ <span style="color:#EF4444">● B</span> <b>${b}</b> · K ≈ [B]/[A] = <b>${fmt(b / Math.max(1, a), 2)}</b> (theory kf/kb = ${fmt(kf / kb, 2)})<br><small>At equilibrium the forward and backward reactions continue at equal rates. Here the backward reaction is endothermic, so heating shifts it towards A. A higher temperature also makes everything faster (rate ↑).</small>`;
    });
  }});

LAB.sim({id:'galvanic', title:'Build a galvanic cell', badge:'🧪 Electrochemistry lab', rule:{cls:[12, 12], subj:['Chemistry'], re:/Electrochemistry/},
  intro:'Two metals in their salt solutions, joined by a wire and a salt bridge, make a battery. Electrons flow from the metal that loses them more easily.',
  build(el, L){
    const E = {Mg:-2.37, Zn:-0.76, Fe:-0.44, Pb:-0.13, Cu:0.34, Ag:0.80};
    let a = 'Zn', c = 'Cu', ph = 0;
    const cv = L.canvas(360, 230), out = L.out();
    L.seg(L.add('<div><b>Left electrode:</b> </div>'), Object.keys(E).map(k => [k, k]), 'Zn', v => a = v);
    L.seg(L.add('<div><b>Right electrode:</b> </div>'), Object.keys(E).map(k => [k, k]), 'Cu', v => c = v);
    L.loop(dt => {
      const an = E[a] <= E[c] ? a : c, ca = an === a ? c : a, V = Math.abs(E[c] - E[a]); ph += dt * V * 60;
      const ctx = cv.ctx; D.clear(cv, '#fff');
      [[70, a], [290, c]].forEach(([x, m]) => { ctx.fillStyle = '#BAE6FD'; ctx.fillRect(x - 50, 130, 100, 80); ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.5; ctx.strokeRect(x - 50, 110, 100, 100); D.rrect(ctx, x - 9, 90, 18, 100, 3, m === 'Cu' ? '#B45309' : m === 'Ag' ? '#E5E7EB' : '#94A3B8', '#334155', 1.5); D.text(ctx, m, x, 80, {size:14}); D.text(ctx, m === an ? 'anode (−)' : 'cathode (+)', x, 220, {size:10, color:m === an ? '#DC2626' : '#2563EB'}); });
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(110, 140); ctx.lineTo(110, 100); ctx.lineTo(250, 100); ctx.lineTo(250, 140); ctx.stroke(); D.text(ctx, 'salt bridge', 180, 92, {size:10});
      D.line(ctx, [[70, 90], [70, 30], [290, 30], [290, 90]], '#1E293B', 2.5); D.circle(ctx, 180, 30, 18, '#fff', '#1E293B', 2); D.text(ctx, fmt(V, 2) + 'V', 180, 31, {size:11});
      if (V > 0){ const dir = an === a ? 1 : -1; for (let i = 0; i < 6; i++){ const p = ((ph + i * 60) % 360) / 360, x = dir > 0 ? 70 + p * 220 : 290 - p * 220; D.circle(ctx, x, 30, 3.5, '#2563EB'); } D.text(ctx, 'e⁻ →', dir > 0 ? 120 : 240, 18, {size:11, color:'#2563EB'}); }
      out.innerHTML = V ? `E°cell = E°cathode − E°anode = ${E[ca]} − (${E[an]}) = <b>${fmt(V, 2)} V</b><br><small>${an} is oxidised (loses e⁻) at the anode; ${ca}²⁺/⁺ ions are reduced at the cathode. Salt bridge keeps both solutions neutral. Daniell cell (Zn–Cu) = 1.10 V.</small>` : 'Same metal on both sides → no voltage.';
    });
  }});

LAB.sim({id:'diode', title:'p–n junction diode', badge:'🧪 Semiconductor simulation', rule:{cls:[12, 12], subj:['Physics'], re:/Semiconductor/},
  intro:'In forward bias, past about zero point seven volts, current flows and the LED glows. In reverse bias the depletion layer widens and almost no current flows.',
  build(el, L){
    let V = 1;
    const cv = L.canvas(360, 230), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Applied voltage (V)', -5, 1.2, .05, V, v => V = v, v => fmt(v, 2) + ' V');
    let ph = 0;
    L.loop(dt => {
      const I = V > 0 ? Math.min(60, 1e-6 * (Math.exp(V / .052) - 1) * 1000) : -0.001, ctx = cv.ctx; ph += dt * Math.max(0, I);
      D.clear(cv, '#fff'); const dep = clamp(26 - V * 14, 6, 80);
      ctx.fillStyle = '#FECACA'; ctx.fillRect(20, 20, 150 - dep / 2, 80); ctx.fillStyle = '#BFDBFE'; ctx.fillRect(170 + dep / 2, 20, 150 - dep / 2, 80); ctx.fillStyle = '#F1F5F9'; ctx.fillRect(170 - dep / 2, 20, dep, 80);
      D.text(ctx, 'p (holes ⊕)', 70, 110, {size:11}); D.text(ctx, 'n (electrons ⊖)', 270, 110, {size:11}); D.text(ctx, 'depletion', 170, 12, {size:10, color:'#64748B'});
      for (let i = 0; i < 12; i++){ D.circle(ctx, 30 + (i * 23 + (V > .6 ? ph * 3 : 0)) % (130 - dep / 2), 40 + (i % 3) * 20, 4, '#fff', '#DC2626', 1.5); D.circle(ctx, 310 - (i * 23 + (V > .6 ? ph * 3 : 0)) % (130 - dep / 2), 40 + (i % 3) * 20, 4, '#2563EB'); }
      D.line(ctx, [[200, 220], [200, 130], [355, 130]], '#475569', 1.5); D.line(ctx, [[200, 130], [200, 130]], '#000', 1);
      ctx.strokeStyle = L.css(); ctx.lineWidth = 2.5; ctx.beginPath(); for (let v = -5; v <= 1.2; v += .02){ const i = v > 0 ? Math.min(60, 1e-6 * (Math.exp(v / .052) - 1) * 1000) : -0.001; const x = 200 + v * 120 / 1.2 * (v > 0 ? 1 : .03 * 1.2 / 1.2 * 6.5), y = 220 - (i + 2) * 1.4; v === -5 ? ctx.moveTo(clamp(x, 140, 355), y) : ctx.lineTo(clamp(x, 140, 355), y); } ctx.stroke();
      D.text(ctx, 'I', 192, 136, {size:11}); D.text(ctx, 'V', 352, 212, {size:11});
      D.text(ctx, '💡', 70, 170, {size:I > 5 ? 36 : 26}); if (I > 5){ ctx.fillStyle = `rgba(250,204,21,${Math.min(.6, I / 80)})`; ctx.beginPath(); ctx.arc(70, 168, 34, 0, TAU); ctx.fill(); }
      out.innerHTML = `${V >= 0 ? '➡ Forward bias' : '⬅ Reverse bias'} · current ≈ <b>${V > 0 ? fmt(I, 2) + ' mA' : 'tiny (µA leakage)'}</b><br><small>${V > .65 ? 'Above the knee voltage (~0.7 V for Si) the barrier is overcome — current rises sharply.' : V >= 0 ? 'Below the knee voltage the barrier still blocks most current.' : 'Reverse bias widens the depletion layer. A diode lets current flow one way only — used as a rectifier.'}</small>`;
    });
  }});

LAB.sim({id:'stress', title:'Stretch a wire', badge:'🧪 Elasticity simulation', rule:{cls:[11, 11], subj:['Physics'], re:/Mechanical Properties of Solids/},
  intro:'Up to the elastic limit, stress is proportional to strain and the wire springs back. Beyond it, the wire stays stretched and finally breaks.',
  build(el, L){
    const MAT = {steel:['Steel', 200, .0012, .002, .25], copper:['Copper', 110, .0007, .0015, .3], rubber:['Rubber', .05, 2, 3, 6]};
    let m = 'steel', load = 30;
    const cv = L.canvas(360, 230), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), Object.entries(MAT).map(([k, v]) => [k, v[0]]), 'steel', v => { m = v; draw(); });
    L.slider(ctl, 'Load (% of breaking)', 0, 100, 1, load, v => { load = v; draw(); }, v => v + '%');
    function draw(){
      const [n, Y, el2, yld, br] = MAT[m], ctx = cv.ctx; D.clear(cv, '#fff');
      const strainAt = f => { const sEl = el2; if (f < .5) return f / .5 * sEl; if (f < .7) return sEl + (f - .5) / .2 * (yld - sEl); return yld + (f - .7) / .3 * (br - yld); };
      const sN = strainAt(load / 100);
      ctx.strokeStyle = L.css(); ctx.lineWidth = 3; ctx.beginPath(); for (let f = 0; f <= 1.0001; f += .01){ const x = 190 + strainAt(f) / br * 160, y = 210 - f * 180; f ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      D.line(ctx, [[190, 210], [355, 210]], '#475569', 1.5); D.line(ctx, [[190, 20], [190, 210]], '#475569', 1.5); D.text(ctx, 'strain →', 320, 222, {size:10}); D.text(ctx, 'stress', 210, 16, {size:10});
      D.circle(ctx, 190 + sN / br * 160, 210 - load / 100 * 180, 6, '#EF4444');
      D.text(ctx, 'elastic limit', 190 + el2 / br * 160 + 36, 210 - .5 * 180, {size:9, color:'#64748B'});
      D.rrect(ctx, 40, 10, 80, 10, 2, '#475569'); const L0 = 120, len = L0 * (1 + (m === 'rubber' ? sN / 6 : sN * 40));
      D.line(ctx, [[80, 20], [80, 20 + len]], load >= 100 ? '#EF4444' : '#334155', m === 'rubber' ? 5 : 2.5); D.rrect(ctx, 64, 20 + len, 32, 24, 4, '#94A3B8'); D.text(ctx, load + '%', 80, 32 + len, {size:10});
      out.innerHTML = `${n}: Young's modulus Y = stress/strain ≈ <b>${Y >= 1 ? Y + ' GPa' : Y * 1000 + ' MPa'}</b><br>${load < 50 ? '✅ <b>Elastic region</b> — Hooke\'s law holds; remove the load and it returns to its length.' : load < 100 ? '⚠️ <b>Plastic region</b> — permanent stretch (permanent set).' : '💥 <b>Breaking point!</b>'}<br><small>Steel is "more elastic" than rubber — it needs far more stress for the same strain.</small>`;
    }
    draw();
  }});

LAB.sim({id:'molarity', title:'Make a solution', badge:'🧪 Solution lab', rule:{cls:[11, 12], subj:['Chemistry'], re:/Solutions|Basic Concepts/},
  intro:'Molarity is moles of solute per litre of solution. Dissolve more, or use less water, and the solution gets more concentrated.',
  build(el, L){
    let n = .5, V = 1;
    const cv = L.canvas(320, 220), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Solute (mol of glucose)', 0, 2, .05, n, v => { n = v; draw(); }); L.slider(ctl, 'Solution volume (L)', .2, 2, .1, V, v => { V = v; draw(); });
    function draw(){
      const M = n / V, ctx = cv.ctx; D.clear(cv, '#fff'); const hgt = V / 2 * 150;
      ctx.fillStyle = `rgba(234,88,12,${clamp(M / 5, .05, .9)})`; ctx.fillRect(90, 200 - hgt, 140, hgt);
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(85, 40); ctx.lineTo(90, 40); ctx.lineTo(90, 200); ctx.lineTo(230, 200); ctx.lineTo(230, 40); ctx.lineTo(235, 40); ctx.stroke();
      for (let l = .5; l <= 2; l += .5){ D.line(ctx, [[230, 200 - l / 2 * 150], [240, 200 - l / 2 * 150]], '#475569', 1.5); D.text(ctx, l + ' L', 260, 200 - l / 2 * 150, {size:10}); }
      for (let i = 0; i < Math.round(n * 20); i++) D.circle(ctx, 98 + (i * 37) % 124, 196 - ((i * 53) % Math.max(10, hgt - 8)), 2.5, '#9A3412');
      const m = n / Math.max(.1, V * .98);
      out.innerHTML = `Molarity M = n / V = ${n} / ${V} = <b>${fmt(M, 2)} mol/L</b> · mass = ${fmt(n * 180, 0)} g glucose<br><small>Colligative properties (water, ~${fmt(m, 2)} molal): boiling point rises by ΔTb = 0.52 × m = <b>${fmt(.52 * m, 2)} °C</b>, freezing point falls by ΔTf = 1.86 × m = <b>${fmt(1.86 * m, 2)} °C</b>.</small>`;
    }
    draw();
  }});

LAB.sim({id:'arm', title:'Muscles work in pairs', badge:'🧪 Body mechanics', rule:{cls:[7, 11], subj:['Science', 'Biology'], re:/Locomotion|Movement|Body Movements/},
  intro:'Drag the forearm. To bend the arm the biceps contracts and the triceps relaxes. To straighten it, they swap. Muscles can only pull.',
  build(el, L){
    let A = 60;
    const cv = L.canvas(340, 230), out = L.out();
    const sh = [90, 60], el2 = [90, 160];
    cv.drag((x, y) => set(x, y), (x, y) => set(x, y));
    function set(x, y){ A = clamp(deg(Math.atan2(-(y - el2[1]), x - el2[0])), 10, 160); draw(); }
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#FFF7ED'); const a = rad(A), hand = [el2[0] + Math.cos(a) * 130, el2[1] - Math.sin(a) * 130], bend = (180 - A) / 170;
      D.line(ctx, [sh, el2], '#F5F5F4', 14); D.line(ctx, [el2, hand], '#F5F5F4', 12); D.line(ctx, [sh, el2], '#D6D3D1', 2); D.line(ctx, [el2, hand], '#D6D3D1', 2);
      const ins = [el2[0] + Math.cos(a) * 30, el2[1] - Math.sin(a) * 30], bi = 8 + (1 - bend) * 14, tri = 8 + bend * 10;
      ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.moveTo(sh[0] + 6, sh[1] + 6); ctx.quadraticCurveTo(sh[0] + 6 + bi * 2, (sh[1] + ins[1]) / 2, ins[0], ins[1]); ctx.quadraticCurveTo(sh[0] + 4, (sh[1] + ins[1]) / 2, sh[0] + 6, sh[1] + 6); ctx.fill();
      ctx.fillStyle = '#F97316'; ctx.beginPath(); ctx.moveTo(sh[0] - 6, sh[1] + 6); ctx.quadraticCurveTo(sh[0] - 6 - tri * 2, (sh[1] + el2[1]) / 2, el2[0] - 8, el2[1] + 6); ctx.quadraticCurveTo(sh[0] - 4, (sh[1] + el2[1]) / 2, sh[0] - 6, sh[1] + 6); ctx.fill();
      D.circle(ctx, ...el2, 9, '#fff', '#78716C', 2); D.text(ctx, '✊', hand[0], hand[1], {size:24});
      D.text(ctx, 'biceps', sh[0] + 52, 100, {size:11, color:'#B91C1C'}); D.text(ctx, 'triceps', sh[0] - 50, 110, {size:11, color:'#C2410C'});
      out.innerHTML = `${A > 95 ? '💪 Bending: <b>biceps contracts</b> (short & fat), <b>triceps relaxes</b>.' : 'Straightening: <b>triceps contracts</b>, <b>biceps relaxes</b>.'}<br><small>Antagonistic pair. The elbow is a hinge joint; muscles pull bones via tendons. Your forearm is a class III lever.</small>`;
    }
    draw();
  }});

LAB.sim({id:'plate', title:'Build a balanced plate', badge:'🧪 Nutrition sandbox', rule:{cls:[1, 8], subj:['Science', 'EVS'], re:/Mindful Eating|Food We Eat|Food and Cooking|Health: The Ultimate|Food/},
  intro:'Fill your plate. Half should be vegetables and fruit, a quarter grains, a quarter protein, with a little dairy.',
  build(el, L){
    const G = [['🌾 Grains', 25, '#F59E0B', 'energy (carbohydrates)'], ['🥦 Vegetables', 30, '#22C55E', 'vitamins, minerals, fibre'], ['🍎 Fruits', 20, '#EF4444', 'vitamins, fibre'], ['🫘 Protein', 25, '#8B5CF6', 'body building'], ['🥛 Dairy', 10, '#60A5FA', 'calcium for bones'], ['🍟 Junk & sugar', 0, '#78716C', 'very little!']];
    const v = [40, 10, 10, 15, 10, 15];
    const cv = L.canvas(320, 220), ctl = L.controls(), out = L.out();
    G.forEach((g, i) => L.slider(ctl, g[0], 0, 50, 5, v[i], x => { v[i] = x; draw(); }));
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const tot = v.reduce((a, b) => a + b, 0) || 1; let a0 = -Math.PI / 2;
      D.circle(ctx, 110, 110, 100, '#F1F5F9', '#CBD5E1', 3);
      G.forEach((g, i) => { const a1 = a0 + v[i] / tot * TAU; if (v[i]){ ctx.beginPath(); ctx.moveTo(110, 110); ctx.arc(110, 110, 88, a0, a1); ctx.closePath(); ctx.fillStyle = g[2]; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); D.text(ctx, g[0].split(' ')[0], 110 + Math.cos((a0 + a1) / 2) * 55, 110 + Math.sin((a0 + a1) / 2) * 55, {size:18}); } a0 = a1; });
      const score = 100 - G.reduce((s, g, i) => s + Math.abs(v[i] / tot * 100 - g[1]), 0) / 1.6;
      G.forEach((g, i) => D.text(ctx, `${g[0].split(' ')[0]} ${Math.round(v[i] / tot * 100)}% (aim ${g[1]}%)`, 225, 30 + i * 30, {size:11, align:'left', color:Math.abs(v[i] / tot * 100 - g[1]) < 8 ? '#16A34A' : '#DC2626'}));
      const worst = G.map((g, i) => [g, v[i] / tot * 100 - g[1]]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
      out.innerHTML = `Balance score: <b>${Math.max(0, Math.round(score))} / 100</b> ${score > 85 ? '🌟 Great plate!' : ''}<br><small>${Math.abs(worst[1]) < 8 ? 'Every group is close to its target.' : `${worst[1] > 0 ? 'Too much' : 'Add more'} ${worst[0][0]} — gives ${worst[0][3]}.`} Drink water, not soft drinks.</small>`;
    }
    draw();
  }});

/* =====================================================================
   COMMERCE & ECONOMICS
   ===================================================================== */
LAB.sim({id:'deprec', title:'Depreciation: SLM vs WDV', badge:'🧪 Accounts simulation', rule:{cls:[11, 11], subj:['Accountancy'], re:/Depreciation/},
  intro:'Straight line method takes the same amount every year. Written down value takes a fixed percentage of what is left, so it falls fast at first.',
  build(el, L){
    let C = 100000, R = 20, S = 10000, N = 8;
    const cv = L.canvas(360, 220), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Cost ₹', 20000, 500000, 10000, C, v => { C = v; draw(); }, inr); L.slider(ctl, 'WDV rate %', 5, 40, 1, R, v => { R = v; draw(); }); L.slider(ctl, 'Scrap value ₹', 0, 50000, 1000, S, v => { S = v; draw(); }, inr); L.slider(ctl, 'Life (years)', 3, 15, 1, N, v => { N = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const A = D.axes(cv, [0, N], [0, C], {step:1, stepY:niceY(C)});
      const slm = y => C - (C - S) / N * y, wdv = y => C * Math.pow(1 - R / 100, y);
      D.plot(ctx, A, slm, [0, N], '#2563EB', 3); D.plot(ctx, A, wdv, [0, N], '#DC2626', 3);
      out.innerHTML = `<span style="color:#2563EB">■ SLM</span>: (Cost − Scrap) ÷ Life = <b>${inr((C - S) / N)}</b> every year<br><span style="color:#DC2626">■ WDV</span>: ${R}% of book value — year 1 <b>${inr(C * R / 100)}</b>, year 2 <b>${inr(C * (1 - R / 100) * R / 100)}</b>…<br><small>Book value after ${N} years: SLM ${inr(slm(N))} · WDV ${inr(wdv(N))}. WDV never reaches zero.</small>`;
    }
    function niceY(v){ const r = v / 5, p = Math.pow(10, Math.floor(Math.log10(r))); return Math.ceil(r / p) * p; }
    draw();
  }});

LAB.sim({id:'partner', title:'Partnership profit sharing', badge:'🧪 Accounts simulation', rule:{cls:[12, 12], subj:['Accountancy'], re:/Partnership/},
  intro:'Profit is shared in the agreed ratio. When a new partner joins, the old partners sacrifice part of their share.',
  build(el, L){
    let P = 120000, a = 3, b = 2, c = 1, nd = 0;
    const cv = L.canvas(340, 200), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Profit ₹', 10000, 500000, 10000, P, v => { P = v; draw(); }, inr); L.slider(ctl, 'A ratio', 0, 6, 1, a, v => { a = v; draw(); }); L.slider(ctl, 'B ratio', 0, 6, 1, b, v => { b = v; draw(); }); L.slider(ctl, 'C ratio', 0, 6, 1, c, v => { c = v; draw(); });
    L.slider(ctl, 'New partner D share', 0, 40, 5, nd, v => { nd = v; draw(); }, v => v ? v + '%' : 'none');
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const tot = a + b + c || 1, old = [a / tot, b / tot, c / tot], f = nd / 100, nw = old.map(x => x * (1 - f)).concat(nd ? [f] : []);
      const COL = ['#2563EB', '#16A34A', '#F59E0B', '#DB2777'], N = ['A', 'B', 'C', 'D'];
      const pie = (cx, sh, lbl) => { let a0 = -Math.PI / 2; sh.forEach((s, i) => { const a1 = a0 + s * TAU; ctx.beginPath(); ctx.moveTo(cx, 95); ctx.arc(cx, 95, 70, a0, a1); ctx.closePath(); ctx.fillStyle = COL[i]; ctx.fill(); if (s > .05) D.text(ctx, N[i], cx + Math.cos((a0 + a1) / 2) * 45, 95 + Math.sin((a0 + a1) / 2) * 45, {color:'#fff', size:14}); a0 = a1; }); D.text(ctx, lbl, cx, 185, {size:12}); };
      pie(85, old, 'Old ratio'); if (nd) pie(255, nw, 'New ratio (D admitted)');
      out.innerHTML = `Profit shares: ${old.map((s, i) => `${N[i]} <b>${inr(P * s)}</b>`).join(' · ')}${nd ? `<br>After admitting D for ${nd}%: ${nw.map((s, i) => `${N[i]} ${fmt(s * 100, 1)}%`).join(' · ')}<br><small>Sacrificing ratio = old − new = ${old.map((s, i) => fmt((s - nw[i]) * 100, 1)).join(' : ')} (old partners sacrifice in their old ratio here). D brings goodwill for this sacrifice.</small>` : ''}`;
    }
    draw();
  }});

LAB.sim({id:'ratios', title:'Business health check (ratios)', badge:'🧪 Ratio analysis', rule:{cls:[12, 12], subj:['Accountancy', 'Business Studies'], re:/Accounting Ratios|Cash Flow|Financial Statements/},
  intro:'Ratios turn financial statements into health signals. Move the numbers and watch the gauges.',
  build(el, L){
    const v = {ca:200000, cl:100000, inv:60000, sales:500000, np:50000, debt:150000, eq:300000};
    const cv = L.canvas(360, 150), ctl = L.controls(), out = L.out();
    [['ca', 'Current assets'], ['cl', 'Current liabilities'], ['inv', 'Inventory'], ['sales', 'Revenue from operations'], ['np', 'Net profit'], ['debt', 'Long-term debt'], ['eq', "Shareholders' funds"]].forEach(([k, n]) => L.slider(ctl, n, 0, k === 'sales' ? 1000000 : 500000, 10000, v[k], x => { v[k] = x; draw(); }, inr));
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      const R = [['Current ratio', v.ca / Math.max(1, v.cl), 2, 4, ': 1'], ['Quick ratio', (v.ca - v.inv) / Math.max(1, v.cl), 1, 3, ': 1'], ['Net profit %', v.np / Math.max(1, v.sales) * 100, 10, 30, '%'], ['Debt–equity', v.debt / Math.max(1, v.eq), 2, 4, ': 1']];
      R.forEach(([n, x, ideal, max], i) => { const cx = 48 + i * 88, cy = 100; ctx.lineWidth = 12; ctx.strokeStyle = '#E2E8F0'; ctx.beginPath(); ctx.arc(cx, cy, 34, Math.PI, TAU); ctx.stroke();
        const good = i === 3 ? x <= ideal : x >= ideal * .85; ctx.strokeStyle = good ? '#16A34A' : '#F59E0B'; ctx.beginPath(); ctx.arc(cx, cy, 34, Math.PI, Math.PI + Math.PI * clamp(x / max, 0, 1)); ctx.stroke();
        D.text(ctx, fmt(x, 2), cx, cy - 8, {size:14}); D.text(ctx, n, cx, cy + 20, {size:10}); D.text(ctx, `ideal ${i === 3 ? '≤' : '≈'} ${ideal}`, cx, cy + 34, {size:9, color:'#64748B'}); });
      out.innerHTML = `<small>Current ratio = CA ÷ CL (ability to pay short-term debts) · Quick ratio excludes inventory · Net profit ratio = NP ÷ revenue × 100 · Debt–equity = long-term debt ÷ shareholders' funds (lower = safer).</small>`;
    }
    draw();
  }});

LAB.sim({id:'leverage', title:'Trading on equity', badge:'🧪 Finance simulation', rule:{cls:[11, 12], subj:['Business Studies'], re:/Financial Management|Sources of Business Finance|Financial Markets/},
  intro:'Borrowing increases profit for shareholders only when the business earns more on its investment than the interest it pays.',
  build(el, L){
    let debt = 40, roi = 15, int = 10;
    const cv = L.canvas(360, 200), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Debt in capital %', 0, 80, 5, debt, v => { debt = v; draw(); }); L.slider(ctl, 'Return on investment %', 2, 25, 1, roi, v => { roi = v; draw(); }); L.slider(ctl, 'Interest rate %', 4, 18, 1, int, v => { int = v; draw(); });
    const cap = 1000000, tax = .3, fv = 10;
    const eps = d => { const D2 = cap * d / 100, E = cap - D2, ebit = cap * roi / 100, pat = (ebit - D2 * int / 100) * (1 - tax); return pat / (E / fv); };
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      for (let d = 0; d <= 80; d += 10){ const e = eps(d), x = 20 + d / 10 * 37, hh = clamp(e * 18, -60, 120); D.rrect(ctx, x, hh >= 0 ? 150 - hh : 150, 28, Math.abs(hh), 4, d === debt ? L.css() : hh >= 0 ? '#93C5FD' : '#FCA5A5'); D.text(ctx, d + '%', x + 14, 165, {size:9}); D.text(ctx, fmt(e, 1), x + 14, hh >= 0 ? 142 - hh : 158 - hh, {size:9}); }
      D.line(ctx, [[15, 150], [350, 150]], '#334155', 1.5); D.text(ctx, 'EPS (₹) at each debt level', 180, 188, {size:10, color:'#64748B'});
      out.innerHTML = `EPS at ${debt}% debt = <b>₹${fmt(eps(debt), 2)}</b> (vs ₹${fmt(eps(0), 2)} with no debt)<br><small>${roi > int ? `ROI ${roi}% > interest ${int}% → more debt raises EPS: <b>favourable trading on equity</b>.` : `ROI ${roi}% ≤ interest ${int}% → debt lowers EPS: trading on equity hurts shareholders.`} More debt also means more financial risk.</small>`;
    }
    draw();
  }});

LAB.sim({id:'maslow', title:"Maslow's needs pyramid", badge:'🧪 Motivation model', rule:{cls:[12, 12], subj:['Business Studies'], re:/Directing|Staffing|Nature and Significance of Management/},
  intro:'People are motivated by the next unmet need. Once a level is satisfied, the level above becomes the motivator.',
  build(el, L){
    const LV = [['🍞 Physiological', 'Basic salary, food, rest'], ['🛡️ Safety', 'Job security, pension, safe workplace'], ['🤝 Social / belonging', 'Friendly team, informal groups'], ['🏅 Esteem', 'Titles, recognition, promotion'], ['🌟 Self-actualisation', 'Growth, challenging work, creativity']];
    let sat = 1;
    const cv = L.canvas(340, 230), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Needs already satisfied', 0, 5, 1, sat, v => { sat = v; draw(); }, v => v + ' levels');
    cv.drag((x, y) => { const lvl = 4 - Math.floor((y - 15) / 42); if (lvl >= 0 && lvl < 5){ sat = lvl; draw(); } });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      LV.forEach((l, i) => { const y = 15 + (4 - i) * 42, w0 = 60 + (i + 1) * 54, w1 = 60 + i * 54; ctx.beginPath(); ctx.moveTo(170 - w0 / 2 * 1.2, y + 42); ctx.lineTo(170 + w0 / 2 * 1.2, y + 42); ctx.lineTo(170 + w1 / 2 * 1.2, y); ctx.lineTo(170 - w1 / 2 * 1.2, y); ctx.closePath();
        ctx.fillStyle = i < sat ? '#BBF7D0' : i === sat ? L.css() : '#F1F5F9'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); D.text(ctx, l[0], 170, y + 22, {size:12, color:i === sat ? '#fff' : '#1E293B'}); });
      out.innerHTML = sat >= 5 ? '🌟 All needs met — keep offering growth and challenge.' : `Current motivator: <b>${LV[sat][0]}</b> — offer: <b>${LV[sat][1]}</b><br><small>✅ green = satisfied (no longer motivates). Managers use financial and non-financial incentives to match these needs.</small>`;
    }
    draw();
  }});

LAB.sim({id:'multiplier', title:'The multiplier effect', badge:'🧪 Economics simulation', rule:{cls:[10, 12], subj:['Economics', 'Social Science'], re:/Money and Banking|Determination of Income|Money and Credit|Banks and the Magic/},
  intro:'Money spent or deposited gets re-spent or re-lent again and again, each round a little smaller. The total is much bigger than the start.',
  build(el, L){
    let mode = 'bank', k = .2, start = 1000;
    const cv = L.canvas(360, 220), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), [['bank', '🏦 Money multiplier (banks)'], ['inv', '🏗️ Investment multiplier']], 'bank', v => { mode = v; lab.el.querySelector('.ctl-l').textContent = v === 'bank' ? 'Reserve ratio' : 'MPS (saving share)'; draw(); });
    const lab = L.slider(ctl, 'Reserve ratio', .05, .5, .05, k, v => { k = v; draw(); }, v => Math.round(v * 100) + '%');
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); let x = start, tot = 0;
      for (let i = 0; i < 15; i++){ tot += x; const hh = x / start * 170; D.rrect(ctx, 14 + i * 22, 190 - hh, 18, hh, 3, i ? L.css() : '#F59E0B'); x *= (1 - k); }
      D.text(ctx, mode === 'bank' ? 'deposit → loan → deposit …' : 'spend → income → spend …', 180, 210, {size:11, color:'#64748B'});
      const m = 1 / k;
      out.innerHTML = mode === 'bank' ? `Multiplier = 1 ÷ reserve ratio = <b>${fmt(m, 1)}</b> → ₹${start} new deposit creates up to <b>₹${fmt(start * m, 0)}</b> of money<br><small>Banks keep ${Math.round(k * 100)}% as reserves and lend the rest; the loan is deposited again… The RBI's reserve ratio controls this.</small>` : `k = 1 ÷ (1 − MPC) = 1 ÷ MPS = <b>${fmt(m, 1)}</b> → ₹${start} crore investment raises income by <b>₹${fmt(start * m, 0)} crore</b><br><small>MPC = ${fmt(1 - k, 2)}: each round people spend ${Math.round((1 - k) * 100)}% of extra income.</small>`;
    }
    draw();
  }});

LAB.sim({id:'budget', title:'Government budget balancer', badge:'🧪 Fiscal simulation', rule:{cls:[9, 12], subj:['Economics', 'Social Science'], re:/Government Budget|Governance and Public Policy/},
  intro:'When the government spends more than it earns, it borrows. That borrowing is the fiscal deficit.',
  build(el, L){
    const v = {tax:25, nontax:4, nondebt:1, revexp:35, capexp:10, int:9};
    const cv = L.canvas(360, 200), ctl = L.controls(), out = L.out();
    [['tax', 'Tax revenue'], ['nontax', 'Non-tax revenue'], ['nondebt', 'Disinvestment, loan recovery'], ['revexp', 'Revenue expenditure'], ['capexp', 'Capital expenditure'], ['int', 'of which interest payments']].forEach(([k, n]) => L.slider(ctl, n + ' (₹ lakh crore)', 0, 50, 1, v[k], x => { v[k] = x; draw(); }));
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const rec = v.tax + v.nontax + v.nondebt, exp = v.revexp + v.capexp, FD = exp - rec, RD = v.revexp - v.tax - v.nontax, PD = FD - v.int, s = 160 / Math.max(rec, exp, 1);
      const stack = (x, parts, lbl) => { let y = 180; parts.forEach(([val, col, n]) => { D.rrect(ctx, x, y - val * s, 80, val * s, 3, col); if (val * s > 14) D.text(ctx, n, x + 40, y - val * s / 2, {size:10, color:'#fff'}); y -= val * s; }); D.text(ctx, lbl, x + 40, 194, {size:11}); };
      stack(50, [[v.tax, '#16A34A', 'Tax'], [v.nontax, '#22C55E', 'Non-tax'], [v.nondebt, '#86EFAC', 'Other'], [Math.max(0, FD), '#DC2626', 'Borrowing']], 'Receipts');
      stack(220, [[v.revexp, '#2563EB', 'Revenue exp.'], [v.capexp, '#7C3AED', 'Capital exp.']], 'Expenditure');
      out.innerHTML = `Fiscal deficit = <b>${FD}</b> · Revenue deficit = <b>${RD}</b> · Primary deficit = FD − interest = <b>${PD}</b> (₹ lakh crore)<br><small>${FD > 0 ? 'Fiscal deficit = total borrowing needed.' : 'Surplus!'} Revenue deficit means borrowing to pay running costs. Capital spending (roads, dams) builds future growth.</small>`;
    }
    draw();
  }});

LAB.sim({id:'trade', title:'Trade & exchange rate', badge:'🧪 Open economy simulation', rule:{cls:[10, 12], subj:['Economics', 'Geography', 'Business Studies', 'Social Science', 'Political Science'], re:/Open Economy|International Trade|International Business|Globalisation|Global World/},
  intro:'If the rupee weakens, imports cost more and our exports become cheaper abroad. Exports minus imports is the balance of trade.',
  build(el, L){
    let ex = 450, im = 680, rate = 83;
    const cv = L.canvas(340, 180), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Exports ($ billion)', 100, 900, 10, ex, v => { ex = v; draw(); }); L.slider(ctl, 'Imports ($ billion)', 100, 900, 10, im, v => { im = v; draw(); }); L.slider(ctl, '₹ per $1', 60, 110, 1, rate, v => { rate = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const s = 120 / 900;
      D.rrect(ctx, 60, 150 - ex * s, 70, ex * s, 6, '#16A34A'); D.rrect(ctx, 200, 150 - im * s, 70, im * s, 6, '#DC2626'); D.text(ctx, '📦 Exports', 95, 165, {size:12}); D.text(ctx, '🛢️ Imports', 235, 165, {size:12});
      const bot = ex - im;
      out.innerHTML = `Balance of trade = ${ex} − ${im} = <b>${bot >= 0 ? '+' : ''}${bot} $bn</b> (${bot >= 0 ? 'surplus' : 'deficit'})<br>At ₹${rate}/$: a $100 imported phone part costs <b>₹${(100 * rate).toLocaleString('en-IN')}</b>; a ₹10,000 Indian shirt costs <b>$${fmt(10000 / rate, 0)}</b> abroad.<br><small>Rupee depreciation (more ₹ per $) makes exports cheaper and imports dearer — helping to cut a trade deficit.</small>`;
    }
    draw();
  }});

LAB.sim({id:'correl', title:'Scatter & correlation', badge:'🧪 Statistics simulation', rule:{cls:[11, 11], subj:['Economics', 'Maths'], re:/Correlation|Statistics/},
  intro:'Correlation r measures how closely two things move together, from minus one to plus one.',
  build(el, L){
    let r = .7, pts = [];
    const cv = L.canvas(320, 280), ctl = L.controls(), out = L.out();
    const gen = () => { pts = Array.from({length:50}, () => { const x = randn(), e = randn(); return [x, r * x + Math.sqrt(1 - r * r) * e]; }); draw(); };
    const randn = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(TAU * Math.random());
    L.slider(ctl, 'Target strength', -1, 1, .1, r, v => { r = v; gen(); });
    L.btn(L.add('<div class="row"></div>'), '🎲 New sample', gen);
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const A = D.axes(cv, [-3, 3], [-3, 3], {step:1, noLabels:true, xl:'X', yl:'Y'});
      pts.forEach(p => D.circle(ctx, A.X(p[0]), A.Y(p[1]), 4.5, L.css() + 'cc'));
      const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
      const sxy = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0), sxx = pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0), syy = pts.reduce((s, p) => s + (p[1] - my) ** 2, 0), rr = sxy / Math.sqrt(sxx * syy);
      out.innerHTML = `Karl Pearson's r = <b>${fmt(rr, 2)}</b> → ${Math.abs(rr) > .8 ? 'strong' : Math.abs(rr) > .4 ? 'moderate' : 'weak'} ${rr > 0 ? 'positive' : 'negative'} correlation<br><small>Positive: both rise together (income & spending). Negative: one rises as the other falls (price & demand). Correlation does not prove causation!</small>`;
    }
    gen();
  }});

LAB.sim({id:'indexno', title:'Price index calculator', badge:'🧪 Statistics simulation', rule:{cls:[11, 11], subj:['Economics'], re:/Index Numbers/},
  intro:'An index number compares today’s prices with a base year, which is set to one hundred.',
  build(el, L){
    const G = [['🍚 Rice (kg)', 30, 48], ['🥛 Milk (L)', 40, 60], ['⛽ Petrol (L)', 70, 100], ['👕 Shirt', 400, 550]];
    const cv = L.canvas(340, 170), ctl = L.controls(), out = L.out();
    G.forEach((g, i) => L.slider(ctl, g[0] + ' now ₹ (base ₹' + g[1] + ')', Math.round(g[1] * .5), g[1] * 3, 1, g[2], v => { g[2] = v; draw(); }));
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const p0 = G.reduce((s, g) => s + g[1], 0), p1 = G.reduce((s, g) => s + g[2], 0), I = p1 / p0 * 100, rel = G.map(g => g[2] / g[1] * 100), avg = rel.reduce((a, b) => a + b, 0) / G.length;
      G.forEach((g, i) => { const hh = rel[i] / 300 * 120; D.rrect(ctx, 30 + i * 75, 140 - hh, 40, hh, 5, L.css()); D.text(ctx, g[0].split(' ')[0], 50 + i * 75, 155, {size:16}); D.text(ctx, fmt(rel[i], 0), 50 + i * 75, 132 - hh, {size:11}); });
      D.line(ctx, [[20, 140 - 100 / 300 * 120], [330, 140 - 100 / 300 * 120]], '#94A3B8', 1.5, [5, 4]); D.text(ctx, 'base = 100', 300, 140 - 40 - 8, {size:9, color:'#64748B'});
      out.innerHTML = `Simple aggregative index = Σp₁ ÷ Σp₀ × 100 = ${p1} ÷ ${p0} × 100 = <b>${fmt(I, 1)}</b><br>Average of price relatives = <b>${fmt(avg, 1)}</b> → prices up about <b>${fmt(I - 100, 1)}%</b> since the base year<br><small>Real indices (CPI, WPI) weight each item by how much people buy it.</small>`;
    }
    draw();
  }});

LAB.sim({id:'sectors', title:"India's economy over time", badge:'⏱️ Data time-lapse', rule:{cls:[9, 12], subj:['Social Science', 'Economics', 'Geography'], re:/Sectors|^Development$|Indian Economy 1950|Liberalisation|Primary Activities|Secondary Activities|Tertiary|Employment|Eve of Independence/},
  intro:'Watch how India changed since 1950. Services now produce most of the output, but agriculture still employs the most people.',
  build(el, L){
    const Y = [1951, 1971, 1991, 2011, 2023];
    const GDP = [[52, 15, 33], [42, 22, 36], [31, 27, 42], [18, 28, 54], [18, 28, 54]], JOB = [[72, 11, 17], [72, 12, 16], [64, 15, 21], [49, 24, 27], [46, 25, 29]];
    let t = 0, play = true;
    const cv = L.canvas(360, 230), ctl = L.controls(), out = L.out();
    const sl = L.slider(ctl, 'Year', 1951, 2023, 1, 1951, v => { t = v; }, v => String(v));
    L.btn(L.add('<div class="row"></div>'), '⏯ Play', () => play = !play, 'pri');
    const at = (arr, yr) => { let i = 0; while (i < Y.length - 2 && yr > Y[i + 1]) i++; const f = clamp((yr - Y[i]) / (Y[i + 1] - Y[i]), 0, 1); return arr[i].map((v, k) => v + (arr[i + 1][k] - v) * f); };
    t = 1951;
    L.loop(dt => {
      if (play){ t += dt * 9; if (t > 2023){ t = 2023; play = false; } sl.set(Math.round(t)); }
      const ctx = cv.ctx; D.clear(cv, '#fff'); const COL = ['#16A34A', '#F59E0B', '#2563EB'], N = ['🌾 Primary', '🏭 Secondary', '💼 Tertiary'];
      [[at(GDP, t), 'Share of GDP', 30], [at(JOB, t), 'Share of jobs', 190]].forEach(([v, lbl, x]) => { let y = 200; v.forEach((p, k) => { D.rrect(ctx, x, y - p * 1.7, 130, p * 1.7, 0, COL[k]); if (p > 8) D.text(ctx, `${N[k].split(' ')[0]} ${Math.round(p)}%`, x + 65, y - p * .85, {size:12, color:'#fff'}); y -= p * 1.7; }); D.text(ctx, lbl, x + 65, 215, {size:12}); });
      D.text(ctx, String(Math.round(t)), 180, 14, {size:16});
      const g = at(GDP, t), j = at(JOB, t);
      out.innerHTML = `${Math.round(t)}: agriculture gives <b>${Math.round(g[0])}%</b> of GDP but <b>${Math.round(j[0])}%</b> of jobs · services <b>${Math.round(g[2])}%</b> of GDP<br><small>Approximate, rounded figures (official national accounts & labour surveys). Many farm workers are underemployed (disguised unemployment).</small>`;
    });
  }});

LAB.sim({id:'ppf', title:'Production possibility frontier', badge:'🧪 Economics simulation', rule:{cls:[9, 12], subj:['Social Science', 'Economics'], re:/Problem of Choice|Introduction to Microeconomics|Microeconomics: Introduction|Central Problem|Consumer Behaviour/},
  intro:'With limited resources, making more of one good means making less of another. That sacrifice is the opportunity cost.',
  build(el, L){
    let P = [5, 7], grow = 0;
    const cv = L.canvas(320, 280), out = L.out(), row = L.add('<div class="row"></div>'); let A;
    L.btn(row, '🚀 New technology (shift out)', () => { grow = Math.min(3, grow + 1); draw(); }); L.btn(row, '🌊 Disaster (shift in)', () => { grow = Math.max(-2, grow - 1); draw(); });
    const R = () => 10 + grow * 1.5, on = x => Math.sqrt(Math.max(0, R() * R() - x * x));
    cv.drag((x, y) => { P = [clamp(A.ix(x), 0, 15), clamp(A.iy(y), 0, 15)]; draw(); }, (x, y) => { P = [clamp(A.ix(x), 0, 15), clamp(A.iy(y), 0, 15)]; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); A = D.axes(cv, [0, 15], [0, 15], {step:3, xl:'🌾 Wheat', yl:'👕 Cloth'});
      ctx.fillStyle = L.css() + '22'; ctx.beginPath(); ctx.moveTo(A.X(0), A.Y(0)); for (let x = 0; x <= R(); x += .1) ctx.lineTo(A.X(x), A.Y(on(x))); ctx.lineTo(A.X(R()), A.Y(0)); ctx.fill();
      D.plot(ctx, A, on, [0, R() - .001], L.css(), 3.5);
      const d = Math.hypot(...P) - R(); D.circle(ctx, A.X(P[0]), A.Y(P[1]), 8, Math.abs(d) < .35 ? '#16A34A' : d < 0 ? '#F59E0B' : '#DC2626', '#fff', 2);
      const x = clamp(P[0], 0, R() - 1.01), oc = on(x) - on(x + 1);
      out.innerHTML = `${Math.abs(d) < .35 ? '✅ <b>On the frontier</b> — all resources fully and efficiently used.' : d < 0 ? '🟠 <b>Inside</b> — unemployment or wasted resources.' : '🔴 <b>Outside</b> — impossible with current resources.'}<br><small>Opportunity cost here: 1 more unit of wheat costs about <b>${fmt(oc, 2)}</b> units of cloth — and it rises as you move along (the curve bows outward). 👆 Drag the dot.</small>`;
    }
    draw();
  }});

LAB.sim({id:'hdi', title:'Human Development Index', badge:'🧪 Development calculator', rule:{cls:[10, 12], subj:['Social Science', 'Geography', 'Economics'], re:/Human Development|^Development$|Comparative Development|Human Capital/},
  intro:'Development is more than income. The HDI combines a long healthy life, education and a decent standard of living.',
  build(el, L){
    const v = {le:67.7, eys:12.6, mys:6.6, gni:6950};
    const cv = L.canvas(340, 160), ctl = L.controls(), out = L.out(), row = L.add('<div class="row"></div>');
    const sl = {};
    [['le', 'Life expectancy (years)', 40, 85, .1], ['eys', 'Expected years of school', 4, 20, .1], ['mys', 'Mean years of school', 1, 15, .1], ['gni', 'Income per person ($ PPP)', 500, 70000, 50]].forEach(([k, n, a, b, s]) => sl[k] = L.slider(ctl, n, a, b, s, v[k], x => { v[k] = x; draw(); }));
    const PRE = {'🇮🇳 India (approx.)':[67.7, 12.6, 6.6, 6950], '🇳🇴 Norway':[83.4, 18.6, 13.1, 69190], '🇱🇰 Sri Lanka':[76.4, 13.1, 10.8, 11900], '🇳🇪 Niger':[61.6, 7, 2.1, 1240]};
    Object.entries(PRE).forEach(([k, p]) => L.btn(row, k, () => { ['le', 'eys', 'mys', 'gni'].forEach((x, i) => sl[x].set(p[i])); }));
    function draw(){
      const H = (v.le - 20) / 65, E = (Math.min(1, v.mys / 15) + Math.min(1, v.eys / 18)) / 2, I = (Math.log(v.gni) - Math.log(100)) / (Math.log(75000) - Math.log(100)), hdi = Math.cbrt(H * E * clamp(I, 0, 1));
      const ctx = cv.ctx; D.clear(cv, '#fff');
      [['❤️ Health', H], ['📚 Education', E], ['💰 Income', I], ['HDI', hdi]].forEach(([n, x], i) => { D.text(ctx, n, 70, 25 + i * 35, {size:13, align:'right'}); D.rrect(ctx, 80, 14 + i * 35, 230, 20, 6, '#F1F5F9'); D.rrect(ctx, 80, 14 + i * 35, 230 * clamp(x, 0, 1), 20, 6, i === 3 ? L.css() : '#94A3B8'); D.text(ctx, fmt(x, 3), 318, 25 + i * 35, {size:12, align:'left'}); });
      out.innerHTML = `HDI = <b>${fmt(hdi, 3)}</b> → <b>${hdi >= .8 ? 'Very high' : hdi >= .7 ? 'High' : hdi >= .55 ? 'Medium' : 'Low'}</b> human development<br><small>Geometric mean of the three indices (UNDP method). Income counts on a log scale — an extra $1,000 matters far more to a poor country.</small>`;
    }
    draw();
  }});

LAB.sim({id:'energymix', title:'Choose an electricity mix', badge:'🧪 Energy simulation', rule:{cls:[6, 12], subj:['Social Science', 'Geography', 'Science', 'Economics', 'Political Science'], re:/Minerals and Energy|Energy Resources|Natural Resources|Nature's Treasures|Sustainable|Environment and Natural/},
  intro:'Different sources of electricity release very different amounts of carbon dioxide. Design a cleaner mix.',
  build(el, L){
    const S = [['🪨 Coal', 74, 820, '#475569'], ['🔥 Gas', 2, 490, '#F97316'], ['💧 Hydro', 9, 24, '#0EA5E9'], ['⚛️ Nuclear', 3, 12, '#A855F7'], ['☀️ Solar', 7, 45, '#FACC15'], ['💨 Wind', 5, 11, '#22C55E']];
    const cv = L.canvas(340, 180), ctl = L.controls(), out = L.out(), sls = [];
    S.forEach((s, i) => sls.push(L.slider(ctl, s[0], 0, 100, 1, s[1], v => { s[1] = v; draw(); }, v => v)));
    L.btn(L.add('<div class="row"></div>'), '🇮🇳 India today (approx.)', () => [74, 2, 9, 3, 7, 5].forEach((x, i) => sls[i].set(x)));
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const tot = S.reduce((a, s) => a + s[1], 0) || 1, co2 = S.reduce((a, s) => a + s[1] / tot * s[2], 0);
      let a0 = -Math.PI / 2; S.forEach(s => { const a1 = a0 + s[1] / tot * TAU; ctx.beginPath(); ctx.moveTo(85, 90); ctx.arc(85, 90, 75, a0, a1); ctx.closePath(); ctx.fillStyle = s[3]; ctx.fill(); if (s[1] / tot > .06) D.text(ctx, s[0].split(' ')[0], 85 + Math.cos((a0 + a1) / 2) * 50, 90 + Math.sin((a0 + a1) / 2) * 50, {size:15}); a0 = a1; });
      D.text(ctx, 'CO₂ per unit (g/kWh)', 255, 30, {size:11}); D.rrect(ctx, 180, 45, 150, 22, 6, '#F1F5F9'); D.rrect(ctx, 180, 45, 150 * co2 / 820, 22, 6, co2 > 500 ? '#DC2626' : co2 > 200 ? '#F59E0B' : '#16A34A'); D.text(ctx, fmt(co2, 0), 255, 56, {size:12});
      const ren = (S[2][1] + S[4][1] + S[5][1]) / tot * 100;
      D.text(ctx, `Renewable: ${Math.round(ren)}%`, 255, 95, {size:13}); D.text(ctx, ren > 60 ? '⚠️ need storage for nights' : '', 255, 118, {size:10, color:'#B45309'});
      out.innerHTML = `Average emissions: <b>${fmt(co2, 0)} g CO₂/kWh</b> · renewables <b>${Math.round(ren)}%</b><br><small>Lifecycle estimates (IPCC medians, rounded). Coal is cheap and reliable but dirty and exhaustible; solar and wind are clean and renewable but vary with weather.</small>`;
    }
    draw();
  }});

/* =====================================================================
   GEOGRAPHY
   ===================================================================== */
LAB.sim({id:'meander', title:'River meander time-lapse', badge:'⏱️ Time-lapse', rule:{cls:[6, 12], subj:['Geography', 'Social Science', 'Science'], re:/Geomorphic|Drainage|Landforms and Life|Landforms/},
  intro:'Over thousands of years a river erodes the outside of its bends and deposits on the inside. The loops grow until the river cuts through and leaves an oxbow lake.',
  build(el, L){
    let t = 0, play = true;
    const cv = L.canvas(360, 220), ctl = L.controls(), out = L.out();
    const sl = L.slider(ctl, '⏱️ Time', 0, 1, .005, 0, v => t = v, v => Math.round(v * 10000).toLocaleString('en-IN') + ' yrs');
    L.btn(L.add('<div class="row"></div>'), '⏯ Play', () => play = !play, 'pri');
    let msg = '';
    L.loop(dt => {
      if (play){ t += dt * .07; if (t > 1){ t = 0; } sl.set(+t.toFixed(3)); }
      const ctx = cv.ctx; D.clear(cv, '#BBF7D0'); const amp = 12 + Math.min(t, .75) / .75 * 46, cut = t > .78;
      const y = x => 110 + amp * Math.sin((x - 20) / 320 * 2 * TAU) * (x > 40 && x < 340 ? 1 : (x <= 40 ? (x - 0) / 40 : (360 - x) / 20));
      ctx.lineCap = 'round';
      const path = (from, to, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let x = from; x <= to; x += 2) x === from ? ctx.moveTo(x, y(x)) : ctx.lineTo(x, y(x)); ctx.stroke(); };
      if (!cut){ path(0, 360, 16, '#3B82F6'); }
      else { path(0, 125, 16, '#3B82F6'); path(155, 360, 16, '#3B82F6'); const a = [125, y(125)], b = [155, y(155)]; ctx.strokeStyle = '#3B82F6'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
        ctx.save(); ctx.globalAlpha = clamp((t - .78) / .1, 0, 1); path(127, 153, 14, '#60A5FA'); ctx.restore(); }
      for (let x = 40; x < 340; x += 40){ const yy = y(x), up = Math.sin((x - 20) / 320 * 2 * TAU) > 0; D.text(ctx, '⛰', x, yy + (up ? 24 : -24), {size:9, color:'#A16207'}); }
      const m = t < .3 ? 'Gentle bends: faster water on the outside erodes the bank (river cliff).' : t < .75 ? 'Loops grow: erosion on the outer bank, deposition (point bars) on the inner bank.' : t < .9 ? '✂️ Floodwater cuts across the narrow neck — a shorter path!' : '🌊 The cut-off loop becomes an <b>oxbow lake</b>.';
      if (m !== msg){ msg = m; out.innerHTML = m + '<br><small>Meanders form in the middle and lower course where the slope is gentle.</small>'; }
    });
  }});

/* =====================================================================
   MORE ANIMATED JOURNEYS
   ===================================================================== */
[
  {id:'scimethod', title:'How scientists find out', rule:{cls:[6, 9], subj:['Science'], re:/World of Science|Investigative World|Exploration: Entering|Ever-Evolving/}, tok:'🔎', loop:true,
   n:[['👀', 'Observe', 170, 35, 'Notice something interesting.'], ['❓', 'Ask a question', 290, 100, 'Why does it happen? What if…?'], ['💡', 'Make a guess (hypothesis)', 270, 220, 'A testable idea.'], ['🧪', 'Experiment', 170, 275, 'Change one thing (variable) at a time; keep everything else the same (fair test).'], ['📊', 'Record & analyse', 70, 220, 'Write results in tables and graphs.'], ['✅', 'Conclude & share', 50, 100, 'Does it support the guess? Others repeat it to check.']]},
  {id:'sugar', title:'Blood sugar control (feedback)', rule:{cls:[10, 11], subj:['Science', 'Biology'], re:/Chemical Coordination|Control and Coordination/}, tok:'🍬', loop:true,
   n:[['🍚', 'You eat a meal', 170, 35, 'Blood glucose rises.'], ['🫁', 'Pancreas senses it', 290, 110, 'Beta cells release insulin.'], ['🔑', 'Insulin acts', 270, 230, 'Cells absorb glucose; the liver stores it as glycogen.'], ['📉', 'Sugar falls to normal', 170, 280, 'Balance restored (about 70–110 mg/dL fasting).'], ['🏃', 'Hours later, sugar drops', 60, 230, 'Alpha cells release glucagon.'], ['⬆️', 'Glucagon acts', 50, 110, 'Liver turns glycogen back into glucose. This is negative feedback.']]},
  {id:'curd', title:'Microbes at work: milk to curd', rule:{cls:[8, 12], subj:['Science', 'Biology'], re:/Microbes|Microorganisms/}, tok:'🦠', loop:false,
   n:[['🥛', 'Warm milk', 60, 50, 'Lukewarm milk is ideal for bacteria.'], ['🥄', 'Add a spoon of curd', 170, 50, 'Adds Lactobacillus (lactic acid bacteria).'], ['⏳', 'Bacteria multiply', 280, 130, 'In a few hours they grow in huge numbers.'], ['🧪', 'Lactic acid forms', 170, 200, 'They turn milk sugar (lactose) into lactic acid.'], ['🍶', 'Curd sets!', 60, 260, 'Acid makes milk proteins clump. Bonus: more vitamin B12.']]},
  {id:'rdna', title:'Making insulin with bacteria', rule:{cls:[12, 12], subj:['Biology'], re:/Biotechnology/}, tok:'🧬', loop:false,
   n:[['🧬', 'Find the gene', 60, 45, 'Cut out the human insulin gene with a restriction enzyme (molecular scissors).'], ['⭕', 'Open a plasmid', 175, 45, 'Cut a bacterial plasmid with the same enzyme — matching sticky ends.'], ['🩹', 'Join with ligase', 290, 120, 'DNA ligase (molecular glue) seals the gene into the plasmid: recombinant DNA.'], ['🦠', 'Put it in E. coli', 230, 230, 'Transformation: the bacterium takes up the plasmid.'], ['🏭', 'Grow in a bioreactor', 110, 230, 'Billions of bacteria now make insulin.'], ['💉', 'Purify the insulin', 60, 140, 'Downstream processing gives pure insulin for diabetes patients.']]},
  {id:'immune', title:'How your body fights germs', rule:{cls:[8, 12], subj:['Science', 'Biology'], re:/Human Health|Health: The Ultimate|Disease/}, tok:'🛡️', loop:false,
   n:[['🦠', 'Germ enters', 60, 45, 'Through a cut, food or air.'], ['🧱', 'First barriers', 175, 45, 'Skin, mucus, stomach acid, tears block most germs (innate immunity).'], ['🍽️', 'Eaters arrive', 290, 120, 'White blood cells (phagocytes) swallow germs; inflammation and fever.'], ['🎯', 'Antibodies', 230, 230, 'B cells make antibodies that lock onto this germ.'], ['⚔️', 'Killer T cells', 110, 230, 'T cells destroy infected cells.'], ['🧠', 'Memory cells', 60, 140, 'The body remembers — next time it reacts fast. Vaccines train this memory safely.']]},
  {id:'mgmt', title:'Functions of management', rule:{cls:[12, 12], subj:['Business Studies'], re:/Nature and Significance of Management|Planning|Organising|Controlling|Principles of Management/}, tok:'📋', loop:true,
   n:[['🎯', 'Planning', 170, 35, 'Decide in advance what to do and how — set objectives.'], ['🧩', 'Organising', 290, 120, 'Divide work, assign duties, create authority–responsibility relationships.'], ['🧑‍🤝‍🧑', 'Staffing', 240, 245, 'Right people in the right jobs: recruit, select, train.'], ['📣', 'Directing', 100, 245, 'Supervise, motivate, lead and communicate.'], ['📏', 'Controlling', 50, 120, 'Compare actual performance with the plan and correct deviations — feeds back into planning.']]},
  {id:'staffingproc', title:'The staffing process', rule:{cls:[12, 12], subj:['Business Studies'], re:/Staffing/}, tok:'👤', loop:false,
   n:[['📐', 'Estimate manpower', 60, 45, 'How many people, with which skills?'], ['📢', 'Recruitment', 175, 45, 'Attract candidates (internal or external sources).'], ['✅', 'Selection', 290, 120, 'Tests and interviews choose the best.'], ['🤝', 'Placement & orientation', 230, 230, 'Introduce the new employee to the job and team.'], ['🎓', 'Training & development', 110, 230, 'Improve skills and prepare for growth.'], ['📈', 'Appraisal & promotion', 60, 140, 'Evaluate performance; reward and promote.']]},
  {id:'consumer', title:'How to file a consumer complaint', rule:{cls:[10, 12], subj:['Business Studies', 'Social Science'], re:/Consumer Protection|Consumer Rights/}, tok:'🧾', loop:false,
   n:[['🛒', 'Buy with a bill', 60, 45, 'Always keep the receipt and warranty card.'], ['⚠️', 'Problem found', 175, 45, 'Defective goods, poor service, overcharging, unfair trade practice.'], ['📨', 'Contact the seller', 290, 120, 'Try to resolve it first; use the National Consumer Helpline 1915.'], ['🏛️', 'District Commission', 230, 230, 'Claims up to ₹50 lakh (Consumer Protection Act, 2019). File online on e-Daakhil.'], ['🏢', 'State Commission', 110, 230, '₹50 lakh – ₹2 crore, and appeals.'], ['⚖️', 'National Commission', 60, 140, 'Above ₹2 crore; appeal to the Supreme Court after that.']]},
  {id:'distrib', title:'From factory to you', rule:{cls:[11, 12], subj:['Business Studies'], re:/Internal Trade|Marketing/}, tok:'📦', loop:false,
   n:[['🏭', 'Manufacturer', 60, 60, 'Makes goods in bulk.'], ['🏬', 'Wholesaler', 175, 60, 'Buys in large quantities, stores, sells in smaller lots.'], ['🏪', 'Retailer', 290, 150, 'Sells to final consumers in small quantities; gives credit, displays goods.'], ['🙋', 'Consumer', 175, 250, 'Buys for own use.'], ['📱', 'Direct / online', 60, 180, 'E-commerce cuts out middlemen — but someone still stores and delivers.']]},
  {id:'export', title:'Export procedure', rule:{cls:[11, 11], subj:['Business Studies'], re:/International Business/}, tok:'🚢', loop:false,
   n:[['📩', 'Receive order', 60, 45, 'Buyer sends an order / letter of credit.'], ['🪪', 'IEC & licences', 175, 45, 'Importer-Exporter Code from DGFT, register with the export council.'], ['🏭', 'Produce & pack', 290, 120, 'Pre-shipment finance; quality inspection; packing and marking.'], ['🛃', 'Customs clearance', 230, 230, 'Shipping bill filed; goods examined.'], ['🚢', 'Shipment', 110, 230, 'Bill of lading issued by the shipping company.'], ['💵', 'Get paid', 60, 140, 'Documents sent through the bank; payment realised.']]},
  {id:'shares', title:'Issuing shares', rule:{cls:[12, 12], subj:['Accountancy'], re:/Share Capital|Debentures/}, tok:'📜', loop:false,
   n:[['📄', 'Prospectus', 60, 45, 'Company invites the public to buy shares.'], ['✍️', 'Application money', 175, 45, 'Investors apply and pay part of the price. Bank A/c Dr → Share Application A/c Cr.'], ['🎟️', 'Allotment', 290, 120, 'Shares allotted; excess applications refunded or adjusted (pro-rata).'], ['📞', 'Calls', 230, 230, 'Remaining amount asked for in first and final calls.'], ['❌', 'Forfeiture (if unpaid)', 110, 230, 'Shares of defaulters can be forfeited and reissued.'], ['📊', 'Balance Sheet', 60, 140, 'Shown under Share Capital in Equity & Liabilities.']]},
  {id:'brs', title:'Why passbook ≠ cash book', rule:{cls:[11, 11], subj:['Accountancy'], re:/Bank Reconciliation/}, tok:'🏦', loop:false,
   n:[['✍️', 'Cheque issued', 60, 45, 'Recorded in the cash book at once…'], ['⏳', 'Not yet presented', 175, 45, '…but the bank shows it only when the payee deposits it.'], ['📥', 'Cheque deposited', 290, 120, 'Entered in the cash book, but credited by the bank after clearing.'], ['💸', 'Bank charges / interest', 230, 230, 'The bank records these first; we learn from the passbook.'], ['🧾', 'Direct deposits & debits', 110, 230, 'ECS, NEFT receipts, standing instructions.'], ['⚖️', 'Prepare the BRS', 60, 140, 'Start from one balance, add and subtract each difference to reach the other.']]},
  {id:'rockcycle', title:'The rock cycle', rule:{cls:[7, 11], subj:['Geography', 'Social Science', 'Science'], re:/Rocks|Minerals|Interior|Shaping of the Earth|Geomorphic|Landforms/}, tok:'🪨', loop:true,
   n:[['🌋', 'Magma cools', 170, 35, 'Igneous rocks form (granite, basalt).'], ['🌧️', 'Weathering & erosion', 290, 110, 'Rocks break into sediments carried by rivers, wind, ice.'], ['🏖️', 'Sediments pile up', 270, 230, 'Layers are pressed and cemented → sedimentary rock (sandstone, limestone).'], ['🔥', 'Heat & pressure', 170, 280, 'Deep inside, rocks change form → metamorphic (marble, slate).'], ['🫠', 'Melting', 60, 230, 'Deeper still, rocks melt back into magma.'], ['🔁', 'Round again', 50, 110, 'One rock type can become any other over millions of years.']]},
  {id:'disaster', title:'Earthquake safety drill', rule:{cls:[5, 11], subj:['Geography', 'EVS', 'Social Science', 'Science'], re:/Hazards|Disasters|Safety and Disasters|Earthquake/}, tok:'🧍', loop:false,
   n:[['🎒', 'Before: prepare', 60, 45, 'Emergency kit: water, torch, first-aid, documents. Know safe spots.'], ['⬇️', 'DROP', 175, 45, 'Get down on your hands and knees.'], ['🪑', 'COVER', 290, 120, 'Take cover under a sturdy table; protect your head and neck.'], ['✊', 'HOLD ON', 230, 230, 'Hold on until the shaking stops. Stay away from windows.'], ['🚶', 'After: move out calmly', 110, 230, 'Use stairs, never lifts. Go to an open ground.'], ['📞', 'Help & report', 60, 140, 'Check for injuries. Emergency number 112.']]}
].forEach(LAB.journey);
})();
