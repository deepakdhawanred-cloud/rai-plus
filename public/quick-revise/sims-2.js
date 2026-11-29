/* =====================================================================
   QUICK REVISE LAB — SIMULATIONS (2/2): science, geography, economics,
   accountancy, civics. Uses the drawing kit LAB.D from sims.js.
   ===================================================================== */
(function(){
'use strict';
const LAB = window.LAB; if (!LAB || !LAB.D) return;
const D = LAB.D, TAU = Math.PI * 2, rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (v, d=2) => { const x = +(+v).toFixed(d); return Object.is(x, -0) ? '0' : String(x); };
const SCI = ['Science', 'Physics', 'Chemistry', 'Biology', 'EVS'];

/* =====================================================================
   ELECTRICITY & MAGNETISM
   ===================================================================== */
LAB.sim({id:'circuit', title:'Circuit builder', badge:'🧪 Circuit simulation', rule:{cls:[6, 12], subj:['Science', 'Physics'], re:/Electric|Circuit|Current Electricity/},
  intro:c => c.cls <= 8 ? 'Close the switch to complete the circuit. Add cells to make the bulb brighter. Test which materials let current flow.' : "Change the voltage and resistance. Ohm's law: current equals voltage divided by resistance.",
  build(el, L){
    let cells = 2, R = 6, closed = true, gap = 'switch', s = 0;
    const MAT = {switch:['🔘 Switch', null], iron:['🔩 Iron nail', 1], spoon:['🥄 Steel spoon', 1], clip:['📎 Clip', 1], lead:['✏️ Pencil lead', 1], wood:['🪵 Wood', 0], rubber:['🧽 Rubber', 0], plastic:['🧴 Plastic', 0], glass:['🥛 Glass', 0]};
    const c = L.canvas(360, 230), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Cells (1.5 V each)', 1, 4, 1, cells, v => cells = v);
    if (L.cls >= 8) L.slider(ctl, 'Resistance R (Ω)', 1, 20, 1, R, v => R = v);
    if (L.cls <= 8) L.seg(L.add('<div></div>'), Object.entries(MAT).map(([k, v]) => [k, v[0]]), 'switch', v => { gap = v; if (v !== 'switch') closed = !!MAT[v][1]; else closed = true; });
    c.drag((x, y) => { if (gap === 'switch' && Math.hypot(x - 180, y - 190) < 40){ closed = !closed; D.tone(closed ? 700 : 300, .08, .08); } });
    const P = [[40, 190], [40, 40], [320, 40], [320, 190], [40, 190]], LEN = 860;
    const at = d => { d = ((d % LEN) + LEN) % LEN; for (let i = 0; i < 4; i++){ const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; d -= l; } return P[0]; };
    L.loop(dt => {
      const V = cells * 1.5, Rt = L.cls >= 8 ? R + 2 : 3, I = closed ? V / Rt : 0, Pw = V * I;
      s += dt * I * 60;
      const ctx = c.ctx; D.clear(c, '#fff');
      D.line(ctx, P, '#334155', 4);
      ctx.fillStyle = '#fff'; ctx.fillRect(25, 95, 30, 40);
      for (let k = 0; k < cells; k++){ const y = 100 + k * 9; D.line(ctx, [[28, y], [52, y]], '#1E293B', 3); D.line(ctx, [[33, y + 4], [47, y + 4]], '#1E293B', 5); }
      D.text(ctx, '+', 62, 98, {size:14, color:'#DC2626'}); D.text(ctx, '−', 62, 140, {size:16, color:'#2563EB'});
      const glow = clamp(Pw / 4.5, 0, 1);
      if (glow > 0){ const g = ctx.createRadialGradient(180, 40, 4, 180, 40, 70 * glow + 10); g.addColorStop(0, `rgba(253,224,71,${.95})`); g.addColorStop(1, 'rgba(253,224,71,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(180, 40, 80, 0, TAU); ctx.fill(); }
      D.circle(ctx, 180, 40, 17, glow ? `rgb(255,${230 - glow * 40},${120 - glow * 100})` : '#F1F5F9', '#334155', 3);
      D.line(ctx, [[172, 46], [176, 34], [180, 46], [184, 34], [188, 46]], glow ? '#B45309' : '#94A3B8', 2);
      if (L.cls >= 8){ ctx.fillStyle = '#fff'; ctx.fillRect(305, 80, 30, 70); const z = []; for (let k = 0; k <= 8; k++) z.push([320 + (k % 2 ? 9 : -9) * (k && k < 8 ? 1 : 0), 82 + k * 8.2]); D.line(ctx, z, '#1E293B', 3); D.text(ctx, `${R} Ω`, 298, 115, {size:12, align:'right'}); }
      ctx.fillStyle = '#fff'; ctx.fillRect(150, 180, 60, 20);
      if (gap === 'switch'){ D.circle(ctx, 155, 190, 4, '#1E293B'); D.circle(ctx, 205, 190, 4, '#1E293B'); D.line(ctx, [[155, 190], closed ? [205, 190] : [198, 166]], '#1E293B', 4); D.text(ctx, closed ? 'ON (tap)' : 'OFF (tap)', 180, 214, {size:11, color:closed ? '#16A34A' : '#DC2626'}); }
      else D.text(ctx, MAT[gap][0], 180, 192, {size:15});
      if (I > 0) for (let k = 0; k < 28; k++){ const p = at(-s + k * LEN / 28); D.circle(ctx, p[0], p[1], 3.2, '#2563EB'); }
      if (I > 0) D.arrow(ctx, 90, 28, 130, 28, '#DC2626', 2, 8);
      out.innerHTML = I > 0
        ? `${L.cls >= 8 ? `V = <b>${fmt(V)} V</b> · R = <b>${Rt} Ω</b> (bulb 2 Ω${L.cls >= 8 ? ' + resistor' : ''}) · I = V/R = <b>${fmt(I)} A</b> · Power P = VI = <b>${fmt(Pw)} W</b>` : `✅ <b>Closed circuit</b> — current flows and the bulb glows. ${cells} cell${cells > 1 ? 's' : ''} → ${cells > 1 ? 'brighter' : 'dim'} bulb.`}<br><small>🔵 electrons drift from − to + · 🔴 arrow = conventional current (+ to −)</small>`
        : `❌ <b>Open circuit</b> — ${gap === 'switch' ? 'the switch is off' : MAT[gap][0] + ' is an insulator'}, so no current flows.`;
    });
  }});

function fieldLines(ctx, poles, W, H, col){
  const B = (x, y) => { let bx = 0, by = 0; poles.forEach(p => { const dx = x - p.x, dy = y - p.y, r3 = Math.pow(dx * dx + dy * dy + 30, 1.5); bx += p.q * dx / r3; by += p.q * dy / r3; }); return [bx, by]; };
  const src = poles.filter(p => p.q > 0).length ? poles.filter(p => p.q > 0) : poles, sign = poles.some(p => p.q > 0) ? 1 : -1;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.4;
  src.forEach(p => { const n = 14 * Math.abs(p.q); for (let k = 0; k < n; k++){
    let x = p.x + Math.cos(k * TAU / n) * 8, y = p.y + Math.sin(k * TAU / n) * 8; ctx.beginPath(); ctx.moveTo(x, y); let mid = null;
    for (let s = 0; s < 500; s++){ const [bx, by] = B(x, y), m = Math.hypot(bx, by) || 1; x += sign * 3 * bx / m; y += sign * 3 * by / m; ctx.lineTo(x, y);
      if (s === 30) mid = [x, y, sign * bx / m, sign * by / m];
      if (x < -20 || y < -20 || x > W + 20 || y > H + 20 || poles.some(o => o.q * p.q < 0 && Math.hypot(x - o.x, y - o.y) < 7)) break; }
    ctx.stroke(); if (mid) D.arrow(ctx, mid[0] - mid[2] * 6, mid[1] - mid[3] * 6, mid[0] + mid[2] * 2, mid[1] + mid[3] * 2, col, 1.4, 6);
  } });
  ctx.restore(); return B;
}
LAB.sim({id:'magnet', title:'Magnetic field & compass', badge:'🧪 Field simulation', rule:{cls:[6, 12], subj:['Science', 'Physics'], re:/Magnet/},
  intro:'Field lines leave the north pole and enter the south pole. Drag the compass: its needle always points along the field.',
  build(el, L){
    let mode = 'one', cp = [180, 50];
    const c = L.canvas(360, 240), out = L.out();
    L.seg(L.add('<div></div>'), [['one', '🧲 One magnet'], ['att', 'N → S attract'], ['rep', 'N ← N repel']], 'one', v => { mode = v; draw(); });
    c.drag((x, y) => { cp = [x, y]; draw(); }, (x, y) => { cp = [x, y]; draw(); });
    const mag = (x, w, flip) => { const ctx = c.ctx; ctx.fillStyle = flip ? '#2563EB' : '#DC2626'; ctx.fillRect(x, 108, w / 2, 26); ctx.fillStyle = flip ? '#DC2626' : '#2563EB'; ctx.fillRect(x + w / 2, 108, w / 2, 26); D.text(ctx, flip ? 'S' : 'N', x + w / 4, 121, {color:'#fff', size:14}); D.text(ctx, flip ? 'N' : 'S', x + 3 * w / 4, 121, {color:'#fff', size:14}); };
    function draw(){
      const ctx = c.ctx; D.clear(c, '#FFFBEB'); let poles;
      if (mode === 'one'){ poles = [{x:125, y:121, q:1}, {x:235, y:121, q:-1}]; }
      else if (mode === 'att'){ poles = [{x:40, y:121, q:1}, {x:150, y:121, q:-1}, {x:210, y:121, q:1}, {x:320, y:121, q:-1}]; }
      else poles = [{x:40, y:121, q:-1}, {x:150, y:121, q:1}, {x:210, y:121, q:1}, {x:320, y:121, q:-1}];
      const B = fieldLines(ctx, poles, c.w, c.h, '#94A3B8');
      if (mode === 'one') mag(115, 130, false); else if (mode === 'att'){ mag(30, 130, false); mag(200, 130, false); } else { mag(30, 130, true); mag(200, 130, false); }
      const [bx, by] = B(...cp), a = Math.atan2(by, bx);
      D.circle(ctx, cp[0], cp[1], 20, '#fff', '#334155', 2.5);
      D.line(ctx, [[cp[0], cp[1]], [cp[0] + Math.cos(a) * 16, cp[1] + Math.sin(a) * 16]], '#DC2626', 4); D.line(ctx, [[cp[0], cp[1]], [cp[0] - Math.cos(a) * 16, cp[1] - Math.sin(a) * 16]], '#64748B', 4);
      out.innerHTML = `Field lines go <b>N → S</b> outside the magnet and never cross. ${mode === 'att' ? 'Unlike poles (N–S) <b>attract</b> — lines join across the gap.' : mode === 'rep' ? 'Like poles (N–N) <b>repel</b> — lines push away, leaving a neutral point.' : 'Lines are crowded near the poles → the field is strongest there.'}<br><small>🧭 Drag the compass — its 🔴 red end points along the field.</small>`;
    }
    draw();
  }});

LAB.sim({id:'charges', title:'Electric field of charges', badge:'🧪 Field simulation', rule:{cls:[12, 12], subj:['Physics'], re:/Electric Charges|Electrostatic/},
  intro:"Drag the charges. Field lines start on positive charges and end on negative charges. Coulomb's force falls with the square of distance.",
  build(el, L){
    const Q = [{x:120, y:120, q:1}, {x:240, y:120, q:-1}]; let g = null;
    const c = L.canvas(360, 240), out = L.out(), row = L.add('<div class="row"></div>');
    L.btn(row, 'Flip charge 1 (±)', () => { Q[0].q *= -1; draw(); }); L.btn(row, 'Flip charge 2 (±)', () => { Q[1].q *= -1; draw(); });
    c.drag((x, y) => { g = Q.reduce((a, b) => Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b); g.x = x; g.y = y; draw(); }, (x, y) => { g.x = clamp(x, 10, 350); g.y = clamp(y, 10, 230); draw(); });
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); fieldLines(ctx, Q, c.w, c.h, '#A5B4FC');
      Q.forEach(p => { D.circle(ctx, p.x, p.y, 14, p.q > 0 ? '#DC2626' : '#2563EB', '#fff', 3); D.text(ctx, p.q > 0 ? '+' : '−', p.x, p.y + 1, {color:'#fff', size:18}); });
      const r = Math.hypot(Q[0].x - Q[1].x, Q[0].y - Q[1].y) / 40, like = Q[0].q * Q[1].q > 0;
      out.innerHTML = `${like ? '⬅ ➡ Like charges <b>repel</b>' : '➡ ⬅ Unlike charges <b>attract</b>'} · distance r = ${fmt(r)} units · F ∝ q₁q₂/r² = <b>${fmt(1 / (r * r), 3)}</b> units<br><small>Double the distance → force becomes ¼.</small>`;
    }
    draw();
  }});

LAB.sim({id:'induction', title:'Move the magnet, make a current', badge:'🧪 Induction simulation', rule:{cls:[10, 12], subj:['Science', 'Physics'], re:/Induction|Magnetic Effects|Alternating/},
  intro:'Drag the magnet into the coil and out again. Current flows only while the magnetic field through the coil is changing.',
  build(el, L){
    let mx = 60, vx = 0, prevF = 0, needle = 0, auto = false, t = 0;
    const c = L.canvas(360, 220), out = L.out();
    L.btn(L.add('<div class="row"></div>'), '🔁 Auto push–pull (AC generator idea)', () => auto = !auto);
    c.drag((x) => { auto = false; mx = clamp(x - 40, 0, 270); }, (x) => { mx = clamp(x - 40, 0, 270); });
    L.loop((dt) => {
      if (auto){ t += dt; mx = 135 + 110 * Math.sin(t * 3); }
      const ctx = c.ctx; D.clear(c, '#fff');
      const dist = Math.abs(mx + 40 - 250), F = 1 / (1 + Math.pow(dist / 45, 2)), emf = (F - prevF) / Math.max(dt, 1e-3); prevF = F;
      needle += (clamp(-emf * 1.5, -1, 1) - needle) * .3;
      for (let k = 0; k < 7; k++){ ctx.strokeStyle = '#B45309'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(220 + k * 10, 80, 8, 36, 0, 0, TAU); ctx.stroke(); }
      D.line(ctx, [[220, 116], [220, 170], [170, 170]], '#B45309', 3); D.line(ctx, [[280, 116], [280, 170], [230, 170]], '#B45309', 3);
      D.circle(ctx, 200, 180, 30, '#F8FAFC', '#334155', 2.5); D.text(ctx, 'G', 200, 198, {size:11, color:'#64748B'});
      D.line(ctx, [[200, 190], [200 + Math.sin(needle) * 24, 190 - Math.cos(needle) * 24]], '#DC2626', 3);
      ctx.fillStyle = '#DC2626'; ctx.fillRect(mx, 68, 40, 24); ctx.fillStyle = '#2563EB'; ctx.fillRect(mx + 40, 68, 40, 24);
      D.text(ctx, 'S', mx + 20, 81, {color:'#fff'}); D.text(ctx, 'N', mx + 60, 81, {color:'#fff'});
      D.text(ctx, '👆 drag the magnet', 70, 130, {size:11, color:'#94A3B8'});
      if (Math.abs(needle) > .08) D.text(ctx, '💡', 320, 180, {size:26 * Math.min(1, Math.abs(needle) * 1.5) + 4});
      out.innerHTML = `Galvanometer: <b>${Math.abs(needle) < .05 ? '0 — no change, no current' : needle > 0 ? '➡ deflects right' : '⬅ deflects left'}</b><br><small>Faraday: induced emf = − rate of change of flux. Faster motion → bigger current. Lenz: the current opposes the change, so the direction flips when you pull out.</small>`;
    });
  }});

/* =====================================================================
   LIGHT
   ===================================================================== */
LAB.sim({id:'shadow', title:'Torch & shadow', badge:'🧪 Light simulation', rule:{cls:[6, 7], subj:['Science'], re:/Light|Shadow/},
  intro:'Move the torch. Closer to the object makes a bigger shadow. Light travels in straight lines.',
  build(el, L){
    let tx = 80, mat = 'opaque';
    const c = L.canvas(360, 210), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Torch position', 20, 160, 1, tx, v => { tx = v; draw(); });
    L.seg(L.add('<div></div>'), [['opaque', '🧱 Opaque'], ['trans', '🧻 Translucent'], ['clear', '🪟 Transparent']], 'opaque', v => { mat = v; draw(); });
    function draw(){
      const ctx = c.ctx; D.clear(c, '#1E293B'); const oy = 105, ox = 210, r = 20, sx = 335;
      const k = (sx - tx) / (ox - tx), sh = r * k;
      ctx.fillStyle = 'rgba(253,224,71,.25)'; ctx.beginPath(); ctx.moveTo(tx, oy); ctx.lineTo(sx, oy - 120); ctx.lineTo(sx, oy + 120); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#F8FAFC'; ctx.fillRect(sx, 5, 14, 200);
      if (mat !== 'clear'){ ctx.fillStyle = mat === 'opaque' ? '#0F172A' : 'rgba(15,23,42,.45)'; ctx.fillRect(sx, oy - sh, 14, 2 * sh); }
      D.line(ctx, [[tx, oy], [sx, oy - sh]], '#FDE047', 1.5, [5, 4]); D.line(ctx, [[tx, oy], [sx, oy + sh]], '#FDE047', 1.5, [5, 4]);
      D.circle(ctx, ox, oy, r, mat === 'opaque' ? '#F97316' : mat === 'trans' ? 'rgba(249,115,22,.5)' : 'rgba(186,230,253,.35)', '#fff', 2);
      D.text(ctx, '🔦', tx - 14, oy, {size:26});
      D.text(ctx, 'screen', sx + 7, 200, {size:10, color:'#CBD5E1'});
      out.innerHTML = mat === 'clear' ? '🪟 Transparent objects let light pass — <b>no shadow</b>.' : `Shadow height ≈ <b>${fmt(2 * sh, 0)}</b> (object ${2 * r}) · ${tx > 120 ? 'Torch close → <b>big</b> shadow' : 'Torch far → <b>smaller</b> shadow'}<br><small>${mat === 'trans' ? 'Translucent objects make a faint shadow. ' : ''}Shadow forms because light travels in straight lines and cannot bend around the object.</small>`;
    }
    draw();
  }});

LAB.sim({id:'optics', title:'Ray diagram lab', badge:'🧪 Optics simulation', rule:{cls:[7, 12], subj:['Science', 'Physics'], re:/Mirrors and Lenses|Reflection and Refraction|Ray Optics|Shadows and Reflections/},
  intro:'Move the object. Two special rays find the image. Watch where the image forms and whether it is real or virtual, upright or inverted.',
  build(el, L){
    let d = 35, f = 15, kind = 'convex';
    const c = L.canvas(380, 240), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), [['convex', '🔍 Convex lens'], ['concave', 'Concave lens'], ['cmirror', 'Concave mirror'], ['vmirror', 'Convex mirror'], ...(L.cls <= 8 ? [['plane', 'Plane mirror']] : [])], 'convex', v => { kind = v; draw(); });
    L.slider(ctl, 'Object distance (cm)', 4, 70, 1, d, v => { d = v; draw(); });
    L.slider(ctl, 'Focal length (cm)', 6, 30, 1, f, v => { f = v; draw(); });
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); const x0 = 200, ay = 130, k = 2.4, h = 34;
      const lens = kind === 'convex' || kind === 'concave', mirror = !lens;
      const F = kind === 'convex' ? f : kind === 'concave' ? -f : kind === 'cmirror' ? -f : kind === 'vmirror' ? f : Infinity;
      const u = -d; let v, m;
      if (lens){ const inv = 1 / F + 1 / u; v = Math.abs(inv) < 1e-9 ? Infinity : 1 / inv; m = v / u; }
      else if (kind === 'plane'){ v = d; m = 1; }
      else { const inv = 1 / F - 1 / u; v = Math.abs(inv) < 1e-9 ? Infinity : 1 / inv; m = -v / u; }
      D.line(ctx, [[0, ay], [c.w, ay]], '#94A3B8', 1.5, [6, 4]);
      if (kind !== 'plane') [-2, -1, 1, 2].forEach(n => { const x = x0 + n * f * k; if (x > 0 && x < c.w){ D.circle(ctx, x, ay, 3, '#64748B'); D.text(ctx, (Math.abs(n) === 2 ? '2F' : 'F'), x, ay + 13, {size:10, color:'#64748B'}); } });
      ctx.save(); ctx.strokeStyle = '#0EA5E9'; ctx.fillStyle = '#BAE6FD88'; ctx.lineWidth = 2.5; ctx.beginPath();
      if (kind === 'convex'){ ctx.ellipse(x0, ay, 9, 92, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
      else if (kind === 'concave'){ ctx.moveTo(x0 - 12, ay - 92); ctx.quadraticCurveTo(x0 - 2, ay, x0 - 12, ay + 92); ctx.lineTo(x0 + 12, ay + 92); ctx.quadraticCurveTo(x0 + 2, ay, x0 + 12, ay - 92); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      else { ctx.strokeStyle = '#475569'; ctx.lineWidth = 5; ctx.moveTo(x0 + (kind === 'cmirror' ? 14 : kind === 'vmirror' ? -14 : 0), ay - 92); ctx.quadraticCurveTo(x0 + (kind === 'cmirror' ? -14 : kind === 'vmirror' ? 14 : 0), ay, x0 + (kind === 'cmirror' ? 14 : kind === 'vmirror' ? -14 : 0), ay + 92); ctx.stroke(); }
      ctx.restore();
      const ox = x0 - d * k, tip = [ox, ay - h];
      D.arrow(ctx, ox, ay, ox, ay - h, '#16A34A', 4, 10);
      const ix = kind === 'plane' ? x0 + d * k : x0 + v * k, ih = m * h, itip = [ix, ay - ih];
      const real = isFinite(v) && (lens ? v > 0 : kind !== 'plane' && v < 0);
      const ray = (H, col) => {
        D.line(ctx, [tip, H], col, 2);
        if (!isFinite(v)){ let dc = lens ? [x0 - tip[0], ay - tip[1]] : [tip[0] - x0, ay - tip[1]]; const l = Math.hypot(...dc); dc = [dc[0] / l, dc[1] / l]; D.line(ctx, [H, [H[0] + dc[0] * 500, H[1] + dc[1] * 500]], col, 2); return; }
        const dx = itip[0] - H[0], dy = itip[1] - H[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
        if (real) D.line(ctx, [H, [H[0] + ux * 500, H[1] + uy * 500]], col, 2);
        else { D.line(ctx, [H, [H[0] - ux * 500, H[1] - uy * 500]], col, 2); D.line(ctx, [H, itip], col, 1.5, [5, 4]); }
      };
      ray([x0, ay - h], '#F59E0B'); ray([x0, ay], '#EC4899');
      if (isFinite(v) && Math.abs(ih) < 400) { ctx.save(); if (!real) ctx.setLineDash([5, 4]); D.arrow(ctx, ix, ay, ix, ay - ih, real ? '#DC2626' : '#A855F7', 4, 10); ctx.restore(); }
      const nature = !isFinite(v) ? 'Image at <b>infinity</b> (rays come out parallel)' : `${real ? '<b>Real</b> & ' : '<b>Virtual</b> & '}${m < 0 ? '<b>inverted</b>' : '<b>upright</b>'} · ${Math.abs(m) > 1.02 ? 'magnified' : Math.abs(m) < .98 ? 'diminished' : 'same size'}`;
      out.innerHTML = `${kind === 'plane' ? 'Image is as far behind the mirror as the object is in front.' : `u = −${d} cm · f = ${F > 0 ? '+' : ''}${F} cm · v = <b>${isFinite(v) ? fmt(v, 1) + ' cm' : '∞'}</b> · m = <b>${isFinite(v) ? fmt(m, 2) : '∞'}</b>`}<br>${nature}<br><small>${lens ? 'Lens formula 1/v − 1/u = 1/f' : kind === 'plane' ? 'Angle of incidence = angle of reflection' : 'Mirror formula 1/v + 1/u = 1/f'} · 🟧 parallel ray · 🩷 ray through the centre/pole${!real && isFinite(v) ? ' · dashed = traced back' : ''}</small>`;
    }
    draw();
  }});

LAB.sim({id:'prism', title:'Prism & rainbow', badge:'🧪 Light simulation', rule:{cls:[10, 12], subj:['Science', 'Physics'], re:/Colourful|Ray Optics|Wave Optics|Refraction/},
  intro:'White light bends as it enters glass. Violet bends the most and red the least, so white light spreads into a spectrum.',
  build(el, L){
    let ang = 40, white = true;
    const c = L.canvas(360, 230), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Angle of incidence', 15, 75, 1, ang, v => { ang = v; draw(); });
    L.seg(L.add('<div></div>'), [['w', '⚪ White light'], ['r', '🔴 Red only']], 'w', v => { white = v === 'w'; draw(); });
    const A = [180, 30], B = [80, 200], C = [280, 200];
    const COLS = [['#EF4444', 1.50], ['#F97316', 1.515], ['#FACC15', 1.53], ['#22C55E', 1.545], ['#3B82F6', 1.565], ['#4F46E5', 1.585], ['#8B5CF6', 1.61]];
    const hit = (p, d, a, b) => { const ex = b[0] - a[0], ey = b[1] - a[1], den = d[0] * ey - d[1] * ex; if (Math.abs(den) < 1e-9) return null; const t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / den, s = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / den; return t > 1e-6 && s >= 0 && s <= 1 ? [p[0] + d[0] * t, p[1] + d[1] * t] : null; };
    const nrm = (a, b, inside) => { let n = [b[1] - a[1], -(b[0] - a[0])]; const l = Math.hypot(...n); n = [n[0] / l, n[1] / l]; const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], cen = [180, 143]; if ((cen[0] - mid[0]) * n[0] + (cen[1] - mid[1]) * n[1] > 0 === inside) return n; return [-n[0], -n[1]]; };
    const refr = (d, n, eta) => { const ci = -(d[0] * n[0] + d[1] * n[1]), k = 1 - eta * eta * (1 - ci * ci); if (k < 0) return null; const t = [eta * d[0] + (eta * ci - Math.sqrt(k)) * n[0], eta * d[1] + (eta * ci - Math.sqrt(k)) * n[1]]; const l = Math.hypot(...t); return [t[0] / l, t[1] / l]; };
    function draw(){
      const ctx = c.ctx; D.clear(c, '#0F172A');
      ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.lineTo(...C); ctx.closePath(); ctx.fillStyle = 'rgba(186,230,253,.25)'; ctx.fill(); ctx.strokeStyle = '#BAE6FD'; ctx.lineWidth = 2; ctx.stroke();
      const P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], nOut = nrm(A, B, false);
      const a = rad(ang), base = Math.atan2(-nOut[1], -nOut[0]);
      const dIn = [Math.cos(base + a), Math.sin(base + a)], start = [P[0] - dIn[0] * 160, P[1] - dIn[1] * 160];
      D.line(ctx, [start, P], '#F8FAFC', 4);
      D.line(ctx, [[P[0] - nOut[0] * 30, P[1] - nOut[1] * 30], [P[0] + nOut[0] * 30, P[1] + nOut[1] * 30]], '#64748B', 1, [3, 3]);
      let tir = false;
      (white ? COLS : [COLS[0]]).forEach(([col, n]) => {
        const d1 = refr(dIn, nOut, 1 / n); if (!d1) return;
        const Q = hit(P, d1, A, C) || hit(P, d1, B, C); if (!Q) return;
        D.line(ctx, [P, Q], col, 2);
        const n2 = nrm(Q[1] > 195 ? B : A, C, true); const d2 = refr(d1, [-n2[0], -n2[1]], n);
        if (!d2){ tir = true; return; }
        D.line(ctx, [Q, [Q[0] + d2[0] * 260, Q[1] + d2[1] * 260]], col, 3);
      });
      out.innerHTML = white ? `White light splits into <b>VIBGYOR</b> — this is <b>dispersion</b>.${tir ? ' ⚠️ Some colours are totally internally reflected at this angle.' : ''}<br><small>Glass slows violet light the most (highest refractive index), so violet bends most and red least.</small>` : 'One colour only bends — it does not split. Dispersion needs a mix of colours.';
    }
    draw();
  }});

