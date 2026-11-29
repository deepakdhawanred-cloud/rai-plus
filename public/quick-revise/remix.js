/* =====================================================================
   QUICK REVISE — REMIX
   Builds extra revision games for every chapter from the facts already
   in that chapter, so each concept is practised in several formats:
     🏆 Chapter Challenge  — mixed fact-or-myth cards from the whole chapter
     🎯 Odd One Out        — from sorting games
     ⚡ Lightning Sort     — timed sorting (Class 3 and up)
     🔗 Part & Job         — from labelled diagrams
   Each play draws a fresh random set of cards.
   Turn off by removing <script src="remix.js"> from index.html.
   ===================================================================== */
(function(){
'use strict';
const QR = window.QR;
const label = it => (it.e ? it.e + ' ' : '') + (it.n || it.t || '');
const named = it => !!(it.n || it.t);
const rnd = a => a[Math.random() * a.length | 0];
const isHindi = s => /[ऀ-ॿ]/.test(s);
const young = cls => cls <= 2;

/* facts → fact/myth cards. Cards are plain strings 'T|text|fix' / 'F|text|fix' */
function cardsFrom(g){
  const out = [];
  const tf = (ok, text, fix) => out.push(`${ok ? 'T' : 'F'}|${text}${fix ? '|' + fix : ''}`);
  if (g.type === 'bins'){
    const binName = id => { const b = g.bins.find(b => b.id === id); return b ? b.label : id; };
    g.items.filter(named).forEach(it => {
      const right = binName(it.bin);
      tf(true, `${label(it)} → ${right}`, it.tip || '');
      const wrong = g.bins.filter(b => b.id !== it.bin);
      if (wrong.length) tf(false, `${label(it)} → ${rnd(wrong).label}`, `${label(it)} → ${right}`);
    });
  } else if (g.type === 'pairs'){
    const ps = g.pairs.filter(p => named(p[0]) && named(p[1]));
    ps.forEach((p, k) => {
      tf(true, `${label(p[0])} ↔ ${label(p[1])}`);
      const others = ps.filter((_, j) => j !== k);
      if (others.length) tf(false, `${label(p[0])} ↔ ${label(rnd(others)[1])}`, `${label(p[0])} ↔ ${label(p[1])}`);
    });
  } else if (g.type === 'sequence' && g.items.length >= 3){
    const its = g.items;
    for (let n = 0; n < Math.min(4, its.length); n++){
      const a = Math.random() * (its.length - 1) | 0, b = a + 1 + (Math.random() * (its.length - a - 1) | 0);
      const A = label(its[a]), B = label(its[b]);
      const hi = isHindi(A + B);
      const before = (x, y) => hi ? `${x} पहले, ${y} बाद में` : `${x} comes before ${y}`;
      if (Math.random() < .5) tf(true, before(A, B)); else tf(false, before(B, A), before(A, B));
    }
  } else if (g.type === 'platter'){
    g.items.forEach(it => {
      const tags = it.tags.map(t => g.tagNames[t]).join(' + ');
      tf(true, `${label(it)} → ${tags}`);
      const wrong = Object.keys(g.tagNames).filter(t => !it.tags.includes(t) && !(it.also || []).includes(t));
      if (wrong.length) tf(false, `${label(it)} → ${g.tagNames[rnd(wrong)]}`, `${label(it)} → ${tags}`);
    });
  } else if (g.type === 'label'){
    g.spots.filter(s => s.fn).forEach((s, k, arr) => {
      tf(true, `${s.n}: ${s.fn}`);
      const o = arr.filter((_, j) => j !== k);
      if (o.length) tf(false, `${s.n}: ${rnd(o).fn}`, `${s.n}: ${s.fn}`);
    });
  } else if (g.type === 'swipe'){
    g.cards.forEach(c => tf(c.fact, c.text, c.fix));
  } else if (g.type === 'gaps'){
    const pool = [...new Set(g.lines.flatMap(l => [...l.s.matchAll(/\[(.+?)\]/g)].map(m => m[1])).concat(g.extra || []))];
    g.lines.forEach(l => {
      const ans = [...l.s.matchAll(/\[(.+?)\]/g)].map(m => m[1]);
      const full = l.s.replace(/\[(.+?)\]/g, '$1');
      tf(true, full);
      const wrongWords = pool.filter(w => !ans.includes(w));
      if (wrongWords.length && ans.length === 1) tf(false, l.s.replace(/\[(.+?)\]/, rnd(wrongWords)), full);
    });
  }
  return out;
}

/* sorting game → odd-one-out rounds: 3 from one group + 1 from another */
function oddFrom(g){
  const rounds = [];
  const groups = g.bins.map(b => ({b, items:g.items.filter(it => it.bin === b.id && (named(it) || it.e))}));
  groups.filter(gr => gr.items.length >= 3).forEach(gr => {
    const others = groups.filter(o => o !== gr && o.items.length);
    if (!others.length) return;
    for (let k = 0; k < 2; k++){
      const three = gr.items.slice().sort(() => Math.random() - .5).slice(0, 3);
      const og = rnd(others), odd = rnd(og.items);
      const all = three.map(it => (it.e || '') + '|' + (it.n || it.t || ''));
      const pos = Math.random() * 4 | 0;
      all.splice(pos, 0, '*' + (odd.e || '') + '|' + (odd.n || odd.t || ''));
      rounds.push(all.concat(`${label(odd)} → ${og.b.label} · others → ${gr.b.label}`));
    }
  });
  return rounds;
}

function remix(){
  const chapters = QR.chapters.slice();
  chapters.forEach(c => {
    const games = c.ids.map(id => QR.games.find(g => g.id === id)).filter(Boolean).filter(g => !g.auto);
    const add = [];
    const textOK = !young(c.cls);

    // 🏆 Chapter Challenge: mixed cards from every game in the chapter
    if (textOK){
      const pool = [...new Set(games.flatMap(cardsFrom))];
      if (pool.length >= 6) add.push({id:`${c.key}-mix-challenge`, auto:true, badge:'🏆 Challenge', title:'Chapter Challenge', icon:'🏆', type:'swipe', count:Math.min(10, pool.length), cards:pool});
    }
    // 🎯 Odd One Out from sorting games
    const sortGames = games.filter(g => g.type === 'bins' && g.bins.length >= 2 && !g.items.some(it => it.html));
    const oddRounds = sortGames.flatMap(oddFrom);
    if (oddRounds.length >= 3 && !games.some(g => g.type === 'odd'))
      add.push({id:`${c.key}-mix-odd`, auto:true, badge:'🎯 Spot it', title:'Odd One Out', icon:'🎯', type:'odd', count:Math.min(5, oddRounds.length), rounds:oddRounds});
    // ⚡ Lightning Sort: timed version of the biggest sorting game
    if (!young(c.cls)){
      const big = games.filter(g => g.type === 'bins' && g.items.length >= 6).sort((a, b) => b.items.length - a.items.length)[0];
      if (big) add.push({id:`${c.key}-mix-lightning`, auto:true, badge:'⚡ Timed', title:'Lightning Sort', icon:'⚡', type:'bins', timer:Math.max(30, big.items.length * 5),
        bins:JSON.parse(JSON.stringify(big.bins)), items:big.items.map(it => Object.assign({}, it, {tip:''})), showNames:big.showNames, prompt:'Beat the clock!'});
    }
    // 👆 Find the Match (Nursery–Class 5): see one card, tap its partner among four
    if (c.cls <= 5){
      const pg = games.filter(g => g.type === 'pairs' && g.pairs.length >= 4)[0];
      if (pg){
        const rounds = pg.pairs.map((p, k) => {
          const others = pg.pairs.filter((_, j) => j !== k).sort(() => Math.random() - .5).slice(0, 3).map(o => o[1]);
          const opts = others.slice(); const pos = Math.random() * 4 | 0; opts.splice(pos, 0, p[1]);
          return {q:label(p[0]) || 'Find the match', qsay:(p[0].n || p[0].t || ''), qe:p[0].e || '👆', items:opts.map(o => Object.assign({}, o)), odd:pos, why:`${label(p[0])} ↔ ${label(p[1])}`};
        }).filter(r => r.items.every(it => it.e || it.n || it.t || it.html));
        if (rounds.length >= 4) add.push({id:`${c.key}-mix-match`, auto:true, badge:'👆 Pick it', title:'Find the Match', icon:'👆', type:'odd', count:Math.min(6, rounds.length), rounds});
      }
    }
    // 🔗 Part & Job from labelled diagrams
    games.filter(g => g.type === 'label' && g.spots.filter(s => s.fn).length >= 4).slice(0, 1).forEach(g => {
      add.push({id:`${c.key}-mix-partjob`, auto:true, badge:'🔗 Match it', title:'Part & Job', icon:'🔗', type:'pairs', prompt:'Match each part to its job',
        pairs:g.spots.filter(s => s.fn).slice(0, 6).map(s => [{e:s.e || '', n:s.n}, {t:s.fn}])});
    });
    if (add.length) QR.more(c.cls, c.subject, c.ch != null ? c.ch : c.chapter, add);
  });
}
remix();
})();
