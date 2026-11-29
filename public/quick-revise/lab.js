/* =====================================================================
   QUICK REVISE — INTERACTIVE LAB
   "Learn it first": every chapter gets an explainer page that picks the
   most effective visual format for each idea in it:
     🔄 Animated cycle      — repeating processes (water cycle, science loop)
     ✏️ Whiteboard flow     — step-by-step processes, drawn as you watch
     🕰️ Timeline            — dated events
     🧠 Mind map / ⚖️ Compare — groups and classifications
     🩻 X-ray view          — scan a diagram, parts and jobs pop out
     🔗 Concept links       — what goes with what
     📊 Comparison matrix   — items × properties
     💬 Kinetic facts       — myth-buster typography
     ✨ Key terms           — the words that matter, dropped into place
     🔍 Spot the difference — why one item doesn't belong
     🧪 Simulations, 🧊 3D models, ⏱️ time-lapses — hand-built (sims.js)
     📄 One-page cheat sheet — every key idea, at the end
   "▶ Explain it to me" turns the page into a narrated motion-graphics tour.
   Content comes from the chapter's games, so every chapter has a lab.
   ===================================================================== */
(function(){
'use strict';
const QR = window.QR;
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const h = s => { const d = document.createElement('div'); d.innerHTML = s.trim(); return d.firstElementChild; };
const lab = it => it.html ? `<span class="art-s">${it.html}</span>${it.n ? ' ' + it.n : ''}` : it.img ? `<img class="art-s" src="${it.img}" alt="">${it.n ? ' ' + it.n : ''}` : (it.e ? it.e + ' ' : '') + (it.n || it.t || '');
const nm = it => it.n || it.t || it.e || '';
const isHi = s => /[ऀ-ॿ]/.test(s);
const hiOf = g => g.subject === 'Hindi' || g.subject === 'Sanskrit' || isHi(g.title || g.chapter || '');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const api = () => window.VISQuickRevision || {};
const muted = () => { try { return api().progress().mute; } catch(e){ return false; } };
const colorOf = s => QR.colors[s] || '#FF6B35';
const clsName = c => (api().clsName ? api().clsName(c) : 'Class ' + c);
const strip = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}️‍]/gu, ' ').replace(/[→↔⟶]/g, ', ').replace(/\s+/g, ' ').trim();

/* ---------- voice ---------- */
let VOICE_TOKEN = 0;
function speak(text){
  const t = strip(text), my = ++VOICE_TOKEN;
  const est = Math.max(1400, t.length * 62);
  return new Promise(res => {
    let done = false; const fin = () => { if (!done){ done = true; res(); } };
    if (!t){ return setTimeout(fin, 600); }
    if (muted() || !window.speechSynthesis || !window.SpeechSynthesisUtterance){ return setTimeout(fin, est); }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t);
      u.lang = isHi(t) ? 'hi-IN' : 'en-IN'; u.rate = .95;
      const v = speechSynthesis.getVoices().find(v => v.lang === u.lang) || speechSynthesis.getVoices().find(v => v.lang && v.lang.startsWith(u.lang.slice(0, 2)));
      if (v) u.voice = v;
      u.onend = u.onerror = () => { if (my === VOICE_TOKEN) setTimeout(fin, 250); else fin(); };
      speechSynthesis.speak(u);
      setTimeout(fin, est * 2.2 + 2500);          // never hang the tour
    } catch(e){ setTimeout(fin, est); }
  });
}
function hush(){ VOICE_TOKEN++; try { speechSynthesis.cancel(); } catch(e){} }

/* ---------- animation loop shared by simulations ---------- */
const LOOPS = new Set();
let rafOn = false, lastT = 0;
function tick(t){
  const dt = Math.min(.05, (t - (lastT || t)) / 1000); lastT = t;
  LOOPS.forEach(l => { if (l.sc.visible) try { l.fn(dt, t / 1000); } catch(e){ console.error(e); LOOPS.delete(l); } });
  if (LOOPS.size) requestAnimationFrame(tick); else { rafOn = false; lastT = 0; }
}
function addLoop(sc, fn){ LOOPS.add({sc, fn}); if (!rafOn){ rafOn = true; requestAnimationFrame(tick); } }

/* =====================================================================
   SCENE FORMATS — each returns {kind, badge, title, narr:[], steps, build(el) → {show(i), reset()}}
   ===================================================================== */
const F = {};

/* 🔄 animated cycle */
F.cycle = g => ({
  badge:'🔄 Animated cycle', title:g.title, steps:g.items.length, loop:true,
  narr:g.items.map((it, i) => `${i === 0 ? '' : hiOf(g) ? 'फिर, ' : 'Then, '}${nm(it)}${it.sub ? ': ' + it.sub : ''}.`).concat(g.reveal ? [`${g.reveal.title}. ${g.reveal.text || ''}`] : []),
  build(el){
    const n = g.items.length, R = 39;
    const pos = i => { const a = (-90 + 360 * i / n) * Math.PI / 180; return [50 + R * Math.cos(a), 50 + R * Math.sin(a)]; };
    const arrows = g.items.map((_, i) => { const a = (-90 + 360 * (i + .5) / n); const [x, y] = [50 + R * Math.cos(a * Math.PI / 180), 50 + R * Math.sin(a * Math.PI / 180)]; return `<path d="M-2.4 -2.2L1.6 0L-2.4 2.2" transform="translate(${x} ${y}) rotate(${a + 90})" fill="var(--c)"/>`; }).join('');
    el.innerHTML = `<div class="cyc"><svg viewBox="0 0 100 100" class="cyc-ring"><circle cx="50" cy="50" r="${R}" class="ring"/>${arrows}</svg>
      <div class="tok-arm"><i></i></div>
      ${g.items.map((it, i) => { const [x, y] = pos(i); return `<div class="cyc-n" style="left:${x}%;top:${y}%"><span>${it.e || (i + 1)}</span><b>${nm(it)}</b></div>`; }).join('')}
      <div class="cyc-c"><span class="cc-e"></span><b></b><small></small></div></div>
      ${g.reveal ? `<div class="reveal-line">${g.reveal.icon || '💡'} <b>${g.reveal.title}</b> ${g.reveal.text || ''}</div>` : ''}`;
    let turns = 0, last = -1;
    const arm = $('.tok-arm', el), nodes = $$('.cyc-n', el), c = $('.cyc-c', el);
    return {
      show(i){
        if (i >= n){ el.querySelector('.reveal-line') && el.querySelector('.reveal-line').classList.add('on'); return; }
        if (i <= last) turns++; last = i;
        arm.style.transform = `rotate(${360 * (turns + i / n)}deg)`;
        nodes.forEach((d, k) => d.classList.toggle('on', k === i));
        const it = g.items[i];
        c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
        $('.cc-e', c).textContent = it.e || (i + 1); $('b', c).textContent = nm(it); $('small', c).textContent = it.sub || '';
      },
      reset(){ last = -1; }
    };
  }
});