LAB.sim({id:'photoelec', title:'Photoelectric effect', badge:'🧪 Quantum simulation', rule:{cls:[12, 12], subj:['Physics'], re:/Dual Nature/},
  intro:'Shine light on a metal. Electrons come out only if each photon has enough energy. Brighter light gives more electrons, not faster ones.',
  build(el, L){
    let lam = 400, I = 60, metal = 'Na', es = [];
    const MET = {Cs:2.1, Na:2.3, Zn:4.3, Pt:5.6};
    const c = L.canvas(360, 200), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Wavelength (nm)', 200, 700, 5, lam, v => lam = v); L.slider(ctl, 'Intensity', 0, 100, 5, I, v => I = v);
    L.seg(L.add('<div></div>'), Object.keys(MET).map(k => [k, `${k} (φ ${MET[k]} eV)`]), 'Na', v => metal = v);
    const colOf = l => l < 380 ? '#A855F7' : l < 450 ? '#6366F1' : l < 495 ? '#3B82F6' : l < 570 ? '#22C55E' : l < 590 ? '#FACC15' : l < 620 ? '#F97316' : '#EF4444';
    L.loop(dt => {
      const E = 1240 / lam, ke = E - MET[metal], ctx = c.ctx; D.clear(c, '#0F172A');
      ctx.fillStyle = '#94A3B8'; ctx.fillRect(30, 40, 22, 130); D.text(ctx, metal, 41, 185, {color:'#CBD5E1', size:12});
      ctx.fillStyle = colOf(lam) + Math.round(I * 2.2).toString(16).padStart(2, '0'); ctx.beginPath(); ctx.moveTo(200, 0); ctx.lineTo(260, 0); ctx.lineTo(52, 150); ctx.lineTo(52, 60); ctx.closePath(); ctx.fill();
      if (ke > 0 && Math.random() < I / 100 * dt * 25) es.push({x:54, y:60 + Math.random() * 90, v:60 + Math.sqrt(ke) * 90});
      es = es.filter(e => (e.x += e.v * dt) < 370); es.forEach(e => D.circle(ctx, e.x, e.y, 3.5, '#38BDF8'));
      out.innerHTML = `Photon energy E = hc/λ = 1240/${lam} = <b>${fmt(E)} eV</b> · work function φ = <b>${MET[metal]} eV</b><br>${ke > 0 ? `✅ Electrons emitted · max KE = E − φ = <b>${fmt(ke)} eV</b> · ${I ? `more intensity → more electrons (current)` : 'no light, no electrons'}` : `❌ No emission — below threshold frequency, however bright the light!`}`;
    });
  }});

/* =====================================================================
   MATTER & CHEMISTRY
   ===================================================================== */
LAB.sim({id:'ph', title:'pH & indicator lab', badge:'🧪 Virtual chemistry lab', rule:{cls:[7, 10], subj:['Science'], re:/Acid|Acidic|Substances/},
  intro:'Pick a substance and an indicator. Acids have pH below 7, bases above 7. Add drops of the opposite to neutralise it.',
  build(el, L){
    const SUB = [['🍋', 'Lemon juice', 2.2], ['🧴', 'Vinegar', 2.9], ['🥤', 'Soda water', 3.5], ['🍅', 'Tomato juice', 4.3], ['🥛', 'Milk', 6.6], ['💧', 'Pure water', 7], ['🧂', 'Salt solution', 7], ['🩸', 'Blood', 7.4], ['🧁', 'Baking soda', 8.4], ['🧼', 'Soap water', 10], ['💊', 'Antacid (milk of magnesia)', 10.5], ['🫗', 'Lime water', 12.4], ['⚠️', 'Drain cleaner (NaOH)', 13.5]];
    let pick = 0, ind = 'uni', drops = 0;
    const IND = {uni:'🌈 Universal', litmus:'📜 Litmus', turmeric:'🟡 Turmeric', rose:'🌺 China rose', php:'⚗️ Phenolphthalein'};
    const pane = L.add('<div class="grid-btns" style="grid-template-columns:repeat(auto-fill,minmax(46px,1fr))"></div>');
    SUB.forEach((s, i) => L.btn(pane, s[0], () => { pick = i; drops = 0; sd.set(0); draw(); }).title = s[1]);
    L.seg(L.add('<div></div>'), Object.entries(IND).filter(([k]) => L.cls >= 10 || k !== 'php').filter(([k]) => L.cls <= 7 || (k !== 'rose' && k !== 'turmeric')).map(([k, v]) => [k, v]), 'uni', v => { ind = v; draw(); });
    const sd = L.slider(L.controls(), '💧 Drops to neutralise', 0, 20, 1, 0, v => { drops = v; draw(); });
    const c = L.canvas(360, 200), out = L.out();
    const UNI = ['#B91C1C', '#DC2626', '#EA580C', '#F97316', '#F59E0B', '#FACC15', '#A3E635', '#22C55E', '#14B8A6', '#0EA5E9', '#2563EB', '#4338CA', '#6D28D9', '#7E22CE', '#581C87'];
    const colour = p => ind === 'uni' ? UNI[clamp(Math.round(p), 0, 14)] : ind === 'litmus' ? (p < 7 ? '#DC2626' : p > 7 ? '#2563EB' : '#A78BFA') : ind === 'turmeric' ? (p > 7.5 ? '#B91C1C' : '#FACC15') : ind === 'rose' ? (p < 7 ? '#DB2777' : p > 7 ? '#16A34A' : '#F9A8D4') : (p > 8.3 ? '#EC4899' : '#F1F5F9');
    function phNow(){
      const p0 = SUB[pick][2]; if (p0 === 7 || !drops) return p0;
      const acid = p0 < 7, a = acid ? Math.pow(10, -p0) : Math.pow(10, -(14 - p0)), net = a - drops * a / 10;
      if (Math.abs(net) < a * 1e-3) return 7;
      return net > 0 ? (acid ? -Math.log10(net) : 14 + Math.log10(net)) : (acid ? 14 + Math.log10(-net) : -Math.log10(-net));
    }
    function draw(){
      const s = SUB[pick], p = clamp(phNow(), 0, 14), ctx = c.ctx; D.clear(c, '#fff');
      ctx.fillStyle = colour(p); ctx.globalAlpha = .85; ctx.fillRect(40, 70, 90, 100); ctx.globalAlpha = 1;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(34, 30); ctx.lineTo(40, 30); ctx.lineTo(40, 170); ctx.lineTo(130, 170); ctx.lineTo(130, 30); ctx.lineTo(136, 30); ctx.stroke();
      D.text(ctx, s[0], 85, 50, {size:26});
      for (let i = 0; i <= 14; i++){ ctx.fillStyle = UNI[i]; ctx.fillRect(160 + i * 13, 90, 13, 26); D.text(ctx, String(i), 166 + i * 13, 124, {size:9}); }
      const mx = 160 + p / 14 * 195; D.arrow(ctx, mx, 70, mx, 88, '#1E293B', 2.5, 9); D.text(ctx, 'pH ' + fmt(p, 1), mx, 60, {size:13});
      D.text(ctx, '⬅ acidic', 190, 150, {size:11, color:'#DC2626'}); D.text(ctx, 'neutral', 257, 150, {size:11, color:'#16A34A'}); D.text(ctx, 'basic ➡', 325, 150, {size:11, color:'#2563EB'});
      const kind = p < 6.9 ? `<b style="color:#DC2626">Acidic</b>${p < 3 ? ' (strong)' : ' (weak)'}` : p > 7.1 ? `<b style="color:#2563EB">Basic</b>${p > 11 ? ' (strong)' : ' (weak)'}` : '<b style="color:#16A34A">Neutral</b>';
      const txt = {uni:'shows the exact pH colour', litmus:p < 7 ? 'blue litmus turns red' : p > 7 ? 'red litmus turns blue' : 'no change', turmeric:p > 7.5 ? 'turns red (base!)' : 'stays yellow', rose:p < 7 ? 'turns dark pink' : p > 7 ? 'turns green' : 'no change', php:p > 8.3 ? 'turns pink' : 'stays colourless'}[ind];
      out.innerHTML = `${s[0]} <b>${s[1]}</b> → ${kind} · ${IND[ind]}: ${txt}${drops ? `<br>💧 ${drops} drops of ${s[2] < 7 ? 'base' : 'acid'} added → ${Math.abs(p - 7) < .15 ? '<b>Neutralised!</b> Acid + base → salt + water' : 'keep going…'}` : ''}`;
    }
    draw();
  }});

