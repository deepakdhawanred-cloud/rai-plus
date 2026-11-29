/* =====================================================================
   QUICK REVISE LAB — (11): 🃏 memory-match builder + more maths and
   Hindi interactives, so (almost) every chapter gets a third piece.
   ===================================================================== */
(function(){
'use strict';
const LAB = window.LAB; if (!LAB || !LAB.sim) return;
const D = LAB.D, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (v, d=2) => { const x = +(+v).toFixed(d); return Object.is(x, -0) ? '0' : String(x); };
const isHi = s => /[ऀ-ॿ]/.test(s);
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);

/* ---------- 🃏 memory match builder ---------- */
LAB.memory = Mm => LAB.sim({id:Mm.id, title:Mm.title, badge:'🃏 Memory match', rule:Mm.rule,
  intro:Mm.intro || (isHi(Mm.title) ? `${Mm.title}। दो-दो पत्ते पलटो और सही जोड़ियाँ मिलाओ।` : `${Mm.title}. Flip two cards at a time and find the matching pairs.`),
  build(el, L){
    const hi = isHi(Mm.title + Mm.pairs[0].join(' ')), P = Mm.pairs.slice(0, 6);
    const T = hi ? {sh:'🔀 फिर से खेलो', mv:'चालें', win:'🏆 शाबाश! सारी जोड़ियाँ मिल गईं', go:'👆 कोई दो पत्ते पलटो'} : {sh:'🔀 Shuffle', mv:'moves', win:'🏆 All pairs found', go:'👆 Flip any two cards'};
    let cards = [], open = [], moves = 0, done = new Set(), lock = false, run = 0;
    const grid = L.add('<div class="memgrid"></div>'), out = L.out(), row = L.add('<div class="row" style="justify-content:center"></div>');
    L.btn(row, T.sh, deal);
    function deal(){
      run++; cards = P.flatMap((p, i) => [{i, t:p[0], s:0}, {i, t:p[1], s:1}]);
      for (let k = cards.length - 1; k > 0; k--){ const j = Math.random() * (k + 1) | 0; [cards[k], cards[j]] = [cards[j], cards[k]]; }
      open = []; moves = 0; done = new Set(); lock = false; render(); out.innerHTML = T.go;
    }
    function render(){
      grid.innerHTML = cards.map((c, k) => { const show = open.includes(k) || done.has(c.i); return `<button class="memc ${show ? (done.has(c.i) ? 'done' : 'open') : 'back'} side${c.s}" data-k="${k}">${show ? c.t : '❔'}</button>`; }).join('');
      grid.querySelectorAll('.memc').forEach(b => b.onclick = () => flip(+b.dataset.k));
    }
    function flip(k){
      const c = cards[k]; if (!c || lock || done.has(c.i) || open.includes(k)) return;
      open.push(k); render(); if (open.length < 2) return;
      moves++; const [a, b] = open.map(x => cards[x]);
      if (a.i === b.i){ done.add(a.i); open = []; render(); L.speak(P[a.i][0].replace(/[^\p{L}\p{N}\s]/gu, ' ') + ' — ' + P[a.i][1].replace(/[^\p{L}\p{N}\s]/gu, ' '));
        out.innerHTML = done.size === P.length ? `${T.win} — ${moves} ${T.mv}` : `✅ ${P[a.i][0]} ↔ ${P[a.i][1]} · ${done.size} / ${P.length}`; }
      else { lock = true; const my = run; out.innerHTML = `${moves} ${T.mv} · ${done.size} / ${P.length}`; setTimeout(() => { if (my !== run || !grid.isConnected) return; open = []; lock = false; render(); }, 900); }
    }
    deal();
  }});

/* ---------- Hindi: matra mixer & word builder ---------- */
LAB.sim({id:'matra', title:'मात्रा मिलाओ', badge:'🧪 अक्षर-प्रयोगशाला', rule:{cls:[-2, 1], subj:['Hindi'], re:/स्वर|व्यंजन|मात्रा/},
  intro:'व्यंजन चुनो और उसमें मात्रा जोड़ो। देखो अक्षर कैसे बदलता है। फिर बिना मात्रा वाले शब्द भी बनाओ।',
  build(el, L){
    const C = 'क ख ग घ च ज ट ड त द न प ब म य र ल व स ह'.split(' ');
    const MT = [['', 'अ (कोई मात्रा नहीं)', 'कमल 🪷'], ['ा', 'आ की मात्रा', 'नाक 👃'], ['ि', 'इ की मात्रा', 'किताब 📕'], ['ी', 'ई की मात्रा', 'मीठा 🍬'], ['ु', 'उ की मात्रा', 'गुड़िया 🪆'], ['ू', 'ऊ की मात्रा', 'फूल 🌸'], ['े', 'ए की मात्रा', 'केला 🍌'], ['ै', 'ऐ की मात्रा', 'पैसा 💰'], ['ो', 'ओ की मात्रा', 'मोर 🦚'], ['ौ', 'औ की मात्रा', 'कौआ 🐦‍⬛'], ['ं', 'अनुस्वार', 'पतंग 🪁']];
    const W = [['घर', '🏠'], ['नल', '🚰'], ['कमल', '🪷'], ['बस', '🚌'], ['कलम', '🖊️'], ['फल', '🍎'], ['मटर', '🫛'], ['जग', '🫖']];
    let mode = 'mix', c = 0, m = 1, w = 0, built = '';
    const big = L.add('<div class="vbig"></div>'), out = L.out(), pick = L.add('<div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center"></div>'), pick2 = L.add('<div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin-top:6px"></div>');
    L.seg(L.add('<div></div>'), [['mix', 'मात्रा मिलाओ'], ['word', 'शब्द बनाओ']], mode, v => { mode = v; built = ''; draw(); });
    function draw(){
      pick.innerHTML = ''; pick2.innerHTML = '';
      if (mode === 'mix'){
        C.forEach((x, i) => L.btn(pick, x, () => { c = i; draw(); L.speak(C[c] + MT[m][0]); }, i === c ? 'pri' : ''));
        MT.forEach((x, i) => L.btn(pick2, '◌' + (x[0] || '') , () => { m = i; draw(); L.speak(C[c] + MT[m][0]); }, i === m ? 'pri' : ''));
        big.innerHTML = `<span style="color:#64748B">${C[c]}</span> + <span style="color:#F59E0B">${MT[m][0] ? '◌' + MT[m][0] : '∅'}</span> = <b>${C[c] + MT[m][0]}</b>`;
        out.innerHTML = `<b>${MT[m][1]}</b> · उदाहरण: <b>${MT[m][2]}</b>`;
      } else {
        const [word, e] = W[w], letters = [...word].sort((a, b) => (a + w).localeCompare(b + w)).concat(['प', 'त'].filter(x => !word.includes(x))).slice(0, word.length + 2);
        letters.forEach(x => L.btn(pick, x, () => { built += x; if (!word.startsWith(built)) { built = ''; out.innerHTML = '❌ फिर से कोशिश करो'; draw(); return; } draw(); if (built === word){ L.speak(word); } }));
        L.btn(pick2, '↺', () => { built = ''; draw(); }); L.btn(pick2, 'अगला ›', () => { w = (w + 1) % W.length; built = ''; draw(); }, 'pri');
        big.innerHTML = `${e}<br><span style="letter-spacing:6px">${built || '…'}</span>`;
        out.innerHTML = built === word ? `✅ <b>${word}</b> — इसमें कोई मात्रा नहीं है!` : `चित्र देखो और अक्षर छूकर शब्द बनाओ (${word.length} अक्षर)।`;
      }
    }
    draw();
  }});

/* ---------- place value blocks ---------- */
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const two = n => n < 20 ? ONES[n] : TENS[n / 10 | 0] + (n % 10 ? '-' + ONES[n % 10] : '');
const words = n => { if (!n) return 'zero'; const p = []; if (n >= 1000){ p.push(two(n / 1000 | 0) + ' thousand'); n %= 1000; } if (n >= 100){ p.push(ONES[n / 100 | 0] + ' hundred'); n %= 100; } if (n) p.push(two(n)); return p.join(' '); };
LAB.sim({id:'placeval', title:'Place value blocks', badge:'🧱 Block model', rule:{cls:[1, 7], subj:['Maths'], re:/Numbers up to|Big Numbers|Large Numbers|Place Value|Knowing Our Numbers|World of Numbers/},
  intro:'Ten ones make a ten, ten tens make a hundred, and ten hundreds make a thousand. Build a number with blocks and read it.',
  build(el, L){
    let th = 1, h = 3, t = 4, o = 6;
    const cv = L.canvas(340, 200), out = L.out();
    L.slider(L.controls(), 'Thousands', 0, 9, 1, th, v => { th = v; draw(); });
    L.slider(L.controls(), 'Hundreds', 0, 9, 1, h, v => { h = v; draw(); });
    L.slider(L.controls(), 'Tens', 0, 9, 1, t, v => { t = v; draw(); });
    L.slider(L.controls(), 'Ones', 0, 9, 1, o, v => { o = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); let x = 8;
      const cube = (x, y, s, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, s, s); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; for (let i = 1; i < 10; i++){ ctx.beginPath(); ctx.moveTo(x + i * s / 10, y); ctx.lineTo(x + i * s / 10, y + s); ctx.moveTo(x, y + i * s / 10); ctx.lineTo(x + s, y + i * s / 10); ctx.stroke(); } };
      for (let i = 0; i < th; i++){ const s = 38; ctx.fillStyle = '#4338CA'; ctx.fillRect(x + (i % 3) * 14 + 8, 20 + (i / 3 | 0) * 50 - 8, s, s); cube(x + (i % 3) * 14, 20 + (i / 3 | 0) * 50, s, '#6366F1'); }
      D.text(ctx, 'thousands', 40, 190, {size:10, color:'#6366F1'}); x = 100;
      for (let i = 0; i < h; i++) cube(x + (i % 3) * 26, 14 + (i / 3 | 0) * 52, 24, '#F59E0B');
      D.text(ctx, 'hundreds', 136, 190, {size:10, color:'#B45309'}); x = 186;
      for (let i = 0; i < t; i++){ ctx.fillStyle = '#10B981'; ctx.fillRect(x + i * 9, 14, 7, 150); ctx.strokeStyle = '#fff'; for (let j = 1; j < 10; j++){ ctx.beginPath(); ctx.moveTo(x + i * 9, 14 + j * 15); ctx.lineTo(x + i * 9 + 7, 14 + j * 15); ctx.stroke(); } }
      D.text(ctx, 'tens', 226, 190, {size:10, color:'#047857'}); x = 280;
      for (let i = 0; i < o; i++) { ctx.fillStyle = '#EC4899'; ctx.fillRect(x + (i % 3) * 16, 20 + (i / 3 | 0) * 16, 13, 13); }
      D.text(ctx, 'ones', 304, 190, {size:10, color:'#BE185D'});
      const n = th * 1000 + h * 100 + t * 10 + o;
      out.innerHTML = `<span class="big">${n.toLocaleString('en-IN')}</span> = ${th} × 1000 + ${h} × 100 + ${t} × 10 + ${o}<br><b>${words(n)}</b><br><small>Each place is worth 10 times the place on its right.</small>`;
    }
    draw();
  }});

