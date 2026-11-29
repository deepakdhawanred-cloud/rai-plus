/* =====================================================================
   QUICK REVISE — हिंदी / English interface switch.
   Translates the app's own buttons, labels and hints (not the study
   content, which is already in the subject's language). Works by watching
   the page and swapping known interface phrases; switching back restores
   the original English text.
   ===================================================================== */
(function(){
'use strict';
const KEY = 'vis-quickrev-lang';
const Q = new URLSearchParams(location.search);
let lang = Q.get('lang') === 'hi' || Q.get('lang') === 'en' ? Q.get('lang') : (() => { try { return localStorage.getItem(KEY) || 'en'; } catch(e){ return 'en'; } })();

const SUBJ = {'Science':'विज्ञान', 'Maths':'गणित', 'Social Science':'सामाजिक विज्ञान', 'Hindi':'हिंदी', 'Sanskrit':'संस्कृत', 'English':'अंग्रेज़ी', 'EVS':'पर्यावरण अध्ययन', 'Physics':'भौतिकी', 'Chemistry':'रसायन विज्ञान', 'Biology':'जीव विज्ञान', 'History':'इतिहास', 'Geography':'भूगोल', 'Political Science':'राजनीति विज्ञान', 'Economics':'अर्थशास्त्र', 'Accountancy':'लेखाशास्त्र', 'Business Studies':'व्यवसाय अध्ययन', 'Nursery':'नर्सरी'};
const EXACT = Object.assign({}, SUBJ, {
  'Play · See · Remember':'खेलो · देखो · याद करो', 'All chapters':'सभी अध्याय', 'Subject':'विषय', '🎲 Surprise':'🎲 सरप्राइज़',
  '🏅 My progress report':'🏅 मेरी प्रगति रिपोर्ट', '🎒 My lesson':'🎒 मेरा पाठ', '🔬 Learn it · Lab':'🔬 समझो · लैब', '▶ Play whole chapter':'▶ पूरा अध्याय खेलो',
  'Games coming soon ✨':'खेल जल्द आ रहे हैं ✨', '🔬 Labs & simulations':'🔬 लैब और प्रयोग', '🎮 Games':'🎮 खेल', 'pick up where you left off':'जहाँ छोड़ा था वहीं से शुरू करो', 'lab done ✅ — revisit it':'लैब पूरी ✅ — फिर से देखो',
  '▶ Explain':'▶ समझाओ', '▶ Explain it to me':'▶ मुझे समझाओ', '⏸ Stop':'⏸ रुको', 'Narrated tour · or scroll and tap anything':'बोलकर समझाएगा · या स्क्रॉल करके कुछ भी छुओ', 'Listen and watch 👂':'सुनो और देखो 👂',
  '👀 Watch':'👀 देखो', '🧪 Try':'🧪 करके देखो', '📄 Recap':'📄 दोहराओ', '🎮 Play':'🎮 खेलो', 'Ready? Now play it 🎮':'तैयार? अब खेलो 🎮', "🎮 Play this chapter's games":'🎮 इस अध्याय के खेल खेलो',
  'Next chapter lab ›':'अगले अध्याय की लैब ›', '✅ Lab complete! Now play it 🎮':'✅ लैब पूरी! अब खेलो 🎮', '📄 One-page cheat sheet':'📄 एक पन्ने में सार', 'Remember this':'यह याद रखो',
  '🗺️ Chapter map':'🗺️ अध्याय का नक्शा', 'The whole chapter at a glance':'पूरा अध्याय एक नज़र में', '🃏 Flashcards · test yourself':'🃏 फ़्लैशकार्ड · खुद को परखो', 'Can you remember?':'क्या तुम्हें याद है?',
  'Flip':'पलटो', 'Again':'फिर से', '👆 Tap any part':'👆 किसी भी हिस्से को छुओ', '🧪 Simulation':'🧪 प्रयोग', '🃏 Memory match':'🃏 जोड़ी मिलाओ', '🔄 Animated loop':'🔄 चलता चक्र', '💬 Kinetic facts':'💬 चलते तथ्य',
  '🔗 Concept links':'🔗 विचारों की कड़ियाँ', '🔁 Transformation machine':'🔁 बदलाव की मशीन', '🎞️ Step-by-step':'🎞️ कदम-दर-कदम', '🔍 Spot the difference':'🔍 अंतर खोजो', '🎯 Try this':'🎯 करके देखो', '🏅 All challenges done!':'🏅 सारी चुनौतियाँ पूरी!',
  '⚙️ Run the machine':'⚙️ मशीन चलाओ', 'Next ›':'आगे ›', '⇄ Reverse':'⇄ उल्टा करो', '🎯 Guess first':'🎯 पहले अनुमान लगाओ', '🔀 Shuffle':'🔀 फेंटो', '👆 Flip any two cards':'👆 कोई दो पत्ते पलटो', '↺ Start again':'↺ फिर से शुरू करो',
  'Progress report':'प्रगति रिपोर्ट', '🔬 labs explored':'🔬 लैब देखीं', '⭐ stars':'⭐ सितारे', '🎯 challenges':'🎯 चुनौतियाँ', '🔥 day streak':'🔥 दिन लगातार', '🔬 Labs':'🔬 लैब', '⭐ Stars':'⭐ सितारे', '🖨️ Print':'🖨️ प्रिंट',
  '🌱 start · 🥉 30% · 🥈 60% · 🥇 90% · 🏆 almost everything! Progress is saved on this device.':'🌱 शुरुआत · 🥉 30% · 🥈 60% · 🥇 90% · 🏆 लगभग सब कुछ! प्रगति इसी डिवाइस पर सहेजी जाती है।',
  '🎒 Lesson playlist':'🎒 पाठ-सूची', '🎒 Shared lesson':'🎒 साझा पाठ', '📽️ Present in class':'📽️ कक्षा में दिखाओ', '🔗 Copy lesson link':'🔗 पाठ का लिंक कॉपी करो', '✅ Link copied':'✅ लिंक कॉपी हो गया', '🖨️ Lesson plan':'🖨️ पाठ योजना',
  '🗑️ Clear':'🗑️ खाली करो', '📥 Save as my lesson':'📥 मेरे पाठ में सहेजो', 'open lab ›':'लैब खोलो ›', '📚 Ready-made revision lessons':'📚 तैयार दोहराई पाठ', 'One hands-on piece from every chapter, in order — open, present, or save and edit.':'हर अध्याय से एक प्रयोग, क्रम से — खोलो, कक्षा में दिखाओ, या सहेजकर बदलो।',
  'Fact or Myth?':'सच या झूठ?', 'FACT':'सच', 'MYTH':'झूठ', '✓ Fact':'✓ सच', '✗ Myth':'✗ झूठ', 'Swipe → fact · ← myth · or tap a button':'→ सच · ← झूठ की ओर खिसकाओ · या बटन दबाओ', 'Check ✓':'जाँचो ✓',
  'Drag the card — or tap a bin':'कार्ड खींचो — या डिब्बा छुओ', 'Find the odd one out':'अलग वाला खोजो', 'Match the pairs':'जोड़ियाँ मिलाओ', 'Great job!':'शाबाश!', 'Great job! 🎉':'शाबाश! 🎉', 'Nice try! 💪':'अच्छी कोशिश! 💪',
  'Perfect! ✨':'एकदम सही! ✨', 'Next round ▶':'अगला राउंड ▶', 'Next ▶':'आगे ▶', '↻ Again':'↻ फिर से', 'accuracy':'सटीकता', 'best combo':'सबसे अच्छा कॉम्बो', 'Fill it':'भरो', 'Label it':'नाम लगाओ',
  'Look first 👀 then flip two at a time':'पहले देखो 👀 फिर दो-दो पलटो', 'Tap or drag in order':'क्रम से छुओ या खींचो', 'drag or tap ⬇':'खींचो या छुओ ⬇', '🧠 Remember':'🧠 याद करो',
  'Drag a name to a number · or tap name → tap number · tap a number to undo':'नाम को अंक तक खींचो · या नाम छुओ → अंक छुओ · हटाने के लिए अंक दोबारा छुओ',
  '👆 Fact or Myth':'👆 सच या झूठ', '🍽️ Plate it':'🍽️ थाली सजाओ', '🗂️ Sort it':'🗂️ छाँटो', '🔗 Chain it':'🔗 क्रम लगाओ', '🏷️ Label it':'🏷️ नाम लगाओ', '🃏 Match it':'🃏 मिलाओ', '🎯 Spot it':'🎯 पहचानो', '🧩 Fill it':'🧩 भरो',
  'Plate it':'थाली सजाओ', 'Sort it':'छाँटो', 'Chain it':'क्रम लगाओ', 'Match it':'मिलाओ', 'Spot it':'पहचानो', 'Fact or Myth':'सच या झूठ',
  'Quick replay keeps it in memory':'जल्दी दोहराने से याद पक्का रहता है', 'today':'आज', '⚙️ Settings':'⚙️ सेटिंग', '👤 Student name':'👤 विद्यार्थी का नाम', '(for the report card)':'(रिपोर्ट कार्ड के लिए)',
  '🌐 Language':'🌐 भाषा', '🔊 Sound':'🔊 आवाज़', '🔠 Text size':'🔠 अक्षरों का आकार', '🌿 Calm mode':'🌿 शांत मोड', '(less animation)':'(कम हलचल)', 'On':'चालू', 'Off':'बंद', 'Done':'हो गया',
  'Share with parents':'माता-पिता को भेजो', 'Settings':'सेटिंग', 'e.g. Aarav Yadav':'जैसे आरव यादव', 'Next game ▶':'अगला खेल ▶', 'Next chapter ▶':'अगला अध्याय ▶', 'Superstar! 🌟':'सुपरस्टार! 🌟',
  '🔁 Next revision of this chapter:':'🔁 इस अध्याय की अगली दोहराई:', 'tomorrow':'कल',
  /* attributes */
  '🔍 Search a topic… e.g. magnet, cell, acid':'🔍 विषय खोजो… जैसे चुंबक, कोशिका, अम्ल', 'Close':'बंद करो', 'Back':'वापस', 'Sound':'आवाज़', 'Day streak':'लगातार दिन', 'Class mode (smartboard)':'कक्षा मोड (स्मार्टबोर्ड)',
  'Class mode':'कक्षा मोड', 'Explain this':'इसे समझाओ', 'Replay':'फिर से चलाओ', 'Copy link':'लिंक कॉपी करो', 'Copy a link to this simulation':'इस प्रयोग का लिंक कॉपी करो', 'Add to my lesson':'मेरे पाठ में जोड़ो',
  'Name this lesson (e.g. Class 8 · Light — Period 3)':'पाठ का नाम लिखो (जैसे कक्षा 8 · प्रकाश — पीरियड 3)', 'Print / save as PDF':'प्रिंट / PDF', 'Move up':'ऊपर', 'Move down':'नीचे', 'Remove':'हटाओ'
});
const RULES = [
  [/^Class (\d+)$/, 'कक्षा $1'], [/^Ch (\d+)$/, 'अध्याय $1'], [/^Chapter (\d+)$/, 'अध्याय $1'], [/^(\d+) games?$/, '$1 खेल'],
  [/^(\d+) \/ (\d+) stars$/, '$1/$2 सितारे'], [/^🔬 (\d+)\/(\d+) labs$/, '🔬 $1/$2 लैब'], [/^(\d+) labs? left to explore$/, 'अभी $1 लैब बाकी'],
  [/^Today's lab: (.+)$/, 'आज की लैब: $1'], [/^Continue: (.+)$/, 'जारी रखो: $1'], [/^🔬 Lab$/, '🔬 लैब'], [/^🔬 Lab ✅$/, '🔬 लैब ✅'],
  [/^(\d+) hands-on pieces?$/, '$1 प्रयोग'], [/^🎒 My lesson · (\d+)$/, '🎒 मेरा पाठ · $1'], [/^(\d+) moves$/, '$1 चालें'], [/^(\d+)\/(\d+) ⭐$/, '$1/$2 ⭐'],
  [/^🔁 Due for revision · (\d+)$/, '🔁 दोहराने का समय · $1'], [/^(\d+) days? late$/, '$1 दिन देर'], [/^in (\d+) days$/, '$1 दिन बाद'], [/^(.+) · Progress report$/, s => s + ' · प्रगति रिपोर्ट'],
  [/^🎯 (\d+) challenges$/, '🎯 $1 चुनौतियाँ'], [/^🔬 Lab · (.+)$/, s => '🔬 लैब · ' + (tr(s) || s)]
];
function one(p){ if (EXACT[p]) return EXACT[p]; const r = RULES.find(r => typeof r[1] === 'string' && r[0].test(p)); return r ? p.replace(r[0], r[1]) : p; }
function tr(t){
  if (EXACT[t]) return EXACT[t];
  for (const [re, to] of RULES){ const m = t.match(re); if (m) return typeof to === 'function' ? to(m[1]) : t.replace(re, to); }
  if (t.includes(' · ')){ const parts = t.split(' · '), out = parts.map(one); if (out.some((x, i) => x !== parts[i])) return out.join(' · '); }
  return null;
}
const ORIG = new WeakMap(), ATTRS = ['aria-label', 'placeholder', 'title'];
const SKIP = '.sc-body .readout,.sc-body canvas,.cs,.cmap,.lplan,.fc-face,.gt,.ch-name,.li-t,script,style,textarea';
const SPECIAL = {'.ls-empty':'तुम्हारा पाठ अभी खाली है।<br>किसी भी अध्याय की <b>🔬 लैब</b> खोलो और किसी प्रयोग, मशीन या खेल पर <b>🎒</b> दबाओ — वह यहाँ जुड़ जाएगा। अलग-अलग अध्यायों के टुकड़े मिलाओ और कक्षा में एक-एक करके दिखाओ।'};
function doText(n){
  const p = n.parentElement; if (!p || p.closest(SKIP)) return;
  const raw = n.nodeValue, t = raw.trim(); if (!t || t.length > 140) return;
  const out = tr(t); if (out && out !== t){ ORIG.set(n, raw); n.nodeValue = raw.replace(t, out); }
}
function doEl(el){
  if (el.closest && el.closest(SKIP)) return;
  ATTRS.forEach(a => { const v = el.getAttribute && el.getAttribute(a); if (!v) return; const out = tr(v.trim()); if (out){ const o = ORIG.get(el) || {}; if (!(a in o)) o[a] = v; ORIG.set(el, o); el.setAttribute(a, out); } });
  for (const sel in SPECIAL) if (el.matches && el.matches(sel) && !el.dataset.hiDone){ el.dataset.en = el.innerHTML; el.innerHTML = SPECIAL[sel]; el.dataset.hiDone = '1'; }
}
let busy = false;
function walk(root){
  if (lang !== 'hi' || !root) return; busy = true;
  try {
    if (root.nodeType === 3){ doText(root); return; }
    if (root.nodeType !== 1) return;
    doEl(root); root.querySelectorAll('[aria-label],[placeholder],[title],' + Object.keys(SPECIAL).join(',')).forEach(doEl);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) doText(n);
  } finally { busy = false; }
}
function restore(){
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (ORIG.has(n)){ n.nodeValue = ORIG.get(n); ORIG.delete(n); }
  document.querySelectorAll('*').forEach(el => { const o = ORIG.get(el); if (o && typeof o === 'object'){ for (const a in o) el.setAttribute(a, o[a]); ORIG.delete(el); } if (el.dataset && el.dataset.hiDone){ el.innerHTML = el.dataset.en; delete el.dataset.hiDone; } });
}
const mo = new MutationObserver(ms => { if (busy || lang !== 'hi') return; ms.forEach(m => { if (m.type === 'characterData') doText(m.target); else m.addedNodes.forEach(walk); }); });
mo.observe(document.body, {childList:true, subtree:true, characterData:true});

window.QRI18N = {
  get lang(){ return lang; },
  set(l){ lang = l === 'hi' ? 'hi' : 'en'; try { localStorage.setItem(KEY, lang); } catch(e){} document.documentElement.lang = lang === 'hi' ? 'hi' : 'en'; if (lang === 'hi') walk(document.body); else restore(); document.querySelectorAll('#lang').forEach(b => b.textContent = lang === 'hi' ? 'EN' : 'हिं'); },
  toggle(){ this.set(lang === 'hi' ? 'en' : 'hi'); },
  tr:t => tr(t) || t, subject:s => lang === 'hi' ? (SUBJ[s] || s) : s
};
document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
if (lang === 'hi') setTimeout(() => walk(document.body));
})();
