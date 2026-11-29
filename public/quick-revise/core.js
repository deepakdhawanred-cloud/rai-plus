/* =====================================================================
   QUICK REVISE — CORE
   Registry, compact data format, drawing helpers and diagrams.
   Content lives in data/class-*.js and calls QR.add({...chapter...}).
   ===================================================================== */
(function(){
'use strict';

/* ---------- drawing helpers (usable inside data files) ---------- */
function pie(n, d, col){
  col = col || '#F97316';
  let s = '<svg viewBox="-34 -34 68 68"><circle r="31" fill="#FDE68A" stroke="#92400E" stroke-width="2.5"/>';
  for (let i = 0; i < d; i++){
    const a0 = i / d * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / d * 2 * Math.PI - Math.PI / 2;
    s += `<path d="M0 0L${(30*Math.cos(a0)).toFixed(2)} ${(30*Math.sin(a0)).toFixed(2)}A30 30 0 0 1 ${(30*Math.cos(a1)).toFixed(2)} ${(30*Math.sin(a1)).toFixed(2)}Z" fill="${i < n ? col : '#FFFBEB'}" stroke="#92400E" stroke-width="1.6"/>`;
    if (i < n) s += `<circle cx="${(16*Math.cos((a0+a1)/2)).toFixed(1)}" cy="${(16*Math.sin((a0+a1)/2)).toFixed(1)}" r="3" fill="#B91C1C"/>`;
  }
  return s + '</svg>';
}

/* an angle of d degrees, drawn with an arc */
function ang(d){
  const r = 40, a = d * Math.PI / 180;
  const x = (r * Math.cos(a)).toFixed(1), y = (-r * Math.sin(a)).toFixed(1);
  const ar = 14, ax = (ar * Math.cos(a)).toFixed(1), ay = (-ar * Math.sin(a)).toFixed(1);
  const arc = d === 90
    ? `<path d="M12 0V-12H0" fill="none" stroke="#F97316" stroke-width="3"/>`
    : `<path d="M${ar} 0A${ar} ${ar} 0 ${d > 180 ? 1 : 0} 0 ${ax} ${ay}" fill="${d > 180 ? 'rgba(249,115,22,.15)' : 'none'}" stroke="#F97316" stroke-width="3"/>`;
  return `<svg viewBox="-48 -48 96 96">${arc}<path d="M0 0H44M0 0L${x} ${y}" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round"/><circle r="3.5" fill="#1E293B"/></svg>`;
}

/* electric circuit symbols */
const W = 'stroke="#1E293B" stroke-width="3" fill="none" stroke-linecap="round"';
const SYM = {
  cell:   `<svg class="wide" viewBox="0 0 60 40"><path d="M4 20H26M34 20H56" ${W}/><path d="M26 6V34" ${W}/><path d="M34 13V27" stroke="#1E293B" stroke-width="6"/></svg>`,
  battery:`<svg class="wide" viewBox="0 0 60 40"><path d="M2 20H14M46 20H58M28 20H32" ${W}/><path d="M14 6V34M32 6V34" ${W}/><path d="M22 13V27M40 13V27" stroke="#1E293B" stroke-width="6"/></svg>`,
  bulb:   `<svg class="wide" viewBox="0 0 60 40"><path d="M2 20H18M42 20H58" ${W}/><circle cx="30" cy="20" r="12" ${W}/><path d="M22 12L38 28M38 12L22 28" ${W}/></svg>`,
  open:   `<svg class="wide" viewBox="0 0 60 40"><path d="M2 26H18M42 26H58M18 26L40 10" ${W}/><circle cx="18" cy="26" r="3" fill="#1E293B"/><circle cx="42" cy="26" r="3" fill="#1E293B"/></svg>`,
  closed: `<svg class="wide" viewBox="0 0 60 40"><path d="M2 26H58" ${W}/><circle cx="18" cy="26" r="3" fill="#1E293B"/><circle cx="42" cy="26" r="3" fill="#1E293B"/></svg>`,
  resistor:`<svg class="wide" viewBox="0 0 60 40"><path d="M2 20H12L16 10L22 30L28 10L34 30L40 10L46 30L48 20H58" ${W}/></svg>`
};

/* ---------- diagrams for "label" games: QR.svg.<name> ---------- */
const SVGS = {};
SVGS.plantCell = {w:400, h:300, svg:`
<rect width="400" height="300" fill="#F7FEE7"/>
<rect x="12" y="12" width="376" height="276" rx="34" fill="#BBF7D0" stroke="#15803D" stroke-width="12"/>
<rect x="32" y="32" width="336" height="236" rx="24" fill="#F0FDF4" stroke="#4ADE80" stroke-width="3"/>
<g fill="#BBF7D0"><circle cx="60" cy="60" r="3"/><circle cx="150" cy="45" r="2.5"/><circle cx="200" cy="80" r="3"/><circle cx="60" cy="160" r="3"/><circle cx="150" cy="250" r="3"/><circle cx="270" cy="250" r="2.5"/><circle cx="350" cy="140" r="3"/><circle cx="250" cy="55" r="2.5"/></g>
<ellipse cx="235" cy="160" rx="88" ry="66" fill="#BAE6FD" stroke="#0284C7" stroke-width="3"/>
<circle cx="95" cy="100" r="34" fill="#DDD6FE" stroke="#7C3AED" stroke-width="3"/><circle cx="103" cy="93" r="11" fill="#7C3AED"/>
<g stroke="#166534" stroke-width="2"><ellipse cx="95" cy="215" rx="26" ry="13" fill="#22C55E"/><path d="M78 215h34M83 209v12M95 207v16M107 209v12" fill="none"/>
<ellipse cx="335" cy="72" rx="20" ry="11" fill="#22C55E"/><ellipse cx="170" cy="252" rx="18" ry="9" fill="#22C55E"/></g>
<ellipse cx="335" cy="236" rx="25" ry="13" fill="#FDBA74" stroke="#C2410C" stroke-width="2.5"/>
<path d="M316 236q5-8 9 0t9 0t9 0t9 0" stroke="#C2410C" stroke-width="2" fill="none"/>`};

SVGS.animalCell = {w:400, h:300, svg:`
<rect width="400" height="300" fill="#FFF7ED"/>
<path d="M60 150C50 70 150 25 230 35C320 45 370 100 355 170C345 245 260 285 180 270C100 260 68 220 60 150Z" fill="#FED7AA" stroke="#EA580C" stroke-width="4"/>
<g fill="#FDBA74"><circle cx="160" cy="70" r="2.5"/><circle cx="300" cy="140" r="2.5"/><circle cx="220" cy="240" r="2.5"/><circle cx="95" cy="160" r="2.5"/><circle cx="320" cy="180" r="2.5"/></g>
<circle cx="190" cy="150" r="42" fill="#DDD6FE" stroke="#7C3AED" stroke-width="3"/><circle cx="198" cy="142" r="12" fill="#7C3AED"/>
<path d="M245 115q12 10 0 20t0 20t0 20t0 20" stroke="#0EA5E9" stroke-width="4" fill="none"/>
<path d="M260 112q12 10 0 20t0 20t0 20t0 20" stroke="#0EA5E9" stroke-width="4" fill="none"/>
<g fill="#0369A1"><circle cx="252" cy="120" r="2.5"/><circle cx="252" cy="160" r="2.5"/><circle cx="268" cy="140" r="2.5"/><circle cx="268" cy="182" r="2.5"/></g>
<ellipse cx="112" cy="105" rx="26" ry="12" fill="#FB923C" stroke="#C2410C" stroke-width="2.5" transform="rotate(-20 112 105)"/>
<path d="M92 110q5-9 9-1t9-1t9-1t9-1" stroke="#7C2D12" stroke-width="2" fill="none"/>
<ellipse cx="305" cy="225" rx="20" ry="10" fill="#FB923C" stroke="#C2410C" stroke-width="2.5"/>
<g stroke="#DB2777" stroke-width="5" fill="none" stroke-linecap="round"><path d="M100 212q30-14 60 0"/><path d="M104 224q26-12 52 0"/><path d="M110 236q20-9 40 0"/></g>
<circle cx="305" cy="92" r="11" fill="#F472B6" stroke="#BE185D" stroke-width="2"/><circle cx="325" cy="110" r="7" fill="#F472B6" stroke="#BE185D" stroke-width="2"/>`};

SVGS.plant = {w:400, h:300, svg:`
<rect width="400" height="300" fill="#F0F9FF"/>
<rect y="222" width="400" height="78" fill="#D6B48A"/><path d="M0 222H400" stroke="#92400E" stroke-width="3"/>
<g stroke="#A16207" stroke-width="3" fill="none" stroke-linecap="round"><path d="M200 222V292"/><path d="M200 240L172 262M200 240L228 262M200 262L178 282M200 262L222 282"/></g>
<path d="M200 222V78" stroke="#16A34A" stroke-width="8" stroke-linecap="round"/>
<ellipse cx="148" cy="150" rx="46" ry="20" fill="#22C55E" stroke="#15803D" stroke-width="2.5" transform="rotate(-25 148 150)"/>
<path d="M110 167L196 140" stroke="#15803D" stroke-width="2"/>
<ellipse cx="252" cy="120" rx="44" ry="18" fill="#22C55E" stroke="#15803D" stroke-width="2.5" transform="rotate(22 252 120)"/>
<path d="M204 104L290 136" stroke="#15803D" stroke-width="2"/>
<path d="M200 176H242" stroke="#16A34A" stroke-width="5"/><circle cx="250" cy="190" r="15" fill="#EF4444" stroke="#B91C1C" stroke-width="2.5"/>
<g fill="#F472B6" stroke="#DB2777" stroke-width="2"><circle cx="200" cy="48" r="14"/><circle cx="222" cy="64" r="14"/><circle cx="178" cy="64" r="14"/><circle cx="214" cy="86" r="13"/><circle cx="186" cy="86" r="13"/></g>
<circle cx="200" cy="68" r="11" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/>`};

SVGS.flower = {w:400, h:300, svg:`
<rect width="400" height="300" fill="#F0F9FF"/>
<path d="M200 300C197 265 203 230 200 182" stroke="#16A34A" stroke-width="9" fill="none" stroke-linecap="round"/>
<ellipse cx="158" cy="262" rx="36" ry="12" fill="#22C55E" transform="rotate(-25 158 262)"/>
<ellipse cx="122" cy="128" rx="84" ry="40" fill="#F9A8D4" stroke="#DB2777" stroke-width="2" transform="rotate(-28 122 128)"/>
<ellipse cx="278" cy="128" rx="84" ry="40" fill="#F9A8D4" stroke="#DB2777" stroke-width="2" transform="rotate(28 278 128)"/>
<ellipse cx="170" cy="192" rx="32" ry="10" fill="#15803D" transform="rotate(22 170 192)"/>
<ellipse cx="230" cy="192" rx="32" ry="10" fill="#15803D" transform="rotate(-22 230 192)"/>
<path d="M189 160Q172 128 158 96" stroke="#F59E0B" stroke-width="3.5" fill="none"/>
<path d="M211 160Q228 128 242 96" stroke="#F59E0B" stroke-width="3.5" fill="none"/>
<ellipse cx="156" cy="90" rx="11" ry="8" fill="#B45309"/><ellipse cx="244" cy="90" rx="11" ry="8" fill="#B45309"/>
<rect x="195" y="80" width="10" height="72" rx="5" fill="#84CC16" stroke="#4D7C0F" stroke-width="1.5"/>
<ellipse cx="200" cy="74" rx="17" ry="9" fill="#65A30D"/>
<ellipse cx="200" cy="166" rx="23" ry="21" fill="#BEF264" stroke="#4D7C0F" stroke-width="3"/>
<g fill="#FEF9C3" stroke="#4D7C0F" stroke-width="1"><circle cx="193" cy="162" r="4"/><circle cx="207" cy="162" r="4"/><circle cx="200" cy="174" r="4"/></g>`};

SVGS.atom = {w:400, h:300, svg:`
<rect width="400" height="300" fill="#EEF2FF"/>
<circle cx="200" cy="150" r="120" fill="none" stroke="#6366F1" stroke-width="2.5" stroke-dasharray="7 6"/>
<circle cx="200" cy="150" r="78" fill="none" stroke="#6366F1" stroke-width="2.5" stroke-dasharray="7 6"/>
<circle cx="200" cy="150" r="45" fill="#FEF3C7" stroke="#D97706" stroke-width="3"/>
<g fill="#EF4444" stroke="#991B1B" stroke-width="1.5"><circle cx="180" cy="135" r="10"/><circle cx="176" cy="158" r="10"/><circle cx="192" cy="168" r="10"/></g>
<g fill="#94A3B8" stroke="#334155" stroke-width="1.5"><circle cx="220" cy="135" r="10"/><circle cx="224" cy="158" r="10"/><circle cx="208" cy="168" r="10"/></g>
<g fill="#3B82F6" stroke="#1E3A8A" stroke-width="2"><circle cx="122" cy="150" r="8"/><circle cx="278" cy="150" r="8"/><circle cx="320" cy="150" r="8"/><circle cx="80" cy="150" r="8"/><circle cx="200" cy="270" r="8"/><circle cx="115" cy="235" r="8"/></g>`};

SVGS.eye = {w:400, h:300, svg:`
<rect width="400" height="300" fill="#F8FAFC"/>
<path d="M318 168L392 196" stroke="#F59E0B" stroke-width="22" stroke-linecap="round"/>
<circle cx="230" cy="150" r="105" fill="#FFFFFF" stroke="#64748B" stroke-width="5"/>
<path d="M300 72A105 105 0 0 1 300 228" fill="none" stroke="#EF4444" stroke-width="9"/>
<path d="M140 95Q72 150 140 205" fill="#E0F2FE" stroke="#0284C7" stroke-width="4"/>
<rect x="124" y="98" width="10" height="34" rx="4" fill="#92400E"/><rect x="124" y="168" width="10" height="34" rx="4" fill="#92400E"/>
<ellipse cx="156" cy="150" rx="15" ry="38" fill="#BAE6FD" stroke="#0369A1" stroke-width="3"/>
<path d="M156 112L150 92M156 188L150 208" stroke="#64748B" stroke-width="3"/>
<path d="M60 150H140" stroke="#FACC15" stroke-width="2" stroke-dasharray="6 5"/>`};

SVGS.neuron = {w:400, h:300, svg:`
<rect width="400" height="300" fill="#FDF4FF"/>
<g stroke="#A21CAF" stroke-width="4" fill="none" stroke-linecap="round"><path d="M95 130L50 95L30 100M50 95L45 70"/><path d="M92 168L55 205L35 205M55 205L55 232"/><path d="M80 150L28 150"/><path d="M110 118L105 70L90 55M105 70L122 52"/></g>
<circle cx="112" cy="150" r="36" fill="#F5D0FE" stroke="#A21CAF" stroke-width="4"/><circle cx="112" cy="150" r="12" fill="#A21CAF"/>
<path d="M148 150H330" stroke="#A21CAF" stroke-width="5"/>
<g fill="#FDE68A" stroke="#B45309" stroke-width="2"><rect x="162" y="138" width="34" height="24" rx="11"/><rect x="204" y="138" width="34" height="24" rx="11"/><rect x="246" y="138" width="34" height="24" rx="11"/><rect x="288" y="138" width="30" height="24" rx="11"/></g>
<g stroke="#A21CAF" stroke-width="4" fill="none" stroke-linecap="round"><path d="M330 150L362 120M330 150L370 150M330 150L362 182"/></g>
<g fill="#A21CAF"><circle cx="364" cy="118" r="6"/><circle cx="372" cy="150" r="6"/><circle cx="364" cy="184" r="6"/></g>`};

/* ---------- registry ---------- */
const QR = window.QR = {
  games:[], chapters:[], svg:SVGS, pie, ang, sym:SYM,
  colors:{'Science':'#10B981','Maths':'#6366F1','English':'#EC4899','Social Science':'#F59E0B','Physics':'#0EA5E9','Chemistry':'#8B5CF6','Biology':'#22C55E','Hindi':'#E11D48','Sanskrit':'#C026D3','Accountancy':'#0F766E','Business Studies':'#B45309','Economics':'#CA8A04','History':'#9A3412','Political Science':'#1D4ED8','Geography':'#15803D','EVS':'#65A30D'},
  add(ch){
    const key = `c${ch.cls}-${slug(ch.subject)}-${ch.ch != null ? ch.ch : slug(ch.chapter)}`;
    const c = {cls:ch.cls, subject:ch.subject, ch:ch.ch, chapter:ch.chapter, book:ch.book, icon:ch.icon, key, ids:[]};
    const existing = QR.chapters.find(x => x.key === key);
    QR._fill(existing || c, ch.games || []);
    if (!existing) QR.chapters.push(c);
  },
  /* add more games to a chapter that already exists: QR.more(cls, subject, chapterNumberOrName, games) */
  more(cls, subject, which, games){
    const c = QR.chapters.find(x => x.cls === cls && x.subject === subject && (x.ch === which || x.chapter === which));
    if (!c){ console.warn('QuickRevise: no chapter', cls, subject, which); return; }
    QR._fill(c, games);
  },
  _fill(c, games){
    games.forEach(g => {
      try {
        Object.assign(g, {cls:c.cls, subject:c.subject, chapter:c.chapter, ch:c.ch, chKey:c.key});
        g.id = g.id || `${c.key}-${c.ids.length + 1}`;
        normalize(g);
        QR.games.push(g); c.ids.push(g.id);
      } catch(e){ console.warn('QuickRevise: skipped a game in', c.key, e); }
    });
  }
};
function slug(s){
  const t = String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
  if (t) return t;
  let h = 5381; for (const c of String(s)) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;   // non-Latin names (e.g. Hindi) → short stable hash
  return 'h' + h.toString(36);
}

/* ---------- compact format → objects ---------- */
const parts = (s, max) => { const p = String(s).split('|').map(x => x.trim()); if (max && p.length > max) throw new Error('too many | in: ' + s); return p; };
const itm = (e, n) => e ? {e, n} : {t:n};
function normalize(g){
  if (g.ideas) g.ideas = g.ideas.map(x => typeof x === 'string' ? parts(x, 2) : x);
  const T = g.type;
  if (T === 'bins'){
    g.bins = g.bins.map(b => { if (typeof b !== 'string') return b; const [id, icon, label, sub] = parts(b, 4); return {id, icon, label, sub}; });
    g.items = g.items.map(s => { if (typeof s !== 'string') return s; const [bin, e, n, tip] = parts(s, 4); return Object.assign(itm(e, n), {bin, tip}); });
    g.items.forEach(it => { if (!g.bins.some(b => b.id === it.bin)) throw new Error('unknown bin ' + it.bin); });
  } else if (T === 'platter'){
    g.tagNames = g.tagNames || g.tags;
    g.items = g.items.map(s => { if (typeof s !== 'string') return s; const [e, n, t, a] = parts(s, 4); return {e, n, tags:t.split(/\s+/), also:a ? a.split(/\s+/) : []}; });
    g.rounds = g.rounds.map(s => { if (typeof s !== 'string') return s; const [tag, icon, label, hint, idea] = parts(s, 5); return {tag, icon, label, hint, idea}; });
  } else if (T === 'sequence'){
    g.items = g.items.map(s => { if (typeof s !== 'string') return s; const [e, n, sub] = parts(s, 3); return Object.assign(itm(e, n), {sub}); });
    if (typeof g.reveal === 'string'){ const [icon, title, text] = parts(g.reveal, 3); g.reveal = {icon, title, text}; }
  } else if (T === 'label'){
    if (typeof g.svg === 'string' && SVGS[g.svg]){ const d = SVGS[g.svg]; g.w = d.w; g.h = d.h; g.svg = d.svg; }
    g.spots = g.spots.map(s => Array.isArray(s) ? {x:s[0], y:s[1], n:s[2], e:s[3], fn:s[4]} : s);
  } else if (T === 'pairs'){
    g.pairs = g.pairs.map(p => p.map(s => { if (typeof s !== 'string') return s; const [e, n] = parts(s, 2); return itm(e, n); }));
  } else if (T === 'odd'){
    g.rounds = g.rounds.map(r => {
      if (!Array.isArray(r)) return r;
      const why = r[r.length - 1], items = r.slice(0, -1);
      const odd = items.findIndex(x => x.trim()[0] === '*');
      if (odd < 0) throw new Error('odd round without *');
      return {items:items.map(x => { const [e, n] = parts(x.replace(/^\s*\*/, ''), 2); return itm(e, n); }), odd, why};
    });
  } else if (T === 'swipe'){
    g.cards = g.cards.map(s => { if (typeof s !== 'string') return s; const [tf, text, fix] = parts(s, 3); return {fact:tf === 'T', text, fix}; });
  } else if (T === 'gaps'){
    g.lines = g.lines.map(s => typeof s === 'string' ? {s} : s);
    g.lines.forEach(l => { if (!/\[.+?\]/.test(l.s)) throw new Error('gap line without [blank]: ' + l.s); });
  } else throw new Error('unknown type ' + T);
  if (!g.icon) g.icon = '🎮';
  return g;
}
})();