/* ---------- two points on a line ---------- */
LAB.sim({id:'line2pt', title:'Two points make a line', badge:'🧪 Coordinate sandbox', rule:{cls:[7, 11], subj:['Maths'], re:/Coordinate|Orienting Yourself|Two Variables|Pair of Linear|Straight Lines|Linear Equations/},
  intro:'Drag points A and B on the grid. See the distance between them, the midpoint, the slope and the equation of the line through them.',
  build(el, L){
    let A = [-3, -1], B = [3, 3], drag = -1, ax;
    const cv = L.canvas(320, 320), out = L.out();
    const near = (x, y) => { const d = [A, B].map(p => Math.hypot(ax.X(p[0]) - x, ax.Y(p[1]) - y)); return d[0] < d[1] ? (d[0] < 30 ? 0 : -1) : (d[1] < 30 ? 1 : -1); };
    const move = (x, y) => { if (drag < 0) return; const p = [clamp(Math.round(ax.ix(x)), -6, 6), clamp(Math.round(ax.iy(y)), -6, 6)]; if (drag === 0) A = p; else B = p; draw(); };
    cv.drag((x, y) => { drag = near(x, y); move(x, y); }, move, () => { drag = -1; });
    function frac(n, d){ if (d === 0) return '∞'; const g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0){ n = -n; d = -d; } return d === 1 ? String(n) : `${n}/${d}`; }
    function draw(){
      D.clear(cv, '#fff'); ax = D.axes(cv, [-6.5, 6.5], [-6.5, 6.5], {step:1, stepY:1, pad:16}); const ctx = cv.ctx;
      D.line(ctx, [[ax.X(-6.5), ax.Y(0)], [ax.X(6.5), ax.Y(0)]], '#64748B', 1.5); D.line(ctx, [[ax.X(0), ax.Y(-6.5)], [ax.X(0), ax.Y(6.5)]], '#64748B', 1.5);
      const dx = B[0] - A[0], dy = B[1] - A[1];
      if (dx || dy){ const k = 20; D.line(ctx, [[ax.X(A[0] - k * dx), ax.Y(A[1] - k * dy)], [ax.X(A[0] + k * dx), ax.Y(A[1] + k * dy)]], L.css(), 2.5);
        D.line(ctx, [[ax.X(A[0]), ax.Y(A[1])], [ax.X(B[0]), ax.Y(A[1])], [ax.X(B[0]), ax.Y(B[1])]], '#F59E0B', 1.5, [4, 3]); }
      const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; D.circle(ctx, ax.X(M[0]), ax.Y(M[1]), 4, '#10B981');
      [[A, 'A', '#DC2626'], [B, 'B', '#2563EB']].forEach(([p, n, c]) => { D.circle(ctx, ax.X(p[0]), ax.Y(p[1]), 8, c, '#fff', 2); D.text(ctx, `${n}(${p[0]}, ${p[1]})`, ax.X(p[0]) + 10, ax.Y(p[1]) - 13, {size:11, color:c, align:'left'}); });
      if (!dx && !dy){ out.innerHTML = 'A and B are the same point — drag them apart.'; return; }
      const d2 = dx * dx + dy * dy, m = frac(dy, dx);
      let eq; if (!dx) eq = `x = ${A[0]}`; else { const c = A[1] * dx - dy * A[0]; const mm = frac(dy, dx), cc = frac(c, dx); eq = `y = ${dy === 0 ? '' : (mm === '1' ? '' : mm === '-1' ? '−' : mm) + 'x'}${dy === 0 ? cc : (c === 0 ? '' : (c / dx > 0 ? ' + ' : ' − ') + frac(Math.abs(c), Math.abs(dx)))}`; }
      out.innerHTML = `Distance AB = √(${dx}² + ${dy}²) = √${d2} ≈ <b>${fmt(Math.sqrt(d2), 2)}</b> · midpoint <b>(${fmt(M[0], 1)}, ${fmt(M[1], 1)})</b><br>Slope m = Δy/Δx = ${dy}/${dx} = <b>${m}</b> · line: <b>${eq}</b>`;
    }
    draw();
  }});

/* ---------- two-dice sample space ---------- */
LAB.sim({id:'dicegrid', title:'Two dice: all 36 outcomes', badge:'🧪 Probability grid', rule:{cls:[8, 12], subj:['Maths'], re:/Probability|Mathematics of Maybe/},
  intro:'Rolling two dice gives 36 equally likely outcomes. Pick an event and count how many squares light up: P(event) = favourable ÷ 36.',
  build(el, L){
    const EV = {s7:['Sum = 7', (a, b) => a + b === 7], s10:['Sum ≥ 10', (a, b) => a + b >= 10], dbl:['Doubles', (a, b) => a === b], six:['At least one 6', (a, b) => a === 6 || b === 6], pr:['Sum is prime', (a, b) => [2, 3, 5, 7, 11].includes(a + b)], s2:['Sum = 2', (a, b) => a + b === 2], s13:['Sum = 13', (a, b) => a + b === 13]};
    let ev = 's7';
    const g = L.add('<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;max-width:330px;margin:auto"></div>'), out = L.out();
    L.seg(L.add('<div></div>'), Object.entries(EV).map(([k, v]) => [k, v[0]]), ev, v => { ev = v; draw(); });
    const F = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    function draw(){
      let n = 0, h = '<div></div>';
      for (let b = 1; b <= 6; b++) h += `<div style="text-align:center;font-size:20px;color:#2563EB">${F[b]}</div>`;
      for (let a = 1; a <= 6; a++){ h += `<div style="text-align:center;font-size:20px;color:#DC2626">${F[a]}</div>`;
        for (let b = 1; b <= 6; b++){ const on = EV[ev][1](a, b); if (on) n++; h += `<div style="text-align:center;padding:5px 0;border-radius:6px;font:700 12px Nunito;background:${on ? L.css() : '#F1F5F9'};color:${on ? '#fff' : '#94A3B8'}">${a + b}</div>`; } }
      g.innerHTML = h; const gg = gcd(n, 36) || 1;
      out.innerHTML = `${EV[ev][0]}: <b>${n}</b> of 36 outcomes → P = ${n}/36${n && gg > 1 ? ` = <b>${n / gg}/${36 / gg}</b>` : ''} ≈ ${fmt(n / 36, 3)}${n === 0 ? ' — an <b>impossible</b> event' : n === 36 ? ' — a <b>sure</b> event' : ''}<br><small>7 is the most likely sum (6 ways). 0 ≤ P ≤ 1 always.</small>`;
    }
    draw();
  }});

/* ---------- integer chips ---------- */
LAB.sim({id:'intchips', title:'Integer chips', badge:'🧪 Counter model', rule:{cls:[6, 8], subj:['Maths'], re:/Other Side of Zero|Integers/},
  intro:'Green chips are +1, red chips are −1. A green and a red together make zero — a zero pair. Subtracting means adding the opposite.',
  build(el, L){
    let a = 5, b = -3, op = '+';
    const cv = L.canvas(340, 190), out = L.out();
    L.seg(L.add('<div></div>'), [['+', 'a + b'], ['-', 'a − b']], op, v => { op = v; draw(); });
    L.slider(L.controls(), 'a', -8, 8, 1, a, v => { a = v; draw(); }, v => (v > 0 ? '+' : '') + v);
    L.slider(L.controls(), 'b', -8, 8, 1, b, v => { b = v; draw(); }, v => (v > 0 ? '+' : '') + v);
    function chip(ctx, x, y, pos, crossed){ D.circle(ctx, x, y, 10, pos ? '#22C55E' : '#EF4444', '#fff', 2); D.text(ctx, pos ? '+' : '−', x, y + 1, {size:14, color:'#fff'}); if (crossed) D.line(ctx, [[x - 12, y - 12], [x + 12, y + 12]], '#334155', 2); }
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const bb = op === '+' ? b : -b, res = a + bb;
      const pa = a > 0, pb = bb > 0, na = Math.abs(a), nb = Math.abs(bb), zp = pa !== pb ? Math.min(na, nb) : 0;
      D.text(ctx, `a = ${a}`, 8, 22, {size:12, align:'left'}); for (let i = 0; i < na; i++) chip(ctx, 80 + i * 26, 22, pa, i < zp);
      D.text(ctx, op === '+' ? `b = ${b}` : `−b = ${bb}`, 8, 70, {size:12, align:'left'}); for (let i = 0; i < nb; i++) chip(ctx, 80 + i * 26, 70, pb, i < zp);
      for (let i = 0; i < zp; i++) D.line(ctx, [[80 + i * 26, 34], [80 + i * 26, 58]], '#F59E0B', 2, [3, 3]);
      D.line(ctx, [[8, 100], [332, 100]], '#E2E8F0', 1);
      D.text(ctx, 'Left:', 8, 140, {size:12, align:'left'}); for (let i = 0; i < Math.abs(res); i++) chip(ctx, 80 + i * 26, 140, res > 0, false);
      if (!res) D.text(ctx, '0 — everything cancelled!', 80, 140, {size:13, align:'left', color:'#64748B'});
      out.innerHTML = `${op === '+' ? `${a} + (${b})` : `${a} − (${b}) = ${a} + (${bb})`} = <b>${res}</b> · ${zp} zero pair${zp === 1 ? '' : 's'} cancelled`;
    }
    draw();
  }});

