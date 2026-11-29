/* =====================================================================
   QUICK REVISE LAB — SIMULATIONS (7): third-layer Maths & Science sims
   ===================================================================== */
(function(){
'use strict';
const LAB = window.LAB; if (!LAB || !LAB.D) return;
const D = LAB.D, TAU = Math.PI * 2, rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (v, d=2) => { const x = +(+v).toFixed(d); return Object.is(x, -0) ? '0' : String(x); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const inr = v => '₹' + Math.round(v).toLocaleString('en-IN');

/* ---------------- MATHS ---------------- */
LAB.sim({id:'fingers', title:'Count on your fingers', badge:'🖐️ Finger counting', rule:{cls:[-2, 0], subj:['Maths'], re:/Numbers 1 to/},
  intro:'Tap to raise one finger at a time and count with me.',
  build(el, L){
    let n = 0; const max = L.cls === -2 ? 5 : 10;
    const box = L.add('<div class="bigbox" style="min-height:120px"></div>'), row = L.add('<div class="row" style="justify-content:center"></div>');
    const draw = () => { const a = Math.min(n, 5), b = Math.max(0, n - 5); box.innerHTML = `<div style="font-size:64px">${['✊', '☝️', '✌️', '🤟', '🖖', '🖐️'][a]}${max > 5 ? (['✊', '☝️', '✌️', '🤟', '🖖', '🖐️'][b]) : ''}</div>${n}`; };
    L.btn(row, '➖', () => { if (n > 0){ n--; draw(); L.speak(String(n)); } }); L.btn(row, '➕ One more finger', () => { if (n < max){ n++; draw(); L.speak(String(n)); } }, 'pri');
    draw();
  }});

LAB.sim({id:'weigh', title:'Heavier or lighter?', badge:'⚖️ Balance scale', rule:{cls:[1, 4], subj:['Maths'], re:/Measurement|Weight|Mass/},
  intro:'Put one thing on each side of the balance. The heavier side goes down.',
  build(el, L){
    const O = [['🪶', 'Feather', 1], ['🍎', 'Apple', 150], ['📕', 'Book', 400], ['🍉', 'Watermelon', 3000], ['🧱', 'Brick', 2500], ['✏️', 'Pencil', 10], ['🎒', 'School bag', 2000]];
    let a = 1, b = 2;
    const cv = L.canvas(340, 200), out = L.out();
    L.seg(L.add('<div><b>Left:</b> </div>'), O.map((o, i) => [String(i), o[0]]), '1', v => { a = +v; draw(); });
    L.seg(L.add('<div><b>Right:</b> </div>'), O.map((o, i) => [String(i), o[0]]), '2', v => { b = +v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const t = clamp(Math.log10(O[b][2] / O[a][2]) * .12, -.3, .3), cx = 170, cy = 70;
      D.line(ctx, [[cx, 180], [cx, cy]], '#475569', 6); const lx = cx - 110 * Math.cos(t), ly = cy - 110 * Math.sin(t), rx = cx + 110 * Math.cos(t), ry = cy + 110 * Math.sin(t);
      D.line(ctx, [[lx, ly], [rx, ry]], '#1E293B', 5); [[lx, ly, O[a]], [rx, ry, O[b]]].forEach(([x, y, o]) => { D.line(ctx, [[x, y], [x - 30, y + 40], [x + 30, y + 40], [x, y]], '#94A3B8', 1.5); D.rrect(ctx, x - 40, y + 40, 80, 8, 4, '#64748B'); D.text(ctx, o[0], x, y + 25, {size:28}); });
      out.innerHTML = O[a][2] === O[b][2] ? 'Same weight — balanced!' : `<b>${O[a][2] > O[b][2] ? O[a][1] : O[b][1]}</b> is heavier, so its side goes down. ${L.cls >= 3 ? `<small>(${O[a][1]} ≈ ${O[a][2]} g, ${O[b][1]} ≈ ${O[b][2]} g · 1 kg = 1000 g)</small>` : ''}`;
    }
    draw();
  }});

LAB.sim({id:'divis', title:'Divisibility detective', badge:'🔍 Number tests', rule:{cls:[5, 9], subj:['Maths'], re:/Number Play|World of Numbers|Power Play|Square and A Cube|Common Ground|Prime|Factors/},
  intro:'Test a number with quick divisibility rules, without dividing.',
  build(el, L){
    let n = 3528;
    const box = L.add('<div class="wm"><div class="wm-out" style="color:inherit"></div></div>'), row = L.add('<div class="row" style="justify-content:center"></div>'), out = L.out();
    L.btn(row, '🎲 New number', () => { n = 100 + Math.floor(Math.random() * 99900); draw(); }, 'pri'); L.btn(row, '+1', () => { n++; draw(); });
    function draw(){
      const s = String(n), ds = s.split('').reduce((a, d) => a + +d, 0), alt = s.split('').reverse().reduce((a, d, i) => a + (i % 2 ? -d : +d), 0);
      const R = [[2, n % 2 === 0, `last digit ${s.slice(-1)} is even`], [3, ds % 3 === 0, `digit sum ${ds}`], [4, +s.slice(-2) % 4 === 0, `last two digits ${s.slice(-2)}`], [5, /[05]$/.test(s), 'ends in 0 or 5'], [6, n % 6 === 0, 'divisible by 2 and 3'], [8, +s.slice(-3) % 8 === 0, `last three digits ${s.slice(-3)}`], [9, ds % 9 === 0, `digit sum ${ds}`], [10, s.endsWith('0'), 'ends in 0'], [11, alt % 11 === 0, `alternating sum ${alt}`]];
      box.querySelector('.wm-out').innerHTML = n.toLocaleString('en-IN');
      out.innerHTML = R.map(([d, ok, why]) => `${ok ? '✅' : '❌'} <b>÷${d}</b> <small>${why}</small>`).join('<br>');
    }
    draw();
  }});

LAB.sim({id:'signs', title:'Multiplying integers: sign patterns', badge:'🧪 Pattern table', rule:{cls:[6, 8], subj:['Maths'], re:/Zero|Integers/},
  intro:'Look at the pattern down each column. Negative times negative has to be positive to keep the pattern going.',
  build(el, L){
    let sel = null;
    const tab = L.add('<div style="overflow-x:auto"></div>'), out = L.out();
    const V = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
    tab.innerHTML = `<table class="mx" style="font-size:13px"><tr class="on"><th>×</th>${V.map(v => `<th>${v}</th>`).join('')}</tr>${V.map(a => `<tr class="on"><th>${a}</th>${V.map(b => { const p = a * b; return `<td data-a="${a}" data-b="${b}" style="cursor:pointer;background:${p > 0 ? '#DCFCE7' : p < 0 ? '#FEE2E2' : '#F8FAFC'}">${p}</td>`; }).join('')}</tr>`).join('')}</table>`;
    tab.querySelectorAll('td').forEach(td => td.onclick = () => { const a = +td.dataset.a, b = +td.dataset.b; out.innerHTML = `<span class="big">(${a}) × (${b}) = ${a * b}</span><br><small>${a * b === 0 ? 'Anything × 0 = 0' : (a < 0) === (b < 0) ? 'Same signs → positive' : 'Different signs → negative'} · Division follows the same sign rules.</small>`; });
    out.innerHTML = '🟩 positive · 🟥 negative · tap any cell. Read down the "−2" column: 8, 6, 4, 2, 0, −2… it drops by 2 each step.';
  }});

LAB.sim({id:'area23', title:'Multiply with an area model', badge:'🧪 Area model', rule:{cls:[3, 8], subj:['Maths'], re:/Distribute|Multiplication and Division|Multiply/},
  intro:'Split each number into tens and ones. The rectangle splits into four parts. Add them to get the product: that is the distributive property.',
  build(el, L){
    let a = 23, b = 14;
    const cv = L.canvas(340, 240), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'First number', 11, 49, 1, a, v => { a = v; draw(); }); L.slider(ctl, 'Second number', 11, 39, 1, b, v => { b = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const at = Math.floor(a / 10) * 10, ao = a % 10, bt = Math.floor(b / 10) * 10, bo = b % 10, s = Math.min(280 / a, 200 / b), ox = 40, oy = 20;
      const box = (x, y, w, h, c, t) => { D.rrect(ctx, ox + x * s, oy + y * s, w * s, h * s, 0, c, '#fff', 2); if (w * s > 26 && h * s > 16) D.text(ctx, t, ox + (x + w / 2) * s, oy + (y + h / 2) * s, {size:12}); };
      box(0, 0, at, bt, '#93C5FD', `${at}×${bt}=${at * bt}`); box(at, 0, ao, bt, '#FDE68A', `${ao * bt}`); box(0, bt, at, bo, '#FDE68A', `${at * bo}`); box(at, bt, ao, bo, '#FCA5A5', `${ao * bo}`);
      D.text(ctx, String(at), ox + at * s / 2, 12, {size:11}); D.text(ctx, String(ao), ox + (at + ao / 2) * s, 12, {size:11}); D.text(ctx, String(bt), 26, oy + bt * s / 2, {size:11}); D.text(ctx, String(bo), 26, oy + (bt + bo / 2) * s, {size:11});
      out.innerHTML = `${a} × ${b} = (${at} + ${ao}) × (${bt} + ${bo}) = ${at * bt} + ${ao * bt} + ${at * bo} + ${ao * bo} = <b>${a * b}</b>`;
    }
    draw();
  }});

LAB.sim({id:'triples', title:'Pythagorean triple generator', badge:'🧪 Number pattern', rule:{cls:[8, 10], subj:['Maths'], re:/Pythagoras|Baudhayana|Triangles/},
  intro:'Pick two numbers m and n. The formula m squared minus n squared, two m n, m squared plus n squared always makes a right triangle.',
  build(el, L){
    let m = 2, n = 1;
    const cv = L.canvas(320, 200), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'm', 2, 9, 1, m, v => { m = v; if (n >= m) n = m - 1; draw(); }); L.slider(ctl, 'n', 1, 8, 1, n, v => { n = Math.min(v, m - 1); draw(); });
    function draw(){
      const a = m * m - n * n, b = 2 * m * n, c = m * m + n * n, ctx = cv.ctx; D.clear(cv, '#fff'); const s = 160 / Math.max(a, b);
      ctx.beginPath(); ctx.moveTo(40, 180); ctx.lineTo(40 + b * s, 180); ctx.lineTo(40, 180 - a * s); ctx.closePath(); ctx.fillStyle = L.css() + '33'; ctx.fill(); ctx.strokeStyle = L.css(); ctx.lineWidth = 3; ctx.stroke(); ctx.strokeRect(40, 168, 12, 12);
      D.text(ctx, String(b), 40 + b * s / 2, 194, {size:13}); D.text(ctx, String(a), 26, 180 - a * s / 2, {size:13}); D.text(ctx, String(c), 50 + b * s / 2, 172 - a * s / 2, {size:13, color:'#DC2626'});
      out.innerHTML = `(${a}, ${b}, ${c}) → ${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b} = ${c}² ✅<br><small>Baudhayana's Sulba Sutra (c. 800 BCE) stated this rule for rope-and-peg constructions. Try m = 2, n = 1 → (3, 4, 5).</small>`;
    }
    draw();
  }});

LAB.sim({id:'paraarea', title:'Cut and move: area formulas', badge:'🎞️ Animated proof', rule:{cls:[4, 8], subj:['Maths'], re:/Area|Perimeter and Area|Mensuration/},
  intro:'Cut a triangle off one end of a parallelogram and move it to the other end: it becomes a rectangle with the same base and height. A triangle is half of a parallelogram.',
  build(el, L){
    let b = 6, h = 4, mode = 'para', t = 0, play = true;
    const cv = L.canvas(340, 220), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), [['para', '▱ Parallelogram → rectangle'], ['tri', '△ Triangle = ½ parallelogram']], 'para', v => { mode = v; t = 0; play = true; });
    L.slider(ctl, 'Base', 3, 9, 1, b, v => { b = v; t = 0; }); L.slider(ctl, 'Height', 2, 6, 1, h, v => { h = v; t = 0; });
    L.btn(L.add('<div class="row"></div>'), '↻ Replay', () => { t = 0; play = true; }, 'pri');
    L.loop(dt => {
      if (play) t = Math.min(1, t + dt * .35); const s = 28, off = 2, ox = 30, oy = 190, e = t * t * (3 - 2 * t), ctx = cv.ctx; D.clear(cv, '#fff'); const P = (x, y) => [ox + x * s, oy - y * s];
      const poly = (pts, c) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...P(...p)) : ctx.moveTo(...P(...p))); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2; ctx.stroke(); };
      if (mode === 'para'){ poly([[off, 0], [b, 0], [b + off, h], [off, h]], L.css() + '55'); poly([[0 + b * e, 0], [off + b * e, 0], [off + b * e, h]], '#F59E0B99'); D.line(ctx, [P(off, 0), P(off, h)], '#DC2626', 2, [5, 4]);
        out.innerHTML = `Area of parallelogram = base × height = ${b} × ${h} = <b>${b * h}</b> square units<br><small>The orange triangle moves to the other side — nothing is lost, so the area equals the rectangle's.</small>`; }
      else { poly([[0, 0], [b, 0], [off, h]], L.css() + '77'); ctx.save(); ctx.globalAlpha = e; poly([[b, 0], [b + off, h], [off, h]], '#F59E0B66'); ctx.restore();
        out.innerHTML = `Two copies of the triangle make a parallelogram, so triangle area = ½ × base × height = ½ × ${b} × ${h} = <b>${b * h / 2}</b> square units`; }
    });
  }});