LAB.sim({id:'particles', title:'Particles & states of matter', badge:'🧪 Particle simulation', rule:{cls:[5, 11], subj:SCI, re:/States of Water|Particulate|Solids, Liquids|Kinetic Theory|Matter|Temperature and its|Thermal Properties/},
  intro:'Heat the substance. Particles in a solid vibrate in place, in a liquid they slide past each other, and in a gas they fly apart.',
  build(el, L){
    let T = -20; const N = 42; const ps = [];
    for (let i = 0; i < N; i++) ps.push({x:0, y:0, vx:(Math.random() - .5) * 60, vy:(Math.random() - .5) * 60, gx:110 + (i % 7) * 20, gy:200 - (i / 7 | 0) * 20});
    ps.forEach(p => { p.x = p.gx; p.y = p.gy; });
    const c = L.canvas(340, 230), ctl = L.controls(), out = L.out();
    L.slider(ctl, '🔥 Temperature (°C)', -40, 160, 1, T, v => T = v, v => v + '°C');
    L.loop(dt => {
      const st = T < 0 ? 'solid' : T < 100 ? 'liquid' : 'gas', ctx = c.ctx; D.clear(c, '#fff');
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.strokeRect(20, 10, 300, 210);
      const sp = st === 'gas' ? 140 + T : 30 + T * .9, top = st === 'gas' ? 14 : 70;
      ps.forEach(p => {
        if (st === 'solid'){ const j = 1 + (T + 40) / 14; p.x += (p.gx - p.x) * .2 + (Math.random() - .5) * j; p.y += (p.gy - p.y) * .2 + (Math.random() - .5) * j; return; }
        const s = Math.hypot(p.vx, p.vy) || 1; p.vx = p.vx / s * sp; p.vy = p.vy / s * sp;
        if (st === 'liquid') p.vy += 60 * dt * 10;
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < 30){ p.x = 30; p.vx = Math.abs(p.vx); } if (p.x > 310){ p.x = 310; p.vx = -Math.abs(p.vx); }
        if (p.y > 210){ p.y = 210; p.vy = -Math.abs(p.vy); } if (p.y < top){ p.y = top; p.vy = Math.abs(p.vy); }
      });
      ps.forEach(p => D.circle(ctx, p.x, p.y, 8, st === 'solid' ? '#60A5FA' : st === 'liquid' ? '#3B82F6' : '#93C5FD', '#1E3A8A', 1.5));
      D.text(ctx, st === 'solid' ? '🧊 SOLID (ice)' : st === 'liquid' ? '💧 LIQUID (water)' : '♨️ GAS (steam)', 170, 26, {size:14, color:'#1E293B'});
    });
    const upd = () => { const st = T < 0 ? 0 : T < 100 ? 1 : 2; out.innerHTML = [
      '<b>Solid</b>: particles packed tightly, held by strong forces, only <b>vibrate</b> in place → fixed shape & volume.',
      '<b>Liquid</b>: particles close but <b>slide past</b> each other → fixed volume, takes the shape of the container.',
      '<b>Gas</b>: particles far apart, <b>move fast</b> in all directions → fills the whole container, easy to compress.'][st] + `<br><small>Water melts at 0°C and boils at 100°C. Heating gives particles more kinetic energy.${L.cls >= 11 ? ' Average KE ∝ absolute temperature T (K) = ' + (T + 273) + ' K.' : ''}</small>`; };
    ctl.addEventListener('input', upd); setTimeout(upd, 20);
  }});

LAB.sim({id:'gas', title:'Gas in a cylinder', badge:'🧪 Gas-law simulation', rule:{cls:[8, 12], subj:['Science', 'Physics', 'Chemistry'], re:/Kinetic Theory|Thermodynamics|Pressure, Winds|Mechanical Properties of Fluids|States of Matter/},
  intro:'Push the piston to shrink the volume, or heat the gas. Watch the particles hit the walls harder and more often: that is pressure.',
  build(el, L){
    let V = 100, T = 300, hits = 0, Pm = 0, tAcc = 0;
    const N = 36, ps = Array.from({length:N}, () => ({x:40 + Math.random() * 200, y:30 + Math.random() * 160, a:Math.random() * TAU}));
    const c = L.canvas(360, 220), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Volume (%)', 35, 100, 1, V, v => V = v); L.slider(ctl, 'Temperature (K)', 100, 600, 10, T, v => T = v);
    L.loop(dt => {
      const ctx = c.ctx; D.clear(c, '#fff'); const right = 30 + 3 * V, sp = 9 * Math.sqrt(T);
      ctx.fillStyle = '#E2E8F0'; ctx.fillRect(right, 20, 340 - right, 180); ctx.fillStyle = '#475569'; ctx.fillRect(right, 20, 10, 180);
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 3; ctx.strokeRect(26, 20, 330, 180);
      ps.forEach(p => { p.x += Math.cos(p.a) * sp * dt; p.y += Math.sin(p.a) * sp * dt;
        if (p.x < 32){ p.x = 32; p.a = Math.PI - p.a; hits++; } if (p.x > right - 6){ p.x = right - 6; p.a = Math.PI - p.a; hits++; }
        if (p.y < 26){ p.y = 26; p.a = -p.a; hits++; } if (p.y > 194){ p.y = 194; p.a = -p.a; hits++; }
        D.circle(ctx, p.x, p.y, 5, `hsl(${clamp(240 - (T - 100) / 2, 0, 240)},80%,55%)`); });
      tAcc += dt; if (tAcc > .5){ Pm = Pm * .5 + hits / tAcc * .5 * Math.sqrt(T / 300) ; hits = 0; tAcc = 0; }
      const P = (T / 300) * (100 / V);
      D.text(ctx, `P ≈ ${fmt(P, 2)} atm`, 190, 12, {size:12});
      out.innerHTML = `Pressure ≈ <b>${fmt(P, 2)} atm</b> (V = ${V}%, T = ${T} K)<br><small>Boyle: at fixed T, P × V stays constant (halve V → double P). Charles: at fixed P, V ∝ T. Together: <span class="eq">PV = nRT</span></small>`;
    });
  }});

const ELEM = ['', 'H Hydrogen', 'He Helium', 'Li Lithium', 'Be Beryllium', 'B Boron', 'C Carbon', 'N Nitrogen', 'O Oxygen', 'F Fluorine', 'Ne Neon', 'Na Sodium', 'Mg Magnesium', 'Al Aluminium', 'Si Silicon', 'P Phosphorus', 'S Sulphur', 'Cl Chlorine', 'Ar Argon', 'K Potassium', 'Ca Calcium'];
const MASS = [0, 1, 4, 7, 9, 11, 12, 14, 16, 19, 20, 23, 24, 27, 28, 31, 32, 35, 40, 39, 40];
LAB.sim({id:'atom', title:'Build an atom', badge:'🧪 Atom builder', rule:{cls:[8, 12], subj:['Science', 'Chemistry', 'Physics'], re:/Atom|Elements, Compounds|Periodicity/},
  intro:'Add protons, neutrons and electrons. Protons decide the element. Electrons fill shells of 2, 8, 8.',
  build(el, L){
    let p = 6, n = 6, e = 6, t = 0;
    const c = L.canvas(340, 260), row = L.add('<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px"></div>'), out = L.out();
    [['p', '🔴 Protons'], ['n', '⚪ Neutrons'], ['e', '🔵 Electrons']].forEach(([k, lbl]) => { const col = document.createElement('div'); col.style.cssText = 'display:flex;flex-direction:column;gap:3px;text-align:center;font-size:13px'; col.innerHTML = lbl;
      const r = document.createElement('div'); r.className = 'row'; r.style.justifyContent = 'center';
      L.btn(r, '－', () => { if (k === 'p' && p > 1) p--; if (k === 'n' && n > 0) n--; if (k === 'e' && e > 0) e--; upd(); }); L.btn(r, '＋', () => { if (k === 'p' && p < 20) p++; if (k === 'n' && n < 24) n++; if (k === 'e' && e < 20) e++; upd(); });
      col.appendChild(r); row.appendChild(col); });
    const shells = x => { const s = []; [2, 8, 8, 2].forEach(cap => { if (x > 0){ s.push(Math.min(cap, x)); x -= cap; } }); return s; };
    L.loop(dt => {
      t += dt; const ctx = c.ctx; D.clear(c, '#0F172A'); const cx = 170, cy = 130;
      const sh = shells(e);
      sh.forEach((k, i) => { const r = 42 + i * 26; D.circle(ctx, cx, cy, r, null, '#334155', 1.5); for (let j = 0; j < k; j++){ const a = t * (1.2 - i * .2) + j * TAU / k; D.circle(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5, '#38BDF8'); } });
      const tot = p + n; for (let i = 0; i < tot; i++){ const a = i * 2.4, r = 3.2 * Math.sqrt(i); D.circle(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5, (i * 7 % tot) < p ? '#EF4444' : '#CBD5E1', '#0F172A', 1); }
    });
    function upd(){
      const [sym, name] = ELEM[p].split(' '), A = p + n, ch = p - e, common = MASS[p] - p, sh = shells(e);
      const val = ch === 0 ? (sh[sh.length - 1] <= 4 ? sh[sh.length - 1] : 8 - sh[sh.length - 1]) : null;
      out.innerHTML = `<span class="big">${sym}</span> <b>${name}</b> · atomic number Z = <b>${p}</b> · mass number A = <b>${A}</b> · <sup>${A}</sup><sub>${p}</sub>${sym}${ch ? `<sup>${Math.abs(ch) > 1 ? Math.abs(ch) : ''}${ch > 0 ? '+' : '−'}</sup>` : ''}<br>
        Shells (K, L, M, N): <b>${sh.join(', ') || '—'}</b> · ${ch === 0 ? `neutral atom · valency <b>${p === 2 || p === 10 || p === 18 ? 0 : val}</b>` : ch > 0 ? `<b>cation</b> (lost ${ch} e⁻)` : `<b>anion</b> (gained ${-ch} e⁻)`}<br>
        <small>${n === common ? 'Most common form of this element.' : `Isotope! The common ${name} has ${common} neutrons — same element, different mass.`}</small>`;
    }
    upd();
  }});