/* ✏️ whiteboard flow  /  🕰️ timeline */
F.flow = (g, timeline) => ({
  badge: timeline ? '🕰️ Animated timeline' : '✏️ Whiteboard flow', title:g.title, steps:g.items.length,
  narr:g.items.map((it, i) => `${timeline ? '' : (hiOf(g) ? 'चरण ' : 'Step ') + (i + 1) + '. '}${nm(it)}${it.sub ? ': ' + it.sub : ''}.`).concat(g.reveal ? [`${g.reveal.title}. ${g.reveal.text || ''}`] : []),
  build(el){
    el.innerHTML = `<div class="wb ${timeline ? 'tl' : ''}"><span class="hand">✍️</span>${g.items.map((it, i) => `
      ${i && !timeline ? '<div class="wb-ar"></div>' : ''}
      <div class="wb-b ${i % 2 ? 'r' : ''}"><svg class="wb-draw"><rect x="1.5" y="1.5" rx="12" pathLength="100"/></svg>
        <span class="wb-no">${timeline ? '●' : i + 1}</span><span class="wb-e">${it.e || ''}</span><span class="wb-t"><b>${nm(it)}</b>${it.sub ? `<small>${it.sub}</small>` : ''}</span></div>`).join('')}
      ${g.reveal ? `<div class="reveal-line">${g.reveal.icon || '💡'} <b>${g.reveal.title}</b> ${g.reveal.text || ''}</div>` : ''}</div>`;
    const boxes = $$('.wb-b', el), ars = $$('.wb-ar', el), hand = $('.hand', el);
    return {
      show(i){
        if (i >= boxes.length){ const r = $('.reveal-line', el); if (r) r.classList.add('on'); hand.style.opacity = 0; return; }
        const b = boxes[i], sv = b.querySelector('svg'), r = sv.firstElementChild, W = b.offsetWidth, H = b.offsetHeight;
        sv.setAttribute('viewBox', `0 0 ${W} ${H}`); r.setAttribute('width', Math.max(0, W - 3)); r.setAttribute('height', Math.max(0, H - 3));
        b.classList.add('on'); if (ars[i - 1]) ars[i - 1].classList.add('on');
        hand.style.opacity = 1; hand.style.top = (boxes[i].offsetTop + 6) + 'px'; hand.style.left = (boxes[i].offsetLeft + boxes[i].offsetWidth - 22) + 'px';
      },
      reset(){ boxes.forEach(b => b.classList.remove('on')); ars.forEach(a => a.classList.remove('on')); const r = $('.reveal-line', el); if (r) r.classList.remove('on'); }
    };
  }
});

/* 🧠 mind map  /  ⚖️ compare */
F.tree = g => {
  const vs = g.bins.length === 2;
  const of = b => g.items.filter(it => it.bin === b.id);
  return {
    badge: vs ? '⚖️ Side-by-side compare' : '🧠 Mind map', title:g.title, steps:g.bins.length,
    narr:g.bins.map(b => `${b.label}${b.sub ? ', ' + b.sub : ''}. ${hiOf(g) ? 'जैसे' : 'For example'}: ${of(b).slice(0, 5).map(nm).join(', ')}.`),
    build(el){
      el.innerHTML = `<div class="mm ${vs ? 'vs' : ''}"><div class="mm-c">${g.icon || '🧠'} ${g.title}</div>
        <div class="mm-bs" style="--n:${g.bins.length}">${g.bins.map((b, i) => `<div class="mm-b">
          <div class="mm-h"><span>${b.icon || '•'}</span><b>${b.label}</b>${b.sub ? `<small>${b.sub}</small>` : ''}</div>
          <div class="mm-l">${of(b).map((it, k) => `<span style="--k:${k}" ${it.tip ? `title="${String(it.tip).replace(/"/g, '&quot;')}"` : ''}>${lab(it)}</span>`).join('')}</div></div>${vs && !i ? '<div class="vs-badge">VS</div>' : ''}`).join('')}</div></div>`;
      const bs = $$('.mm-b', el);
      return { show(i){ if (bs[i]) bs[i].classList.add('on'); }, reset(){ bs.forEach(b => b.classList.remove('on')); } };
    }
  };
};

/* 🩻 X-ray scan with exploded callouts */
F.xray = g => {
  const spots = g.spots;
  return {
    badge:'🩻 X-ray view', title:g.title, steps:spots.length,
    narr:spots.map(s => `${strip(s.n)}${s.fn ? ': ' + s.fn : ''}.`),
    build(el){
      const W = g.w || 400, H = g.h || 300, P = 150, uid = 'x' + Math.random().toString(36).slice(2, 7);
      const L = [], Rr = [];
      spots.forEach((s, i) => (s.x < W / 2 ? L : Rr).push(i));
      const ly = {};
      [L, Rr].forEach(side => {
        side.sort((a, b) => spots[a].y - spots[b].y);
        const gap = Math.min(30, (H - 20) / Math.max(1, side.length));
        let y = 0; side.forEach(i => { y = Math.max(spots[i].y, y + gap); ly[i] = y; });
        const over = y - (H - 10); if (over > 0) side.forEach(i => ly[i] -= over);
        side.forEach((i, k) => { if (ly[i] < 12 + k * gap) ly[i] = 12 + k * gap; });
      });
      el.innerHTML = `<div class="xr"><svg viewBox="0 0 ${W + 2 * P} ${H}" class="xr-svg">
        <defs><clipPath id="${uid}"><rect class="xr-clip" x="${P}" y="0" width="0" height="${H}"/></clipPath>
        <filter id="${uid}f"><feColorMatrix type="matrix" values="-.6 -.6 -.6 0 1  -.3 -.3 -.3 0 1  0 0 0 0 1  0 0 0 1 0"/></filter></defs>
        <g transform="translate(${P} 0)" filter="url(#${uid}f)" opacity=".9">${g.svg}</g>
        <g clip-path="url(#${uid})"><g transform="translate(${P} 0)">${g.svg}</g></g>
        <rect class="xr-line" x="${P}" y="0" width="4" height="${H}"/>
        ${spots.map((s, i) => { const left = s.x < W / 2, tx = left ? P - 10 : P + W + 10, y = ly[i];
          return `<g class="xr-s" data-i="${i}"><polyline points="${P + s.x},${s.y} ${left ? P - 4 : P + W + 4},${y} ${tx},${y}" class="xr-ld"/>
          <circle cx="${P + s.x}" cy="${s.y}" r="7" class="xr-pin"/><text x="${tx}" y="${y + 5}" text-anchor="${left ? 'end' : 'start'}">${s.e ? s.e + ' ' : ''}${strip(s.n)}</text></g>`; }).join('')}
      </svg><div class="xr-cap">👆 Tap any part</div></div>`;
      const sv = $('svg', el), gs = $$('.xr-s', el), cap = $('.xr-cap', el);
      const clip = $('.xr-clip', el), line = $('.xr-line', el);
      const focus = i => {
        gs.forEach((x, k) => x.classList.toggle('hot', k === i));
        const s = spots[i]; cap.innerHTML = `<b>${s.e ? s.e + ' ' : ''}${s.n}</b>${s.fn ? ' — ' + s.fn : ''}`;
      };
      gs.forEach(x => x.addEventListener('click', () => { const i = +x.dataset.i; x.classList.add('on'); focus(i); speak(`${spots[i].n}. ${spots[i].fn || ''}`); }));
      let scanned = 0;
      return {
        show(i){
          const s = spots[i]; if (!s) return;
          scanned = Math.max(scanned, s.x + 20);
          clip.setAttribute('width', Math.min(W, scanned)); line.setAttribute('x', P + Math.min(W, s.x));
          gs[i].classList.add('on'); focus(i);
          if (i === spots.length - 1) setTimeout(() => { clip.setAttribute('width', W); line.setAttribute('x', P + W); }, 700);
        },
        reset(){ scanned = 0; clip.setAttribute('width', 0); line.setAttribute('x', P); gs.forEach(x => x.classList.remove('on', 'hot')); cap.textContent = '👆 Tap any part'; }
      };
    }
  };
};

/* 🔗 concept links */
F.links = g => ({
  badge:'🔗 Concept links', title:g.title, steps:g.pairs.length,
  narr:g.pairs.map(p => hiOf(g) ? `${nm(p[0])} — ${nm(p[1])}।` : `${nm(p[0])} goes with ${nm(p[1])}.`),
  build(el){
    el.innerHTML = `<div class="lk">${g.pairs.map(p => `<div class="lk-r"><span class="lk-a">${lab(p[0])}</span><i class="lk-w"></i><span class="lk-b">${lab(p[1])}</span></div>`).join('')}</div>`;
    const rs = $$('.lk-r', el);
    rs.forEach((r, i) => r.onclick = () => speak(`${nm(g.pairs[i][0])}. ${nm(g.pairs[i][1])}`));
    return { show(i){ if (rs[i]) rs[i].classList.add('on'); }, reset(){ rs.forEach(r => r.classList.remove('on')); } };
  }
});