LAB.sim({id:'sector', title:'Sectors, arcs & tangents', badge:'🧪 Circle explorer', rule:{cls:[9, 10], subj:['Maths'], re:/Circles|Areas Related to Circles/},
  intro:'A sector is a slice of a circle. Its area and arc length are the same fraction of the whole circle as its angle is of three hundred and sixty degrees.',
  build(el, L){
    let r = 7, th = 60, mode = 'sec';
    const cv = L.canvas(320, 260), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), [['sec', '🍕 Sector & arc'], ['tan', '📏 Tangent ⟂ radius']], 'sec', v => { mode = v; draw(); });
    L.slider(ctl, 'Radius (cm)', 3, 14, 1, r, v => { r = v; draw(); }); L.slider(ctl, 'Angle θ', 10, 350, 5, th, v => { th = v; draw(); }, v => v + '°');
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const cx = 160, cy = 130, R = 100;
      D.circle(ctx, cx, cy, R, '#F8FAFC', '#334155', 2);
      if (mode === 'sec'){ ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + rad(th)); ctx.closePath(); ctx.fillStyle = L.css() + '66'; ctx.fill(); ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + rad(th)); ctx.stroke();
        const A = th / 360 * Math.PI * r * r, l = th / 360 * 2 * Math.PI * r;
        out.innerHTML = `Sector area = θ/360 × πr² = ${th}/360 × 22/7 × ${r}² = <b>${fmt(A, 2)} cm²</b><br>Arc length = θ/360 × 2πr = <b>${fmt(l, 2)} cm</b> · minor segment = sector − triangle`; }
      else { const a = -Math.PI / 2 + rad(th), px = cx + R * Math.cos(a), py = cy + R * Math.sin(a); D.line(ctx, [[cx, cy], [px, py]], '#334155', 2.5); const tx = -Math.sin(a), ty = Math.cos(a); D.line(ctx, [[px - tx * 140, py - ty * 140], [px + tx * 140, py + ty * 140]], L.css(), 3);
        ctx.save(); ctx.translate(px, py); ctx.rotate(a + Math.PI); ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2; ctx.strokeRect(0, 0, 12, 12); ctx.restore(); D.circle(ctx, px, py, 5, '#DC2626');
        out.innerHTML = 'The tangent touches the circle at exactly one point and is <b>perpendicular to the radius</b> there.<br><small>From a point outside, exactly two tangents can be drawn, and they are equal in length.</small>'; }
    }
    draw();
  }});

LAB.sim({id:'section', title:'Section formula', badge:'🧪 Coordinate sandbox', rule:{cls:[9, 11], subj:['Maths'], re:/Coordinate|Straight Lines|Orienting/},
  intro:'A point dividing a line segment in the ratio m to n has coordinates found by weighting the end points.',
  build(el, L){
    let A = [-4, -2], B = [5, 4], m = 1, n = 2;
    const cv = L.canvas(320, 300), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'm', 1, 6, 1, m, v => { m = v; draw(); }); L.slider(ctl, 'n', 1, 6, 1, n, v => { n = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const Ax = D.axes(cv, [-6, 6], [-6, 6], {step:1});
      const P = [(m * B[0] + n * A[0]) / (m + n), (m * B[1] + n * A[1]) / (m + n)];
      D.line(ctx, [[Ax.X(A[0]), Ax.Y(A[1])], [Ax.X(B[0]), Ax.Y(B[1])]], L.css(), 3);
      [[A, 'A(−4, −2)', '#2563EB'], [B, 'B(5, 4)', '#DC2626'], [P, `P`, '#16A34A']].forEach(([p, t, c]) => { D.circle(ctx, Ax.X(p[0]), Ax.Y(p[1]), 7, c, '#fff', 2); D.text(ctx, t, Ax.X(p[0]) + 10, Ax.Y(p[1]) - 12, {size:12, color:c, align:'left'}); });
      out.innerHTML = `P divides AB in ${m} : ${n} → P = ((${m}·5 + ${n}·(−4))/${m + n}, (${m}·4 + ${n}·(−2))/${m + n}) = <b>(${fmt(P[0])}, ${fmt(P[1])})</b><br><small>m = n gives the midpoint. Ratio m : n means AP : PB.</small>`;
    }
    draw();
  }});

LAB.sim({id:'ferris', title:'Ferris wheel → sine wave', badge:'🎡 Periodic motion', rule:{cls:[9, 11], subj:['Maths'], re:/Up and Down|Trigonometric Functions/},
  intro:'As the wheel turns, your height goes up and down in a repeating pattern. Graph height against time and you get a sine curve.',
  build(el, L){
    let t = 0, hist = [], sp = 1;
    const cv = L.canvas(360, 220), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Speed', .3, 3, .1, sp, v => sp = v);
    L.loop(dt => {
      t += dt * sp; const a = t, ctx = cv.ctx; D.clear(cv, '#F0F9FF'); const cx = 80, cy = 110, R = 70;
      D.circle(ctx, cx, cy, R, null, '#64748B', 3); for (let k = 0; k < 8; k++){ const b = a + k * TAU / 8; D.line(ctx, [[cx, cy], [cx + R * Math.cos(b), cy + R * Math.sin(b)]], '#CBD5E1', 1.5); D.circle(ctx, cx + R * Math.cos(b), cy + R * Math.sin(b), 5, k ? '#94A3B8' : '#DC2626'); }
      const y = cy + R * Math.sin(a); hist.push(y); if (hist.length > 200) hist.shift();
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2.5; ctx.beginPath(); hist.forEach((v, i) => { const x = 360 - hist.length + i; i ? ctx.lineTo(x, v) : ctx.moveTo(x, v); }); ctx.stroke();
      D.line(ctx, [[cx + R * Math.cos(a), y], [360 - 1, y]], '#DC262655', 1, [4, 3]); D.line(ctx, [[160, cy], [360, cy]], '#94A3B8', 1);
      out.innerHTML = `Height above centre = R sin(θ) = <b>${fmt(-Math.sin(a), 2)} R</b><br><small>One full turn = one period (2π radians or 360°). The graph repeats forever: tides, sound and seasons follow similar patterns.</small>`;
    });
  }});

LAB.sim({id:'gauss', title:"Gauss's pairing trick", badge:'🎞️ Animated proof', rule:{cls:[9, 11], subj:['Maths'], re:/Progression|Sequences|Comes Next/},
  intro:'Write the sum forwards and backwards. Every pair adds to the same total, so the sum is half of n times first plus last.',
  build(el, L){
    let n = 10, a = 1, d = 1;
    const cv = L.canvas(360, 200), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Number of terms n', 3, 15, 1, n, v => { n = v; draw(); }); L.slider(ctl, 'First term a', 1, 5, 1, a, v => { a = v; draw(); }); L.slider(ctl, 'Difference d', 1, 3, 1, d, v => { d = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const T = Array.from({length:n}, (_, i) => a + i * d), last = T[n - 1], bw = 320 / n, s = 140 / (a + last);
      T.forEach((v, i) => { const x = 20 + i * bw; D.rrect(ctx, x, 180 - v * s, bw - 3, v * s, 2, L.css()); D.rrect(ctx, x, 180 - (a + last) * s, bw - 3, (a + last - v) * s, 2, '#F59E0B'); });
      D.line(ctx, [[18, 180 - (a + last) * s], [342, 180 - (a + last) * s]], '#1E293B', 1.5, [4, 3]);
      out.innerHTML = `${T.slice(0, 5).join(' + ')}${n > 5 ? ' + … + ' + last : ''}<br>Each column (term + its mirror partner) = ${a} + ${last} = ${a + last} → S = n(a + l)/2 = ${n} × ${a + last} / 2 = <b>${n * (a + last) / 2}</b><br><small>Young Gauss added 1 to 100 this way: 100 × 101 / 2 = 5050.</small>`;
    }
    draw();
  }});

LAB.sim({id:'binsearch', title:'Guess my number in 7 tries', badge:'🧪 Algorithm game', rule:{cls:[8, 10], subj:['Maths'], re:/Algorithm|Propositions/},
  intro:'Think of a number from one to a hundred. The computer halves the range each time, so it never needs more than seven guesses. That is binary search.',
  build(el, L){
    let lo = 1, hi = 100, g, tries = 0, secret = 1 + Math.random() * 100 | 0, mode = 'computer';
    const box = L.add('<div class="wm"><div class="wm-out" style="color:inherit"></div><div class="wm-note"></div></div>'), row = L.add('<div class="row" style="justify-content:center"></div>');
    const nb = () => { g = Math.floor((lo + hi) / 2); tries++; box.querySelector('.wm-out').innerHTML = `Guess #${tries}: <b>${g}</b>?`; box.querySelector('.wm-note').innerHTML = `Range left: ${lo} – ${hi} (${hi - lo + 1} numbers)`; };
    L.btn(row, '⬆ Higher', () => { lo = g + 1; if (lo > hi) return; nb(); }); L.btn(row, '✅ Correct!', () => { box.querySelector('.wm-out').innerHTML = `🎉 Got it in <b>${tries}</b> guesses!`; box.querySelector('.wm-note').innerHTML = 'log₂(100) ≈ 6.6, so 7 guesses are always enough.'; }, 'pri'); L.btn(row, '⬇ Lower', () => { hi = g - 1; if (lo > hi) return; nb(); });
    L.btn(row, '↺ New game', () => { lo = 1; hi = 100; tries = 0; nb(); });
    nb();
  }});