const MOLS = (() => {
  const t = 1.09 / Math.sqrt(3), hx = (r, n, y, off=0) => Array.from({length:n}, (_, i) => [r * Math.cos(off + i * TAU / n), y, r * Math.sin(off + i * TAU / n)]);
  const benz = hx(1.39, 6, 0), benzH = hx(2.48, 6, 0);
  return {
    H2O:{n:'Water H₂O', shape:'Bent · 104.5°', bond:'Covalent (polar)', a:[['O', 0, 0, 0], ['H', .76, -.59, 0], ['H', -.76, -.59, 0]], b:[[0, 1, 1], [0, 2, 1]]},
    CO2:{n:'Carbon dioxide CO₂', shape:'Linear · 180°', bond:'Covalent double bonds', a:[['C', 0, 0, 0], ['O', 1.16, 0, 0], ['O', -1.16, 0, 0]], b:[[0, 1, 2], [0, 2, 2]]},
    CH4:{n:'Methane CH₄', shape:'Tetrahedral · 109.5°', bond:'Covalent single bonds', a:[['C', 0, 0, 0], ['H', t, t, t], ['H', t, -t, -t], ['H', -t, t, -t], ['H', -t, -t, t]], b:[[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]},
    NH3:{n:'Ammonia NH₃', shape:'Trigonal pyramidal · 107°', bond:'Covalent + lone pair', a:[['N', 0, .12, 0], ...hx(.94, 3, -.27).map(p => ['H', ...p])], b:[[0, 1, 1], [0, 2, 1], [0, 3, 1]]},
    C2H4:{n:'Ethene C₂H₄', shape:'Planar · 120°', bond:'C=C double bond (unsaturated)', a:[['C', .67, 0, 0], ['C', -.67, 0, 0], ['H', 1.23, .92, 0], ['H', 1.23, -.92, 0], ['H', -1.23, .92, 0], ['H', -1.23, -.92, 0]], b:[[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]]},
    C2H2:{n:'Ethyne C₂H₂', shape:'Linear · 180°', bond:'C≡C triple bond', a:[['C', .6, 0, 0], ['C', -.6, 0, 0], ['H', 1.66, 0, 0], ['H', -1.66, 0, 0]], b:[[0, 1, 3], [0, 2, 1], [1, 3, 1]]},
    C6H6:{n:'Benzene C₆H₆', shape:'Flat hexagon · 120°', bond:'Aromatic ring (alternate double bonds)', a:[...benz.map(p => ['C', ...p]), ...benzH.map(p => ['H', ...p])], b:[...benz.map((_, i) => [i, (i + 1) % 6, i % 2 ? 1 : 2]), ...benz.map((_, i) => [i, i + 6, 1])]},
    C2H5OH:{n:'Ethanol C₂H₅OH', shape:'Tetrahedral carbons', bond:'–OH functional group (alcohol)', a:[['C', -1.2, 0, 0], ['C', .3, 0, 0], ['O', .8, 1.3, 0], ['H', 1.75, 1.3, 0], ['H', -1.6, 1, 0], ['H', -1.6, -.5, .9], ['H', -1.6, -.5, -.9], ['H', .7, -.5, .9], ['H', .7, -.5, -.9]], b:[[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1], [1, 7, 1], [1, 8, 1]]},
    CH3Cl:{n:'Chloromethane CH₃Cl', shape:'Tetrahedral', bond:'Polar C–Cl bond (haloalkane)', a:[['C', 0, 0, 0], ['Cl', 0, 1.78, 0], ['H', 1.03, -.36, 0], ['H', -.51, -.36, .89], ['H', -.51, -.36, -.89]], b:[[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]},
    HCHO:{n:'Methanal HCHO', shape:'Trigonal planar · 120°', bond:'C=O carbonyl group (aldehyde)', a:[['C', 0, 0, 0], ['O', 0, 1.21, 0], ['H', .94, -.54, 0], ['H', -.94, -.54, 0]], b:[[0, 1, 2], [0, 2, 1], [0, 3, 1]]},
    CH3COOH:{n:'Ethanoic acid CH₃COOH', shape:'Planar –COOH', bond:'Carboxyl group –COOH', a:[['C', -.75, 0, 0], ['C', .75, 0, 0], ['O', 1.4, 1.05, 0], ['O', 1.4, -1.1, 0], ['H', 2.35, -1.0, 0], ['H', -1.15, 1, 0], ['H', -1.15, -.5, .9], ['H', -1.15, -.5, -.9]], b:[[0, 1, 1], [1, 2, 2], [1, 3, 1], [3, 4, 1], [0, 5, 1], [0, 6, 1], [0, 7, 1]]},
    CH3NH2:{n:'Methanamine CH₃NH₂', shape:'Pyramidal N', bond:'–NH₂ amino group (amine)', a:[['C', -.73, 0, 0], ['N', .73, 0, 0], ['H', 1.1, .9, .3], ['H', 1.1, -.6, .7], ['H', -1.1, 1, 0], ['H', -1.1, -.5, .9], ['H', -1.1, -.5, -.9]], b:[[0, 1, 1], [1, 2, 1], [1, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1]]},
    NaCl:{n:'Sodium chloride NaCl', shape:'Cubic crystal lattice', bond:'Ionic (Na⁺ and Cl⁻)', a:[[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(p => [((p[0] + 1) / 2 + (p[1] + 1) / 2 + (p[2] + 1) / 2) % 2 ? 'Cl' : 'Na', ...p.map(v => v * 1.1)]), b:[[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 0, 1], [4, 5, 1], [5, 6, 1], [6, 7, 1], [7, 4, 1], [0, 4, 1], [1, 5, 1], [2, 6, 1], [3, 7, 1]]}
  };
})();
const ATOM_C = {H:['#F8FAFC', 9], C:['#334155', 14], O:['#EF4444', 14], N:['#3B82F6', 14], Na:['#A855F7', 15], Cl:['#22C55E', 18]};
LAB.sim({id:'mol3d', title:'3D molecule viewer', badge:'🧊 Interactive 3D model', rule:{cls:[9, 12], subj:['Science', 'Chemistry', 'Biology'], re:/Bonding|Carbon|Hydrocarbon|Atomic Foundations|Alcohols|Basic Concepts|Organic Chemistry|Nature of Matter|Haloalkanes|Aldehydes|Amines|Biomolecules/},
  intro:'Drag to turn the molecule. Look at its shape and bond angles: shape decides how a substance behaves.',
  build(el, L){
    let k = 'H2O';
    const c = L.canvas(340, 250), s = D.spinner(c, {speed:.6}), out = L.out();
    L.seg(L.add('<div></div>'), Object.keys(MOLS).map(x => [x, MOLS[x].n.split(' ').pop()]), 'H2O', v => { k = v; const m = MOLS[k]; out.innerHTML = `<b>${m.n}</b> · Shape: <b>${m.shape}</b> · ${m.bond}<br><small>⚪ H · ⚫ C · 🔴 O · 🔵 N · 🟣 Na · 🟢 Cl — 👆 drag to rotate</small>`; });
    L.loop(dt => {
      s.step(dt); const m = MOLS[k], ctx = c.ctx; D.clear(c, '#0F172A'); const ext = Math.max(...m.a.map(a => Math.hypot(a[1], a[2], a[3]))), sc = Math.min(80, 95 / ext), cx = 170, cy = 125;
      const P = m.a.map(a => D.rot([a[1], a[2], a[3]], s.yaw, s.pitch));
      m.b.forEach(([i, j, o]) => { const A = P[i], B = P[j]; const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * 4, ny = dx / l * 4;
        for (let q = 0; q < o; q++){ const off = (q - (o - 1) / 2); D.line(ctx, [[cx + A[0] * sc + nx * off, cy - A[1] * sc - ny * off], [cx + B[0] * sc + nx * off, cy - B[1] * sc - ny * off]], '#CBD5E1', 3.5); } });
      P.map((p, i) => [p, m.a[i][0]]).sort((a, b) => a[0][2] - b[0][2]).forEach(([p, el2]) => {
        const [col, r] = ATOM_C[el2], R = r * (1 + p[2] * .12), x = cx + p[0] * sc, y = cy - p[1] * sc;
        const g = ctx.createRadialGradient(x - R / 3, y - R / 3, 1, x, y, R); g.addColorStop(0, '#fff'); g.addColorStop(.35, col); g.addColorStop(1, D.shade(col.length === 7 ? col : '#888888', -.5));
        D.circle(ctx, x, y, R, g); if (R > 11) D.text(ctx, el2, x, y, {size:11, color:el2 === 'H' ? '#1E293B' : '#fff'});
      });
    });
  }});

/* =====================================================================
   LIFE SCIENCE
   ===================================================================== */
LAB.sim({id:'photo', title:'Photosynthesis lab', badge:'🧪 Plant simulation', rule:{cls:[3, 11], subj:['Science', 'Biology', 'EVS'], re:/Life Processes in Plants|Photosynthesis|^Life Processes$|Seeds and Plants|Plants Around Us/},
  intro:'Leaves make food using sunlight, carbon dioxide and water, and give out oxygen. The slowest ingredient limits the speed.',
  build(el, L){
    let light = 70, co2 = 50, water = 80, bubbles = [], glu = 0;
    const c = L.canvas(340, 230), ctl = L.controls(), out = L.out();
    L.slider(ctl, '☀️ Light', 0, 100, 5, light, v => light = v); L.slider(ctl, '🫧 Carbon dioxide', 0, 100, 5, co2, v => co2 = v); L.slider(ctl, '💧 Water', 0, 100, 5, water, v => water = v);
    L.loop(dt => {
      const rate = Math.min(light, co2, water) / 100, ctx = c.ctx;
      const sky = ctx.createLinearGradient(0, 0, 0, 230); sky.addColorStop(0, `rgba(125,211,252,${.3 + light / 150})`); sky.addColorStop(1, '#F0FDF4'); ctx.fillStyle = sky; ctx.fillRect(0, 0, 340, 230);
      D.circle(ctx, 40, 38, 24, `rgba(250,204,21,${.2 + light / 125})`);
      for (let k = 0; k < 6; k++) if (light > 10){ const a = rad(20 + k * 12); D.line(ctx, [[60 + Math.cos(a) * 10, 50 + Math.sin(a) * 10], [60 + Math.cos(a) * 140, 50 + Math.sin(a) * 140]], `rgba(250,204,21,${light / 160})`, 3); }
      ctx.save(); ctx.translate(200, 125); ctx.rotate(-.35); ctx.fillStyle = `hsl(130,${40 + rate * 40}%,${35 + (1 - water / 100) * 25}%)`; ctx.beginPath(); ctx.ellipse(0, 0, 95, 44, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#14532D'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-95, 0); ctx.lineTo(95, 0); ctx.stroke(); for (let k = -3; k <= 3; k++){ ctx.beginPath(); ctx.moveTo(k * 22, 0); ctx.lineTo(k * 22 + 16, -26); ctx.moveTo(k * 22, 0); ctx.lineTo(k * 22 + 16, 26); ctx.stroke(); } ctx.restore();
      if (Math.random() < rate * dt * 14) bubbles.push({x:150 + Math.random() * 120, y:110 + Math.random() * 40, r:3 + Math.random() * 4});
      bubbles = bubbles.filter(b => (b.y -= 40 * dt) > -10); bubbles.forEach(b => { D.circle(ctx, b.x, b.y, b.r, 'rgba(255,255,255,.6)', '#0EA5E9', 1.2); });
      D.text(ctx, 'O₂ ↑', 300, 30, {size:12, color:'#0369A1'}); D.text(ctx, 'CO₂ →', 50, 150, {size:12, color:'#475569'}); D.text(ctx, '💧 from roots', 110, 215, {size:11, color:'#0369A1'});
      glu += rate * dt * 5;
      const lim = rate === light / 100 ? '☀️ light' : rate === co2 / 100 ? '🫧 carbon dioxide' : '💧 water';
      out.innerHTML = `Rate of photosynthesis: <b>${Math.round(rate * 100)}%</b> · 🍬 glucose made: <b>${Math.floor(glu)}</b><br>${rate < 1 ? `Limiting factor: <b>${lim}</b> — raise it to speed up!` : 'Everything is plenty — maximum rate!'}<br><span class="eq">${L.cls >= 10 ? '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ (sunlight, chlorophyll)' : 'carbon dioxide + water → glucose + oxygen'}</span>`;
    });
  }});

LAB.sim({id:'cell3d', title:'Peel the cell', badge:'🧊 3D model · peel the layers', rule:{cls:[8, 11], subj:['Science', 'Biology'], re:/Cell|Invisible Living|Tissues/},
  intro:'Turn the cell and peel it layer by layer, from the outer covering to the nucleus. Tap a part to learn its job.',
  build(el, L){
    let kind = 'plant', peel = 0, sel = null;
    const ORG = [
      ['Nucleus', '#7C3AED', 22, [0, 0, 0], 'control centre; holds DNA'], ['Mitochondria', '#F97316', 9, [40, 22, 14], 'powerhouse; releases energy'], ['Mitochondria', '#F97316', 9, [-38, -24, 20], 'powerhouse; releases energy'],
      ['Ribosomes', '#1E293B', 3, [22, -36, -26], 'make proteins'], ['Golgi body', '#EC4899', 10, [-36, 30, -16], 'packs & ships materials'], ['Endoplasmic reticulum', '#60A5FA', 9, [34, -10, -36], 'transport network'],
      ['Lysosome', '#EF4444', 6, [-14, 44, 24], 'suicide bag; digests waste'], ['Chloroplast', '#16A34A', 11, [52, 4, -6], 'photosynthesis (plants only)', 'plant'], ['Chloroplast', '#16A34A', 11, [-48, -6, -20], 'photosynthesis (plants only)', 'plant'],
      ['Vacuole', '#A5F3FC', 26, [6, 30, 40], 'stores water & sap (large in plants)', 'plant'], ['Centrosome', '#CA8A04', 6, [26, 40, 0], 'helps cell division (animals)', 'animal']
    ];
    const LAYERS = {plant:['🧱 Cell wall: rigid cellulose wall, gives shape', '🫧 Cell membrane: lets selected things in and out', '🥣 Cytoplasm: jelly where reactions happen', '🔬 Organelles: each part has a job', '🧬 Inside the nucleus: chromosomes & nucleolus'],
      animal:['🫧 Cell membrane: flexible boundary, no cell wall', '🥣 Cytoplasm: jelly where reactions happen', '🔬 Organelles: each part has a job', '🧬 Inside the nucleus: chromosomes & nucleolus']};
    const c = L.canvas(340, 260), s = D.spinner(c, {speed:.35}), ctl = L.controls(), out = L.out();
    L.seg(L.add('<div></div>'), [['plant', '🌿 Plant cell'], ['animal', '🐾 Animal cell']], 'plant', v => { kind = v; ps.set(0); });
    const ps = L.slider(ctl, 'Peel layers', 0, 4, 1, 0, v => { peel = Math.min(v, LAYERS[kind].length - 1); upd(); });
    let proj = [];
    c.drag((x, y) => { const h = proj.find(p => Math.hypot(p.x - x, p.y - y) < p.r + 6); if (h){ sel = h.o; upd(); L.speak(`${h.o[0]}. ${h.o[4]}`); } });
    function upd(){ out.innerHTML = `<b>${LAYERS[kind][peel]}</b>${sel ? `<br>👆 <b>${sel[0]}</b> — ${sel[4]}` : '<br><small>👆 Drag to turn · tap a part to name it</small>'}`; }
    L.loop(dt => {
      s.step(dt); const ctx = c.ctx; D.clear(c, '#F8FAFC'); const cx = 170, cy = 130, plant = kind === 'plant';
      const outerOff = plant ? 0 : 1, lv = peel + outerOff;
      if (plant && lv < 1){ ctx.save(); ctx.translate(cx, cy); D.rrect(ctx, -118, -100, 236, 200, 26, '#BBF7D0', '#15803D', 8); ctx.restore(); }
      if (lv < 2){ ctx.save(); ctx.translate(cx, cy); plant ? D.rrect(ctx, -106, -88, 212, 176, 20, '#FEF9C3', '#CA8A04', 3) : (ctx.beginPath(), ctx.ellipse(0, 0, 112, 92, 0, 0, TAU), ctx.fillStyle = '#FEF3C7', ctx.fill(), ctx.strokeStyle = '#D97706', ctx.lineWidth = 3, ctx.stroke()); ctx.restore(); }
      else if (lv < 3){ ctx.save(); ctx.globalAlpha = .55; ctx.translate(cx, cy); plant ? D.rrect(ctx, -106, -88, 212, 176, 20, '#FEF9C3') : (ctx.beginPath(), ctx.ellipse(0, 0, 112, 92, 0, 0, TAU), ctx.fillStyle = '#FEF3C7', ctx.fill()); ctx.restore(); }
      const show = lv >= 2;
      proj = ORG.filter(o => !o[5] || o[5] === kind).map(o => { const p = D.rot(o[3], s.yaw, s.pitch); return {o, x:cx + p[0] * 1.5, y:cy - p[1] * 1.5, z:p[2], r:o[2] * (1 + p[2] / 200)}; }).sort((a, b) => a.z - b.z);
      proj.forEach(p => { ctx.globalAlpha = show ? (lv >= 3 || p.o[0] !== 'Nucleus' ? 1 : 1) : .15;
        if (p.o[0] === 'Ribosomes') for (let k = 0; k < 6; k++) D.circle(ctx, p.x + k * 6 - 15, p.y + (k % 2) * 6, 2.5, '#1E293B');
        else if (p.o[0] === 'Nucleus' && lv >= 4){ D.circle(ctx, p.x, p.y, p.r, '#EDE9FE', '#7C3AED', 3); D.circle(ctx, p.x + 5, p.y - 3, 7, '#5B21B6'); for (let k = 0; k < 4; k++) D.line(ctx, [[p.x - 12 + k * 5, p.y + 8], [p.x - 8 + k * 6, p.y - 10]], '#A855F7', 2); }
        else D.circle(ctx, p.x, p.y, p.r, p.o[1] + (p.o[0] === 'Vacuole' ? '' : ''), sel === p.o ? '#FACC15' : '#00000033', sel === p.o ? 4 : 1.5);
        ctx.globalAlpha = 1; });
    });
    upd();
  }});

LAB.sim({id:'mitosis', title:'Cell division time-lapse', badge:'⏱️ Time-lapse', rule:{cls:[9, 12], subj:['Science', 'Biology'], re:/Cell Cycle|Building Block of Life|Reproduction|How do Organisms|Unit of Life/},
  intro:'Watch one cell become two. Chromosomes copy, line up in the middle, split apart, and two new nuclei form.',
  build(el, L){
    let t = 0, play = true;
    const ST = [['Interphase', 'DNA copies itself; the cell grows.'], ['Prophase', 'Chromosomes condense and become visible; nuclear membrane disappears.'], ['Metaphase', 'Chromosomes line up at the middle (equator); spindle fibres attach.'], ['Anaphase', 'Sister chromatids are pulled to opposite poles.'], ['Telophase', 'Two new nuclei form at the poles.'], ['Cytokinesis', 'The cytoplasm divides: two identical daughter cells!']];
    const c = L.canvas(340, 220), ctl = L.controls(), out = L.out();
    const sl = L.slider(ctl, '⏱️ Time', 0, 5.99, .01, 0, v => { t = v; }, v => ST[Math.floor(v)][0]);
    L.btn(L.add('<div class="row"></div>'), '⏯ Play / pause', () => play = !play, 'pri');
    const CH = [['#EF4444', 22, -30, -20], ['#EF4444', 14, 25, 15], ['#3B82F6', 22, -10, 30], ['#3B82F6', 14, 30, -25]];
    let lastStage = -1;
    L.loop(dt => {
      if (play){ t = (t + dt * .45) % 6; sl.set(+t.toFixed(2)); }
      const st = Math.floor(t), f = t - st, ctx = c.ctx; D.clear(c, '#fff');
      const ease = x => x * x * (3 - 2 * x), cx = 170, cy = 110;
      const split = st === 5 ? ease(f) : 0, pinch = st >= 4 ? (st === 4 ? f * .35 : .35 + split * .65) : 0;
      if (split > .02){ [-1, 1].forEach(s => D.circle(ctx, cx + s * (55 + split * 25), cy, 60 - split * 6, '#FEF3C7', '#D97706', 3)); }
      else { ctx.beginPath(); ctx.ellipse(cx, cy, 110, 82 - pinch * 50, 0, 0, TAU); ctx.fillStyle = '#FEF3C7'; ctx.fill(); ctx.strokeStyle = '#D97706'; ctx.lineWidth = 3; ctx.stroke(); }
      if (st === 0){ D.circle(ctx, cx, cy, 40, '#EDE9FE', '#7C3AED', 2.5); D.circle(ctx, cx + 10, cy - 8, 9, '#7C3AED'); for (let k = 0; k < 8; k++) D.line(ctx, [[cx - 25 + k * 6, cy + 18 - (k % 3) * 8], [cx - 20 + k * 6, cy - 14 + (k % 2) * 10]], '#C4B5FD', 2); }
      if (st === 1){ ctx.globalAlpha = 1 - f; D.circle(ctx, cx, cy, 40, null, '#7C3AED', 2.5); ctx.globalAlpha = 1; }
      if (st >= 2 && st <= 3){ [-1, 1].forEach(s => CH.forEach((_, i) => D.line(ctx, [[cx + s * 100, cy], [cx + (st === 3 ? s * ease(f) * 70 : 0), cy - 36 + i * 24]], '#CBD5E1', 1))); }
      CH.forEach(([col, len, x0, y0], i) => {
        const ey = cy - 36 + i * 24;
        let x, y, sep = 0;
        if (st === 0) return;
        if (st === 1){ x = cx + x0; y = cy + y0; }
        else if (st === 2){ x = cx + x0 * (1 - ease(f)); y = cy + y0 + (ey - cy - y0) * ease(f); }
        else { x = cx; y = ey; sep = st === 3 ? ease(f) * 70 : 70 + split * 25; }
        const gap = st >= 3 ? sep : 3;
        [-1, 1].forEach(s => { const xx = x + s * gap, a = st >= 3 ? (s > 0 ? -.3 : .3) : 0; ctx.save(); ctx.translate(xx, y); ctx.rotate(Math.PI / 2 + a); D.line(ctx, [[-len / 2, 0], [len / 2, 0]], col, 6); ctx.restore(); });
      });
      if (st >= 4){ const a = st === 4 ? f : 1; ctx.globalAlpha = a; [-1, 1].forEach(s => D.circle(ctx, cx + s * (70 + split * 25), cy, 30, null, '#7C3AED', 2.5)); ctx.globalAlpha = 1; }
      ST.forEach((s, i) => D.text(ctx, s[0], 30 + i * 56, 208, {size:10, color:i === st ? '#1E293B' : '#CBD5E1'}));
      if (st !== lastStage){ lastStage = st; out.innerHTML = `<b>${ST[st][0]}</b> — ${ST[st][1]}<br><small>Mitosis keeps the chromosome number the same: 4 → 4 + 4. ${L.cls >= 11 ? 'Meiosis (for gametes) halves it.' : ''}</small>`; }
    });
  }});

LAB.sim({id:'germinate', title:'Seed to plant time-lapse', badge:'⏱️ Time-lapse', rule:{cls:[3, 11], subj:['Science', 'Biology', 'EVS'], re:/Seeds and Plants|Plants Around Us|Plant Growth|Diversity in the Living|Sexual Reproduction in Flowering/},
  intro:'Speed up three weeks into seconds. A seed needs water, air and the right warmth to germinate, and sunlight to grow green.',
  build(el, L){
    let day = 0, play = true, W = true, A = true, S = true;
    const c = L.canvas(320, 250), ctl = L.controls(), out = L.out();
    const sd = L.slider(ctl, '📅 Day', 0, 21, .1, 0, v => day = v, v => 'Day ' + Math.floor(v));
    const row = L.add('<div class="row"></div>');
    const tog = (lbl, get, set) => { const b = L.btn(row, lbl, () => { set(!get()); b.style.opacity = get() ? 1 : .4; day = 0; }); return b; };
    tog('💧 Water', () => W, v => W = v); tog('🌬️ Air', () => A, v => A = v); tog('☀️ Sunlight', () => S, v => S = v);
    L.btn(row, '⏯', () => play = !play, 'pri');
    let lastMsg = '';
    L.loop(dt => {
      if (play){ day = (day + dt * 1.6); if (day > 21) day = 0; sd.set(+day.toFixed(1)); }
      const ctx = c.ctx, d = day, ok = W && A; D.clear(c, S ? '#E0F2FE' : '#334155');
      if (S) D.circle(ctx, 280, 34, 18, '#FACC15');
      ctx.fillStyle = W ? '#78350F' : '#D6A77A'; ctx.fillRect(0, 160, 320, 90);
      const sx = 160, sy = 185, sw = ok ? Math.min(1.35, 1 + d * .15) : 1;
      ctx.save(); ctx.translate(sx, sy); ctx.scale(sw, sw); ctx.fillStyle = '#FDE68A'; ctx.beginPath(); ctx.ellipse(0, 0, 13, 9, .3, 0, TAU); ctx.fill(); ctx.strokeStyle = '#92400E'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      let msg;
      if (!ok){ msg = `❌ No germination — the seed needs ${!W ? 'water' : ''}${!W && !A ? ' and ' : ''}${!A ? 'air (oxygen)' : ''}.`; }
      else {
        const root = clamp((d - 2) * 9, 0, 60);
        if (root > 0){ D.line(ctx, [[sx, sy + 8], [sx - 2, sy + 8 + root]], '#FEF3C7', 4); for (let k = 1; k < root / 10; k++){ D.line(ctx, [[sx - 1, sy + 8 + k * 9], [sx - 12, sy + 14 + k * 9]], '#FEF3C7', 1.5); D.line(ctx, [[sx - 1, sy + 8 + k * 9], [sx + 10, sy + 15 + k * 9]], '#FEF3C7', 1.5); } }
        const shoot = clamp((d - 4) * (S ? 11 : 16), 0, S ? 120 : 150), green = S ? '#16A34A' : '#FDE68A';
        if (shoot > 0){ const tipY = sy - shoot, hook = d < 7; ctx.strokeStyle = green; ctx.lineWidth = S ? 5 : 3; ctx.beginPath(); ctx.moveTo(sx, sy - 6); ctx.quadraticCurveTo(sx + 4, (sy + tipY) / 2, sx + (hook ? 10 : 0), tipY + (hook ? 8 : 0)); ctx.stroke();
          if (!hook){ const leaves = clamp(Math.floor((d - 7) / 2.5) + 1, 1, 6); for (let k = 0; k < leaves; k++){ const y = tipY + 10 + k * 16, sd2 = k % 2 ? 1 : -1; ctx.save(); ctx.translate(sx, y); ctx.rotate(sd2 * .7); ctx.fillStyle = k === 0 && d < 12 ? '#FBBF24' : green; ctx.beginPath(); ctx.ellipse(sd2 * 14, 0, 15, 7, 0, 0, TAU); ctx.fill(); ctx.restore(); } } }
        msg = d < 2 ? '💧 Day 0–2: the seed soaks up water and swells.' : d < 4 ? '🌱 Day 2–4: the root (radicle) grows down first.' : d < 7 ? '🪝 Day 4–7: the shoot (plumule) pushes up, bent like a hook to protect its tip.' : S ? '🌿 Day 7+: leaves open and make food by photosynthesis.' : '🌚 No sunlight: the plant grows tall, thin and yellow (no chlorophyll) — it uses up stored food.';
      }
      if (msg !== lastMsg){ lastMsg = msg; out.innerHTML = msg; }
    });
  }});

/* generic animated journey: nodes along a path, a token travels through them */
const JOURNEYS = [
  {id:'digest', title:'Journey of food', rule:{cls:[7, 11], subj:['Science', 'Biology'], re:/Life Processes in Animals|^Life Processes$|Nutrition|Digest/}, tok:'🍞', loop:false,
   n:[['👄', 'Mouth', 170, 30, 'Teeth chew; saliva (amylase) starts breaking starch into sugar.'], ['🟫', 'Oesophagus', 170, 85, 'Muscles squeeze food down in waves (peristalsis).'], ['🫃', 'Stomach', 225, 135, 'Acid (HCl) kills germs; pepsin starts digesting proteins.'], ['🌀', 'Small intestine', 150, 185, 'Bile and pancreatic juice finish digestion; villi absorb food into blood.'], ['🟤', 'Large intestine', 235, 235, 'Water is absorbed from the leftover food.'], ['🚽', 'Anus', 170, 282, 'Undigested waste leaves the body (egestion).']]},
  {id:'heart', title:'Double circulation', rule:{cls:[10, 11], subj:['Science', 'Biology'], re:/^Life Processes$|Body Fluids|Circulation/}, tok:'🩸', loop:true,
   n:[['🫀', 'Right atrium', 110, 110, 'Receives deoxygenated blood from the body (vena cava).'], ['⬇️', 'Right ventricle', 110, 185, 'Pumps blood to the lungs (pulmonary artery).'], ['🫁', 'Lungs', 170, 35, 'Blood drops CO₂ and picks up O₂ — it becomes oxygenated.'], ['🫀', 'Left atrium', 230, 110, 'Receives oxygenated blood from the lungs (pulmonary vein).'], ['💪', 'Left ventricle', 230, 185, 'Thickest wall: pumps blood to the whole body (aorta).'], ['🧍', 'Body cells', 170, 270, 'Cells take O₂ and give CO₂; blood returns to the heart.']]},
  {id:'reflex', title:'Reflex arc', rule:{cls:[10, 11], subj:['Science', 'Biology'], re:/Control and Coordination|Neural Control/}, tok:'⚡', loop:false,
   n:[['🔥', 'Stimulus: hot pan', 40, 60, 'Your hand touches something very hot.'], ['✋', 'Receptor in skin', 110, 60, 'Senses heat and starts a nerve impulse.'], ['➡️', 'Sensory neuron', 200, 40, 'Carries the impulse towards the spinal cord.'], ['🦴', 'Spinal cord (relay)', 295, 130, 'Relay neuron connects instantly — no time to wait for the brain!'], ['⬅️', 'Motor neuron', 200, 215, 'Carries the command to the muscle.'], ['💪', 'Effector: muscle', 110, 215, 'Muscle contracts.'], ['🙌', 'Hand pulls away', 40, 260, 'Done in a fraction of a second. The brain finds out later.']]},
  {id:'breath', title:'Path of air', rule:{cls:[7, 11], subj:['Science', 'Biology'], re:/Breathing|Life Processes in Animals|Respiration/}, tok:'💨', loop:false,
   n:[['👃', 'Nose', 170, 30, 'Hairs and mucus filter dust; air is warmed.'], ['🔻', 'Pharynx', 170, 75, 'Common passage for food and air.'], ['🎵', 'Larynx (voice box)', 170, 120, 'Epiglottis stops food entering here.'], ['🦴', 'Trachea (windpipe)', 170, 165, 'C-shaped rings of cartilage keep it open.'], ['🌿', 'Bronchi → bronchioles', 110, 215, 'Tubes branch again and again inside the lungs.'], ['🫧', 'Alveoli', 200, 270, 'Tiny air sacs: O₂ enters the blood, CO₂ comes out.']]},
  {id:'nephron', title:'How urine is made', rule:{cls:[10, 11], subj:['Science', 'Biology'], re:/Excretory|^Life Processes$/}, tok:'💧', loop:false,
   n:[['🔴', 'Glomerulus', 60, 55, 'Blood is filtered under pressure.'], ['🥣', "Bowman's capsule", 125, 75, 'Collects the filtrate (water, salts, glucose, urea).'], ['〰️', 'Proximal tubule', 195, 55, 'Glucose, amino acids and most water reabsorbed.'], ['🔁', 'Loop of Henle', 200, 245, 'More water reabsorbed — urine gets concentrated.'], ['〰️', 'Distal tubule', 260, 75, 'Salts balanced; some wastes secreted.'], ['⬇️', 'Collecting duct → bladder', 300, 230, 'Urine drains to the ureter and bladder.']]},
  {id:'foodchain', title:'Energy along a food chain', rule:{cls:[3, 12], subj:['Science', 'Biology', 'EVS', 'Geography'], re:/Our Environment|Ecosystem|Nature Works in Harmony|Forests|Animals Around Us|Earth as a System|Biodiversity/}, tok:'⚡', loop:false,
   n:[['☀️', 'Sun', 40, 40, 'All energy starts here. Plants capture about 1% of it.'], ['🌱', 'Grass — producer', 90, 115, '10,000 J stored in grass.'], ['🦗', 'Grasshopper — primary consumer', 160, 185, 'Only about 1,000 J (10%) passes on.'], ['🐸', 'Frog — secondary consumer', 220, 115, 'About 100 J.'], ['🐍', 'Snake — tertiary consumer', 270, 190, 'About 10 J.'], ['🦅', 'Eagle — top consumer', 300, 90, 'Only about 1 J! That is why food chains are short.'], ['🍄', 'Decomposers', 160, 270, 'Fungi and bacteria return nutrients to the soil.']]},
  {id:'carbon', title:'Carbon cycle', rule:{cls:[8, 12], subj:['Science', 'Biology', 'Geography'], re:/Earth as a System|Our Home: Earth|Ecosystem|Climate Change|Natural Resources/}, tok:'⚫', loop:true,
   n:[['🌫️', 'CO₂ in air', 170, 35, 'Carbon dioxide in the atmosphere.'], ['🌳', 'Photosynthesis', 280, 110, 'Plants take in CO₂ to make food.'], ['🐄', 'Animals eat plants', 250, 220, 'Carbon moves up the food chain.'], ['🍄', 'Decomposers', 170, 275, 'Dead matter is broken down; some becomes fossil fuel over millions of years.'], ['🏭', 'Burning fuels', 70, 220, 'Burning coal & oil releases CO₂ quickly.'], ['😮‍💨', 'Respiration', 60, 110, 'All living things breathe out CO₂.']]},
  {id:'law', title:'How a bill becomes a law', rule:{cls:[8, 12], subj:['Social Science', 'Political Science'], re:/Parliamentary|Legislature|Constitution of India|Government, and You|Executive/}, tok:'📜', loop:false,
   n:[['✍️', 'Bill drafted', 60, 40, 'A minister or member prepares the draft.'], ['1️⃣', 'First reading', 170, 40, 'The bill is introduced in one House.'], ['🔍', 'Committee stage', 280, 40, 'A committee studies it closely and suggests changes.'], ['🗳️', 'Debate & vote', 280, 150, 'Members debate; the House votes to pass it.'], ['🏛️', 'Other House passes', 170, 150, 'Same steps in the second House (Lok Sabha / Rajya Sabha).'], ['🖋️', "President's assent", 60, 150, 'The President signs the bill.'], ['⚖️', 'It is now an Act!', 170, 255, 'Published in the Gazette — now it is law.']]},
  {id:'election', title:'How an election works', rule:{cls:[6, 12], subj:['Social Science', 'Political Science'], re:/Election|Franchise|Democracy|Grassroots/}, tok:'🗳️', loop:false,
   n:[['📢', 'Election announced', 60, 40, 'The Election Commission announces dates; model code of conduct starts.'], ['📝', 'Nominations', 170, 40, 'Candidates file papers and declare assets & criminal cases.'], ['✅', 'Scrutiny', 280, 40, 'Papers are checked; candidates can withdraw.'], ['📣', 'Campaign', 280, 150, 'Rallies, manifestos; campaigning stops 48 hours before voting.'], ['☝️', 'Voting (EVM + VVPAT)', 170, 150, 'Secret ballot; ink mark on the finger.'], ['🔢', 'Counting', 60, 150, 'Votes are counted under supervision.'], ['🏆', 'Result', 170, 255, 'Candidate with the most votes wins (first-past-the-post).']]},
  {id:'acccycle', title:'The accounting cycle', rule:{cls:[11, 11], subj:['Accountancy'], re:/Introduction to Accounting|Recording of Transactions|Trial Balance|Theory Base/}, tok:'🧾', loop:true,
   n:[['🤝', 'Transaction', 60, 40, 'A business event measurable in money.'], ['🧾', 'Source document', 170, 40, 'Bill, receipt, voucher — the proof.'], ['📒', 'Journal', 280, 40, 'Recorded first, date-wise (book of original entry).'], ['📚', 'Ledger', 280, 160, 'Posted to accounts; each account balanced.'], ['⚖️', 'Trial balance', 170, 160, 'Total debits = total credits? Checks arithmetic accuracy.'], ['📊', 'Financial statements', 60, 160, 'Trading & P&L account, Balance Sheet.']]},
  {id:'flow', title:'Circular flow of income', rule:{cls:[6, 12], subj:['Economics', 'Social Science'], re:/Macroeconomics: Introduction|National Income|Economic Activities Around Us|Factors of Production/}, tok:'💰', loop:true,
   n:[['🏠', 'Households', 70, 140, 'Own land, labour, capital and enterprise.'], ['👷', 'Factor services →', 170, 40, 'They supply labour and other factors to firms.'], ['🏭', 'Firms', 270, 140, 'Produce goods and services.'], ['💵', '← Factor payments', 270, 250, 'Firms pay rent, wages, interest, profit (= income).'], ['🛒', 'Spending on goods', 70, 250, 'Households spend income buying what firms make.']]}
];
LAB.journey = J => LAB.sim({id:J.id, title:J.title, badge:J.loop ? '🔄 Animated loop' : '🎞️ Motion graphic', rule:J.rule,
  intro:`${J.title}. Watch the journey step by step. ${J.n.map(n => n[1]).join(', then ')}.`,
  build(el, L){
    let pos = 0, play = true, last = -1;
    const c = L.canvas(340, 300), out = L.out(), row = L.add('<div class="row"></div>');
    L.btn(row, '⏯ Play / pause', () => play = !play, 'pri'); L.btn(row, '↺ Restart', () => { pos = 0; play = true; });
    c.drag((x, y) => { const k = J.n.findIndex(n => Math.hypot(n[2] - x, n[3] - y) < 30); if (k >= 0){ pos = k; play = false; L.speak(`${J.n[k][1]}. ${J.n[k][4]}`); } });
    const seg = J.loop ? J.n.length : J.n.length - 1;
    L.loop(dt => {
      if (play){ const k = Math.floor(pos), f = pos - k; pos += dt * (f < .55 ? .22 : .9); if (pos >= seg){ pos = J.loop ? 0 : seg; if (!J.loop) play = false; } }
      const ctx = c.ctx; D.clear(c, '#fff'); const col = L.css();
      for (let i = 0; i < seg; i++){ const a = J.n[i], b = J.n[(i + 1) % J.n.length]; D.arrow(ctx, a[2] + (b[2] - a[2]) * .2, a[3] + (b[3] - a[3]) * .2, a[2] + (b[2] - a[2]) * .78, a[3] + (b[3] - a[3]) * .78, '#CBD5E1', 4, 11); }
      const k = Math.floor(pos) % J.n.length, f = Math.min(1, (pos - Math.floor(pos)) / .55 > 1 ? ((pos - Math.floor(pos)) - .55) / .45 : 0);
      J.n.forEach((n, i) => { const on = i === k; D.circle(ctx, n[2], n[3], on ? 27 : 22, on ? col + '33' : '#F8FAFC', on ? col : '#E2E8F0', on ? 3.5 : 2); D.text(ctx, n[0], n[2], n[3] + 1, {size:on ? 24 : 19}); D.text(ctx, n[1], n[2], n[3] + (n[3] > 250 ? -36 : 36), {size:11, color:on ? '#1E293B' : '#94A3B8', w:on ? 800 : 700}); });
      const a = J.n[k], b = J.n[(k + 1) % J.n.length], e = f * f * (3 - 2 * f), moving = pos < seg || J.loop;
      const tx = moving ? a[2] + (b[2] - a[2]) * e : a[2], ty = moving ? a[3] + (b[3] - a[3]) * e : a[3];
      let tok = J.tok; if (J.id === 'heart') tok = (k >= 2 && k < 5) || (k === 5 && e < .01) ? '🔴' : '🔵';
      D.text(ctx, tok, tx + 14, ty - 14, {size:20});
      if (k !== last){ last = k; out.innerHTML = `<b>${a[0]} ${a[1]}</b> — ${a[4]}<br><small>Step ${k + 1} of ${J.n.length} · 👆 tap any stop</small>`; }
    });
  }});
JOURNEYS.forEach(LAB.journey);

LAB.sim({id:'punnett', title:'Punnett square', badge:'🧪 Genetics simulation', rule:{cls:[10, 12], subj:['Science', 'Biology'], re:/Heredity|Inheritance/},
  intro:"Choose the parents' genes. Each parent gives one of its two copies. The square shows every possible child.",
  build(el, L){
    const TR = {height:['T', 't', '🌿 Tall', '🌱 Dwarf'], seed:['Y', 'y', '🟡 Yellow seed', '🟢 Green seed'], flower:['V', 'v', '🟣 Violet flower', '⚪ White flower']};
    let tr = 'height', p1 = 'Tt', p2 = 'Tt';
    const grid = L.add('<div></div>'), out = L.out();
    L.seg(L.add('<div></div>'), Object.keys(TR).map(k => [k, TR[k][2].split(' ').slice(1).join(' ') || k]), 'height', v => { tr = v; draw(); });
    const r1 = L.add('<div class="row"><b>Parent 1</b></div>'), r2 = L.add('<div class="row"><b>Parent 2</b></div>');
    L.seg(r1, [['AA', 'AA'], ['Aa', 'Aa'], ['aa', 'aa']], 'Aa', v => { p1 = v; draw(); });
    L.seg(r2, [['AA', 'AA'], ['Aa', 'Aa'], ['aa', 'aa']], 'Aa', v => { p2 = v; draw(); });
    function draw(){
      const [D1, r] = TR[tr], g = s => s.replace(/A/g, D1).replace(/a/g, r);
      const A = g(p1).split(''), B = g(p2).split('');
      const kids = []; A.forEach(a => B.forEach(b => kids.push([a, b].sort((x, y) => x === D1 ? -1 : y === D1 ? 1 : 0).join(''))));
      const dom = k => k.includes(D1);
      grid.innerHTML = `<table class="mx" style="max-width:340px;margin:auto;font-size:18px"><tr><th>♂ \\ ♀</th>${B.map(b => `<th>${b}</th>`).join('')}</tr>${A.map((a, i) => `<tr class="on"><th>${a}</th>${B.map((b, j) => { const k = kids[i * 2 + j]; return `<td style="font-size:20px">${k}<br>${(dom(k) ? TR[tr][2] : TR[tr][3]).split(' ')[0]}</td>`; }).join('')}</tr>`).join('')}</table>`;
      const nd = kids.filter(dom).length, geno = {}; kids.forEach(k => geno[k] = (geno[k] || 0) + 1);
      out.innerHTML = `Phenotype: <b>${nd}</b> ${TR[tr][2]} : <b>${4 - nd}</b> ${TR[tr][3]}<br>Genotype: ${Object.entries(geno).map(([k, v]) => `<b>${k}</b> ${v}/4`).join(' · ')}<br><small>${D1} (capital) is dominant — one copy is enough to show. ${p1 === 'Aa' && p2 === 'Aa' ? "That's Mendel's famous 3 : 1 ratio!" : ''}</small>`;
    }
  }});

LAB.sim({id:'dna', title:'DNA → RNA → protein', badge:'🧪 Molecular simulation', rule:{cls:[12, 12], subj:['Biology'], re:/Molecular Basis|Biotechnology: Principles/},
  intro:'A pairs with T, and G pairs with C. Transcription copies DNA into messenger RNA, where T becomes U. Every three letters code for one amino acid.',
  build(el, L){
    const CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG', B = 'TCAG';
    const AA = {F:'Phe', L:'Leu', S:'Ser', Y:'Tyr', '*':'STOP', C:'Cys', W:'Trp', P:'Pro', H:'His', Q:'Gln', R:'Arg', I:'Ile', M:'Met', T:'Thr', N:'Asn', K:'Lys', V:'Val', A:'Ala', D:'Asp', E:'Glu', G:'Gly'};
    const PAIR = {A:'T', T:'A', G:'C', C:'G'};
    let seq, stage = 0;
    const box = L.add('<div style="font-family:monospace;font-size:20px;letter-spacing:2px;overflow-x:auto;line-height:1.7"></div>'), out = L.out(), row = L.add('<div class="row"></div>');
    const fresh = () => { seq = 'ATG' + Array.from({length:9}, () => 'ACGT'[Math.random() * 4 | 0]).join('').replace(/TAA|TAG|TGA/g, 'TCA') + 'TAA'; stage = 0; draw(); };
    L.btn(row, '🎲 New gene', fresh); L.btn(row, '① Pair strands', () => { stage = Math.max(stage, 1); draw(); }); L.btn(row, '② Transcribe', () => { stage = Math.max(stage, 2); draw(); }); L.btn(row, '③ Translate', () => { stage = 3; draw(); }, 'pri');
    const col = b => ({A:'#EF4444', T:'#3B82F6', U:'#8B5CF6', G:'#16A34A', C:'#F59E0B'})[b];
    const span = (s, d=0) => s.split('').map((b, i) => `<span style="color:${col(b)};display:inline-block;animation:flyin .4s both;animation-delay:${d + i * .04}s">${b}</span>`).join('');
    function draw(){
      const comp = seq.split('').map(b => PAIR[b]).join(''), m = seq.replace(/T/g, 'U');
      const codons = seq.match(/.{3}/g), prot = codons.map(c => AA[CODE[B.indexOf(c[0]) * 16 + B.indexOf(c[1]) * 4 + B.indexOf(c[2])]]);
      box.innerHTML = `<div>DNA 5′ ${span(seq)} 3′</div>${stage >= 1 ? `<div style="color:#94A3B8">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;${'|'.repeat(seq.length)}</div><div>DNA 3′ ${span(comp)} 5′</div>` : ''}${stage >= 2 ? `<div>mRNA 5′${span(m)}3′</div>` : ''}${stage >= 3 ? `<div style="font-family:Nunito;font-size:14px;letter-spacing:0">${codons.map((c, i) => `<span style="display:inline-block;background:${prot[i] === 'STOP' ? '#FEE2E2' : '#EDE9FE'};border-radius:8px;padding:2px 6px;margin:2px;animation:flyin .4s both;animation-delay:${i * .15}s">${c.replace(/T/g, 'U')}→<b>${prot[i]}</b></span>`).join('')}</div>` : ''}`;
      out.innerHTML = ['Bases: <b>A, T, G, C</b>. Press ① to build the partner strand.', '✅ A–T (2 hydrogen bonds), G–C (3 bonds). The strands run opposite ways (antiparallel).', '✅ mRNA copies the coding strand, but with <b>U instead of T</b>.', `✅ Codons read 3 at a time: starts at AUG (Met), stops at a STOP codon → protein of ${prot.indexOf('STOP')} amino acids.`][stage];
    }
    fresh();
  }});

LAB.sim({id:'moths', title:'Natural selection: peppered moths', badge:'🧪 Evolution simulation', rule:{cls:[12, 12], subj:['Biology'], re:/Evolution/},
  intro:'Birds eat the moths they can see. Change the tree bark and watch which colour survives over generations.',
  build(el, L){
    let bark = 'light', gen = 0, M = [];
    const c = L.canvas(340, 200), out = L.out(), row = L.add('<div class="row"></div>');
    const fresh = () => { M = Array.from({length:40}, (_, i) => ({x:20 + Math.random() * 300, y:20 + Math.random() * 160, dark:i < 4})); gen = 0; };
    L.seg(L.add('<div></div>'), [['light', '🌳 Clean, light bark'], ['dark', '🏭 Sooty, dark bark']], 'light', v => { bark = v; draw(); });
    L.btn(row, '🐦 Birds hunt → next generation', () => {
      M = M.filter(m => Math.random() > ((m.dark === (bark === 'dark')) ? .12 : .6));
      const kids = []; while (M.length + kids.length < 40 && M.length){ const p = M[Math.random() * M.length | 0]; kids.push({x:20 + Math.random() * 300, y:20 + Math.random() * 160, dark:Math.random() < .03 ? !p.dark : p.dark}); }
      M = M.concat(kids); gen++; draw();
    }, 'pri');
    L.btn(row, '↺ Reset', () => { fresh(); draw(); });
    function draw(){
      const ctx = c.ctx; D.clear(c, bark === 'light' ? '#E7E5E4' : '#292524');
      for (let k = 0; k < 40; k++) D.line(ctx, [[(k * 37) % 340, 0], [(k * 37 + 20) % 340, 200]], bark === 'light' ? '#D6D3D1' : '#1C1917', 2);
      M.forEach(m => { ctx.fillStyle = m.dark ? '#1C1917' : '#F5F5F4'; ctx.beginPath(); ctx.ellipse(m.x - 6, m.y, 8, 5, -.4, 0, TAU); ctx.ellipse(m.x + 6, m.y, 8, 5, .4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#78716C'; ctx.lineWidth = .8; ctx.stroke(); });
      const d = M.filter(m => m.dark).length;
      out.innerHTML = `Generation <b>${gen}</b> · dark moths <b>${M.length ? Math.round(d / M.length * 100) : 0}%</b> · light moths <b>${M.length ? Math.round((M.length - d) / M.length * 100) : 0}%</b><br><small>Moths that blend in survive and pass on their colour. Nature "selects" — the environment decides who survives.</small>`;
    }
    fresh(); draw();
  }});

LAB.sim({id:'popgrowth', title:'Population growth', badge:'🧪 Growth model', rule:{cls:[8, 12], subj:['Biology', 'Social Science', 'Geography'], re:/Organisms and Populations|Dynamics of Population|World Population|Population: Distribution/},
  intro:'With unlimited food, a population explodes in a J shape. With limited resources it levels off at the carrying capacity in an S shape.',
  build(el, L){
    let r = .5, K = 800, mode = 'both';
    const c = L.canvas(340, 230), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Growth rate r', .1, 1, .05, r, v => { r = v; draw(); }); L.slider(ctl, 'Carrying capacity K', 200, 1000, 50, K, v => { K = v; draw(); });
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); const A = D.axes(c, [0, 20], [0, 1200], {step:5, stepY:200, xl:'time', yl:'N'});
      D.plot(ctx, A, t => 20 * Math.exp(r * t), [0, 20], '#EF4444', 3);
      D.plot(ctx, A, t => K / (1 + (K / 20 - 1) * Math.exp(-r * t)), [0, 20], '#16A34A', 3.5);
      D.line(ctx, [[A.X(0), A.Y(K)], [A.X(20), A.Y(K)]], '#94A3B8', 1.5, [6, 4]); D.text(ctx, 'K', A.X(19.5), A.Y(K) - 8, {size:12});
      out.innerHTML = `<span style="color:#EF4444">■ Exponential (J): dN/dt = rN</span> · <span style="color:#16A34A">■ Logistic (S): dN/dt = rN(1 − N/K)</span><br><small>Real populations hit limits — food, space, disease. Human population growth = birth rate − death rate (+ migration).</small>`;
    }
  }});

/* =====================================================================
   MOTION, FORCES, WAVES
   ===================================================================== */
LAB.sim({id:'motion', title:'Motion graphs live', badge:'🧪 Motion simulation', rule:{cls:[7, 11], subj:['Science', 'Physics'], re:/Motion|Measurement of Length/},
  intro:'Set the starting speed and acceleration, then press go. Watch the distance-time and velocity-time graphs draw themselves.',
  build(el, L){
    let u = 4, a = 1, t = 0, run = false, hist = [];
    const c = L.canvas(360, 260), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Start speed u (m/s)', 0, 15, 1, u, v => { u = v; reset(); }); L.slider(ctl, 'Acceleration a (m/s²)', -3, 3, .5, a, v => { a = v; reset(); });
    const row = L.add('<div class="row"></div>'); L.btn(row, '▶ Go', () => { reset(); run = true; }, 'pri'); L.btn(row, '↺ Reset', reset);
    function reset(){ t = 0; run = false; hist = [[0, 0, u]]; }
    reset();
    L.loop(dt => {
      if (run){ t += dt; const v = Math.max(0, u + a * t), s = a < 0 && u + a * t < 0 ? u * u / (-2 * a) : u * t + .5 * a * t * t; hist.push([t, s, v]); if (t >= 10) run = false; }
      const ctx = c.ctx; D.clear(c, '#fff'); const [T, S, V] = hist[hist.length - 1];
      const smax = Math.max(60, ...[10].map(tt => a >= 0 ? u * tt + .5 * a * tt * tt : u * u / (-2 * a) || u * tt));
      ctx.fillStyle = '#334155'; ctx.fillRect(10, 52, 340, 10); for (let k = 0; k < 340; k += 30) ctx.fillStyle = '#FACC15', ctx.fillRect(10 + k, 56, 14, 2);
      D.text(ctx, '🚗', 22 + S / smax * 310, 40, {size:26});
      const g = (x0, title, key, max, col) => { D.rrect(ctx, x0, 80, 165, 165, 10, '#F8FAFC'); D.text(ctx, title, x0 + 82, 92, {size:11, color:'#475569'}); D.line(ctx, [[x0 + 18, 102], [x0 + 18, 230], [x0 + 158, 230]], '#475569', 1.5);
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); hist.forEach((h, i) => { const x = x0 + 18 + h[0] / 10 * 138, y = 230 - h[key] / max * 124; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); D.text(ctx, 't →', x0 + 150, 240, {size:10, color:'#94A3B8'}); };
      g(8, 'distance – time', 1, smax, '#2563EB'); g(186, 'velocity – time', 2, Math.max(20, u + Math.max(0, a) * 10), '#DC2626');
      out.innerHTML = `t = <b>${fmt(T, 1)} s</b> · v = u + at = <b>${fmt(V, 1)} m/s</b> · s = ut + ½at² = <b>${fmt(S, 1)} m</b><br><small>${a === 0 ? 'Uniform motion: s–t is a straight line, v–t is flat.' : a > 0 ? 'Speeding up: s–t curves upward; v–t slope = acceleration.' : 'Slowing down (retardation): v–t slopes down; the car stops when v = 0.'} Area under v–t = distance.</small>`;
    });
  }});

LAB.sim({id:'projectile', title:'Projectile launcher', badge:'🧪 Projectile simulation', rule:{cls:[11, 11], subj:['Physics'], re:/Motion in a Plane|Gravitation|Kinematics/},
  intro:'Launch the ball at different angles. Forty five degrees goes farthest. Horizontal speed stays constant while gravity pulls it down.',
  build(el, L){
    let th = 45, u = 20, g = 9.8, shots = [], cur = null;
    const c = L.canvas(360, 230), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Angle θ', 5, 85, 1, th, v => th = v, v => v + '°'); L.slider(ctl, 'Speed u (m/s)', 5, 30, 1, u, v => u = v);
    L.seg(L.add('<div></div>'), [['9.8', '🌍 Earth'], ['3.7', '🔴 Mars'], ['1.6', '🌙 Moon']], '9.8', v => { g = +v; shots = []; });
    L.btn(L.add('<div class="row"></div>'), '🚀 Launch', () => { if (cur) shots.push(cur.pts); shots = shots.slice(-4); cur = {t:0, pts:[], th, u}; }, 'pri');
    L.loop(dt => {
      const ctx = c.ctx; D.clear(c, '#F0F9FF'); const sc = 320 / (900 / g), oy = 210, ox = 20;
      ctx.fillStyle = '#86EFAC'; ctx.fillRect(0, oy, 360, 20);
      shots.forEach(p => D.line(ctx, p, '#CBD5E1', 2));
      if (cur){ const T = 2 * cur.u * Math.sin(rad(cur.th)) / g; cur.t = Math.min(T, cur.t + dt * 1.2);
        const x = cur.u * Math.cos(rad(cur.th)) * cur.t, y = cur.u * Math.sin(rad(cur.th)) * cur.t - .5 * g * cur.t * cur.t;
        cur.pts.push([ox + x * sc, oy - y * sc]); D.line(ctx, cur.pts, L.css(), 3); D.circle(ctx, ox + x * sc, oy - y * sc, 7, '#EF4444');
        const vx = cur.u * Math.cos(rad(cur.th)), vy = cur.u * Math.sin(rad(cur.th)) - g * cur.t; D.arrow(ctx, ox + x * sc, oy - y * sc, ox + x * sc + vx * 2, oy - y * sc - vy * 2, '#7C3AED', 2, 7); }
      D.arrow(ctx, ox, oy, ox + Math.cos(rad(th)) * 40, oy - Math.sin(rad(th)) * 40, '#1E293B', 3, 9);
      const R = u * u * Math.sin(rad(2 * th)) / g, H = Math.pow(u * Math.sin(rad(th)), 2) / (2 * g), T = 2 * u * Math.sin(rad(th)) / g;
      out.innerHTML = `Range R = u²sin2θ/g = <b>${fmt(R, 1)} m</b> · Max height H = <b>${fmt(H, 1)} m</b> · Time of flight T = <b>${fmt(T, 2)} s</b><br><small>${th === 45 ? '⭐ 45° gives the maximum range!' : `Complementary angles (${th}° and ${90 - th}°) give the same range.`} 🟣 arrow = velocity: its horizontal part never changes.</small>`;
    });
  }});

LAB.sim({id:'pendulum', title:'Pendulum timer', badge:'🧪 Oscillation simulation', rule:{cls:[7, 11], subj:['Science', 'Physics'], re:/Oscillation|Time and Motion|Simple Harmonic/},
  intro:'Change the length of the pendulum. Longer pendulums swing more slowly. The weight of the bob does not change the time.',
  build(el, L){
    let len = 1, amp = 15, g = 9.8, t = 0, n = 0, prev = 1;
    const c = L.canvas(320, 250), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Length (m)', .2, 2, .1, len, v => { len = v; t = 0; n = 0; }); L.slider(ctl, 'Swing angle', 5, 30, 1, amp, v => amp = v, v => v + '°');
    L.seg(L.add('<div></div>'), [['9.8', '🌍 Earth'], ['1.6', '🌙 Moon']], '9.8', v => { g = +v; t = 0; n = 0; });
    L.loop(dt => {
      t += dt; const w = Math.sqrt(g / len), T = TAU / w, a = rad(amp) * Math.cos(w * t), ctx = c.ctx; D.clear(c, '#fff');
      if (prev < 0 && Math.sin(w * t) >= 0) n++; prev = Math.sin(w * t);
      const L2 = 40 + len * 95, x = 160 + Math.sin(a) * L2, y = 14 + Math.cos(a) * L2;
      D.line(ctx, [[100, 14], [220, 14]], '#334155', 5); D.line(ctx, [[160, 14], [x, y]], '#475569', 2);
      ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = '#CBD5E1'; ctx.beginPath(); ctx.arc(160, 14, L2, Math.PI / 2 - rad(amp), Math.PI / 2 + rad(amp)); ctx.stroke(); ctx.restore();
      D.circle(ctx, x, y, 14, L.css(), '#1E293B', 2);
      out.innerHTML = `Time period T = 2π√(L/g) = <b>${fmt(T, 2)} s</b> · oscillations counted: <b>${n}</b><br><small>Double the length → T grows by √2 ≈ 1.41×. Mass and (small) swing angle don't matter. One oscillation = there and back.</small>`;
    });
  }});

LAB.sim({id:'wave', title:'Wave maker', badge:'🧪 Wave simulation', rule:{cls:[8, 12], subj:['Science', 'Physics'], re:/Sound|Waves/},
  intro:'Frequency sets the pitch, amplitude sets the loudness. Sound is a longitudinal wave: particles squeeze together and spread apart.',
  build(el, L){
    let f = 2, A = 35, kind = 'trans', t = 0;
    const c = L.canvas(360, 200), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Frequency', 1, 8, .5, f, v => f = v, v => (v * 110) + ' Hz'); L.slider(ctl, 'Amplitude', 5, 60, 1, A, v => A = v);
    L.seg(L.add('<div></div>'), [['trans', '〰️ Transverse (string)'], ['long', '||| Longitudinal (sound)']], 'trans', v => kind = v);
    L.btn(L.add('<div class="row"></div>'), '🔊 Hear it', () => D.tone(f * 110, .8, A / 60 * .25), 'pri');
    L.loop(dt => {
      t += dt; const ctx = c.ctx; D.clear(c, '#fff'); const v = 120, lam = v / f * 1.0, k = TAU / lam, w = TAU * f * .25;
      if (kind === 'trans'){ D.line(ctx, [[0, 100], [360, 100]], '#E2E8F0', 1); ctx.strokeStyle = L.css(); ctx.lineWidth = 3; ctx.beginPath(); for (let x = 0; x <= 360; x += 3){ const y = 100 - A * Math.sin(k * x - w * t); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); for (let x = 10; x < 360; x += 20) D.circle(ctx, x, 100 - A * Math.sin(k * x - w * t), 3.5, '#1E293B'); D.line(ctx, [[30, 100 - A - 12], [30 + lam, 100 - A - 12]], '#DC2626', 2); D.text(ctx, 'λ', 30 + lam / 2, 100 - A - 22, {color:'#DC2626', size:14}); }
      else { for (let x0 = 4; x0 < 360; x0 += 7){ const x = x0 + A / 4 * Math.sin(k * x0 - w * t); D.line(ctx, [[x, 40], [x, 160]], L.css(), 2); } D.text(ctx, 'compression', 80, 180, {size:11, color:'#475569'}); D.text(ctx, 'rarefaction', 250, 180, {size:11, color:'#475569'}); }
      out.innerHTML = `Frequency <b>${f * 110} Hz</b> (${f < 3 ? 'low pitch' : f > 5 ? 'high pitch' : 'medium pitch'}) · Amplitude <b>${A}</b> (${A > 40 ? 'loud' : A < 15 ? 'soft' : 'medium'})<br><small>Speed v = f × λ. Higher frequency → shorter wavelength. Humans hear 20 Hz – 20,000 Hz.</small>`;
    });
  }});

LAB.sim({id:'forces', title:'Push the box: F = ma', badge:'🧪 Force simulation', rule:{cls:[8, 11], subj:['Science', 'Physics'], re:/Forces|Laws of Motion|Force/},
  intro:'Push from both sides. Unbalanced forces change motion. The heavier the box, the smaller the acceleration.',
  build(el, L){
    let F1 = 40, F2 = 20, m = 5, fr = true, x = 150, v = 0;
    const c = L.canvas(360, 170), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Push right ➡ (N)', 0, 100, 5, F1, v2 => F1 = v2); L.slider(ctl, '⬅ Push left (N)', 0, 100, 5, F2, v2 => F2 = v2); L.slider(ctl, 'Mass (kg)', 1, 20, 1, m, v2 => m = v2);
    const row = L.add('<div class="row"></div>'); L.btn(row, '🧊 Friction on/off', () => fr = !fr); L.btn(row, '↺ Stop & reset', () => { x = 150; v = 0; });
    L.loop(dt => {
      const app = F1 - F2, fs = fr ? .3 * m * 9.8 : 0;
      let fric = 0; if (Math.abs(v) > .01) fric = -Math.sign(v) * fs * .7; else if (Math.abs(app) <= fs) fric = -app;
      const net = app + fric, a = net / m; v += a * dt; if (fr && Math.abs(v) < .02 && Math.abs(app) <= fs) v = 0; x += v * dt * 20; if (x > 380) x = -20; if (x < -20) x = 380;
      const ctx = c.ctx; D.clear(c, '#fff'); ctx.fillStyle = fr ? '#D6D3D1' : '#BAE6FD'; ctx.fillRect(0, 130, 360, 40);
      const s = 24 + m * 2.2; D.rrect(ctx, x - s / 2, 130 - s, s, s, 6, '#F59E0B', '#92400E', 2); D.text(ctx, m + ' kg', x, 130 - s / 2, {size:12});
      if (F1) D.arrow(ctx, x - s / 2 - 10 - F1 * .8, 130 - s / 2, x - s / 2 - 4, 130 - s / 2, '#16A34A', 4, 11);
      if (F2) D.arrow(ctx, x + s / 2 + 10 + F2 * .8, 130 - s / 2, x + s / 2 + 4, 130 - s / 2, '#DC2626', 4, 11);
      out.innerHTML = `Applied net = ${F1} − ${F2} = <b>${app} N</b> · friction <b>${fmt(fric, 1)} N</b> · net force <b>${fmt(net, 1)} N</b><br>a = F/m = <b>${fmt(a, 2)} m/s²</b> · v = <b>${fmt(v, 2)} m/s</b><br><small>${Math.abs(net) < .01 ? (Math.abs(v) < .01 ? 'Balanced forces → stays at rest (1st law).' : 'Balanced forces → keeps moving at constant speed (1st law)!') : 'Unbalanced force → acceleration (2nd law: F = ma).'}</small>`;
    });
  }});

LAB.sim({id:'float', title:'Sink or float?', badge:'🧪 Density simulation', rule:{cls:[6, 11], subj:['Science', 'Physics', 'EVS'], re:/Fluids|Forces|Pressure|Materials Around Us|Floating|Solutes|Solids, Liquids/},
  intro:'Drop an object in a liquid. It floats if it is less dense than the liquid. Floating objects push aside their own weight of liquid.',
  build(el, L){
    const OBJ = {cork:['🍾 Cork', .24], wood:['🪵 Wood', .6], ice:['🧊 Ice', .92], plastic:['🧴 Plastic', .95], egg:['🥚 Egg', 1.03], stone:['🪨 Stone', 2.6], iron:['🔩 Iron', 7.9]};
    const LIQ = {water:['💧 Water', 1, '#7DD3FC'], salt:['🧂 Salt water', 1.2, '#A5F3FC'], oil:['🛢️ Oil', .9, '#FDE68A'], hg:['🪩 Mercury', 13.6, '#CBD5E1']};
    let o = 'wood', l = 'water', y = 20;
    const c = L.canvas(320, 230), out = L.out();
    L.seg(L.add('<div></div>'), Object.entries(OBJ).map(([k, v]) => [k, v[0]]), 'wood', v => { o = v; y = 10; });
    L.seg(L.add('<div></div>'), Object.entries(LIQ).map(([k, v]) => [k, v[0]]), 'water', v => { l = v; y = 10; });
    L.loop(dt => {
      const ro = OBJ[o][1], rl = LIQ[l][1], s = 46, surf = 80, bottom = 215;
      const target = ro < rl ? surf - s + s * ro / rl : bottom - s;
      y += (target - y) * Math.min(1, dt * 2.5);
      const ctx = c.ctx; D.clear(c, '#fff');
      ctx.fillStyle = LIQ[l][2]; ctx.fillRect(40, surf, 240, bottom - surf); ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.strokeRect(40, 40, 240, bottom - 40);
      D.rrect(ctx, 137, y, s, s, 8, ro > 2 ? '#64748B' : ro > 1 ? '#FDE68A' : ro > .8 ? '#E0F2FE' : '#D97706', '#1E293B', 2); D.text(ctx, OBJ[o][0].split(' ')[0], 160, y + s / 2, {size:22});
      const sub = clamp((y + s - surf) / s, 0, 1), W = ro, B = rl * sub;
      D.arrow(ctx, 200, y + s / 2, 200, y + s / 2 + 18 + W * 6, '#DC2626', 3, 9); D.text(ctx, 'weight', 226, y + s / 2 + 18, {size:10, color:'#DC2626'});
      if (B > .01) D.arrow(ctx, 120, y + s / 2, 120, y + s / 2 - 18 - B * 6, '#2563EB', 3, 9);
      out.innerHTML = `${OBJ[o][0]} density <b>${ro}</b> g/cm³ in ${LIQ[l][0]} <b>${rl}</b> g/cm³ → ${ro < rl ? `<b>floats</b> with ${Math.round(ro / rl * 100)}% under the surface` : '<b>sinks</b>'}<br><small>🔵 upthrust (buoyant force) = weight of liquid pushed aside (Archimedes). ${ro < rl ? 'Floating: upthrust = weight.' : 'Sinking: weight > maximum upthrust.'}</small>`;
    });
  }});

LAB.sim({id:'orbit', title:'Orbit maker', badge:'🧪 Gravity simulation', rule:{cls:[9, 11], subj:['Science', 'Physics'], re:/Gravitation|Forces Affect/},
  intro:'Launch a satellite sideways. Too slow and it falls, just right and it circles, faster still and it stretches into an ellipse, and beyond escape speed it never returns.',
  build(el, L){
    let k = 1, s = null, trail = [];
    const c = L.canvas(340, 300), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Launch speed (× circular speed)', .5, 1.6, .05, k, v => k = v);
    L.btn(L.add('<div class="row"></div>'), '🚀 Launch', () => { s = {x:170, y:150 - 90, vx:k * Math.sqrt(4000 / 90), vy:0}; trail = []; }, 'pri');
    L.loop(dt => {
      const ctx = c.ctx; D.clear(c, '#0F172A'); D.circle(ctx, 170, 150, 24, '#3B82F6'); D.text(ctx, '🌍', 170, 151, {size:30});
      if (s){ for (let i = 0; i < 8; i++){ const h = dt / 8, dx = 170 - s.x, dy = 150 - s.y, r = Math.hypot(dx, dy); if (r < 24){ s = null; break; } const a = 4000 / (r * r); s.vx += a * dx / r * h * 4; s.vy += a * dy / r * h * 4; s.x += s.vx * h * 4; s.y += s.vy * h * 4; }
        if (s){ trail.push([s.x, s.y]); if (trail.length > 900) trail.shift(); D.line(ctx, trail, '#FACC15', 1.5); D.text(ctx, '🛰️', s.x, s.y, {size:18}); } }
      out.innerHTML = `${k < .95 ? '⬇ Too slow: it spirals into an ellipse that hits Earth' : k <= 1.05 ? '⭕ Circular orbit: gravity provides exactly the centripetal force' : k < 1.41 ? '🥚 Elliptical orbit (Kepler’s 1st law)' : '🚀 Escape! Speed ≥ √2 × orbital speed = escape velocity'} <br><small>v<sub>orbit</sub> = √(GM/r) · v<sub>escape</sub> = √(2GM/r) ≈ 11.2 km/s from Earth's surface.</small>`;
    });
  }});

/* =====================================================================
   HEAT & TEMPERATURE
   ===================================================================== */
LAB.sim({id:'thermo', title:'Thermometer & scales', badge:'🧪 Temperature sandbox', rule:{cls:[6, 11], subj:['Science', 'Physics', 'Geography'], re:/Temperature|Thermal|Heat Balance/},
  intro:'Slide the temperature. See it in Celsius, Fahrenheit and Kelvin, and compare with everyday temperatures.',
  build(el, L){
    let C = 37;
    const c = L.canvas(320, 250), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Temperature (°C)', -40, 120, 1, C, v => { C = v; draw(); }, v => v + '°C');
    const MARK = [[-40, '🥶 −40: °C = °F!'], [0, '🧊 Ice melts'], [25, '🏠 Room'], [37, '🌡️ Body'], [45, '☀️ Haryana summer'], [100, '♨️ Water boils']];
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); const Y = t => 210 - (t + 40) / 160 * 180;
      D.rrect(ctx, 80, 18, 22, 200, 11, '#F1F5F9', '#334155', 2.5); D.circle(ctx, 91, 222, 18, '#EF4444', '#334155', 2.5); ctx.fillStyle = '#EF4444'; ctx.fillRect(86, Y(C), 10, 222 - Y(C));
      for (let t = -40; t <= 120; t += 10){ D.line(ctx, [[102, Y(t)], [110, Y(t)]], '#64748B', 1.5); D.text(ctx, t + '°', 70, Y(t), {size:10, color:'#64748B', align:'right'}); }
      MARK.forEach(([t, s]) => { D.line(ctx, [[112, Y(t)], [140, Y(t)]], '#CBD5E1', 1); D.text(ctx, s, 144, Y(t), {size:11, align:'left', color:Math.abs(C - t) < 3 ? '#DC2626' : '#475569'}); });
      out.innerHTML = `<span class="big">${C}°C</span> = <b>${fmt(C * 9 / 5 + 32, 1)}°F</b> = <b>${C + 273} K</b><br><small>F = C × 9/5 + 32 · K = C + 273 · A clinical thermometer reads 35–42°C; a lab thermometer −10 to 110°C.</small>`;
    }
    draw();
  }});

LAB.sim({id:'conduct', title:'Which rod conducts heat fastest?', badge:'🧪 Heat simulation', rule:{cls:[7, 11], subj:['Science', 'Physics'], re:/Heat Transfer|Thermal Properties|Heat/},
  intro:'Heat one end of a rod. Wax pins drop off as heat travels along it. Metals conduct heat quickly, wood and glass slowly.',
  build(el, L){
    const MAT = {copper:['🟠 Copper', 1], alu:['⚪ Aluminium', .7], iron:['⚫ Iron', .25], glass:['🥛 Glass', .03], wood:['🪵 Wood', .006]};
    let m = 'copper', T = Array(40).fill(25), t = 0;
    const c = L.canvas(360, 170), out = L.out();
    L.seg(L.add('<div></div>'), Object.entries(MAT).map(([k, v]) => [k, v[0]]), 'copper', v => { m = v; T = Array(40).fill(25); t = 0; });
    L.btn(L.add('<div class="row"></div>'), '↺ Cool & restart', () => { T = Array(40).fill(25); t = 0; });
    L.loop(dt => {
      t += dt; const k = MAT[m][1];
      for (let s = 0; s < 6; s++){ T[0] = 300; const n = T.slice(); for (let i = 1; i < 39; i++) n[i] = T[i] + k * .4 * (T[i - 1] - 2 * T[i] + T[i + 1]) * dt * 6; n[39] = n[38]; T = n; }
      const ctx = c.ctx; D.clear(c, '#fff');
      T.forEach((v, i) => { const h = clamp((v - 25) / 275, 0, 1); ctx.fillStyle = `rgb(${120 + h * 135},${120 - h * 60},${130 - h * 110})`; ctx.fillRect(40 + i * 7.5, 60, 8, 18); });
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2; ctx.strokeRect(40, 60, 300, 18);
      D.text(ctx, '🕯️', 30, 100, {size:26});
      [8, 16, 24, 32].forEach((i, k) => { const melted = T[i] > 62; D.text(ctx, '📌', 40 + i * 7.5, melted ? 140 : 90, {size:16}); if (!melted) D.circle(ctx, 40 + i * 7.5, 82, 5, '#FEF3C7', '#CA8A04', 1); });
      const dropped = [8, 16, 24, 32].filter(i => T[i] > 62).length;
      out.innerHTML = `${MAT[m][0]} · time <b>${fmt(t, 0)} s</b> · wax pins dropped: <b>${dropped} / 4</b><br><small>Conduction: heat passes from hot particles to neighbours along the rod. Good conductors: metals (copper best). Insulators: wood, glass, plastic — used for pan handles.</small>`;
    });
  }});

/* =====================================================================
   EARTH & SPACE
   ===================================================================== */
LAB.sim({id:'moon', title:'Phases of the Moon', badge:'🧪 Orbit simulation', rule:{cls:[5, 8], subj:['Science', 'EVS'], re:/Moon|Beyond Earth|Earth and Space|Skies/},
  intro:'The Sun always lights half the Moon. As the Moon goes around Earth, we see different amounts of that lit half.',
  build(el, L){
    let day = 7.4, play = false;
    const c = L.canvas(360, 220), ctl = L.controls(), out = L.out();
    const sd = L.slider(ctl, 'Day of the lunar month', 0, 29.5, .1, day, v => day = v, v => 'Day ' + Math.round(v));
    L.btn(L.add('<div class="row"></div>'), '⏯ Play a month', () => play = !play, 'pri');
    const NAMES = ['🌑 New moon (Amavasya)', '🌒 Waxing crescent', '🌓 First quarter', '🌔 Waxing gibbous', '🌕 Full moon (Purnima)', '🌖 Waning gibbous', '🌗 Last quarter', '🌘 Waning crescent'];
    L.loop(dt => {
      if (play){ day = (day + dt * 3) % 29.5; sd.set(+day.toFixed(1)); }
      const ctx = c.ctx; D.clear(c, '#0F172A'); const ph = day / 29.53 * TAU, ex = 110, ey = 110, R = 72;
      for (let y = 20; y < 210; y += 30) D.arrow(ctx, 4, y, 26, y, '#FACC15', 2, 7);
      D.text(ctx, '☀️ sunlight', 40, 12, {size:10, color:'#FDE68A'});
      D.circle(ctx, ex, ey, R, null, '#334155', 1);
      D.circle(ctx, ex, ey, 16, '#2563EB'); ctx.fillStyle = '#0F172A88'; ctx.beginPath(); ctx.arc(ex, ey, 16, -Math.PI / 2, Math.PI / 2); ctx.fill();
      const mx = ex + R * Math.cos(Math.PI + ph), my = ey - R * Math.sin(Math.PI + ph);
      D.circle(ctx, mx, my, 10, '#475569'); ctx.fillStyle = '#F8FAFC'; ctx.beginPath(); ctx.arc(mx, my, 10, Math.PI / 2, Math.PI * 1.5); ctx.fill();
      const cx = 280, cy = 110, r = 58; D.text(ctx, 'What we see from Earth', cx, 30, {size:11, color:'#CBD5E1'});
      D.circle(ctx, cx, cy, r, '#1E293B'); const wax = ph < Math.PI, lit = '#FEF9C3';
      ctx.fillStyle = lit; ctx.beginPath(); ctx.arc(cx, cy, r, wax ? -Math.PI / 2 : Math.PI / 2, wax ? Math.PI / 2 : Math.PI * 1.5); ctx.fill();
      const cs = Math.cos(ph); ctx.fillStyle = cs > 0 ? '#1E293B' : lit; ctx.beginPath(); ctx.ellipse(cx, cy, Math.abs(cs) * r, r, 0, 0, TAU); ctx.fill();
      const i = Math.round(ph / (TAU / 8)) % 8;
      out.innerHTML = `<b>${NAMES[i]}</b> · Day ${Math.round(day)} · ${Math.round((1 - cs) / 2 * 100)}% lit<br><small>Waxing = lit part growing (Shukla paksha) · Waning = shrinking (Krishna paksha). One cycle ≈ 29.5 days.</small>`;
    });
  }});

LAB.sim({id:'globe', title:'Spin the globe', badge:'🧊 Interactive 3D globe', rule:{cls:[5, 11], subj:['Social Science', 'Geography', 'EVS'], re:/Locating Places|Oceans and Continents|India—Location|Earth and Space|Geographical Diversity|World Geography|Climates of India/},
  intro:'Drag the globe. Lines of latitude run east to west; lines of longitude run from pole to pole. Tap anywhere to read its position.',
  build(el, L){
    const c = L.canvas(330, 300), s = D.spinner(c, {yaw:rad(-170), pitch:rad(18), speed:.25, auto:false}), out = L.out();
    let tap = [22, 79];
    const P = (la, lo) => [Math.cos(rad(la)) * Math.cos(rad(lo)), Math.sin(rad(la)), -Math.cos(rad(la)) * Math.sin(rad(lo))];
    const cx = 165, cy = 150, R = 125;
    let downAt = null;
    c.cv.addEventListener('pointerdown', e => downAt = c.pt(e));
    c.cv.addEventListener('pointerup', e => { const p = c.pt(e); if (!downAt || Math.hypot(p[0] - downAt[0], p[1] - downAt[1]) > 5) return;
      const X = (p[0] - cx) / R, Y = -(p[1] - cy) / R, Z2 = 1 - X * X - Y * Y; if (Z2 < 0) return; const Z = Math.sqrt(Z2);
      const cy2 = Math.cos(s.yaw), sy2 = Math.sin(s.yaw), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch);
      const y = Y * cp + Z * sp, Z0 = -Y * sp + Z * cp, x = X * cy2 - Z0 * sy2, z = X * sy2 + Z0 * cy2;
      tap = [deg(Math.asin(clamp(y, -1, 1))), deg(Math.atan2(-z, x))]; upd(); });
    const LINES = [[0, '#EF4444', 'Equator 0°'], [23.5, '#F59E0B', 'Tropic of Cancer 23½°N'], [-23.5, '#F59E0B', 'Tropic of Capricorn'], [66.5, '#38BDF8', 'Arctic Circle'], [-66.5, '#38BDF8', 'Antarctic Circle']];
    const PLACES = [['🇮🇳 New Delhi (Rewari is next door)', 28.6, 77.2], ['🇬🇧 Greenwich', 51.5, 0], ['🇺🇸 New York', 40.7, -74], ['🇯🇵 Tokyo', 35.7, 139.7], ['🇧🇷 Brasília', -15.8, -47.9], ['🇦🇺 Sydney', -33.9, 151.2], ['🇿🇦 Cape Town', -33.9, 18.4]];
    function upd(){
      const [la, lo] = tap, h = lo / 15;
      out.innerHTML = `📍 Latitude <b>${fmt(Math.abs(la), 1)}°${la >= 0 ? 'N' : 'S'}</b> · Longitude <b>${fmt(Math.abs(lo), 1)}°${lo >= 0 ? 'E' : 'W'}</b><br><small>${Math.abs(la) < 23.5 ? '🔥 Torrid zone (between the tropics)' : Math.abs(la) < 66.5 ? '🌤️ Temperate zone' : '🥶 Frigid zone'} · Local time ≈ GMT ${h >= 0 ? '+' : '−'} ${fmt(Math.abs(h), 1)} h (1° = 4 minutes). India uses 82½°E → IST = GMT + 5:30.</small>`;
    }
    L.loop(dt => {
      s.step(dt); const ctx = c.ctx; D.clear(c, '#0F172A');
      const g = ctx.createRadialGradient(cx - 40, cy - 40, 10, cx, cy, R); g.addColorStop(0, '#38BDF8'); g.addColorStop(1, '#1E3A8A'); D.circle(ctx, cx, cy, R, g);
      const path = (pts, col, lw, dash) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash); ctx.beginPath(); let pen = false;
        pts.forEach(p => { const q = D.rot(p, s.yaw, s.pitch); if (q[2] < 0){ pen = false; return; } const x = cx + q[0] * R, y = cy - q[1] * R; pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; }); ctx.stroke(); ctx.restore(); };
      for (let la = -75; la <= 75; la += 15) path(Array.from({length:73}, (_, i) => P(la, i * 5)), '#93C5FD55', 1);
      for (let lo = -180; lo < 180; lo += 15) path(Array.from({length:37}, (_, i) => P(-90 + i * 5, lo)), lo === 0 ? '#F472B6' : lo === 82.5 ? '#A3E635' : '#93C5FD55', lo === 0 ? 2.5 : 1);
      path(Array.from({length:37}, (_, i) => P(-90 + i * 5, 82.5)), '#A3E635', 2.2, [5, 4]);
      LINES.forEach(([la, col]) => path(Array.from({length:73}, (_, i) => P(la, i * 5)), col, la === 0 ? 2.5 : 1.8, la ? [6, 4] : null));
      PLACES.forEach(([n, la, lo]) => { const q = D.rot(P(la, lo), s.yaw, s.pitch); if (q[2] > .1){ D.circle(ctx, cx + q[0] * R, cy - q[1] * R, 3.5, '#FACC15'); D.text(ctx, n, cx + q[0] * R + 6, cy - q[1] * R - 8, {size:10, color:'#F8FAFC', align:'left'}); } });
      const q = D.rot(P(...tap), s.yaw, s.pitch); if (q[2] > 0) D.text(ctx, '📍', cx + q[0] * R, cy - q[1] * R - 8, {size:18});
      D.text(ctx, '🔴 Equator · 🟠 Tropics · 🔵 Polar circles · 🩷 Prime Meridian 0° · 🟢 82½°E (IST)', 165, 292, {size:9, color:'#CBD5E1'});
    });
    upd();
  }});

LAB.sim({id:'earthcut', title:'Inside the Earth', badge:'🩻 Cutaway view', rule:{cls:[7, 11], subj:['Social Science', 'Geography', 'Science'], re:/Interior|Shaping of the Earth|Landforms|Our Home: Earth|Origin and Evolution of the Earth|Structure and Physiography/},
  intro:'Slice open the Earth and travel down to the centre. Crust, mantle, outer core and inner core get hotter and denser.',
  build(el, L){
    let dpt = 0;
    const c = L.canvas(320, 320), ctl = L.controls(), out = L.out();
    L.slider(ctl, '⬇ Depth (km)', 0, 6371, 10, 0, v => { dpt = v; draw(); }, v => v + ' km');
    const LY = [['Crust', 0, 35, '#A16207', 'Solid rock: continents ~35 km, ocean floor ~5 km. We live here!', 'SiAl / SiMa'], ['Mantle', 35, 2900, '#EA580C', 'Hot, slowly flowing solid rock. Magma comes from its upper part (asthenosphere).', 'Silicates of Mg, Fe'], ['Outer core', 2900, 5150, '#FACC15', 'Liquid iron and nickel. Its movement makes Earth’s magnetic field.', 'NiFe (liquid)'], ['Inner core', 5150, 6371, '#FEF3C7', 'Solid iron–nickel ball under huge pressure.', 'NiFe (solid)']];
    const vis = d => d <= 35 ? d * 12 / 35 : d <= 2900 ? 12 + (d - 35) / 2865 * 60 : 72 + (d - 2900) / 3471 * 68;
    function draw(){
      const ctx = c.ctx; D.clear(c, '#0F172A'); const cx = 160, cy = 160, R = 140;
      D.circle(ctx, cx, cy, R, '#2563EB'); D.text(ctx, '🌍', cx - 60, cy - 60, {size:40});
      LY.forEach(l => { const r0 = R - vis(l[1]); ctx.fillStyle = l[3]; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r0, -Math.PI / 2, 0); ctx.closePath(); ctx.fill(); });
      LY.forEach(l => { const r0 = R - vis(l[1]); D.text(ctx, l[0], cx + (r0 - 8) * Math.cos(-.5) - 6, cy + (r0 - 8) * Math.sin(-.5) + 2, {size:11, color:'#1E293B', align:'right'}); });
      const pr = R - vis(dpt); D.circle(ctx, cx + pr * Math.cos(-Math.PI / 4), cy + pr * Math.sin(-Math.PI / 4), 7, '#EF4444', '#fff', 2);
      const L0 = LY.find(l => dpt >= l[1] && dpt <= l[2]) || LY[3];
      const temp = dpt <= 35 ? 15 + dpt * 25 : dpt <= 2900 ? 900 + (dpt - 35) / 2865 * 2800 : dpt <= 5150 ? 3700 + (dpt - 2900) / 2250 * 1300 : 5000 + (dpt - 5150) / 1221 * 1000;
      out.innerHTML = `<b>${L0[0]}</b> · depth <b>${dpt} km</b> · about <b>${Math.round(temp).toLocaleString('en-IN')}°C</b> · ${L0[5]}<br><small>${L0[4]} (Crust drawn thicker so you can see it — really it is like the skin of an apple.)</small>`;
    }
    draw();
  }});