/* ---------- fraction ↔ decimal ↔ percent ---------- */
LAB.sim({id:'fracpct', title:'Fraction, decimal, percent', badge:'🧪 Fraction bar', rule:{cls:[3, 8], subj:['Maths'], re:/Fraction|Halves and Quarters|Percent|Disguise/},
  intro:'The same amount can be written three ways: as a fraction, a decimal and a percentage. Change the parts and watch all three.',
  build(el, L){
    let n = 3, d = 4;
    const cv = L.canvas(340, 120), out = L.out();
    const sn = L.slider(L.controls(), 'Shaded parts', 0, 24, 1, n, v => { n = v; draw(); });
    L.slider(L.controls(), 'Equal parts in a whole', 1, 12, 1, d, v => { d = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const nn = Math.min(n, 2 * d), wholes = Math.max(1, Math.ceil(nn / d)), w = 300 / d;
      for (let k = 0; k < wholes; k++) for (let i = 0; i < d; i++){ const on = k * d + i < nn; D.rrect(ctx, 20 + i * w, 14 + k * 50, w - 2, 40, 4, on ? L.css() : '#F1F5F9', '#CBD5E1', 1); }
      const g = gcd(nn, d) || 1, pct = nn / d * 100, dec = nn / d;
      const mixed = nn > d && nn % d ? ` = ${nn / d | 0} ${nn % d}/${d}` : nn === d * 2 ? ' = 2' : '';
      out.innerHTML = `<span class="big">${nn}/${d}</span>${g > 1 ? ` = ${nn / g}/${d / g}` : ''}${mixed} · decimal <b>${fmt(dec, 3)}${[3, 6, 7, 9, 11, 12].includes(d / g) && nn % d ? '…' : ''}</b> · percent <b>${fmt(pct, 1)}%</b>${n > 2 * d ? '<br><small>(showing at most 2 wholes)</small>' : ''}<br><small>Percent means "out of 100": ${nn}/${d} = ${fmt(pct, 1)}/100.</small>`;
    }
    draw();
  }});

/* ---------- HCF & LCM with a prime-factor Venn ---------- */
LAB.sim({id:'hcfvenn', title:'HCF and LCM with prime factors', badge:'🧪 Factor Venn', rule:{cls:[6, 10], subj:['Maths'], re:/Finding Common Ground|Real Numbers|Prime Time|HCF|Playing with Numbers/},
  intro:'Break both numbers into primes. The primes they share sit in the middle: multiply them for the HCF. Multiply everything in the picture for the LCM.',
  build(el, L){
    let a = 36, b = 60;
    const cv = L.canvas(340, 200), out = L.out();
    L.slider(L.controls(), 'First number', 2, 120, 1, a, v => { a = v; draw(); });
    L.slider(L.controls(), 'Second number', 2, 120, 1, b, v => { b = v; draw(); });
    const pf = n => { const f = []; for (let p = 2; p * p <= n; p++) while (n % p === 0){ f.push(p); n /= p; } if (n > 1) f.push(n); return f; };
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const fa = pf(a), fb = pf(b), common = [], ra = [...fa], rb = [...fb];
      for (let i = ra.length - 1; i >= 0; i--){ const j = rb.indexOf(ra[i]); if (j >= 0){ common.push(ra[i]); ra.splice(i, 1); rb.splice(j, 1); } }
      ctx.globalAlpha = .25; D.circle(ctx, 125, 100, 80, '#6366F1'); D.circle(ctx, 215, 100, 80, '#F59E0B'); ctx.globalAlpha = 1;
      D.circle(ctx, 125, 100, 80, null, '#6366F1', 2); D.circle(ctx, 215, 100, 80, null, '#F59E0B', 2);
      D.text(ctx, String(a), 80, 16, {size:14, color:'#4338CA'}); D.text(ctx, String(b), 262, 16, {size:14, color:'#B45309'});
      const put = (arr, x) => arr.forEach((p, i) => D.text(ctx, String(p), x + (i % 2) * 22 - 11, 70 + (i / 2 | 0) * 26, {size:16}));
      put(ra, 92); put(common, 170); put(rb, 248);
      const prod = x => x.reduce((s, v) => s * v, 1), H = prod(common), Lc = H * prod(ra) * prod(rb);
      out.innerHTML = `${a} = ${fa.join(' × ') || a} · ${b} = ${fb.join(' × ') || b}<br>HCF = ${common.join(' × ') || '1'} = <b>${H}</b> · LCM = <b>${Lc}</b> · check: HCF × LCM = ${H * Lc} = ${a} × ${b} ✅${H === 1 ? '<br><small>HCF 1 → the numbers are co-prime.</small>' : ''}`;
    }
    draw();
  }});