LAB.sim({id:'truth', title:'Truth tables', badge:'🧪 Logic sandbox', rule:{cls:[9, 12], subj:['Maths', 'Physics'], re:/Propositions|Reasoning|Semiconductor/},
  intro:'Tap p and q to switch them between true and false, and see the result of AND, OR, NOT and IF-THEN.',
  build(el, L){
    let p = true, q = false;
    const row = L.add('<div class="row" style="justify-content:center"></div>'), box = L.add('<div></div>');
    const bp = L.btn(row, '', () => { p = !p; draw(); }, 'pri'), bq = L.btn(row, '', () => { q = !q; draw(); }, 'pri');
    const T = v => v ? '<b style="color:#16A34A">T</b>' : '<b style="color:#DC2626">F</b>';
    function draw(){
      bp.textContent = `p = ${p ? 'True' : 'False'}`; bq.textContent = `q = ${q ? 'True' : 'False'}`;
      const rows = [[true, true], [true, false], [false, true], [false, false]];
      box.innerHTML = `<table class="mx" style="max-width:420px;margin:auto"><tr class="on"><th>p</th><th>q</th><th>¬p</th><th>p ∧ q<br><small>AND</small></th><th>p ∨ q<br><small>OR</small></th><th>p → q<br><small>IF–THEN</small></th></tr>${rows.map(([a, b]) => `<tr class="on" style="${a === p && b === q ? 'background:#FEF9C3' : ''}"><td>${T(a)}</td><td>${T(b)}</td><td>${T(!a)}</td><td>${T(a && b)}</td><td>${T(a || b)}</td><td>${T(!a || b)}</td></tr>`).join('')}</table><p style="text-align:center"><small>"If p then q" is false only when p is true and q is false. AND/OR/NOT are also the logic gates inside computers.</small></p>`;
    }
    draw();
  }});

LAB.sim({id:'polyroots', title:'Zeros of a polynomial', badge:'🧪 Graph sandbox', rule:{cls:[9, 10], subj:['Maths'], re:/Polynomials|Quadratic Equations/},
  intro:'Choose where the graph should cross the x-axis. Those crossing points are the zeros, and they decide the coefficients.',
  build(el, L){
    let r = [-2, 1, 3], deg3 = true;
    const cv = L.canvas(320, 280), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), [['3', 'Cubic (3 zeros)'], ['2', 'Quadratic (2 zeros)']], '3', v => { deg3 = v === '3'; draw(); });
    ['α', 'β', 'γ'].forEach((n, i) => L.slider(ctl, 'zero ' + n, -4, 4, .5, r[i], v => { r[i] = v; draw(); }));
    function draw(){
      const z = deg3 ? r : r.slice(0, 2), f = x => z.reduce((p, a) => p * (x - a), 1), ctx = cv.ctx; D.clear(cv, '#fff'); const A = D.axes(cv, [-5, 5], [-12, 12], {step:1, stepY:4});
      D.plot(ctx, A, f, [-5, 5], L.css(), 3); z.forEach(a => D.circle(ctx, A.X(a), A.Y(0), 6, '#DC2626', '#fff', 2));
      const s1 = z.reduce((a, b) => a + b, 0), p = z.reduce((a, b) => a * b, 1), s2 = deg3 ? z[0] * z[1] + z[1] * z[2] + z[0] * z[2] : 0;
      out.innerHTML = deg3 ? `p(x) = (x − ${z[0]})(x − ${z[1]})(x − ${z[2]}) = x³ − ${fmt(s1)}x² + ${fmt(s2)}x − ${fmt(p)}<br><small>Sum of zeros = −b/a = ${fmt(s1)} · sum of products in pairs = c/a = ${fmt(s2)} · product = −d/a = ${fmt(p)}</small>` : `p(x) = x² − ${fmt(s1)}x + ${fmt(p)}<br><small>Sum of zeros α + β = −b/a = ${fmt(s1)} · product αβ = c/a = ${fmt(p)}</small>`;
    }
    draw();
  }});

LAB.sim({id:'complsq', title:'Completing the square', badge:'🎞️ Area model', rule:{cls:[9, 11], subj:['Maths'], re:/Quadratic|Polynomials/},
  intro:'Show x squared plus b x as a square and two strips. Move one strip and a little corner is missing: add it to complete the square.',
  build(el, L){
    let b = 6, t = 0, play = true;
    const cv = L.canvas(320, 260), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'b in x² + bx', 2, 10, 2, b, v => { b = v; t = 0; play = true; });
    L.btn(L.add('<div class="row"></div>'), '↻ Replay', () => { t = 0; play = true; }, 'pri');
    L.loop(dt => {
      if (play) t = Math.min(1, t + dt * .4); const ctx = cv.ctx; D.clear(cv, '#fff'); const x = 8, h = b / 2, s = 160 / (x + h), ox = 40, oy = 30, e = t * t * (3 - 2 * t);
      D.rrect(ctx, ox, oy, x * s, x * s, 0, '#93C5FD', '#fff', 2); D.text(ctx, 'x²', ox + x * s / 2, oy + x * s / 2, {size:16});
      D.rrect(ctx, ox + x * s, oy, h * s, x * s, 0, '#FDE68A', '#fff', 2); D.text(ctx, `${h}x`, ox + x * s + h * s / 2, oy + x * s / 2, {size:12});
      const sx = ox + x * s + h * s + (1 - e) * 20, sy = oy, tx = ox, ty = oy + x * s;
      ctx.save(); ctx.translate(sx + (tx - sx) * e, sy + (ty - sy) * e); ctx.rotate(-Math.PI / 2 * e); D.rrect(ctx, 0, 0, h * s, x * s, 0, '#FDE68A', '#fff', 2); ctx.restore();
      if (e >= 1){ ctx.setLineDash([5, 4]); D.rrect(ctx, ox + x * s, oy + x * s, h * s, h * s, 0, '#FCA5A5', '#DC2626', 2); ctx.setLineDash([]); D.text(ctx, `${h * h}`, ox + x * s + h * s / 2, oy + x * s + h * s / 2, {size:12}); }
      out.innerHTML = `x² + ${b}x = (x + ${h})² − ${h * h}<br><small>The missing red corner is (b/2)² = ${h * h}. Solving x² + bx + c = 0 this way gives the quadratic formula.</small>`;
    });
  }});

LAB.sim({id:'arrange', title:'All the arrangements', badge:'🧪 Counting sandbox', rule:{cls:[11, 12], subj:['Maths'], re:/Permutation|Binomial|Probability/},
  intro:'List every way to arrange or choose letters. Arrangements care about order; selections do not.',
  build(el, L){
    let n = 4, r = 2;
    const ctl = L.controls(), box = L.add('<div style="display:flex;flex-wrap:wrap;gap:4px;max-height:200px;overflow:auto"></div>'), out = L.out();
    L.slider(ctl, 'Letters n', 2, 5, 1, n, v => { n = v; if (r > n) r = n; draw(); }); L.slider(ctl, 'Pick r', 1, 5, 1, r, v => { r = Math.min(v, n); draw(); });
    function draw(){
      const S = 'ABCDE'.slice(0, n).split(''), P = [], C = new Set();
      (function go(cur, rest){ if (cur.length === r){ P.push(cur.join('')); C.add([...cur].sort().join('')); return; } rest.forEach((x, i) => go([...cur, x], rest.filter((_, j) => j !== i))); })([], S);
      box.innerHTML = P.map(p => `<span style="background:${C.has(p) ? '#DCFCE7' : '#F1F5F9'};border-radius:8px;padding:4px 8px;font-family:monospace">${p}</span>`).join('');
      out.innerHTML = `Permutations ⁿPᵣ = ${n}!/(${n}−${r})! = <b>${P.length}</b> · Combinations ⁿCᵣ = <b>${C.size}</b> (green: one per group)<br><small>Each combination can be arranged in r! = ${[1, 1, 2, 6, 24, 120][r]} ways, so ⁿPᵣ = ⁿCᵣ × r!.</small>`;
    }
    draw();
  }});

LAB.sim({id:'ellipse', title:'Draw an ellipse with string', badge:'🧪 Conic sandbox', rule:{cls:[11, 11], subj:['Maths'], re:/Conic/},
  intro:'Fix two pins as foci and loop a string around them. Keep the string tight as you draw: the sum of distances to the foci stays constant.',
  build(el, L){
    let c = 60, a = 110, t = 0, path = [];
    const cv = L.canvas(320, 240), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Distance between foci', 0, 200, 10, 2 * c, v => { c = v / 2; path = []; t = 0; }); L.slider(ctl, 'String length (2a)', 140, 280, 10, 2 * a, v => { a = v / 2; path = []; t = 0; });
    L.loop(dt => {
      if (c >= a) c = a - 5; t += dt * 1.2; const b = Math.sqrt(a * a - c * c), cx = 160, cy = 120, p = [cx + a * Math.cos(t), cy + b * Math.sin(t)]; if (path.length < 400) path.push(p);
      const ctx = cv.ctx; D.clear(cv, '#fff'); D.line(ctx, path, L.css(), 3);
      const F1 = [cx - c, cy], F2 = [cx + c, cy]; D.line(ctx, [F1, p, F2], '#F59E0B', 1.5); D.circle(ctx, ...F1, 5, '#DC2626'); D.circle(ctx, ...F2, 5, '#DC2626'); D.text(ctx, '✏️', p[0] + 8, p[1] - 8, {size:16});
      const d1 = Math.hypot(p[0] - F1[0], p[1] - F1[1]), d2 = Math.hypot(p[0] - F2[0], p[1] - F2[1]);
      out.innerHTML = `PF₁ + PF₂ = ${fmt(d1, 0)} + ${fmt(d2, 0)} = <b>${fmt(d1 + d2, 0)}</b> = 2a always · eccentricity e = c/a = <b>${fmt(c / a, 2)}</b><br><small>Foci together (e = 0) → a circle. b² = a² − c². Planets orbit the Sun in ellipses with the Sun at one focus.</small>`;
    });
  }});

