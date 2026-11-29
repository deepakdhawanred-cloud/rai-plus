/* =====================================================================
   QUICK REVISE LAB — SIMULATIONS (6): second-layer Commerce, Economics,
   Geography, Civics, History, EVS + sentence builder for languages
   ===================================================================== */
(function(){
'use strict';
const LAB = window.LAB; if (!LAB || !LAB.D || !LAB.machine) return;
const D = LAB.D, TAU = Math.PI * 2, rad = d => d * Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (v, d=2) => { const x = +(+v).toFixed(d); return Object.is(x, -0) ? '0' : String(x); };
const inr = v => '₹' + Math.round(v).toLocaleString('en-IN');

/* =====================================================================
   🧩 SENTENCE BUILDER — tap word tiles into the right order
   ===================================================================== */
LAB.unscramble = U => LAB.sim({id:U.id, title:U.title, badge:'🧩 Sentence builder', rule:U.rule, intro:U.intro,
  build(el, L){
    const hi = /[ऀ-ॿ]/.test(U.items[0][0]);
    const T = hi ? {check:'✔ जाँचो', hint:'💡 संकेत', next:'अगला ›', ok:'✅ बिलकुल सही!', no:'❌ फिर से कोशिश करो — लाल शब्द गलत जगह हैं', tap:'शब्दों को सही क्रम में छुओ'} : {check:'✔ Check', hint:'💡 Hint', next:'Next ›', ok:'✅ Perfect!', no:'❌ Not yet — red words are in the wrong place', tap:'Tap the words in the right order'};
    let i = 0, pool = [], ans = [];
    const tgt = L.add('<div style="min-height:52px;display:flex;flex-wrap:wrap;gap:6px;padding:10px;border:2px dashed #CBD5E1;border-radius:14px;justify-content:center"></div>');
    const src = L.add('<div style="min-height:52px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:8px"></div>');
    const out = L.out(), row = L.add('<div class="row" style="justify-content:center"></div>');
    const words = () => U.items[i][0].split(' ');
    const load = () => { const w = words().map((t, k) => ({t, k})); do { pool = w.slice().sort(() => Math.random() - .5); } while (pool.length > 2 && pool.every((p, k) => p.k === k)); ans = []; out.innerHTML = `${T.tap}${U.items[i][1] ? ` · <small>${U.items[i][1]}</small>` : ''}`; draw(); };
    const chip = (w, cls) => `<button class="sbtn ${cls || ''}" style="font-size:17px">${w.t}</button>`;
    function draw(bad){
      tgt.innerHTML = ans.map((w, k) => chip(w, bad && bad[k] ? '' : 'pri').replace('class="sbtn ', `data-k="${k}" class="sbtn `).replace('style="', bad && bad[k] ? 'style="background:#FEE2E2;' : 'style="')).join('') || `<span style="color:#94A3B8">${hi ? 'यहाँ वाक्य बनेगा' : 'Your sentence appears here'}</span>`;
      src.innerHTML = pool.map((w, k) => chip(w).replace('class="sbtn ', `data-p="${k}" class="sbtn `)).join('');
      src.querySelectorAll('button').forEach(b => b.onclick = () => { if (!b.isConnected) return; const w = pool.splice(+b.dataset.p, 1)[0]; if (!w) return; ans.push(w); draw(); if (!pool.length) check(); });
      tgt.querySelectorAll('button').forEach(b => b.onclick = () => { if (!b.isConnected) return; const w = ans.splice(+b.dataset.k, 1)[0]; if (!w) return; pool.push(w); draw(); });
    }
    function check(){ ans = ans.filter(Boolean); const W = words(), bad = ans.map((w, k) => w.t !== W[k]); if (ans.length === W.length && !bad.some(Boolean)){ out.innerHTML = `${T.ok} <b>${U.items[i][0]}</b>${U.items[i][1] ? `<br><small>${U.items[i][1]}</small>` : ''}`; L.speak(U.items[i][0]); draw(); } else { out.innerHTML = T.no; draw(bad); } }
    L.btn(row, T.check, check, 'pri');
    L.btn(row, T.hint, () => { const W = words(); let k = 0; while (k < ans.length && ans[k].t === W[k]) k++; pool.push(...ans.splice(k)); const j = pool.findIndex(p => p.t === W[k]); if (j >= 0) ans.push(pool.splice(j, 1)[0]); draw(); });
    L.btn(row, T.next, () => { i = (i + 1) % U.items.length; load(); });
    load();
  }});
[
 {id:'u-abc', title:'Letters in order', rule:{cls:[-2, 0], subj:['English'], re:/Letter|ABC|Capital|Vowels/}, intro:'Put the letters in alphabetical order.', items:[['A B C D E', ''], ['F G H I J', ''], ['K L M N O', ''], ['P Q R S T', ''], ['U V W X Y Z', ''], ['a e i o u', 'the five vowels']]},
 {id:'u-hsvar', title:'स्वर क्रम से लगाओ', rule:{cls:[-2, 1], subj:['Hindi'], re:/स्वर|व्यंजन|मात्रा|वर्ण/}, intro:'अक्षरों को सही क्रम में लगाओ।', items:[['अ आ इ ई उ', ''], ['ऊ ए ऐ ओ औ', ''], ['क ख ग घ ङ', 'क-वर्ग'], ['च छ ज झ ञ', 'च-वर्ग'], ['ट ठ ड ढ ण', 'ट-वर्ग'], ['त थ द ध न', 'त-वर्ग'], ['प फ ब भ म', 'प-वर्ग']]},
 {id:'u-en-basic', title:'Build the sentence', rule:{cls:[1, 5], subj:['English'], re:/Phonics|One and Many|Naming|Opposites|Parts of Speech|Tenses|Same|Homophones|Kinds|Synonyms|Prepositions/}, intro:'Tap the words in the right order to make a sentence.', items:[['The cat is on the mat.', 'preposition "on" tells where'], ['I have two red apples.', 'number + adjective + noun'], ['She runs very fast.', 'adverb "very fast" tells how'], ['Where is my blue bag?', 'a question ends with ?'], ['We played football yesterday.', 'past tense with "yesterday"'], ['The birds are singing in the tree.', 'present continuous'], ['What a lovely day it is!', 'exclamatory sentence']]},
 {id:'u-en-mid', title:'Build the sentence', rule:{cls:[6, 8], subj:['English'], re:/Grammar|Articles|Opposites|Prepositions|Adjectives|Active|Modals|Conjunctions/}, intro:'Tap the words in the right order. Watch where the articles, modals and conjunctions go.', items:[['An honest man always tells the truth.', '"an" before a vowel sound (honest)'], ['You should drink plenty of water.', 'modal "should" + base verb = advice'], ['The letter was written by Meera.', 'passive voice: was + past participle'], ['He was tired but he kept walking.', '"but" joins contrasting ideas'], ['She sings more sweetly than her sister.', 'comparative adverb'], ['The book is under the table.', 'preposition of place'], ['Neither Ravi nor Sita was absent.', 'neither … nor']]},
 {id:'u-en-adv', title:'Build the sentence', rule:{cls:[9, 12], subj:['English'], re:/Reported|Subject|Determiners|Clauses|Editing|Tenses|Figures|Writing|Transformation|Poetic/}, intro:'Rebuild these sentences. They show clauses, reported speech and agreement.', items:[['She said that she was feeling tired.', 'reported speech: tense moves back'], ['The boy who won the race is my cousin.', 'relative clause describes "boy"'], ['If it rains, the match will be cancelled.', 'conditional clause'], ['Each of the students has submitted the work.', '"each" takes a singular verb'], ['Hardly had I reached when it started raining.', 'inversion after "hardly"'], ['Although he was ill, he attended the class.', 'concession clause'], ['The news on the radio is encouraging.', '"news" is singular']]},
 {id:'u-hi', title:'वाक्य बनाओ', rule:{cls:[2, 12], subj:['Hindi'], re:/संज्ञा|सर्वनाम|विशेषण|क्रिया|लिंग|वचन|काल|कारक|वाच्य|वाक्य|विराम|मुहावरे|शब्द|विलोम|पर्यायवाची|उपसर्ग|संधि|समास|लोकोक्ति|अलंकार|रस|छंद|गिनती|उल्टे|साहित्य|जनसंचार/}, intro:'शब्दों को सही क्रम में छूकर वाक्य बनाओ।', items:[['राम ने लाल गेंद फेंकी।', 'कर्ता + ने + विशेषण + संज्ञा + क्रिया'], ['बच्चे मैदान में खेल रहे हैं।', 'अधिकरण कारक "में"'], ['मेरी माँ स्वादिष्ट खाना बनाती है।', 'विशेषण "स्वादिष्ट"'], ['कल हम चिड़ियाघर जाएँगे।', 'भविष्यत् काल'], ['सीता ने पत्र लिखा।', 'भूतकाल, "ने" का प्रयोग'], ['पेड़ से पत्ते गिर रहे हैं।', 'अपादान कारक "से"'], ['मोहन के द्वारा पुस्तक पढ़ी गई।', 'कर्मवाच्य']]},
 {id:'u-sk', title:'वाक्यरचना (संस्कृतम्)', rule:{cls:[6, 12], subj:['Sanskrit'], re:/./}, intro:'पदानि उचितक्रमेण स्थापयत।', items:[['रामः पुस्तकं पठति।', 'कर्ता (प्रथमा) + कर्म (द्वितीया) + क्रिया'], ['बालकाः क्रीडाक्षेत्रे क्रीडन्ति।', 'सप्तमी — क्षेत्रे (में)'], ['अहं विद्यालयं गच्छामि।', 'उत्तमपुरुषः'], ['सीता रामेण सह वनं गच्छति।', '"सह" योगे तृतीया'], ['वृक्षात् पत्राणि पतन्ति।', 'पञ्चमी — अपादानम्'], ['गुरवे नमः।', '"नमः" योगे चतुर्थी'], ['त्वं किं करोषि?', 'मध्यमपुरुषः']]}
].forEach(LAB.unscramble);

/* =====================================================================
   COMMERCE & ECONOMICS
   ===================================================================== */
LAB.sim({id:'costs', title:'Cost curves & the firm', badge:'🧪 Firm simulation', rule:{cls:[11, 12], subj:['Economics'], re:/Production and Costs|Theory of the Firm|Perfect Competition|Market Equilibrium|Producer/},
  intro:'Marginal cost cuts average cost at its lowest point. A competitive firm produces where price equals marginal cost, and shuts down if price falls below average variable cost.',
  build(el, L){
    let P = 14;
    const cv = L.canvas(340, 280), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Market price ₹', 4, 30, .5, P, v => { P = v; draw(); });
    const TFC = 100, TVC = q => 20 * q - 3 * q * q + .2 * q ** 3, MC = q => 20 - 6 * q + .6 * q * q, AVC = q => 20 - 3 * q + .2 * q * q, AC = q => TFC / q + AVC(q);
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const A = D.axes(cv, [0, 15], [0, 40], {step:3, stepY:10, xl:'output q', yl:'₹'});
      D.plot(ctx, A, q => q > .5 ? AC(q) : NaN, [.5, 15], '#2563EB', 2.5); D.plot(ctx, A, AVC, [0, 15], '#16A34A', 2.5); D.plot(ctx, A, MC, [0, 15], '#DC2626', 2.5);
      D.line(ctx, [[A.X(0), A.Y(P)], [A.X(15), A.Y(P)]], '#F59E0B', 2.5); D.text(ctx, 'P = MR', A.X(14), A.Y(P) - 9, {size:10, color:'#B45309'});
      const disc = 36 - 2.4 * (20 - P); let q = disc >= 0 ? (6 + Math.sqrt(disc)) / 1.2 : 5; q = clamp(q, 5, 15);
      const shut = P < 8.75;
      if (!shut){ D.circle(ctx, A.X(q), A.Y(P), 6, '#F59E0B', '#fff', 2); ctx.fillStyle = (P >= AC(q) ? '#16A34A' : '#DC2626') + '33'; ctx.fillRect(A.X(0), Math.min(A.Y(P), A.Y(AC(q))), A.X(q) - A.X(0), Math.abs(A.Y(P) - A.Y(AC(q)))); }
      const profit = shut ? -TFC : P * q - TFC - TVC(q);
      out.innerHTML = shut ? `🛑 Price ₹${P} is below the minimum AVC (₹8.75) → <b>shut down</b>, loss = fixed cost ₹${TFC}.` : `Produce where P = MC: q ≈ <b>${fmt(q, 1)}</b> · AC = ₹${fmt(AC(q), 1)} · ${profit >= 0 ? `<b>profit ₹${fmt(profit, 0)}</b>` : `<b>loss ₹${fmt(-profit, 0)}</b> (still better than shutting down)`}<br><small><span style="color:#DC2626">■ MC</span> <span style="color:#2563EB">■ AC</span> <span style="color:#16A34A">■ AVC</span> · break-even where P = minimum AC.</small>`;
    }
    draw();
  }});

LAB.sim({id:'valadd', title:'Value added & double counting', badge:'🎞️ Production chain', rule:{cls:[10, 12], subj:['Economics', 'Social Science'], re:/National Income|Macroeconomics: Introduction|Sectors|Development/},
  intro:'Count only the value each producer adds, or count the final good. Adding up every sale counts the wheat three times.',
  build(el, L){
    const S = [['👨‍🌾', 'Farmer', 'wheat', 100], ['🏭', 'Miller', 'flour', 150], ['🥖', 'Baker', 'bread', 210], ['🏪', 'Shop', 'sells bread', 250]];
    let k = 0;
    const cv = L.canvas(360, 220), out = L.out(), row = L.add('<div class="row"></div>');
    L.btn(row, '▶ Next stage', () => { k = Math.min(S.length, k + 1); draw(); }, 'pri'); L.btn(row, '↺', () => { k = 0; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); let prev = 0;
      S.slice(0, k).forEach((s, i) => { const x = 20 + i * 85, va = s[3] - prev; D.rrect(ctx, x, 180 - prev * .6, 60, prev * .6, 4, '#E2E8F0'); D.rrect(ctx, x, 180 - s[3] * .6, 60, va * .6, 4, L.css()); D.text(ctx, s[0], x + 30, 198, {size:18}); D.text(ctx, `+₹${va}`, x + 30, 172 - s[3] * .6, {size:11}); prev = s[3]; });
      const sales = S.slice(0, k).reduce((a, s) => a + s[3], 0), va = k ? S[k - 1][3] : 0;
      out.innerHTML = k ? `${S.slice(0, k).map((s, i) => `${s[0]} ${s[1]} sells ${s[2]} for ₹${s[3]} (adds ₹${s[3] - (i ? S[i - 1][3] : 0)})`).join('<br>')}<br>Sum of all sales = ₹${sales} ❌ (double counting) · Sum of value added = <b>₹${va}</b> = value of the final good ✅` : 'Press ▶ to follow wheat from farm to shop.';
    }
    draw();
  }});

LAB.sim({id:'freq', title:'Make a frequency table', badge:'🧪 Data organiser', rule:{cls:[9, 11], subj:['Economics', 'Maths'], re:/Collection of Data|Organisation of Data|Presentation of Data|Statistics|Understanding Data|Quantities Combine/},
  intro:'Raw marks are hard to read. Group them into class intervals and the pattern appears as a histogram.',
  build(el, L){
    let w = 10, seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    let data = Array.from({length:40}, () => clamp(Math.round(55 + (rnd() + rnd() + rnd() - 1.5) * 40), 0, 99));
    const raw = L.add('<div style="font-family:monospace;font-size:12px;background:#F8FAFC;border-radius:10px;padding:8px;word-spacing:4px"></div>'), ctl = L.controls(), cv = L.canvas(360, 200), out = L.out();
    L.slider(ctl, 'Class width', 5, 25, 5, w, v => { w = v; draw(); });
    L.btn(L.add('<div class="row"></div>'), '🎲 New data', () => { data = Array.from({length:40}, () => clamp(Math.round(30 + rnd() * 69), 0, 99)); draw(); });
    function draw(){
      raw.textContent = 'Marks of 40 students: ' + data.join(' ');
      const bins = []; for (let a = 0; a < 100; a += w) bins.push([a, a + w, data.filter(x => x >= a && x < a + w).length]);
      const ctx = cv.ctx; D.clear(cv, '#fff'); const mx = Math.max(...bins.map(b => b[2])), bw = 320 / bins.length;
      bins.forEach((b, i) => { const hh = b[2] / mx * 150; D.rrect(ctx, 25 + i * bw, 170 - hh, bw - 1, hh, 0, L.css(), '#fff', 1); if (b[2]) D.text(ctx, String(b[2]), 25 + i * bw + bw / 2, 162 - hh, {size:10}); if (bins.length <= 10 || i % 2 === 0) D.text(ctx, `${b[0]}`, 25 + i * bw, 185, {size:9, color:'#64748B'}); });
      const mean = data.reduce((a, b) => a + b, 0) / data.length, modal = bins.reduce((a, b) => b[2] > a[2] ? b : a);
      out.innerHTML = `${bins.length} classes of width ${w} · modal class <b>${modal[0]}–${modal[1]}</b> (${modal[2]} students) · mean <b>${fmt(mean, 1)}</b><br><small>Exclusive classes: ${bins[0][0]}–${bins[0][1]} includes ${bins[0][0]} but not ${bins[0][1]}. Tally marks ||||̸ make counting easy. Too narrow → bumpy; too wide → detail lost.</small>`;
    }
    draw();
  }});

LAB.sim({id:'finstat', title:'Trading and Profit & Loss account', badge:'🧪 Accounts simulation', rule:{cls:[11, 12], subj:['Accountancy'], re:/Financial Statements|Accounting Ratios|Cash Flow/},
  intro:'Gross profit is sales minus the cost of goods sold. Net profit is gross profit minus all the other expenses.',
  build(el, L){
    const v = {os:20000, pur:150000, de:10000, cs:30000, sales:250000, ie:45000, oi:5000};
    const cv = L.canvas(360, 200), ctl = L.controls(), out = L.out();
    [['os', 'Opening stock'], ['pur', 'Purchases'], ['de', 'Direct expenses (wages, carriage)'], ['cs', 'Closing stock'], ['sales', 'Sales'], ['ie', 'Indirect expenses (rent, salary)'], ['oi', 'Other income']].forEach(([k, n]) => L.slider(ctl, n, 0, k === 'sales' ? 500000 : 300000, 5000, v[k], x => { v[k] = x; draw(); }, inr));
    function draw(){
      const cogs = v.os + v.pur + v.de - v.cs, gp = v.sales - cogs, np = gp - v.ie + v.oi, ctx = cv.ctx; D.clear(cv, '#fff');
      const mx = Math.max(v.sales, cogs, 1), s = 150 / mx, bar = (x, val, col, n) => { const hh = Math.abs(val) * s; D.rrect(ctx, x, val >= 0 ? 170 - hh : 170, 56, hh, 4, col); D.text(ctx, n, x + 28, 186, {size:10}); D.text(ctx, inr(val), x + 28, (val >= 0 ? 162 - hh : 182 + hh), {size:9}); };
      bar(14, v.sales, '#2563EB', 'Sales'); bar(84, cogs, '#94A3B8', 'Cost of goods'); bar(154, gp, gp >= 0 ? '#16A34A' : '#DC2626', 'Gross profit'); bar(224, v.ie - v.oi, '#F59E0B', 'Net expenses'); bar(294, np, np >= 0 ? '#16A34A' : '#DC2626', 'Net profit');
      D.line(ctx, [[10, 170], [355, 170]], '#334155', 1.5);
      out.innerHTML = `Cost of goods sold = OS + Purchases + Direct exp − CS = <b>${inr(cogs)}</b><br>Gross ${gp >= 0 ? 'profit' : 'loss'} = <b>${inr(gp)}</b> (${fmt(gp / Math.max(1, v.sales) * 100, 1)}% of sales) · Net ${np >= 0 ? 'profit' : 'loss'} = <b>${inr(np)}</b><br><small>Trading A/c → GP · P&L A/c → NP · Closing stock also appears as an asset in the Balance Sheet.</small>`;
    }
    draw();
  }});

LAB.sim({id:'disguised', title:'Disguised unemployment', badge:'🧪 Farm simulation', rule:{cls:[9, 12], subj:['Social Science', 'Economics'], re:/Sectors|Employment|Rural Development|Poverty|People as Resource|Indian Economy 1950/},
  intro:'A small farm needs only five workers. Add more family members and output does not rise: the extra people look employed but are not really needed.',
  build(el, L){
    let n = 5;
    const cv = L.canvas(340, 200), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'People working on the farm', 1, 9, 1, n, v => { n = v; draw(); });
    const Q = k => Math.round(100 * Math.min(k, 5) / 5 - Math.max(0, k - 5) * 0);
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#ECFCCB'); ctx.fillStyle = '#A3E635'; ctx.fillRect(10, 110, 320, 80);
      for (let i = 0; i < n; i++) D.text(ctx, i < 5 ? '👨‍🌾' : '🧍', 30 + i * 34, 90, {size:26});
      const q = Q(n); for (let i = 0; i < q / 10; i++) D.text(ctx, '🌾', 25 + i * 31, 150, {size:22});
      out.innerHTML = `Output: <b>${q} quintals</b> · output per worker: <b>${fmt(q / n, 1)}</b> · extra (6th, 7th…) worker adds: <b>${n > 5 ? 0 : 20} quintals</b><br><small>${n > 5 ? `${n - 5} people are <b>disguisedly unemployed</b> — remove them and output stays the same. They could earn more in other sectors.` : 'Every worker here is needed.'}</small>`;
    }
    draw();
  }});