/* ---------- 🃏 memory sets ---------- */
const MM = (id, title, re, subj, cls, pairs) => ({id, title, rule:{cls, subj, re}, pairs});
[
 // Hindi
 MM('mm-svar', 'स्वर और चित्र', /स्वर/, ['Hindi'], [-2, 1], [['अ', 'अनार'], ['आ', 'आम 🥭'], ['इ', 'इमली'], ['ई', 'ईख'], ['उ', 'उल्लू 🦉'], ['ऊ', 'ऊन 🧶']]),
 MM('mm-vyan1', 'व्यंजन और चित्र (क से झ)', /क से झ/, ['Hindi'], [-2, 1], [['क', 'कबूतर 🕊️'], ['ख', 'खरगोश 🐇'], ['ग', 'गमला 🪴'], ['घ', 'घड़ी ⌚'], ['च', 'चम्मच 🥄'], ['ज', 'जहाज़ 🚢']]),
 MM('mm-vyan2', 'व्यंजन और चित्र (ट से म)', /ट से म/, ['Hindi'], [-2, 1], [['ट', 'टमाटर 🍅'], ['ड', 'डमरू 🥁'], ['त', 'तरबूज़ 🍉'], ['न', 'नल 🚰'], ['प', 'पतंग 🪁'], ['म', 'मछली 🐟']]),
 MM('mm-vyan3', 'व्यंजन और चित्र (य से ह)', /य से ह/, ['Hindi'], [-2, 1], [['र', 'रथ'], ['ल', 'लट्टू'], ['व', 'वन 🌳'], ['श', 'शेर 🦁'], ['स', 'सेब 🍎'], ['ह', 'हाथी 🐘']]),
 MM('mm-matra', 'मात्रा वाले शब्द', /मात्रा/, ['Hindi'], [-1, 2], [['ा की मात्रा', 'नाक 👃'], ['ि की मात्रा', 'किताब 📕'], ['ी की मात्रा', 'मीठा 🍬'], ['ू की मात्रा', 'फूल 🌸'], ['े की मात्रा', 'केला 🍌'], ['ो की मात्रा', 'मोर 🦚']]),
 MM('mm-binamatra', 'बिना मात्रा के शब्द', /बिना मात्रा/, ['Hindi'], [-1, 2], [['🏠', 'घर'], ['🚰', 'नल'], ['🪷', 'कमल'], ['🚌', 'बस'], ['🖊️', 'कलम'], ['🍎', 'फल']]),
 MM('mm-ginti', 'गिनती मिलाओ', /गिनती/, ['Hindi'], [-1, 3], [['१ 🍎', 'एक'], ['२ 🍎🍎', 'दो'], ['३', 'तीन'], ['४', 'चार'], ['५', 'पाँच'], ['१०', 'दस']]),
 MM('mm-ulte', 'उल्टे शब्दों की जोड़ी', /उल्टे|विलोम/, ['Hindi'], [0, 5], [['दिन ☀️', 'रात 🌙'], ['ऊपर', 'नीचे'], ['बड़ा 🐘', 'छोटा 🐭'], ['आगे', 'पीछे'], ['गरम', 'ठंडा'], ['खुश 😊', 'दुखी 😢']]),
 MM('mm-shabdbhed', 'शब्द-भेद मिलाओ', /संज्ञा|सर्वनाम|विशेषण|क्रिया/, ['Hindi'], [3, 8], [['संज्ञा', 'नाम बताने वाला शब्द — राम'], ['सर्वनाम', 'संज्ञा के बदले — वह'], ['विशेषण', 'विशेषता बताए — लाल'], ['क्रिया', 'काम बताए — दौड़ना'], ['क्रिया-विशेषण', 'क्रिया की विशेषता — धीरे'], ['संबंधबोधक', 'संबंध बताए — के ऊपर']]),
 MM('mm-muhavare', 'मुहावरे और अर्थ', /मुहावरे/, ['Hindi'], [3, 10], [['आँखों का तारा', 'बहुत प्यारा'], ['नौ दो ग्यारह होना', 'भाग जाना'], ['आग बबूला होना', 'बहुत गुस्सा होना'], ['हाथ बँटाना', 'मदद करना'], ['ईद का चाँद होना', 'बहुत दिनों बाद दिखना'], ['कान भरना', 'चुगली करना']]),
 MM('mm-paryay', 'पर्यायवाची जोड़ी', /पर्यायवाची|शब्द भंडार/, ['Hindi'], [4, 10], [['सूर्य', 'रवि, दिनकर'], ['जल', 'नीर, पानी'], ['आकाश', 'गगन, नभ'], ['पेड़', 'तरु, वृक्ष'], ['माँ', 'जननी, माता'], ['घर', 'गृह, सदन']]),
 MM('mm-vilom2', 'विलोम शब्द', /विलोम/, ['Hindi'], [5, 10], [['आय', 'व्यय'], ['सुख', 'दुःख'], ['उदय', 'अस्त'], ['प्रश्न', 'उत्तर'], ['आशा', 'निराशा'], ['स्वदेश', 'विदेश']]),
 MM('mm-kaal', 'काल पहचानो', /काल/, ['Hindi'], [6, 10], [['मैं खाना खाता हूँ।', 'सामान्य वर्तमान'], ['मैं खाना खा रहा हूँ।', 'अपूर्ण वर्तमान'], ['मैंने खाना खाया।', 'सामान्य भूत'], ['मैंने खाना खाया था।', 'पूर्ण भूत'], ['मैं खाना खाऊँगा।', 'सामान्य भविष्यत्'], ['शायद वह आए।', 'संभाव्य भविष्यत्']]),
 MM('mm-upsarg', 'उपसर्ग-प्रत्यय से शब्द', /उपसर्ग|प्रत्यय/, ['Hindi'], [6, 10], [['अ + ज्ञान', 'अज्ञान'], ['प्र + गति', 'प्रगति'], ['सु + पुत्र', 'सुपुत्र'], ['मीठा + आस', 'मिठास'], ['लिख + आवट', 'लिखावट'], ['अच्छा + आई', 'अच्छाई']]),
 MM('mm-ekshabd', 'अनेक शब्दों के लिए एक शब्द', /अनेक शब्दों/, ['Hindi'], [6, 10], [['जो ईश्वर को माने', 'आस्तिक'], ['जिसका कोई शत्रु न हो', 'अजातशत्रु'], ['जो कम बोले', 'मितभाषी'], ['जो दिखाई न दे', 'अदृश्य'], ['जिसे जीता न जा सके', 'अजेय'], ['साथ पढ़ने वाला', 'सहपाठी']]),
 MM('mm-sandhi', 'संधि की जोड़ी', /संधि/, ['Hindi'], [8, 12], [['विद्या + आलय', 'विद्यालय (दीर्घ)'], ['सूर्य + उदय', 'सूर्योदय (गुण)'], ['सदा + एव', 'सदैव (वृद्धि)'], ['इति + आदि', 'इत्यादि (यण्)'], ['सत् + आचार', 'सदाचार (व्यंजन)'], ['मनः + योग', 'मनोयोग (विसर्ग)']]),
 MM('mm-samas', 'समास और विग्रह', /समास/, ['Hindi'], [8, 12], [['राजपुत्र', 'राजा का पुत्र (तत्पुरुष)'], ['नीलकमल', 'नीला है जो कमल (कर्मधारय)'], ['चौराहा', 'चार राहों का समूह (द्विगु)'], ['माता-पिता', 'माता और पिता (द्वंद्व)'], ['यथाशक्ति', 'शक्ति के अनुसार (अव्ययीभाव)'], ['लंबोदर', 'लंबा है उदर जिसका — गणेश (बहुव्रीहि)']]),
 MM('mm-vachya', 'वाच्य पहचानो', /वाच्य/, ['Hindi'], [9, 12], [['राम पत्र लिखता है।', 'कर्तृवाच्य'], ['राम द्वारा पत्र लिखा जाता है।', 'कर्मवाच्य'], ['मुझसे चला नहीं जाता।', 'भाववाच्य'], ['कर्मवाच्य की पहचान', 'कर्म प्रधान, "द्वारा" का प्रयोग'], ['भाववाच्य की पहचान', 'भाव प्रधान, क्रिया अकर्मक'], ['कर्तृवाच्य की पहचान', 'कर्ता प्रधान']]),
 MM('mm-vakya', 'वाक्य के भेद', /रचना के आधार|वाक्य/, ['Hindi'], [9, 12], [['मोहन पढ़ता है।', 'सरल वाक्य'], ['मोहन पढ़ता है और सोहन खेलता है।', 'संयुक्त वाक्य'], ['जो परिश्रम करता है, वह सफल होता है।', 'मिश्र वाक्य'], ['संयुक्त वाक्य के योजक', 'और, पर, या, इसलिए'], ['मिश्र वाक्य के योजक', 'जो-वह, कि, क्योंकि'], ['सरल वाक्य में', 'एक ही मुख्य क्रिया']]),
 MM('mm-ras', 'रस और स्थायी भाव', /रस/, ['Hindi'], [10, 12], [['शृंगार', 'रति'], ['हास्य', 'हास'], ['करुण', 'शोक'], ['वीर', 'उत्साह'], ['रौद्र', 'क्रोध'], ['शांत', 'निर्वेद']]),
 MM('mm-chhand', 'छंद पहचानो', /छंद/, ['Hindi'], [10, 12], [['दोहा', '13-11 मात्राएँ'], ['सोरठा', '11-13 मात्राएँ (दोहे का उल्टा)'], ['चौपाई', 'हर चरण में 16 मात्राएँ'], ['रोला', '11-13 पर यति, कुल 24 मात्राएँ'], ['कुंडलिया', 'दोहा + रोला'], ['मात्रिक छंद', 'मात्राओं की गिनती पर आधारित']]),
 MM('mm-sahitya', 'रचना और रचनाकार', /साहित्य|कवि/, ['Hindi'], [11, 12], [['रामचरितमानस', 'तुलसीदास'], ['सूरसागर', 'सूरदास'], ['कामायनी', 'जयशंकर प्रसाद'], ['गोदान', 'प्रेमचंद'], ['मधुशाला', 'हरिवंशराय बच्चन'], ['पद्मावत', 'मलिक मुहम्मद जायसी']]),
 MM('mm-varn', 'वर्ण विचार', /वर्ण/, ['Hindi'], [5, 9], [['स्वर', 'अ, आ, इ … (11)'], ['व्यंजन', 'क से ह (33)'], ['संयुक्त व्यंजन', 'क्ष, त्र, ज्ञ, श्र'], ['अनुस्वार', 'ं — गंगा'], ['अनुनासिक', 'ँ — चाँद'], ['विसर्ग', 'ः — दुःख']]),
 MM('mm-karak', 'कारक और विभक्ति', /कारक/, ['Hindi'], [6, 10], [['ने', 'कर्ता'], ['को (कर्म)', 'कर्म'], ['से / के द्वारा', 'करण'], ['के लिए', 'संप्रदान'], ['से (अलग होना)', 'अपादान'], ['में, पर', 'अधिकरण']]),
 MM('mm-viram', 'विराम चिह्न', /विराम/, ['Hindi'], [6, 10], [['।', 'पूर्ण विराम'], [',', 'अल्प विराम'], ['?', 'प्रश्नवाचक चिह्न'], ['!', 'विस्मयादिबोधक चिह्न'], ['“ ”', 'उद्धरण चिह्न'], ['-', 'योजक चिह्न']]),
 MM('mm-lokokti', 'लोकोक्ति और अर्थ', /लोकोक्ति/, ['Hindi'], [8, 12], [['अधजल गगरी छलकत जाय', 'कम ज्ञान वाला अधिक दिखावा करता है'], ['जैसी करनी वैसी भरनी', 'कर्म के अनुसार फल'], ['नाच न जाने आँगन टेढ़ा', 'अपनी कमी दूसरों पर डालना'], ['अब पछताए होत क्या…', 'समय निकलने पर पछताना बेकार'], ['ऊँट के मुँह में जीरा', 'ज़रूरत से बहुत कम'], ['दूर के ढोल सुहावने', 'दूर से चीज़ें अच्छी लगती हैं']]),
 MM('mm-shakti', 'शब्द-शक्ति', /शब्द-शक्ति/, ['Hindi'], [10, 12], [['अभिधा', 'सीधा, शब्दकोश वाला अर्थ'], ['लक्षणा', 'लक्ष्य अर्थ — "वह शेर है" (वीर)'], ['व्यंजना', 'छिपा हुआ अर्थ'], ['वाचक शब्द', 'अभिधा से अर्थ देने वाला'], ['लक्षक शब्द', 'लक्षणा से अर्थ देने वाला'], ['व्यंजक शब्द', 'व्यंजना से अर्थ देने वाला']]),
 MM('mm-media', 'जनसंचार माध्यम', /जनसंचार/, ['Hindi'], [11, 12], [['समाचार पत्र', 'मुद्रित माध्यम'], ['रेडियो', 'श्रव्य माध्यम'], ['टेलीविज़न', 'दृश्य-श्रव्य माध्यम'], ['इंटरनेट', 'नया (डिजिटल) माध्यम'], ['संपादकीय', 'अख़बार की अपनी राय'], ['फ़ीचर', 'रोचक, विस्तृत लेख']]),
 // Sanskrit
 MM('mm-sling', 'लिङ्गम् — जोडी', /लिङ्ग/, ['Sanskrit'], [6, 8], [['बालकः', 'बालिका'], ['छात्रः', 'छात्रा'], ['अजः', 'अजा'], ['नर्तकः', 'नर्तकी'], ['सिंहः', 'सिंही'], ['अश्वः', 'अश्वा']]),
 MM('mm-svachan', 'वचनम् — एकवचनम् → बहुवचनम्', /वचन/, ['Sanskrit'], [6, 8], [['बालकः', 'बालकाः'], ['फलम्', 'फलानि'], ['लता', 'लताः'], ['सः', 'ते'], ['अहम्', 'वयम्'], ['पठति', 'पठन्ति']]),
 MM('mm-ssarva', 'सर्वनाम — अर्थः', /सर्वनाम/, ['Sanskrit'], [6, 9], [['सः', 'वह (पुं.)'], ['सा', 'वह (स्त्री.)'], ['अहम्', 'मैं'], ['त्वम्', 'तुम'], ['वयम्', 'हम सब'], ['एतत्', 'यह (नपुं.)']]),
 MM('mm-savyaya', 'अव्ययानि — अर्थः', /अव्यय/, ['Sanskrit'], [6, 10], [['अत्र', 'यहाँ'], ['तत्र', 'वहाँ'], ['कुत्र', 'कहाँ'], ['अधुना', 'अब'], ['सदा', 'हमेशा'], ['शनैः', 'धीरे']]),
 MM('mm-ssandhi', 'सन्धिः — जोडी', /सन्धि/, ['Sanskrit'], [8, 12], [['हिम + आलयः', 'हिमालयः (दीर्घः)'], ['महा + ईशः', 'महेशः (गुणः)'], ['सदा + एव', 'सदैव (वृद्धिः)'], ['यदि + अपि', 'यद्यपि (यण्)'], ['जगत् + ईशः', 'जगदीशः (व्यञ्जनम्)'], ['नमः + ते', 'नमस्ते (विसर्गः)']]),
 MM('mm-spratyay', 'प्रत्ययाः — जोडी', /प्रत्यय/, ['Sanskrit'], [8, 12], [['पठ् + क्त्वा', 'पठित्वा (पढ़कर)'], ['गम् + तुमुन्', 'गन्तुम् (जाने के लिए)'], ['प्र + नम् + ल्यप्', 'प्रणम्य (प्रणाम करके)'], ['पठ् + शतृ', 'पठन् (पढ़ता हुआ)'], ['पठ् + क्त', 'पठितः (पढ़ा हुआ)'], ['गम् + तव्यत्', 'गन्तव्यम् (जाना चाहिए)']]),
 MM('mm-ssamas', 'समासः — विग्रहः', /समास/, ['Sanskrit'], [9, 12], [['राजपुरुषः', 'राज्ञः पुरुषः (तत्पुरुषः)'], ['नीलोत्पलम्', 'नीलम् उत्पलम् (कर्मधारयः)'], ['त्रिलोकी', 'त्रयाणां लोकानां समाहारः (द्विगुः)'], ['रामलक्ष्मणौ', 'रामः च लक्ष्मणः च (द्वन्द्वः)'], ['यथाशक्ति', 'शक्तिम् अनतिक्रम्य (अव्ययीभावः)'], ['पीताम्बरः', 'पीतम् अम्बरं यस्य सः (बहुव्रीहिः)']]),
 MM('mm-svachya', 'वाच्यम् — परिवर्तनम्', /वाच्य/, ['Sanskrit'], [9, 12], [['रामः पुस्तकं पठति।', 'रामेण पुस्तकं पठ्यते।'], ['अहं गच्छामि।', 'मया गम्यते।'], ['सा गीतं गायति।', 'तया गीतं गीयते।'], ['बालकाः हसन्ति।', 'बालकैः हस्यते।'], ['कर्मवाच्ये कर्ता', 'तृतीया विभक्तिः'], ['कर्मवाच्ये कर्म', 'प्रथमा विभक्तिः']]),
 MM('mm-schhanda', 'छन्दः — वर्णसङ्ख्या', /छन्द/, ['Sanskrit'], [10, 12], [['अनुष्टुप्', 'प्रतिपादम् ८ वर्णाः'], ['इन्द्रवज्रा', '११ वर्णाः'], ['वंशस्थम्', '१२ वर्णाः'], ['वसन्ततिलका', '१४ वर्णाः'], ['मन्दाक्रान्ता', '१७ वर्णाः'], ['शार्दूलविक्रीडितम्', '१९ वर्णाः']]),
 MM('mm-salank', 'अलङ्काराः — परिचयः', /अलङ्कार/, ['Sanskrit'], [10, 12], [['अनुप्रासः', 'वर्णों की बार-बार आवृत्ति'], ['यमकः', 'एक शब्द, बार-बार, भिन्न अर्थ'], ['श्लेषः', 'एक शब्द, एक बार, अनेक अर्थ'], ['उपमा', 'समानता — "इव" से'], ['रूपकम्', 'उपमेय और उपमान एक'], ['उत्प्रेक्षा', 'संभावना — "मन्ये"']]),
 MM('mm-ssahitya', 'कवयः कृतयः च', /साहित्य|कवि/, ['Sanskrit'], [11, 12], [['रघुवंशम्', 'कालिदासः'], ['किरातार्जुनीयम्', 'भारविः'], ['उत्तररामचरितम्', 'भवभूतिः'], ['कादम्बरी', 'बाणभट्टः'], ['पञ्चतन्त्रम्', 'विष्णुशर्मा'], ['मृच्छकटिकम्', 'शूद्रकः']]),
 // English
 MM('mm-am', 'Letters A to M', /Letters A–M|Letters A-M/, ['English'], [-2, 0], [['A', '🍎 Apple'], ['B', '⚽ Ball'], ['C', '🐱 Cat'], ['D', '🐶 Dog'], ['E', '🐘 Elephant'], ['F', '🐟 Fish']]),
 MM('mm-nz', 'Letters N to Z', /Letters N–Z|Letters N-Z/, ['English'], [-2, 0], [['N', '🪺 Nest'], ['O', '🦉 Owl'], ['P', '🦜 Parrot'], ['Q', '👑 Queen'], ['R', '🐇 Rabbit'], ['S', '☀️ Sun']]),
 MM('mm-abc', 'What comes next?', /ABC Order|Alphabet/, ['English'], [-2, 1], [['A B _', 'C'], ['D E _', 'F'], ['J K _', 'L'], ['P Q _', 'R'], ['W X _', 'Y'], ['X Y _', 'Z']]),
 MM('mm-opp', 'Opposite pairs', /Opposites/, ['English'], [-1, 7], [['hot 🔥', 'cold 🧊'], ['big 🐘', 'small 🐭'], ['happy 😊', 'sad 😢'], ['open 🔓', 'closed 🔒'], ['up ⬆️', 'down ⬇️'], ['day ☀️', 'night 🌙']]),
 MM('mm-onemany', 'One and many', /One and Many|Plural/, ['English'], [0, 4], [['child', 'children'], ['mouse', 'mice'], ['box', 'boxes'], ['leaf', 'leaves'], ['tooth', 'teeth'], ['man', 'men']]),
 MM('mm-days', 'Days of the week', /Days of the Week/, ['English'], [0, 2], [['comes after Sunday', 'Monday'], ['comes after Monday', 'Tuesday'], ['the middle day', 'Wednesday'], ['comes before Friday', 'Thursday'], ['comes before Saturday', 'Friday'], ['first weekend day', 'Saturday']]),
 MM('mm-months', 'Months and seasons', /Months and Seasons|Seasons/, ['English'], [0, 3], [['❄️ January', 'winter'], ['☀️ May', 'summer'], ['☔ July', 'rainy season'], ['🍂 October', 'autumn'], ['🎄 December', '25th is Christmas'], ['🗓️ February', 'shortest month']]),
 MM('mm-pos', 'Parts of speech', /Parts of Speech|Grammar|Naming and Doing/, ['English'], [2, 8], [['noun', 'name of a thing — Delhi'], ['pronoun', 'replaces a noun — she'], ['verb', 'action — jump'], ['adjective', 'describes a noun — tall'], ['adverb', 'describes a verb — slowly'], ['preposition', 'shows position — under']]),
 MM('mm-tense', 'Name the tense', /Tenses|Simple Tenses/, ['English'], [2, 10], [['I eat.', 'simple present'], ['I am eating.', 'present continuous'], ['I have eaten.', 'present perfect'], ['I ate.', 'simple past'], ['I was eating.', 'past continuous'], ['I will eat.', 'simple future']]),
 MM('mm-homo', 'Sound-alike pairs', /Homophones/, ['English'], [3, 8], [['sea 🌊', 'see 👀'], ['flower 🌸', 'flour 🍞'], ['knight 🛡️', 'night 🌙'], ['pair 🍐🍐', 'pear 🍐'], ['write ✍️', 'right ✅'], ['son 👦', 'sun ☀️']]),
 MM('mm-kinds', 'Kinds of sentences', /Kinds of Sentences|Sentences/, ['English'], [3, 8], [['I like mangoes.', 'assertive (statement)'], ['Do you like mangoes?', 'interrogative (question)'], ['Bring me a mango.', 'imperative (command)'], ['What a sweet mango!', 'exclamatory'], ['May you be happy!', 'optative (wish)'], ['I don’t like mangoes.', 'negative statement']]),
 MM('mm-adjadv', 'Adjective → adverb', /Adjectives and Adverbs|Adverbs/, ['English'], [4, 9], [['quick', 'quickly'], ['good', 'well'], ['happy', 'happily'], ['careful', 'carefully'], ['easy', 'easily'], ['fast', 'fast (no change!)']]),
 MM('mm-voice', 'Active ↔ passive', /Active and Passive|Voice/, ['English'], [7, 10], [['She writes a letter.', 'A letter is written by her.'], ['They built a house.', 'A house was built by them.'], ['He will paint the wall.', 'The wall will be painted by him.'], ['Ravi is cooking dinner.', 'Dinner is being cooked by Ravi.'], ['Someone stole my pen.', 'My pen was stolen.'], ['Close the door.', 'Let the door be closed.']]),
 MM('mm-reported', 'Direct → reported speech', /Reported Speech|Narration/, ['English'], [8, 11], [['He said, "I am tired."', 'He said that he was tired.'], ['She said, "I will come."', 'She said that she would come.'], ['He said, "I can swim."', 'He said that he could swim.'], ['She asked, "Are you ready?"', 'She asked if I was ready.'], ['He said, "Sit down."', 'He told me to sit down.'], ['"now" becomes', '"then"']]),
 MM('mm-sva', 'Subject–verb agreement', /Subject–Verb|Subject-Verb|Agreement/, ['English'], [7, 10], [['Each of the boys', 'has a pen.'], ['The news', 'is good.'], ['Bread and butter', 'is my breakfast.'], ['Neither the teacher nor the students', 'were late.'], ['Mathematics', 'is my favourite subject.'], ['The team members', 'are arguing among themselves.']]),
 MM('mm-clause', 'Kinds of clauses', /Clauses/, ['English'], [9, 11], [['…that he was ill.', 'noun clause'], ['…who lives next door…', 'adjective (relative) clause'], ['…because it rained.', 'adverb clause of reason'], ['…when the bell rang…', 'adverb clause of time'], ['…if you work hard…', 'adverb clause of condition'], ['…although she was tired…', 'adverb clause of concession']]),
 MM('mm-formats', 'Writing formats', /Writing Formats|Writing Skills|Letter/, ['English'], [9, 12], [['Notice', 'in a box, with date and heading — short'], ['Formal letter', 'sender’s address, date, receiver, subject, salutation'], ['Advertisement', 'eye-catching, few words, contact details'], ['Report', 'headline, byline, place & date, facts'], ['Article', 'title, byline, introduction-body-conclusion'], ['Invitation', 'who, what, when, where, RSVP']]),
 // EVS
 MM('mm-colours', 'Match the colour', /Colours/, ['EVS'], [-2, 0], [['🍎', 'red'], ['🍌', 'yellow'], ['🌿', 'green'], ['🍊', 'orange'], ['🍇', 'purple'], ['☁️', 'white']]),
 MM('mm-sounds', 'Who says it?', /Animals and Their Sounds|Sounds/, ['EVS'], [-2, 0], [['🐄', 'moo'], ['🐕', 'woof'], ['🐱', 'meow'], ['🦁', 'roar'], ['🐑', 'baa'], ['🐓', 'cock-a-doodle-doo']]),
 MM('mm-animals', 'What animals give us', /Animals Around Us|Domestic Animals/, ['EVS'], [-2, 2], [['🐄 Cow', 'milk'], ['🐔 Hen', 'eggs'], ['🐝 Bee', 'honey'], ['🐑 Sheep', 'wool'], ['🐂 Ox', 'ploughs the field'], ['🐴 Horse', 'carries people']]),
 MM('mm-transport', 'Where does it go?', /Transport/, ['EVS'], [-2, 2], [['🚌 Bus', 'on the road'], ['🚂 Train', 'on railway tracks'], ['✈️ Aeroplane', 'high in the sky'], ['🚢 Ship', 'on the sea'], ['🚁 Helicopter', 'hovers in the air'], ['🛶 Boat', 'on a river']]),
 MM('mm-helpers', 'People who help us', /People Who Help|Helpers/, ['EVS'], [-1, 2], [['👩‍⚕️ Doctor', 'treats the sick'], ['👮 Police officer', 'keeps us safe'], ['🧑‍🚒 Firefighter', 'puts out fires'], ['🧑‍🌾 Farmer', 'grows our food'], ['📮 Postman', 'brings letters'], ['🧑‍🏫 Teacher', 'helps us learn']]),
 MM('mm-festivals', 'Festival match', /Festival/, ['EVS', 'Social Science'], [0, 5], [['🪔 Diwali', 'festival of lights'], ['🎨 Holi', 'festival of colours'], ['🌙 Eid', 'sevaiyan and prayers'], ['🎄 Christmas', '25 December'], ['🪁 Makar Sankranti', 'kite flying'], ['🧵 Raksha Bandhan', 'rakhi for siblings']]),
 MM('mm-family', 'Who is who in the family?', /Family and Relations|Family/, ['EVS', 'Social Science'], [1, 6], [['Father’s mother', 'grandmother (dadi)'], ['Mother’s mother', 'grandmother (nani)'], ['Father’s brother', 'uncle (chacha / tau)'], ['Mother’s brother', 'uncle (mama)'], ['Father’s sister', 'aunt (bua)'], ['Mother’s sister', 'aunt (mausi)']]),
 // Maths
 MM('mm-count5', 'Count and match', /Numbers 1 to 5|Numbers 1 to 10|Counting/, ['Maths'], [-2, 0], [['🍎', '1'], ['🍎🍎', '2'], ['🍎🍎🍎', '3'], ['🍎🍎🍎🍎', '4'], ['🍎🍎🍎🍎🍎', '5'], ['🖐️ one hand', '5 fingers']]),
 MM('mm-shapes', 'Shapes around us', /Shapes/, ['Maths'], [-2, 4], [['⚽ ball', 'circle / sphere'], ['📦 box', 'cube / cuboid'], ['🍕 pizza slice', 'triangle'], ['🚪 door', 'rectangle'], ['🎲 dice', 'cube'], ['🍦 ice-cream cone', 'cone']]),
 MM('mm-addpics', 'Add the pictures', /Adding with Pictures|Addition and Subtraction|Addition/, ['Maths'], [-1, 2], [['🍎🍎 + 🍎', '3'], ['🐟🐟 + 🐟🐟', '4'], ['5 + 3', '8'], ['9 − 4', '5'], ['10 − 10', '0'], ['6 + 6', '12']]),
 MM('mm-tables', 'Tables of 2, 5 and 10', /Tables|Multiplication/, ['Maths'], [1, 4], [['2 × 7', '14'], ['5 × 6', '30'], ['10 × 4', '40'], ['2 × 9', '18'], ['5 × 9', '45'], ['10 × 10', '100']]),
 MM('mm-time', 'Read the clock', /Time and the Clock|Data and Time|Time/, ['Maths'], [1, 5], [['🕒', '3 o’clock'], ['🕡', 'half past 6'], ['🕘', '9 o’clock'], ['60 minutes', '1 hour'], ['24 hours', '1 day'], ['7 days', '1 week']]),
 MM('mm-measure', 'Units of measurement', /Measurement|Perimeter and Area/, ['Maths'], [1, 5], [['length of a pencil', 'centimetres (cm)'], ['distance to Delhi', 'kilometres (km)'], ['weight of a bag of rice', 'kilograms (kg)'], ['water in a bottle', 'litres (L)'], ['100 cm', '1 metre'], ['1000 g', '1 kilogram']]),
 MM('mm-muldiv', 'Multiply and divide', /Multiplication and Division|Division/, ['Maths'], [2, 5], [['3 × 4', '12'], ['12 ÷ 3', '4'], ['6 × 7', '42'], ['42 ÷ 6', '7'], ['8 × 9', '72'], ['72 ÷ 8', '9']]),
 MM('mm-angles', 'Kinds of angles', /Shapes and Angles|Angles/, ['Maths'], [3, 6], [['less than 90°', 'acute angle'], ['exactly 90°', 'right angle'], ['between 90° and 180°', 'obtuse angle'], ['exactly 180°', 'straight angle'], ['more than 180°', 'reflex angle'], ['corner of a book', 'right angle (90°)']]),
 MM('mm-datagraph', 'Which graph?', /Data Handling|Connecting the Dots|Data/, ['Maths'], [4, 8], [['tally marks', '𝍸 for every 5'], ['pictograph', 'pictures stand for numbers'], ['bar graph', 'bars of equal width'], ['double bar graph', 'compares two sets side by side'], ['line graph', 'shows change over time'], ['pie chart', 'parts of a whole']]),
 MM('mm-construct', 'Construction tools', /Playing with Constructions|Constructions|Symmetry/, ['Maths'], [5, 7], [['compass', 'draws circles and arcs'], ['ruler', 'measures and draws straight lines'], ['protractor', 'measures angles'], ['set squares', '30°-60°-90° and 45°-45°-90°'], ['line of symmetry', 'folds a shape into matching halves'], ['rotational symmetry', 'looks the same after a turn']]),
 MM('mm-pythag', 'Pythagorean triples', /Baudhayana|Pythagoras/, ['Maths'], [7, 10], [['3, 4', '5'], ['5, 12', '13'], ['8, 15', '17'], ['6, 8', '10'], ['7, 24', '25'], ['Baudhayana', 'Sulba Sutra — diagonal of a rectangle']]),
 MM('mm-graphs', 'Graph words', /Tales by Dots and Lines|World of Algorithms|Algorithms/, ['Maths'], [8, 9], [['vertex', 'a dot'], ['edge', 'a line joining two dots'], ['degree', 'number of edges at a vertex'], ['path', 'a route along edges'], ['algorithm', 'step-by-step method'], ['binary search', 'halve the list each time']]),
 MM('mm-ap', 'AP formulas', /Arithmetic Progressions|Sequences and Series/, ['Maths'], [10, 11], [['nth term of AP', 'a + (n − 1)d'], ['sum of AP', 'n/2 [2a + (n − 1)d]'], ['nth term of GP', 'a·rⁿ⁻¹'], ['sum of GP (r ≠ 1)', 'a(rⁿ − 1)/(r − 1)'], ['1 + 2 + … + n', 'n(n + 1)/2'], ['AM of a and b', '(a + b)/2']]),
 MM('mm-pnc', 'Counting formulas', /Permutations and Combinations|Binomial Theorem/, ['Maths'], [11, 11], [['ⁿPᵣ', 'n! / (n − r)!'], ['ⁿCᵣ', 'n! / [r!(n − r)!]'], ['0!', '1'], ['ⁿCᵣ = ⁿCₙ₋ᵣ', 'choosing = leaving out'], ['General term of (a + b)ⁿ', 'ⁿCᵣ aⁿ⁻ʳ bʳ'], ['Number of terms in (a + b)ⁿ', 'n + 1']]),
 MM('mm-conics', 'Conic sections', /Conic Sections|Straight Lines/, ['Maths'], [11, 11], [['circle', '(x − h)² + (y − k)² = r²'], ['parabola', 'y² = 4ax'], ['ellipse', 'x²/a² + y²/b² = 1'], ['hyperbola', 'x²/a² − y²/b² = 1'], ['slope-intercept form', 'y = mx + c'], ['perpendicular lines', 'm₁ · m₂ = −1']]),
 MM('mm-3d', '3D geometry', /Three Dimensional Geometry|3D/, ['Maths'], [11, 12], [['distance between two points', '√[(x₂−x₁)² + (y₂−y₁)² + (z₂−z₁)²]'], ['number of octants', '8'], ['direction cosines', 'l² + m² + n² = 1'], ['line through a with direction b', 'r = a + λb'], ['angle between lines', 'cos θ = |b₁·b₂| / (|b₁||b₂|)'], ['on the x-axis', 'y = 0 and z = 0']]),
 MM('mm-invtrig', 'Principal values', /Inverse Trigonometric/, ['Maths'], [12, 12], [['sin⁻¹(1/2)', 'π/6'], ['cos⁻¹(0)', 'π/2'], ['tan⁻¹(1)', 'π/4'], ['cos⁻¹(−1)', 'π'], ['range of sin⁻¹', '[−π/2, π/2]'], ['range of cos⁻¹', '[0, π]']]),
 MM('mm-matrix', 'Matrices and determinants', /Matrices|Determinants/, ['Maths'], [12, 12], [['|A| = 0', 'singular matrix'], ['A⁻¹', 'adj A / |A|'], ['(AB)ᵀ', 'BᵀAᵀ'], ['Aᵀ = A', 'symmetric matrix'], ['Aᵀ = −A', 'skew-symmetric matrix'], ['|kA| for a 3 × 3 matrix', 'k³|A|']]),
 MM('mm-vectors', 'Vector rules', /Vector Algebra/, ['Maths'], [12, 12], [['a · b = 0', 'perpendicular vectors'], ['a × b = 0', 'parallel vectors'], ['î · î', '1'], ['î × ĵ', 'k̂'], ['|a × b|', 'area of the parallelogram'], ['unit vector â', 'a / |a|']]),
 // Social science, science and others
 MM('mm-unknown', 'Find the unknown', /Finding the Unknown|Simple Equations|Algebra/, ['Maths'], [6, 8], [['x + 5 = 12', 'x = 7'], ['3x = 18', 'x = 6'], ['x − 4 = 9', 'x = 13'], ['x / 2 = 8', 'x = 16'], ['2x + 1 = 11', 'x = 5'], ['a variable', 'a letter for an unknown number']]),
 MM('mm-numsys', 'Kinds of numbers', /World of Numbers|Number Systems/, ['Maths'], [9, 9], [['1, 2, 3, …', 'natural numbers'], ['0, 1, 2, …', 'whole numbers'], ['…, −2, −1, 0, 1, …', 'integers'], ['3/4, −2, 0.5', 'rational numbers'], ['√2, π', 'irrational numbers'], ['0.333…', 'recurring decimal = 1/3']]),
 MM('mm-sources', 'Sources of history', /Timeline and Sources|Sources of History|Understanding Social Science/, ['Social Science'], [6, 9], [['coins', 'trade and rulers'], ['inscriptions', 'writing on stone or metal'], ['manuscripts', 'handwritten books'], ['BCE', 'Before Common Era'], ['CE', 'Common Era'], ['archaeologist', 'studies remains dug up from the past']]),
 MM('mm-community', 'Family and community', /Family and Community|Value of Work/, ['Social Science'], [6, 6], [['nuclear family', 'parents and children'], ['joint family', 'grandparents, uncles, aunts together'], ['community', 'people who live and work together'], ['economic work', 'paid — farmer, doctor'], ['non-economic work', 'unpaid — cooking at home, volunteering'], ['interdependence', 'we all depend on each other']]),
 MM('mm-markets', 'Markets', /Understanding Markets|Price Puzzle|Market/, ['Social Science'], [7, 9], [['weekly haat', 'held on a fixed day'], ['mandi', 'wholesale market for crops'], ['mall', 'many shops under one roof'], ['demand rises', 'price tends to rise'], ['supply rises', 'price tends to fall'], ['online market', 'buy through the internet']]),
 MM('mm-neighbourcap', 'Neighbour capitals', /India and Her Neighbours|Neighbours/, ['Social Science'], [6, 9], [['Nepal', 'Kathmandu'], ['Bhutan', 'Thimphu'], ['Bangladesh', 'Dhaka'], ['Sri Lanka', 'Colombo'], ['Pakistan', 'Islamabad'], ['Myanmar', 'Naypyidaw']]),
 MM('mm-diversity', 'Unity in diversity', /India, a Home to Many|Home to Many|Diversity/, ['Social Science'], [6, 8], [['Bihu', 'Assam'], ['Onam', 'Kerala'], ['Pongal', 'Tamil Nadu'], ['Baisakhi', 'Punjab'], ['Garba', 'Gujarat'], ['Ghoomar', 'Rajasthan']]),
 MM('mm-barter', 'From barter to money', /Barter|Money/, ['Social Science'], [7, 8], [['barter', 'swapping goods for goods'], ['double coincidence of wants', 'both must want what the other has'], ['coins', 'metal money'], ['paper notes', 'issued by the RBI'], ['UPI', 'digital payment'], ['money', 'medium of exchange']]),
 MM('mm-resources', 'Natural resources', /Natural Resources|Resources/, ['Social Science'], [7, 9], [['solar energy', 'renewable'], ['coal', 'non-renewable'], ['water', 'renewable but limited'], ['forests', 'renewable if managed'], ['petroleum', 'non-renewable'], ['reduce, reuse, recycle', 'saving resources']]),
 MM('mm-archi', 'Indian architecture', /Architecture/, ['Social Science'], [7, 9], [['Sanchi Stupa', 'Buddhist (Mauryan era)'], ['Konark Sun Temple', 'Odisha — chariot shape'], ['Qutb Minar', 'Delhi Sultanate'], ['Taj Mahal', 'Mughal — Shah Jahan'], ['Brihadeshwara', 'Chola temple, Thanjavur'], ['Rashtrapati Bhavan', 'Lutyens — British era']]),
 MM('mm-urban', 'Urban landscape', /Urban Landscape|Urban|Cities/, ['Social Science'], [7, 9], [['metropolis', 'city with over 10 lakh people'], ['smart city', 'uses technology for services'], ['slum', 'crowded housing with few services'], ['migration', 'moving from village to city'], ['public transport', 'metro, buses'], ['municipal corporation', 'governs a big city']]),
 MM('mm-choice', 'Problem of choice', /Problem of Choice|Building Blocks/, ['Social Science'], [9, 9], [['scarcity', 'limited resources'], ['opportunity cost', 'next best option given up'], ['wants', 'unlimited'], ['what to produce?', 'central problem 1'], ['how to produce?', 'central problem 2'], ['for whom to produce?', 'central problem 3']]),
 MM('mm-print', 'Print culture', /Print Culture/, ['Social Science'], [10, 10], [['Gutenberg', 'printing press (1430s)'], ['first printed book', 'the Bible'], ['China', 'woodblock printing'], ['Vernacular Press Act', '1878 — censorship in India'], ['chapbooks', 'cheap pocket books'], ['print and reform', 'spread new ideas fast']]),
 MM('mm-gender', 'Gender, religion, caste', /Gender, Religion and Caste/, ['Social Science'], [10, 10], [['feminist', 'believes in equal rights for women'], ['patriarchy', 'system valuing men more'], ['secular state', 'no official religion'], ['communalism', 'religion used against others'], ['casteism', 'caste as the main identity'], ['reservation in panchayats', 'one-third seats for women']]),
 MM('mm-parties', 'Political parties', /Political Parties/, ['Social Science'], [10, 10], [['one-party system', 'China'], ['two-party system', 'USA, UK'], ['multi-party system', 'India'], ['national party', 'recognised in 4+ states'], ['Election Commission', 'recognises parties'], ['coalition', 'parties govern together']]),
 MM('mm-ocean', 'Oceans and life', /Oceans and Life|Ocean/, ['Social Science'], [9, 9], [['Pacific', 'largest ocean'], ['Mariana Trench', 'deepest point'], ['coral reef', 'rainforest of the sea'], ['tides', 'Moon’s pull'], ['plankton', 'base of the ocean food chain'], ['mangroves', 'Sundarbans']]),
 MM('mm-startup', 'From ideas to startups', /Startups|Ideas to Startups|Entrepreneur/, ['Social Science'], [9, 10], [['entrepreneur', 'starts a business'], ['startup', 'new business built on an idea'], ['capital', 'money to start'], ['innovation', 'a new way of doing things'], ['risk', 'chance of loss'], ['Startup India', 'government support scheme (2016)']]),
 MM('mm-science6', 'Scientific method', /Wonderful World of Science|Ever-Evolving World|Investigative World/, ['Science'], [6, 8], [['observe', 'look carefully'], ['question', 'ask why or how'], ['hypothesis', 'a possible answer'], ['experiment', 'test it fairly'], ['conclusion', 'what the results show'], ['variable', 'the thing you change']]),
 MM('mm-food', 'Food and nutrients', /Mindful Eating|Food|Nutrition/, ['Science'], [6, 7], [['rice, roti', 'carbohydrates — energy'], ['dal, eggs', 'proteins — growth'], ['ghee, nuts', 'fats — stored energy'], ['citrus fruits', 'vitamin C'], ['milk', 'calcium'], ['lack of iron', 'anaemia']]),
 MM('mm-magnets', 'Magnet facts', /Magnets/, ['Science'], [6, 7], [['like poles', 'repel'], ['unlike poles', 'attract'], ['compass needle', 'points north–south'], ['iron nail', 'magnetic'], ['wood', 'non-magnetic'], ['lodestone', 'natural magnet']]),
 MM('mm-measure6', 'Measuring and motion', /Measurement of Length|Motion/, ['Science'], [6, 7], [['SI unit of length', 'metre'], ['rectilinear', 'straight-line motion'], ['circular', 'motion round a point'], ['periodic', 'repeats — pendulum'], ['1 km', '1000 m'], ['handspan', 'non-standard unit']]),
 MM('mm-materials', 'Materials around us', /Materials Around Us|Nature's Treasures|Treasures/, ['Science'], [6, 6], [['glass', 'transparent'], ['frosted glass', 'translucent'], ['wood', 'opaque'], ['metal', 'lustrous, conducts heat'], ['sun, wind, water', 'nature’s treasures (renewable)'], ['coal, petrol', 'exhaustible']]),
 MM('mm-separate', 'Separation methods', /Separation/, ['Science'], [6, 7], [['husk from grain', 'winnowing'], ['stones from rice', 'handpicking'], ['tea leaves from tea', 'filtration'], ['salt from sea water', 'evaporation'], ['butter from curd', 'churning'], ['mud from water', 'sedimentation & decantation']]),
 MM('mm-living', 'Signs of life', /Living Creatures|Characteristics|Life Processes in Plants/, ['Science'], [6, 7], [['grow', 'living things get bigger'], ['breathe', 'take in air'], ['reproduce', 'make young ones'], ['respond', 'react to surroundings'], ['photosynthesis', 'plants make food with sunlight'], ['stomata', 'tiny pores in leaves']]),
 MM('mm-acids7', 'Acidic, basic, neutral', /Acidic, Basic|Substances/, ['Science'], [7, 7], [['lemon juice', 'acidic'], ['soap solution', 'basic'], ['pure water', 'neutral'], ['litmus in acid', 'turns red'], ['turmeric in base', 'turns red'], ['ant bite', 'formic acid — rub baking soda']]),
 MM('mm-circuit7', 'Circuit symbols', /Electricity: Circuits|Circuits/, ['Science'], [6, 8], [['cell', 'source of electricity'], ['switch', 'opens or closes the circuit'], ['bulb', 'glows when current flows'], ['conductor', 'lets current pass — copper'], ['insulator', 'stops current — rubber'], ['closed circuit', 'complete path — bulb glows']]),
 MM('mm-changes', 'Physical or chemical?', /Changes Around Us|Changes/, ['Science'], [6, 7], [['melting ice', 'physical — reversible'], ['burning paper', 'chemical — new substance'], ['rusting iron', 'chemical'], ['dissolving sugar', 'physical'], ['cooking an egg', 'chemical'], ['folding paper', 'physical']]),
 MM('mm-heat7', 'Heat transfer', /Heat Transfer|Heat/, ['Science'], [7, 7], [['conduction', 'through solids — hot spoon'], ['convection', 'through liquids and gases'], ['radiation', 'no medium needed — sunlight'], ['sea breeze', 'daytime, sea to land'], ['land breeze', 'night, land to sea'], ['insulator', 'wood, plastic handle']]),
 MM('mm-particles', 'Particles of matter', /Particulate Nature|Matter/, ['Science'], [8, 9], [['solid', 'particles tightly packed'], ['liquid', 'particles slide past each other'], ['gas', 'particles far apart, move freely'], ['diffusion', 'particles spread out'], ['melting point of ice', '0 °C (273 K)'], ['sublimation', 'solid → gas directly (camphor)']]),
 MM('mm-cell', 'Cell organelles', /Cell: The Building Block|Cell/, ['Science'], [8, 9], [['nucleus', 'control centre'], ['mitochondria', 'powerhouse — makes energy'], ['chloroplast', 'photosynthesis (plants)'], ['cell wall', 'rigid layer in plant cells'], ['ribosome', 'makes proteins'], ['vacuole', 'stores water and sap']]),
 MM('mm-geoapp', 'Geography words', /Geography as a Discipline|Geographical Perspective|Issues and Problems/, ['Geography'], [11, 12], [['physical geography', 'landforms, climate, soils'], ['human geography', 'people and their activities'], ['GIS', 'computer maps with data layers'], ['pollution', 'air, water, land, noise'], ['urban waste', 'needs proper disposal'], ['slums', 'Dharavi, Mumbai']]),
 MM('mm-winds', 'Winds and pressure', /Atmospheric Circulation|Weather Systems/, ['Geography'], [11, 11], [['trade winds', 'from subtropical high to the equator'], ['westerlies', 'mid-latitudes, blow west to east'], ['Coriolis force', 'deflects winds (right in the north)'], ['cyclone', 'low pressure, inward spiral'], ['ITCZ', 'zone where trade winds meet'], ['jet stream', 'fast winds high up']]),
 MM('mm-hdi', 'Human development', /Human Development/, ['Geography'], [12, 12], [['HDI', 'health, education, income'], ['Mahbub ul Haq', 'created the HDI (1990)'], ['Amartya Sen', 'development as freedom'], ['equity', 'equal access for all'], ['sustainability', 'for future generations'], ['empowerment', 'power to choose']]),
 MM('mm-transport12', 'Transport and communication', /Transport and Communication/, ['Geography'], [12, 12], [['Golden Quadrilateral', 'links Delhi, Mumbai, Chennai, Kolkata'], ['Konkan Railway', 'west coast, through the Western Ghats'], ['Trans-Siberian Railway', 'longest railway line'], ['Suez Canal', 'joins the Mediterranean and Red Sea'], ['Panama Canal', 'joins the Atlantic and Pacific'], ['optical fibre', 'fast data communication']]),
 MM('mm-cockroach', 'Cockroach and frog', /Structural Organisation in Animals/, ['Biology'], [11, 11], [['Periplaneta americana', 'cockroach'], ['Rana tigrina', 'frog'], ['Malpighian tubules', 'excretion in cockroach'], ['three-chambered heart', 'frog'], ['open circulation', 'cockroach'], ['cutaneous respiration', 'frog breathes through skin']]),
 MM('mm-plantgrowth', 'Plant growth regulators', /Plant Growth and Development/, ['Biology'], [11, 11], [['auxin', 'apical dominance, rooting'], ['gibberellin', 'stem elongation, bolting'], ['cytokinin', 'cell division, delays ageing'], ['ethylene', 'ripens fruit'], ['abscisic acid', 'stress hormone, dormancy'], ['photoperiodism', 'response to day length']]),
 MM('mm-glands', 'Glands and hormones', /Chemical Coordination/, ['Biology'], [11, 11], [['pituitary', 'growth hormone — master gland'], ['thyroid', 'thyroxine'], ['pancreas', 'insulin & glucagon'], ['adrenal', 'adrenaline — fight or flight'], ['pineal', 'melatonin — sleep cycle'], ['lack of iodine', 'goitre']]),
 MM('mm-rch', 'Reproductive health', /Reproductive Health/, ['Biology'], [12, 12], [['RCH', 'Reproductive and Child Health programme'], ['IUD', 'Copper-T — contraceptive device'], ['MTP', 'Medical Termination of Pregnancy Act'], ['IVF', 'test-tube baby'], ['amniocentesis', 'banned for sex determination'], ['STIs', 'prevented by awareness and safe practices']]),
 MM('mm-bizforms', 'Business forms', /Forms of Business/, ['Business Studies'], [11, 11], [['sole proprietor', 'one owner, unlimited liability'], ['partnership', '2–50 partners, deed'], ['HUF', 'Joint Hindu Family business — Karta manages'], ['cooperative', 'one member one vote'], ['company', 'limited liability, perpetual succession'], ['LLP', 'partnership with limited liability']]),
 MM('mm-ethics', 'Business ethics', /Social Responsibility|Business Ethics|Business Environment/, ['Business Studies'], [11, 12], [['CSR', '2% of average net profit (eligible firms)'], ['economic responsibility', 'produce useful goods'], ['legal responsibility', 'obey laws'], ['ethical responsibility', 'do what is right'], ['PESTLE', 'political, economic, social, technological, legal, environmental'], ['liberalisation 1991', 'fewer licences, more freedom']]),
 MM('mm-correl', 'Correlation and index numbers', /Correlation|Index Numbers/, ['Economics'], [11, 11], [['r = +1', 'perfect positive correlation'], ['r = −1', 'perfect negative correlation'], ['r = 0', 'no linear correlation'], ['CPI', 'consumer price index'], ['WPI', 'wholesale price index'], ['base year index', 'always 100']]),
 MM('mm-dblock', 'd- and f-block facts', /d- and f-Block/, ['Chemistry'], [12, 12], [['lanthanoid contraction', 'steady fall in size'], ['KMnO₄', 'purple oxidising agent'], ['K₂Cr₂O₇', 'orange oxidising agent'], ['Zn, Cd, Hg', 'not true transition metals (full d¹⁰)'], ['variable oxidation states', 'transition metals'], ['actinoids', 'all radioactive']]),
 MM('mm-envpol', 'Environment and politics', /Environment and Natural Resources/, ['Political Science'], [12, 12], [['Earth Summit', 'Rio de Janeiro, 1992'], ['Kyoto Protocol', '1997 — cut greenhouse gases'], ['global commons', 'oceans, atmosphere, Antarctica'], ['common but differentiated responsibilities', 'rich countries do more'], ['Chipko movement', 'hug the trees — Uttarakhand'], ['Paris Agreement', '2015 — limit warming']])
].forEach(LAB.memory);

/* ---------- 🎯 challenges ---------- */
LAB.tasks({
  matra:['क में ी की मात्रा लगाओ।', 'अपने नाम का पहला अक्षर बनाओ।', '"शब्द बनाओ" में 3 शब्द बनाओ।'],
  placeval:['Build 2,305. Which block is missing?', 'Build the biggest 4-digit number.', 'Add one more one to 999 in your head. What changes?'],
  line2pt:['Make a line with slope 2.', 'Make a horizontal line. What is its slope?', 'Put the midpoint at the origin.'],
  dicegrid:['Which sum has the most outcomes?', 'Find an impossible event.', 'Is P(doubles) the same as P(sum = 7)?'],
  intchips:['Show 3 + (−3). What is left?', 'Show 2 − (−4). How many chips are added?', 'Make the answer −6 in two different ways.'],
  fracpct:['Make 1/4. What percent is it?', 'Make 3/5 and 6/10. Same percent?', 'Make a fraction equal to 150%.'],
  hcfvenn:['Find two numbers with HCF 12.', 'Find two co-prime numbers.', 'Check HCF × LCM = a × b for your own pair.']
});
})();