LAB.sim({id:'relprop', title:'Properties of a relation', badge:'🧪 Relation sandbox', rule:{cls:[11, 12], subj:['Maths'], re:/Relations and Functions|Sets/},
  intro:'Tap cells to add or remove ordered pairs on the set one, two, three. Check whether the relation is reflexive, symmetric and transitive.',
  build(el, L){
    const A = [1, 2, 3]; let R = new Set(['1,1', '2,2', '3,3', '1,2', '2,1']);
    const tab = L.add('<div></div>'), out = L.out(), row = L.add('<div class="row"></div>');
    [['Equivalence', ['1,1', '2,2', '3,3', '1,2', '2,1']], ['Empty', []], ['Universal', A.flatMap(a => A.map(b => a + ',' + b))], ['a < b', ['1,2', '1,3', '2,3']]].forEach(([n, s]) => L.btn(row, n, () => { R = new Set(s); draw(); }));
    function draw(){
      tab.innerHTML = `<table class="mx" style="max-width:240px;margin:auto"><tr class="on"><th>a \\ b</th>${A.map(b => `<th>${b}</th>`).join('')}</tr>${A.map(a => `<tr class="on"><th>${a}</th>${A.map(b => `<td data-p="${a},${b}" style="cursor:pointer;font-size:18px;background:${R.has(a + ',' + b) ? 'color-mix(in srgb,var(--c) 30%,#fff)' : '#fff'}">${R.has(a + ',' + b) ? '●' : ''}</td>`).join('')}</tr>`).join('')}</table>`;
      tab.querySelectorAll('td').forEach(td => td.onclick = () => { const p = td.dataset.p; R.has(p) ? R.delete(p) : R.add(p); draw(); });
      const has = (a, b) => R.has(a + ',' + b), refl = A.every(a => has(a, a)), sym = A.every(a => A.every(b => !has(a, b) || has(b, a))), tr = A.every(a => A.every(b => A.every(c => !(has(a, b) && has(b, c)) || has(a, c))));
      out.innerHTML = `R = {${[...R].map(p => '(' + p + ')').join(', ') || ' '}}<br>${refl ? '✅' : '❌'} reflexive (every (a, a)) · ${sym ? '✅' : '❌'} symmetric ((a, b) ⇒ (b, a)) · ${tr ? '✅' : '❌'} transitive<br><small>${refl && sym && tr ? '🎉 Equivalence relation!' : 'Make all three ✅ for an equivalence relation.'}</small>`;
    }
    draw();
  }});

LAB.sim({id:'matmul', title:'Matrix multiplication step by step', badge:'🎞️ Step-by-step', rule:{cls:[12, 12], subj:['Maths'], re:/Matri|Determinant/},
  intro:'Each entry of the product is a row of the first matrix times a column of the second: multiply in pairs and add.',
  build(el, L){
    const A = [[2, 1], [0, 3]], B = [[1, 4], [2, 5]]; let k = 0;
    const box = L.add('<div class="wm" style="font-family:monospace"></div>'), row = L.add('<div class="row" style="justify-content:center"></div>');
    L.btn(row, 'Next entry ▶', () => { k = (k + 1) % 5; draw(); }, 'pri');
    function draw(){
      const C = A.map(r => B[0].map((_, j) => r[0] * B[0][j] + r[1] * B[1][j])), i = Math.floor((k - 1) / 2), j = (k - 1) % 2;
      const m = (M, hr, hc) => `<table style="display:inline-table;border-left:2px solid #334155;border-right:2px solid #334155;margin:0 6px">${M.map((r, a) => `<tr>${r.map((v, b) => `<td style="padding:4px 8px;${(hr === a) || (hc === b) ? 'background:#FEF08A;' : ''}">${v}</td>`).join('')}</tr>`).join('')}</table>`;
      box.innerHTML = `<div class="wm-out" style="color:inherit;font-size:20px">${m(A, k ? i : -1, -1)} × ${m(B, -1, k ? j : -1)} = ${m(C.map((r, a) => r.map((v, b) => (a * 2 + b) < k ? v : '?')), -1, -1)}</div><div class="wm-note">${k ? `c${i + 1}${j + 1} = ${A[i][0]}×${B[0][j]} + ${A[i][1]}×${B[1][j]} = <b>${C[i][j]}</b>` : 'Row of the first × column of the second. Press ▶.'}<br><small>AB ≠ BA in general — order matters!</small></div>`;
    }
    draw();
  }});

LAB.sim({id:'maxbox', title:'Biggest open box', badge:'🧪 Optimisation', rule:{cls:[12, 12], subj:['Maths'], re:/Application of Derivatives|Derivatives/},
  intro:'Cut equal squares from the corners of a sheet and fold up the sides. What cut gives the biggest volume? The derivative is zero at the best cut.',
  build(el, L){
    let x = 3; const S = 18;
    const cv = L.canvas(360, 220), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Cut size x (cm)', .5, 8.5, .1, x, v => { x = v; draw(); });
    const V = x => x * (S - 2 * x) ** 2;
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const s = 8, ox = 10, oy = 30;
      D.rrect(ctx, ox, oy, S * s, S * s, 0, '#FDE68A', '#92400E', 2); [[0, 0], [S - x, 0], [0, S - x], [S - x, S - x]].forEach(([a, b]) => D.rrect(ctx, ox + a * s, oy + b * s, x * s, x * s, 0, '#fff', '#DC2626', 1.5));
      D.line(ctx, [[180, 190], [350, 190]], '#475569', 1.5); D.line(ctx, [[180, 30], [180, 190]], '#475569', 1.5);
      ctx.strokeStyle = L.css(); ctx.lineWidth = 2.5; ctx.beginPath(); for (let t = 0; t <= 9; t += .1){ const X = 180 + t / 9 * 170, Y = 190 - V(t) / 432 * 150; t ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke();
      D.circle(ctx, 180 + x / 9 * 170, 190 - V(x) / 432 * 150, 6, '#DC2626'); D.text(ctx, 'V(x)', 200, 26, {size:11});
      const dV = (S - 2 * x) * (S - 6 * x);
      out.innerHTML = `V = x(18 − 2x)² = <b>${fmt(V(x), 1)} cm³</b> · V′(x) = (18 − 2x)(18 − 6x) = <b>${fmt(dV, 1)}</b><br><small>${Math.abs(x - 3) < .15 ? '⭐ V′ = 0 at x = 3 and V″ < 0 → maximum volume 432 cm³!' : dV > 0 ? 'V′ > 0: increasing — cut more.' : 'V′ < 0: decreasing — cut less.'}</small>`;
    }
    draw();
  }});

LAB.sim({id:'riemann', title:'Area by rectangles', badge:'🧪 Integration explorer', rule:{cls:[11, 12], subj:['Maths'], re:/Integral|Limits/},
  intro:'Fill the area under a curve with thin rectangles. The more rectangles, the closer the total gets to the exact integral.',
  build(el, L){
    let n = 6;
    const cv = L.canvas(340, 260), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Rectangles n', 1, 60, 1, n, v => { n = v; draw(); });
    const f = x => .5 * x * x + 1;
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const A = D.axes(cv, [-.5, 4.5], [-1, 10], {step:1, stepY:2}); const h = 4 / n; let s = 0;
      for (let i = 0; i < n; i++){ const x = i * h, y = f(x + h / 2); s += y * h; D.rrect(ctx, A.X(x), A.Y(y), A.X(x + h) - A.X(x), A.Y(0) - A.Y(y), 0, L.css() + '55', L.css(), 1); }
      D.plot(ctx, A, f, [-.5, 4.5], '#DC2626', 3);
      const ex = 4 ** 3 / 6 + 4;
      out.innerHTML = `Sum of ${n} rectangles (midpoints) = <b>${fmt(s, 4)}</b> · exact ∫₀⁴ (x²/2 + 1) dx = <b>${fmt(ex, 4)}</b> · error ${fmt(Math.abs(ex - s), 4)}<br><small>As n → ∞ the sum becomes the definite integral.</small>`;
    }
    draw();
  }});

LAB.sim({id:'cooling', title:'Growth & decay equations', badge:'🧪 Differential equations', rule:{cls:[12, 12], subj:['Maths', 'Biology'], re:/Differential Equations|Organisms and Populations/},
  intro:'When the rate of change is proportional to the amount, you get exponential growth or decay: dy by dt equals k y.',
  build(el, L){
    let k = .3, mode = 'grow';
    const cv = L.canvas(340, 240), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), [['grow', '🦠 Bacteria growth'], ['cool', '☕ Newton cooling']], 'grow', v => { mode = v; draw(); });
    L.slider(ctl, 'Rate constant k', .05, .8, .05, k, v => { k = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      if (mode === 'grow'){ const A = D.axes(cv, [0, 10], [0, 1000], {step:2, stepY:200, xl:'t (h)', yl:'N'}); D.plot(ctx, A, t => 50 * Math.exp(k * t), [0, 10], L.css(), 3); out.innerHTML = `dN/dt = kN → N = N₀e<sup>kt</sup> = 50e<sup>${k}t</sup> · doubling time = ln2/k = <b>${fmt(Math.log(2) / k, 2)} h</b>`; }
      else { const A = D.axes(cv, [0, 30], [0, 100], {step:5, stepY:20, xl:'t (min)', yl:'°C'}); D.plot(ctx, A, t => 25 + 65 * Math.exp(-k * t / 3), [0, 30], L.css(), 3); D.line(ctx, [[A.X(0), A.Y(25)], [A.X(30), A.Y(25)]], '#94A3B8', 1.5, [5, 4]); out.innerHTML = `dT/dt = −k(T − 25) → tea at 90°C cools towards room temperature 25°C · after 10 min: <b>${fmt(25 + 65 * Math.exp(-k * 10 / 3), 1)}°C</b>`; }
    }
    draw();
  }});

/* ---------------- SCIENCE ---------------- */
LAB.sim({id:'fairtest', title:'Run a fair test', badge:'🧪 Experiment designer', rule:{cls:[6, 9], subj:['Science'], re:/World of Science|Investigative|Ever-Evolving|Exploration/},
  intro:'Does sunlight help plants grow? Keep everything the same except one thing, and compare the two pots.',
  build(el, L){
    const V = {sun:['☀️ Sunlight', true, true], water:['💧 Water', true, true], soil:['🪴 Soil', true, true]};
    let day = 0;
    const cv = L.canvas(340, 200), out = L.out(), tab = L.add('<div style="display:grid;grid-template-columns:auto 1fr 1fr;gap:4px;align-items:center"></div>'), row = L.add('<div class="row" style="justify-content:center"></div>');
    function grid(){ tab.innerHTML = '<b></b><b style="text-align:center">Pot A</b><b style="text-align:center">Pot B</b>'; Object.entries(V).forEach(([k, v]) => { tab.insertAdjacentHTML('beforeend', `<span>${v[0]}</span>`); [1, 2].forEach(i => { const b = document.createElement('button'); b.className = 'sbtn ' + (v[i] ? 'pri' : ''); b.textContent = v[i] ? 'Yes' : 'No'; b.onclick = () => { v[i] = !v[i]; day = 0; grid(); draw(); }; tab.appendChild(b); }); }); }
    L.btn(row, '⏩ Grow for 10 days', async () => { for (day = 0; day <= 10; day++){ draw(); await sleep(150); } day = 10; }, 'pri');
    const growth = i => Object.values(V).reduce((g, v) => g * (v[i] ? 1 : .15), 1);
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#F0FDF4');
      [1, 2].forEach(i => { const x = i === 1 ? 90 : 250, hgt = growth(i) * day * 12; D.rrect(ctx, x - 30, 150, 60, 40, 6, '#B45309'); D.line(ctx, [[x, 150], [x, 150 - hgt]], growth(i) > .9 ? '#16A34A' : '#CA8A04', 4); for (let k = 0; k < hgt / 20; k++) D.text(ctx, '🍃', x + (k % 2 ? 10 : -10), 140 - k * 20, {size:14}); D.text(ctx, i === 1 ? 'A' : 'B', x, 175, {size:14, color:'#fff'}); });
      const diff = Object.entries(V).filter(([k, v]) => v[1] !== v[2]).map(([k, v]) => v[0]);
      out.innerHTML = diff.length === 1 ? `✅ <b>Fair test!</b> Only ${diff[0]} is different (the variable you test). Everything else is controlled.` : diff.length ? `⚠️ <b>Not fair</b> — ${diff.join(' and ')} are both different, so you can't tell which one caused the result.` : 'Both pots are the same (a control). Change exactly one thing in pot B.';
    }
    grid(); draw();
  }});