/* =====================================================================
   GEOGRAPHY
   ===================================================================== */
LAB.sim({id:'breeze', title:'Land & sea breezes, monsoon', badge:'🎞️ Wind simulation', rule:{cls:[7, 11], subj:['Social Science', 'Geography', 'Science'], re:/Weather|Climate|Atmospheric Circulation|Atmosphere|Winds/},
  intro:'Land heats and cools faster than water. Air rises over the warmer surface, creating low pressure, and wind blows in from the cooler side. The monsoon is the same idea on a giant scale.',
  build(el, L){
    let mode = 'day', t = 0;
    const cv = L.canvas(360, 220), out = L.out();
    L.seg(L.add('<div></div>'), [['day', '☀️ Day (sea breeze)'], ['night', '🌙 Night (land breeze)'], ['sw', '🌧️ Summer monsoon (SW)'], ['ne', '❄️ Winter monsoon (NE)']], 'day', v => mode = v);
    L.loop(dt => {
      t += dt; const ctx = cv.ctx, landHot = mode === 'day' || mode === 'sw'; D.clear(cv, mode === 'night' || mode === 'ne' ? '#1E293B' : '#BAE6FD');
      ctx.fillStyle = '#0EA5E9'; ctx.fillRect(0, 160, 180, 60); ctx.fillStyle = '#A16207'; ctx.fillRect(180, 160, 180, 60);
      D.text(ctx, mode === 'sw' || mode === 'ne' ? 'Indian Ocean' : 'Sea', 90, 195, {size:12, color:'#fff'}); D.text(ctx, mode === 'sw' || mode === 'ne' ? 'India (land)' : 'Land', 270, 195, {size:12, color:'#fff'});
      D.text(ctx, mode === 'night' || mode === 'ne' ? '🌙' : '☀️', 320, 24, {size:24});
      D.text(ctx, landHot ? 'L' : 'H', 270, 140, {size:20, color:landHot ? '#DC2626' : '#2563EB'}); D.text(ctx, landHot ? 'H' : 'L', 90, 140, {size:20, color:landHot ? '#2563EB' : '#DC2626'});
      const dir = landHot ? 1 : -1, ph = (t * 60) % 60;
      for (let k = 0; k < 5; k++){ const x = (dir > 0 ? 40 : 320) + dir * (k * 60 + ph); if (x > 20 && x < 340) D.arrow(ctx, x, 150, x + dir * 22, 150, '#fff', 3, 8); const x2 = (dir > 0 ? 320 : 40) - dir * (k * 60 + ph); if (x2 > 20 && x2 < 340) D.arrow(ctx, x2, 60, x2 - dir * 22, 60, '#E2E8F0', 2, 7); }
      D.arrow(ctx, landHot ? 290 : 70, 130, landHot ? 290 : 70, 75, '#F97316', 2.5, 8); D.arrow(ctx, landHot ? 70 : 290, 75, landHot ? 70 : 290, 130, '#60A5FA', 2.5, 8);
      if (mode === 'sw') for (let k = 0; k < 8; k++) D.line(ctx, [[220 + k * 15, 90 + ((t * 120 + k * 17) % 60)], [218 + k * 15, 98 + ((t * 120 + k * 17) % 60)]], '#1D4ED8', 2);
      out.innerHTML = {day:'☀️ By day the land is hotter → air rises over land (low pressure) → cool <b>sea breeze</b> blows onto the land.', night:'🌙 At night the land cools faster → the sea is warmer (low pressure) → <b>land breeze</b> blows out to sea.', sw:'🌧️ June–September: the Indian landmass is very hot (low pressure) → moist <b>south-west monsoon</b> winds from the ocean bring most of India’s rain.', ne:'❄️ Winter: the land is colder (high pressure) → dry <b>north-east</b> winds blow out to sea; Tamil Nadu gets rain from them.'}[mode] + '<br><small>Wind always blows from high pressure to low pressure.</small>';
    });
  }});