/* 📊 comparison matrix */
F.matrix = g => {
  const tags = Object.keys(g.tagNames);
  return {
    badge:'📊 Comparison matrix', title:g.title, steps:g.items.length,
    narr:g.items.map(it => `${nm(it)}: ${it.tags.map(t => g.tagNames[t]).join(hiOf(g) ? ' और ' : ' and ')}.`),
    build(el){
      el.innerHTML = `<div class="mx-w"><table class="mx"><thead><tr><th></th>${tags.map(t => { const r = (g.rounds || []).find(r => r.tag === t); return `<th>${r && r.icon ? r.icon + '<br>' : ''}${g.tagNames[t]}</th>`; }).join('')}</tr></thead>
        <tbody>${g.items.map(it => `<tr><td>${lab(it)}</td>${tags.map(t => `<td>${it.tags.includes(t) ? '<i class="ok">✔</i>' : (it.also || []).includes(t) ? '<i class="pt">•</i>' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        <div class="mx-key">✔ rich in · • also has some</div>`;
      const rs = $$('tbody tr', el);
      return { show(i){ if (rs[i]) rs[i].classList.add('on'); }, reset(){ rs.forEach(r => r.classList.remove('on')); } };
    }
  };
};

/* 💬 kinetic typography myth-buster */
F.kinetic = g => ({
  badge:'💬 Kinetic facts', title:g.title, steps:g.cards.length,
  narr:g.cards.map(c => hiOf(g) ? (c.fact ? `सही। ${c.text}।` : `गलत: ${c.text}। सही है: ${c.fix || ''}।`) : (c.fact ? `Fact. ${c.text}.` : `Myth: ${c.text}. Truth: ${c.fix || 'not true'}.`)),
  build(el){
    el.innerHTML = `<div class="kt"><div class="kt-stage"></div><div class="kt-dots">${g.cards.map((_, i) => `<button data-i="${i}" aria-label="Card ${i + 1}"></button>`).join('')}</div></div>`;
    const st = $('.kt-stage', el), dots = $$('.kt-dots button', el);
    const words = s => String(s).split(/\s+/).map((w, k) => `<span class="w ${w.length > 6 || /^[A-Z0-9]/.test(w) ? 'big' : ''}" style="--k:${k}">${w}</span>`).join(' ');
    const show = i => {
      const c = g.cards[i]; if (!c) return;
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
      st.innerHTML = `<div class="kt-card ${c.fact ? 'fact' : 'myth'}"><span class="stamp">${hiOf(g) ? (c.fact ? '✔ सही' : '✖ गलत') : (c.fact ? '✔ FACT' : '✖ MYTH')}</span><p class="kt-t">${words(c.text)}</p>${!c.fact && c.fix ? `<p class="kt-fix">✔ ${words(c.fix)}</p>` : ''}</div>`;
    };
    dots.forEach(d => d.onclick = () => { show(+d.dataset.i); speak(g.cards[+d.dataset.i].text); });
    return { show, reset(){ st.innerHTML = ''; } };
  }
});

/* ✨ key terms dropped into sentences */
F.terms = g => ({
  badge:'✨ Key terms', title:g.title, steps:g.lines.length,
  narr:g.lines.map(l => l.s.replace(/\[(.+?)\]/g, '$1')),
  build(el){
    el.innerHTML = `<div class="tm">${g.lines.map(l => `<p class="tm-l">${l.s.replace(/\[(.+?)\]/g, '<b class="tm-k"><i>$1</i></b>')}</p>`).join('')}</div>`;
    const ls = $$('.tm-l', el);
    return { show(i){ if (ls[i]) ls[i].classList.add('on'); }, reset(){ ls.forEach(l => l.classList.remove('on')); } };
  }
});

/* 🔍 spot the difference */
F.diff = g => ({
  badge:'🔍 Spot the difference', title:g.title, steps:g.rounds.length,
  narr:g.rounds.map(r => hiOf(g) ? `${nm(r.items[r.odd])} अलग है। ${r.why || ''}` : `${nm(r.items[r.odd])} is the odd one. ${r.why || ''}`),
  build(el){
    el.innerHTML = `<div class="sd">${g.rounds.map(r => `<div class="sd-r"><div class="sd-it">${r.items.map((it, k) => `<span class="${k === r.odd ? 'odd' : ''}">${lab(it)}</span>`).join('')}</div><small>💡 ${r.why || ''}</small></div>`).join('')}</div>`;
    const rs = $$('.sd-r', el);
    return { show(i){ if (rs[i]) rs[i].classList.add('on'); }, reset(){ rs.forEach(r => r.classList.remove('on')); } };
  }
});

/* 🗺️ chapter map: an advance organiser built from the chapter's games */
F.cmap = (c, games) => {
  const G = games.filter(g => !g.auto).slice(0, 7);
  const leaves = g => (g.type === 'bins' ? g.bins.map(b => (b.icon ? b.icon + ' ' : '') + b.label) : g.type === 'label' ? g.spots.map(s => strip((s.e ? s.e + ' ' : '') + s.n)) : g.type === 'pairs' ? g.pairs.map(p => strip(lab(p[0]))) : g.type === 'sequence' ? g.items.map(it => strip(lab(it))) : g.type === 'platter' ? Object.values(g.tagNames) : g.type === 'swipe' ? g.cards.filter(x => x.fact).map(x => x.text) : g.type === 'gaps' ? g.lines.map(l => (l.s.match(/\[(.+?)\]/) || [])[1] || '') : []).filter(Boolean).slice(0, 3);
  const cut = (t, n) => { t = strip(t); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
  return {
    badge:'🗺️ Chapter map', title:hiOf(c) ? 'एक नज़र में' : 'The whole chapter at a glance', steps:G.length,
    narr:G.map(g => `${strip(g.title)}: ${leaves(g).map(strip).join(', ')}.`),
    build(el){
      const W = 420, H = 420, cx = W / 2, cy = H / 2, n = G.length;
      const br = G.map((g, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return {g, a, x:cx + Math.cos(a) * 112, y:cy + Math.sin(a) * 112}; });
      el.innerHTML = `<svg viewBox="-70 -10 ${W + 140} ${H + 20}" class="cmap">${br.map((b, i) => {
          const L = leaves(b.g); const ls = L.map((t, k) => { const a = b.a + (k - (L.length - 1) / 2) * .34, x = cx + Math.cos(a) * 178, y = cy + Math.sin(a) * 178, anc = Math.cos(a) > .25 ? 'start' : Math.cos(a) < -.25 ? 'end' : 'middle';
            return `<g class="cm-l"><line x1="${b.x}" y1="${b.y}" x2="${x}" y2="${y}" pathLength="1"/><circle cx="${x}" cy="${y}" r="4"/><text x="${x + (anc === 'start' ? 7 : anc === 'end' ? -7 : 0)}" y="${y + (anc === 'middle' ? (Math.sin(a) > 0 ? 15 : -8) : 4)}" text-anchor="${anc}">${cut(t, 16)}</text></g>`; }).join('');
          return `<g class="cm-b" data-i="${i}"><line x1="${cx}" y1="${cy}" x2="${b.x}" y2="${b.y}" pathLength="1" class="cm-trunk"/>${ls}<rect x="${b.x - 58}" y="${b.y - 17}" width="116" height="34" rx="12"/><text x="${b.x}" y="${b.y + 5}" text-anchor="middle" class="cm-bt">${b.g.icon || ''} ${cut(b.g.title, 15)}</text></g>`; }).join('')}
        <circle cx="${cx}" cy="${cy}" r="52" class="cm-c"/><foreignObject x="${cx - 48}" y="${cy - 40}" width="96" height="80"><div class="cm-ct">${cut(c.chapter, 40)}</div></foreignObject></svg>`;
      const bs = $$('.cm-b', el);
      bs.forEach((b, i) => b.onclick = () => { b.classList.add('on'); speak(`${strip(G[i].title)}. ${leaves(G[i]).join(', ')}`); });
      return { show(i){ if (bs[i]) bs[i].classList.add('on'); }, reset(){ bs.forEach(b => b.classList.remove('on')); } };
    }
  };
};

/* 🃏 flashcards: active recall built from every game in the chapter */
function cardsOf(games){
  const C = [], add = (f, b) => { if (f && b && C.length < 40) C.push([f, b]); };
  games.forEach(g => {
    if (g.auto) return;
    if (g.type === 'pairs') g.pairs.forEach(p => add(`${lab(p[0])}<small>${hiOf(g) ? 'इसका जोड़ा?' : g.title + ' — what goes with it?'}</small>`, lab(p[1])));
    else if (g.type === 'label') g.spots.forEach(sp => sp.fn && add(`${sp.e ? sp.e + ' ' : ''}${sp.n}<small>What does it do?</small>`, sp.fn));
    else if (g.type === 'bins') g.items.forEach(it => { const b = g.bins.find(b => b.id === it.bin); b && add(`${lab(it)}<small>${g.title}</small>`, `${b.icon || ''} ${b.label}`); });
    else if (g.type === 'gaps') g.lines.forEach(l => add(l.s.replace(/\[(.+?)\]/g, '_____'), l.s.replace(/\[(.+?)\]/g, '<b>$1</b>')));
    else if (g.type === 'swipe') g.cards.forEach(c => add(`${c.text}<small>True or false?</small>`, c.fact ? '✔ True' : `✖ False — ${c.fix || ''}`));
    else if (g.type === 'sequence') g.items.slice(0, -1).forEach((it, i) => add(`${lab(it)}<small>What comes next?</small>`, lab(g.items[i + 1])));
    else if (g.type === 'odd') g.rounds.forEach(r => add(`${r.items.map(lab).join(' · ')}<small>Which is the odd one?</small>`, `${lab(r.items[r.odd])}${r.why ? ' — ' + r.why : ''}`));
  });
  for (let i = C.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [C[i], C[j]] = [C[j], C[i]]; }
  return C.slice(0, 16);
}
F.cards = (cards, hi) => ({
  badge:'🃏 Flashcards · test yourself', title:hi ? 'खुद को परखो' : 'Can you remember?', steps:1, sim:true,
  narr:[hi ? 'अब खुद को परखो। कार्ड पलटो, उत्तर सोचो, फिर देखो।' : 'Now test yourself. Think of the answer first, then flip the card. Cards you miss come back again.'],
  build(el){
    let deck = cards.slice(), done = 0, flipped = false;
    el.innerHTML = `<div class="fc"><div class="fc-bar"><i></i></div><div class="fc-card" tabindex="0"><div class="fc-f"></div><div class="fc-b"></div></div>
      <div class="fc-acts"><button class="sbtn fc-again">😕 Again</button><button class="sbtn pri fc-flip">🔄 Flip</button><button class="sbtn fc-got">✅ Got it</button></div><small class="fc-n"></small></div>`;
    const card = $('.fc-card', el), f = $('.fc-f', el), b = $('.fc-b', el), bar = $('.fc-bar i', el), n = $('.fc-n', el);
    const draw = () => {
      card.classList.toggle('flip', flipped);
      bar.style.width = (done / cards.length * 100) + '%';
      if (!deck.length){ f.innerHTML = `<div class="bigbox">🏆</div><b>${hi ? 'सब याद है!' : 'All remembered!'}</b>`; b.innerHTML = ''; n.textContent = ''; $('.fc-acts', el).innerHTML = `<button class="sbtn pri fc-re">↻ ${hi ? 'फिर से' : 'Shuffle again'}</button>`; $('.fc-re', el).onclick = () => { deck = cards.slice().sort(() => Math.random() - .5); done = 0; flipped = false; build2(); }; return; }
      f.innerHTML = deck[0][0]; b.innerHTML = deck[0][1];
      n.textContent = `${done} / ${cards.length} ${hi ? 'याद' : 'remembered'} · ${deck.length} ${hi ? 'बाकी' : 'left'}`;
    };
    const build2 = () => { $('.fc-acts', el).innerHTML = `<button class="sbtn fc-again">😕 ${hi ? 'फिर से' : 'Again'}</button><button class="sbtn pri fc-flip">🔄 ${hi ? 'पलटो' : 'Flip'}</button><button class="sbtn fc-got">✅ ${hi ? 'याद है' : 'Got it'}</button>`; wire(); draw(); };
    const wire = () => {
      $('.fc-flip', el).onclick = card.onclick = () => { flipped = !flipped; draw(); if (flipped) speak(b.textContent); };
      $('.fc-again', el).onclick = () => { if (!deck.length) return; deck.push(deck.shift()); flipped = false; draw(); };
      $('.fc-got', el).onclick = () => { if (!deck.length) return; deck.shift(); done++; flipped = false; draw(); };
    };
    card.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); card.onclick(); } };
    build2();
    return { show(){}, reset(){} };
  }
});