LAB.sim({id:'foodtest', title:'Food tests lab', badge:'🧪 Virtual chemistry lab', rule:{cls:[6, 7], subj:['Science'], re:/Mindful Eating|Life Processes in Plants|Food/},
  intro:'Add the test chemical to the food. Iodine turns blue-black with starch; copper sulphate and caustic soda turn violet with protein; fat leaves an oily patch on paper.',
  build(el, L){
    const F = [['🥔', 'Potato', 1, 0, 0], ['🍚', 'Rice', 1, 0, 0], ['🥚', 'Boiled egg white', 0, 1, 0], ['🥜', 'Groundnut', 0, 1, 1], ['🧈', 'Butter', 0, 0, 1], ['🍃', 'Leaf kept in sunlight', 1, 0, 0], ['🍃', 'Leaf kept in dark (2 days)', 0, 0, 0], ['🥛', 'Milk', 0, 1, 1]];
    let f = 0;
    const cv = L.canvas(320, 170), out = L.out(), pick = L.add('<div style="display:flex;flex-wrap:wrap;gap:6px"></div>'), row = L.add('<div class="row" style="justify-content:center"></div>');
    F.forEach((x, i) => L.btn(pick, `${x[0]} ${x[1]}`, () => { f = i; show(null); }));
    const T = [['🟤 Iodine (starch)', 2, '#1E1B4B', 'turns blue-black → <b>starch present</b>', 'stays brown → no starch'], ['🔵 CuSO₄ + NaOH (protein)', 3, '#7C3AED', 'turns violet → <b>protein present</b>', 'stays blue → no protein'], ['📄 Paper (fat)', 4, '#FDE68A', 'oily translucent patch → <b>fat present</b>', 'no patch → no fat']];
    T.forEach((t, i) => L.btn(row, t[0], () => show(i), 'pri'));
    function show(i){
      const x = F[f], ctx = cv.ctx; D.clear(cv, '#fff'); D.text(ctx, x[0], 80, 85, {size:56});
      if (i != null){ const t = T[i], pos = x[t[1]]; D.circle(ctx, 220, 85, 50, pos ? t[2] : i === 0 ? '#B45309' : i === 1 ? '#60A5FA' : '#F8FAFC', '#334155', 2); out.innerHTML = `${x[1]}: ${pos ? t[3] : t[4]}${f === 5 && i === 0 ? '<br><small>Leaves make starch by photosynthesis in sunlight!</small>' : f === 6 && i === 0 ? '<br><small>No sunlight → no photosynthesis → no starch.</small>' : ''}`; L.speak(out.textContent); }
      else out.innerHTML = `${x[0]} ${x[1]} — choose a test 👇`;
    }
    show(null);
  }});

LAB.sim({id:'motiontype', title:'Kinds of motion', badge:'🎞️ Motion gallery', rule:{cls:[6, 9], subj:['Science'], re:/Measurement of Length and Motion|Motion/},
  intro:'Watch each object move. Straight-line, circular and periodic motions look different, and some objects show more than one.',
  build(el, L){
    let t = 0, k = 0;
    const M = [['🚂', 'Linear (rectilinear)', 'A train on a straight track'], ['🎠', 'Circular', 'A merry-go-round horse'], ['🕰️', 'Periodic (oscillatory)', 'A swinging pendulum'], ['🌀', 'Rotational', 'A spinning top — turns about its own axis'], ['⚽', 'Rotational + linear', 'A rolling ball']];
    const cv = L.canvas(340, 200), out = L.out();
    L.seg(L.add('<div></div>'), M.map((m, i) => [String(i), m[0] + ' ' + m[1]]), '0', v => { k = +v; out.innerHTML = `<b>${M[k][1]}</b> — ${M[k][2]}`; });
    L.loop(dt => {
      t += dt; const ctx = cv.ctx; D.clear(cv, '#fff');
      if (k === 0){ D.line(ctx, [[0, 140], [340, 140]], '#475569', 4); D.text(ctx, '🚂', (t * 80) % 380 - 20, 122, {size:32}); }
      else if (k === 1){ D.circle(ctx, 170, 100, 70, null, '#CBD5E1', 2); D.text(ctx, '🐎', 170 + 70 * Math.cos(t * 1.5), 100 + 70 * Math.sin(t * 1.5), {size:24}); }
      else if (k === 2){ const a = .5 * Math.sin(t * 3); D.line(ctx, [[170, 20], [170 + 120 * Math.sin(a), 20 + 120 * Math.cos(a)]], '#475569', 2); D.circle(ctx, 170 + 120 * Math.sin(a), 20 + 120 * Math.cos(a), 14, L.css()); }
      else if (k === 3){ ctx.save(); ctx.translate(170, 100); ctx.rotate(t * 6); D.text(ctx, '🌀', 0, 0, {size:70}); ctx.restore(); }
      else { const x = (t * 60) % 380 - 20; ctx.save(); ctx.translate(x, 130); ctx.rotate(x / 18); D.text(ctx, '⚽', 0, 0, {size:36}); ctx.restore(); D.line(ctx, [[0, 150], [340, 150]], '#475569', 3); }
    });
    out.innerHTML = `<b>${M[0][1]}</b> — ${M[0][2]}`;
  }});

LAB.sim({id:'tyndall', title:'Solution, colloid or suspension?', badge:'🧪 Light beam test', rule:{cls:[8, 9], subj:['Science'], re:/Mixtures|Solutes|Solutions|Separation/},
  intro:'Shine a torch through each mixture. In a colloid the beam becomes visible: that is the Tyndall effect. Suspensions also settle down over time.',
  build(el, L){
    const M = [['🧂 Salt water', 'Solution', 0, 0, '#E0F2FE'], ['🥛 Milk in water', 'Colloid', 1, 0, '#F8FAFC'], ['🏖️ Sand in water', 'Suspension', 1, 1, '#D6D3D1'], ['🍬 Sugar water', 'Solution', 0, 0, '#F0F9FF'], ['🌫️ Fog / smoke', 'Colloid', 1, 0, '#E5E7EB'], ['🧪 Chalk in water', 'Suspension', 1, 1, '#F5F5F4']];
    let k = 0, t = 0;
    const cv = L.canvas(340, 200), out = L.out();
    L.seg(L.add('<div></div>'), M.map((m, i) => [String(i), m[0]]), '0', v => { k = +v; t = 0; });
    L.loop(dt => {
      t = Math.min(4, t + dt); const m = M[k], ctx = cv.ctx; D.clear(cv, '#0F172A');
      ctx.fillStyle = m[4]; ctx.globalAlpha = .85; ctx.fillRect(130, 50, 90, 120); ctx.globalAlpha = 1; ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2; ctx.strokeRect(130, 40, 90, 130);
      if (m[3]) for (let i = 0; i < 30; i++){ const y = 60 + (i * 37) % 100 + t / 4 * (165 - 60 - (i * 37) % 100); D.circle(ctx, 140 + (i * 23) % 70, y, 2.5, '#78716C'); }
      D.text(ctx, '🔦', 40, 110, {size:30}); ctx.fillStyle = 'rgba(253,224,71,.25)'; ctx.fillRect(60, 100, 70, 20); if (m[2]){ ctx.fillStyle = 'rgba(253,224,71,.65)'; ctx.fillRect(130, 102, 90, 16); } ctx.fillStyle = 'rgba(253,224,71,.25)'; ctx.fillRect(220, 100, 110, 20);
      out.innerHTML = `${m[0]} → <b>${m[1]}</b><br><small>${m[1] === 'Solution' ? 'Particles < 1 nm: transparent, no visible beam, never settles, passes through filter paper.' : m[1] === 'Colloid' ? 'Particles 1–1000 nm: the beam is scattered and becomes visible (Tyndall effect); does not settle.' : 'Particles > 1000 nm: scatters light, settles down on standing, can be filtered.'}</small>`;
    });
  }});

LAB.sim({id:'saturate', title:'Dissolve until it stops', badge:'🧪 Solubility lab', rule:{cls:[6, 9], subj:['Science'], re:/Solutes|Solutions|Mixtures|Separation|Water/},
  intro:'Keep adding salt to water. At some point no more dissolves: the solution is saturated. Warm water can dissolve more.',
  build(el, L){
    let T = 25, g = 0;
    const cv = L.canvas(300, 220), ctl = L.controls(), out = L.out(), row = L.add('<div class="row" style="justify-content:center"></div>');
    L.slider(ctl, 'Water temperature (°C)', 10, 90, 5, T, v => { T = v; draw(); });
    L.btn(row, '🥄 Add 5 g salt', () => { g += 5; draw(); }, 'pri'); L.btn(row, '🥄 Add 5 g sugar', () => { g += 5; sugar = true; draw(); }); L.btn(row, '↺ Fresh water', () => { g = 0; sugar = false; draw(); });
    let sugar = false;
    function draw(){
      const sol = sugar ? 200 + T * 2.6 : 35.7 + T * .04, cap = sol, undissolved = Math.max(0, g - cap), ctx = cv.ctx; D.clear(cv, '#fff');
      ctx.fillStyle = `hsla(200,80%,${80 - Math.min(g, cap) / cap * 20}%,.8)`; ctx.fillRect(80, 60, 140, 140); ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.strokeRect(80, 40, 140, 160);
      for (let i = 0; i < Math.min(80, undissolved); i++) D.rrect(ctx, 85 + (i * 13) % 130, 194 - Math.floor(i / 10) * 5, 4, 4, 1, '#fff', '#64748B', 1);
      D.text(ctx, `100 mL water · ${T}°C`, 150, 25, {size:11});
      out.innerHTML = `${sugar ? 'Sugar' : 'Salt'} added: <b>${g} g</b> · can dissolve about <b>${fmt(cap, 0)} g</b> at ${T}°C → ${undissolved > 0 ? `<b>saturated</b>, ${fmt(undissolved, 0)} g settles at the bottom` : 'unsaturated — more can dissolve'}<br><small>Solubility usually rises with temperature (a lot for sugar, only a little for salt).</small>`;
    }
    draw();
  }});