LAB.sim({id:'atmos', title:'Climb through the atmosphere', badge:'🩻 Layer explorer', rule:{cls:[7, 11], subj:['Social Science', 'Geography', 'Science'], re:/Atmosphere|Air|Climate/},
  intro:'Rise from the ground to space. Temperature falls, then rises in the ozone layer, falls again, then soars in the thermosphere.',
  build(el, L){
    let h = 5;
    const Lz = [['Troposphere', 0, 13, 'All weather happens here; temperature falls about 6.5°C per km.', '☁️ ✈️'], ['Stratosphere', 13, 50, 'Ozone layer absorbs harmful UV; temperature rises; jets fly at its base.', '🛩️'], ['Mesosphere', 50, 80, 'Coldest layer (≈ −90°C); meteors burn up here.', '☄️'], ['Thermosphere (ionosphere)', 80, 400, 'Very hot; reflects radio waves; auroras.', '🌌'], ['Exosphere', 400, 700, 'Air fades into space; satellites orbit.', '🛰️']];
    const cv = L.canvas(340, 260), ctl = L.controls(), out = L.out();
    L.slider(ctl, '🎈 Height (km)', 0, 700, 1, h, v => { h = v; draw(); });
    const Y = k => 245 - (k < 80 ? k / 80 * 150 : 150 + (k - 80) / 620 * 85);
    const T = k => k < 13 ? 15 - 6.5 * k : k < 20 ? -56.5 : k < 50 ? -56.5 + (k - 20) * 1.8 : k < 80 ? -2.5 - (k - 50) * 2.9 : -90 + (k - 80) * 4;
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      Lz.forEach((z, i) => { ctx.fillStyle = ['#BAE6FD', '#7DD3FC', '#38BDF8', '#1D4ED8', '#0F172A'][i]; ctx.fillRect(0, Y(z[2]), 340, Y(z[1]) - Y(z[2])); D.text(ctx, z[0], 10, (Y(z[1]) + Y(z[2])) / 2, {size:10, color:i > 2 ? '#E0F2FE' : '#0C4A6E', align:'left'}); });
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let k = 0; k <= 700; k += 2){ const x = 230 + clamp(T(k), -100, 1200) / 12, y = Y(k); k ? ctx.lineTo(Math.min(335, x), y) : ctx.moveTo(x, y); } ctx.stroke(); D.text(ctx, 'temp', 300, 250, {size:9, color:'#DC2626'});
      D.text(ctx, '🎈', 190, Y(h), {size:20});
      const z = Lz.find(z => h >= z[1] && h < z[2]) || Lz[4];
      out.innerHTML = `<b>${z[0]}</b> · ${h} km · ≈ <b>${Math.round(T(h))}°C</b> ${z[4]}<br><small>${z[3]} Air: 78% nitrogen, 21% oxygen, ~0.04% CO₂.</small>`;
    }
    draw();
  }});

