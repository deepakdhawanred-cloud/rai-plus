/* =====================================================================
   QUICK REVISE LAB — (10): third hands-on pieces for chapters that had two.
   Real simulations (maths, chemistry, physics, economics, accountancy)
   + motion journeys + transformation machines. Challenges at the end.
   ===================================================================== */
(function(){
'use strict';
const LAB = window.LAB; if (!LAB || !LAB.sim) return;
const D = LAB.D, TAU = Math.PI * 2, DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (v, d=2) => { const x = +(+v).toFixed(d); return Object.is(x, -0) ? '0' : String(x); };
const inr = v => '₹' + Math.round(v).toLocaleString('en-IN');
const SUB = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);

/* ---------- 1. Parallel lines & a transversal ---------- */
LAB.sim({id:'transversal', title:'Parallel lines cut by a transversal', badge:'🧪 Geometry sandbox', rule:{cls:[6, 9], subj:['Maths'], re:/Parallel|Intersecting Lines|Lines and Angles|Geometrical Themes|Geometric Twins/},
  intro:'Turn the transversal and watch the eight angles. When the lines are parallel, corresponding and alternate angles are equal and co-interior angles add up to 180°. Tilt one line and the rule breaks.',
  build(el, L){
    let th = 60, dl = 0, pair = 'corr';
    const cv = L.canvas(340, 250), out = L.out();
    L.slider(L.controls(), 'Transversal angle', 25, 155, 1, th, v => { th = v; draw(); }, v => v + '°');
    L.slider(L.controls(), 'Tilt lower line', -15, 15, 1, dl, v => { dl = v; draw(); }, v => (v > 0 ? '+' : '') + v + '°');
    L.seg(L.add('<div></div>'), [['corr', 'Corresponding'], ['alt', 'Alternate'], ['co', 'Co-interior'], ['vert', 'Vertically opp.']], pair, v => { pair = v; draw(); });
    const PAIRS = {corr:[[1, 5], [2, 6], [3, 7], [4, 8]], alt:[[3, 5], [4, 6]], co:[[4, 5], [3, 6]], vert:[[1, 3], [2, 4], [5, 7], [6, 8]]};
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      const P1 = [170, 80], d = [Math.cos(th * DEG), -Math.sin(th * DEG)], r2 = [Math.cos(dl * DEG), Math.sin(dl * DEG)], Q = [170, 175];
      // intersection of P1 + t d with Q + s r2
      const det = d[0] * (-r2[1]) - d[1] * (-r2[0]), t = ((Q[0] - P1[0]) * (-r2[1]) - (Q[1] - P1[1]) * (-r2[0])) / det, P2 = [P1[0] + t * d[0], P1[1] + t * d[1]];
      D.line(ctx, [[0, 80], [340, 80]], '#334155', 3);
      D.line(ctx, [[Q[0] - 200 * r2[0], Q[1] - 200 * r2[1]], [Q[0] + 200 * r2[0], Q[1] + 200 * r2[1]]], dl ? '#DC2626' : '#334155', 3);
      D.line(ctx, [[P1[0] - 260 * d[0], P1[1] - 260 * d[1]], [P1[0] + 120 * d[0], P1[1] + 120 * d[1]]], '#64748B', 2);
      const a1 = th, a2 = th + dl, val = k => k <= 4 ? (k % 2 ? a1 : 180 - a1) : (k % 2 ? a2 : 180 - a2);
      const hl = new Set(PAIRS[pair].flat()), cols = ['#F59E0B', '#6366F1', '#10B981', '#EC4899'];
      const colOf = k => { const i = PAIRS[pair].findIndex(p => p.includes(k)); return i < 0 ? null : cols[i]; };
      [[P1, 0, 0], [P2, -dl, 4]].forEach(([P, Lr, off]) => {
        const sect = [[Lr, th], [th, Lr + 180], [Lr + 180, th + 180], [th + 180, Lr + 360]];
        sect.forEach(([s, e], q) => { const k = q + 1 + off, c = colOf(k);
          ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.arc(P[0], P[1], 22, -e * DEG, -s * DEG); ctx.closePath(); ctx.fillStyle = c ? c + '55' : '#F1F5F9'; ctx.fill();
          const m = (s + e) / 2 * DEG; D.text(ctx, String(k), P[0] + 34 * Math.cos(m), P[1] - 34 * Math.sin(m), {size:12, color:c || '#94A3B8'}); });
      });
      const rows = PAIRS[pair].map(([a, b], i) => `<span style="color:${cols[i]}">∠${a} = ${fmt(val(a), 0)}°, ∠${b} = ${fmt(val(b), 0)}°</span>`).join(' · ');
      const ok = pair === 'co' ? PAIRS.co.every(([a, b]) => Math.abs(val(a) + val(b) - 180) < .5) : PAIRS[pair].every(([a, b]) => Math.abs(val(a) - val(b)) < .5);
      const rule = pair === 'co' ? 'add up to 180°' : 'are equal';
      out.innerHTML = `${rows}<br>${ok ? `✅ They ${rule}.` : `❌ They no longer ${rule} — the lines are <b>not parallel</b>.`}${pair === 'vert' ? ' <small>(Vertically opposite angles are equal even without parallel lines.)</small>' : ''}`;
    }
    draw();
  }});

/* ---------- 2. Direct & inverse proportion ---------- */
LAB.sim({id:'proport', title:'Direct and inverse proportion', badge:'🧪 Proportion lab', rule:{cls:[6, 8], subj:['Maths'], re:/Proportional|Ratio|Proportion|Comparing Quantities|Distribute/},
  intro:'In direct proportion, both quantities grow together and y ÷ x stays the same. In inverse proportion, one grows while the other shrinks and x × y stays the same.',
  build(el, L){
    let mode = 'dir', x = 4, k = 12;
    const cv = L.canvas(340, 220), out = L.out();
    L.seg(L.add('<div></div>'), [['dir', '🖊️ Pens & cost'], ['inv', '👷 Workers & days']], mode, v => { mode = v; draw(); });
    const sx = L.slider(L.controls(), 'x', 1, 12, 1, x, v => { x = v; draw(); });
    L.slider(L.controls(), 'Constant', 6, 24, 1, k, v => { k = v; draw(); });
    function draw(){
      const dir = mode === 'dir', y = dir ? k * x : 60 * k / 12 / x * 2, c = cv, ctx = c.ctx; D.clear(c, '#fff');
      const yMax = dir ? 24 * 12 : 60 * 24 / 12 * 2;
      const A = D.axes(c, [0, 12.5], [0, yMax * 1.05], {pad:28, stepY:dir ? 50 : 20});
      const f = t => dir ? k * t : 120 * k / 12 / t;
      const pts = []; for (let t = dir ? 0 : .6; t <= 12.5; t += .1) pts.push([A.X(t), A.Y(Math.min(f(t), yMax * 1.05))]);
      D.line(ctx, pts, L.css(), 3);
      D.line(ctx, [[A.X(x), A.Y(0)], [A.X(x), A.Y(y)], [A.X(0), A.Y(y)]], '#94A3B8', 1.5, [4, 4]);
      D.circle(ctx, A.X(x), A.Y(y), 7, '#F59E0B', '#fff', 2);
      D.text(ctx, dir ? 'pens →' : 'workers →', c.w - 40, c.h - 10, {size:11, color:'#64748B'}); D.text(ctx, dir ? 'cost ₹' : 'days', 30, 12, {size:11, color:'#64748B'});
      const tbl = [1, 2, 3, 4, 6].map(t => `<td>${t}</td>`).join(''), tbl2 = [1, 2, 3, 4, 6].map(t => `<td>${fmt(f(t), 1)}</td>`).join('');
      out.innerHTML = dir
        ? `${x} pens × ₹${k} each = <b>₹${fmt(y, 0)}</b> · y ÷ x = <b>${k}</b> always → <b>direct proportion</b> (straight line through 0)<table class="lab-tbl"><tr><th>pens</th>${tbl}</tr><tr><th>₹</th>${tbl2}</tr></table>`
        : `A wall needs ${fmt(120 * k / 12, 0)} worker-days. ${x} worker${x > 1 ? 's' : ''} take <b>${fmt(y, 1)} days</b> · x × y = <b>${fmt(120 * k / 12, 0)}</b> always → <b>inverse proportion</b> (curve)<table class="lab-tbl"><tr><th>workers</th>${tbl}</tr><tr><th>days</th>${tbl2}</tr></table>`;
    }
    draw();
  }});

/* ---------- 3. Decimal zoom ---------- */
LAB.sim({id:'deczoom', title:'Zoom into decimals', badge:'🔍 Zoom-in model', rule:{cls:[4, 7], subj:['Maths'], re:/Peek Beyond the Point|Decimal|Another Peek/},
  intro:'Zoom into the number line: each step splits one part into ten smaller parts — ones, then tenths, then hundredths.',
  build(el, L){
    let v = 3.47;
    const cv = L.canvas(340, 250), out = L.out();
    L.slider(L.controls(), 'Number', 0, 9.99, .01, v, x => { v = x; draw(); }, x => x.toFixed(2));
    function bar(ctx, y, lo, step, mark, lab, col){
      D.line(ctx, [[20, y], [320, y]], '#334155', 2);
      for (let i = 0; i <= 10; i++){ const x = 20 + i * 30; D.line(ctx, [[x, y - (i % 5 ? 5 : 9)], [x, y + (i % 5 ? 5 : 9)]], '#334155', 1.5); if (i % (step < .1 ? 5 : 1) === 0 || i === 10) D.text(ctx, fmt(lo + i * step, 2), x, y + 18, {size:10, color:'#64748B'}); }
      const px = 20 + (mark - lo) / step * 30; D.circle(ctx, px, y, 6, col, '#fff', 2); D.text(ctx, lab, 20, y - 20, {size:11, color:col, align:'left'});
      return px;
    }
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      const o = Math.floor(v + 1e-9), t = Math.floor(v * 10 + 1e-6) / 10, h = Math.round(v * 100) / 100;
      const x1 = bar(ctx, 45, 0, 1, v, 'ones: 0 → 10', '#6366F1');
      D.rrect(ctx, 20 + o * 30, 36, 30, 18, 3, null, '#F59E0B', 2);
      const x2 = bar(ctx, 130, o, .1, v, `tenths: ${o} → ${o + 1}`, '#10B981');
      D.line(ctx, [[20 + o * 30, 56], [20, 118]], '#F59E0B', 1, [3, 3]); D.line(ctx, [[50 + o * 30, 56], [320, 118]], '#F59E0B', 1, [3, 3]);
      const tt = Math.round((t - o) * 10); D.rrect(ctx, 20 + tt * 30, 121, 30, 18, 3, null, '#EC4899', 2);
      bar(ctx, 215, t, .01, h, `hundredths: ${t.toFixed(1)} → ${(t + .1).toFixed(1)}`, '#EC4899');
      D.line(ctx, [[20 + tt * 30, 141], [20, 203]], '#EC4899', 1, [3, 3]); D.line(ctx, [[50 + tt * 30, 141], [320, 203]], '#EC4899', 1, [3, 3]);
      const hd = Math.round(h * 100) % 10;
      out.innerHTML = `<span class="big">${h.toFixed(2)}</span> = <b>${o}</b> one${o === 1 ? '' : 's'} + <b>${tt}</b> tenth${tt === 1 ? '' : 's'} + <b>${hd}</b> hundredth${hd === 1 ? '' : 's'} = ${Math.round(h * 100)}/100<br><small>Between any two decimals you can always zoom in and find more.</small>`;
    }
    draw();
  }});

/* ---------- 4. Growing dot patterns ---------- */
LAB.sim({id:'dotpattern', title:'Growing number patterns', badge:'🧪 Pattern builder', rule:{cls:[5, 8], subj:['Maths'], re:/Patterns in Mathematics|Number Play|Story of Numbers|Square and A Cube|Power Play/},
  intro:'Number sequences can be drawn as pictures. The picture often shows WHY a rule works — like adding odd numbers always giving a square.',
  build(el, L){
    let kind = 'odd', n = 4;
    const cv = L.canvas(340, 220), out = L.out();
    L.seg(L.add('<div></div>'), [['odd', '1+3+5+…'], ['tri', 'Triangular'], ['sq', 'Squares'], ['rect', 'n × (n+1)']], kind, v => { kind = v; draw(); });
    L.slider(L.controls(), 'n', 1, 9, 1, n, v => { n = v; draw(); });
    const pal = ['#6366F1', '#F59E0B', '#10B981', '#EC4899', '#0EA5E9', '#EF4444', '#8B5CF6', '#14B8A6', '#F97316'];
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const s = Math.min(22, 190 / (n + 1)), x0 = 170 - (n + (kind === 'rect' ? 1 : 0)) * s / 2, y0 = 20;
      let seq = [], total = 0;
      for (let r = 0; r < n + (kind === 'rect' ? 0 : 0); r++) for (let c = 0; c < (kind === 'rect' ? n + 1 : n); c++){
        let show = true, layer = Math.max(r, c);
        if (kind === 'tri'){ show = c <= r; layer = r; }
        if (kind === 'rect'){ layer = c < n ? Math.max(r, c) : Math.max(r, c - 1); }
        if (kind === 'sq') layer = Math.max(r, c);
        if (!show) continue; total++;
        D.circle(ctx, x0 + c * s + s / 2, y0 + r * s + s / 2, s * .38, pal[layer % 9]);
      }
      for (let i = 1; i <= Math.min(n + 2, 9); i++) seq.push(kind === 'odd' ? i * i : kind === 'tri' ? i * (i + 1) / 2 : kind === 'sq' ? i * i : i * (i + 1));
      const txt = {odd:`1 + 3 + 5 + … (${n} odd numbers) = <b>${n}² = ${n * n}</b> — each new colour is an L-shaped odd number.`,
        tri:`1 + 2 + … + ${n} = <b>${n * (n + 1) / 2}</b> = n(n+1)/2 — two triangles make an n × (n+1) rectangle.`,
        sq:`${n} × ${n} = <b>${n * n}</b> — square numbers.`, rect:`${n} × ${n + 1} = <b>${n * (n + 1)}</b> = 2 + 4 + … + ${2 * n} (sum of even numbers).`}[kind];
      out.innerHTML = `${txt}<br>Sequence: ${seq.join(', ')}, … <small>(${total} dots shown)</small>`;
    }
    draw();
  }});