LAB.sim({id:'watercycle', title:'Water cycle in motion', badge:'🔄 Animated loop', rule:{cls:[2, 12], subj:['Science', 'EVS', 'Geography', 'Social Science'], re:/Water|Weather|Climate|States of Water|Atmosphere/},
  intro:'The sun heats water and it evaporates. Vapour cools into clouds by condensation, falls as rain, and flows back to the sea.',
  build(el, L){
    let heat = 60, vap = [], drops = [], cloud = 20, raining = false;
    const c = L.canvas(360, 230), ctl = L.controls(), out = L.out();
    L.slider(ctl, '☀️ Sun heat', 0, 100, 5, heat, v => heat = v);
    L.loop(dt => {
      const ctx = c.ctx; const sky = ctx.createLinearGradient(0, 0, 0, 230); sky.addColorStop(0, '#BAE6FD'); sky.addColorStop(1, '#F0F9FF'); ctx.fillStyle = sky; ctx.fillRect(0, 0, 360, 230);
      D.circle(ctx, 40, 36, 18 + heat / 20, `rgba(250,204,21,${.4 + heat / 170})`);
      ctx.fillStyle = '#0EA5E9'; ctx.fillRect(0, 185, 180, 45);
      ctx.fillStyle = '#65A30D'; ctx.beginPath(); ctx.moveTo(170, 230); ctx.lineTo(180, 185); ctx.lineTo(240, 110); ctx.lineTo(290, 150); ctx.lineTo(360, 120); ctx.lineTo(360, 230); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -performance.now() / 40; ctx.beginPath(); ctx.moveTo(300, 150); ctx.quadraticCurveTo(230, 200, 150, 195); ctx.stroke(); ctx.setLineDash([]);
      if (Math.random() < heat / 100 * dt * 18) vap.push({x:20 + Math.random() * 150, y:185});
      vap = vap.filter(v => { v.y -= 30 * dt; v.x += 35 * dt; if (v.y < 60){ cloud += 1.5; return false; } return true; });
      vap.forEach(v => D.text(ctx, '〰', v.x, v.y, {size:12, color:'rgba(255,255,255,.95)'}));
      if (cloud > 70) raining = true; if (cloud < 25) raining = false;
      if (raining){ cloud -= dt * 9; if (Math.random() < .6) drops.push({x:230 + Math.random() * 90, y:70}); }
      drops = drops.filter(d => (d.y += 160 * dt) < 150); drops.forEach(d => D.line(ctx, [[d.x, d.y], [d.x - 2, d.y + 7]], '#2563EB', 2));
      const cs = 14 + cloud / 4; ctx.fillStyle = raining ? '#94A3B8' : '#fff'; [[-cs, 0], [0, -cs * .5], [cs, 0], [0, cs * .2]].forEach(([dx, dy]) => D.circle(ctx, 270 + dx, 55 + dy, cs, ctx.fillStyle));
      D.text(ctx, '1 Evaporation ⬆', 80, 150, {size:11, color:'#0369A1'}); D.text(ctx, '2 Condensation ☁', 270, 18, {size:11, color:'#334155'}); D.text(ctx, '3 Precipitation 🌧', 300, 100, {size:11, color:'#1D4ED8'}); D.text(ctx, '4 Collection ↩', 90, 214, {size:11, color:'#fff'});
      out.innerHTML = `☁️ Cloud water: <b>${Math.round(cloud)}</b> ${raining ? '· 🌧️ <b>Raining!</b>' : ''}<br><small>More heat → faster evaporation → clouds grow faster → more rain. The same water goes round and round — the water cycle never stops.</small>`;
    });
  }});