/* choose the best format for a game's content */
function sceneFor(g){
  if (g.auto) return null;
  if (g.type === 'sequence'){
    const txt = (g.title + ' ' + (g.prompt || '') + ' ' + (g.reveal ? g.reveal.title + ' ' + g.reveal.text : '')).toLowerCase();
    if (/cycle|loop|repeat|again|चक्र|round and round/.test(txt) && g.items.length >= 3 && g.items.length <= 9) return F.cycle(g);
    const dated = g.items.filter(it => /\b\d{3,4}\b|\bBCE?\b|\bCE\b|century|ई\.|सदी/.test(nm(it) + ' ' + (it.sub || ''))).length;
    return F.flow(g, dated >= Math.ceil(g.items.length / 2));
  }
  if (g.type === 'bins') return F.tree(g);
  if (g.type === 'label') return F.xray(g);
  if (g.type === 'pairs') return F.links(g);
  if (g.type === 'platter') return F.matrix(g);
  if (g.type === 'swipe') return F.kinetic(g);
  if (g.type === 'gaps') return F.terms(g);
  if (g.type === 'odd') return F.diff(g);
  return null;
}

/* =====================================================================
   SIMULATION REGISTRY (filled by sims.js)
   LAB.sim({id, icon, title, badge, intro, rule:{cls:[a,b], subj:[..], re:/../}, build(el, L)})
   ===================================================================== */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SIMS = [], TASKS = {}, TKEY = 'vis-quickrev-tasks';
const taskStore = () => { try { return JSON.parse(localStorage.getItem(TKEY) || '{}'); } catch(e){ return {}; } };
function simsFor(c){
  return SIMS.filter(s => {
    const r = s.rule || {};
    if (r.cls && (c.cls < r.cls[0] || c.cls > r.cls[1])) return false;
    if (r.subj && !r.subj.includes(c.subject)) return false;
    if (r.keys && r.keys.includes(c.key)) return true;
    return r.re ? r.re.test(c.chapter) : !!r.keys && false;
  }).slice(0, 3);
}
function simScene(s, c){
  return {
    badge:s.badge || '🧪 Simulation', title:s.title, steps:1, sim:true, simId:s.id,
    narr:[typeof s.intro === 'function' ? s.intro(c) : (s.intro || s.title)],
    build(el, sc){
      el.classList.add('simbox');
      const L = mkL(el, sc, c);
      try { s.build(el, L, c); } catch(e){ console.error('sim', s.id, e); el.innerHTML = `<div class="empty">This simulation could not start.</div>`; }
      const T = TASKS[s.id];
      if (T && T.length){
        const hi = /[ऀ-ॿ]/.test(T[0]), key = c.key + ':' + s.id, st = taskStore(), done = st[key] || [];
        const box = h(`<div class="tasks"><b>🎯 ${hi ? 'करके देखो' : 'Try this'}</b>${T.map((t, i) => `<label class="task"><input type="checkbox" data-i="${i}" ${done.includes(i) ? 'checked' : ''}><span>${t}</span></label>`).join('')}<small class="task-n"></small></div>`);
        el.appendChild(box);
        const upd = () => { const d = $$('input', box).filter(x => x.checked).map(x => +x.dataset.i); const all = taskStore(); all[key] = d; try { localStorage.setItem(TKEY, JSON.stringify(all)); } catch(e){} $('.task-n', box).textContent = d.length === T.length ? (hi ? '🏅 सब पूरे!' : '🏅 All challenges done!') : `${d.length} / ${T.length}`; if (d.length === T.length) speak(hi ? 'शाबाश!' : 'Brilliant! All challenges done.'); };
        $$('input', box).forEach(x => x.onchange = upd); $('.task-n', box).textContent = `${done.length} / ${T.length}`;
      }
      return { show(){}, reset(){} };
    }
  };
}