LAB.sim({id:'insol', title:'Sun angle and heating', badge:'🧪 Solar radiation', rule:{cls:[6, 11], subj:['Social Science', 'Geography'], re:/Solar Radiation|Locating Places|Climate|Heat Balance|Temperature/},
  intro:'Near the Equator the Sun’s rays fall straight down and concentrate their heat. Near the poles the same beam spreads over a much larger area.',
  build(el, L){
    let lat = 28;
    const cv = L.canvas(340, 220), ctl = L.controls(), out = L.out();
    L.slider(ctl, 'Latitude', 0, 85, 1, lat, v => { lat = v; draw(); }, v => v + '°');
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#F0F9FF'); const alt = 90 - lat, a = rad(alt), w = 60 / Math.sin(a);
      ctx.fillStyle = '#86EFAC'; ctx.fillRect(0, 180, 340, 40);
      ctx.fillStyle = 'rgba(250,204,21,.55)'; const cx = 170; ctx.beginPath(); ctx.moveTo(cx - w / 2, 180); ctx.lineTo(cx + w / 2, 180); ctx.lineTo(cx + w / 2 + Math.cos(a) * -160 * 0, 180 - 160); const dx = -Math.cos(a) / Math.sin(a) * 160; ctx.lineTo(cx + 30 + dx, 20); ctx.lineTo(cx - 30 + dx, 20); ctx.closePath(); ctx.beginPath(); ctx.moveTo(cx - w / 2, 180); ctx.lineTo(cx + w / 2, 180); ctx.lineTo(cx + 30 + dx, 20); ctx.lineTo(cx - 30 + dx, 20); ctx.closePath(); ctx.fill();
      D.line(ctx, [[cx - w / 2, 184], [cx + w / 2, 184]], '#DC2626', 4); D.text(ctx, '☀️', cx + dx, 14, {size:20});
      out.innerHTML = `Noon Sun at the equinox: <b>${alt}°</b> above the horizon · beam spreads over <b>${fmt(1 / Math.sin(a), 2)}×</b> the area · heating per m² ≈ <b>${Math.round(Math.sin(a) * 100)}%</b> of the Equator's<br><small>${lat < 23.5 ? '🔥 Torrid zone' : lat < 66.5 ? '🌤️ Temperate zone' : '🥶 Frigid zone'} · Slanting rays also pass through more atmosphere, losing more energy. Rewari is about 28°N.</small>`;
    }
    draw();
  }});