/* =====================================================================
   ECONOMICS & ACCOUNTANCY
   ===================================================================== */
LAB.sim({id:'market', title:'Demand & supply market', badge:'🧪 Market simulation', rule:{cls:[7, 12], subj:['Economics', 'Social Science'], re:/Market|Price|Demand|Supply|Consumer Behaviour|Production and Costs|Theory of the Firm|Microeconomics/},
  intro:'Where demand meets supply is the equilibrium price. Shift the curves and see the price move.',
  build(el, L){
    let ds = 0, ss = 0, P = 5;
    const c = L.canvas(330, 300), ctl = L.controls(), out = L.out();
    const sD = L.slider(ctl, 'Demand shift ⇄', -3, 3, .5, 0, v => { ds = v; draw(); }), sS = L.slider(ctl, 'Supply shift ⇄', -3, 3, .5, 0, v => { ss = v; draw(); });
    L.slider(ctl, 'Try a price ₹', 1, 9, .5, P, v => { P = v; draw(); });
    const row = L.add('<div class="row"></div>');
    [['📈 Incomes rise', 2, null], ['🌧️ Bad harvest', null, -2], ['🤖 New technology', null, 2], ['📉 Fashion changes', -2, null], ['↺', 0, 0]].forEach(([lbl, d, s]) => L.btn(row, lbl, () => { if (d != null) sD.set(d); if (s != null) sS.set(s); }));
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); const A = D.axes(c, [0, 12], [0, 12], {step:2, xl:'Quantity', yl:'Price ₹'});
      const Dp = q => 10 - .8 * (q - ds), Sp = q => 1 + .8 * (q - ss);
      D.plot(ctx, A, Dp, [0, 12], '#2563EB', 3.5); D.plot(ctx, A, Sp, [0, 12], '#DC2626', 3.5);
      D.text(ctx, 'D', A.X(11.4), A.Y(Dp(11.4)) - 10, {color:'#2563EB', size:14}); D.text(ctx, 'S', A.X(11.4), A.Y(Sp(11.4)) - 10, {color:'#DC2626', size:14});
      const Q = (9 + .8 * ds + .8 * ss) / 1.6, Pe = Dp(Q);
      D.line(ctx, [[A.X(0), A.Y(Pe)], [A.X(Q), A.Y(Pe)], [A.X(Q), A.Y(0)]], '#64748B', 1.5, [5, 4]); D.circle(ctx, A.X(Q), A.Y(Pe), 7, '#10B981', '#fff', 2);
      const qd = ds + (10 - P) / .8, qs = ss + (P - 1) / .8;
      D.line(ctx, [[A.X(0), A.Y(P)], [A.X(12), A.Y(P)]], '#F59E0B', 2);
      out.innerHTML = `Equilibrium: price <b>₹${fmt(Pe)}</b>, quantity <b>${fmt(Q)}</b><br>At ₹${P}: demand <b>${fmt(Math.max(0, qd))}</b>, supply <b>${fmt(Math.max(0, qs))}</b> → ${Math.abs(qd - qs) < .1 ? '✅ market clears' : qd > qs ? `<b>shortage</b> (excess demand ${fmt(qd - qs)}) → price rises` : `<b>surplus</b> (excess supply ${fmt(qs - qd)}) → price falls`}<br><small>Law of demand: price ↑ → quantity demanded ↓. Law of supply: price ↑ → quantity supplied ↑.</small>`;
    }
  }});