/* helpers handed to each simulation */
function mkL(el, sc, c){
  const L = {
    cls:c.cls, subject:c.subject, chapter:c, speak, hush,
    add(html){ const n = typeof html === 'string' ? h(html) : html; el.appendChild(n); return n; },
    controls(){ return L.add('<div class="ctls"></div>'); },
    slider(box, label, min, max, step, val, fn, fmt){
      const id = 's' + Math.random().toString(36).slice(2, 8);
      const row = h(`<label class="ctl" for="${id}"><span class="ctl-l">${label}</span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"><output></output></label>`);
      (box || el).appendChild(row);
      const inp = $('input', row), out = $('output', row);
      const upd = () => { const v = +inp.value; out.textContent = fmt ? fmt(v) : v; fn && fn(v); };
      inp.addEventListener('input', upd); setTimeout(upd);
      return { get:() => +inp.value, set(v){ inp.value = v; upd(); }, el:row };
    },
    seg(box, opts, val, fn){
      const row = h(`<div class="seg">${opts.map(o => `<button data-v="${o[0]}" class="${o[0] === val ? 'on' : ''}">${o[1]}</button>`).join('')}</div>`);
      (box || el).appendChild(row);
      $$('button', row).forEach(b => b.onclick = () => { $$('button', row).forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); });
      setTimeout(() => fn(val));
      return row;
    },
    btn(box, label, fn, cls){ const b = h(`<button class="sbtn ${cls || ''}">${label}</button>`); b.onclick = fn; (box || el).appendChild(b); return b; },
    out(cls){ return L.add(`<div class="readout ${cls || ''}"></div>`); },
    canvas(w, hgt){
      const cv = h(`<canvas class="simcv" style="aspect-ratio:${w}/${hgt}"></canvas>`); el.appendChild(cv);
      const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = w * dpr; cv.height = hgt * dpr;
      const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
      const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * w / r.width, (e.clientY - r.top) * hgt / r.height]; };
      const drag = (down, move, up) => {
        let on = false;
        cv.addEventListener('pointerdown', e => { on = true; try { cv.setPointerCapture(e.pointerId); } catch(_){} down && down(...pt(e), e); e.preventDefault(); });
        cv.addEventListener('pointermove', e => { if (on) { move && move(...pt(e), e); e.preventDefault(); } });
        const stop = e => { if (on){ on = false; up && up(...pt(e), e); } };
        cv.addEventListener('pointerup', stop); cv.addEventListener('pointercancel', stop);
      };
      return {cv, ctx, w, h:hgt, pt, drag};
    },
    loop(fn){ addLoop(sc, fn); },
    css(){ return getComputedStyle(document.documentElement).getPropertyValue('--c').trim() || '#6366F1'; }
  };
  return L;
}

/* =====================================================================
   LAB PAGE
   ===================================================================== */
let CUR = null;
/* lab progress: a lab counts as done when the student reaches the end (or finishes the narrated tour) */
const LKEY = 'vis-quickrev-labs';
const labStore = () => { try { return JSON.parse(localStorage.getItem(LKEY) || '{}'); } catch(e){ return {}; } };
function markDone(c, how){
  const st = labStore(); if (st[c.key]) return; st[c.key] = Date.now();
  try { localStorage.setItem(LKEY, JSON.stringify(st)); } catch(e){}
  const payload = {source:'vis-quick-revision', type:'lab-complete', chapterKey:c.key, cls:c.cls, subject:c.subject, chapterNo:c.ch, chapter:c.chapter, how, at:new Date().toISOString()};
  try { if (window.parent !== window) window.parent.postMessage(payload, '*'); } catch(e){}
  try { api().onLabComplete && api().onLabComplete(payload); } catch(e){}
  const end = document.querySelector('.lab-end h3'); if (end) end.innerHTML = '✅ Lab complete! Now play it 🎮';
}
function scenesOf(c){
  const games = c.ids.map(id => QR.games.find(g => g.id === id)).filter(Boolean);
  const sc = games.map(sceneFor).filter(Boolean);
  const sims = simsFor(c).map(s => simScene(s, c));
  if (sims.length) sc.splice(Math.min(1, sc.length), 0, ...sims);
  const ideas = [], seen = new Set();
  games.forEach(g => (g.ideas || []).forEach(x => { const k = x.join('|'); if (!seen.has(k)){ seen.add(k); ideas.push(x); } }));
  if (games.filter(g => !g.auto).length >= 2) sc.unshift(F.cmap(c, games));
  const deck = cardsOf(games);
  if (deck.length >= 4) sc.push(F.cards(deck, hiOf(c)));
  if (g0IdeasMissing(ideas)) games.filter(g => g.reveal && g.reveal.title).forEach(g => ideas.push([g.reveal.icon || '💡', g.reveal.title + (g.reveal.text ? ' — ' + g.reveal.text : '')]));
  return {scenes:sc, ideas};
}
const g0IdeasMissing = ideas => ideas.length < 3;

function chapterByKey(key){ return QR.chapters.find(c => c.key === key); }
function labFor(key){ const c = chapterByKey(key); return c ? scenesOf(c) : null; }

function close(){
  if (!CUR) return;
  hush(); CUR.touring = false; CUR.io && CUR.io.disconnect(); CUR.io2 && CUR.io2.disconnect();
  LOOPS.forEach(l => { if (CUR.scenes.includes(l.sc)) LOOPS.delete(l); });
  window.removeEventListener('resize', CUR.onResize);
  if (CUR.onKey) document.removeEventListener('keydown', CUR.onKey);
  const chip = document.querySelector('.lesson-chip'); if (chip) chip.remove();
  document.body.classList.remove('present'); try { if (document.fullscreenElement) document.exitFullscreen(); } catch(e){}
  CUR = null;
}