LAB.sim({id:'tides', title:'Spring & neap tides', badge:'🌊 Orbit model', rule:{cls:[7, 11], subj:['Social Science', 'Geography', 'Science'], re:/Movements of Ocean|Oceans|Tides|Earth, Moon|Water \(Oceans\)/},
  intro:'The Moon’s gravity pulls the oceans into two bulges. When the Sun and Moon line up, tides are highest: spring tides. At right angles, tides are weakest: neap tides.',
  build(el, L){
    let a = 0, play = true;
    const cv = L.canvas(360, 230), out = L.out();
    L.btn(L.add('<div class="row"></div>'), '⏯ Play', () => play = !play, 'pri');
    cv.drag((x, y) => { a = Math.atan2(y - 115, x - 220); play = false; }, (x, y) => { a = Math.atan2(y - 115, x - 220); });
    let last = '';
    L.loop(dt => {
      if (play) a += dt * .5; const ctx = cv.ctx; D.clear(cv, '#0F172A'); const ex = 220, ey = 115;
      D.circle(ctx, 20, 115, 30, '#FACC15'); D.text(ctx, 'Sun', 20, 160, {size:10, color:'#FDE68A'});
      const align = Math.abs(Math.cos(a)), bulge = 22 + 18 * (.35 + .65 * align);
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(a); ctx.fillStyle = '#38BDF8aa'; ctx.beginPath(); ctx.ellipse(0, 0, 26 + bulge * .9, 26 + 4, 0, 0, TAU); ctx.fill(); ctx.restore();
      D.circle(ctx, ex, ey, 24, '#16A34A'); D.circle(ctx, ex + Math.cos(a) * 95, ey + Math.sin(a) * 95, 9, '#E5E7EB');
      const msg = align > .9 ? '🌊 <b>Spring tide</b> — Sun, Earth and Moon in a line (new or full moon): very high and very low tides.' : align < .25 ? '〰️ <b>Neap tide</b> — Sun and Moon at right angles (quarter moons): smaller tidal range.' : 'Between spring and neap tides.';
      if (msg !== last){ last = msg; out.innerHTML = msg + '<br><small>Two high tides a day, about 12 h 25 min apart. Tides help navigation, fishing and can generate electricity. 👆 Drag the Moon.</small>'; }
    });
  }});

LAB.sim({id:'plates', title:'Moving plates', badge:'🎞️ Plate tectonics', rule:{cls:[6, 11], subj:['Social Science', 'Geography', 'Science'], re:/Origin and Evolution of the Earth|Structure and Physiography|Landforms|Oceans and Continents|Interior|Earthquake|Shaping|Hazards/},
  intro:'Earth’s crust is broken into giant plates that move a few centimetres a year. Where they pull apart, crash or slide past, we get ridges, mountains, volcanoes and earthquakes.',
  build(el, L){
    let mode = 'conv', t = 0;
    const cv = L.canvas(360, 220), out = L.out();
    L.seg(L.add('<div></div>'), [['div', '↔ Divergent'], ['conv', '→← Convergent'], ['cc', '🏔️ Continent–continent'], ['tr', '⇅ Transform']], 'conv', v => { mode = v; t = 0; });
    L.loop(dt => {
      t = (t + dt * .25) % 1; const ctx = cv.ctx; D.clear(cv, '#BAE6FD'); const s = t * 40;
      ctx.fillStyle = '#FB923C'; ctx.fillRect(0, 150, 360, 70); D.text(ctx, 'mantle (convection currents)', 180, 205, {size:10, color:'#7C2D12'});
      if (mode === 'div'){ ctx.fillStyle = '#78716C'; ctx.fillRect(0, 120, 175 - s, 30); ctx.fillRect(185 + s, 120, 175 - s, 30); ctx.fillStyle = '#DC2626'; ctx.fillRect(175 - s, 125, 10 + 2 * s, 25); D.arrow(ctx, 120, 110, 60, 110, '#1E293B', 2.5); D.arrow(ctx, 240, 110, 300, 110, '#1E293B', 2.5); D.text(ctx, 'mid-ocean ridge', 180, 100, {size:11}); }
      else if (mode === 'conv'){ ctx.fillStyle = '#57534E'; ctx.save(); ctx.translate(180 + s * .5, 120); ctx.rotate(.35); ctx.fillRect(0, 0, 180, 22); ctx.restore(); ctx.fillStyle = '#A16207'; ctx.fillRect(0, 105, 185 + s * .5, 45); ctx.beginPath(); ctx.moveTo(120, 105); ctx.lineTo(150, 70); ctx.lineTo(175, 105); ctx.fill(); if (t > .5) D.text(ctx, '🌋', 150, 64, {size:18}); D.text(ctx, 'trench', 205, 112, {size:10}); D.arrow(ctx, 300, 95, 240, 95, '#1E293B', 2.5); D.text(ctx, 'ocean plate sinks (subduction)', 270, 170, {size:10, color:'#7C2D12'}); }
      else if (mode === 'cc'){ ctx.fillStyle = '#A16207'; ctx.fillRect(0, 115, 175 + s * .3, 35); ctx.fillRect(185 - s * .3, 115, 175, 35); ctx.beginPath(); ctx.moveTo(130, 115); ctx.lineTo(180, 115 - 20 - s * 1.2); ctx.lineTo(230, 115); ctx.fill(); D.text(ctx, '🇮🇳 India → ← Asia 🏔️ Himalayas rise', 180, 30, {size:11}); }
      else { ctx.fillStyle = '#78716C'; ctx.fillRect(40 + s, 60, 140, 90); ctx.fillStyle = '#A8A29E'; ctx.fillRect(180, 60 - 0, 140, 90); ctx.save(); ctx.translate(0, 0); ctx.restore(); D.arrow(ctx, 110 + s, 100, 110 + s + 30, 100, '#1E293B', 2.5); D.arrow(ctx, 250, 120, 220, 120, '#1E293B', 2.5); D.line(ctx, [[180, 50], [180, 160]], '#DC2626', 3, [6, 4]); if (t > .7) D.text(ctx, '💥', 180, 40, {size:20}); }
      out.innerHTML = {div:'↔ <b>Divergent</b>: plates pull apart; magma rises to form new crust — mid-Atlantic ridge, rift valleys.', conv:'→← <b>Convergent (ocean–continent)</b>: the heavier ocean plate sinks; trenches, volcanoes and earthquakes form (Andes, Japan).', cc:'🏔️ <b>Continent–continent</b>: neither sinks; crust crumples into fold mountains — the Indian plate pushing into Asia made the Himalayas.', tr:'⇅ <b>Transform</b>: plates slide past; stress builds and releases as earthquakes (San Andreas Fault).'}[mode] + '<br><small>Plates move about 2–10 cm a year — as fast as fingernails grow.</small>';
    });
  }});

LAB.sim({id:'pyramid', title:'Population pyramid', badge:'🧪 Population model', rule:{cls:[8, 12], subj:['Social Science', 'Geography', 'Biology'], re:/Population|Human Settlements|Organisms and Populations/},
  intro:'A population pyramid shows how many people are in each age group. High birth rates make a wide base; long lives make a tall, straight shape.',
  build(el, L){
    let br = 25, le = 70;
    const cv = L.canvas(340, 240), ctl = L.controls(), out = L.out(), row = L.add('<div class="row"></div>');
    const sB = L.slider(ctl, 'Birth rate (per 1000)', 8, 45, 1, br, v => { br = v; draw(); }), sL = L.slider(ctl, 'Life expectancy', 40, 85, 1, le, v => { le = v; draw(); });
    [['🇳🇪 Expanding', 45, 55], ['🇮🇳 India (approx.)', 19, 70], ['🇯🇵 Ageing', 7, 84]].forEach(([n, b, l]) => L.btn(row, n, () => { sB.set(b); sL.set(l); }));
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const g = (br - 10) / 1000 * 1.3, P = [];
      for (let k = 0; k < 17; k++){ const age = k * 5 + 2.5, surv = Math.exp(-Math.pow(age / (le * 1.08), 6)) * Math.exp(-age * .002); P.push(Math.exp(-g * age * 10) * surv); }
      const mx = Math.max(...P); P.forEach((p, k) => { const w = p / mx * 140, y = 220 - k * 12.5; D.rrect(ctx, 170 - w, y, w - 1, 11, 2, '#60A5FA'); D.rrect(ctx, 171, y, w - 1, 11, 2, '#F472B6'); if (k % 3 === 0) D.text(ctx, `${k * 5}`, 14, y + 6, {size:9, color:'#64748B'}); });
      D.text(ctx, '♂', 60, 12, {size:13, color:'#2563EB'}); D.text(ctx, '♀', 280, 12, {size:13, color:'#DB2777'});
      const young = P.slice(0, 3).reduce((a, b) => a + b, 0) / P.reduce((a, b) => a + b, 0);
      out.innerHTML = `${young > .3 ? '🔺 <b>Expanding</b> (wide base): many children — fast growth, high dependency.' : young > .18 ? '⬜ <b>Stable-ish</b>: births slowing; a big working-age group (demographic dividend!).' : '🔻 <b>Ageing / declining</b>: narrow base, many old people.'}<br><small>Children 0–14 ≈ ${Math.round(young * 100)}% of the population. Growth = birth rate − death rate (+ migration).</small>`;
    }
    draw();
  }});