LAB.sim({id:'livingtree', title:'Is it living?', badge:'🌳 Decision tree', rule:{cls:[5, 7], subj:['Science', 'EVS'], re:/Living Creatures|Living|Diversity/},
  intro:'Living things move, breathe, grow, need food, reproduce and respond. Check each sign.',
  build(el, L){
    const O = [['🐶', 'Puppy', [1, 1, 1, 1, 1, 1]], ['🌱', 'Plant', [0, 1, 1, 1, 1, 1]], ['🚗', 'Car', [1, 0, 0, 0, 0, 0]], ['🔥', 'Fire', [1, 0, 1, 0, 0, 0]], ['🪨', 'Stone', [0, 0, 0, 0, 0, 0]], ['🍄', 'Mushroom', [0, 1, 1, 1, 1, 1]], ['🤖', 'Robot', [1, 0, 0, 0, 0, 1]]];
    const S = ['🏃 Moves', '😮‍💨 Breathes (respires)', '📈 Grows', '🍽️ Needs food', '👶 Reproduces', '⚡ Responds'];
    let k = 0;
    const pick = L.add('<div class="grid-btns"></div>'), box = L.add('<div></div>'), out = L.out();
    O.forEach((o, i) => L.btn(pick, o[0], () => { k = i; draw(); }).title = o[1]);
    function draw(){
      const o = O[k], n = o[2].reduce((a, b) => a + b, 0);
      box.innerHTML = `<table class="mx" style="max-width:340px;margin:auto"><tr class="on"><th colspan="2">${o[0]} ${o[1]}</th></tr>${S.map((s, i) => `<tr class="on"><td>${s}</td><td>${o[2][i] ? '✅' : '❌'}</td></tr>`).join('')}</table>`;
      out.innerHTML = n === 6 || (n >= 5 && !o[2][0] && o[1] !== 'Robot') ? `<b>${o[1]}</b> is <b>living</b> — it shows the life processes. (Plants move parts slowly, e.g. towards light.)` : `<b>${o[1]}</b> is <b>non-living</b>. ${n ? 'It may move or seem to grow, but it does not show all the signs of life.' : ''}`;
    }
    draw();
  }});

LAB.sim({id:'seriesparallel', title:'Series vs parallel bulbs', badge:'🧪 Circuit simulation', rule:{cls:[7, 12], subj:['Science', 'Physics'], re:/Electric|Circuit|Current Electricity/},
  intro:'In series, one path: bulbs share the voltage and dim, and one fused bulb stops all. In parallel, each bulb gets the full voltage and works on its own.',
  build(el, L){
    let mode = 'series', n = 2, broken = false;
    const cv = L.canvas(340, 220), ctl = L.controls(), out = L.out(), row = L.add('<div class="row"></div>');
    L.seg(L.add('<div></div>'), [['series', '➖ Series'], ['parallel', '☰ Parallel']], 'series', v => { mode = v; draw(); });
    L.slider(ctl, 'Bulbs', 1, 4, 1, n, v => { n = v; draw(); });
    L.btn(row, '💥 Remove one bulb', () => { broken = !broken; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const V = 6, R = 4;
      const I = mode === 'series' ? (broken ? 0 : V / (R * n)) : V / R, P = I * I * R;
      D.rrect(ctx, 20, 90, 30, 40, 4, '#334155'); D.text(ctx, '6V', 35, 110, {size:10, color:'#fff'});
      if (mode === 'series'){ D.line(ctx, [[35, 90], [35, 40], [320, 40], [320, 180], [35, 180], [35, 130]], '#475569', 3); for (let i = 0; i < n; i++){ const x = 90 + i * 220 / Math.max(1, n - 1 || 1) * (n > 1 ? 1 : 0) + (n === 1 ? 110 : 0); const off = broken && i === 0; D.circle(ctx, Math.min(x, 300), 40, 14, off ? '#fff' : `rgba(253,224,71,${clamp(P / 9, .05, 1)})`, '#334155', 2); if (off) D.text(ctx, '✖', Math.min(x, 300), 40, {size:14, color:'#DC2626'}); } }
      else { D.line(ctx, [[35, 90], [35, 40], [300, 40]], '#475569', 3); D.line(ctx, [[35, 130], [35, 190], [300, 190]], '#475569', 3); for (let i = 0; i < n; i++){ const x = 100 + i * 60; D.line(ctx, [[x, 40], [x, 190]], '#475569', 2); const off = broken && i === 0; D.circle(ctx, x, 115, 14, off ? '#fff' : `rgba(253,224,71,${clamp(P / 9, .05, 1)})`, '#334155', 2); if (off) D.text(ctx, '✖', x, 115, {size:14, color:'#DC2626'}); } }
      const lit = mode === 'series' ? (broken ? 0 : n) : (broken ? n - 1 : n);
      out.innerHTML = `${mode === 'series' ? `Total R = ${n} × 4 = ${4 * n} Ω · current ${fmt(I, 2)} A` : `Each bulb gets the full 6 V · current per bulb ${fmt(V / R, 2)} A`} · bulbs glowing: <b>${lit}</b> ${mode === 'series' && n > 1 && !broken ? '(dimmer)' : ''}<br><small>${mode === 'series' ? (broken ? '❌ One bulb removed breaks the only path — all go out.' : 'Adding bulbs in series makes each dimmer.') : 'Parallel: removing one leaves the rest glowing — that is how house wiring works.'}</small>`;
    }
    draw();
  }});

LAB.sim({id:'rust', title:'What makes iron rust?', badge:'🧪 Experiment', rule:{cls:[7, 10], subj:['Science'], re:/Changes Around Us|Metals and Non-metals|Chemical Reactions/},
  intro:'Three nails, three test tubes. Only the nail with both air and water rusts.',
  build(el, L){
    let day = 0;
    const cv = L.canvas(340, 220), out = L.out(), row = L.add('<div class="row" style="justify-content:center"></div>');
    L.btn(row, '⏩ Wait a week', async () => { for (day = 0; day <= 7; day++){ draw(); await sleep(250); } }, 'pri');
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const T = [['Air + water', true, '#BAE6FD', 120], ['Dry air (calcium chloride)', false, '#F8FAFC', 0], ['Boiled water + oil (no air)', false, '#BAE6FD', 120]];
      T.forEach(([n, r, c, w], i) => { const x = 60 + i * 110; ctx.fillStyle = c; ctx.fillRect(x - 22, 200 - (w ? 100 : 0), 44, w ? 100 : 0); if (i === 2){ ctx.fillStyle = '#FDE68A'; ctx.fillRect(x - 22, 95, 44, 10); } ctx.strokeStyle = '#334155'; ctx.lineWidth = 2; ctx.strokeRect(x - 22, 40, 44, 160);
        D.line(ctx, [[x, 60], [x, 180]], r ? `rgb(${120 + day * 12},${110 - day * 8},${110 - day * 12})` : '#64748B', 6); D.text(ctx, n, x, 214, {size:9}); });
      out.innerHTML = day >= 7 ? '🟫 Only the nail with <b>both air (oxygen) and water</b> rusted.<br><small>Rusting: iron + oxygen + water → iron oxide. Prevent it by painting, oiling, galvanising (zinc coat) or making stainless steel.</small>' : `Day ${day} · watch the nails…`;
    }
    draw();
  }});

LAB.sim({id:'heat3', title:'Three ways heat travels', badge:'🎞️ Heat transfer', rule:{cls:[7, 11], subj:['Science', 'Physics'], re:/Heat Transfer|Thermal Properties|Heat/},
  intro:'Heat moves by conduction through solids, by convection currents in liquids and gases, and by radiation even through empty space.',
  build(el, L){
    let mode = 'conv', t = 0;
    const cv = L.canvas(340, 220), out = L.out();
    L.seg(L.add('<div></div>'), [['cond', '🥄 Conduction'], ['conv', '🫖 Convection'], ['rad', '☀️ Radiation']], 'conv', v => mode = v);
    L.loop(dt => {
      t += dt; const ctx = cv.ctx; D.clear(cv, '#fff');
      if (mode === 'cond'){ for (let i = 0; i < 14; i++){ const h = clamp(1 - i / 14 + Math.sin(t * 2 - i * .5) * .1, 0, 1); D.circle(ctx, 40 + i * 20 + Math.sin(t * 20 * h + i) * 3 * h, 110, 8, `rgb(${150 + h * 105},${120 - h * 80},${130 - h * 110})`); } D.text(ctx, '🔥', 30, 150, {size:26}); out.innerHTML = '<b>Conduction</b>: vibrating particles pass energy to neighbours. Metals conduct best; wood and plastic are insulators.'; }
      else if (mode === 'conv'){ ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.strokeRect(90, 40, 160, 150); ctx.fillStyle = '#BAE6FD'; ctx.fillRect(92, 60, 156, 128); D.text(ctx, '🔥', 130, 205, {size:22});
        for (let i = 0; i < 18; i++){ const p = ((t * .25 + i / 18) % 1) * 4, seg = Math.floor(p), f = p - seg; let x, y; if (seg === 0){ x = 130; y = 180 - f * 110; } else if (seg === 1){ x = 130 + f * 80; y = 70; } else if (seg === 2){ x = 210; y = 70 + f * 110; } else { x = 210 - f * 80; y = 180; } D.circle(ctx, x, y, 5, seg < 2 ? '#EF4444' : '#3B82F6'); }
        out.innerHTML = '<b>Convection</b>: heated water expands, becomes lighter and rises; cooler water sinks to take its place — a convection current. Sea breezes and monsoons are convection too.'; }
      else { D.circle(ctx, 50, 110, 34, '#FACC15'); for (let i = 0; i < 6; i++){ const x = 100 + ((t * 80 + i * 40) % 200); D.line(ctx, [[x, 80 + i * 10], [x + 18, 80 + i * 10]], '#F59E0B', 3); } D.rrect(ctx, 300, 70, 30, 80, 4, '#1E293B'); D.rrect(ctx, 260, 70, 30, 80, 4, '#F8FAFC', '#CBD5E1', 2); D.text(ctx, 'dark', 315, 162, {size:9}); D.text(ctx, 'white', 275, 162, {size:9});
        out.innerHTML = '<b>Radiation</b>: heat travels as waves, even through vacuum (sunlight reaches Earth). Dark surfaces absorb more; white surfaces reflect — that is why we wear light colours in summer.'; }
    });
  }});

LAB.sim({id:'diffuse', title:'Diffusion: hot vs cold', badge:'🧪 Particle simulation', rule:{cls:[8, 9], subj:['Science'], re:/Particulate|Matter|Solutes/},
  intro:'A drop of ink spreads by itself because particles keep moving. In hot water the particles move faster, so it spreads faster.',
  build(el, L){
    let P = [], t = 0;
    const reset = () => { P = []; for (let s = 0; s < 2; s++) for (let i = 0; i < 70; i++) P.push({s, x:(s ? 255 : 85) + (Math.random() - .5) * 8, y:60 + (Math.random() - .5) * 8}); t = 0; };
    const cv = L.canvas(340, 220), out = L.out();
    L.btn(L.add('<div class="row"></div>'), '💧 Drop ink again', reset, 'pri');
    L.loop(dt => {
      t += dt; const ctx = cv.ctx; D.clear(cv, '#fff');
      [[85, '#BFDBFE', 'Cold 10°C'], [255, '#FECACA', 'Hot 80°C']].forEach(([x, c, n]) => { ctx.fillStyle = c; ctx.fillRect(x - 70, 40, 140, 160); ctx.strokeStyle = '#334155'; ctx.lineWidth = 2; ctx.strokeRect(x - 70, 30, 140, 170); D.text(ctx, n, x, 214, {size:11}); });
      P.forEach(p => { const sp = p.s ? 70 : 18, cx = p.s ? 255 : 85; p.x = clamp(p.x + (Math.random() - .5) * sp * dt * 6, cx - 66, cx + 66); p.y = clamp(p.y + (Math.random() - .5) * sp * dt * 6 + dt * 4, 44, 196); D.circle(ctx, p.x, p.y, 2.5, '#7C3AED'); });
      out.innerHTML = `Time: ${fmt(t, 0)} s · the ink spreads <b>faster in hot water</b>.<br><small>Particles of matter are always moving, and they move faster when heated. Diffusion is fastest in gases, slower in liquids, slowest in solids.</small>`;
    });
    reset();
  }});