function open(key, opt){
  opt = opt || {};
  const c = chapterByKey(key); if (!c) return false;
  close();
  const {scenes, ideas} = scenesOf(c);
  const color = colorOf(c.subject);
  document.documentElement.style.setProperty('--c', color);
  document.body.classList.toggle('young', c.cls <= 2);
  const app = $('#app');
  const methods = [...new Set(scenes.map(s => s.badge))];
  const titleWords = String(c.chapter).split(/\s+/);
  app.innerHTML = `
  <header class="ghead lab-head">
    <button class="x" aria-label="Close">✕</button>
    <div class="gtitle"><b>🔬 Lab · ${c.chapter}</b><small>${clsName(c.cls)} · ${c.subject}${c.ch != null ? ' · Ch ' + c.ch : ''}</small></div>
    <button class="hd-ic" id="present" title="Class mode (smartboard)" aria-label="Class mode">📽️</button>
    <button class="tour-btn" id="tour">▶ Explain</button>
  </header>
  <div class="lab">
    <section class="lab-intro">
      <div class="li-k">${clsName(c.cls)} · ${c.subject}${c.ch != null ? ' · Chapter ' + c.ch : ''}</div>
      <h1 class="li-t">${titleWords.map((w, k) => `<span style="--k:${k}">${w}</span>`).join(' ')}</h1>
      <div class="li-m">${methods.map(m => `<span>${m}</span>`).join('')}</div>
      <div class="li-steps"><span>👀 Watch</span><i>→</i><span>🧪 Try</span><i>→</i><span>📄 Recap</span><i>→</i><span>🎮 Play</span></div>
      <button class="go big-go" id="tour2">▶ Explain it to me</button>
      <small class="li-hint">${c.cls <= 2 ? 'Listen and watch 👂' : 'Narrated tour · or scroll and tap anything'}</small>
    </section>
    ${scenes.map((s, i) => `<section class="scene ${s.sim ? 'is-sim' : ''}" data-i="${i}">
      <div class="sc-h"><span class="sc-badge">${s.badge}</span><h3>${s.title}</h3>
        ${s.sim ? `<button class="sc-add" aria-label="Add to my lesson" title="Add to my lesson">${inLesson(c.key, s.simId) ? '✅' : '🎒'}</button><button class="sc-link" aria-label="Copy a link to this simulation" title="Copy link">🔗</button>` : ''}<button class="sc-say" aria-label="Explain this">🔊</button><button class="sc-re" aria-label="Replay">↻</button></div>
      <div class="sc-body"></div></section>`).join('')}
    ${ideas.length ? `<section class="scene cheat" data-cheat>
      <div class="sc-h"><span class="sc-badge">📄 One-page cheat sheet</span><h3>Remember this</h3><button class="sc-say" aria-label="Read it">🔊</button><button class="sc-print" aria-label="Print or save as PDF" title="Print / save as PDF">🖨️</button></div>
      <div class="cs-head">${c.chapter} · ${clsName(c.cls)} ${c.subject}</div>
      <div class="cs">${ideas.map((x, k) => `<div class="cs-i" style="--k:${k}"><span>${x[0] || '💡'}</span><p>${x[1] || x[0]}</p></div>`).join('')}</div></section>` : ''}
    <section class="lab-end">
      <h3>Ready? Now play it 🎮</h3>
      <div class="le-b"><button class="go" id="play">🎮 Play this chapter's games</button><button class="go ghost2" id="nextlab">Next chapter lab ›</button></div>
    </section>
  </div>
  <div class="tourbar" hidden><button id="tb-stop">⏸ Stop</button><span id="tb-lbl"></span><button id="tb-next">⏭</button></div>`;
  window.scrollTo(0, 0);
  try { history.replaceState(null, '', location.pathname + '?lab=' + encodeURIComponent(key) + (opt.sim ? '&sim=' + encodeURIComponent(opt.sim) : '')); } catch(e){}

  try { localStorage.setItem('vis-quickrev-last', JSON.stringify({key:c.key, at:Date.now()})); } catch(e){}
  const st = CUR = {c, scenes, touring:false, onResize:null};
  const secs = $$('.scene[data-i]');
  scenes.forEach((s, i) => {
    s.sec = secs[i]; s.visible = false; s.played = false;
    try { s.ctl = s.build($('.sc-body', s.sec), s); } catch(e){ console.error(e); $('.sc-body', s.sec).innerHTML = '<div class="empty">Could not draw this part.</div>'; s.ctl = {show(){}, reset(){}}; }
    s.auto = async () => {
      if (s.sim || s.running) return; s.running = true; s.ctl.reset();
      const n = s.steps + (s.narr.length > s.steps ? 1 : 0);
      for (let k = 0; k < n; k++){ if (!s.running || st !== CUR) return; s.ctl.show(k); await sleep(k < s.steps ? 950 : 400); }
      s.running = false;
      if (s.loop) s.idle = setTimeout(function spin(){ if (CUR !== st || st.touring || !s.visible){ s.idle = 0; return; } s.k = ((s.k || 0) + 1) % s.steps; s.ctl.show(s.k); s.idle = setTimeout(spin, 1800); }, 1800);
    };
    s.narrate = async () => {
      s.running = false; clearTimeout(s.idle); s.ctl.reset();
      for (let k = 0; k < Math.max(s.steps, s.narr.length); k++){
        if (st !== CUR || (st.touring === false && st.single !== s)) return;
        s.ctl.show(k); lbl(s.title + ` · ${Math.min(k + 1, s.narr.length)}/${s.narr.length}`);
        await speak(s.narr[k] || '');
      }
    };
    $('.sc-re', s.sec) && ($('.sc-re', s.sec).onclick = () => { hush(); st.single = null; s.running = false; clearTimeout(s.idle); s.auto(); });
    $('.sc-say', s.sec).onclick = async () => { if (st.touring) stopTour(); hush(); st.single = s; await s.narrate(); if (st.single === s) st.single = null; };
  });
  const cheat = $('[data-cheat]');
  if (cheat) $('.sc-print', cheat).onclick = () => { document.body.classList.add('print-cheat'); cheat.classList.add('seen'); setTimeout(() => { window.print(); setTimeout(() => document.body.classList.remove('print-cheat'), 500); }, 50); };
  if (cheat) $('.sc-say', cheat).onclick = () => { hush(); cheat.classList.add('seen'); speak((hiOf(c) ? 'याद रखो। ' : 'Remember. ') + ideas.map(x => x[1] || x[0]).join('. ')); };

  /* scrollytelling: play each part as it scrolls into view */
  st.io = new IntersectionObserver(es => es.forEach(e => {
    const i = e.target.dataset.i;
    if (e.target.hasAttribute('data-cheat')){ if (e.isIntersecting) e.target.classList.add('seen'); return; }
    const s = scenes[+i]; if (!s) return;
    s.visible = e.isIntersecting;
    e.target.classList.toggle('inview', e.isIntersecting);
    if (e.isIntersecting && !s.played && !st.touring){ s.played = true; s.auto(); }
    if (e.isIntersecting && s.loop && !s.idle && !s.running && s.played && !st.touring) s.auto();
  }), {threshold:.35});
  secs.forEach(x => st.io.observe(x)); if (cheat) st.io.observe(cheat);
  const endEl = $('.lab-end'); st.io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && scenes.filter(s => s.played).length >= Math.ceil(scenes.length * .6)) markDone(c, 'scrolled'); }), {threshold:.6}); st.io2.observe(endEl);

  const lbl = t => { const l = $('#tb-lbl'); if (l) l.textContent = t; };
  let skip = false;
  async function tour(){
    if (st.touring) return stopTour();
    st.touring = true; skip = false; $('.tourbar').hidden = false; $('#tour').textContent = '⏸ Stop';
    const HI = hiOf(c);
    await speak(HI ? `${c.chapter}। आइए समझें।` : `${c.chapter}. Let's understand it.`);
    for (const s of scenes){
      if (!st.touring || st !== CUR) return;
      s.sec.scrollIntoView({behavior:'smooth', block:'center'}); await sleep(650);
      s.running = false; clearTimeout(s.idle); s.played = true;
      skip = false;
      const n = Math.max(s.steps, s.narr.length);
      s.ctl.reset();
      for (let k = 0; k < n && !skip; k++){
        if (!st.touring || st !== CUR) return;
        s.ctl.show(k); lbl(`${s.badge} · ${s.title}`);
        await speak(s.narr[k] || '');
      }
    }
    if (st.touring && cheat){
      cheat.scrollIntoView({behavior:'smooth', block:'center'}); cheat.classList.add('seen'); lbl('📄 Cheat sheet');
      await speak((HI ? 'याद रखो। ' : 'Remember. ') + ideas.slice(0, 8).map(x => x[1] || x[0]).join('. '));
    }
    if (st.touring){ markDone(c, 'tour'); $('.lab-end').scrollIntoView({behavior:'smooth', block:'center'}); await speak(HI ? 'शाबाश! अब खेल खेलो।' : 'Well done! Now play the games to lock it in.'); }
    stopTour();
  }
  function stopTour(){ st.touring = false; hush(); const tb = $('.tourbar'); if (tb) tb.hidden = true; const b = $('#tour'); if (b) b.textContent = '▶ Explain'; }
  $('#tour').onclick = tour; $('#tour2').onclick = tour;
  $('#tb-stop').onclick = stopTour; $('#tb-next').onclick = () => { skip = true; hush(); };
  $('.x').onclick = () => { close(); try { history.replaceState(null, '', location.pathname); } catch(e){} api().home && api().home(c.cls, c.subject, c.key); };
  $('#play').onclick = () => { close(); const id = c.ids.find(id => !((api().progress() || {}).stars || {})[id]) || c.ids[0]; api().open && api().open(id); };
  const same = QR.chapters.filter(x => x.cls === c.cls && x.subject === c.subject && x.ids.length);
  const nx = same[(same.indexOf(c) + 1) % same.length];
  $('#nextlab').onclick = () => open(nx.key);
  if (nx === c) $('#nextlab').remove();

  /* 🔗 copy a link that opens this lab at one simulation */
  scenes.forEach(s => { const b = s.sim && $('.sc-link', s.sec); if (!b) return; b.onclick = async () => {
    const url = location.href.split('?')[0] + '?lab=' + encodeURIComponent(c.key) + '&sim=' + encodeURIComponent(s.simId);
    let ok = false; try { await navigator.clipboard.writeText(url); ok = true; } catch(e){}
    b.textContent = ok ? '✅' : '🔗'; if (!ok) window.prompt('Copy this link:', url); setTimeout(() => { b.textContent = '🔗'; }, 1500); }; });

  /* 🎒 add to lesson */
  scenes.forEach(s => { const b = s.sim && $('.sc-add', s.sec); if (!b) return; b.onclick = () => { const on = toggleLesson(c.key, s.simId); b.textContent = on ? '✅' : '🎒'; lessonChip(); }; });
  lessonChip();

  /* 📽️ class mode: big, full-screen, arrow keys move scene by scene */
  const stops = () => [$('.lab-intro'), ...secs, cheat, $('.lab-end')].filter(Boolean);
  const go = d => { const all = stops(), y = window.innerHeight * .3; let i = all.findIndex(el => el.getBoundingClientRect().bottom > y); if (i < 0) i = all.length - 1; const t = all[clamp(i + d, 0, all.length - 1)]; t.scrollIntoView({behavior:'smooth', block:'start'}); };
  st.onKey = e => { if (!document.body.classList.contains('present') || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')) return;
    if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(e.key) || (e.key === ' ' && e.target === document.body)){ e.preventDefault(); go(1); }
    else if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key)){ e.preventDefault(); go(-1); }
    else if (e.key === 'Escape') { document.body.classList.remove('present'); } };
  document.addEventListener('keydown', st.onKey);
  $('#present').onclick = () => { const on = document.body.classList.toggle('present');
    try { if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen(); } catch(e){}
    if (on) { let t = $('.present-tip'); if (!t){ t = document.createElement('div'); t.className = 'present-tip'; t.textContent = '📽️ Class mode · ↑ ↓ keys move between parts · Esc to exit'; document.body.appendChild(t); } t.classList.remove('hide'); setTimeout(() => t.classList.add('hide'), 3200); } };
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && st === CUR) document.body.classList.remove('present'); });

  if (opt.sim){ const t = scenes.find(s => s.simId === opt.sim); if (t) setTimeout(() => { t.sec.scrollIntoView({block:'start'}); window.scrollBy(0, -70); t.sec.classList.add('flash'); }, 80); }
  return true;
}