/* =====================================================================
   CIVICS
   ===================================================================== */
LAB.sim({id:'fptp', title:'Votes into seats', badge:'🗳️ Election simulator', rule:{cls:[8, 12], subj:['Social Science', 'Political Science'], re:/Election|Franchise|Democracy|Representation|Political Parties/},
  intro:'In first-past-the-post, whoever gets the most votes in each constituency wins it. The same national votes can give very different seats from proportional representation.',
  build(el, L){
    const OFF = [[8, -4, -4], [-6, 8, -2], [4, 2, -6], [-2, -6, 8], [10, -6, -4], [-8, 4, 4], [2, 6, -8], [0, -2, 2], [6, 0, -6], [-4, -4, 8]];
    let s = [40, 35, 25];
    const cv = L.canvas(360, 200), ctl = L.controls(), out = L.out();
    ['🟧 Party A', '🟩 Party B', '🟦 Party C'].forEach((n, i) => L.slider(ctl, n + ' vote %', 5, 70, 1, s[i], v => { s[i] = v; draw(); }));
    const COL = ['#F97316', '#16A34A', '#2563EB'];
    function draw(){
      const T = s.reduce((a, b) => a + b, 0), sh = s.map(x => x / T * 100), seats = [0, 0, 0], ctx = cv.ctx; D.clear(cv, '#fff');
      OFF.forEach((o, i) => { const v = sh.map((x, k) => x + o[k]), w = v.indexOf(Math.max(...v)); seats[w]++; D.rrect(ctx, 10 + i * 34, 30, 30, 50, 6, COL[w]); D.text(ctx, String(i + 1), 25 + i * 34, 55, {size:12, color:'#fff'}); });
      const pr = sh.map(x => x / 10), base = pr.map(Math.floor); let left = 10 - base.reduce((a, b) => a + b, 0); pr.map((x, i) => [x - base[i], i]).sort((a, b) => b[0] - a[0]).forEach(([_, i]) => { if (left > 0){ base[i]++; left--; } });
      D.text(ctx, 'FPTP: 10 constituencies', 180, 14, {size:11});
      D.text(ctx, 'Seats', 180, 102, {size:11});
      [['FPTP', seats, 120], ['Proportional', base, 160]].forEach(([n, ss, y]) => { D.text(ctx, n, 60, y + 10, {size:11, align:'right'}); let x = 70; ss.forEach((c, k) => { for (let j = 0; j < c; j++){ D.circle(ctx, x + 10, y + 10, 10, COL[k]); x += 24; } }); });
      out.innerHTML = `Votes: A ${fmt(sh[0], 0)}% · B ${fmt(sh[1], 0)}% · C ${fmt(sh[2], 0)}%<br>FPTP seats: <b>${seats.join(' : ')}</b> · Proportional seats: <b>${base.join(' : ')}</b><br><small>India uses FPTP for Lok Sabha and Vidhan Sabha elections; the President and Rajya Sabha are elected by proportional representation (single transferable vote).</small>`;
    }
    draw();
  }});