LAB.sim({id:'foodweb', title:'Pull a thread in the food web', badge:'🕸️ Food web simulation', rule:{cls:[7, 12], subj:['Science', 'Biology', 'Geography'], re:/Nature Works|Our Environment|Ecosystem|Life on Earth|Forests|Biodiversity/},
  intro:'Tap an animal or plant to remove it from the web. See how the populations of the others go up or down.',
  build(el, L){
    const N = [['🌾', 'Grass', 60, 200], ['🌳', 'Trees', 280, 200], ['🐇', 'Rabbit', 60, 130], ['🦌', 'Deer', 170, 130], ['🐁', 'Mouse', 280, 130], ['🦊', 'Fox', 90, 55], ['🐅', 'Tiger', 180, 30], ['🦉', 'Owl', 280, 55]];
    const E = [[0, 2], [0, 3], [1, 3], [0, 4], [1, 4], [2, 5], [4, 5], [3, 6], [2, 6], [4, 7], [2, 7]];
    let gone = new Set();
    const cv = L.canvas(340, 240), out = L.out(), row = L.add('<div class="row"></div>');
    L.btn(row, '↺ Restore', () => { gone.clear(); draw(); });
    cv.drag((x, y) => { const k = N.findIndex(n => Math.hypot(n[2] - x, n[3] - y) < 22); if (k >= 0){ gone.has(k) ? gone.delete(k) : gone.add(k); draw(); } });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#F0FDF4'); const eff = N.map(() => 0);
      gone.forEach(g => E.forEach(([a, b]) => { if (a === g) eff[b]--; if (b === g) eff[a]++; }));
      E.forEach(([a, b]) => { if (!gone.has(a) && !gone.has(b)) D.arrow(ctx, N[a][2], N[a][3] - 14, N[b][2], N[b][3] + 16, '#86EFAC', 2, 7); });
      N.forEach((n, i) => { ctx.globalAlpha = gone.has(i) ? .2 : 1; D.circle(ctx, n[2], n[3], 18, '#fff', '#16A34A', 2); D.text(ctx, n[0], n[2], n[3] + 1, {size:20}); ctx.globalAlpha = 1; if (!gone.has(i) && eff[i]) D.text(ctx, eff[i] > 0 ? '⬆' : '⬇', n[2] + 22, n[3] - 12, {size:14, color:eff[i] > 0 ? '#16A34A' : '#DC2626'}); });
      out.innerHTML = gone.size ? `Removed: ${[...gone].map(g => N[g][1]).join(', ')} → ${N.map((n, i) => eff[i] && !gone.has(i) ? `${n[1]} ${eff[i] > 0 ? '⬆ (fewer predators)' : '⬇ (less food)'}` : '').filter(Boolean).join(' · ') || 'small change'}<br><small>Arrows show energy flow (who is eaten by whom). Every species matters — removing one disturbs the balance.</small>` : 'Tap a living thing to remove it. Arrows point from food to eater.';
    }
    draw();
  }});

LAB.sim({id:'displace', title:'Distance vs displacement', badge:'🧪 Motion sandbox', rule:{cls:[9, 11], subj:['Science', 'Physics'], re:/Motion/},
  intro:'Tap points to walk a path. Distance is the whole path length; displacement is the straight arrow from start to finish.',
  build(el, L){
    let path = [[3, 3]];
    const cv = L.canvas(320, 280), out = L.out(), row = L.add('<div class="row"></div>'); let A;
    L.btn(row, '↺ Clear', () => { path = [[3, 3]]; draw(); }); L.btn(row, '🏃 Round trip', () => { path = [[3, 3], [7, 3], [7, 6], [3, 6], [3, 3]]; draw(); });
    cv.drag((x, y) => { path.push([Math.round(A.ix(x)), Math.round(A.iy(y))]); draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); A = D.axes(cv, [0, 10], [0, 9], {step:1, noLabels:true});
      D.line(ctx, path.map(p => [A.X(p[0]), A.Y(p[1])]), L.css(), 3); path.forEach((p, i) => D.circle(ctx, A.X(p[0]), A.Y(p[1]), i ? 4 : 7, i ? L.css() : '#16A34A'));
      const s = path[0], e = path[path.length - 1]; if (path.length > 1) D.arrow(ctx, A.X(s[0]), A.Y(s[1]), A.X(e[0]), A.Y(e[1]), '#DC2626', 3, 10);
      let dist = 0; for (let i = 1; i < path.length; i++) dist += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      const disp = Math.hypot(e[0] - s[0], e[1] - s[1]);
      out.innerHTML = `Distance (path) = <b>${fmt(dist, 2)} m</b> · Displacement (🔴 arrow) = <b>${fmt(disp, 2)} m</b><br><small>${path.length > 2 && disp < .01 ? 'Back to the start: displacement is zero even though you travelled!' : 'Distance is a scalar (size only); displacement is a vector (size + direction). Displacement ≤ distance.'} 👆 Tap to add points.</small>`;
    }
    draw();
  }});

LAB.sim({id:'lorentz', title:'Charged particle in a magnetic field', badge:'🧪 Field simulation', rule:{cls:[12, 12], subj:['Physics'], re:/Moving Charges|Magnetism/},
  intro:'A magnetic field pushes a moving charge sideways, so it travels in a circle. Faster or heavier particles make bigger circles.',
  build(el, L){
    let v = 4, B = 1, q = 1, path = [], p, vel;
    const cv = L.canvas(340, 260), ctl = L.controls(), out = L.out();
    const reset = () => { p = [60, 200]; vel = [v, 0]; path = []; };
    L.slider(ctl, 'Speed v', 1, 8, .5, v, x => { v = x; reset(); }); L.slider(ctl, 'Field B', .2, 2, .1, B, x => { B = x; reset(); });
    L.seg(L.add('<div></div>'), [['1', '➕ proton'], ['-1', '➖ electron (light)']], '1', x => { q = +x; reset(); });
    L.loop(dt => {
      const m = q > 0 ? 1 : .35; for (let i = 0; i < 6; i++){ const h = dt * 10 / 6, w = q * B / m * .25; const vx = vel[0] * Math.cos(w * h) - vel[1] * Math.sin(w * h) * -1, vy = vel[1] * Math.cos(w * h) + vel[0] * Math.sin(w * h) * -1; vel = [vx, vy]; p = [p[0] + vel[0] * h, p[1] + vel[1] * h]; }
      path.push(p.slice()); if (path.length > 500) path.shift(); if (p[0] < -50 || p[0] > 400 || p[1] < -50 || p[1] > 320) reset();
      const ctx = cv.ctx; D.clear(cv, '#fff'); for (let x = 20; x < 340; x += 30) for (let y = 20; y < 260; y += 30) D.text(ctx, '×', x, y, {size:12, color:'#CBD5E1'});
      D.line(ctx, path, q > 0 ? '#DC2626' : '#2563EB', 2.5); D.circle(ctx, p[0], p[1], 6, q > 0 ? '#DC2626' : '#2563EB');
      const r = (q > 0 ? 1 : .35) * v / (B * .25);
      out.innerHTML = `Field into the screen (×) · radius r = mv/qB ≈ <b>${fmt(r, 0)}</b> px · ${q > 0 ? 'curves one way' : 'opposite charge curves the other way'}<br><small>Force F = qvB sin θ is always perpendicular to velocity, so speed stays the same — only the direction changes. Used in cyclotrons and mass spectrometers.</small>`;
    });
    reset();
  }});

LAB.sim({id:'binding', title:'Binding energy curve', badge:'📈 Nuclear physics chart', rule:{cls:[12, 12], subj:['Physics'], re:/Nuclei/},
  intro:'Iron has the most tightly bound nucleus. Light nuclei release energy by fusing; heavy nuclei release energy by splitting.',
  build(el, L){
    const P = [[2, 1.1, 'H-2'], [4, 7.07, 'He-4'], [12, 7.68, 'C-12'], [16, 7.98, 'O-16'], [56, 8.79, 'Fe-56'], [120, 8.5, 'Sn-120'], [208, 7.87, 'Pb-208'], [235, 7.59, 'U-235']];
    let A = 56;
    const cv = L.canvas(340, 230), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Mass number A', 2, 240, 1, A, v => { A = v; draw(); });
    const BE = a => a < 4 ? 1.1 + (a - 2) * 3 : a < 56 ? 7.07 + (8.79 - 7.07) * Math.log(a / 4) / Math.log(14) : 8.79 - (a - 56) * .0065;
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const Ax = D.axes(cv, [0, 250], [0, 10], {step:50, stepY:2, xl:'A', yl:'MeV/nucleon'});
      D.plot(ctx, Ax, BE, [2, 245], L.css(), 3); P.forEach(([a, b, n]) => { D.circle(ctx, Ax.X(a), Ax.Y(b), 4, '#334155'); D.text(ctx, n, Ax.X(a), Ax.Y(b) - 10, {size:9}); });
      D.circle(ctx, Ax.X(A), Ax.Y(BE(A)), 7, '#DC2626', '#fff', 2);
      out.innerHTML = `A = ${A} → binding energy ≈ <b>${fmt(BE(A), 2)} MeV per nucleon</b><br><small>${A < 56 ? '⬅ Light: fusion (joining) moves up the curve and releases energy — powers the Sun.' : A > 56 ? '➡ Heavy: fission (splitting) moves up the curve — nuclear reactors split U-235.' : '⭐ Iron-56: the most stable nucleus.'}</small>`;
    }
    draw();
  }});