/* =====================================================================
   🎒 LESSON PLAYLISTS — teachers collect simulations from any chapter,
   present them in class mode, share a link and print a lesson plan.
   ===================================================================== */
const LSKEY = 'vis-quickrev-lesson';
const lessonGet = () => { try { const v = JSON.parse(localStorage.getItem(LSKEY) || 'null'); return v && Array.isArray(v.items) ? v : {title:'', items:[]}; } catch(e){ return {title:'', items:[]}; } };
const lessonSet = v => { try { localStorage.setItem(LSKEY, JSON.stringify(v)); } catch(e){} };
const inLesson = (k, id) => lessonGet().items.some(x => x.k === k && x.s === id);
function toggleLesson(k, id){ const L = lessonGet(), i = L.items.findIndex(x => x.k === k && x.s === id); if (i >= 0) L.items.splice(i, 1); else L.items.push({k, s:id}); lessonSet(L); return i < 0; }
function lessonChip(){
  let chip = document.querySelector('.lesson-chip'); const n = lessonGet().items.length;
  if (!n){ if (chip) chip.remove(); return; }
  if (!chip){ chip = document.createElement('button'); chip.className = 'lesson-chip'; document.body.appendChild(chip); chip.onclick = () => openLesson(); }
  chip.innerHTML = `🎒 My lesson · <b>${n}</b>`; chip.classList.remove('pop'); void chip.offsetWidth; chip.classList.add('pop');
}
const lessonLink = L => location.href.split('?')[0] + '?lesson=' + encodeURIComponent(L.items.map(x => x.k + '~' + x.s).join(',')) + (L.title ? '&t=' + encodeURIComponent(L.title) : '');
function parseLesson(str, title){ return {title:title || '', items:String(str || '').split(',').map(p => { const [k, s] = p.split('~'); return {k, s}; }).filter(x => chapterByKey(x.k) && SIMS.some(z => z.id === x.s))}; }