[
 {id:'m-lists', title:'Union, State or Concurrent?', labels:['subject', 'list'], reversible:false, rule:{cls:[8, 12], subj:['Social Science', 'Political Science'], re:/Federalism|Power Sharing|Constitution|Local Government/}, items:[['Defence', 'Union List', 'national importance — only Parliament makes laws'], ['Foreign affairs', 'Union List', ''], ['Banking & currency', 'Union List', ''], ['Police', 'State List', 'local matters — state legislatures'], ['Agriculture', 'State List', ''], ['Public health', 'State List', ''], ['Education', 'Concurrent List', 'both can make laws; Union law prevails in conflict'], ['Forests', 'Concurrent List', ''], ['Marriage & adoption', 'Concurrent List', ''], ['Cyber laws (new subjects)', 'Residuary — Union', 'not in any list']]},
 {id:'m-cashflow', title:'Which cash-flow activity?', labels:['transaction', 'activity'], reversible:false, rule:{cls:[12, 12], subj:['Accountancy'], re:/Cash Flow|Financial Statements|Ratios/}, items:[['Cash received from customers', 'Operating', 'main revenue activity'], ['Salaries paid', 'Operating', ''], ['Purchase of machinery', 'Investing', 'long-term assets'], ['Sale of old building', 'Investing', ''], ['Interest received on investments', 'Investing (non-finance company)', ''], ['Issue of shares', 'Financing', 'owners’ funds'], ['Repayment of bank loan', 'Financing', ''], ['Dividend paid', 'Financing', '']]},
 {id:'m-organic', title:'Name that organic compound', labels:['formula', 'IUPAC name'], rule:{cls:[10, 12], subj:['Science', 'Chemistry'], re:/Carbon|Organic|Hydrocarbon|Alcohols|Aldehydes|Amines|Haloalkanes/}, items:[['CH₄', 'Methane', 'alkane'], ['C₂H₆', 'Ethane', 'alkane, single bonds'], ['C₂H₄', 'Ethene', 'alkene, C=C'], ['C₂H₂', 'Ethyne', 'alkyne, C≡C'], ['CH₃OH', 'Methanol', '–OH → -ol'], ['CH₃CHO', 'Ethanal', '–CHO → -al'], ['CH₃COCH₃', 'Propanone', 'ketone → -one'], ['CH₃COOH', 'Ethanoic acid', '–COOH → -oic acid'], ['CH₃Cl', 'Chloromethane', 'halo prefix'], ['CH₃NH₂', 'Methanamine', '–NH₂ → -amine']]},
 {id:'m-oxno', title:'Find the oxidation number', labels:['in compound', 'oxidation number'], reversible:false, rule:{cls:[11, 12], subj:['Chemistry'], re:/Redox|Electrochemistry/}, items:[['S in H₂SO₄', '+6', '2(+1) + S + 4(−2) = 0'], ['Mn in KMnO₄', '+7', '+1 + Mn + 4(−2) = 0'], ['Cr in K₂Cr₂O₇', '+6', '2(+1) + 2Cr + 7(−2) = 0'], ['N in NH₃', '−3', 'N + 3(+1) = 0'], ['O in H₂O₂', '−1', 'peroxide'], ['Fe in Fe₃O₄', '+8/3', 'average value'], ['C in CO₂', '+4', '']]},
 {id:'m-hormone', title:'Gland → hormone → job', labels:['gland', 'hormone & role'], reversible:false, rule:{cls:[10, 11], subj:['Science', 'Biology'], re:/Chemical Coordination|Control and Coordination/}, items:[['Pituitary', 'Growth hormone — controls growth; "master gland"'], ['Thyroid', 'Thyroxine — metabolism (needs iodine)'], ['Pancreas', 'Insulin — lowers blood sugar'], ['Adrenal', 'Adrenaline — "fight or flight"'], ['Testes', 'Testosterone — male changes at puberty'], ['Ovaries', 'Oestrogen — female changes at puberty'], ['Pineal', 'Melatonin — sleep–wake cycle']]},
 {id:'m-phormone', title:'Plant hormones', labels:['hormone', 'what it does'], reversible:false, rule:{cls:[10, 11], subj:['Science', 'Biology'], re:/Plant Growth|Control and Coordination/}, items:[['Auxin', 'Cell elongation; shoots bend towards light (phototropism)'], ['Gibberellin', 'Stem elongation; breaks seed dormancy'], ['Cytokinin', 'Cell division; delays ageing of leaves'], ['Abscisic acid (ABA)', 'Stress hormone; closes stomata; dormancy'], ['Ethylene', 'Ripens fruits (a gas!)']]},
 {id:'m-sources', title:'What kind of historical source?', labels:['source', 'type'], reversible:false, rule:{cls:[6, 12], subj:['Social Science', 'History'], re:/Timeline and Sources|Bricks|Kings, Farmers|Thinkers|Travellers|Writing and City|Beginnings|Rise of Empires|Gupta|Early Humans|State and Society/}, items:[['Harappan seal', 'Archaeological (artefact)', 'found by excavation'], ['Ashoka’s rock edict', 'Inscription', 'writing on stone/metal'], ['Punch-marked coin', 'Numismatic (coin)', 'tells trade, rulers, metals'], ['Rigveda', 'Literary — religious text', ''], ['Arthashastra', 'Literary — treatise on statecraft', ''], ['Al-Biruni’s Kitab-ul-Hind', 'Foreign traveller’s account', 'how outsiders saw India'], ['Cave painting at Bhimbetka', 'Archaeological (art)', 'prehistoric']]},
 {id:'m-monument', title:'Monument → style & period', labels:['monument', 'style · period'], reversible:false, rule:{cls:[7, 12], subj:['Social Science', 'History'], re:/Architecture|Thinkers|Vijayanagara|Cultural|Gupta|Empires|Kingdoms|Turning Tides|Resistance|Sacred/}, items:[['🛕 Sanchi Stupa', 'Buddhist stupa · Mauryan–Shunga period'], ['⛰️ Kailasa temple, Ellora', 'Rock-cut · Rashtrakuta, 8th century'], ['🛕 Brihadeeswara, Thanjavur', 'Dravida style · Chola, 1010 CE'], ['☀️ Sun temple, Konark', 'Nagara (Kalinga) style · Eastern Ganga, 13th century'], ['🗼 Qutb Minar', 'Indo-Islamic · Delhi Sultanate'], ['🏛️ Hampi, Virupaksha', 'Vijayanagara · 14th–16th century'], ['🕌 Taj Mahal', 'Mughal · Shah Jahan, 17th century'], ['🏰 Raigad fort', 'Maratha · Shivaji’s capital']]},
 {id:'m-homes', title:'Animal homes', labels:['animal', 'home'], rule:{cls:[-2, 3], subj:['EVS'], re:/Animals|Birds|Houses/}, items:[['🐦 Bird', 'nest 🪺'], ['🐝 Bee', 'hive 🍯'], ['🦁 Lion', 'den'], ['🕷️ Spider', 'web 🕸️'], ['🐇 Rabbit', 'burrow'], ['🐎 Horse', 'stable'], ['🐄 Cow', 'shed'], ['🐕 Dog', 'kennel'], ['🐟 Fish', 'water 💧']]},
 {id:'m-senses', title:'My five senses', labels:['sense organ', 'helps me'], rule:{cls:[-2, 3], subj:['EVS'], re:/My Body|Senses|Body/}, items:[['👀 Eyes', 'see'], ['👂 Ears', 'hear'], ['👃 Nose', 'smell'], ['👅 Tongue', 'taste'], ['✋ Skin', 'touch and feel']]},
 {id:'m-colourhunt', title:'Colour hunt', labels:['colour', 'things'], reversible:false, rule:{cls:[-2, 1], subj:['EVS', 'English'], re:/Colours|Fruits and Vegetables/}, items:[['🔴 Red', '🍎 🍓 🍅 🚒'], ['🟡 Yellow', '🍌 🌻 ☀️ 🐤'], ['🟢 Green', '🥦 🐸 🌳 🥒'], ['🔵 Blue', '🌊 🫐 💙 🦋'], ['🟠 Orange', '🍊 🥕 🎃 🦊'], ['🟣 Purple', '🍇 🍆 🪻'], ['⚫ Black', '🐜 🎱 🕶️'], ['⚪ White', '🥛 ☁️ 🐑 ⛄']]}
].forEach(LAB.machine);

LAB.wheel && [
 {id:'w-fayol', title:"Fayol's 14 principles", rule:{cls:[12, 12], subj:['Business Studies'], re:/Principles of Management|Nature and Significance/}, center:'🏢', intro:'Henri Fayol gave fourteen general principles that guide managers everywhere.', items:[['Division of work', '🧩', 0, 'Specialisation increases efficiency'], ['Authority & responsibility', '⚖️', 0, 'Must go together'], ['Discipline', '📏', 0, 'Obedience to rules and agreements'], ['Unity of command', '☝️', 0, 'One boss for each worker'], ['Unity of direction', '🎯', 0, 'One head, one plan for a group of activities'], ['Subordination of interest', '🤝', 0, 'Organisation first'], ['Remuneration', '💰', 0, 'Fair pay'], ['Centralisation', '🎛️', 0, 'Balance central and delegated decisions'], ['Scalar chain', '🪜', 0, 'Line of authority; gang plank for quick contact'], ['Order', '🗂️', 0, 'A place for everything and everyone'], ['Equity', '🙂', 0, 'Kindness and justice'], ['Stability of tenure', '🏠', 0, 'Low employee turnover'], ['Initiative', '💡', 0, 'Encourage new ideas'], ['Esprit de corps', '🤗', 0, 'Team spirit — union is strength']]},
 {id:'w-4p', title:'Marketing mix: the 4 Ps', rule:{cls:[12, 12], subj:['Business Studies'], re:/Marketing|Consumer/}, center:'🛍️', intro:'Marketers mix four Ps to reach customers: product, price, place and promotion.', items:[['Product', '📦', 0, 'Features, quality, branding, packaging, labelling'], ['Price', '🏷️', 0, 'Cost, demand, competition, objectives'], ['Place', '🚚', 0, 'Channels of distribution and physical distribution'], ['Promotion', '📣', 0, 'Advertising, personal selling, sales promotion, public relations']]}
].forEach(LAB.wheel);