LAB.sim({id:'gates', title:'Logic gates', badge:'🧪 Digital electronics', rule:{cls:[12, 12], subj:['Physics'], re:/Semiconductor/},
  intro:'Tap the inputs. Each gate gives an output of one or zero by its own rule. All computers are built from gates like these.',
  build(el, L){
    let a = 1, b = 0;
    const row = L.add('<div class="row" style="justify-content:center"></div>'), box = L.add('<div></div>');
    const ba = L.btn(row, '', () => { a ^= 1; draw(); }, 'pri'), bb = L.btn(row, '', () => { b ^= 1; draw(); }, 'pri');
    const G = [['AND', (x, y) => x & y, 'both 1'], ['OR', (x, y) => x | y, 'at least one 1'], ['NOT A', x => 1 - x, 'flips A'], ['NAND', (x, y) => 1 - (x & y), 'NOT AND — universal gate'], ['NOR', (x, y) => 1 - (x | y), 'NOT OR — universal gate'], ['XOR', (x, y) => x ^ y, 'inputs differ']];
    function draw(){
      ba.textContent = `A = ${a}`; bb.textContent = `B = ${b}`;
      box.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${G.map(([n, f, r]) => { const o = f(a, b); return `<div style="border-radius:14px;padding:10px;text-align:center;background:${o ? '#DCFCE7' : '#F1F5F9'}"><b>${n}</b><div style="font-size:30px">${o ? '💡 1' : '⚫ 0'}</div><small>${r}</small></div>`; }).join('')}</div>`;
    }
    draw();
  }});

LAB.sim({id:'osmosis', title:'Osmosis', badge:'🧪 Membrane simulation', rule:{cls:[11, 12], subj:['Chemistry', 'Biology'], re:/Solutions|Transport|Cell|Excretory/},
  intro:'Water moves through a semipermeable membrane from the dilute side to the concentrated side. The solute particles cannot cross.',
  build(el, L){
    let c = 30, P = [], lv = 0;
    const cv = L.canvas(340, 220), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Sugar on the right (particles)', 0, 60, 5, c, v => { c = v; lv = 0; seed(); });
    const seed = () => { P = Array.from({length:c}, () => ({x:190 + Math.random() * 130, y:90 + Math.random() * 110})); };
    L.loop(dt => {
      lv += ((c / 60) * 50 - lv) * dt * .4; const ctx = cv.ctx; D.clear(cv, '#fff');
      ctx.fillStyle = '#BAE6FD'; ctx.fillRect(20, 80 + lv, 150, 120 - lv); ctx.fillRect(170, 80 - lv, 150, 120 + lv); ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.strokeRect(20, 20, 300, 180);
      D.line(ctx, [[170, 20], [170, 200]], '#94A3B8', 3, [6, 4]); D.text(ctx, 'membrane', 170, 14, {size:10, color:'#64748B'});
      P.forEach(p => { p.x = clamp(p.x + (Math.random() - .5) * 3, 176, 316); p.y = clamp(p.y + (Math.random() - .5) * 3, 84 - lv, 196); D.circle(ctx, p.x, p.y, 4, '#F59E0B'); });
      for (let i = 0; i < 4; i++){ const x = 120 + ((performance.now() / 15 + i * 30) % 100); if (c) D.circle(ctx, x, 150 + i * 10, 2.5, '#0EA5E9'); }
      out.innerHTML = `Water level difference ≈ <b>${fmt(lv * 2, 0)} mm</b><br><small>Osmotic pressure π = CRT rises with concentration. Raisins swell in water; plant roots absorb water by osmosis; salt draws water out of cells.</small>`;
    });
    seed();
  }});

LAB.sim({id:'collide', title:'Collision theory of rates', badge:'🧪 Kinetics simulation', rule:{cls:[10, 12], subj:['Chemistry', 'Science'], re:/Kinetics|Chemical Reactions|Equilibrium/},
  intro:'Reactions happen when particles collide with enough energy. Heat them, or crowd them in, and successful collisions happen more often.',
  build(el, L){
    let T = 300, N = 20, hits = 0, ok = 0, t = 0;
    const cv = L.canvas(340, 220), ctl = L.controls(), out = L.out(); let P = [];
    const seed = () => { P = Array.from({length:N * 2}, (_, i) => ({x:30 + Math.random() * 280, y:20 + Math.random() * 180, a:Math.random() * TAU, k:i % 2, done:false})); hits = 0; ok = 0; t = 0; };
    L.slider(ctl, 'Temperature (K)', 200, 600, 20, T, v => { T = v; seed(); }); L.slider(ctl, 'Concentration (particles)', 6, 40, 2, N, v => { N = v; seed(); });
    L.loop(dt => {
      t += dt; const sp = Math.sqrt(T) * 3, ctx = cv.ctx; D.clear(cv, '#fff'); ctx.strokeStyle = '#CBD5E1'; ctx.strokeRect(10, 10, 320, 200);
      P.forEach(p => { p.x += Math.cos(p.a) * sp * dt; p.y += Math.sin(p.a) * sp * dt; if (p.x < 14 || p.x > 326) p.a = Math.PI - p.a; if (p.y < 14 || p.y > 206) p.a = -p.a; p.x = clamp(p.x, 14, 326); p.y = clamp(p.y, 14, 206); });
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++){ const a = P[i], b = P[j]; if (a.k !== b.k && !a.done && !b.done && Math.hypot(a.x - b.x, a.y - b.y) < 10){ hits++; if (Math.random() < Math.exp(-2500 / T)){ a.done = b.done = true; ok++; } } }
      P.forEach(p => D.circle(ctx, p.x, p.y, 5, p.done ? '#16A34A' : p.k ? '#EF4444' : '#3B82F6'));
      out.innerHTML = `Collisions: ${hits} · successful (enough energy): <b>${ok}</b> · rate ≈ <b>${fmt(ok / Math.max(t, .1), 2)}</b> per s<br><small>🟢 = product. Higher temperature → more particles above the activation energy; higher concentration → more collisions. Catalysts lower the activation energy.</small>`;
    });
    seed();
  }});

LAB.sim({id:'bloodgroup', title:'Blood group matching', badge:'🧪 Transfusion simulator', rule:{cls:[11, 12], subj:['Biology'], re:/Body Fluids|Circulation|Inheritance/},
  intro:'Choose a donor and a receiver. If the receiver’s antibodies attack the donor’s antigens, the blood clumps. O negative is the universal donor; AB positive is the universal receiver.',
  build(el, L){
    const G = ['O−', 'O+', 'A−', 'A+', 'B−', 'B+', 'AB−', 'AB+'];
    let d = 'O−', r = 'A+';
    const box = L.add('<div class="bigbox" style="min-height:90px;font-size:40px"></div>'), out = L.out();
    L.seg(L.add('<div><b>Donor:</b> </div>'), G.map(g => [g, g]), d, v => { d = v; draw(); });
    L.seg(L.add('<div><b>Receiver:</b> </div>'), G.map(g => [g, g]), r, v => { r = v; draw(); });
    const ag = g => ({A:g.includes('A'), B:g.includes('B'), Rh:g.includes('+')});
    function draw(){
      const D1 = ag(d), R1 = ag(r), ok = (!D1.A || R1.A) && (!D1.B || R1.B) && (!D1.Rh || R1.Rh);
      box.innerHTML = `🩸${d} → ${ok ? '✅' : '❌'} → 🧍${r}`;
      out.innerHTML = ok ? '✅ <b>Safe transfusion</b> — the receiver has no antibodies against the donor’s antigens.' : `❌ <b>Unsafe</b> — the receiver's antibodies attack donor ${[D1.A && !R1.A ? 'A' : '', D1.B && !R1.B ? 'B' : '', D1.Rh && !R1.Rh ? 'Rh' : ''].filter(Boolean).join(', ')} antigens: clumping (agglutination).`;
      out.innerHTML += `<br><small>${r} can receive from: ${G.filter(g => { const x = ag(g); return (!x.A || R1.A) && (!x.B || R1.B) && (!x.Rh || R1.Rh); }).join(', ')}</small>`;
    }
    draw();
  }});

/* ---------------- COMMERCE ---------------- */
LAB.sim({id:'goodwill', title:'Valuing goodwill', badge:'🧪 Accounts calculator', rule:{cls:[12, 12], subj:['Accountancy'], re:/Reconstitution|Partnership|Dissolution/},
  intro:'Goodwill is the value of a firm’s reputation. One common method multiplies the average profit of recent years by a number of years’ purchase.',
  build(el, L){
    const p = [80000, 100000, 120000]; let yrs = 2, normal = 60000, method = 'avg';
    const ctl = L.controls(), out = L.out();
    p.forEach((v, i) => L.slider(ctl, `Profit year ${i + 1}`, 0, 300000, 5000, v, x => { p[i] = x; draw(); }, inr));
    L.slider(ctl, "Years' purchase", 1, 5, .5, yrs, x => { yrs = x; draw(); }); L.slider(ctl, 'Normal profit', 0, 200000, 5000, normal, x => { normal = x; draw(); }, inr);
    L.seg(L.add('<div></div>'), [['avg', 'Average profit method'], ['super', 'Super profit method']], 'avg', v => { method = v; draw(); });
    function draw(){
      const avg = p.reduce((a, b) => a + b, 0) / 3, sp = avg - normal;
      out.innerHTML = method === 'avg' ? `Average profit = (${p.map(inr).join(' + ')}) ÷ 3 = <b>${inr(avg)}</b><br>Goodwill = average profit × years' purchase = ${inr(avg)} × ${yrs} = <b>${inr(avg * yrs)}</b>` : `Super profit = average profit − normal profit = ${inr(avg)} − ${inr(normal)} = <b>${inr(sp)}</b><br>Goodwill = super profit × years' purchase = <b>${inr(Math.max(0, sp * yrs))}</b>`;
      out.innerHTML += `<br><small>A new partner brings his share of goodwill, which goes to the sacrificing partners.</small>`;
    }
    draw();
  }});

LAB.sim({id:'budget503020', title:'Plan a personal budget', badge:'🧪 Money planner', rule:{cls:[9, 12], subj:['Social Science', 'Economics', 'Business Studies'], re:/Personal Finances|Banks|Financial Markets|Money/},
  intro:'A simple rule: about half for needs, thirty percent for wants and at least twenty percent for saving. Move the sliders and see what is left.',
  build(el, L){
    let inc = 30000, need = 15000, want = 9000;
    const cv = L.canvas(320, 160), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Monthly income', 5000, 100000, 1000, inc, v => { inc = v; draw(); }, inr); L.slider(ctl, 'Needs (rent, food, fees)', 0, 100000, 500, need, v => { need = v; draw(); }, inr); L.slider(ctl, 'Wants (outings, gadgets)', 0, 100000, 500, want, v => { want = v; draw(); }, inr);
    function draw(){
      const save = inc - need - want, ctx = cv.ctx; D.clear(cv, '#fff'); let x = 10;
      [[need, '#2563EB', 'Needs'], [want, '#F59E0B', 'Wants'], [Math.max(0, save), '#16A34A', 'Savings']].forEach(([v, c, n]) => { const w = v / Math.max(inc, need + want) * 300; D.rrect(ctx, x, 50, w, 50, 0, c); if (w > 40) D.text(ctx, `${n} ${Math.round(v / inc * 100)}%`, x + w / 2, 75, {size:11, color:'#fff'}); x += w; });
      D.text(ctx, 'Target: 50% · 30% · 20%', 160, 130, {size:11, color:'#64748B'});
      out.innerHTML = save < 0 ? `❌ Overspending by <b>${inr(-save)}</b> — cut wants first, avoid borrowing for wants.` : `Savings: <b>${inr(save)}</b> (${Math.round(save / inc * 100)}%) ${save / inc >= .2 ? '✅ great!' : '— aim for 20%'} · in a year: <b>${inr(save * 12)}</b><br><small>Save first, then spend. Keep an emergency fund of 3–6 months of expenses.</small>`;
    }
    draw();
  }});
})();