function readyLesson(cls, subj){
  const items = QR.chapters.filter(c => c.cls === cls && c.subject === subj && c.ids.length).map(c => { const z = simsFor(c)[0]; return z && {k:c.key, s:z.id}; }).filter(Boolean);
  const I = window.QRI18N, hi = I && I.lang === 'hi';
  return {title:hi ? `${I.tr(clsName(cls))} · ${I.subject(subj)} — दोहराई लैब` : `${clsName(cls)} · ${subj} — revision lab`, items, ready:true};
}
function openLesson(shared, cls){
  const mine = !shared, L = shared || lessonGet();
  if (cls == null){ try { const last = JSON.parse(localStorage.getItem('vis-quickrev-last') || 'null'); const lc = last && chapterByKey(last.key); cls = lc ? lc.cls : null; } catch(e){} }
  if (cls == null) cls = (L.items[0] && chapterByKey(L.items[0].k) || {}).cls; if (cls == null) cls = 10;
  const classes = [...new Set(QR.chapters.filter(c => c.ids.length).map(c => c.cls))].sort((a, b) => a - b);
  const subs = [...new Set(QR.chapters.filter(c => c.cls === cls && c.ids.length).map(c => c.subject))];
  close(); const app = $('#app'); document.documentElement.style.setProperty('--c', '#7C3AED'); document.body.classList.remove('young');
  const items = L.items.map(x => ({...x, c:chapterByKey(x.k), sim:SIMS.find(z => z.id === x.s)})).filter(x => x.c && x.sim);
  const esc = t => String(t).replace(/[&<>"]/g, m => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[m]));
  app.innerHTML = `
  <header class="ghead lab-head">
    <button class="x" aria-label="Close">✕</button>
    <div class="gtitle"><b>🎒 ${mine ? 'My lesson' : 'Shared lesson'}</b><small>${items.length} hands-on piece${items.length === 1 ? '' : 's'}</small></div>
    ${items.length ? '<button class="hd-ic" id="present" title="Class mode (smartboard)">📽️</button>' : ''}
  </header>
  <div class="lab">
    <section class="lab-intro ls-intro">
      <div class="li-k">🎒 Lesson playlist</div>
      ${mine ? `<input class="ls-title" id="ls-title" maxlength="80" placeholder="Name this lesson (e.g. Class 8 · Light — Period 3)" value="${esc(L.title)}">` : `<h1 class="li-t">${esc(L.title || 'Lesson')}</h1>`}
      ${items.length ? `<div class="ls-acts">
        <button class="go" id="ls-present">📽️ Present in class</button>
        <button class="go ghost2" id="ls-share">🔗 Copy lesson link</button>
        <button class="go ghost2" id="ls-print">🖨️ Lesson plan</button>
        ${mine ? '<button class="go ghost2" id="ls-clear">🗑️ Clear</button>' : '<button class="go ghost2" id="ls-save">📥 Save as my lesson</button>'}
      </div>` : `<p class="ls-empty">Your lesson is empty.<br>Open any chapter's <b>🔬 Lab</b> and tap <b>🎒</b> on a simulation, machine or memory game to add it here. Mix pieces from different chapters and classes, then present them one after another.</p>`}
    </section>
    ${mine || L.ready ? `<section class="ls-ready"><h3>📚 Ready-made revision lessons</h3><p class="ls-rp">One hands-on piece from every chapter, in order — open, present, or save and edit.</p>
      <select class="ls-cls" aria-label="Class">${classes.map(k => `<option value="${k}" ${k === cls ? 'selected' : ''}>${clsName(k)}</option>`).join('')}</select>
      <div class="ls-subs">${subs.map(sb => `<button class="ls-sub" data-s="${esc(sb)}" style="--c:${colorOf(sb)}">${sb}</button>`).join('')}</div></section>` : ''}
    ${items.map((x, i) => `<section class="scene is-sim ls-item" data-i="${i}" style="--c:${colorOf(x.c.subject)}">
      <div class="sc-h"><span class="sc-badge">${i + 1} · ${x.sim.badge || '🧪 Simulation'}</span><h3>${x.sim.title}</h3>
        ${mine ? `<button class="ls-mv" data-d="-1" aria-label="Move up" ${i ? '' : 'disabled'}>↑</button><button class="ls-mv" data-d="1" aria-label="Move down" ${i < items.length - 1 ? '' : 'disabled'}>↓</button><button class="ls-rm" aria-label="Remove">✕</button>` : ''}
        <button class="sc-say" aria-label="Explain this">🔊</button></div>
      <div class="ls-from">${clsName(x.c.cls)} · ${x.c.subject} · ${x.c.chapter} <button class="ls-open">open lab ›</button></div>
      <div class="sc-body"></div></section>`).join('')}
    <section class="lplan">
      <h2>Lesson plan: ${esc(L.title || 'Untitled lesson')}</h2>
      <p>Virat International School · Quick Revise Lab · ${new Date().toLocaleDateString('en-IN', {day:'numeric', month:'long', year:'numeric'})}</p>
      <ol>${items.map(x => `<li><b>${x.sim.title}</b> <i>(${x.sim.badge || 'Simulation'})</i><br><small>${clsName(x.c.cls)} · ${x.c.subject} · ${x.c.chapter}</small><p>${typeof x.sim.intro === 'function' ? x.sim.intro(x.c) : (x.sim.intro || '')}</p>${(TASKS[x.sim.id] || []).length ? `<p><b>Try this:</b> ${TASKS[x.sim.id].map((t, k) => `${k + 1}) ${t}`).join(' &nbsp; ')}</p>` : ''}</li>`).join('')}</ol>
      <div class="lp-notes"><b>Learning goal:</b><i></i><b>Teacher notes / homework:</b><i></i><i></i></div>
      <p class="lp-link">Open online: ${esc(lessonLink(L))}</p>
    </section>
  </div>`;
  const scenes = items.map(x => { const sc = simScene(x.sim, x.c); sc.visible = false; return sc; });
  const st = CUR = {c:null, scenes, touring:false, onResize:null};
  const secs = $$('.ls-item');
  secs.forEach((sec, i) => { scenes[i].sec = sec; try { scenes[i].ctl = scenes[i].build($('.sc-body', sec), scenes[i]); } catch(e){ console.error(e); }
    $('.sc-say', sec).onclick = () => { hush(); speak(scenes[i].narr[0] || ''); };
    $('.ls-open', sec).onclick = () => open(items[i].k, {sim:items[i].s});
    if (mine){
      $('.ls-rm', sec).onclick = () => { const v = lessonGet(); v.items.splice(i, 1); lessonSet(v); openLesson(); };
      $$('.ls-mv', sec).forEach(b => b.onclick = () => { const v = lessonGet(), j = i + +b.dataset.d; if (j < 0 || j >= v.items.length) return; [v.items[i], v.items[j]] = [v.items[j], v.items[i]]; lessonSet(v); openLesson(); });
    } });
  st.io = new IntersectionObserver(es => es.forEach(e => { const sc = scenes[+e.target.dataset.i]; if (sc) sc.visible = e.isIntersecting; }), {threshold:.1});
  secs.forEach(x => st.io.observe(x));
  $('.x').onclick = () => { close(); try { history.replaceState(null, '', location.pathname); } catch(e){} api().home && api().home(); };
  const cs = $('.ls-cls'); if (cs) cs.onchange = () => openLesson(shared, +cs.value);
  $$('.ls-sub').forEach(b => b.onclick = () => openLesson(readyLesson(cls, b.dataset.s), cls));
  const t = $('#ls-title'); if (t) t.oninput = () => { const v = lessonGet(); v.title = t.value; lessonSet(v); };
  const share = $('#ls-share'); if (share) share.onclick = async () => { const url = lessonLink(mine ? lessonGet() : L); let ok = false; try { await navigator.clipboard.writeText(url); ok = true; } catch(e){} if (!ok) window.prompt('Copy this link:', url); share.textContent = ok ? '✅ Link copied' : '🔗 Copy lesson link'; setTimeout(() => { share.textContent = '🔗 Copy lesson link'; }, 1800); };
  const pr = $('#ls-print'); if (pr) pr.onclick = () => { const cur = mine ? lessonGet() : L; $('.lplan h2').textContent = 'Lesson plan: ' + (cur.title || 'Untitled lesson'); $('.lp-link').textContent = 'Open online: ' + lessonLink(cur); document.body.classList.add('print-lesson'); setTimeout(() => { window.print(); setTimeout(() => document.body.classList.remove('print-lesson'), 500); }, 50); };
  const clr = $('#ls-clear'); if (clr) clr.onclick = () => { if (window.confirm('Remove all pieces from this lesson?')){ lessonSet({title:'', items:[]}); openLesson(); } };
  const sv = $('#ls-save'); if (sv) sv.onclick = () => { lessonSet({title:L.title, items:L.items.map(x => ({k:x.k, s:x.s}))}); openLesson(); };
  /* class mode */
  const stops = () => [$('.ls-intro'), ...secs].filter(Boolean);
  const go = d => { const all = stops(), y = window.innerHeight * .3; let i = all.findIndex(el => el.getBoundingClientRect().bottom > y); if (i < 0) i = all.length - 1; all[clamp(i + d, 0, all.length - 1)].scrollIntoView({behavior:'smooth', block:'start'}); };
  st.onKey = e => { if (!document.body.classList.contains('present') || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')) return;
    if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(e.key)){ e.preventDefault(); go(1); } else if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key)){ e.preventDefault(); go(-1); } else if (e.key === 'Escape') document.body.classList.remove('present'); };
  document.addEventListener('keydown', st.onKey);
  const pres = () => { const on = document.body.classList.toggle('present'); try { if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen(); } catch(e){} if (on && secs[0]) secs[0].scrollIntoView({behavior:'smooth', block:'start'}); };
  const p1 = $('#present'), p2 = $('#ls-present'); if (p1) p1.onclick = pres; if (p2) p2.onclick = () => { if (!document.body.classList.contains('present')) pres(); };
  try { history.replaceState(null, '', mine ? location.pathname + '?lesson' : lessonLink(L)); } catch(e){}
  window.scrollTo(0, 0);
  return true;
}

window.LAB = { lesson:cls => openLesson(null, cls), ready:(cls, subj) => openLesson(readyLesson(cls, subj), cls), openShared:(str, title) => openLesson(parseLesson(str, title)), lessonCount:() => lessonGet().items.length, lessonGet, tasks(o){ Object.assign(TASKS, o); }, TASKS, open, close, done:key => !!labStore()[key], doneAll:labStore, sim(s){ SIMS.push(s); }, sims:SIMS, simsFor, scenesOf, labFor, sceneFor, speak, hush, F };
})();