[
 {id:'controlproc', title:'The controlling process', rule:{cls:[12, 12], subj:['Business Studies'], re:/Controlling|Planning/}, tok:'📏', loop:true, n:[['🎯', 'Set standards', 170, 35, 'Targets such as 1,000 units a day.'], ['📊', 'Measure performance', 290, 120, 'Actual: 900 units.'], ['⚖️', 'Compare', 240, 245, 'A 10% shortfall.'], ['🔍', 'Analyse deviations', 100, 245, 'Why? Machine breakdown? Focus on the key points (management by exception).'], ['🛠️', 'Take corrective action', 50, 120, 'Repair, train, or revise the standard — feeds back into planning.']]},
 {id:'planproc', title:'Steps in planning', rule:{cls:[12, 12], subj:['Business Studies'], re:/Planning/}, tok:'🗺️', loop:false, n:[['🎯', 'Set objectives', 60, 50, 'Where do we want to be?'], ['🌦️', 'Develop premises', 175, 50, 'Assumptions about the future (forecasts).'], ['🔀', 'Find alternatives', 290, 140, 'Different ways to reach the goal.'], ['⚖️', 'Evaluate & select', 230, 250, 'Compare pros and cons; choose the best.'], ['🚀', 'Implement', 110, 250, 'Put the plan into action.'], ['🔁', 'Follow up', 60, 140, 'Monitor and adjust.']]},
 {id:'amend', title:'How the Constitution is amended', rule:{cls:[9, 12], subj:['Political Science', 'Social Science'], re:/Living Document|Constitution|Federalism/}, tok:'📜', loop:false, n:[['✍️', 'Bill introduced', 60, 50, 'In either House of Parliament (Article 368).'], ['🏛️', 'Special majority in each House', 175, 50, 'Majority of total membership + two-thirds of those present and voting.'], ['🗺️', 'States ratify (if federal)', 290, 140, 'For federal provisions, at least half the state legislatures must agree.'], ['🖋️', 'President’s assent', 230, 250, 'The President must sign.'], ['📘', 'Constitution amended', 110, 250, 'More than 100 amendments so far — e.g. 73rd (Panchayats), 86th (Right to Education).'], ['⚖️', 'Basic structure stays', 60, 140, 'Kesavananda Bharati case (1973): Parliament cannot destroy the basic structure.']]},
 {id:'constituent', title:'Making the Constitution', rule:{cls:[7, 12], subj:['Political Science', 'History', 'Social Science'], re:/Framing the Constitution|Constitution: Why and How|Constitution of India|Philosophy of the Constitution/}, tok:'📜', loop:false, n:[['🏛️', 'Dec 1946: Constituent Assembly meets', 60, 50, 'Members elected by provincial assemblies.'], ['🎯', 'Objectives Resolution', 175, 50, 'Moved by Jawaharlal Nehru — justice, liberty, equality.'], ['✍️', 'Drafting Committee', 290, 140, 'Chaired by Dr B. R. Ambedkar.'], ['💬', 'Debates: about 3 years', 230, 250, '2 years, 11 months and 18 days of discussion.'], ['✅', '26 Nov 1949: adopted', 110, 250, 'Now celebrated as Constitution Day.'], ['🇮🇳', '26 Jan 1950: in force', 60, 140, 'India becomes a Republic — Republic Day.']]},
 {id:'freedom', title:'The road to freedom', rule:{cls:[8, 12], subj:['Social Science', 'History'], re:/Nationalism in India|Gandhi|Long Road to Independence|Colonial|Rebels/}, tok:'🇮🇳', loop:false, n:[['⚔️', '1857: Revolt', 60, 50, 'First large uprising against Company rule.'], ['🏛️', '1885: Congress founded', 175, 50, 'Moderates petition for reforms.'], ['🧵', '1905: Swadeshi', 290, 140, 'Boycott of British goods after the Partition of Bengal.'], ['🚫', '1920: Non-Cooperation', 230, 250, 'Gandhi’s mass movement; called off after Chauri Chaura (1922).'], ['🧂', '1930: Salt March', 110, 250, 'Civil Disobedience — Dandi.'], ['✊', '1942 Quit India → 1947 Freedom', 60, 140, '"Do or die" — independence on 15 August 1947.']]},
 {id:'euronat', title:'Nationalism in Europe', rule:{cls:[10, 12], subj:['Social Science', 'History'], re:/Nationalism in Europe|Paths to Modernisation/}, tok:'🏳️', loop:false, n:[['🇫🇷', '1789: French Revolution', 60, 50, 'Ideas of liberty, equality and the nation.'], ['⚖️', '1815: Congress of Vienna', 175, 50, 'Conservatives restore monarchies.'], ['🔥', '1848: Revolutions', 290, 140, 'Liberals demand constitutions and national unity.'], ['🇮🇹', '1861: Italy unified', 230, 250, 'Mazzini, Cavour and Garibaldi.'], ['🇩🇪', '1871: Germany unified', 110, 250, 'Bismarck’s "blood and iron".'], ['🌍', 'Nationalism spreads', 60, 140, 'Pride turns to rivalry — tensions before World War I.']]},
 {id:'printjourney', title:'The journey of print', rule:{cls:[10, 10], subj:['Social Science'], re:/Print Culture/}, tok:'📖', loop:false, n:[['🪵', 'Woodblock printing', 60, 50, 'China, from the 7th century; Japan and Korea too.'], ['⚙️', 'Gutenberg’s press (c. 1440)', 175, 50, 'Movable metal type; the Bible printed.'], ['✝️', 'Reformation (1517)', 290, 140, 'Luther’s ideas spread fast through print.'], ['🇵🇹', 'Print reaches India (1556)', 230, 250, 'Portuguese missionaries’ press in Goa.'], ['📰', 'Newspapers & debates', 110, 250, 'Reformers and nationalists use print to spread ideas.'], ['🌐', 'Print for the masses', 60, 140, 'Cheap books spread literacy — and new ideas of freedom.']]},
 {id:'handwash', title:'Wash your hands the right way', rule:{cls:[-2, 2], subj:['EVS'], re:/Good Habits|Safety|My Body|Health/}, tok:'🫧', loop:true, n:[['💧', 'Wet hands', 170, 35, 'Use clean running water.'], ['🧼', 'Apply soap', 290, 110, 'Make lots of lather.'], ['🤲', 'Rub palms', 270, 230, 'Back of hands too.'], ['🖐️', 'Between fingers & nails', 170, 280, 'Rub for 20 seconds — sing happy birthday twice!'], ['🚿', 'Rinse', 60, 230, 'Wash all the soap away.'], ['🧻', 'Dry', 50, 110, 'Use a clean towel.']]}
].forEach(LAB.journey);

LAB.sim({id:'traffic', title:'Traffic lights', badge:'🚦 Safety simulation', rule:{cls:[-1, 3], subj:['EVS'], re:/Transport|Safety|Road/},
  intro:'Tap a light. Red means stop, yellow means get ready, green means go.',
  build(el, L){
    let c = 'red', x = 20;
    const cv = L.canvas(340, 200), out = L.out(); out.style.textAlign = 'center';
    cv.drag((px, py) => { if (px > 270 && px < 320){ c = py < 70 ? 'red' : py < 110 ? 'yellow' : 'green'; out.innerHTML = {red:'🔴 <b>STOP!</b> Cars wait. People cross at the zebra crossing.', yellow:'🟡 <b>Get ready</b> — slow down.', green:'🟢 <b>GO</b> — cars move. Pedestrians wait.'}[c]; L.speak({red:'Red. Stop!', yellow:'Yellow. Get ready.', green:'Green. Go!'}[c]); } });
    L.loop(dt => {
      if (c === 'green') x = (x + dt * 80) % 340; else if (c === 'yellow') x = (x + dt * 25) % 340; else if (x < 160 || x > 230) x = x < 160 ? Math.min(160, x + dt * 80) : (x + dt * 80) % 340;
      const ctx = cv.ctx; D.clear(cv, '#E0F2FE'); ctx.fillStyle = '#475569'; ctx.fillRect(0, 140, 340, 50); for (let k = 0; k < 340; k += 40){ ctx.fillStyle = '#fff'; ctx.fillRect(k, 163, 20, 4); }
      for (let k = 0; k < 6; k++){ ctx.fillStyle = '#fff'; ctx.fillRect(200 + k * 10, 140, 6, 50); }
      D.rrect(ctx, 275, 25, 40, 110, 10, '#1E293B'); [['red', 50, '#EF4444'], ['yellow', 80, '#FACC15'], ['green', 110, '#22C55E']].forEach(([k, y, col]) => D.circle(ctx, 295, y, 12, k === c ? col : '#334155'));
      D.rrect(ctx, 292, 135, 6, 60, 2, '#334155'); D.text(ctx, '🚗', x, 160, {size:30});
    });
    out.innerHTML = 'Tap a light 👆';
  }});
})();