/* ---------- 5. Tangents from an external point ---------- */
LAB.sim({id:'tangents', title:'Tangents from a point', badge:'🧪 Geometry sandbox', rule:{cls:[9, 10], subj:['Maths'], re:/^Circles|Round and Round/},
  intro:'Drag point P. From a point outside a circle you can draw exactly two tangents, and they are always equal in length. A tangent meets the radius at 90°.',
  build(el, L){
    const O = [140, 120], R = 60; let P = [290, 70];
    const cv = L.canvas(340, 240), out = L.out();
    cv.drag((x, y) => { P = [clamp(x, 5, 335), clamp(y, 5, 235)]; draw(); }, (x, y) => { P = [clamp(x, 5, 335), clamp(y, 5, 235)]; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      D.circle(ctx, O[0], O[1], R, '#EEF2FF', '#6366F1', 2.5); D.circle(ctx, O[0], O[1], 3, '#334155'); D.text(ctx, 'O', O[0] - 10, O[1] + 10, {size:12});
      const dx = P[0] - O[0], dy = P[1] - O[1], d = Math.hypot(dx, dy);
      if (d <= R + 1){ D.circle(ctx, P[0], P[1], 7, '#DC2626', '#fff', 2); out.innerHTML = d < R - 1 ? '❌ P is <b>inside</b> the circle — no tangent can be drawn.' : '📍 P is <b>on</b> the circle — exactly one tangent.'; return; }
      const base = Math.atan2(dy, dx), a = Math.acos(R / d), T = [base + a, base - a].map(t => [O[0] + R * Math.cos(t), O[1] + R * Math.sin(t)]);
      T.forEach((t, i) => { D.line(ctx, [P, t], i ? '#10B981' : '#F59E0B', 3); D.line(ctx, [O, t], '#94A3B8', 1.5, [4, 3]);
        const ux = (O[0] - t[0]) / R, uy = (O[1] - t[1]) / R, vx = (P[0] - t[0]) / Math.hypot(P[0] - t[0], P[1] - t[1]), vy = (P[1] - t[1]) / Math.hypot(P[0] - t[0], P[1] - t[1]);
        D.line(ctx, [[t[0] + ux * 9, t[1] + uy * 9], [t[0] + ux * 9 + vx * 9, t[1] + uy * 9 + vy * 9], [t[0] + vx * 9, t[1] + vy * 9]], '#334155', 1.2);
        D.circle(ctx, t[0], t[1], 4, '#334155'); D.text(ctx, i ? 'B' : 'A', t[0] + (t[0] - O[0]) / R * 12, t[1] + (t[1] - O[1]) / R * 12, {size:12}); });
      D.line(ctx, [O, P], '#CBD5E1', 1, [2, 4]);
      D.circle(ctx, P[0], P[1], 8, '#DC2626', '#fff', 2); D.text(ctx, 'P', P[0] + 12, P[1] - 10, {size:13});
      const unit = R / 3, op = d / unit, pa = Math.sqrt(op * op - 9);
      out.innerHTML = `Radius = 3 cm · OP = <b>${fmt(op, 2)} cm</b><br>PA = PB = √(OP² − r²) = √(${fmt(op * op, 2)} − 9) = <b>${fmt(pa, 2)} cm</b> · ∠OAP = ∠OBP = 90°`;
    }
    draw();
  }});

/* ---------- 6. Surface area & volume ---------- */
LAB.sim({id:'solidcalc', title:'Cylinder, cone and sphere', badge:'🧊 3D model', rule:{cls:[8, 10], subj:['Maths'], re:/Surface Areas? and Volumes?|Mensuration|Solids/},
  intro:'Change the radius and height. A cone holds exactly one-third of a cylinder with the same base and height; a sphere that fits inside holds two-thirds.',
  build(el, L){
    let sh = 'cyl', r = 3, h = 6;
    const cv = L.canvas(340, 230), out = L.out();
    L.seg(L.add('<div></div>'), [['cyl', 'Cylinder'], ['cone', 'Cone'], ['sph', 'Sphere'], ['hemi', 'Hemisphere'], ['cmp', '⚖️ Compare']], sh, v => { sh = v; draw(); });
    L.slider(L.controls(), 'Radius r (cm)', 1, 7, .5, r, v => { r = v; draw(); });
    L.slider(L.controls(), 'Height h (cm)', 1, 14, .5, h, v => { h = v; draw(); });
    const P = Math.PI;
    function solid(ctx, kind, cx, by, rr, hh, col){
      const ry = rr * .3; ctx.save(); ctx.fillStyle = col + '44'; ctx.strokeStyle = col; ctx.lineWidth = 2;
      if (kind === 'cyl'){ ctx.beginPath(); ctx.ellipse(cx, by, rr, ry, 0, 0, Math.PI); ctx.lineTo(cx - rr, by - hh); ctx.ellipse(cx, by - hh, rr, ry, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(cx, by - hh, rr, ry, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.ellipse(cx, by, rr, ry, 0, Math.PI, TAU); ctx.stroke(); }
      if (kind === 'cone'){ ctx.beginPath(); ctx.moveTo(cx - rr, by); ctx.lineTo(cx, by - hh); ctx.lineTo(cx + rr, by); ctx.ellipse(cx, by, rr, ry, 0, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.ellipse(cx, by, rr, ry, 0, Math.PI, TAU); ctx.stroke(); }
      if (kind === 'sph'){ ctx.beginPath(); ctx.arc(cx, by - rr, rr, 0, TAU); ctx.fill(); ctx.stroke(); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.ellipse(cx, by - rr, rr, ry, 0, 0, TAU); ctx.stroke(); }
      if (kind === 'hemi'){ ctx.beginPath(); ctx.ellipse(cx, by - rr, rr, ry, 0, 0, Math.PI); ctx.arc(cx, by - rr, rr, Math.PI, 0, true); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(cx, by - rr, rr, ry, 0, 0, TAU); ctx.stroke(); }
      ctx.restore();
    }
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const k = Math.min(12, 180 / Math.max(2 * r, h, 2 * r)), col = L.css();
      const l = Math.hypot(r, h);
      if (sh === 'cmp'){
        const kk = Math.min(10, 70 / r); solid(ctx, 'cyl', 60, 200, r * kk, 2 * r * kk, '#6366F1'); solid(ctx, 'cone', 170, 200, r * kk, 2 * r * kk, '#F59E0B'); solid(ctx, 'sph', 280, 200, r * kk, 0, '#10B981');
        const vc = P * r * r * 2 * r; [['Cylinder', vc, '#6366F1', 60], ['Cone', vc / 3, '#F59E0B', 170], ['Sphere', vc * 2 / 3, '#10B981', 280]].forEach(([n, v, c, x]) => D.text(ctx, `${n}: ${fmt(v, 1)}`, x, 222, {size:11, color:c}));
        out.innerHTML = `With height = diameter (${2 * r} cm): cone : sphere : cylinder = <b>1 : 2 : 3</b><br><small>Archimedes was so proud of this that he asked for it on his tomb.</small>`; return; }
      solid(ctx, sh, 170, 205, r * k, (sh === 'sph' || sh === 'hemi') ? 0 : h * k, col);
      const F = {cyl:[`CSA = 2πrh = <b>${fmt(2 * P * r * h, 2)}</b> cm²`, `TSA = 2πr(r + h) = <b>${fmt(2 * P * r * (r + h), 2)}</b> cm²`, `V = πr²h = <b>${fmt(P * r * r * h, 2)}</b> cm³`],
        cone:[`slant l = √(r² + h²) = ${fmt(l, 2)} cm`, `CSA = πrl = <b>${fmt(P * r * l, 2)}</b> cm² · TSA = πr(l + r) = <b>${fmt(P * r * (l + r), 2)}</b> cm²`, `V = ⅓πr²h = <b>${fmt(P * r * r * h / 3, 2)}</b> cm³`],
        sph:[`SA = 4πr² = <b>${fmt(4 * P * r * r, 2)}</b> cm²`, `V = ⁴⁄₃πr³ = <b>${fmt(4 / 3 * P * r ** 3, 2)}</b> cm³`, `<small>(height is not needed for a sphere)</small>`],
        hemi:[`CSA = 2πr² = <b>${fmt(2 * P * r * r, 2)}</b> cm² · TSA = 3πr² = <b>${fmt(3 * P * r * r, 2)}</b> cm²`, `V = ⅔πr³ = <b>${fmt(2 / 3 * P * r ** 3, 2)}</b> cm³`, '']}[sh];
      out.innerHTML = F.filter(Boolean).join('<br>');
    }
    draw();
  }});

/* ---------- 7. Homologous series builder ---------- */
LAB.sim({id:'homolog', title:'Homologous series builder', badge:'🧪 Molecule builder', rule:{cls:[10, 12], subj:['Science', 'Chemistry'], re:/Carbon and its Compounds|Hydrocarbons|Organic Chemistry|Haloalkanes|Alcohols|Aldehydes|Amines/},
  intro:'Pick a family and add carbon atoms. Each new member differs by one –CH₂– unit (14 u). The functional group decides the name ending and the chemical behaviour.',
  build(el, L){
    const PRE = ['', 'meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct'];
    const FAM = {
      ane:{n:'Alkane', min:1, gen:'CₙH₂ₙ₊₂', H:n => 2 * n + 2, O:0, N:0, Cl:0, name:n => PRE[n] + 'ane', cond:n => n === 1 ? 'CH₄' : 'CH₃' + '–CH₂'.repeat(n - 2) + '–CH₃', grp:'', col:'#64748B'},
      ene:{n:'Alkene', min:2, gen:'CₙH₂ₙ', H:n => 2 * n, O:0, N:0, Cl:0, name:n => PRE[n] + (n >= 4 ? '-1-ene' : 'ene'), cond:n => n === 2 ? 'CH₂=CH₂' : 'CH₂=CH' + '–CH₂'.repeat(n - 3) + '–CH₃', grp:'C=C', col:'#0EA5E9'},
      yne:{n:'Alkyne', min:2, gen:'CₙH₂ₙ₋₂', H:n => 2 * n - 2, O:0, N:0, Cl:0, name:n => PRE[n] + (n >= 4 ? '-1-yne' : 'yne'), cond:n => n === 2 ? 'HC≡CH' : 'HC≡C' + '–CH₂'.repeat(n - 3) + '–CH₃', grp:'C≡C', col:'#8B5CF6'},
      ol:{n:'Alcohol', min:1, gen:'CₙH₂ₙ₊₁OH', H:n => 2 * n + 2, O:1, N:0, Cl:0, name:n => PRE[n] + (n >= 3 ? 'an-1-ol' : 'anol'), cond:n => n === 1 ? 'CH₃–OH' : 'CH₃' + '–CH₂'.repeat(n - 2) + '–CH₂–OH', grp:'–OH', col:'#EF4444'},
      al:{n:'Aldehyde', min:1, gen:'CₙH₂ₙO', H:n => 2 * n, O:1, N:0, Cl:0, name:n => PRE[n] + 'anal', cond:n => n === 1 ? 'H–CHO' : 'CH₃' + '–CH₂'.repeat(n - 2) + '–CHO', grp:'–CHO', col:'#F59E0B'},
      oic:{n:'Carboxylic acid', min:1, gen:'CₙH₂ₙO₂', H:n => 2 * n, O:2, N:0, Cl:0, name:n => PRE[n] + 'anoic acid', cond:n => n === 1 ? 'H–COOH' : 'CH₃' + '–CH₂'.repeat(n - 2) + '–COOH', grp:'–COOH', col:'#DC2626'},
      cl:{n:'Haloalkane', min:1, gen:'CₙH₂ₙ₊₁Cl', H:n => 2 * n + 1, O:0, N:0, Cl:1, name:n => (n >= 3 ? '1-chloro' : 'chloro') + PRE[n] + 'ane', cond:n => n === 1 ? 'CH₃–Cl' : 'CH₃' + '–CH₂'.repeat(n - 2) + '–CH₂–Cl', grp:'–Cl', col:'#10B981'},
      am:{n:'Amine', min:1, gen:'CₙH₂ₙ₊₁NH₂', H:n => 2 * n + 3, O:0, N:1, Cl:0, name:n => PRE[n] + (n >= 3 ? 'an-1-amine' : 'anamine'), cond:n => n === 1 ? 'CH₃–NH₂' : 'CH₃' + '–CH₂'.repeat(n - 2) + '–CH₂–NH₂', grp:'–NH₂', col:'#2563EB'}};
    let f = 'ane', n = 3;
    const cv = L.canvas(340, 150), out = L.out();
    L.seg(L.add('<div></div>'), Object.entries(FAM).map(([k, v]) => [k, v.n]), f, v => { f = v; if (n < FAM[f].min) sl.set(FAM[f].min), n = FAM[f].min; draw(); });
    const sl = L.slider(L.controls(), 'Carbon atoms', 1, 8, 1, n, v => { n = Math.max(v, FAM[f].min); draw(); });
    function draw(){
      const F = FAM[f], ctx = cv.ctx; D.clear(cv, '#fff');
      const sp = Math.min(38, 260 / n), x0 = 170 - (n - 1) * sp / 2 - (F.grp ? 20 : 0);
      for (let i = 0; i < n; i++){ const x = x0 + i * sp, y = 75 + (i % 2 ? -14 : 14);
        if (i){ const px = x0 + (i - 1) * sp, py = 75 + ((i - 1) % 2 ? -14 : 14), dbl = i === 1 && (f === 'ene' || f === 'yne');
          D.line(ctx, [[px, py], [x, y]], dbl ? F.col : '#334155', 3); if (dbl){ const nx = -(y - py), ny = x - px, m = Math.hypot(nx, ny); D.line(ctx, [[px + nx / m * 5, py + ny / m * 5], [x + nx / m * 5, y + ny / m * 5]], F.col, 2); if (f === 'yne') D.line(ctx, [[px - nx / m * 5, py - ny / m * 5], [x - nx / m * 5, y - ny / m * 5]], F.col, 2); } }
        D.circle(ctx, x, y, 13, '#1E293B'); D.text(ctx, 'C', x, y + 1, {size:12, color:'#fff'}); }
      if (F.grp && f !== 'ene' && f !== 'yne'){ const lx = x0 + (n - 1) * sp, ly = 75 + ((n - 1) % 2 ? -14 : 14); D.line(ctx, [[lx + 13, ly], [lx + 34, ly]], '#334155', 3); D.rrect(ctx, lx + 34, ly - 14, 60, 28, 8, F.col + '22', F.col, 2); D.text(ctx, F.grp, lx + 64, ly + 1, {size:13, color:F.col}); }
      const mass = 12 * n + F.H(n) + 16 * F.O + 14 * F.N + 35.5 * F.Cl;
      const mf = 'C' + (n > 1 ? SUB(n) : '') + 'H' + SUB(F.H(n)) + (F.N ? 'N' : '') + (F.O ? 'O' + (F.O > 1 ? SUB(F.O) : '') : '') + (F.Cl ? 'Cl' : '');
      D.text(ctx, F.cond(n), 170, 130, {size:14, color:'#334155'});
      out.innerHTML = `<span class="big">${F.name(n)}</span><br>Molecular formula <b>${mf}</b> · general formula ${F.gen} · molar mass <b>${fmt(mass, 1)} g/mol</b><br><small>Next member adds –CH₂– (+14 u) · boiling point rises as the chain grows.${F.grp ? ` Functional group: <b>${F.grp}</b>.` : ' Only single C–C bonds: saturated.'}</small>`;
    }
    draw();
  }});

/* ---------- 8. Reaction order & half-life ---------- */
LAB.sim({id:'kinetics', title:'Rate law and half-life', badge:'📈 Live graph', rule:{cls:[11, 12], subj:['Chemistry'], re:/Chemical Kinetics|Equilibrium/},
  intro:'For a zero-order reaction, concentration falls in a straight line and the half-life depends on the starting amount. For a first-order reaction, it falls as a curve and every half-life is the same.',
  build(el, L){
    let ord = 1, k = .2, A0 = 1;
    const cv = L.canvas(340, 220), out = L.out();
    L.seg(L.add('<div></div>'), [['0', 'Zero order'], ['1', 'First order']], '1', v => { ord = +v; draw(); });
    L.slider(L.controls(), 'Rate constant k', .05, .5, .01, k, v => { k = v; draw(); }, v => v.toFixed(2));
    L.slider(L.controls(), 'Starting [A]₀ (M)', .2, 1, .05, A0, v => { A0 = v; draw(); }, v => v.toFixed(2) + ' M');
    function draw(){
      const c = cv, ctx = c.ctx; D.clear(c, '#fff'); const T = 30;
      const A = D.axes(c, [0, T], [0, 1.05], {pad:28, stepY:.2, step:5});
      const f = t => ord ? A0 * Math.exp(-k * t) : Math.max(0, A0 - k * t * .1);
      const kk = ord ? k : k * .1;
      const pts = []; for (let t = 0; t <= T; t += .2) pts.push([A.X(t), A.Y(f(t))]); D.line(ctx, pts, L.css(), 3);
      const half = ord ? Math.LN2 / kk : A0 / (2 * kk);
      let tt = 0, lvl = A0; for (let i = 0; i < 4 && tt + (ord ? half : lvl / (2 * kk)) <= T; i++){ const h = ord ? half : lvl / (2 * kk); tt += h; lvl /= 2; D.line(ctx, [[A.X(tt), A.Y(0)], [A.X(tt), A.Y(lvl)], [A.X(0), A.Y(lvl)]], '#F59E0B', 1.2, [4, 3]); D.text(ctx, `t½${i ? '×' + (i + 1) : ''}`, A.X(tt), A.Y(0) - 8, {size:9, color:'#B45309'}); }
      D.text(ctx, '[A] (M)', 32, 12, {size:11, color:'#64748B'}); D.text(ctx, 'time (min) →', c.w - 45, c.h - 8, {size:11, color:'#64748B'});
      out.innerHTML = ord
        ? `First order: rate = k[A] · [A] = [A]₀e<sup>−kt</sup><br>t½ = 0.693 / k = <b>${fmt(half, 2)} min</b> — the same every time, whatever [A]₀. <small>(Radioactive decay is first order.)</small>`
        : `Zero order: rate = k (here ${fmt(kk, 3)} M/min) · [A] = [A]₀ − kt<br>t½ = [A]₀ / 2k = <b>${fmt(half, 2)} min</b> — each half-life is <b>half as long</b> as the one before.`;
    }
    draw();
  }});

/* ---------- 9. Budget line & consumer's choice ---------- */
LAB.sim({id:'budgetline', title:'Budget line and best choice', badge:'📈 Economics graph', rule:{cls:[11, 12], subj:['Economics'], re:/Consumer Behaviour|Consumer's Equilibrium|Demand/},
  intro:'The budget line shows every bundle a consumer can just afford. The best bundle is where an indifference curve just touches it — there, MRS = Px ÷ Py.',
  build(el, L){
    let M = 120, px = 6, py = 4;
    const cv = L.canvas(340, 250), out = L.out();
    L.slider(L.controls(), 'Income M (₹)', 40, 200, 10, M, v => { M = v; draw(); }, v => '₹' + v);
    L.slider(L.controls(), 'Price of X (₹)', 2, 12, 1, px, v => { px = v; draw(); }, v => '₹' + v);
    L.slider(L.controls(), 'Price of Y (₹)', 2, 12, 1, py, v => { py = v; draw(); }, v => '₹' + v);
    function draw(){
      const c = cv, ctx = c.ctx; D.clear(c, '#fff'); const A = D.axes(c, [0, 50], [0, 50], {pad:28, step:10, stepY:10});
      const xi = M / px, yi = M / py; D.line(ctx, [[A.X(0), A.Y(Math.min(yi, 50))], [A.X(Math.min(xi, 50 * (1 - 0) )), A.Y(Math.max(0, yi - Math.min(xi, 50) * py / px * 0 ))]], 'transparent');
      // shade affordable set
      ctx.beginPath(); ctx.moveTo(A.X(0), A.Y(0)); ctx.lineTo(A.X(0), A.Y(Math.min(yi, 50))); const pts = []; for (let x = 0; x <= Math.min(xi, 50); x += .25){ const y = (M - px * x) / py; if (y <= 50) pts.push([A.X(x), A.Y(y)]); } pts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(A.X(Math.min(xi, 50)), A.Y(0)); ctx.closePath(); ctx.fillStyle = '#E0E7FF'; ctx.fill();
      D.line(ctx, pts, '#4F46E5', 3);
      const xs = M / (2 * px), ys = M / (2 * py), U = xs * ys;
      const ic = []; for (let x = .5; x <= 50; x += .25){ const y = U / x; if (y <= 50) ic.push([A.X(x), A.Y(y)]); } D.line(ctx, ic, '#F59E0B', 2.5);
      D.circle(ctx, A.X(xs), A.Y(ys), 7, '#DC2626', '#fff', 2);
      D.text(ctx, 'good Y', 34, 12, {size:11, color:'#64748B'}); D.text(ctx, 'good X →', c.w - 36, c.h - 8, {size:11, color:'#64748B'});
      out.innerHTML = `Budget line: ${px}X + ${py}Y = ${M} · slope = −Px/Py = <b>−${fmt(px / py, 2)}</b><br>Best bundle (🔴): <b>${fmt(xs, 1)} X</b> and <b>${fmt(ys, 1)} Y</b> — the indifference curve touches the line, so MRS = ${fmt(px / py, 2)}.<br><small>Raise income → the line shifts out parallel. Change one price → it swings round.</small>`;
    }
    draw();
  }});

/* ---------- 10. Hydraulic lift & pressure in fluids ---------- */
LAB.sim({id:'hydraulic', title:'Hydraulic lift (Pascal’s law)', badge:'🧪 Fluid sandbox', rule:{cls:[8, 11], subj:['Science', 'Physics'], re:/Fluids|Pressure|Exploring Forces|Force and Pressure/},
  intro:'Pressure applied to a trapped liquid spreads equally everywhere. A small push on a small piston becomes a big lift on a large piston — that is how car lifts and brakes work.',
  build(el, L){
    let F = 100, a = 10, A = 200, push = 0;
    const cv = L.canvas(340, 220), out = L.out();
    L.slider(L.controls(), 'Effort on small piston (N)', 20, 300, 10, F, v => { F = v; draw(); }, v => v + ' N');
    L.slider(L.controls(), 'Small piston area (cm²)', 5, 40, 5, a, v => { a = v; draw(); }, v => v + ' cm²');
    L.slider(L.controls(), 'Large piston area (cm²)', 50, 600, 50, A, v => { A = v; draw(); }, v => v + ' cm²');
    L.btn(L.add('<div class="row"></div>'), '⬇️ Push the small piston', () => { push = 1; }, 'pri');
    let lift = 0;
    L.loop(dt => { if (push){ lift = Math.min(1, lift + dt * .8); if (lift >= 1) push = 0; } else lift = Math.max(0, lift - dt * .3); draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      const ws = Math.sqrt(a) * 6, wl = Math.sqrt(A) * 4.2, dropS = 50 * lift, riseL = 50 * lift * a / A;
      D.rrect(ctx, 30, 180, 280, 30, 4, '#BAE6FD', '#0369A1', 2);
      D.rrect(ctx, 70 - ws / 2, 70 + dropS, ws, 110 - dropS, 0, '#BAE6FD', null); D.line(ctx, [[70 - ws / 2, 60], [70 - ws / 2, 180]], '#0369A1', 2); D.line(ctx, [[70 + ws / 2, 60], [70 + ws / 2, 180]], '#0369A1', 2);
      D.rrect(ctx, 70 - ws / 2, 62 + dropS, ws, 8, 2, '#475569'); D.arrow(ctx, 70, 20 + dropS, 70, 58 + dropS, '#DC2626', 3); D.text(ctx, `${F} N`, 70, 12 + dropS, {size:11, color:'#DC2626'});
      const cx = 240; D.rrect(ctx, cx - wl / 2, 110 - riseL, wl, 70 + riseL, 0, '#BAE6FD', null); D.line(ctx, [[cx - wl / 2, 60], [cx - wl / 2, 180]], '#0369A1', 2); D.line(ctx, [[cx + wl / 2, 60], [cx + wl / 2, 180]], '#0369A1', 2);
      D.rrect(ctx, cx - wl / 2, 102 - riseL, wl, 8, 2, '#475569'); D.text(ctx, '🚗', cx, 84 - riseL, {size:30});
      const P = F / (a * 1e-4), out2 = P * A * 1e-4;
      out.innerHTML = `Pressure = F ÷ a = ${F} ÷ ${a} cm² = <b>${fmt(P / 1000, 1)} kPa</b> — the same everywhere in the oil<br>Lifting force = P × A = <b>${fmt(out2, 0)} N</b> (×${fmt(A / a, 1)}) · the big piston moves only ${fmt(a / A, 3)} as far.<br><small>Energy is not created: force × distance stays the same.</small>`;
    }
    draw();
  }});

/* ---------- 11. Weight on other worlds ---------- */
LAB.sim({id:'planetweight', title:'Your weight on other worlds', badge:'🧪 Gravity lab', rule:{cls:[8, 11], subj:['Science', 'Physics'], re:/Gravitation|Exploring Forces|Force and Laws|Work, Energy/},
  intro:'Your mass is the same everywhere, but your weight (mass × g) changes with the pull of gravity on each world.',
  build(el, L){
    const W = [['Moon', '🌕', 1.62], ['Mercury', '☿️', 3.7], ['Mars', '🔴', 3.71], ['Venus', '🟡', 8.87], ['Earth', '🌍', 9.8], ['Saturn', '🪐', 10.44], ['Jupiter', '🟠', 24.79]];
    let m = 40;
    const cv = L.canvas(340, 230), out = L.out();
    L.slider(L.controls(), 'Your mass (kg)', 10, 100, 1, m, v => { m = v; draw(); }, v => v + ' kg');
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const max = 100 * 24.79;
      W.forEach(([n, e, g], i) => { const y = 18 + i * 30, w = m * g, len = w / max * 210;
        D.text(ctx, e + ' ' + n, 8, y, {size:12, align:'left'}); D.rrect(ctx, 92, y - 9, Math.max(3, len), 18, 5, n === 'Earth' ? '#10B981' : L.css(), null);
        D.text(ctx, `${fmt(w, 0)} N`, 98 + len, y, {size:11, align:'left', color:'#334155'}); });
      out.innerHTML = `Mass = <b>${m} kg</b> everywhere · Weight on Earth = ${m} × 9.8 = <b>${fmt(m * 9.8, 0)} N</b><br>On the Moon you weigh about <b>⅙</b> as much (${fmt(m * 1.62, 0)} N); on Jupiter about <b>2.5 times</b> (${fmt(m * 24.79, 0)} N).`;
    }
    draw();
  }});

/* ---------- 12. T-accounts & trial balance ---------- */
LAB.sim({id:'taccount', title:'From journal to trial balance', badge:'🧪 Accounts sandbox', rule:{cls:[11, 11], subj:['Accountancy'], re:/Recording of Transactions|Trial Balance|Introduction to Accounting|Theory Base|Accounting Equation/},
  intro:'Record each transaction: one account is debited and another credited by the same amount. Post them to the ledger, and the trial balance always agrees.',
  build(el, L){
    const TX = [['Started business with cash', 'Cash', 'Capital', 50000], ['Bought goods for cash', 'Purchases', 'Cash', 10000], ['Bought goods on credit from Ravi', 'Purchases', 'Ravi', 8000], ['Sold goods for cash', 'Cash', 'Sales', 15000], ['Paid rent', 'Rent', 'Cash', 2000], ['Paid Ravi', 'Ravi', 'Cash', 5000], ['Bought furniture for cash', 'Furniture', 'Cash', 6000]];
    let done = [];
    const list = L.add('<div style="display:flex;flex-wrap:wrap;gap:6px"></div>'), jr = L.add('<div class="wm" style="text-align:left;font-size:14px"></div>'), led = L.add('<div></div>'), row = L.add('<div class="row"></div>');
    L.btn(row, '↺ Start again', () => { done = []; draw(); });
    TX.forEach((t, i) => L.btn(list, `${i + 1}. ${t[0]} ${inr(t[3])}`, () => { if (!done.includes(i)){ done.push(i); draw(); L.speak(`${t[1]} account debit, ${t[2]} account credit, ${t[3]} rupees`); } }));
    function draw(){
      [...list.children].forEach((b, i) => { b.disabled = done.includes(i); b.style.opacity = done.includes(i) ? .45 : 1; });
      const last = done[done.length - 1];
      jr.innerHTML = last == null ? '<div>👆 Tap a transaction to record it.</div>' : `<div style="width:100%"><div><b>Journal entry</b> <small>(${TX[last][0]})</small></div><div style="display:flex;justify-content:space-between"><span>${TX[last][1]} A/c ……… <b>Dr</b></span><span>${inr(TX[last][3])}</span></div><div style="display:flex;justify-content:space-between;padding-left:22px"><span>To ${TX[last][2]} A/c</span><span>${inr(TX[last][3])}</span></div></div>`;
      const acc = {}; done.forEach(i => { const [, dr, cr, amt] = TX[i]; (acc[dr] = acc[dr] || {dr:0, cr:0}).dr += amt; (acc[cr] = acc[cr] || {dr:0, cr:0}).cr += amt; });
      let tD = 0, tC = 0;
      const rows = Object.entries(acc).map(([n, v]) => { const b = v.dr - v.cr; if (b > 0) tD += b; else tC += -b; return `<tr><td>${n}</td><td>${b > 0 ? inr(b) : ''}</td><td>${b < 0 ? inr(-b) : ''}</td></tr>`; }).join('');
      led.innerHTML = done.length ? `<table class="lab-tbl" style="width:100%"><tr><th>Trial balance</th><th>Dr</th><th>Cr</th></tr>${rows}<tr><th>Total</th><th>${inr(tD)}</th><th>${inr(tC)}</th></tr></table><div style="margin-top:6px">${tD === tC ? '✅ Totals agree — every debit had an equal credit.' : '❌'}</div>` : '';
    }
    draw();
  }});

/* ---------- motion journeys ---------- */
const J = (id, title, re, subj, cls, tok, loop, n) => ({id, title, rule:{cls, subj, re}, tok, loop, n});
[
 J('j-bill', 'How a bill becomes a law', /Legislature|Parliament|Law|Making Laws/, ['Social Science', 'Political Science'], [8, 11], '📜', false,
   [['💡', 'Bill introduced', 60, 45, 'A minister or member introduces a bill in either House (a Money Bill only in Lok Sabha).'], ['🗣️', 'Debate & committee', 175, 45, 'Read, discussed clause by clause, often sent to a committee.'], ['🗳️', 'Vote in the first House', 290, 120, 'Passed by majority.'], ['🏛️', 'Second House', 230, 230, 'Same process in the other House; a deadlock can lead to a joint sitting.'], ['✍️', 'President’s assent', 110, 230, 'The President signs (or returns it once for reconsideration).'], ['📗', 'It becomes an Act', 60, 140, 'Published in the Gazette — now it is law.']]),
 J('j-courts', 'The path of a case', /Judiciary/, ['Social Science', 'Political Science'], [8, 11], '⚖️', false,
   [['🏢', 'District / subordinate court', 60, 230, 'Most cases start here.'], ['🏛️', 'High Court', 170, 140, 'Appeal from the district court; highest court in the state.'], ['🇮🇳', 'Supreme Court', 280, 45, 'Highest court; its decisions bind all courts in India.'], ['📝', 'PIL', 280, 200, 'Public Interest Litigation lets anyone approach the High Court or Supreme Court for the public good.'], ['🛡️', 'Independence', 60, 60, 'Judges cannot be removed easily — so courts can check the government.']]),
 J('j-election', 'How India votes', /Elections?|Franchise|Election and Representation/, ['Social Science', 'Political Science'], [8, 11], '🗳️', false,
   [['🗺️', 'Constituencies', 60, 45, 'The country is divided into areas; each elects one representative.'], ['📋', 'Voters’ list', 175, 45, 'Every citizen aged 18+ can vote — universal adult franchise.'], ['🧑‍💼', 'Nomination', 290, 120, 'Candidates file papers, declare assets and criminal cases.'], ['📢', 'Campaign', 230, 230, 'Model Code of Conduct applies; campaigning stops 48 hours before polling.'], ['☝️', 'Polling (EVM + VVPAT)', 110, 230, 'Secret ballot; ink mark on the finger.'], ['🏆', 'Counting & result', 60, 140, 'First-past-the-post: the candidate with the most votes wins. Run by the Election Commission.']]),
 J('j-panchayat', 'Grassroots democracy', /Grassroots|Local Government|Panchayat/, ['Social Science', 'Political Science'], [6, 11], '🏡', false,
   [['👥', 'Gram Sabha', 60, 45, 'All adult voters of the village — approves plans and checks the Panchayat.'], ['🏠', 'Gram Panchayat', 175, 45, 'Elected ward members and the Sarpanch; water, roads, sanitation.'], ['🏘️', 'Panchayat Samiti', 290, 120, 'Block level — links many villages.'], ['🗺️', 'Zila Parishad', 230, 230, 'District level planning.'], ['🏙️', 'Urban bodies', 110, 230, 'Municipal Corporations (big cities), Municipal Councils, Nagar Panchayats.'], ['📜', '73rd & 74th Amendments', 60, 140, '1992: elections every 5 years, one-third seats reserved for women.']]),
 J('j-circulation', 'Double circulation of blood', /Body Fluids|Life Processes|Circulation/, ['Biology', 'Science'], [10, 11], '🩸', true,
   [['🫀', 'Right atrium', 110, 60, 'Deoxygenated blood from the body enters.'], ['⬇️', 'Right ventricle', 110, 160, 'Pumps it to the lungs (pulmonary artery).'], ['🫁', 'Lungs', 50, 260, 'Blood drops CO₂ and picks up O₂.'], ['🫀', 'Left atrium', 230, 60, 'Oxygenated blood returns (pulmonary vein).'], ['💪', 'Left ventricle', 230, 160, 'Thickest wall — pumps blood to the whole body through the aorta.'], ['🧍', 'Body', 290, 260, 'Cells take O₂; blood returns through veins. Two loops = double circulation.']]),
 J('j-flow', 'Circular flow of income', /Macroeconomics: Introduction|National Income|Introductory Macro/, ['Economics'], [12, 12], '💰', true,
   [['🏠', 'Households', 60, 140, 'Own land, labour, capital and enterprise.'], ['🧑‍🏭', 'Factor services', 170, 45, 'Households supply factors to firms…'], ['🏭', 'Firms', 280, 140, '…and firms produce goods and services.'], ['💵', 'Factor income', 170, 100, 'Rent, wages, interest and profit flow to households.'], ['🛒', 'Spending', 170, 235, 'Households spend income on goods — money returns to firms.'], ['📊', 'Three ways to measure', 170, 180, 'Product = Income = Expenditure: all three give the same national income.']]),
 J('j-staffing', 'The staffing process', /Staffing/, ['Business Studies'], [12, 12], '🧑‍💼', false,
   [['📊', 'Estimate manpower', 60, 45, 'How many people, with what skills?'], ['📣', 'Recruitment', 175, 45, 'Attract candidates (internal or external sources).'], ['🔍', 'Selection', 290, 120, 'Tests and interviews to choose the best.'], ['🤝', 'Placement & orientation', 230, 230, 'Fit the person to the job; introduce them to the organisation.'], ['🎓', 'Training & development', 110, 230, 'Improve skills and grow careers.'], ['⭐', 'Appraisal & compensation', 60, 140, 'Judge performance; pay and promote fairly.']]),
 J('j-control', 'The controlling process', /Controlling/, ['Business Studies'], [12, 12], '🎯', true,
   [['🎯', 'Set standards', 170, 35, 'e.g. 1,000 units a day.'], ['📏', 'Measure performance', 290, 120, 'Actual output: 900 units.'], ['⚖️', 'Compare', 230, 240, 'Shortfall of 100 units.'], ['🔎', 'Analyse deviations', 110, 240, 'Critical point control & management by exception — focus on what matters.'], ['🛠️', 'Corrective action', 50, 120, 'Repair the machine, train workers, or revise the standard.']]),
 J('j-natind', 'Road to Indian independence', /Nationalism in India|Gandhi|Long Road to Independence|Nationalist Movement/, ['Social Science', 'History'], [8, 12], '🇮🇳', false,
   [['🌾', '1917 Champaran', 60, 45, 'Gandhiji’s first satyagraha in India, for indigo farmers.'], ['🩸', '1919 Jallianwala Bagh', 175, 45, 'Massacre in Amritsar after the Rowlatt Act protests.'], ['🧵', '1920 Non-Cooperation', 290, 120, 'Boycott of foreign cloth, schools and courts; called off after Chauri Chaura (1922).'], ['🧂', '1930 Dandi March', 230, 230, 'Civil Disobedience begins by breaking the salt law.'], ['✊', '1942 Quit India', 110, 230, '"Do or die."'], ['🎆', '1947 Independence', 60, 140, '15 August 1947 — India becomes free; the country is partitioned.']]),
 J('j-europe', 'Nationalism in Europe', /Nationalism in Europe/, ['Social Science'], [10, 10], '🏰', false,
   [['🇫🇷', '1789 French Revolution', 60, 45, 'Ideas of la patrie and le citoyen — the nation belongs to its people.'], ['📜', '1804 Napoleonic Code', 175, 45, 'Equality before law; spread across Europe.'], ['🤝', '1815 Vienna Congress', 290, 120, 'Conservative powers restore monarchies.'], ['🔥', '1848 Revolutions', 230, 230, 'Liberals demand constitutions and nation-states.'], ['🇮🇹', '1861 Italy unified', 110, 230, 'Mazzini, Cavour and Garibaldi.'], ['🇩🇪', '1871 Germany unified', 60, 140, 'Bismarck — "blood and iron"; Kaiser William I.']]),
 J('j-coldwar', 'The end of bipolarity', /End of Bipolarity|Cold War/, ['Political Science'], [12, 12], '🧱', false,
   [['🔧', '1985 Gorbachev', 60, 45, 'Perestroika (restructuring) and glasnost (openness).'], ['🧱', '1989 Berlin Wall falls', 175, 45, 'Eastern Europe breaks free of Soviet control.'], ['🏳️', '1991 USSR dissolves', 290, 120, '15 independent republics; the CIS is formed.'], ['💥', 'Shock therapy', 230, 230, 'Sudden shift to capitalism — prices soared, industries collapsed.'], ['🌐', 'Unipolar world', 110, 230, 'The USA is the only superpower.'], ['🇮🇳', 'India’s ties', 60, 140, 'India keeps good relations with Russia — defence, energy, a multipolar world.']]),
 J('j-rdna', 'Making insulin with recombinant DNA', /Biotechnology/, ['Biology'], [12, 12], '🧬', false,
   [['✂️', 'Cut the gene', 60, 45, 'A restriction enzyme cuts out the human insulin gene.'], ['⭕', 'Cut the plasmid', 175, 45, 'The same enzyme opens a bacterial plasmid (sticky ends match).'], ['🔗', 'Join', 290, 120, 'DNA ligase joins the gene into the plasmid — recombinant DNA.'], ['🦠', 'Insert into bacteria', 230, 230, 'E. coli takes up the plasmid (transformation).'], ['🧪', 'Grow in bioreactor', 110, 230, 'Bacteria multiply and make the protein.'], ['💉', 'Purify the product', 60, 140, 'Downstream processing gives insulin for diabetes patients (Eli Lilly, 1983).']]),
 J('j-malaria', 'Life cycle of Plasmodium', /Human Health and Disease/, ['Biology'], [12, 12], '🦟', true,
   [['🦟', 'Female Anopheles bites', 170, 35, 'Sporozoites enter the human blood.'], ['🫀', 'Liver cells', 290, 120, 'Parasites multiply in the liver.'], ['🩸', 'Red blood cells', 230, 240, 'RBCs burst, releasing haemozoin — chills and high fever every 3–4 days.'], ['🧬', 'Gametocytes', 110, 240, 'Sexual stages form in the blood.'], ['🦟', 'Back to the mosquito', 50, 120, 'Fertilisation in the mosquito gut; sporozoites move to salivary glands.']]),
 J('j-sewage', 'Sewage treatment with microbes', /Microbes in Human Welfare/, ['Biology'], [12, 12], '💧', false,
   [['🚽', 'Raw sewage', 60, 45, 'Waste water from homes and cities.'], ['🪨', 'Primary treatment', 175, 45, 'Filtering and settling remove grit — primary sludge.'], ['🫧', 'Aeration tank', 290, 120, 'Aerobic microbes form flocs and eat organic matter; BOD falls.'], ['⬇️', 'Settling tank', 230, 230, 'Flocs settle as activated sludge.'], ['🔥', 'Anaerobic digesters', 110, 230, 'Bacteria digest sludge and give biogas (methane).'], ['🏞️', 'Clean effluent', 60, 140, 'Released into rivers. (Ganga & Yamuna Action Plans.)']])
].forEach(LAB.journey);

/* ---------- transformation machines ---------- */
const M = (id, title, labels, re, subj, cls, items, rev=false) => ({id, title, labels, reversible:rev, rule:{cls, subj, re}, items});
[
 // early years & EVS
 M('m-fruitveg', 'Fruit or vegetable?', ['picture', 'it is a…'], /Fruits and Vegetables/, ['EVS'], [-2, 1], [['🍎 Apple', 'fruit — grows from a flower, has seeds'], ['🥕 Carrot', 'vegetable — a root we eat'], ['🍌 Banana', 'fruit'], ['🥔 Potato', 'vegetable — a stem that grows underground'], ['🥬 Spinach', 'vegetable — leaves'], ['🍇 Grapes', 'fruit — grows in bunches'], ['🍅 Tomato', 'a fruit (we cook it like a vegetable!)']]),
 M('m-seasonwear', 'Season → what we wear', ['season', 'clothes & things'], /Seasons and Weather|Weather/, ['EVS'], [-2, 2], [['☀️ Summer', 'cotton clothes, cap, lots of water'], ['🌧️ Rainy', 'raincoat, umbrella, gumboots'], ['❄️ Winter', 'sweater, woollen cap, socks'], ['🍂 Autumn', 'light jacket — leaves fall from trees'], ['🌸 Spring', 'flowers bloom, pleasant weather']]),
 M('m-habits', 'Good habits', ['when', 'what to do'], /Good Habits|Cleanliness|Healthy/, ['EVS'], [-2, 2], [['🍽️ Before eating', 'wash hands with soap'], ['🌅 After waking up', 'brush your teeth'], ['🚽 After the toilet', 'flush and wash hands'], ['🤧 When sneezing', 'cover your nose and mouth'], ['🗑️ Wrappers', 'throw them in the dustbin'], ['🌙 At night', 'brush again and sleep on time']]),
 M('m-shelter', 'Houses and shelters', ['house', 'where & why'], /Houses and Shelters|Shelter/, ['EVS'], [0, 4], [['🛖 Hut', 'villages — mud, straw, bamboo'], ['🏠 Pucca house', 'bricks, cement — strong in all weather'], ['🏡 House on stilts', 'Assam, rainy places — stays dry in floods'], ['🧊 Igloo', 'snowy Arctic — made of ice blocks, warm inside'], ['⛺ Tent', 'travellers, nomads — easy to carry'], ['🏢 Flats', 'cities — many families, less land'], ['🛶 Houseboat', 'Dal Lake, Kashmir — floats on water']]),
 M('m-waterair', 'Uses of water and air', ['need', 'how it helps'], /Water and Air|Air and Water|Water/, ['EVS'], [0, 4], [['💧 Drinking', 'we need clean water every day'], ['🌱 Plants', 'need water and air to grow'], ['🌬️ Breathing', 'all living things need air'], ['🪁 Wind', 'flies kites, turns windmills, dries clothes'], ['🔥 Fire', 'needs air to burn'], ['🚿 Saving water', 'close the tap while brushing']]),
 M('m-beaks', 'Birds: beaks and feet', ['bird', 'beak / feet and why'], /Birds/, ['EVS'], [2, 5], [['🦜 Parrot', 'curved strong beak — cracks nuts'], ['🦅 Eagle', 'hooked beak and sharp claws — tears meat'], ['🦆 Duck', 'flat beak and webbed feet — swims, strains food from water'], ['🐦 Woodpecker', 'chisel-like beak — pecks into bark for insects'], ['🐦 Sparrow', 'short cone beak — eats grains'], ['🌺 Sunbird', 'long thin beak — sips nectar'], ['🦩 Flamingo', 'bent beak — filters tiny food from mud']]),
 M('m-seeddisp', 'How seeds travel', ['seed', 'travels by'], /Seeds and Plants|Seeds|Plants Around Us/, ['EVS'], [2, 5], [['🌼 Dandelion', 'wind — light and hairy'], ['🍁 Maple', 'wind — has wings'], ['🥥 Coconut', 'water — floats far'], ['🌿 Xanthium (chirchita)', 'animals — hooks stick to fur'], ['🍒 Berries', 'animals and birds eat fruit, drop seeds'], ['🌱 Balsam pods', 'bursting — seeds shoot out']]),
 M('m-plantparts', 'Parts of a plant', ['part', 'job'], /Plants Around Us|Plants|Seeds and Plants/, ['EVS'], [1, 5], [['🌱 Root', 'holds the plant, takes in water'], ['🪵 Stem', 'carries water and food, holds the plant up'], ['🍃 Leaf', 'makes food using sunlight'], ['🌸 Flower', 'becomes fruit and seeds'], ['🍎 Fruit', 'protects the seeds']]),
 M('m-cooking', 'Ways of cooking', ['method', 'example'], /Food and Cooking|Food/, ['EVS'], [2, 5], [['♨️ Boiling', 'rice, dal, eggs'], ['🍳 Frying', 'puri, pakora'], ['🫕 Steaming', 'idli, momos'], ['🔥 Roasting', 'roti, corn (bhutta)'], ['🍞 Baking', 'bread, cake'], ['🥗 No cooking', 'salad, fruits, sprouts']]),
 M('m-states', 'States and capitals', ['state', 'capital'], /Our Country|States|India/, ['EVS', 'Social Science'], [3, 6], [['Haryana', 'Chandigarh'], ['Punjab', 'Chandigarh'], ['Rajasthan', 'Jaipur'], ['Uttar Pradesh', 'Lucknow'], ['Maharashtra', 'Mumbai'], ['Tamil Nadu', 'Chennai'], ['West Bengal', 'Kolkata'], ['Karnataka', 'Bengaluru'], ['Kerala', 'Thiruvananthapuram'], ['Gujarat', 'Gandhinagar']], true),
 M('m-supersense', 'Animal super senses', ['animal', 'super sense'], /Super Senses|Senses/, ['EVS'], [4, 5], [['🐕 Dog', 'smell — follows trails by scent'], ['🦇 Bat', 'hearing — finds its way by echoes'], ['🦅 Eagle', 'sight — sees prey from very high up'], ['🐜 Ant', 'smell — follows a scent trail'], ['🐍 Snake', 'feels vibrations through the ground'], ['🐬 Dolphin', 'echolocation underwater']]),
 M('m-matterstate', 'Solid, liquid or gas?', ['thing', 'state & why'], /Solids, Liquids and Gases|States of Matter|Matter/, ['EVS', 'Science'], [3, 6], [['🧊 Ice', 'solid — fixed shape'], ['🥛 Milk', 'liquid — takes the shape of the glass'], ['🎈 Air in a balloon', 'gas — spreads to fill any space'], ['🪨 Stone', 'solid'], ['♨️ Steam', 'gas — water vapour'], ['🍯 Honey', 'liquid — flows slowly']]),
 M('m-safety', 'Stay safe', ['situation', 'what to do'], /Safety|Disasters|First Aid/, ['EVS'], [3, 6], [['🔥 Fire', 'get out, stay low under smoke, call 101'], ['🌊 Flood', 'move to higher ground'], ['🌍 Earthquake', 'drop, cover and hold on'], ['⚡ Lightning', 'stay indoors, away from tall trees'], ['🩹 Small cut', 'wash with clean water, cover with a bandage'], ['📞 Emergency', 'dial 112']]),
 // English
 M('m-articles', 'A, an or the?', ['noun', 'article & why'], /Articles|Determiners/, ['English'], [3, 9], [['___ apple', 'an — begins with a vowel sound'], ['___ university', 'a — "you-niversity" starts with a consonant sound'], ['___ hour', 'an — the h is silent'], ['___ sun', 'the — there is only one'], ['___ Ganga', 'the — names of rivers'], ['___ honest girl', 'an — silent h'], ['___ one-rupee coin', 'a — "won" sound']]),
 M('m-modals', 'What does the modal mean?', ['sentence', 'meaning'], /Modals/, ['English'], [6, 10], [['You must wear a helmet.', 'necessity / rule'], ['You should eat vegetables.', 'advice'], ['May I come in?', 'permission (polite)'], ['She can swim.', 'ability'], ['It might rain today.', 'weak possibility'], ['You need not worry.', 'no necessity'], ['Would you help me?', 'polite request']]),
 M('m-preps', 'Choose the preposition', ['phrase', 'preposition'], /Prepositions/, ['English'], [3, 9], [['___ Monday', 'on — days and dates'], ['___ 5 o’clock', 'at — exact times'], ['___ July', 'in — months, years, seasons'], ['The cat jumped ___ the wall.', 'over'], ['She is good ___ maths.', 'at'], ['He was born ___ 2012.', 'in'], ['I have lived here ___ 2020.', 'since — a point in time']]),
 M('m-conj', 'Join with a conjunction', ['two ideas', 'joined'], /Conjunctions/, ['English'], [4, 9], [['It rained. We stayed in.', 'It rained, so we stayed in.'], ['He is poor. He is honest.', 'He is poor but honest.'], ['Work hard. You will fail.', 'Work hard, or you will fail.'], ['I was late. The bus broke down.', 'I was late because the bus broke down.'], ['She studied. She was tired.', 'Although she was tired, she studied.'], ['Wait here. I come back.', 'Wait here until I come back.']]),
 M('m-capital', 'Capital letters', ['write', 'correct'], /Capital and Small|Capital Letters|Punctuation/, ['English'], [-1, 3], [['ravi', 'Ravi — names begin with a capital'], ['i am happy', 'I am happy. — "I" is always capital'], ['delhi', 'Delhi — names of places'], ['monday', 'Monday — days of the week'], ['the dog ran.', 'The dog ran. — start of a sentence'], ['india', 'India']]),
 M('m-rhyme', 'Rhyming words', ['word', 'rhymes with'], /Rhyming/, ['English'], [-1, 2], [['🐱 cat', 'hat, bat, mat'], ['☀️ sun', 'run, fun, bun'], ['🐝 bee', 'tree, see, three'], ['🐸 frog', 'dog, log, fog'], ['⭐ star', 'car, jar, far'], ['🌙 moon', 'spoon, noon, soon']]),
 M('m-edit', 'Find and fix the error', ['sentence', 'corrected'], /Editing|Omission|Error|Tenses Review/, ['English'], [8, 12], [['She go to school every day.', 'She goes to school every day.'], ['He has went home.', 'He has gone home.'], ['I am knowing the answer.', 'I know the answer. (stative verb)'], ['One of my friend is here.', 'One of my friends is here.'], ['He is senior than me.', 'He is senior to me.'], ['I saw a elephant.', 'I saw an elephant.'], ['Neither of them are coming.', 'Neither of them is coming.']]),
 M('m-poetic', 'Poetic devices', ['line', 'device'], /Poetic Devices|Figures of Speech|Literary Devices/, ['English'], [9, 12], [['The wind whispered through the trees.', 'personification'], ['Her smile was like sunshine.', 'simile (like / as)'], ['Time is a thief.', 'metaphor'], ['Peter Piper picked a peck…', 'alliteration'], ['Buzz, hiss, crack!', 'onomatopoeia'], ['I’ve told you a million times!', 'hyperbole'], ['Miles to go before I sleep, / Miles to go before I sleep.', 'repetition (refrain)']]),
 M('m-wordclass', 'Naming or doing word?', ['word', 'type'], /Naming and Doing|Nouns and Verbs|Action Words/, ['English'], [1, 3], [['🐶 dog', 'naming word (noun)'], ['🏃 run', 'doing word (verb)'], ['🏫 school', 'naming word'], ['✍️ write', 'doing word'], ['👧 Riya', 'naming word — a name'], ['😴 sleep', 'doing word']]),
 // Science (middle & secondary)
 M('m-microbes', 'Microbes: friends or foes?', ['microbe', 'what it does'], /Invisible Living World|Microorganisms|Microbes/, ['Science'], [6, 9], [['Lactobacillus', 'friend — turns milk into curd'], ['Yeast', 'friend — makes dough rise (CO₂)'], ['Rhizobium', 'friend — fixes nitrogen in pulse roots'], ['Penicillium', 'friend — gives the antibiotic penicillin'], ['Plasmodium', 'foe — causes malaria (spread by mosquitoes)'], ['Virus', 'foe — causes flu, polio, measles'], ['Fungi on bread', 'foe — spoils food']]),
 M('m-tissue', 'Tissue → where & job', ['tissue', 'found in · job'], /Tissues/, ['Science', 'Biology'], [8, 11], [['Meristematic', 'root & shoot tips · cell division (growth)'], ['Xylem', 'plants · carries water up from roots'], ['Phloem', 'plants · carries food'], ['Epithelial', 'skin, lining of organs · protection'], ['Muscular', 'arms, heart · movement'], ['Nervous', 'brain, nerves · carries messages'], ['Blood (connective)', 'whole body · transports O₂ and food']]),
 M('m-salts', 'Everyday salts and their uses', ['salt', 'formula · use'], /Acids, Bases and Salts|Acids|Salts/, ['Science'], [7, 10], [['Common salt', 'NaCl · food, makes NaOH (chlor-alkali)'], ['Baking soda', 'NaHCO₃ · cakes, antacid'], ['Washing soda', 'Na₂CO₃·10H₂O · removes hardness of water'], ['Bleaching powder', 'CaOCl₂ · disinfects water'], ['Plaster of Paris', 'CaSO₄·½H₂O · sets fractures'], ['Gypsum', 'CaSO₄·2H₂O · makes POP and cement']]),
 M('m-reprotype', 'How organisms reproduce', ['organism', 'method'], /Reproduction|How do Organisms Reproduce|Reproduce/, ['Science', 'Biology'], [8, 12], [['Amoeba', 'binary fission'], ['Yeast', 'budding'], ['Hydra', 'budding and regeneration'], ['Planaria', 'regeneration'], ['Spirogyra', 'fragmentation'], ['Bryophyllum', 'vegetative propagation from leaf buds'], ['Rhizopus (bread mould)', 'spore formation'], ['Humans', 'sexual reproduction']]),
 M('m-heredity', 'Heredity in a nutshell', ['term', 'meaning'], /Heredity|Inheritance/, ['Science', 'Biology'], [10, 12], [['Gene', 'a piece of DNA that controls a trait'], ['Dominant', 'shows even with one copy (T in Tt)'], ['Recessive', 'shows only with two copies (tt)'], ['Genotype', 'the gene pair, e.g. Tt'], ['Phenotype', 'what you see, e.g. tall'], ['XX / XY', 'sex chromosomes — the father’s X or Y decides the child’s sex'], ['3 : 1', 'Mendel’s F₂ ratio for one trait']]),
 M('m-lightrules', 'Mirror & lens sign rules', ['quantity', 'sign / formula'], /Light – Reflection|Refraction|Ray Optics|Light/, ['Science', 'Physics'], [10, 12], [['Distances measured', 'from the pole / optical centre (New Cartesian)'], ['In the direction of light', 'positive'], ['Against light', 'negative (object distance u is negative)'], ['Mirror formula', '1/v + 1/u = 1/f'], ['Lens formula', '1/v − 1/u = 1/f'], ['Magnification', 'm = h′/h; negative → real & inverted'], ['Power', 'P = 1/f (f in metres), unit dioptre']]),
 M('m-eleclaws', 'Electricity formulas', ['quantity', 'formula · unit'], /^Electricity|Current Electricity/, ['Science', 'Physics'], [10, 12], [['Current', 'I = Q / t · ampere (A)'], ['Ohm’s law', 'V = IR · volt (V)'], ['Resistance', 'R = ρl / A · ohm (Ω)'], ['Series', 'R = R₁ + R₂ + R₃'], ['Parallel', '1/R = 1/R₁ + 1/R₂ + 1/R₃'], ['Power', 'P = VI = I²R · watt (W)'], ['Energy bill', '1 unit = 1 kWh = 3.6 × 10⁶ J']]),
 M('m-atomparts', 'Inside the atom', ['particle / idea', 'fact'], /Journey Inside the Atom|Structure of the Atom|Atoms/, ['Science', 'Physics'], [9, 12], [['Electron', 'charge −1, almost no mass — Thomson (1897)'], ['Proton', 'charge +1, mass 1 u — in the nucleus'], ['Neutron', 'no charge, mass 1 u — Chadwick (1932)'], ['Nucleus', 'Rutherford’s gold foil: tiny, dense, positive centre'], ['Bohr orbits', 'electrons in fixed energy shells'], ['Atomic number Z', 'number of protons'], ['Isotopes', 'same Z, different mass number — e.g. C-12, C-14']]),
 M('m-soundfacts', 'Sound facts', ['idea', 'fact'], /Sound/, ['Science'], [8, 9], [['Needs a medium', 'sound cannot travel in a vacuum'], ['Speed', 'fastest in solids, slowest in gases (about 343 m/s in air)'], ['Pitch', 'depends on frequency (Hz)'], ['Loudness', 'depends on amplitude (decibel)'], ['Human hearing', '20 Hz to 20,000 Hz'], ['Ultrasound', 'above 20 kHz — sonography, SONAR'], ['Echo', 'needs the wall at least about 17 m away']]),
 M('m-earthunique', 'Why Earth supports life', ['feature', 'why it matters'], /Unique Life Sustaining|Our Home: Earth|Life on Earth|Harmony/, ['Science', 'Social Science'], [8, 9], [['Right distance from the Sun', 'not too hot, not too cold — liquid water'], ['Atmosphere', 'oxygen to breathe; traps just enough heat'], ['Ozone layer', 'blocks harmful UV rays'], ['Magnetic field', 'shields us from solar wind'], ['Water cycle', 'fresh water keeps moving'], ['Balance of nature', 'producers, consumers and decomposers recycle matter']]),
 // Biology 11/12
 M('m-kingdoms', 'Five-kingdom classification', ['kingdom', 'key features · example'], /Biological Classification|Living World|Plant Kingdom|Animal Kingdom|Diversity/, ['Biology', 'Science'], [9, 11], [['Monera', 'prokaryotic, unicellular · bacteria'], ['Protista', 'eukaryotic, unicellular · Amoeba, Euglena'], ['Fungi', 'heterotrophic, chitin cell wall · mushroom, yeast'], ['Plantae', 'autotrophic, cellulose cell wall · mango tree'], ['Animalia', 'heterotrophic, no cell wall · humans'], ['R.H. Whittaker', 'proposed the five kingdoms (1969)'], ['Binomial name', 'Genus + species, e.g. Mangifera indica — Linnaeus']]),
 M('m-biomol', 'Biomolecules → building blocks', ['biomolecule', 'made of'], /Biomolecules/, ['Biology', 'Chemistry'], [11, 12], [['Proteins', 'amino acids (peptide bonds)'], ['Starch / glycogen', 'glucose (glycosidic bonds)'], ['Nucleic acids', 'nucleotides (sugar + phosphate + base)'], ['Fats (triglycerides)', 'glycerol + fatty acids'], ['Enzymes', 'mostly proteins — biological catalysts'], ['Cellulose', 'glucose — the most abundant organic compound']]),
 M('m-joints', 'Joints in the human body', ['joint', 'example · movement'], /Locomotion and Movement|Movement/, ['Biology', 'Science'], [6, 11], [['Ball and socket', 'shoulder, hip · all directions'], ['Hinge', 'knee, elbow · one plane, like a door'], ['Pivot', 'neck (atlas–axis) · rotation'], ['Gliding', 'carpals of the wrist · sliding'], ['Saddle', 'base of the thumb'], ['Fixed (fibrous)', 'skull bones · no movement']]),
 M('m-breathing', 'Breathing & gas exchange', ['term', 'fact'], /Breathing and Exchange|Respiration/, ['Biology'], [11, 11], [['Inspiration', 'diaphragm contracts and flattens; lungs fill'], ['Expiration', 'diaphragm relaxes; air pushed out'], ['Alveoli', 'tiny air sacs where O₂ and CO₂ diffuse'], ['Tidal volume', 'about 500 mL per normal breath'], ['Haemoglobin', 'carries most O₂ as oxyhaemoglobin'], ['CO₂ transport', 'mostly as bicarbonate in plasma'], ['Emphysema', 'alveolar walls damaged — often from smoking']]),
 M('m-humanrep', 'Human reproduction', ['part / event', 'role'], /Human Reproduction/, ['Biology'], [12, 12], [['Testes', 'make sperm and testosterone'], ['Ovaries', 'make eggs, oestrogen and progesterone'], ['Fallopian tube', 'site of fertilisation'], ['Uterus', 'implantation; the embryo grows here'], ['Placenta', 'links mother and foetus — food, O₂, wastes; also makes hormones'], ['Menstrual cycle', 'about 28 days; ovulation around day 14'], ['hCG', 'hormone detected in pregnancy tests']]),
 M('m-evolution', 'Evidence and ideas of evolution', ['term', 'meaning'], /Evolution/, ['Biology'], [12, 12], [['Homologous organs', 'same origin, different use — human arm, whale flipper, bat wing'], ['Analogous organs', 'different origin, same use — wings of bird and butterfly'], ['Fossils', 'older rock layers show simpler life'], ['Natural selection', 'Darwin — the fittest survive and reproduce more'], ['Industrial melanism', 'dark moths increased on sooty trees in England'], ['Hardy–Weinberg', 'allele frequencies stay constant if no evolutionary force acts'], ['Miller–Urey', 'made amino acids from simple gases with sparks (1953)']]),
 M('m-pathogen', 'Pathogen → disease', ['disease', 'caused by · spread by'], /Human Health and Disease|Diseases|Why Do We Fall Ill/, ['Biology', 'Science'], [9, 12], [['Typhoid', 'Salmonella typhi (bacterium) · contaminated food & water'], ['Pneumonia', 'Streptococcus / Haemophilus · droplets'], ['Common cold', 'Rhinovirus · droplets, contact'], ['Malaria', 'Plasmodium (protozoan) · female Anopheles mosquito'], ['Amoebiasis', 'Entamoeba histolytica · contaminated water, houseflies'], ['Ascariasis', 'Ascaris (roundworm) · contaminated soil, water'], ['Ringworm', 'fungi · contact, towels, combs'], ['AIDS', 'HIV · unsafe blood, sexual contact, mother to child']]),
 M('m-microuses', 'Microbes in human welfare', ['microbe', 'use'], /Microbes in Human Welfare/, ['Biology'], [12, 12], [['Lactobacillus', 'curd; also improves vitamin B₁₂'], ['Saccharomyces cerevisiae', 'bread, beer, ethanol'], ['Penicillium notatum', 'penicillin — Alexander Fleming'], ['Trichoderma polysporum', 'cyclosporin A — used in organ transplants'], ['Monascus purpureus', 'statins — lower blood cholesterol'], ['Methanobacterium', 'biogas from cattle dung'], ['Bacillus thuringiensis', 'Bt — biological insecticide']]),
 // Chemistry & physics 11/12
 M('m-units', 'Quantity → SI unit & dimensions', ['quantity', 'SI unit · dimensions'], /Units and Measurements?|Measurement/, ['Physics', 'Science'], [9, 11], [['Length', 'metre (m) · [L]'], ['Velocity', 'm s⁻¹ · [LT⁻¹]'], ['Acceleration', 'm s⁻² · [LT⁻²]'], ['Force', 'newton (N) · [MLT⁻²]'], ['Work / energy', 'joule (J) · [ML²T⁻²]'], ['Power', 'watt (W) · [ML²T⁻³]'], ['Pressure', 'pascal (Pa) · [ML⁻¹T⁻²]'], ['Planck’s constant', 'J s · [ML²T⁻¹]']]),
 M('m-thermochem', 'Thermodynamics terms', ['term', 'meaning'], /Thermodynamics/, ['Chemistry', 'Physics'], [11, 11], [['Open system', 'exchanges matter and energy (open beaker)'], ['Closed system', 'energy only (sealed flask)'], ['Isolated system', 'neither (ideal thermos flask)'], ['ΔH < 0', 'exothermic — heat released'], ['ΔS', 'change in entropy (disorder)'], ['ΔG = ΔH − TΔS', 'ΔG < 0 → spontaneous'], ['First law', 'ΔU = q + w — energy is conserved']]),
 M('m-periodic', 'Periodic trends', ['property', 'across a period · down a group'], /Classification of Elements|Periodicity|Periodic/, ['Chemistry', 'Science'], [10, 11], [['Atomic radius', 'decreases · increases'], ['Ionisation enthalpy', 'increases · decreases'], ['Electronegativity', 'increases · decreases'], ['Metallic character', 'decreases · increases'], ['Electron gain enthalpy', 'more negative · less negative (mostly)'], ['Most electronegative', 'fluorine (F)']]),
 M('m-bonding', 'Chemical bonding', ['molecule', 'shape · hybridisation'], /Chemical Bonding|Molecular Structure/, ['Chemistry'], [11, 11], [['BeCl₂', 'linear · sp'], ['BF₃', 'trigonal planar · sp²'], ['CH₄', 'tetrahedral · sp³ (109.5°)'], ['NH₃', 'pyramidal · sp³ (one lone pair, 107°)'], ['H₂O', 'bent · sp³ (two lone pairs, 104.5°)'], ['PCl₅', 'trigonal bipyramidal · sp³d'], ['SF₆', 'octahedral · sp³d²']]),
 M('m-namedrxn', 'Named organic reactions', ['reaction', 'what happens'], /Haloalkanes|Alcohols|Aldehydes|Amines|Hydrocarbons/, ['Chemistry'], [11, 12], [['Wurtz reaction', '2 R–X + 2Na → R–R (dry ether)'], ['Markovnikov’s rule', 'H adds to the carbon that already has more H'], ['Williamson synthesis', 'R–X + R′ONa → ether R–O–R′'], ['Aldol condensation', 'aldehydes with α-H join in dilute alkali'], ['Cannizzaro reaction', 'aldehydes without α-H → alcohol + acid salt'], ['Hofmann bromamide', 'amide → amine with one carbon fewer'], ['Carbylamine test', 'primary amines give a foul-smelling isocyanide']]),
 M('m-solutions', 'Colligative properties', ['property', 'formula'], /^Solutions/, ['Chemistry'], [12, 12], [['Relative lowering of vapour pressure', '(p° − p)/p° = x (solute)'], ['Boiling point elevation', 'ΔTb = Kb·m'], ['Freezing point depression', 'ΔTf = Kf·m'], ['Osmotic pressure', 'π = CRT'], ['van ’t Hoff factor i', 'i > 1 for dissociation (NaCl ≈ 2)'], ['Raoult’s law', 'p = x·p° for each volatile component']]),
 M('m-electrochem', 'Electrochemistry', ['term', 'meaning'], /Electrochemistry/, ['Chemistry'], [12, 12], [['Anode', 'oxidation happens here'], ['Cathode', 'reduction happens here'], ['E°cell', 'E°cathode − E°anode'], ['Nernst equation', 'E = E° − (0.059/n) log Q at 298 K'], ['ΔG° = −nFE°', 'positive E° → spontaneous'], ['Faraday’s first law', 'mass deposited ∝ charge passed'], ['Fuel cell', 'H₂ + O₂ → water + electricity (used in Apollo missions)']]),
 M('m-modphys', 'Modern physics in one line', ['idea', 'formula / fact'], /Dual Nature|Atoms|Nuclei|Electromagnetic Waves|Alternating Current|Electromagnetic Induction|Electrostatic Potential/, ['Physics'], [12, 12], [['Photon energy', 'E = hν'], ['de Broglie wavelength', 'λ = h / p'], ['Einstein’s photoelectric eqn', 'Kmax = hν − φ₀'], ['Mass–energy', 'E = mc²'], ['Bohr radius', 'rₙ ∝ n²'], ['Faraday’s law', 'emf = −dΦ/dt'], ['Capacitance', 'C = ε₀A/d'], ['Speed of EM waves', 'c = 1/√(μ₀ε₀) ≈ 3 × 10⁸ m/s']]),
 M('m-mechanics', 'Mechanics formulas', ['quantity', 'formula'], /Motion in a Straight Line|Work, Energy and Power|Mechanical Properties of Solids|Oscillations|Kinetic Theory|Gravitation/, ['Physics'], [11, 11], [['Equations of motion', 'v = u + at · s = ut + ½at² · v² = u² + 2as'], ['Work', 'W = F·s·cos θ'], ['Kinetic energy', '½mv²'], ['Young’s modulus', 'Y = stress / strain'], ['SHM period (spring)', 'T = 2π√(m/k)'], ['RMS speed of gas', 'v = √(3RT/M)'], ['Escape velocity', 'vₑ = √(2gR) ≈ 11.2 km/s']]),
 // Social science & humanities
 M('m-govtypes', 'Types of government', ['type', 'who rules'], /Types of Governments|Rulers to the Ruled|Forms of Government/, ['Social Science'], [6, 8], [['Democracy', 'people elect their representatives'], ['Monarchy', 'a king or queen, by birth'], ['Constitutional monarchy', 'a king/queen with an elected parliament (UK)'], ['Dictatorship', 'one person with total power, no free elections'], ['Theocracy', 'rule by religious leaders'], ['Republic', 'the head of state is elected, not hereditary (India)']]),
 M('m-infra', 'Infrastructure types', ['infrastructure', 'helps by'], /Infrastructure|Lifelines/, ['Social Science'], [7, 10], [['Roads & highways', 'move people and goods (Golden Quadrilateral)'], ['Railways', 'cheap long-distance transport for bulk goods'], ['Ports', 'about 95% of India’s trade by volume goes by sea'], ['Airports', 'fast travel, perishable goods'], ['Power grid', 'electricity for homes and factories'], ['Digital networks', 'UPI, internet, mobile banking'], ['Pipelines', 'carry oil and gas cheaply']]),
 M('m-bankterms', 'Banks and finance', ['term', 'meaning'], /Banks and the Magic of Finance|Money and Credit|Banking/, ['Social Science'], [7, 10], [['Deposit', 'money you keep in a bank — it earns interest'], ['Loan', 'money borrowed; repaid with interest'], ['Collateral', 'an asset pledged as security for a loan'], ['Interest', 'the price of borrowing money'], ['RBI', 'India’s central bank — supervises banks, issues currency'], ['SHG', 'self-help groups give small loans without collateral'], ['UPI', 'instant digital payments from your bank account']]),
 M('m-landforms', 'Landforms and life', ['landform', 'life there'], /Landforms and Life|Landforms|Geographical Diversity/, ['Social Science'], [6, 7], [['⛰️ Mountains', 'terrace farming, cold climate, tourism'], ['🏞️ Plateaus', 'rich in minerals (Chota Nagpur)'], ['🌾 Plains', 'fertile soil, dense population (Indo-Gangetic)'], ['🏜️ Deserts', 'little rain — camels, nomads (Thar)'], ['🏖️ Coasts', 'fishing, ports, trade'], ['🏝️ Islands', 'Andaman & Nicobar, Lakshadweep']]),
 M('m-weatherinst', 'Weather instruments', ['measures', 'instrument'], /Understanding the Weather|Weather|Climate/, ['Social Science'], [6, 8], [['Temperature', 'thermometer'], ['Air pressure', 'barometer'], ['Rainfall', 'rain gauge'], ['Wind direction', 'wind vane'], ['Wind speed', 'anemometer'], ['Humidity', 'hygrometer']], true),
 M('m-industries', 'Industry → raw material', ['industry', 'raw material · centre'], /Manufacturing Industries|Industries|Secondary Activities/, ['Social Science', 'Geography'], [8, 12], [['Cotton textile', 'cotton · Mumbai, Ahmedabad'], ['Jute', 'jute · Hooghly basin (West Bengal)'], ['Iron and steel', 'iron ore, coal, limestone · Jamshedpur, Bhilai'], ['Sugar', 'sugarcane · Uttar Pradesh, Maharashtra'], ['Software / IT', 'skilled people · Bengaluru, Hyderabad'], ['Aluminium', 'bauxite · Odisha']]),
 M('m-powershare', 'Forms of power sharing', ['form', 'example'], /Power Sharing|Federalism/, ['Social Science'], [10, 10], [['Horizontal', 'legislature, executive and judiciary check each other'], ['Vertical', 'Union, state and local governments'], ['Among social groups', 'Belgium’s community government; reserved seats'], ['Among parties', 'coalition governments'], ['Belgium', 'accommodated Dutch and French speakers — peace'], ['Sri Lanka', 'majoritarianism (1956 Sinhala-only act) led to civil war']]),
 M('m-civilisation', 'Early civilisations', ['clue', 'what it tells us'], /Beginnings of Indian Civilisation|Early Humans|Bricks, Beads|Harappa|Civilization/, ['Social Science', 'History'], [6, 12], [['Great Bath, Mohenjo-daro', 'planned public buildings, ritual bathing'], ['Grid-pattern streets', 'town planning with covered drains'], ['Seals with script', 'trade and writing (not yet deciphered)'], ['Lothal dockyard', 'sea trade'], ['Standard weights', 'organised trade'], ['Bhimbetka', 'rock paintings by early humans (Madhya Pradesh)'], ['Mehrgarh', 'one of the earliest farming villages']]),
 M('m-hist12', 'Themes in Indian history', ['clue', 'connects to'], /Kings, Farmers|Travellers|Vijayanagara|Peasants, Zamindars|Rebels and the Raj|Framing the Constitution/, ['History'], [12, 12], [['James Prinsep (1838)', 'deciphered Brahmi — read Ashoka’s edicts'], ['Al-Biruni', 'Kitab-ul-Hind — described Indian society'], ['Ibn Battuta', 'Rihla — Moroccan traveller in Tughlaq’s court'], ['Hampi', 'ruins of Vijayanagara (Krishnadeva Raya)'], ['Ain-i-Akbari', 'Abul Fazl’s record of Akbar’s administration'], ['1857', 'revolt began at Meerut; Bahadur Shah Zafar declared emperor'], ['Constituent Assembly', 'met Dec 1946–Nov 1949; Dr Ambedkar chaired the Drafting Committee']]),
 M('m-hist11', 'World history themes', ['clue', 'connects to'], /Empire Across Three Continents|Three Orders|Displacing Indigenous|Nomadic Empires|Changing Cultural/, ['History'], [11, 11], [['Roman Empire', 'spanned Europe, North Africa and West Asia'], ['Augustus', 'first Roman emperor (27 BCE)'], ['Three orders', 'clergy, nobility and peasants in feudal Europe'], ['Manor', 'the lord’s estate worked by serfs'], ['Black Death (1347)', 'plague killed a huge share of Europe’s people'], ['Indigenous peoples', 'native peoples of the Americas and Australia displaced by settlers'], ['Terra nullius', 'the false claim that Australia was "nobody’s land"']]),
 M('m-medieval', 'Kingdoms and dynasties', ['dynasty', 'known for'], /New Beginnings|Age of Reorganisation|Empires and Kingdoms|State and Society|Reshaping India|Sacred/, ['Social Science'], [7, 9], [['Mauryas', 'Chandragupta, Ashoka — first large empire'], ['Guptas', 'golden age of art, science — Aryabhata'], ['Cholas', 'strong navy, Brihadeshwara temple'], ['Rashtrakutas', 'Kailasa temple at Ellora'], ['Delhi Sultanate', 'Qutb Minar, Alauddin Khalji’s market reforms'], ['Mughals', 'Akbar’s mansabdari, Taj Mahal'], ['Marathas', 'Shivaji — swarajya, hill forts']]),
 M('m-exec', 'Who does what?', ['office', 'role'], /Executive|Government|State, the Government/, ['Political Science', 'Social Science'], [7, 11], [['President', 'head of state; acts on the advice of the Council of Ministers'], ['Prime Minister', 'head of government; leads the Council of Ministers'], ['Governor', 'head of a state; appointed by the President'], ['Chief Minister', 'head of the state government'], ['Bureaucracy', 'permanent civil servants (IAS, IPS) who carry out policies'], ['Lok Sabha', 'the government must keep its majority here']]),
 M('m-intorgs', 'International organisations', ['organisation', 'what it does'], /International Organisations|New Centres of Power|Contemporary World|Globalisation/, ['Political Science'], [12, 12], [['UN Security Council', '5 permanent members with veto: USA, UK, France, Russia, China'], ['WTO', 'sets rules for world trade'], ['IMF', 'oversees the world financial system; lends to countries in trouble'], ['World Bank', 'loans for development projects'], ['ASEAN', 'Southeast Asian regional group — "ASEAN Way"'], ['EU', 'European Union — common market, euro for many members'], ['BRICS', 'Brazil, Russia, India, China, South Africa — and new members']]),
 M('m-security', 'Ideas of security', ['threat / idea', 'type'], /Security in the Contemporary World|Security/, ['Political Science'], [12, 12], [['War between states', 'traditional security'], ['Terrorism', 'non-traditional security'], ['Pandemics (HIV, COVID-19)', 'non-traditional — human security'], ['Climate change', 'non-traditional — global'], ['Deterrence & defence', 'traditional strategies'], ['Cooperative security', 'countries work together on shared threats']]),
 M('m-indpol', 'Indian politics since 1947', ['event', 'year · meaning'], /Nation Building|Planned Development|Congress System|Crisis of Democratic|Regional Aspirations|Recent Developments|External Relations/, ['Political Science'], [12, 12], [['Integration of princely states', '1947–49 · Sardar Patel'], ['States Reorganisation', '1956 · states on linguistic lines'], ['First Five Year Plan', '1951 · agriculture focus'], ['Panchsheel', '1954 · India–China principles of peace'], ['Emergency', '1975–77 · rights suspended'], ['Mandal Commission', '1990 · OBC reservation implemented'], ['Coalition era', '1989 onwards · no single-party majority until 2014']]),
 M('m-nationalism11', 'Political theory key terms', ['term', 'meaning'], /Political Theory|Freedom|Equality|Social Justice|Nationalism|Secularism|Rights|Citizenship/, ['Political Science'], [11, 11], [['Negative liberty', 'freedom from interference'], ['Positive liberty', 'freedom to develop one’s abilities'], ['Equality of opportunity', 'everyone gets a fair start'], ['Affirmative action', 'special measures for disadvantaged groups'], ['Rawls’ veil of ignorance', 'choose rules without knowing your own place'], ['Indian secularism', 'equal respect for all religions; state can reform practices'], ['Self-determination', 'a nation’s right to govern itself']]),
 // Geography 11/12
 M('m-drainage', 'Drainage patterns', ['pattern', 'looks like · where'], /Drainage|Rivers/, ['Geography', 'Social Science'], [9, 11], [['Dendritic', 'tree branches · Indo-Gangetic plains'], ['Radial', 'spokes from a dome · Amarkantak'], ['Trellis', 'right-angled grid · folded hills'], ['Centripetal', 'flowing into a lake or basin · Loktak lake'], ['Himalayan rivers', 'perennial — fed by snow and rain'], ['Peninsular rivers', 'seasonal — fed by rain']]),
 M('m-hazards', 'Natural hazards', ['hazard', 'cause · safety'], /Natural Hazards|Disasters|Disaster Management/, ['Geography'], [11, 11], [['Earthquake', 'plate movement · drop, cover, hold on'], ['Tsunami', 'undersea earthquake · move to high ground'], ['Cyclone', 'warm ocean low pressure · early warning, shelters'], ['Flood', 'heavy rain, river overflow · embankments, warnings'], ['Drought', 'long rainfall deficit · water harvesting'], ['Landslide', 'steep slopes, heavy rain · afforestation'], ['NDMA', 'National Disaster Management Authority (2005 Act)']]),
 M('m-geomorph', 'Geomorphic processes', ['process', 'what it does'], /Geomorphic|Origin and Evolution of the Earth|Interior of the Earth/, ['Geography'], [11, 11], [['Weathering', 'breaking rocks in place'], ['Erosion', 'removing and carrying material away'], ['Deposition', 'laying material down'], ['Mass movement', 'downslope movement by gravity (landslides)'], ['Endogenic forces', 'from inside — volcanoes, folding, faulting'], ['Exogenic forces', 'from outside — wind, water, ice'], ['Big Bang', 'the universe began about 13.7 billion years ago']]),
 M('m-tertiary', 'Which economic activity?', ['job', 'activity'], /Tertiary|Quaternary|Primary Activities|Secondary Activities|Human Geography/, ['Geography'], [12, 12], [['Farmer, fisherman', 'primary — taking from nature (red collar)'], ['Factory worker', 'secondary — making things (blue collar)'], ['Shopkeeper, transporter', 'tertiary — services'], ['Software engineer, researcher', 'quaternary — knowledge and information'], ['CEO, top policy maker', 'quinary — highest-level decisions (gold collar)'], ['Medical tourism', 'a tertiary activity growing in India']]),
 M('m-minerals', 'Minerals and energy in India', ['resource', 'used for · found in'], /Mineral and Energy Resources|Minerals|Energy Resources/, ['Geography', 'Social Science'], [8, 12], [['Iron ore', 'steel · Odisha, Jharkhand, Chhattisgarh'], ['Bauxite', 'aluminium · Odisha'], ['Mica', 'electrical insulation · Jharkhand, Rajasthan'], ['Coal', 'thermal power · Jharia, Raniganj'], ['Petroleum', 'fuel · Mumbai High, Assam'], ['Solar', 'clean electricity · Rajasthan, Gujarat'], ['Wind', 'clean electricity · Tamil Nadu, Gujarat']]),
 M('m-water', 'Water resources', ['idea', 'meaning'], /Water Resources|Water/, ['Geography', 'Social Science'], [8, 12], [['Rainwater harvesting', 'collecting rain from roofs into tanks or recharge pits'], ['Watershed management', 'conserving water and soil across a whole catchment (Ralegan Siddhi)'], ['Groundwater depletion', 'pumping faster than it refills — Punjab, Haryana'], ['Drip irrigation', 'water drop by drop at the roots'], ['Multipurpose project', 'dam for irrigation, power, flood control (Bhakra Nangal)'], ['Jal Shakti Abhiyan', 'national water-conservation campaign']]),
 M('m-population', 'Population words', ['term', 'meaning'], /Population|Dynamics of Population|World Population/, ['Geography', 'Social Science'], [8, 12], [['Density', 'people per sq km'], ['Birth rate', 'live births per 1,000 people a year'], ['Sex ratio', 'females per 1,000 males (India 2011: 943)'], ['Literacy rate', 'share of people aged 7+ who can read and write'], ['Migration', 'moving from one place to another'], ['Demographic transition', 'high birth & death rates → both fall'], ['Dependency ratio', 'young + old compared with working-age people']]),
 M('m-tradeterms', 'International trade terms', ['term', 'meaning'], /International Trade|Open Economy|Globalisation|International Business/, ['Geography', 'Economics', 'Business Studies'], [11, 12], [['Balance of trade', 'value of exports − imports of goods'], ['Balance of payments', 'record of all transactions with the world'], ['Free trade', 'trade without barriers like tariffs'], ['Dumping', 'selling abroad below cost'], ['WTO', 'regulates global trade rules (1995)'], ['SEZ', 'special economic zone with export incentives']]),
 // Economics 11/12
 M('m-avg', 'Which average to use?', ['situation', 'best average'], /Central Tendency|Statistics/, ['Economics', 'Maths'], [9, 11], [['Average marks of a class', 'mean'], ['Typical income when a few are very rich', 'median — not pulled by extremes'], ['Most popular shoe size', 'mode'], ['Data with open-ended classes', 'median or mode'], ['Mean of 2, 4, 9', '5'], ['Median of 3, 1, 7, 5, 9', '5 (arrange first: 1, 3, 5, 7, 9)'], ['Empirical relation', 'Mode = 3 Median − 2 Mean']]),
 M('m-eve', 'Indian economy at independence', ['area', 'situation in 1947'], /Eve of Independence|Indian Economy 1950|Liberalisation/, ['Economics'], [11, 11], [['Agriculture', 'about 70–75% depended on it; low productivity'], ['Industry', 'de-industrialisation of handicrafts under British rule'], ['Foreign trade', 'raw materials out, finished goods in'], ['Infrastructure', 'railways built mainly to serve British interests'], ['Demography', 'high birth and death rates; low literacy'], ['Drain of wealth', 'Dadabhai Naoroji’s idea of wealth flowing to Britain']]),
 M('m-humancap', 'Human capital', ['investment', 'raises'], /Human Capital|Human Development/, ['Economics'], [11, 11], [['Education', 'skills and productivity'], ['Health', 'working capacity and life expectancy'], ['On-the-job training', 'efficiency at work'], ['Migration', 'better jobs and higher income'], ['Information', 'better decisions about jobs and markets'], ['Human vs physical capital', 'human capital cannot be sold separately from its owner']]),
 M('m-employ', 'Kinds of work', ['example', 'type'], /Employment|Informalisation|Unemployment/, ['Economics', 'Social Science'], [9, 11], [['Government teacher', 'formal sector, regular salary'], ['Street vendor', 'informal, self-employed'], ['Daily-wage construction worker', 'casual worker'], ['Five family members on a 1-acre farm that needs two', 'disguised unemployment'], ['Ice-cream seller in winter', 'seasonal unemployment'], ['Factory with PF and paid leave', 'formal employment']]),
 M('m-budgetterms', 'Budget words', ['term', 'meaning'], /Government Budget|Budget/, ['Economics'], [12, 12], [['Revenue receipts', 'taxes and non-tax income; no liability created'], ['Capital receipts', 'borrowings, disinvestment, loan recovery'], ['Fiscal deficit', 'total spending − receipts excluding borrowing'], ['Primary deficit', 'fiscal deficit − interest payments'], ['Direct tax', 'income tax, corporate tax'], ['Indirect tax', 'GST — passed on to consumers']]),
 M('m-marketforms', 'Market forms', ['market', 'features'], /Theory of the Firm|Perfect Competition|Market Equilibrium|Non-Competitive/, ['Economics'], [12, 12], [['Perfect competition', 'many firms, identical goods, price takers (wheat)'], ['Monopoly', 'one seller, no close substitutes (Indian Railways)'], ['Monopolistic competition', 'many firms, differentiated goods (soap brands)'], ['Oligopoly', 'a few big firms (telecom)'], ['Shutdown point', 'price falls below minimum AVC'], ['Break-even', 'price = minimum ATC — normal profit']]),
 M('m-costs', 'Cost concepts', ['cost', 'meaning'], /Production and Costs|Costs/, ['Economics'], [12, 12], [['Fixed cost', 'does not change with output (rent)'], ['Variable cost', 'rises with output (raw material)'], ['Marginal cost', 'cost of one more unit'], ['Average cost', 'total cost ÷ output'], ['Law of variable proportions', 'adding one input → marginal product first rises then falls'], ['Returns to scale', 'all inputs increased together']]),
 M('m-nationalinc', 'National income aggregates', ['aggregate', 'meaning'], /National Income Accounting|Macroeconomics/, ['Economics'], [12, 12], [['GDP', 'value of final goods & services produced within the country'], ['GNP', 'GDP + net factor income from abroad'], ['NNP', 'GNP − depreciation'], ['National income (NNP at FC)', 'NNP at market price − net indirect taxes'], ['Real GDP', 'at constant (base-year) prices'], ['GDP deflator', 'nominal GDP ÷ real GDP × 100']]),
 // Business Studies
 M('m-fayol', 'Fayol’s principles', ['principle', 'meaning'], /Principles of Management|Nature and Significance of Management/, ['Business Studies'], [12, 12], [['Division of work', 'specialisation improves efficiency'], ['Unity of command', 'one boss for each employee'], ['Unity of direction', 'one plan for a group of activities'], ['Scalar chain', 'formal line of authority; gang plank for quick contact'], ['Esprit de corps', 'team spirit'], ['Taylor’s scientific management', 'time, motion and fatigue studies; differential piece wage']]),
 M('m-consumerrights', 'Consumer rights', ['situation', 'right'], /Consumer Protection|Consumer/, ['Business Studies', 'Social Science'], [10, 12], [['Gas cylinder leaks', 'right to safety'], ['Expiry date printed', 'right to information'], ['Many brands to choose from', 'right to choose'], ['Complaint about a faulty phone', 'right to seek redressal'], ['Consumer clubs in schools', 'right to consumer education'], ['District Commission', 'claims up to ₹50 lakh (Consumer Protection Act, 2019)']]),
 M('m-finsources', 'Sources of business finance', ['source', 'type'], /Sources of Business Finance|Financial Management|Financial Markets/, ['Business Studies'], [11, 12], [['Equity shares', 'owners’ fund; long term'], ['Debentures', 'borrowed fund; fixed interest'], ['Retained earnings', 'internal source; ploughing back profits'], ['Trade credit', 'short term; buy now, pay later'], ['Commercial paper', 'short-term unsecured promissory note'], ['Public deposits', 'directly from the public, usually up to 3 years']]),
 M('m-services', 'Business services', ['service', 'example'], /Business Services/, ['Business Studies'], [11, 11], [['Banking', 'current account, overdraft, NEFT/RTGS'], ['Life insurance', 'principle of utmost good faith'], ['Fire insurance', 'indemnity — only actual loss is paid'], ['Warehousing', 'storage, price stabilisation'], ['Communication', 'courier, e-mail, video calls'], ['Transport', 'removes the hindrance of place']]),
 M('m-emerging', 'Emerging modes of business', ['term', 'meaning'], /Emerging Modes of Business|E-business/, ['Business Studies'], [11, 11], [['E-commerce', 'buying and selling online'], ['B2C', 'business to consumer (online shop)'], ['B2B', 'business to business (raw material ordering)'], ['C2C', 'consumer to consumer (resale sites)'], ['Outsourcing', 'contracting out work, e.g. call centres (BPO)'], ['Digital signature', 'secures online documents']]),
 M('m-orgstruct', 'Organisation structures', ['structure', 'suits'], /Organising/, ['Business Studies'], [12, 12], [['Functional', 'grouped by function (production, finance) — single product firms'], ['Divisional', 'grouped by product line — large diversified firms'], ['Formal organisation', 'official authority relationships'], ['Informal organisation', 'friendships and grapevine'], ['Delegation', 'passing authority to a subordinate'], ['Decentralisation', 'delegation spread to all levels']]),
 M('m-directing', 'Directing', ['element', 'meaning'], /Directing/, ['Business Studies'], [12, 12], [['Supervision', 'overseeing work'], ['Motivation', 'inspiring people to work willingly'], ['Leadership', 'influencing people to achieve goals'], ['Communication', 'sharing information and understanding'], ['Financial incentive', 'pay, bonus, profit sharing'], ['Non-financial incentive', 'recognition, job security, job enrichment']]),
 M('m-enterprises', 'Public, private & global enterprises', ['enterprise', 'type'], /Public, Private and Global|Nature and Purpose of Business|Business, Trade and Commerce/, ['Business Studies'], [11, 11], [['Indian Railways', 'departmental undertaking'], ['ONGC, SAIL', 'government company'], ['RBI, LIC', 'statutory corporation'], ['Tata Motors', 'private company'], ['Coca-Cola, Samsung in India', 'global enterprise (MNC)'], ['Joint venture', 'two firms share ownership and control'], ['Profit vs other goals', 'business needs profit — and must also serve society']]),
 M('m-intrade', 'Internal trade', ['trader', 'type'], /Internal Trade/, ['Business Studies'], [11, 11], [['Hawker', 'itinerant retailer — no fixed shop'], ['General store', 'fixed-shop small retailer'], ['Department store', 'many departments under one roof'], ['Chain store', 'many branches, same owner (multiple shops)'], ['Wholesaler', 'buys in bulk, sells to retailers'], ['GST', 'one nation one tax (2017)']]),
 M('m-mktbs12', 'Marketing concepts', ['concept', 'meaning'], /Marketing/, ['Business Studies'], [12, 12], [['Product concept', 'focus on quality'], ['Selling concept', 'aggressive selling'], ['Marketing concept', 'satisfy customer needs'], ['Societal marketing', 'customer needs + society’s welfare'], ['Branding', 'name or symbol that identifies a product'], ['Labelling', 'information printed on the package']]),
 // Accountancy
 M('m-acconcepts', 'Accounting concepts', ['concept', 'meaning'], /Theory Base of Accounting|Introduction to Accounting/, ['Accountancy'], [11, 11], [['Business entity', 'owner and business are separate'], ['Money measurement', 'record only what can be measured in money'], ['Going concern', 'business will continue for a long time'], ['Accrual', 'record when earned or incurred, not when paid'], ['Matching', 'match expenses with the revenue of the same period'], ['Prudence (conservatism)', 'expect no profits, provide for all losses'], ['Dual aspect', 'Assets = Liabilities + Capital']]),
 M('m-errors', 'Types of accounting errors', ['error', 'type'], /Trial Balance and Rectification|Rectification|Bank Reconciliation/, ['Accountancy'], [11, 11], [['Machinery purchase debited to Purchases A/c', 'error of principle'], ['Sale of ₹500 not recorded at all', 'error of omission'], ['₹740 posted as ₹470', 'error of commission'], ['Credit to Ram posted to Shyam', 'error of commission (wrong account)'], ['Two errors cancel out', 'compensating error'], ['Which errors does the trial balance NOT show?', 'principle, complete omission, compensating, wrong-account errors']]),
 M('m-finstat', 'Where does it go?', ['item', 'goes to'], /Financial Statements|Final Accounts/, ['Accountancy'], [11, 11], [['Wages', 'Trading A/c (debit)'], ['Salaries', 'Profit & Loss A/c (debit)'], ['Closing stock', 'Trading A/c (credit) and Balance Sheet (asset)'], ['Depreciation', 'P&L A/c (debit), less from asset'], ['Outstanding rent', 'add to rent in P&L; liability in Balance Sheet'], ['Prepaid insurance', 'less from insurance; asset in Balance Sheet'], ['Drawings', 'deducted from capital']]),
 M('m-depprov', 'Depreciation, provisions, reserves', ['term', 'meaning'], /Depreciation, Provisions and Reserves|Depreciation/, ['Accountancy'], [11, 11], [['Depreciation', 'fall in an asset’s value from use and time'], ['SLM', 'same amount every year'], ['WDV', 'fixed % of the reducing balance'], ['Provision', 'charge against profit for a known liability (doubtful debts)'], ['Reserve', 'appropriation of profit to strengthen the business'], ['Secret reserve', 'hidden by undervaluing assets']]),
 M('m-shares', 'Share capital words', ['term', 'meaning'], /Share Capital|Debentures/, ['Accountancy'], [12, 12], [['Authorised capital', 'maximum capital allowed by the memorandum'], ['Issued capital', 'part offered to the public'], ['Calls in arrears', 'called-up money not yet paid'], ['Securities premium', 'issue price above face value — used only for set purposes'], ['Forfeiture', 'cancelling shares for non-payment of calls'], ['Debenture', 'a loan with fixed interest; holders are creditors, not owners'], ['Redemption', 'repaying debentures']]),
 // Sanskrit
 M('s-lakar', 'लकाराः — पठ् धातुः', ['लकारः (प्रथमपुरुषः एकवचनम्)', 'रूपम्'], /लकार|धातुरूप|लट्/, ['Sanskrit'], [7, 12], [['लट् (वर्तमानकालः)', 'पठति'], ['लङ् (भूतकालः)', 'अपठत्'], ['लृट् (भविष्यत्कालः)', 'पठिष्यति'], ['लोट् (आज्ञार्थः)', 'पठतु'], ['विधिलिङ् (चाहिए)', 'पठेत्']]),
 M('s-sankhya', 'संख्याः (१–१०)', ['अङ्कः', 'संस्कृतम्'], /संख्या/, ['Sanskrit'], [6, 8], [['१', 'एकम्'], ['२', 'द्वे'], ['३', 'त्रीणि'], ['४', 'चत्वारि'], ['५', 'पञ्च'], ['६', 'षट्'], ['७', 'सप्त'], ['८', 'अष्ट'], ['९', 'नव'], ['१०', 'दश']], true),
 M('s-balak', 'बालक-शब्दरूपाणि (एकवचनम्)', ['विभक्तिः', 'रूपम्'], /शब्दरूप|बालक/, ['Sanskrit'], [7, 12], [['प्रथमा', 'बालकः'], ['द्वितीया', 'बालकम्'], ['तृतीया', 'बालकेन'], ['चतुर्थी', 'बालकाय'], ['पञ्चमी', 'बालकात्'], ['षष्ठी', 'बालकस्य'], ['सप्तमी', 'बालके'], ['सम्बोधनम्', 'हे बालक!']])
].forEach(LAB.machine);

/* ---------- 🎯 challenges ---------- */
LAB.tasks({
  transversal:['Make ∠1 = 70°. What is ∠5?', 'Tilt the lower line. Which pairs stop being equal?', 'Find an angle where all eight angles are 90°.'],
  proport:['Buy 6 pens. What is y ÷ x?', 'Switch to workers. Double the workers — what happens to the days?', 'Find the number of workers that finishes the job in about 10 days.'],
  deczoom:['Make 0.5 and 0.50. Are they at the same point?', 'Make 2.09. How many tenths?', 'Find a number between 3.4 and 3.5.'],
  dotpattern:['Check: 1 + 3 + 5 + 7 = 4².', 'Find the 6th triangular number.', 'Compare n × (n+1) with two triangles of the same n.'],
  tangents:['Drag P far away. What happens to the angle between the tangents?', 'Make PA = 4 cm. What is OP?', 'Move P onto the circle. How many tangents now?'],
  solidcalc:['Make a cylinder with volume about 300 cm³.', 'Compare: which holds more — a cone or a hemisphere of the same r with h = r?', 'Check 1 : 2 : 3 in Compare mode for two different radii.'],
  homolog:['Build ethanol. What is its molar mass?', 'Build three alkanes and check each differs by 14 u.', 'Which family has the formula CₙH₂ₙO₂?'],
  kinetics:['First order: change [A]₀. Does t½ change?', 'Zero order: compare the first and second half-lives.', 'Find k that gives t½ ≈ 7 min for first order.'],
  budgetline:['Double income. How does the best bundle change?', 'Make X cheaper. Which way does the line swing?', 'Make the best bundle 10 X and 15 Y.'],
  hydraulic:['Lift a 5,000 N car with less than 100 N.', 'Make the lifting force 20 times the effort.', 'Why does the big piston rise only a little?'],
  planetweight:['Where would you weigh the least?', 'Find your weight on Mars.', 'Your mass is 40 kg — what is it on the Moon?'],
  taccount:['Record all 7 transactions. Do the totals agree?', 'What is the Cash balance at the end?', 'Which account is a liability?'],
  shapes2d:['Find a shape with 3 corners.', 'Find a shape with no corners.', 'Find something round in your classroom.'],
  tracer:['Trace your first letter.', 'Trace a letter with only straight lines.', 'Trace a letter with a curve.'],
  pascal:['Find the 1 2 1 row. What is (a + b)²?', 'Add up each row. What pattern do you see?', 'Find ⁵C₂ in the triangle.'],
  popgrowth:['Make the population double faster.', 'Add a limit. What shape does the curve take?', 'What stops real populations growing forever?'],
  array:['Make 12 as 3 rows of 4.', 'Turn it round: 4 rows of 3. Same answer?', 'Find all the arrays for 24.'],
  senses:['Which sense uses your ears?', 'Name something you can smell.', 'Close your eyes and name what you touch.'],
  invtrig:['Find sin⁻¹(1/2).', 'Why is the range of sin⁻¹ limited?', 'Find tan⁻¹(1).'],
  fingers:['Show 5 fingers.', 'Show 3 and then 2 more.', 'Count your fingers on both hands.'],
  weigh:['Find the heavier object.', 'Balance the scale.', 'Which is lighter: a feather or a book?'],
  ferris:['When is the rider highest?', 'Turn faster. What changes?', 'How long is one full turn?'],
  motiontype:['Find circular motion.', 'Find a to-and-fro motion.', 'Name a motion in your playground.'],
  tmcolour:['Find an ion that is colourless.', 'Which ion has 5 unpaired electrons?', 'Find the ion with μ ≈ 1.73 BM.'],
  shortpath:['Find any route to School.', 'Find the shortest route.', 'Is the route with the fewest roads also the shortest?'],
  elim:['Step through System 1.', 'Check the answer in equation (2).', 'Solve System 3 on paper first, then check.']
});
})();