LAB.sim({id:'acceq', title:'Accounting equation balance', badge:'🧪 Accounts simulation', rule:{cls:[11, 12], subj:['Accountancy'], re:/Introduction to Accounting|Recording|Theory Base|Financial Statements|Trial Balance/},
  intro:'Every transaction has two sides. Click transactions and see Assets always equal Liabilities plus Capital.',
  build(el, L){
    const T = [['🏁 Start business with ₹1,00,000 cash', {cash:100000}, {cap:100000}], ['🪑 Buy furniture for cash ₹20,000', {cash:-20000, furn:20000}, {}], ['📦 Buy goods on credit ₹30,000', {stock:30000}, {cred:30000}], ['🏦 Take bank loan ₹50,000', {cash:50000}, {loan:50000}], ['💸 Pay creditor ₹10,000', {cash:-10000}, {cred:-10000}], ['🛍️ Sell goods costing ₹15,000 for ₹25,000 cash', {cash:25000, stock:-15000}, {cap:10000}], ['🏠 Pay rent ₹5,000', {cash:-5000}, {cap:-5000}], ['👜 Owner withdraws ₹8,000', {cash:-8000}, {cap:-8000}]];
    const S = {cash:0, furn:0, stock:0, cred:0, loan:0, cap:0}; let log = [];
    const pane = L.add('<div style="display:flex;flex-direction:column;gap:4px"></div>');
    T.forEach(t => L.btn(pane, t[0], () => { Object.entries({...t[1], ...t[2]}).forEach(([k, v]) => S[k] += v); log.unshift(t[0]); draw(); }).style.textAlign = 'left');
    L.btn(L.add('<div class="row"></div>'), '↺ Reset', () => { Object.keys(S).forEach(k => S[k] = 0); log = []; draw(); });
    const c = L.canvas(340, 200), out = L.out();
    const inr = v => '₹' + v.toLocaleString('en-IN');
    function draw(){
      const ctx = c.ctx; D.clear(c, '#fff'); const A = S.cash + S.furn + S.stock, Lb = S.cred + S.loan, mx = Math.max(1, A, Lb + S.cap), sc = 150 / mx;
      const stack = (x, parts) => { let y = 180; parts.forEach(([v, col, n]) => { if (v > 0){ D.rrect(ctx, x, y - v * sc, 90, v * sc, 4, col); if (v * sc > 14) D.text(ctx, n, x + 45, y - v * sc / 2, {size:10, color:'#fff'}); y -= v * sc; } }); };
      stack(40, [[S.cash, '#16A34A', 'Cash'], [S.furn, '#0EA5E9', 'Furniture'], [S.stock, '#8B5CF6', 'Stock']]);
      stack(210, [[S.cap, '#F59E0B', 'Capital'], [S.loan, '#DC2626', 'Loan'], [S.cred, '#EC4899', 'Creditors']]);
      D.text(ctx, 'ASSETS', 85, 192, {size:11}); D.text(ctx, 'LIABILITIES + CAPITAL', 255, 192, {size:11}); D.text(ctx, '=', 170, 110, {size:30, color:'#1E293B'});
      out.innerHTML = `Assets <b>${inr(A)}</b> = Liabilities <b>${inr(Lb)}</b> + Capital <b>${inr(S.cap)}</b> ${A === Lb + S.cap ? '✅ balanced' : '❌'}<br><small>${log[0] ? 'Last: ' + log[0] + ' · ' : ''}Dual aspect concept: every debit has an equal credit. Profit adds to capital; expenses and drawings reduce it.</small>`;
    }
    draw();
  }});

LAB.sim({id:'decay', title:'Radioactive decay', badge:'🧪 Nuclear simulation', rule:{cls:[12, 12], subj:['Physics'], re:/Nuclei/},
  intro:'Each nucleus decays at random, but half of any sample decays in one half-life, every time.',
  build(el, L){
    let hl = 4, t = 0, N = Array(100).fill(1), hist = [[0, 100]], run = true;
    const c = L.canvas(360, 220), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Half-life (s)', 1, 8, .5, hl, v => { hl = v; reset(); });
    L.btn(L.add('<div class="row"></div>'), '↺ Restart', reset, 'pri');
    function reset(){ t = 0; N = Array(100).fill(1); hist = [[0, 100]]; run = true; }
    L.loop(dt => {
      if (run){ t += dt; const p = 1 - Math.pow(.5, dt / hl); N = N.map(n => n && Math.random() < p ? 0 : n); const k = N.filter(Boolean).length; hist.push([t, k]); if (t > 30 || !k) run = false; }
      const ctx = c.ctx; D.clear(c, '#fff'); const k = N.filter(Boolean).length;
      N.forEach((n, i) => D.circle(ctx, 18 + (i % 10) * 15, 22 + (i / 10 | 0) * 18, 6, n ? '#22C55E' : '#CBD5E1'));
      D.line(ctx, [[180, 20], [180, 190], [350, 190]], '#475569', 1.5);
      D.plot(ctx, {X:x => 180 + x / 30 * 170, Y:y => 190 - y / 100 * 170}, x => 100 * Math.pow(.5, x / hl), [0, 30], '#94A3B8', 1.5);
      ctx.strokeStyle = '#16A34A'; ctx.lineWidth = 2.5; ctx.beginPath(); hist.forEach((h, i) => { const x = 180 + h[0] / 30 * 170, y = 190 - h[1] / 100 * 170; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
      out.innerHTML = `t = <b>${fmt(t, 1)} s</b> · undecayed nuclei <b>${k}</b> / 100 · expected ${fmt(100 * Math.pow(.5, t / hl), 1)}<br><small>N = N₀ e<sup>−λt</sup>, half-life T½ = 0.693/λ. After 1 half-life 50 remain, after 2 → 25, after 3 → 12.5…</small>`;
    });
  }});
})();
