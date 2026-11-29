/* =====================================================================
   QUICK REVISE LAB — SIMULATIONS (4): languages (English, Hindi, Sanskrit),
   pre-primary/primary EVS, History timelines, civics, decision trees.
   ===================================================================== */
(function(){
'use strict';
const LAB = window.LAB; if (!LAB || !LAB.D || !LAB.journey) return;
const D = LAB.D, TAU = Math.PI * 2, rad = d => d * Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const isHi = s => /[ऀ-ॿ]/.test(s);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* =====================================================================
   🔁 WORD MACHINE — one engine, many grammar transformations
   ===================================================================== */
LAB.machine = M => LAB.sim({id:M.id, title:M.title, badge:'🔁 Transformation machine', rule:M.rule,
  intro:M.intro || (isHi(M.title) ? `${M.title}। कोई शब्द चुनो और मशीन में डालो।` : `${M.title}. Pick one and feed it into the machine to see how it changes, and why.`),
  build(el, L){
    let i = 0, quiz = false, rev = false;
    const hi = isHi(M.title + M.items[0][0]);
    const T = hi ? {go:'⚙️ मशीन चलाओ', quiz:'🎯 पहले सोचो', flip:'⇄ उलटा', next:'अगला ›', think:'सोचो… फिर मशीन चलाओ'} : {go:'⚙️ Run the machine', quiz:'🎯 Guess first', flip:'⇄ Reverse', next:'Next ›', think:'Think of the answer… then run the machine'};
    const pick = L.add('<div style="display:flex;flex-wrap:wrap;gap:6px"></div>');
    const st = L.add(`<div class="wm"><div class="wm-in"></div><div class="wm-gear">⚙️<small>${M.labels ? M.labels.join(' → ') : ''}</small></div><div class="wm-out"></div><div class="wm-note"></div></div>`);
    const row = L.add('<div class="row" style="justify-content:center"></div>');
    const draw = () => { pick.innerHTML = M.items.map((it, k) => `<button class="sbtn ${k === i ? 'pri' : ''}" data-k="${k}" style="font-size:14px">${rev ? it[1].split(/[;(]/)[0] : it[0].length > 26 ? it[0].slice(0, 24) + '…' : it[0]}</button>`).join(''); pick.querySelectorAll('button').forEach(b => b.onclick = () => { i = +b.dataset.k; draw(); show(false); }); };
    const show = run => {
      const it = M.items[i], a = rev ? it[1] : it[0], b = rev ? it[0] : it[1];
      st.querySelector('.wm-in').innerHTML = a.split(/\s+/).map((w, k) => `<span style="--k:${k}">${w}</span>`).join(' ');
      const gear = st.querySelector('.wm-gear'), out = st.querySelector('.wm-out'), note = st.querySelector('.wm-note');
      if (!run){ out.innerHTML = quiz ? `<i style="opacity:.5">${T.think}</i>` : ''; note.innerHTML = ''; gear.classList.remove('spin'); if (!quiz) setTimeout(() => show(true), 350); return; }
      gear.classList.remove('spin'); void gear.offsetWidth; gear.classList.add('spin');
      setTimeout(() => { out.innerHTML = b.split(/\s+/).map((w, k) => `<span style="--k:${k}">${w}</span>`).join(' '); note.innerHTML = it[2] ? `💡 ${it[2]}` : ''; L.speak(`${a}. ${b}`); }, 700);
    };
    L.btn(row, T.go, () => show(true), 'pri');
    L.btn(row, T.next, () => { i = (i + 1) % M.items.length; draw(); show(false); });
    if (M.reversible !== false) L.btn(row, T.flip, () => { rev = !rev; draw(); show(false); });
    L.btn(row, T.quiz, b => { quiz = !quiz; show(false); });
    draw(); show(false);
  }});
if (!document.getElementById('wm-css')) document.head.appendChild(Object.assign(document.createElement('style'), {id:'wm-css', textContent:`
.wm{display:grid;grid-template-columns:1fr;gap:6px;text-align:center;background:linear-gradient(180deg,#F8FAFC,#fff);border-radius:18px;padding:12px}
.wm-in,.wm-out{font-family:"Baloo 2",Nunito,system-ui,sans-serif;font-size:clamp(20px,4.6vw,28px);line-height:1.3;min-height:38px}
.wm-in span,.wm-out span{display:inline-block;animation:flyin .45s both;animation-delay:calc(var(--k)*.06s)}
.wm-out{color:color-mix(in srgb,var(--c) 75%,#000)}
.wm-gear{font-size:34px;line-height:1;display:flex;flex-direction:column;align-items:center}.wm-gear small{font:600 12px Nunito,sans-serif;color:var(--mut)}
.wm-gear.spin{animation:gspin .7s ease-in-out}@keyframes gspin{to{transform:rotate(360deg)}}
.wm-note{color:var(--mut);font-size:14px;min-height:20px}`}));

[
/* ---------- English ---------- */
{id:'m-plural', title:'One → many', labels:['one', 'many'], rule:{cls:[1, 3], subj:['English'], re:/One and Many|Plurals/}, items:[['cat', 'cats', 'add -s'], ['box', 'boxes', 'add -es after s, x, ch, sh'], ['baby', 'babies', 'consonant + y → -ies'], ['leaf', 'leaves', 'f → -ves'], ['child', 'children', 'irregular'], ['tooth', 'teeth', 'irregular'], ['mouse', 'mice', 'irregular'], ['sheep', 'sheep', 'same in plural'], ['tomato', 'tomatoes', 'some words ending in -o add -es'], ['man', 'men', 'irregular']]},
{id:'m-opp', title:'Opposites machine', labels:['word', 'opposite'], rule:{cls:[0, 7], subj:['English'], re:/Opposite|Antonyms/}, items:[['big', 'small'], ['hot', 'cold'], ['happy', 'sad'], ['up', 'down'], ['fast', 'slow'], ['day', 'night'], ['open', 'close'], ['full', 'empty'], ['early', 'late'], ['brave', 'cowardly'], ['ancient', 'modern'], ['generous', 'selfish']]},
{id:'m-syn', title:'Same-meaning machine', labels:['word', 'synonym'], rule:{cls:[3, 7], subj:['English'], re:/Synonyms|Same and Opposite/}, items:[['big', 'large'], ['happy', 'glad'], ['quick', 'fast'], ['begin', 'start'], ['tiny', 'little'], ['shut', 'close'], ['brave', 'courageous'], ['angry', 'furious'], ['ask', 'enquire'], ['clever', 'intelligent']]},
{id:'m-homo', title:'Sound-alike words', labels:['word', 'sounds the same'], rule:{cls:[3, 6], subj:['English'], re:/Homophones/}, items:[['sea (water) 🌊', 'see (look) 👀'], ['flower 🌸', 'flour (atta) 🌾'], ['write ✍️', 'right ✅'], ['son 👦', 'sun ☀️'], ['night 🌙', 'knight 🛡️'], ['pair (two) 🧦', 'pear (fruit) 🍐'], ['tail 🐕', 'tale (story) 📖'], ['mail ✉️', 'male 👨']]},
{id:'m-voice', title:'Active → Passive', labels:['active', 'passive'], rule:{cls:[8, 12], subj:['English'], re:/Active and Passive|Transformation/}, items:[['Ravi writes a letter.', 'A letter is written by Ravi.', 'present simple: is/are + past participle'], ['The cat chased the mouse.', 'The mouse was chased by the cat.', 'past simple: was/were + V3'], ['She is cooking dinner.', 'Dinner is being cooked by her.', 'continuous: being + V3'], ['They have built a bridge.', 'A bridge has been built by them.', 'perfect: been + V3'], ['The teacher will check the copies.', 'The copies will be checked by the teacher.', 'future: will be + V3'], ['Somebody stole my pen.', 'My pen was stolen.', 'unknown doer can be dropped'], ['Open the door.', 'Let the door be opened.', 'imperative: let + object + be + V3']]},
{id:'m-reported', title:'Direct → Reported speech', labels:['direct', 'reported'], rule:{cls:[9, 12], subj:['English'], re:/Reported Speech|Transformation/}, items:[['He said, "I am tired."', 'He said that he was tired.', 'am → was (tense moves back), I → he'], ['She said, "I will come tomorrow."', 'She said that she would come the next day.', 'will → would, tomorrow → the next day'], ['Mother said, "Close the window."', 'Mother told me to close the window.', 'command → told + to + verb'], ['Raj asked, "Where do you live?"', 'Raj asked where I lived.', 'question → no question mark; do-support drops'], ['She asked, "Are you ready?"', 'She asked if I was ready.', 'yes/no question → if/whether'], ['He said, "I have finished my work."', 'He said that he had finished his work.', 'have finished → had finished']]},
{id:'m-svagree', title:'Fix the agreement', labels:['wrong', 'right'], reversible:false, rule:{cls:[8, 10], subj:['English'], re:/Subject–Verb|Editing|Determiners|Modals/}, items:[['The boys plays football.', 'The boys play football.', 'plural subject → plural verb'], ['Neither Ram nor his friends was there.', 'Neither Ram nor his friends were there.', 'verb agrees with the nearer subject'], ['Each of the girls have a book.', 'Each of the girls has a book.', '"each" is singular'], ['The news are good.', 'The news is good.', '"news" is singular'], ['Bread and butter are my breakfast.', 'Bread and butter is my breakfast.', 'one idea → singular'], ['You must to finish it.', 'You must finish it.', 'modals take the base verb without "to"'], ['I have seen him yesterday.', 'I saw him yesterday.', 'a past time word → simple past']]},
{id:'m-kinds', title:'What kind of sentence?', labels:['sentence', 'kind'], reversible:false, rule:{cls:[4, 6], subj:['English'], re:/Kinds of Sentences|Grammar/}, items:[['The sun rises in the east.', 'Statement (declarative) .', 'tells something; ends with a full stop'], ['Where is my bag?', 'Question (interrogative) ?', 'asks something'], ['Please shut the door.', 'Command / request (imperative)', 'gives an order or makes a request'], ['What a beautiful garden!', 'Exclamation (exclamatory) !', 'shows strong feeling']]},
{id:'m-figures', title:'Spot the figure of speech', labels:['line', 'device'], reversible:false, rule:{cls:[9, 12], subj:['English'], re:/Figures of Speech|Poetic Devices/}, items:[['Her smile was like sunshine.', 'Simile', 'compares using "like" or "as"'], ['The classroom was a zoo.', 'Metaphor', 'says one thing IS another'], ['The wind whispered through the trees.', 'Personification', 'gives human qualities to non-human things'], ['Sally sells sea shells.', 'Alliteration', 'repeats the first consonant sound'], ['I have told you a million times!', 'Hyperbole', 'deliberate exaggeration'], ['The bees buzzed; the bacon sizzled.', 'Onomatopoeia', 'word imitates the sound'], ['Sweet sorrow; deafening silence.', 'Oxymoron', 'two opposite words together']]},
/* ---------- Hindi ---------- */
{id:'h-vachan', title:'एकवचन → बहुवचन', labels:['एक', 'अनेक'], rule:{cls:[1, 7], subj:['Hindi'], re:/वचन/}, items:[['लड़का', 'लड़के', 'आ → ए'], ['लड़की', 'लड़कियाँ', 'ई → इयाँ'], ['किताब', 'किताबें', 'अंत में एँ/ें'], ['कपड़ा', 'कपड़े', 'आ → ए'], ['चिड़िया', 'चिड़ियाँ', 'इया → इयाँ'], ['नदी', 'नदियाँ', 'ई → इयाँ'], ['माला', 'मालाएँ', 'आ → आएँ'], ['गाय', 'गायें', 'अंत में एँ']]},
{id:'h-ling', title:'पुल्लिंग → स्त्रीलिंग', labels:['पुल्लिंग', 'स्त्रीलिंग'], rule:{cls:[2, 7], subj:['Hindi'], re:/लिंग/}, items:[['लड़का', 'लड़की'], ['शेर', 'शेरनी'], ['मोर', 'मोरनी'], ['घोड़ा', 'घोड़ी'], ['राजा', 'रानी'], ['बेटा', 'बेटी'], ['देव', 'देवी'], ['पिता', 'माता'], ['नौकर', 'नौकरानी'], ['धोबी', 'धोबिन']]},
{id:'h-vilom', title:'विलोम शब्द मशीन', labels:['शब्द', 'विलोम'], rule:{cls:[1, 8], subj:['Hindi'], re:/विलोम|उल्टे/}, items:[['दिन', 'रात'], ['सुख', 'दुख'], ['ऊपर', 'नीचे'], ['आना', 'जाना'], ['सच', 'झूठ'], ['अमीर', 'गरीब'], ['आगे', 'पीछे'], ['गर्म', 'ठंडा'], ['आदर', 'अनादर'], ['उन्नति', 'अवनति']]},
{id:'h-paryay', title:'पर्यायवाची शब्द', labels:['शब्द', 'पर्यायवाची'], reversible:false, rule:{cls:[5, 8], subj:['Hindi'], re:/पर्यायवाची|शब्द भंडार/}, items:[['पानी', 'जल, नीर, वारि'], ['सूर्य', 'रवि, दिनकर, भानु'], ['आकाश', 'गगन, नभ, अंबर'], ['पेड़', 'वृक्ष, तरु, विटप'], ['फूल', 'पुष्प, सुमन, कुसुम'], ['माँ', 'माता, जननी, अंबा'], ['घर', 'गृह, सदन, भवन'], ['हाथ', 'कर, हस्त, पाणि']]},
{id:'h-kaal', title:'काल बदलो', labels:['वर्तमान', 'भूत / भविष्य'], rule:{cls:[5, 8], subj:['Hindi'], re:/काल/}, items:[['मैं पढ़ता हूँ।', 'मैंने पढ़ा।', 'भूतकाल — काम हो चुका'], ['मैं पढ़ता हूँ।', 'मैं पढ़ूँगा।', 'भविष्यत् काल — काम आगे होगा'], ['वह खेल रही है।', 'वह खेल रही थी।', 'अपूर्ण भूत'], ['बच्चे गाना गाते हैं।', 'बच्चों ने गाना गाया।', 'सकर्मक क्रिया के भूतकाल में "ने"'], ['हम बाज़ार जाते हैं।', 'हम बाज़ार जाएँगे।', 'भविष्यत्']]},
{id:'h-upsarg', title:'उपसर्ग और प्रत्यय जोड़ो', labels:['जोड़', 'नया शब्द'], rule:{cls:[7, 9], subj:['Hindi'], re:/उपसर्ग|प्रत्यय/}, items:[['अ + सफल', 'असफल', 'उपसर्ग "अ" = नहीं'], ['प्र + गति', 'प्रगति', 'उपसर्ग "प्र" = आगे'], ['अन + पढ़', 'अनपढ़', 'उपसर्ग "अन" = नहीं'], ['सु + पुत्र', 'सुपुत्र', 'उपसर्ग "सु" = अच्छा'], ['दुर् + गुण', 'दुर्गुण', 'उपसर्ग "दुर्" = बुरा'], ['मीठा + आस', 'मिठास', 'प्रत्यय (शब्द के अंत में)'], ['सुंदर + ता', 'सुंदरता', 'प्रत्यय "ता" → भाववाचक संज्ञा'], ['दया + लु', 'दयालु', 'प्रत्यय "लु"'], ['पढ़ + आई', 'पढ़ाई', 'प्रत्यय "आई"']]},
{id:'h-sandhi', title:'संधि मशीन', labels:['दो शब्द', 'संधि'], rule:{cls:[8, 10], subj:['Hindi'], re:/संधि/}, items:[['विद्या + आलय', 'विद्यालय', 'दीर्घ संधि: आ + आ = आ'], ['हिम + आलय', 'हिमालय', 'दीर्घ संधि: अ + आ = आ'], ['सूर्य + उदय', 'सूर्योदय', 'गुण संधि: अ + उ = ओ'], ['महा + ईश', 'महेश', 'गुण संधि: आ + ई = ए'], ['इति + आदि', 'इत्यादि', 'यण् संधि: इ + आ = या'], ['सदा + एव', 'सदैव', 'वृद्धि संधि: आ + ए = ऐ'], ['जगत् + नाथ', 'जगन्नाथ', 'व्यंजन संधि'], ['मनः + योग', 'मनोयोग', 'विसर्ग संधि'], ['नमः + ते', 'नमस्ते', 'विसर्ग संधि']]},
{id:'h-samas', title:'समास-विग्रह', labels:['समस्त पद', 'विग्रह'], rule:{cls:[8, 10], subj:['Hindi'], re:/समास/}, items:[['राजपुत्र', 'राजा का पुत्र', 'तत्पुरुष समास'], ['नीलकमल', 'नीला है जो कमल', 'कर्मधारय समास'], ['चौराहा', 'चार राहों का समूह', 'द्विगु समास'], ['माता-पिता', 'माता और पिता', 'द्वंद्व समास'], ['यथाशक्ति', 'शक्ति के अनुसार', 'अव्ययीभाव समास'], ['दशानन', 'दस हैं आनन जिसके (रावण)', 'बहुव्रीहि समास'], ['पीतांबर', 'पीला है अंबर जिसका (श्रीकृष्ण)', 'बहुव्रीहि समास']]},
{id:'h-vachya', title:'वाच्य परिवर्तन', labels:['कर्तृवाच्य', 'कर्म / भाववाच्य'], rule:{cls:[9, 10], subj:['Hindi'], re:/वाच्य/}, items:[['राम पत्र लिखता है।', 'राम द्वारा पत्र लिखा जाता है।', 'कर्मवाच्य — कर्म प्रधान'], ['सीता गाना गाती है।', 'सीता द्वारा गाना गाया जाता है।', 'कर्मवाच्य'], ['मैं नहीं चल सकता।', 'मुझसे चला नहीं जाता।', 'भाववाच्य — भाव प्रधान (अकर्मक क्रिया)'], ['बच्चे नहीं सोते।', 'बच्चों से सोया नहीं जाता।', 'भाववाच्य']]},
{id:'h-muhavare', title:'मुहावरे का अर्थ', labels:['मुहावरा', 'अर्थ'], reversible:false, rule:{cls:[4, 8], subj:['Hindi'], re:/मुहावरे/}, items:[['आँखों का तारा', 'बहुत प्यारा'], ['नौ दो ग्यारह होना', 'भाग जाना'], ['ईद का चाँद होना', 'बहुत दिनों बाद दिखाई देना'], ['हाथ पीले करना', 'विवाह करना'], ['आसमान सिर पर उठाना', 'बहुत शोर करना'], ['दाँत खट्टे करना', 'बुरी तरह हराना'], ['नाक में दम करना', 'बहुत परेशान करना'], ['अंगूठा दिखाना', 'साफ़ मना कर देना']]},
{id:'h-lokokti', title:'लोकोक्ति का अर्थ', labels:['लोकोक्ति', 'अर्थ'], reversible:false, rule:{cls:[8, 10], subj:['Hindi'], re:/लोकोक्ति/}, items:[['अधजल गगरी छलकत जाय', 'कम ज्ञान वाला अधिक दिखावा करता है'], ['नाच न जाने आँगन टेढ़ा', 'काम न आने पर बहाने बनाना'], ['जैसी करनी वैसी भरनी', 'जैसा कर्म, वैसा फल'], ['दूर के ढोल सुहावने', 'दूर की चीज़ें अच्छी लगती हैं'], ['अब पछताए होत क्या जब चिड़िया चुग गई खेत', 'समय निकल जाने पर पछताना व्यर्थ है']]},
{id:'h-ekshabd', title:'अनेक शब्दों के लिए एक शब्द', labels:['वाक्यांश', 'एक शब्द'], rule:{cls:[7, 9], subj:['Hindi'], re:/अनेक शब्दों/}, items:[['जो ईश्वर में विश्वास रखता हो', 'आस्तिक'], ['जिसका कोई शत्रु न हो', 'अजातशत्रु'], ['जो कभी न मरे', 'अमर'], ['जिसकी कोई सीमा न हो', 'असीम'], ['जो सब कुछ जानता हो', 'सर्वज्ञ'], ['जो पढ़ा-लिखा न हो', 'निरक्षर'], ['सप्ताह में एक बार होने वाला', 'साप्ताहिक'], ['जो दूसरों पर निर्भर हो', 'पराश्रित']]},
{id:'h-karak', title:'कारक और विभक्ति चिह्न', labels:['कारक', 'चिह्न'], rule:{cls:[6, 9], subj:['Hindi'], re:/कारक/}, items:[['कर्ता', 'ने', 'राम ने खाना खाया'], ['कर्म', 'को', 'मोहन को बुलाओ'], ['करण', 'से, के द्वारा', 'कलम से लिखो'], ['संप्रदान', 'के लिए, को', 'गरीबों के लिए दान'], ['अपादान', 'से (अलग होना)', 'पेड़ से पत्ता गिरा'], ['संबंध', 'का, के, की', 'राम की किताब'], ['अधिकरण', 'में, पर', 'मेज़ पर किताब'], ['संबोधन', 'हे, अरे', 'हे भगवान!']]},
{id:'h-viram', title:'विराम चिह्न लगाओ', labels:['बिना चिह्न', 'सही'], reversible:false, rule:{cls:[8, 10], subj:['Hindi'], re:/विराम/}, items:[['अरे तुम आ गए', 'अरे! तुम आ गए?', 'विस्मयादिबोधक (!) और प्रश्नवाचक (?)'], ['राम श्याम और मोहन खेल रहे हैं', 'राम, श्याम और मोहन खेल रहे हैं।', 'अल्पविराम (,) और पूर्णविराम (।)'], ['माँ ने कहा जल्दी आओ', 'माँ ने कहा, "जल्दी आओ।"', 'उद्धरण चिह्न (" ")'], ['तुम्हारा नाम क्या है', 'तुम्हारा नाम क्या है?', 'प्रश्नवाचक चिह्न']]},
{id:'h-vakya', title:'रचना के आधार पर वाक्य', labels:['वाक्य', 'भेद'], reversible:false, rule:{cls:[9, 10], subj:['Hindi'], re:/रचना के आधार/}, items:[['राम खाना खाता है।', 'सरल वाक्य', 'एक ही मुख्य क्रिया'], ['राम खाना खाकर सो गया।', 'सरल वाक्य', 'पूर्वकालिक क्रिया, फिर भी एक मुख्य क्रिया'], ['राम ने खाना खाया और सो गया।', 'संयुक्त वाक्य', 'दो स्वतंत्र वाक्य "और" से जुड़े'], ['जब राम ने खाना खाया, तब वह सो गया।', 'मिश्र वाक्य', 'एक प्रधान + एक आश्रित उपवाक्य (जब…तब)']]},
{id:'h-alankar', title:'अलंकार पहचानो', labels:['पंक्ति', 'अलंकार'], reversible:false, rule:{cls:[9, 12], subj:['Hindi'], re:/अलंकार/}, items:[['काली कोयल कूक रही', 'अनुप्रास', 'एक ही वर्ण (क) की बार-बार आवृत्ति'], ['कनक कनक ते सौ गुनी मादकता अधिकाय', 'यमक', 'एक शब्द, अलग-अलग अर्थ (सोना / धतूरा) — बिहारी'], ['रहिमन पानी राखिए, बिन पानी सब सून', 'श्लेष', '"पानी" के कई अर्थ: चमक, सम्मान, जल — रहीम'], ['पीपर पात सरिस मन डोला', 'उपमा', '"सरिस" (समान) से तुलना — तुलसीदास'], ['चरण-कमल बंदौं हरि राई', 'रूपक', 'चरण को ही कमल मान लिया — सूरदास'], ['मानो चाँद बादलों से झाँक रहा हो', 'उत्प्रेक्षा', '"मानो" से संभावना'], ['हनुमान की पूँछ में लगन न पाई आग, लंका सिगरी जल गई', 'अतिशयोक्ति', 'बढ़ा-चढ़ाकर कहना']]},
{id:'h-ras', title:'रस और स्थायी भाव', labels:['रस', 'स्थायी भाव'], rule:{cls:[10, 12], subj:['Hindi'], re:/रस|अलंकार/}, items:[['शृंगार', 'रति (प्रेम)'], ['हास्य', 'हास'], ['करुण', 'शोक'], ['वीर', 'उत्साह'], ['रौद्र', 'क्रोध'], ['भयानक', 'भय'], ['वीभत्स', 'जुगुप्सा (घृणा)'], ['अद्भुत', 'विस्मय'], ['शांत', 'निर्वेद'], ['वात्सल्य', 'वत्सलता']]},
{id:'h-chhand', title:'छंद और मात्राएँ', labels:['छंद', 'पहचान'], reversible:false, rule:{cls:[10, 12], subj:['Hindi'], re:/छंद/}, items:[['दोहा', '13 + 11 मात्राएँ, हर पंक्ति 24', 'अर्धसम मात्रिक छंद'], ['सोरठा', '11 + 13 मात्राएँ', 'दोहे का उलटा'], ['चौपाई', 'हर चरण में 16 मात्राएँ', 'सम मात्रिक छंद — रामचरितमानस'], ['रोला', '11 + 13 = 24 मात्राएँ', 'सम मात्रिक'], ['हरिगीतिका', 'हर चरण में 28 मात्राएँ', 'सम मात्रिक'], ['कवित्त', 'हर चरण में 31 वर्ण', 'वर्णिक छंद']]},
{id:'h-shakti', title:'शब्द-शक्ति', labels:['वाक्य', 'शक्ति'], reversible:false, rule:{cls:[11, 12], subj:['Hindi'], re:/शब्द-शक्ति/}, items:[['गाय दूध देती है।', 'अभिधा', 'सीधा, शब्दकोश वाला अर्थ'], ['वह तो पूरा गधा है।', 'लक्षणा', 'मुख्य अर्थ बाधित — अर्थ: मूर्ख'], ['सूरज डूब गया। (माँ बच्चों से)', 'व्यंजना', 'छिपा अर्थ: घर लौट आओ']]},
{id:'h-media', title:'जनसंचार के माध्यम', labels:['माध्यम', 'प्रकार'], reversible:false, rule:{cls:[11, 12], subj:['Hindi'], re:/जनसंचार/}, items:[['📰 समाचार-पत्र', 'मुद्रित (प्रिंट) माध्यम', 'पढ़ने के लिए; स्थायी'], ['📻 रेडियो', 'श्रव्य माध्यम', 'केवल सुनने के लिए'], ['📺 टेलीविज़न', 'दृश्य-श्रव्य माध्यम', 'देखना और सुनना'], ['🌐 इंटरनेट', 'नव माध्यम (डिजिटल)', 'सभी माध्यमों का संगम, तुरंत']]},
{id:'h-sahitya', title:'कवि और रचनाएँ', labels:['कवि / लेखक', 'रचना'], rule:{cls:[11, 12], subj:['Hindi'], re:/साहित्य/}, items:[['कबीर', 'बीजक', 'भक्तिकाल, निर्गुण'], ['तुलसीदास', 'रामचरितमानस', 'भक्तिकाल, सगुण राम-भक्ति'], ['सूरदास', 'सूरसागर', 'कृष्ण-भक्ति'], ['मलिक मुहम्मद जायसी', 'पद्मावत', 'सूफ़ी प्रेमाख्यान'], ['जयशंकर प्रसाद', 'कामायनी', 'छायावाद'], ['सूर्यकांत त्रिपाठी निराला', 'राम की शक्तिपूजा', 'छायावाद'], ['महादेवी वर्मा', 'यामा', 'छायावाद'], ['प्रेमचंद', 'गोदान', 'उपन्यास']]},
/* ---------- Sanskrit ---------- */
{id:'s-vachan', title:'वचनम् — एकम् → बहु', labels:['एकवचनम्', 'द्विवचनम् · बहुवचनम्'], rule:{cls:[6, 8], subj:['Sanskrit'], re:/वचनम्/}, items:[['बालकः', 'बालकौ · बालकाः'], ['बालिका', 'बालिके · बालिकाः'], ['फलम्', 'फले · फलानि'], ['सः पठति', 'तौ पठतः · ते पठन्ति'], ['अहं गच्छामि', 'आवां गच्छावः · वयं गच्छामः']]},
{id:'s-ling', title:'लिङ्गम् — पुंलिङ्गम् → स्त्रीलिङ्गम्', labels:['पुंलिङ्गम्', 'स्त्रीलिङ्गम्'], rule:{cls:[6, 8], subj:['Sanskrit'], re:/लिङ्गम्/}, items:[['बालकः', 'बालिका'], ['छात्रः', 'छात्रा'], ['अश्वः', 'अश्वा'], ['सिंहः', 'सिंही'], ['देवः', 'देवी'], ['कुमारः', 'कुमारी'], ['गायकः', 'गायिका'], ['नर्तकः', 'नर्तकी']]},
{id:'s-sandhi', title:'सन्धि-यन्त्रम्', labels:['पदे', 'सन्धिः'], rule:{cls:[8, 10], subj:['Sanskrit'], re:/सन्धि/}, items:[['विद्या + आलयः', 'विद्यालयः', 'दीर्घसन्धिः'], ['हरि + ईशः', 'हरीशः', 'दीर्घसन्धिः'], ['देव + इन्द्रः', 'देवेन्द्रः', 'गुणसन्धिः'], ['इति + आदि', 'इत्यादि', 'यण्सन्धिः'], ['सदा + एव', 'सदैव', 'वृद्धिसन्धिः'], ['वाक् + ईशः', 'वागीशः', 'व्यञ्जनसन्धिः'], ['नमः + ते', 'नमस्ते', 'विसर्गसन्धिः']]},
{id:'s-samas', title:'समासः — विग्रहः', labels:['समस्तपदम्', 'विग्रहः'], rule:{cls:[9, 10], subj:['Sanskrit'], re:/समास/}, items:[['राजपुरुषः', 'राज्ञः पुरुषः', 'तत्पुरुषः'], ['नीलोत्पलम्', 'नीलम् उत्पलम्', 'कर्मधारयः'], ['त्रिभुवनम्', 'त्रयाणां भुवनानां समाहारः', 'द्विगुः'], ['रामलक्ष्मणौ', 'रामः च लक्ष्मणः च', 'द्वन्द्वः'], ['यथाशक्ति', 'शक्तिम् अनतिक्रम्य', 'अव्ययीभावः'], ['पीताम्बरः', 'पीतम् अम्बरम् यस्य सः', 'बहुव्रीहिः']]},
{id:'s-pratyay', title:'प्रत्ययाः', labels:['धातुः + प्रत्ययः', 'पदम्'], rule:{cls:[9, 10], subj:['Sanskrit'], re:/प्रत्यय/}, items:[['पठ् + क्त्वा', 'पठित्वा', 'पढ़कर'], ['गम् + क्त्वा', 'गत्वा', 'जाकर'], ['आ + गम् + ल्यप्', 'आगत्य', 'आकर (उपसर्ग के साथ ल्यप्)'], ['पठ् + तुमुन्', 'पठितुम्', 'पढ़ने के लिए'], ['कृ + क्त', 'कृतम्', 'किया हुआ'], ['पठ् + शतृ', 'पठन्', 'पढ़ता हुआ'], ['पठ् + अनीयर्', 'पठनीयम्', 'पढ़ने योग्य'], ['गम् + तव्यत्', 'गन्तव्यम्', 'जाना चाहिए']]},
{id:'s-vachya', title:'वाच्यपरिवर्तनम्', labels:['कर्तृवाच्यम्', 'कर्म / भाववाच्यम्'], rule:{cls:[9, 10], subj:['Sanskrit'], re:/वाच्यम्/}, items:[['रामः पुस्तकं पठति।', 'रामेण पुस्तकं पठ्यते।', 'कर्मवाच्यम् — कर्ता तृतीया, कर्म प्रथमा'], ['अहं ग्रन्थं लिखामि।', 'मया ग्रन्थः लिख्यते।', 'कर्मवाच्यम्'], ['सः हसति।', 'तेन हस्यते।', 'भाववाच्यम् — अकर्मकधातुः'], ['त्वं गच्छसि।', 'त्वया गम्यते।', 'भाववाच्यम्']]},
{id:'s-upapada', title:'उपपदविभक्तयः', labels:['पदम्', 'विभक्तिः'], reversible:false, rule:{cls:[8, 10], subj:['Sanskrit'], re:/उपपद|विभक्तयः/}, items:[['सह (साथ)', 'तृतीया — रामेण सह', ''], ['नमः', 'चतुर्थी — गुरवे नमः', ''], ['स्वस्ति', 'चतुर्थी — प्रजाभ्यः स्वस्ति', ''], ['अभितः / परितः', 'द्वितीया — ग्रामम् अभितः', ''], ['बहिः', 'पञ्चमी — ग्रामात् बहिः', ''], ['अलम्', 'तृतीया — अलं विवादेन', ''], ['विना', 'द्वितीया / तृतीया / पञ्चमी — जलं विना', '']]},
{id:'s-avyaya', title:'अव्ययानि', labels:['अव्ययम्', 'अर्थः'], rule:{cls:[6, 8], subj:['Sanskrit'], re:/अव्यय/}, items:[['अत्र', 'यहाँ'], ['तत्र', 'वहाँ'], ['कुत्र', 'कहाँ'], ['सर्वत्र', 'सब जगह'], ['अद्य', 'आज'], ['श्वः', 'आने वाला कल'], ['ह्यः', 'बीता हुआ कल'], ['अपि', 'भी'], ['च', 'और'], ['शनैः', 'धीरे']]},
{id:'s-chhanda', title:'छन्दः — पहचानम्', labels:['छन्दः', 'लक्षणम्'], reversible:false, rule:{cls:[11, 12], subj:['Sanskrit'], re:/छन्द/}, items:[['अनुष्टुप्', 'प्रत्येकं पादे 8 वर्णाः', 'श्लोकः — रामायणम्, गीता'], ['इन्द्रवज्रा', 'प्रत्येकं पादे 11 वर्णाः', 'त त ज ग ग'], ['उपेन्द्रवज्रा', 'प्रत्येकं पादे 11 वर्णाः', 'ज त ज ग ग'], ['वसन्ततिलका', 'प्रत्येकं पादे 14 वर्णाः', 'त भ ज ज ग ग'], ['मन्दाक्रान्ता', 'प्रत्येकं पादे 17 वर्णाः', 'मेघदूतम्'], ['शार्दूलविक्रीडितम्', 'प्रत्येकं पादे 19 वर्णाः', '']]},
{id:'s-sahitya', title:'कवयः कृतयः च', labels:['कविः', 'कृतिः'], rule:{cls:[11, 12], subj:['Sanskrit'], re:/साहित्य/}, items:[['वाल्मीकिः', 'रामायणम्', 'आदिकाव्यम्'], ['वेदव्यासः', 'महाभारतम्', ''], ['कालिदासः', 'अभिज्ञानशाकुन्तलम्', 'नाटकम्'], ['भासः', 'स्वप्नवासवदत्तम्', 'नाटकम्'], ['बाणभट्टः', 'कादम्बरी', 'गद्यकाव्यम्'], ['भारविः', 'किरातार्जुनीयम्', 'महाकाव्यम्'], ['माघः', 'शिशुपालवधम्', 'महाकाव्यम्'], ['विष्णुशर्मा', 'पञ्चतन्त्रम्', 'कथा']]}
].forEach(LAB.machine);

/* =====================================================================
   ENGLISH: tense machine, parts-of-speech highlighter, phonics
   ===================================================================== */
const VERBS = {play:['play', 'plays', 'played', 'playing', 'played'], eat:['eat', 'eats', 'ate', 'eating', 'eaten'], write:['write', 'writes', 'wrote', 'writing', 'written'], go:['go', 'goes', 'went', 'going', 'gone'], read:['read', 'reads', 'read', 'reading', 'read']};
const OBJ = {play:'football', eat:'a mango', write:'a story', go:'to school', read:'a book'};
LAB.sim({id:'tense', title:'Tense machine', badge:'🧪 Grammar sandbox', rule:{cls:[3, 12], subj:['English'], re:/Tense/},
  intro:'Choose who, which verb and when. Watch the helping verb and the main verb change for each tense.',
  build(el, L){
    let sub = 'She', vb = 'play', time = 'present', asp = 'simple';
    const all = L.cls >= 4;
    L.seg(L.add('<div></div>'), [['I', 'I'], ['She', 'She'], ['They', 'They']], 'She', v => { sub = v; draw(); });
    L.seg(L.add('<div></div>'), Object.keys(VERBS).map(k => [k, k]), 'play', v => { vb = v; draw(); });
    L.seg(L.add('<div></div>'), [['past', '⏪ Past'], ['present', '⏺ Present'], ['future', '⏩ Future']], 'present', v => { time = v; draw(); });
    if (all) L.seg(L.add('<div></div>'), [['simple', 'Simple'], ['cont', 'Continuous'], ...(L.cls >= 6 ? [['perf', 'Perfect'], ['pc', 'Perfect continuous']] : [])], 'simple', v => { asp = v; draw(); });
    const box = L.add('<div class="wm"><div class="wm-out" style="color:inherit"></div><div class="wm-note"></div></div>'), cv = L.canvas(340, 80);
    function form(){
      const f = VERBS[vb], s3 = sub === 'She', pl = sub === 'They', I = sub === 'I';
      const be = {past:pl ? 'were' : 'was', present:I ? 'am' : s3 ? 'is' : 'are', future:'will be'}[time], have = {past:'had', present:s3 ? 'has' : 'have', future:'will have'}[time];
      if (asp === 'simple') return time === 'past' ? [['', f[2]]] : time === 'present' ? [['', s3 ? f[1] : f[0]]] : [['will', f[0]]];
      if (asp === 'cont') return [[be, f[3]]];
      if (asp === 'perf') return [[have, f[4]]];
      return [[have + ' been', f[3]]];
    }
    function draw(){
      const [[aux, main]] = form();
      box.querySelector('.wm-out').innerHTML = `<span>${sub}</span> ${aux ? `<span style="color:#2563EB;background:#DBEAFE;border-radius:8px;padding:0 6px">${aux}</span> ` : ''}<span style="color:#DC2626;background:#FEE2E2;border-radius:8px;padding:0 6px">${main}</span> <span>${OBJ[vb]}${asp === 'pc' ? ' for an hour' : time === 'past' && asp === 'simple' ? ' yesterday' : time === 'future' && asp === 'simple' ? ' tomorrow' : ''}.</span>`;
      const name = `${{past:'Past', present:'Present', future:'Future'}[time]} ${{simple:'simple', cont:'continuous', perf:'perfect', pc:'perfect continuous'}[asp]}`;
      box.querySelector('.wm-note').innerHTML = `<b>${name}</b> · <span style="color:#2563EB">■ helping verb</span> <span style="color:#DC2626">■ main verb</span> · ${{simple:'a fact, habit or single action', cont:'action in progress', perf:'action completed (before a point)', pc:'action that went on for some time'}[asp]}`;
      const ctx = cv.ctx; D.clear(cv, '#fff'); D.arrow(ctx, 10, 45, 330, 45, '#334155', 2.5, 10); [['past', 60], ['present', 170], ['future', 280]].forEach(([t, x]) => { D.line(ctx, [[x, 38], [x, 52]], '#334155', 2); D.text(ctx, t === 'present' ? 'now' : t, x, 66, {size:11, color:'#64748B'}); });
      const x = {past:60, present:170, future:280}[time];
      if (asp === 'simple') D.circle(ctx, x, 45, 8, L.css()); else if (asp === 'cont') D.rrect(ctx, x - 30, 37, 60, 16, 8, L.css() + 'aa'); else if (asp === 'perf'){ D.circle(ctx, x - 30, 45, 7, L.css()); D.arrow(ctx, x - 22, 30, x, 30, '#94A3B8', 1.5, 6); } else D.rrect(ctx, x - 60, 37, 60, 16, 8, L.css() + 'aa');
      D.text(ctx, '⏰', x, 20, {size:14});
    }
    draw();
  }});

const POS = {N:['Noun', '#2563EB', 'names a person, place or thing'], PRON:['Pronoun', '#7C3AED', 'used in place of a noun'], V:['Verb', '#DC2626', 'an action or state'], ADJ:['Adjective', '#16A34A', 'describes a noun'], ADV:['Adverb', '#EA580C', 'describes a verb, adjective or adverb (how? when?)'], PREP:['Preposition', '#0891B2', 'shows position or relation (in, on, at, under)'], CONJ:['Conjunction', '#DB2777', 'joins words or sentences'], ART:['Article / determiner', '#64748B', 'a, an, the — point to a noun'], INTJ:['Interjection', '#CA8A04', 'a sudden feeling: Wow! Oh!']};
const SENTS = ['The/ART little/ADJ dog/N barked/V loudly/ADV at/PREP the/ART postman/N .', 'Wow/INTJ ! Meera/N and/CONJ her/PRON brother/N quickly/ADV finished/V their/PRON homework/N .', 'She/PRON keeps/V a/ART beautiful/ADJ red/ADJ pen/N in/PREP her/PRON bag/N .', 'We/PRON were/V very/ADV tired/ADJ ,/X but/CONJ we/PRON walked/V to/PREP the/ART station/N .', 'An/ART old/ADJ farmer/N sold/V fresh/ADJ mangoes/N under/PREP a/ART big/ADJ tree/N .', 'Oh/INTJ ,/X the/ART children/N sang/V sweetly/ADV and/CONJ danced/V happily/ADV .'];
LAB.sim({id:'pos', title:'Parts-of-speech highlighter', badge:'🧪 Grammar sandbox', rule:{cls:[2, 9], subj:['English'], re:/Parts of Speech|Naming and Doing|^Grammar$|Adjectives|Prepositions|Conjunctions|Articles|Determiners|Clauses/},
  intro:'Tap a part of speech to light up every word of that kind. Tap any word to find out what it is doing in the sentence.',
  build(el, L){
    let si = 0, cat = null;
    const cats = L.cls <= 2 ? ['N', 'V'] : L.cls <= 4 ? ['N', 'PRON', 'V', 'ADJ', 'ADV'] : Object.keys(POS);
    const chips = L.add('<div style="display:flex;flex-wrap:wrap;gap:6px"></div>'), box = L.add('<div class="wm"><div class="wm-out" style="color:inherit;line-height:2"></div><div class="wm-note"></div></div>'), row = L.add('<div class="row" style="justify-content:center"></div>');
    cats.forEach(k => { const b = document.createElement('button'); b.className = 'sbtn'; b.style.cssText = `border:2px solid ${POS[k][1]};color:${POS[k][1]};background:#fff`; b.textContent = POS[k][0]; b.onclick = () => { cat = cat === k ? null : k; draw(); L.speak(POS[k][0] + '. ' + POS[k][2]); }; chips.appendChild(b); });
    L.btn(row, '🌈 Colour all', () => { cat = 'ALL'; draw(); }); L.btn(row, 'Next sentence ›', () => { si = (si + 1) % SENTS.length; cat = null; draw(); }, 'pri');
    function draw(){
      const toks = SENTS[si].split(' ').map(t => t.split('/'));
      const out = box.querySelector('.wm-out');
      out.innerHTML = toks.map(([w, p], k) => { const on = p && POS[p] && (cat === 'ALL' ? cats.includes(p) : cat === p); return `<button data-k="${k}" style="font:inherit;background:${on ? POS[p][1] : 'transparent'};color:${on ? '#fff' : 'inherit'};border-radius:8px;padding:0 4px;transition:.3s">${w}</button>`; }).join(' ');
      out.querySelectorAll('button').forEach(b => b.onclick = () => { const [w, p] = toks[+b.dataset.k]; if (!POS[p]) return; box.querySelector('.wm-note').innerHTML = `<b style="color:${POS[p][1]}">"${w}" → ${POS[p][0]}</b> — ${POS[p][2]}`; L.speak(`${w}. ${POS[p][0]}`); });
      box.querySelector('.wm-note').innerHTML = cat && cat !== 'ALL' ? `<b style="color:${POS[cat][1]}">${POS[cat][0]}</b>: ${POS[cat][2]} — found ${toks.filter(t => t[1] === cat).length}` : 'Tap a word or a colour chip.';
    }
    draw();
  }});

const FAM = {at:[['c', '🐱'], ['b', '🦇'], ['h', '🎩'], ['m', '🧘'], ['r', '🐀'], ['s', '🪑']], en:[['h', '🐔'], ['p', '🖊️'], ['t', '🔟'], ['m', '👨‍👨‍👦']], ig:[['p', '🐷'], ['b', '🐘'], ['d', '⛏️'], ['w', '💇']], op:[['h', '🐇'], ['m', '🧹'], ['t', '🔝'], ['p', '🍿']], ug:[['b', '🐛'], ['h', '🤗'], ['m', '☕'], ['r', '🧶']]};
LAB.sim({id:'phonics', title:'Sound it out', badge:'🧪 Phonics blender', rule:{cls:[-1, 2], subj:['English'], re:/Phonics|Rhyming|Sounds|3-Letter|Three-Letter/},
  intro:'Tap a first sound, then blend it with the word ending. Words in one family rhyme!',
  build(el, L){
    let fam = 'at', on = 'c';
    L.seg(L.add('<div></div>'), Object.keys(FAM).map(k => [k, '-' + k]), 'at', v => { fam = v; on = FAM[v][0][0]; draw(); });
    const tiles = L.add('<div class="grid-btns"></div>'), box = L.add('<div class="bigbox" style="min-height:120px"></div>'), row = L.add('<div class="row" style="justify-content:center"></div>');
    L.btn(row, '🔊 Blend it', async () => { const w = on + fam; box.innerHTML = `<span style="color:#DC2626">${on}</span> · <span style="color:#2563EB">${fam}</span>`; await L.speak(on); await L.speak(fam); box.innerHTML = `${w} <div style="font-size:60px">${FAM[fam].find(x => x[0] === on)[1]}</div>`; L.speak(w); }, 'pri');
    L.btn(row, '🎵 Rhyme family', async () => { for (const [o] of FAM[fam]){ on = o; draw(); await L.speak(o + fam); } });
    function draw(){
      tiles.innerHTML = ''; FAM[fam].forEach(([o]) => { const b = document.createElement('button'); b.innerHTML = `<b>${o}</b>`; b.className = o === on ? 'on' : ''; b.onclick = () => { on = o; draw(); L.speak(o); }; tiles.appendChild(b); });
      box.innerHTML = `<span style="color:#DC2626">${on}</span><span style="color:#2563EB">${fam}</span><div style="font-size:60px">${FAM[fam].find(x => x[0] === on)[1]}</div>`;
    }
    draw();
  }});

/* =====================================================================
   WHEELS: days, months & seasons, festivals, crop calendar, routine
   ===================================================================== */
LAB.wheel = W => LAB.sim({id:W.id, title:W.title, badge:'🎡 Spin wheel', rule:W.rule, intro:W.intro,
  build(el, L){
    let i = 0, ang = 0, target = 0;
    const cv = L.canvas(320, 320), out = L.out(), row = L.add('<div class="row" style="justify-content:center"></div>');
    const N = W.items.length;
    const go = k => { i = (k + N) % N; target += -TAU / N * (k - (i === k ? 0 : 0)); target = -i * TAU / N; const it = W.items[i]; out.innerHTML = `<span class="big">${it[1]} ${it[0]}</span>${it[3] ? `<br>${it[3]}` : ''}`; L.speak(it[0] + (it[4] ? '. ' + it[4] : '')); };
    L.btn(row, '◀', () => go(i - 1)); L.btn(row, '🎲 Spin', () => go(Math.random() * N | 0), 'pri'); L.btn(row, '▶', () => go(i + 1));
    L.btn(row, '▶ Play all', async () => { for (let k = 0; k < N; k++){ go(k); await new Promise(r => setTimeout(r, 1300)); } });
    cv.drag((x, y) => { const a = Math.atan2(y - 160, x - 160) + Math.PI / 2 - ang; const k = Math.round(((a % TAU) + TAU) % TAU / (TAU / N)) % N; go(k); });
    L.loop(dt => {
      let d = target - ang; d = ((d + Math.PI) % TAU + TAU) % TAU - Math.PI; ang += d * Math.min(1, dt * 6);
      const ctx = cv.ctx; D.clear(cv, '#fff');
      W.items.forEach((it, k) => { const a0 = ang + k * TAU / N - Math.PI / 2 - Math.PI / N, a1 = a0 + TAU / N;
        ctx.beginPath(); ctx.moveTo(160, 160); ctx.arc(160, 160, 140, a0, a1); ctx.closePath(); ctx.fillStyle = it[2] || ['#FDE68A', '#BBF7D0', '#BFDBFE', '#FBCFE8', '#DDD6FE', '#FED7AA'][k % 6]; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
        const am = (a0 + a1) / 2; D.text(ctx, it[1], 160 + Math.cos(am) * 108, 160 + Math.sin(am) * 108, {size:N > 10 ? 16 : 22}); D.text(ctx, it[0].length > 10 ? it[0].slice(0, 9) + '.' : it[0], 160 + Math.cos(am) * 72, 160 + Math.sin(am) * 72, {size:N > 10 ? 9 : 11}); });
      D.circle(ctx, 160, 160, 34, '#fff', '#334155', 2.5); D.text(ctx, W.center || '⭐', 160, 161, {size:22});
      ctx.fillStyle = '#DC2626'; ctx.beginPath(); ctx.moveTo(150, 6); ctx.lineTo(170, 6); ctx.lineTo(160, 26); ctx.fill();
    });
    go(0);
  }});
const SEASON = {W:'#BFDBFE', S:'#FDE68A', R:'#A7F3D0', A:'#FED7AA'};
[
  {id:'w-days', title:'Days of the week', rule:{cls:[0, 2], subj:['English', 'EVS', 'Maths'], re:/Days of the Week|Calendar/}, center:'📅', intro:'Seven days make a week. Spin the wheel and say the days in order.',
   items:[['Monday', '1️⃣', 0, 'Day 1 of the school week', ''], ['Tuesday', '2️⃣'], ['Wednesday', '3️⃣', 0, 'Middle of the week'], ['Thursday', '4️⃣'], ['Friday', '5️⃣'], ['Saturday', '6️⃣', 0, 'Weekend!'], ['Sunday', '☀️', 0, 'Weekend — holiday!']]},
  {id:'w-months', title:'Months & seasons', rule:{cls:[0, 4], subj:['English', 'EVS'], re:/Months|Seasons/}, center:'🗓️', intro:'Twelve months make a year. In India we have winter, summer, the rainy season and autumn.',
   items:[['January', '❄️', SEASON.W, 'Winter · 31 days', 'winter'], ['February', '🧣', SEASON.W, 'Winter · 28 or 29 days', 'winter'], ['March', '🌸', SEASON.S, 'Spring into summer · 31 days', 'summer'], ['April', '☀️', SEASON.S, 'Summer · 30 days', 'summer'], ['May', '🥵', SEASON.S, 'Hot summer · 31 days', 'summer'], ['June', '🌦️', SEASON.R, 'Monsoon arrives · 30 days', 'rainy season'], ['July', '☔', SEASON.R, 'Rainy season · 31 days', 'rainy season'], ['August', '🌧️', SEASON.R, 'Rainy season · 31 days', 'rainy season'], ['September', '🌈', SEASON.R, 'Rains end · 30 days', 'rainy season'], ['October', '🍂', SEASON.A, 'Autumn · 31 days', 'autumn'], ['November', '🍁', SEASON.A, 'Autumn · 30 days', 'autumn'], ['December', '⛄', SEASON.W, 'Winter · 31 days', 'winter']]},
  {id:'w-fest', title:'Festivals around the year', rule:{cls:[0, 5], subj:['EVS', 'English', 'Social Science'], re:/Festival/}, center:'🎉', intro:'India celebrates festivals all year round. Many follow the moon, so their dates change every year.',
   items:[['Lohri & Makar Sankranti', '🪁', SEASON.W, 'January · kite flying, harvest', ''], ['Republic Day', '🇮🇳', SEASON.W, '26 January · our Constitution', ''], ['Holi', '🎨', SEASON.S, 'Usually March · festival of colours', ''], ['Baisakhi', '🌾', SEASON.S, 'April · harvest festival', ''], ['Eid', '🌙', SEASON.R, 'Date moves each year (moon calendar)', ''], ['Independence Day', '🎆', SEASON.R, '15 August', ''], ['Raksha Bandhan', '🧵', SEASON.R, 'Usually August · brothers and sisters', ''], ['Ganesh Chaturthi', '🐘', SEASON.R, 'Usually September', ''], ['Dussehra', '🏹', SEASON.A, 'Usually October · good over evil', ''], ['Diwali', '🪔', SEASON.A, 'October / November · festival of lights', ''], ['Guru Nanak Jayanti', '🙏', SEASON.A, 'Usually November', ''], ['Christmas', '🎄', SEASON.W, '25 December', '']]},
  {id:'w-crops', title:'Crop calendar: Kharif, Rabi, Zaid', rule:{cls:[5, 12], subj:['Social Science', 'Geography', 'EVS'], re:/Agriculture|Farming|Primary Activities|Land Resources/}, center:'🌾', intro:'Kharif crops are sown with the monsoon. Rabi crops are sown in winter and harvested in spring. Zaid crops grow in the short summer season between them.',
   items:[['January', '🌾', SEASON.W, '<b>Rabi</b> growing: wheat, mustard, gram, barley'], ['February', '🌾', SEASON.W, '<b>Rabi</b> growing (needs cool weather)'], ['March', '🍉', SEASON.S, '<b>Rabi</b> harvest begins · <b>Zaid</b> sowing: watermelon, cucumber, muskmelon'], ['April', '🌾', SEASON.S, '<b>Rabi</b> harvest (Baisakhi!) · <b>Zaid</b> growing'], ['May', '🍈', SEASON.S, '<b>Zaid</b> harvest · fields prepared'], ['June', '🌧️', SEASON.R, '<b>Kharif</b> sowing with the monsoon: rice, maize, cotton'], ['July', '🌱', SEASON.R, '<b>Kharif</b> sowing: jowar, bajra, groundnut, soybean'], ['August', '🌿', SEASON.R, '<b>Kharif</b> growing'], ['September', '🌽', SEASON.R, '<b>Kharif</b> harvest begins'], ['October', '🍚', SEASON.A, '<b>Kharif</b> harvest · <b>Rabi</b> sowing begins'], ['November', '🌱', SEASON.A, '<b>Rabi</b> sowing: wheat, mustard'], ['December', '❄️', SEASON.W, '<b>Rabi</b> growing']]},
  {id:'w-routine', title:'My healthy day', rule:{cls:[-1, 2], subj:['EVS'], re:/Good Habits|Healthy|Cleanliness/}, center:'🕐', intro:'A healthy day has good habits from morning to night.',
   items:[['Wake up early', '🌅', 0, 'Around 6 o’clock', ''], ['Brush teeth', '🪥', 0, 'Morning and night', ''], ['Take a bath', '🛁', 0, 'Stay clean', ''], ['Healthy breakfast', '🥣', 0, 'Energy for the day', ''], ['Go to school', '🎒', 0, 'Learn and share', ''], ['Wash hands', '🧼', 0, 'Before eating, after the toilet', ''], ['Play outside', '⚽', 0, 'Exercise keeps you strong', ''], ['Homework', '📚', 0, '', ''], ['Early dinner', '🍲', 0, '', ''], ['Sleep on time', '😴', 0, '9–10 hours of sleep', '']]}
].forEach(LAB.wheel);

/* =====================================================================
   SANSKRIT TABLES: शब्दरूप & धातुरूप
   ===================================================================== */
const VIB = ['प्रथमा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'सम्बोधनम्'];
const VIB_HI = ['कर्ता (ने)', 'कर्म (को)', 'करण (से, द्वारा)', 'सम्प्रदान (के लिए)', 'अपादान (से अलग)', 'सम्बन्ध (का, के, की)', 'अधिकरण (में, पर)', 'सम्बोधन (हे)'];
const SHABD = {
  'बालक (अकारान्त पुं.)':[['बालकः', 'बालकौ', 'बालकाः'], ['बालकम्', 'बालकौ', 'बालकान्'], ['बालकेन', 'बालकाभ्याम्', 'बालकैः'], ['बालकाय', 'बालकाभ्याम्', 'बालकेभ्यः'], ['बालकात्', 'बालकाभ्याम्', 'बालकेभ्यः'], ['बालकस्य', 'बालकयोः', 'बालकानाम्'], ['बालके', 'बालकयोः', 'बालकेषु'], ['हे बालक', 'हे बालकौ', 'हे बालकाः']],
  'लता (आकारान्त स्त्री.)':[['लता', 'लते', 'लताः'], ['लताम्', 'लते', 'लताः'], ['लतया', 'लताभ्याम्', 'लताभिः'], ['लतायै', 'लताभ्याम्', 'लताभ्यः'], ['लतायाः', 'लताभ्याम्', 'लताभ्यः'], ['लतायाः', 'लतयोः', 'लतानाम्'], ['लतायाम्', 'लतयोः', 'लतासु'], ['हे लते', 'हे लते', 'हे लताः']],
  'फल (अकारान्त नपुं.)':[['फलम्', 'फले', 'फलानि'], ['फलम्', 'फले', 'फलानि'], ['फलेन', 'फलाभ्याम्', 'फलैः'], ['फलाय', 'फलाभ्याम्', 'फलेभ्यः'], ['फलात्', 'फलाभ्याम्', 'फलेभ्यः'], ['फलस्य', 'फलयोः', 'फलानाम्'], ['फले', 'फलयोः', 'फलेषु'], ['हे फल', 'हे फले', 'हे फलानि']]
};
const DHATU = {
  'लट् (वर्तमान)':[['पठति', 'पठतः', 'पठन्ति'], ['पठसि', 'पठथः', 'पठथ'], ['पठामि', 'पठावः', 'पठामः']],
  'लृट् (भविष्यत्)':[['पठिष्यति', 'पठिष्यतः', 'पठिष्यन्ति'], ['पठिष्यसि', 'पठिष्यथः', 'पठिष्यथ'], ['पठिष्यामि', 'पठिष्यावः', 'पठिष्यामः']],
  'लङ् (भूत)':[['अपठत्', 'अपठताम्', 'अपठन्'], ['अपठः', 'अपठतम्', 'अपठत'], ['अपठम्', 'अपठाव', 'अपठाम']],
  'लोट् (आज्ञा)':[['पठतु', 'पठताम्', 'पठन्तु'], ['पठ', 'पठतम्', 'पठत'], ['पठानि', 'पठाव', 'पठाम']]
};
const PUR = ['प्रथमपुरुषः (सः)', 'मध्यमपुरुषः (त्वम्)', 'उत्तमपुरुषः (अहम्)'], VAC = ['एकवचनम्', 'द्विवचनम्', 'बहुवचनम्'];
LAB.sim({id:'roop', title:'शब्दरूप · धातुरूप सारणी', badge:'🧪 Interactive table', rule:{cls:[6, 12], subj:['Sanskrit'], re:/शब्दरूप|धातुरूप|लकार|विभक्तयः|कारक/},
  intro:'सारणी में किसी भी रूप को छुओ। "खोजो" खेल में सही खाना ढूँढो।',
  build(el, L, ch){
    let mode = /धातु|लकार/.test(ch.chapter) ? 'd' : 's', key = null, quiz = null, score = 0;
    const seg1 = L.add('<div></div>'), seg2 = L.add('<div></div>'), tab = L.add('<div style="overflow-x:auto"></div>'), out = L.out(), row = L.add('<div class="row" style="justify-content:center"></div>');
    L.seg(seg1, [['s', '📖 शब्दरूप'], ['d', '🏃 धातुरूप (पठ्)']], mode, v => { mode = v; key = Object.keys(v === 's' ? SHABD : DHATU)[0]; quiz = null; sub(); });
    L.btn(row, '🎯 खोजो (खेल)', () => { const TT = mode === 's' ? SHABD : DHATU; if (!TT[key]) key = Object.keys(TT)[0]; const T = TT[key]; const r = Math.random() * T.length | 0, c = Math.random() * 3 | 0; quiz = [r, c]; out.innerHTML = `खोजो: <b>${mode === 's' ? VIB[r] : PUR[r]} · ${VAC[c]}</b>`; draw(); }, 'pri');
    function sub(){ seg2.innerHTML = ''; const TT = mode === 's' ? SHABD : DHATU; if (!TT[key]) key = Object.keys(TT)[0]; L.seg(seg2, Object.keys(TT).map(k => [k, k]), key, v => { if (TT === (mode === 's' ? SHABD : DHATU)){ key = v; quiz = null; draw(); } }); }
    function draw(){
      const TT = mode === 's' ? SHABD : DHATU; if (!TT[key]) key = Object.keys(TT)[0];
      const T = TT[key], R = mode === 's' ? VIB : PUR;
      tab.innerHTML = `<table class="mx" style="font-size:16px"><tr class="on"><th></th>${VAC.map(v => `<th>${v}</th>`).join('')}</tr>${T.map((r, i) => `<tr class="on"><th style="text-align:left">${R[i]}</th>${r.map((w, j) => `<td><button data-r="${i}" data-c="${j}" style="font:inherit;font-size:17px;padding:4px 6px;border-radius:8px;background:${quiz ? '#F8FAFC' : 'transparent'}">${quiz ? '❔' : w}</button></td>`).join('')}</tr>`).join('')}</table>`;
      tab.querySelectorAll('button').forEach(b => b.onclick = () => { const r = +b.dataset.r, c = +b.dataset.c, w = T[r][c];
        if (quiz){ if (r === quiz[0] && c === quiz[1]){ score++; out.innerHTML = `✅ सही! <b>${w}</b> · अंक ${score}`; L.speak(w); quiz = null; setTimeout(draw, 700); } else { b.textContent = w; b.style.background = '#FEE2E2'; out.innerHTML += ' · ❌ फिर कोशिश करो'; } return; }
        out.innerHTML = `<span class="big">${w}</span> — ${R[r]} · ${VAC[c]}${mode === 's' ? `<br><small>${VIB_HI[r]}</small>` : ''}`; L.speak(w); });
    }
    key = Object.keys(mode === 's' ? SHABD : DHATU)[0]; setTimeout(sub);
  }});

/* counting in Hindi & Sanskrit */
LAB.sim({id:'ginti', title:'गिनती · संख्या', badge:'🧪 Counting sandbox', rule:{cls:[-2, 8], subj:['Hindi', 'Sanskrit'], re:/गिनती|संख्या/},
  intro:'जोड़ो, गिनो और बोलो!',
  build(el, L){
    const sk = L.subject === 'Sanskrit';
    const HW = ['शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस'], SW = ['शून्यम्', 'एकम्', 'द्वे', 'त्रीणि', 'चत्वारि', 'पञ्च', 'षट्', 'सप्त', 'अष्ट', 'नव', 'दश'], DG = '०१२३४५६७८९';
    let n = 3, emo = '🥭';
    const big = L.add('<div class="bigbox"></div>'), tray = L.add('<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;min-height:60px;font-size:40px"></div>'), row = L.add('<div class="row" style="justify-content:center"></div>');
    const dv = k => String(k).split('').map(d => DG[d]).join('');
    const draw = pop => { big.innerHTML = `${dv(n)} <small style="font-size:30px;color:var(--mut)">(${n})</small><div style="font-size:30px">${(sk ? SW : HW)[n]}</div>`; tray.innerHTML = Array.from({length:n}, (_, i) => `<span style="${i === n - 1 && pop ? 'animation:flyin .4s both' : ''}">${emo}</span>`).join(''); };
    L.btn(row, '➖', () => { if (n > 0){ n--; draw(); L.speak((sk ? SW : HW)[n]); } });
    L.btn(row, '➕ एक और', () => { if (n < 10){ n++; draw(true); L.speak((sk ? SW : HW)[n]); } }, 'pri');
    L.seg(L.add('<div></div>'), [['🥭', '🥭'], ['🪔', '🪔'], ['🐘', '🐘'], ['🌸', '🌸']], '🥭', v => { emo = v; draw(); });
    draw();
  }});

/* =====================================================================
   PRE-PRIMARY & PRIMARY EVS
   ===================================================================== */
LAB.sim({id:'colours', title:'Mix the colours', badge:'🧪 Colour lab', rule:{cls:[-2, 2], subj:['EVS', 'English'], re:/Colours|Colors/},
  intro:'Pick two paints and mix them. Red and yellow make orange!',
  build(el, L){
    const P = {red:['🔴', '#EF4444'], yellow:['🟡', '#FACC15'], blue:['🔵', '#3B82F6'], white:['⚪', '#FFFFFF'], black:['⚫', '#111827']};
    const MIX = {'red+yellow':['orange', '#F97316', '🍊 🥕'], 'blue+yellow':['green', '#22C55E', '🌿 🐸'], 'blue+red':['purple', '#8B5CF6', '🍇 🍆'], 'red+white':['pink', '#F9A8D4', '🌸 🦩'], 'black+white':['grey', '#9CA3AF', '🐘 🐭'], 'blue+white':['light blue', '#93C5FD', '🩵 ☁️'], 'white+yellow':['cream', '#FEF3C7', '🍦'], 'black+red':['dark red', '#7F1D1D', '🍒'], 'black+blue':['navy blue', '#1E3A8A', '🌌'], 'black+yellow':['olive', '#65A30D', '🫒']};
    let sel = [];
    const pane = L.add('<div class="grid-btns"></div>'), cv = L.canvas(300, 160), out = L.out(); out.style.textAlign = 'center';
    Object.entries(P).forEach(([k, v]) => L.btn(pane, v[0], () => { sel.push(k); sel = sel.slice(-2); draw(); L.speak(k); }));
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      sel.forEach((k, i) => D.circle(ctx, 60 + i * 90, 80, 34, P[k][1], '#334155', 2));
      if (sel.length === 2){ D.text(ctx, '+', 105, 80, {size:30}); D.text(ctx, '=', 195, 80, {size:30}); const key = sel.slice().sort().join('+'), m = sel[0] === sel[1] ? [sel[0], P[sel[0]][1], ''] : MIX[key];
        if (m){ D.circle(ctx, 250, 80, 40, m[1], '#334155', 2); out.innerHTML = `<span class="big">${m[0]}</span><div style="font-size:30px">${m[2]}</div>`; L.speak(`${sel[0]} and ${sel[1]} make ${m[0]}`); } }
      else out.innerHTML = 'Tap two colours';
    }
    draw();
  }});

const ANIMALS = [['🐄', 'Cow', 'moo'], ['🐕', 'Dog', 'woof woof'], ['🐈', 'Cat', 'meow'], ['🦆', 'Duck', 'quack quack'], ['🦁', 'Lion', 'roar'], ['🐑', 'Sheep', 'baa baa'], ['🐎', 'Horse', 'neigh'], ['🐓', 'Rooster', 'cock-a-doodle-doo'], ['🐸', 'Frog', 'croak'], ['🐘', 'Elephant', 'trumpet'], ['🦉', 'Owl', 'hoot hoot'], ['🐍', 'Snake', 'hiss']];
const BIRDS = [['🦜', 'Parrot', 'Curved beak cracks nuts and fruits'], ['🦚', 'Peacock', 'Our national bird; the male has a colourful tail'], ['🦉', 'Owl', 'Sees well at night; turns its head a long way'], ['🐦‍⬛', 'Crow', 'Clever; eats almost anything — a natural cleaner'], ['🦅', 'Eagle', 'Sharp eyes and hooked beak to catch prey'], ['🦆', 'Duck', 'Webbed feet for swimming; flat beak strains food'], ['🐦', 'Woodpecker', 'Strong chisel beak drills holes in tree bark'], ['🕊️', 'Pigeon', 'Finds its way home over long distances']];
LAB.sim({id:'sounds', title:'Tap & listen', badge:'🔊 Sound board', rule:{cls:[-2, 5], subj:['EVS'], re:/Animals and Their Sounds|Birds|Animals Around Us/},
  intro:'Tap an animal to hear what sound it makes, or what is special about it.',
  build(el, L, ch){
    const birds = /Birds/.test(ch.chapter), list = birds ? BIRDS : ANIMALS;
    const pane = L.add('<div class="grid-btns" style="grid-template-columns:repeat(auto-fill,minmax(70px,1fr))"></div>'), out = L.out(); out.style.textAlign = 'center';
    list.forEach(a => L.btn(pane, `<span style="font-size:36px">${a[0]}</span><br><small>${a[1]}</small>`, () => { out.innerHTML = `<div style="font-size:70px;animation:wiggle .5s 2">${a[0]}</div><span class="big">${a[1]}</span><br>${birds ? a[2] : `says “<b>${a[2]}</b>”`}`; L.speak(birds ? `${a[1]}. ${a[2]}` : `The ${a[1].toLowerCase()} says ${a[2]}`); }));
    out.innerHTML = 'Tap an animal 👆';
  }});

LAB.sim({id:'body', title:'Touch and tell: my body', badge:'🧪 Body explorer', rule:{cls:[-2, 1], subj:['EVS'], re:/My Body|Body Parts|Sense Organs/},
  intro:'Tap a part of the body to hear its name and what it helps us do.',
  build(el, L){
    const P = [['Hair', 160, 28, 'keeps the head warm'], ['Eyes', 160, 62, 'help us see 👀'], ['Ears', 120, 68, 'help us hear 👂'], ['Nose', 160, 78, 'helps us smell 👃'], ['Mouth', 160, 96, 'helps us eat and talk 👄'], ['Neck', 160, 122, 'holds up the head'], ['Hands', 70, 190, 'help us hold and touch ✋'], ['Tummy', 160, 180, 'where food goes 🍽️'], ['Knees', 140, 270, 'help our legs bend'], ['Feet', 190, 318, 'help us stand and walk 🦶']];
    const cv = L.canvas(320, 340), out = L.out(); out.style.textAlign = 'center'; let sel = null;
    cv.drag((x, y) => { const k = P.reduce((b, p) => Math.hypot(p[1] - x, p[2] - y) < Math.hypot(b[1] - x, b[2] - y) ? p : b); sel = k; draw(); out.innerHTML = `<span class="big">${k[0]}</span><br>My ${k[0].toLowerCase()} ${k[3]}`; L.speak(`These are my ${k[0].toLowerCase()}. They ${k[3].replace(/[^\w\s]/g, '')}`); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#FFF7ED'); const skin = '#FCD9B8';
      D.circle(ctx, 160, 72, 46, skin, '#92400E', 2); ctx.fillStyle = '#3F2A1D'; ctx.beginPath(); ctx.arc(160, 62, 48, Math.PI, TAU); ctx.fill();
      D.circle(ctx, 115, 72, 9, skin, '#92400E', 1.5); D.circle(ctx, 205, 72, 9, skin, '#92400E', 1.5); D.circle(ctx, 144, 66, 5, '#1E293B'); D.circle(ctx, 176, 66, 5, '#1E293B'); D.line(ctx, [[160, 72], [156, 84], [162, 84]], '#92400E', 2); ctx.strokeStyle = '#B91C1C'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(160, 94, 10, .2, Math.PI - .2); ctx.stroke();
      D.rrect(ctx, 150, 116, 20, 14, 4, skin); D.rrect(ctx, 115, 128, 90, 100, 18, '#60A5FA', '#1D4ED8', 2);
      D.line(ctx, [[118, 140], [72, 200]], skin, 16); D.line(ctx, [[202, 140], [248, 200]], skin, 16); D.circle(ctx, 70, 204, 11, skin); D.circle(ctx, 250, 204, 11, skin);
      ctx.fillStyle = '#1E3A8A'; ctx.fillRect(120, 222, 80, 30); D.line(ctx, [[140, 250], [140, 310]], skin, 18); D.line(ctx, [[180, 250], [180, 310]], skin, 18); D.rrect(ctx, 122, 308, 32, 16, 8, '#B91C1C'); D.rrect(ctx, 166, 308, 32, 16, 8, '#B91C1C');
      P.forEach(p => D.circle(ctx, p[1], p[2], sel === p ? 13 : 6, sel === p ? '#FACC1599' : '#FACC1566', sel === p ? '#CA8A04' : null, 2));
    }
    draw(); out.innerHTML = 'Tap a yellow dot 👆';
  }});

LAB.sim({id:'transport', title:'Land, water & air', badge:'🎞️ Moving scene', rule:{cls:[-2, 3], subj:['EVS'], re:/Transport|Travel/},
  intro:'Some vehicles move on land, some on water and some in the air. Tap one to hear its name.',
  build(el, L){
    const V = [['✈️', 'Aeroplane', 'air', 40, 60], ['🚁', 'Helicopter', 'air', 50, 30], ['🎈', 'Hot-air balloon', 'air', 15, 50], ['🚌', 'Bus', 'land', 45, 160], ['🚗', 'Car', 'land', 60, 160], ['🚲', 'Bicycle', 'land', 25, 160], ['🚂', 'Train', 'land', 55, 125], ['🚢', 'Ship', 'water', 20, 215], ['⛵', 'Sailboat', 'water', 30, 215], ['🛶', 'Canoe', 'water', 15, 215]];
    const cv = L.canvas(360, 240), out = L.out(); out.style.textAlign = 'center';
    const pos = V.map((v, i) => [(i * 97) % 360, v[4]]);
    cv.drag((x, y) => { let best = -1, bd = 40; pos.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd){ bd = d; best = i; } }); if (best >= 0){ const v = V[best]; out.innerHTML = `<span style="font-size:40px">${v[0]}</span> <span class="big">${v[1]}</span><br>${{air:'✈️ Air transport', land:'🛣️ Land transport', water:'🌊 Water transport'}[v[2]]}`; L.speak(`${v[1]}. It goes by ${v[2]}.`); } });
    L.loop(dt => {
      const ctx = cv.ctx; ctx.fillStyle = '#BAE6FD'; ctx.fillRect(0, 0, 360, 100); ctx.fillStyle = '#86EFAC'; ctx.fillRect(0, 100, 360, 40); ctx.fillStyle = '#94A3B8'; ctx.fillRect(0, 140, 360, 40); ctx.fillStyle = '#3B82F6'; ctx.fillRect(0, 180, 360, 60);
      for (let x = 0; x < 360; x += 30){ ctx.fillStyle = '#fff'; ctx.fillRect(x, 159, 16, 3); } D.line(ctx, [[0, 128], [360, 128]], '#78350F', 2); D.line(ctx, [[0, 134], [360, 134]], '#78350F', 2);
      D.text(ctx, '☁️', 300, 20, {size:24}); D.text(ctx, 'AIR', 330, 90, {size:11, color:'#0369A1'}); D.text(ctx, 'LAND', 330, 175, {size:11, color:'#fff'}); D.text(ctx, 'WATER', 325, 232, {size:11, color:'#fff'});
      V.forEach((v, i) => { pos[i][0] = (pos[i][0] + v[3] * dt) % 380; D.text(ctx, v[0], pos[i][0] - 10, v[4], {size:26}); });
    });
    out.innerHTML = 'Tap a moving vehicle 👆';
  }});

LAB.sim({id:'family', title:'My family tree', badge:'🌳 Tree diagram', rule:{cls:[0, 6], subj:['EVS', 'Social Science'], re:/Family/},
  intro:'Tap anyone in the family tree to learn how they are related to you.',
  build(el, L){
    const N = [['👴', 'Dadaji', 'Grandfather (father’s father) · दादाजी', 60, 30], ['👵', 'Dadiji', 'Grandmother (father’s mother) · दादीजी', 130, 30], ['👴🏽', 'Nanaji', 'Grandfather (mother’s father) · नानाजी', 230, 30], ['👵🏽', 'Naniji', 'Grandmother (mother’s mother) · नानीजी', 300, 30],
      ['👨', 'Papa', 'Father · पिताजी', 120, 120], ['👨‍🦱', 'Chachaji', 'Uncle (father’s younger brother) · चाचाजी', 40, 120], ['👩', 'Mummy', 'Mother · माँ', 240, 120], ['👨🏽', 'Mamaji', 'Uncle (mother’s brother) · मामाजी', 320, 120],
      ['🧒', 'Me', 'That’s you! 😊', 180, 220], ['👦', 'Brother', 'Brother · भाई', 120, 220], ['👧', 'Sister', 'Sister · बहन', 240, 220], ['🧑', 'Cousin', 'Chachaji’s child — your cousin · चचेरा भाई/बहन', 40, 220]];
    const E = [[0, 4], [1, 4], [0, 5], [1, 5], [2, 6], [3, 6], [2, 7], [3, 7], [4, 8], [6, 8], [4, 9], [6, 9], [4, 10], [6, 10], [5, 11]];
    const cv = L.canvas(360, 270), out = L.out(); out.style.textAlign = 'center'; let sel = 8;
    cv.drag((x, y) => { const k = N.findIndex(n => Math.hypot(n[3] - x, n[4] - y) < 28); if (k >= 0){ sel = k; draw(); L.speak(N[k][1] + '. ' + N[k][2].split('·')[0]); } });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#F0FDF4');
      E.forEach(([a, b]) => D.line(ctx, [[N[a][3], N[a][4] + 18], [N[a][3], (N[a][4] + N[b][4]) / 2 + 10], [N[b][3], (N[a][4] + N[b][4]) / 2 + 10], [N[b][3], N[b][4] - 20]], '#86EFAC', 2));
      N.forEach((n, i) => { D.circle(ctx, n[3], n[4], 22, i === sel ? '#FACC15' : '#fff', '#16A34A', 2); D.text(ctx, n[0], n[3], n[4], {size:22}); D.text(ctx, n[1], n[3], n[4] + 32, {size:10}); });
      out.innerHTML = `<span class="big">${N[sel][0]} ${N[sel][1]}</span><br>${N[sel][2]}`;
    }
    draw();
  }});

LAB.sim({id:'senses', title:'Animal super senses', badge:'📊 Compare chart', rule:{cls:[4, 6], subj:['EVS', 'Science'], re:/Super Senses|Senses/},
  intro:'Many animals can hear, see or smell far better than us. Compare them with humans.',
  build(el, L){
    const S = {hear:['👂 Highest sound heard (kHz)', [['🧑 Human', 20], ['🐕 Dog', 45], ['🐈 Cat', 64], ['🦇 Bat', 110], ['🐬 Dolphin', 150]], 'Bats and dolphins use echoes of very high sounds to "see" (echolocation).'], see:['👁️ How far it sees clearly (× human)', [['🧑 Human', 1], ['🐈 Cat (at night)', 6], ['🦉 Owl (at night)', 10], ['🦅 Eagle', 4]], 'Eagles spot a rabbit from very high up; owls see in very dim light.'], smell:['👃 Smell sensors (millions)', [['🧑 Human', 6], ['🐈 Cat', 200], ['🐕 Dog', 300], ['🐻 Bear', 1000]], 'Dogs help police find things by smell. Bears smell food from far away.']};
    let k = 'hear';
    const cv = L.canvas(340, 220), out = L.out();
    L.seg(L.add('<div></div>'), [['hear', '👂 Hearing'], ['see', '👁️ Sight'], ['smell', '👃 Smell']], 'hear', v => { k = v; draw(); });
    function draw(){
      const [t, rows, note] = S[k], ctx = cv.ctx; D.clear(cv, '#fff'); const mx = Math.max(...rows.map(r => r[1]));
      D.text(ctx, t, 170, 14, {size:12}); rows.forEach((r, i) => { const y = 36 + i * 36, w = r[1] / mx * 210; D.text(ctx, r[0], 104, y + 12, {size:12, align:'right'}); D.rrect(ctx, 110, y, Math.max(4, w), 24, 6, i ? L.css() : '#94A3B8'); D.text(ctx, String(r[1]), 116 + w, y + 12, {size:11, align:'left'}); });
      out.innerHTML = note;
    }
  }});

[
  {id:'butterfly', title:'Life cycle of a butterfly', rule:{cls:[0, 5], subj:['EVS', 'Science'], re:/Young Ones|Life Cycle|Insects/}, tok:'✨', loop:true, n:[['🥚', 'Egg', 170, 40, 'The butterfly lays tiny eggs on a leaf.'], ['🐛', 'Caterpillar', 290, 140, 'It hatches and eats leaves all day, growing bigger.'], ['🫘', 'Pupa', 170, 250, 'It makes a hard case (chrysalis) and changes inside.'], ['🦋', 'Butterfly', 50, 140, 'A beautiful butterfly comes out!']]},
  {id:'frogcycle', title:'Life cycle of a frog', rule:{cls:[1, 5], subj:['EVS'], re:/Young Ones|Life Cycle|Water and Its Uses/}, tok:'💧', loop:true, n:[['⚪', 'Eggs (frogspawn)', 170, 40, 'Frogs lay jelly-covered eggs in water.'], ['〰️', 'Tadpole', 290, 140, 'A tadpole hatches; it breathes with gills and has a tail.'], ['🐸', 'Froglet', 170, 250, 'Legs grow, the tail shrinks, lungs develop.'], ['🐸', 'Frog', 50, 140, 'A grown frog lives on land and in water.']]},
  {id:'roti', title:'From wheat to roti', rule:{cls:[1, 5], subj:['EVS'], re:/Food We Eat|Food and Cooking|Farm/}, tok:'🌾', loop:false, n:[['👨‍🌾', 'Farmer sows seeds', 60, 50, 'In winter the farmer sows wheat seeds.'], ['🌾', 'Wheat grows', 175, 50, 'Water, sunshine and care make it grow.'], ['🚜', 'Harvest', 290, 140, 'Ripe golden wheat is cut and grains separated.'], ['🏭', 'Flour mill', 230, 250, 'Grains are ground into atta (flour).'], ['🫓', 'Knead & roll', 110, 250, 'Atta is mixed with water and rolled.'], ['🍽️', 'Hot roti!', 60, 140, 'Cooked on a tawa. Thank the farmer!']]},
  {id:'roadsafe', title:'Crossing the road safely', rule:{cls:[0, 5], subj:['EVS'], re:/Safety/}, tok:'🧒', loop:false, n:[['🛑', 'Stop at the edge', 60, 50, 'Stand on the footpath, away from the road.'], ['🚦', 'Check the signal', 175, 50, 'Red man = wait. Green man = you may cross.'], ['👀', 'Look right, left, right', 290, 140, 'Make sure no vehicle is coming.'], ['🦓', 'Use the zebra crossing', 230, 250, 'Walk, do not run. Hold an adult’s hand.'], ['✅', 'Reached safely', 110, 250, 'Never play on the road!']]}
].forEach(LAB.journey);

/* =====================================================================
   HISTORY: zoomable timeline explorer (India + World)
   ===================================================================== */
const EV = [
  [-3200, 'W', 'Writing begins in Mesopotamia (cuneiform)'], [-2600, 'I', 'Harappan cities flourish (c. 2600–1900 BCE)'], [-2560, 'W', 'Great Pyramid of Giza built (c.)'], [-1500, 'I', 'Vedic age begins (c.)'], [-500, 'I', 'Buddha and Mahavira teach (c. 5th century BCE)'],
  [-326, 'I', 'Alexander reaches the Indus'], [-321, 'I', 'Chandragupta Maurya founds the Mauryan Empire (c.)'], [-261, 'I', 'Kalinga War — Ashoka turns to dhamma (c.)'], [-27, 'W', 'Roman Empire begins under Augustus'], [78, 'I', 'Saka era begins'],
  [320, 'I', 'Gupta Empire founded (c.)'], [476, 'W', 'Western Roman Empire falls'], [499, 'I', 'Aryabhata writes the Aryabhatiya'], [606, 'I', 'Harshavardhana’s reign begins'], [1010, 'I', 'Rajaraja Chola completes the Brihadeeswara temple'],
  [1192, 'I', 'Second Battle of Tarain'], [1206, 'I', 'Delhi Sultanate begins (Qutbuddin Aibak)'], [1206, 'W', 'Genghis Khan unites the Mongols'], [1336, 'I', 'Vijayanagara Empire founded'], [1440, 'W', 'Gutenberg’s printing press (c.)'],
  [1492, 'W', 'Columbus reaches the Americas'], [1498, 'I', 'Vasco da Gama reaches Calicut'], [1517, 'W', 'Protestant Reformation begins'], [1526, 'I', 'First Battle of Panipat — Babur founds the Mughal Empire'], [1556, 'I', 'Akbar becomes emperor'],
  [1600, 'I', 'East India Company founded'], [1632, 'I', 'Taj Mahal construction begins'], [1674, 'I', 'Shivaji crowned Chhatrapati'], [1707, 'I', 'Aurangzeb dies; Mughal power declines'], [1757, 'I', 'Battle of Plassey'],
  [1760, 'W', 'Industrial Revolution begins in Britain (c.)'], [1764, 'I', 'Battle of Buxar'], [1776, 'W', 'American Declaration of Independence'], [1789, 'W', 'French Revolution'], [1848, 'W', 'Revolutions across Europe'],
  [1857, 'I', 'Revolt of 1857'], [1858, 'I', 'British Crown takes direct control'], [1871, 'W', 'Unification of Germany'], [1885, 'I', 'Indian National Congress founded'], [1905, 'I', 'Partition of Bengal; Swadeshi movement'],
  [1914, 'W', 'World War I begins'], [1915, 'I', 'Gandhi returns from South Africa'], [1917, 'I', 'Champaran Satyagraha'], [1917, 'W', 'Russian Revolution'], [1919, 'I', 'Jallianwala Bagh massacre'],
  [1920, 'I', 'Non-Cooperation Movement'], [1929, 'W', 'Great Depression begins'], [1930, 'I', 'Dandi March — Salt Satyagraha'], [1939, 'W', 'World War II begins'], [1942, 'I', 'Quit India Movement'],
  [1945, 'W', 'United Nations founded'], [1947, 'I', 'Independence and Partition'], [1947, 'W', 'Cold War begins'], [1950, 'I', 'Constitution comes into force (26 January)'], [1951, 'I', 'First general election begins; First Five-Year Plan'],
  [1956, 'I', 'States reorganised on linguistic lines'], [1961, 'W', 'Non-Aligned Movement founded (Belgrade)'], [1962, 'I', 'India–China war'], [1966, 'I', 'Green Revolution begins (c.)'], [1971, 'I', 'Bangladesh Liberation War'],
  [1974, 'I', 'Pokhran-I nuclear test'], [1975, 'I', 'Emergency declared (June 1975 – March 1977)'], [1977, 'I', 'Janata Party forms first non-Congress government'], [1985, 'W', 'SAARC founded'], [1989, 'W', 'Berlin Wall falls'],
  [1991, 'I', 'Economic reforms: liberalisation, privatisation, globalisation'], [1991, 'W', 'Soviet Union dissolves — end of bipolarity'], [1992, 'I', '73rd & 74th Amendments: Panchayats and municipalities'], [1995, 'W', 'World Trade Organization set up'], [1998, 'I', 'Pokhran-II nuclear tests'],
  [2005, 'I', 'Right to Information Act'], [2017, 'I', 'Goods and Services Tax (GST) introduced'], [2023, 'I', 'Chandrayaan-3 lands near the Moon’s south pole']
];
const ERAS = {anc:['🏺 Ancient', -3500, 700], med:['🏰 Medieval', 600, 1760], mod:['⚙️ Modern', 1740, 1955], now:['🇮🇳 Since 1947', 1945, 2026], all:['🌍 All time', -3500, 2026]};
const eraOf = n => /Harappa|Bricks|Civilisation|Civilization|Early Humans|Vedic|Beginnings|Kings, Farmers|Thinkers|Gupta|Rise of Empires|Writing and City|Three Continents|New Beginnings|Cultural Roots|Timeline and Sources|Kinship/.test(n) ? 'anc' : /Medieval|Sultan|Mughal|Vijayanagara|Bhakti|Travellers|Turning Tides|Marathas|Resistance|Reorganisation|Nomadic|Three Orders|6th to 10th|13th to 17th|Peasants|1000 CE|Changing Cultural|Architecture/.test(n) ? 'med' : /Bipolarity|One-Party|Planned Development|Crisis|Regional|Recent|Nation Building|External Relations|Congress System|Centres of Power|South Asia|International Organisations|Security|Political Map/.test(n) ? 'now' : 'mod';
LAB.sim({id:'timeline', title:'Time travel explorer', badge:'🕰️ Zoomable timeline', rule:{cls:[6, 12], subj:['History', 'Social Science', 'Political Science'], re:/Harappa|Bricks|Civilisation|Civilization|Early Humans|Vedic|Kings, Farmers|Thinkers|Gupta|Empires|Writing and City|Three Continents|New Beginnings|Cultural Roots|Timeline and Sources|Kinship|Medieval|Sultan|Mughal|Vijayanagara|Bhakti|Travellers|Turning Tides|Marathas|Resistance|Reorganisation|Nomadic|Three Orders|Centuries|Peasants|1000 CE|Changing Cultural|Architecture|Colonial|Rebels|Gandhi|Nationalism|Independence|Industrialisation|Print Culture|Global World|Framing|Modernisation|Indigenous|Countryside|Bipolarity|One-Party|Planned Development|Crisis|Regional Aspirations|Recent Developments|Nation Building|External Relations|Congress System|Centres of Power|Political Map|Long Road/},
  intro:'Drag the timeline to travel through time. India is on top, the rest of the world below. Tap a dot to read what happened.',
  build(el, L, ch){
    let era = eraOf(ch.chapter), a = ERAS[era][1], b = ERAS[era][2], sel = null;
    const cv = L.canvas(380, 230), out = L.out();
    L.seg(L.add('<div></div>'), Object.entries(ERAS).map(([k, v]) => [k, v[0]]), era, v => { era = v; [a, b] = [ERAS[v][1], ERAS[v][2]]; sel = null; draw(); });
    const X = y => 15 + (y - a) / (b - a) * 350, Y = (y) => y < 0 ? `${-y} BCE` : y < 1000 ? `${y} CE` : String(y);
    let lx = null, moved = 0;
    cv.drag((x) => { lx = x; moved = 0; }, (x) => { const dy = (x - lx) / 350 * (b - a); a -= dy; b -= dy; lx = x; moved += 1; draw(); }, (x, y) => { if (moved > 2) return; let best = null, bd = 16; EV.forEach(e => { const ex = X(e[0]), ey = e[1] === 'I' ? 80 : 160, d = Math.hypot(ex - x, ey - y); if (d < bd){ bd = d; best = e; } }); if (best){ sel = best; draw(); L.speak(`${Y(best[0])}. ${best[2]}`); } });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#FFFBEB');
      D.rrect(ctx, 0, 50, 380, 60, 0, '#FEF3C7'); D.rrect(ctx, 0, 130, 380, 60, 0, '#E0F2FE');
      D.text(ctx, '🇮🇳 India', 8, 58, {size:11, align:'left', color:'#92400E'}); D.text(ctx, '🌍 World', 8, 138, {size:11, align:'left', color:'#075985'});
      D.line(ctx, [[0, 120], [380, 120]], '#334155', 2);
      const span = b - a, st = span > 3000 ? 500 : span > 1200 ? 200 : span > 400 ? 50 : span > 120 ? 20 : 10;
      for (let y = Math.ceil(a / st) * st; y <= b; y += st){ const x = X(y); D.line(ctx, [[x, 114], [x, 126]], '#334155', 1.5); D.text(ctx, Y(y), x, 205, {size:9, color:'#64748B'}); }
      const vis = EV.filter(e => e[0] >= a - 5 && e[0] <= b + 5);
      vis.forEach((e, k) => { const x = X(e[0]), y = e[1] === 'I' ? 80 : 160, on = sel === e; D.line(ctx, [[x, y], [x, 120]], '#CBD5E1', 1); D.circle(ctx, x, y, on ? 9 : 6, on ? '#DC2626' : e[1] === 'I' ? '#F59E0B' : '#0EA5E9', '#fff', 2); if (vis.length < 14) D.text(ctx, String(Y(e[0])), x, y + (e[1] === 'I' ? -14 : 16), {size:9, color:'#475569'}); });
      out.innerHTML = sel ? `<span class="big">${Y(sel[0])}</span> · ${sel[1] === 'I' ? '🇮🇳' : '🌍'} <b>${sel[2]}</b>` : `<small>Showing ${Y(Math.round(a))} → ${Y(Math.round(b))} · ${vis.length} events · 👆 tap a dot · drag to move · c. = approximately</small>`;
    }
    draw();
  }});

/* =====================================================================
   CIVICS: who governs at each level + checks and balances
   ===================================================================== */
const GOV = {
  Union:{Legislature:'Parliament = President + Lok Sabha (elected, 543 seats) + Rajya Sabha (elected by state legislatures). Makes laws for the whole country.', Executive:'President (head of state) · Prime Minister & Council of Ministers (real power) · civil servants carry out laws.', Judiciary:'Supreme Court in New Delhi — highest court; protects Fundamental Rights; can strike down unconstitutional laws (judicial review).'},
  State:{Legislature:'Vidhan Sabha (Legislative Assembly) — and in some states a Vidhan Parishad. Makes laws on the State List.', Executive:'Governor (head) · Chief Minister & Council of Ministers run the state.', Judiciary:'High Court for the state; district courts under it.'},
  Local:{Legislature:'Gram Sabha & Gram Panchayat (villages) · Municipal Council / Corporation (towns & cities) — 73rd & 74th Amendments, 1992.', Executive:'Sarpanch / Panchayat Secretary · Mayor & Municipal Commissioner.', Judiciary:'District & subordinate courts; Lok Adalats for quick, friendly settlement.'}
};
LAB.sim({id:'govmap', title:'Who does what in government?', badge:'🧭 Interactive organ chart', rule:{cls:[6, 12], subj:['Social Science', 'Political Science'], re:/Constitution|Judiciary|Federalism|Local Government|Power Sharing|Rights|Citizenship|Governance|Grassroots|Rulers to the Ruled|Executive|Living Document|State, the Government|Political Theory/},
  intro:'Government has three organs: the legislature makes laws, the executive runs them, and the judiciary interprets them. Each works at the union, state and local level and keeps a check on the others.',
  build(el, L){
    let sel = ['Union', 'Legislature'], checks = false;
    const grid = L.add('<div style="display:grid;grid-template-columns:auto 1fr 1fr 1fr;gap:4px;font-size:13px"></div>'), out = L.out(), row = L.add('<div class="row"></div>');
    L.btn(row, '⚖️ Show checks & balances', () => { checks = !checks; draw(); }, 'pri');
    const ICON = {Legislature:'📜', Executive:'🏛️', Judiciary:'⚖️'};
    function draw(){
      grid.innerHTML = '<div></div>' + Object.keys(ICON).map(o => `<b style="text-align:center">${ICON[o]} ${o}</b>`).join('') + Object.keys(GOV).map(lv => `<b style="align-self:center">${lv}</b>` + Object.keys(ICON).map(o => `<button data-l="${lv}" data-o="${o}" class="sbtn ${sel[0] === lv && sel[1] === o ? 'pri' : ''}" style="font-size:12px;padding:8px 4px">${GOV[lv][o].split(/[—(·.=]/)[0].trim().slice(0, 30)}</button>`).join('')).join('');
      grid.querySelectorAll('button').forEach(b => b.onclick = () => { sel = [b.dataset.l, b.dataset.o]; draw(); L.speak(`${sel[0]} ${sel[1]}. ${GOV[sel[0]][sel[1]]}`); });
      out.innerHTML = checks ? `<b>Checks & balances</b><br>📜→🏛️ Legislature questions ministers, passes the budget, can remove the government by a no-confidence motion.<br>🏛️→📜 Executive proposes most bills; the President can return a bill once.<br>⚖️→📜🏛️ Courts can cancel unconstitutional laws and actions (judicial review).<br>📜→⚖️ Parliament can remove judges by impeachment; judges are independent otherwise.` : `<b>${sel[0]} · ${ICON[sel[1]]} ${sel[1]}</b><br>${GOV[sel[0]][sel[1]]}<br><small>Federalism divides power between Union and States (Union, State and Concurrent Lists). Separation of powers divides it among the three organs.</small>`;
    }
    draw();
  }});

/* =====================================================================
   🌳 DECISION TREES: classification keys & choosers
   ===================================================================== */
LAB.decide = T => LAB.sim({id:T.id, title:T.title, badge:'🌳 Decision tree', rule:T.rule, intro:T.intro,
  build(el, L){
    let path = ['root'], run = 0;
    const cv = L.canvas(360, 260), card = L.add('<div class="wm"><div class="wm-out" style="color:inherit;font-size:22px"></div><div class="row" style="justify-content:center"></div></div>'), out = L.out();
    if (T.examples) { const ex = L.add('<div style="display:flex;flex-wrap:wrap;gap:6px"></div>'); T.examples.forEach(([e, n, ans]) => L.btn(ex, `${e} ${n}`, async () => { const my = ++run; path = ['root']; draw(); for (const a of ans){ await new Promise(r => setTimeout(r, 650)); if (my !== run) return; const nd = T.n[path[path.length - 1]]; if (!nd || !nd.q) break; path.push(a ? nd.y : nd.n); draw(); } if (my === run) L.speak(`${n}: ${T.n[path[path.length - 1]].r}`); })); }
    L.btn(L.add('<div class="row"></div>'), '↺ Start again', () => { run++; path = ['root']; draw(); });
    const layout = {}, leaves = Object.values(T.n).filter(v => !v.q).length; let li = 0;
    (function lay(id, depth){ const nd = T.n[id]; if (!nd.q){ layout[id] = [(li++ + .5) * 360 / leaves, 20 + depth * 42]; return layout[id][0]; } const x = (lay(nd.y, depth + 1) + lay(nd.n, depth + 1)) / 2; layout[id] = [x, 20 + depth * 42]; return x; })('root', 0);
    function draw(){
      const id = path[path.length - 1], nd = T.n[id], ctx = cv.ctx; D.clear(cv, '#fff');
      Object.entries(T.n).forEach(([k, v]) => { if (v.q) [v.y, v.n].forEach((c, j) => { const on = path.includes(k) && path.includes(c); D.line(ctx, [layout[k], layout[c]], on ? L.css() : '#E2E8F0', on ? 3.5 : 1.5); }); });
      Object.entries(T.n).forEach(([k, v]) => { const on = path.includes(k), [x, y] = layout[k]; if (v.q) D.circle(ctx, x, y, on ? 9 : 6, on ? L.css() : '#CBD5E1'); else { D.circle(ctx, x, y, on ? 15 : 11, on ? '#FEF3C7' : '#F8FAFC', on ? '#CA8A04' : '#E2E8F0', 2); D.text(ctx, v.e, x, y + 1, {size:on ? 16 : 12}); } });
      const q = card.querySelector('.wm-out'), bt = card.querySelector('.row');
      if (nd.q){ q.innerHTML = nd.q; bt.innerHTML = ''; [['y', '✅ Yes'], ['n', '❌ No']].forEach(([c, lbl]) => { const b = document.createElement('button'); b.className = 'sbtn ' + (c === 'y' ? 'pri' : ''); b.textContent = lbl; b.onclick = () => { run++; const cur = T.n[path[path.length - 1]]; if (cur && cur.q){ path.push(cur[c]); draw(); } }; bt.appendChild(b); }); out.innerHTML = `<small>Step ${path.length} · answer each question to walk down the tree.</small>`; L.speak(nd.q.replace(/<[^>]+>/g, '')); }
      else { q.innerHTML = `${nd.e} <b>${nd.r}</b>`; bt.innerHTML = ''; out.innerHTML = `${nd.note || ''}`; }
    }
    draw();
  }});
LAB.decide({id:'d-animals', title:'Animal classification key', rule:{cls:[6, 11], subj:['Science', 'Biology'], re:/Living Creatures|Diversity|Classification|Animal Kingdom|Living World/},
  intro:'Answer yes or no questions to find the group an animal belongs to. Scientists use keys like this to classify living things.',
  examples:[['🦋', 'Butterfly', [0, 1, 1]], ['🕷️', 'Spider', [0, 1, 0]], ['🐌', 'Snail', [0, 0, 1]], ['🦅', 'Eagle', [1, 1]], ['🐄', 'Cow', [1, 0, 1]], ['🐟', 'Fish', [1, 0, 0, 1]], ['🐸', 'Frog', [1, 0, 0, 0, 1]], ['🐍', 'Snake', [1, 0, 0, 0, 0]]],
  n:{root:{q:'Does it have a backbone?', y:'v1', n:'i1'}, i1:{q:'Does it have jointed legs?', y:'i2', n:'i3'}, i2:{q:'Does it have 6 legs?', y:'insect', n:'arach'}, i3:{q:'Soft body, often with a shell?', y:'mollusc', n:'worm'},
     insect:{e:'🦋', r:'Insect (Arthropoda)', note:'6 legs, 3 body parts, often wings — bees, ants, butterflies.'}, arach:{e:'🕷️', r:'Arachnid / other arthropod', note:'Spiders and scorpions have 8 legs; crabs and centipedes are arthropods too.'}, mollusc:{e:'🐌', r:'Mollusc', note:'Snails, octopus, oysters — soft body, many with shells.'}, worm:{e:'🪱', r:'Worm (e.g. Annelida)', note:'Earthworms have segmented bodies. Flatworms and roundworms are other groups.'},
     v1:{q:'Does it have feathers?', y:'bird', n:'v2'}, v2:{q:'Does it have fur or hair and feed milk to its young?', y:'mammal', n:'v3'}, v3:{q:'Does it live in water and breathe with gills, with fins?', y:'fish', n:'v4'}, v4:{q:'Moist skin, young live in water, adults on land too?', y:'amph', n:'rept'},
     bird:{e:'🦅', r:'Bird (Aves)', note:'Feathers, beak, lay eggs, warm-blooded.'}, mammal:{e:'🐄', r:'Mammal', note:'Hair, mammary glands, mostly give birth to young, warm-blooded.'}, fish:{e:'🐟', r:'Fish (Pisces)', note:'Gills, fins, scales, cold-blooded.'}, amph:{e:'🐸', r:'Amphibian', note:'Frogs and toads — life in water and on land.'}, rept:{e:'🐍', r:'Reptile', note:'Dry scaly skin, lay eggs on land — snakes, lizards, turtles.'}}});
LAB.decide({id:'d-plants', title:'Plant classification key', rule:{cls:[9, 11], subj:['Science', 'Biology'], re:/Diversity|Classification|Plant Kingdom|Living World/},
  intro:'Walk down the key to place a plant in its group, from simple algae to flowering plants.',
  examples:[['🌹', 'Rose', [1, 1]], ['🌲', 'Pine', [1, 0]], ['🌿', 'Fern', [0, 1]], ['🟩', 'Moss', [0, 0, 1]], ['🌊', 'Algae', [0, 0, 0]]],
  n:{root:{q:'Does it make seeds?', y:'s1', n:'n1'}, s1:{q:'Are the seeds inside a fruit (does it have flowers)?', y:'angio', n:'gymno'}, n1:{q:'Does it have vascular tissue (proper roots, stem, leaves)?', y:'pterido', n:'n2'}, n2:{q:'Is the body divided into stem-like and leaf-like parts?', y:'bryo', n:'thallo'},
     angio:{e:'🌹', r:'Angiosperm', note:'Flowering plants; seeds enclosed in fruit — mango, rose, wheat.'}, gymno:{e:'🌲', r:'Gymnosperm', note:'"Naked seeds", often in cones — pine, deodar, cycas.'}, pterido:{e:'🌿', r:'Pteridophyte', note:'Ferns: vascular tissue but no seeds; spores.'}, bryo:{e:'🟩', r:'Bryophyte', note:'Mosses: the "amphibians of the plant kingdom", need water to reproduce.'}, thallo:{e:'🌊', r:'Thallophyte (algae)', note:'No real root, stem or leaf — Spirogyra, seaweeds.'}}});
LAB.decide({id:'d-bizform', title:'Choose a form of business', rule:{cls:[11, 11], subj:['Business Studies'], re:/Forms of Business|Small Business|Nature and Purpose|Public, Private/},
  intro:'Answer questions about the owners and their needs to find the most suitable form of business organisation.',
  examples:[['🧑‍🍳', 'One chef, small café', [1, 0]], ['👨‍👩‍👧', 'Hindu joint family shop', [0, 1]], ['🥛', 'Dairy farmers helping each other', [0, 0, 1]], ['🏭', 'Big factory raising crores from the public', [0, 0, 0, 1]], ['🤝', 'Two friends, small shop', [0, 0, 0, 0, 0]]],
  n:{root:{q:'Will just one person own it?', y:'o1', n:'f1'}, o1:{q:'Does the owner want limited liability (protect personal property)?', y:'opc', n:'sole'}, f1:{q:'Is it a family business run under Hindu law by the karta?', y:'jhf', n:'c1'}, c1:{q:'Is the main aim to serve members rather than profit?', y:'coop', n:'c2'}, c2:{q:'Need huge capital from the general public?', y:'pubco', n:'c3'}, c3:{q:'Do the owners want limited liability?', y:'pvt', n:'part'},
     sole:{e:'🧑', r:'Sole proprietorship', note:'Easy to start, owner keeps all profit, quick decisions — but unlimited liability.'}, opc:{e:'👤', r:'One Person Company', note:'A single owner with limited liability (Companies Act, 2013).'}, jhf:{e:'👨‍👩‍👧', r:'Joint Hindu Family business', note:'Managed by the karta; members are co-parceners by birth.'}, coop:{e:'🤝', r:'Cooperative society', note:'Voluntary, democratic (one member one vote), service motive — e.g. Amul.'}, pubco:{e:'🏭', r:'Public company', note:'Minimum 7 members, can invite the public to buy shares; limited liability.'}, pvt:{e:'🏢', r:'Private company / LLP', note:'2–200 members, limited liability, shares not offered to the public.'}, part:{e:'🧑‍🤝‍🧑', r:'Partnership', note:'Owners share profits and unlimited liability; a partnership deed sets the terms.'}}});

/* =====================================================================
   EXTRA COVERAGE: Hindi parts of speech, more machines, wheels, journeys
   ===================================================================== */
const HPOS = {'संज्ञा':['#2563EB', 'किसी व्यक्ति, वस्तु, स्थान या भाव का नाम'], 'सर्वनाम':['#7C3AED', 'संज्ञा के स्थान पर आने वाला शब्द'], 'विशेषण':['#16A34A', 'संज्ञा या सर्वनाम की विशेषता बताने वाला शब्द'], 'क्रिया':['#DC2626', 'काम का होना या करना बताने वाला शब्द'], 'क्रियाविशेषण':['#EA580C', 'क्रिया की विशेषता बताने वाला शब्द (कैसे? कब?)']};
const HSENT = ['छोटी/विशेषण बिल्ली/संज्ञा धीरे-धीरे/क्रियाविशेषण दूध/संज्ञा पीती/क्रिया है/क्रिया ।', 'राम/संज्ञा ने लाल/विशेषण गेंद/संज्ञा फेंकी/क्रिया ।', 'वह/सर्वनाम रोज़/क्रियाविशेषण सुंदर/विशेषण गीत/संज्ञा गाती/क्रिया है/क्रिया ।', 'हम/सर्वनाम तेज़/क्रियाविशेषण दौड़े/क्रिया ।', 'मीठे/विशेषण आम/संज्ञा पेड़/संज्ञा पर लटक/क्रिया रहे/क्रिया हैं/क्रिया ।', 'मैंने/सर्वनाम कल/क्रियाविशेषण एक/विशेषण नई/विशेषण किताब/संज्ञा पढ़ी/क्रिया ।'];
LAB.sim({id:'hpos', title:'शब्द पहचानो: संज्ञा, सर्वनाम, विशेषण, क्रिया', badge:'🧪 व्याकरण खेल', rule:{cls:[2, 8], subj:['Hindi'], re:/संज्ञा|सर्वनाम|विशेषण|क्रिया/},
  intro:'किसी रंग को छुओ — उस तरह के सारे शब्द चमक उठेंगे। किसी शब्द को छूकर जानो वह क्या है।',
  build(el, L){
    let si = 0, cat = null;
    const chips = L.add('<div style="display:flex;flex-wrap:wrap;gap:6px"></div>'), box = L.add('<div class="wm"><div class="wm-out" style="color:inherit;line-height:2"></div><div class="wm-note"></div></div>'), row = L.add('<div class="row" style="justify-content:center"></div>');
    Object.keys(HPOS).forEach(k => { const b = document.createElement('button'); b.className = 'sbtn'; b.style.cssText = `border:2px solid ${HPOS[k][0]};color:${HPOS[k][0]};background:#fff`; b.textContent = k; b.onclick = () => { cat = cat === k ? null : k; draw(); L.speak(k + '। ' + HPOS[k][1]); }; chips.appendChild(b); });
    L.btn(row, '🌈 सब रंग', () => { cat = 'ALL'; draw(); }); L.btn(row, 'अगला वाक्य ›', () => { si = (si + 1) % HSENT.length; cat = null; draw(); }, 'pri');
    function draw(){
      const toks = HSENT[si].split(' ').map(t => t.split('/')), out = box.querySelector('.wm-out');
      out.innerHTML = toks.map(([w, p], k) => { const on = p && HPOS[p] && (cat === 'ALL' || cat === p); return `<button data-k="${k}" style="font:inherit;background:${on ? HPOS[p][0] : 'transparent'};color:${on ? '#fff' : 'inherit'};border-radius:8px;padding:0 4px;transition:.3s">${w}</button>`; }).join(' ');
      out.querySelectorAll('button').forEach(b => b.onclick = () => { const [w, p] = toks[+b.dataset.k]; box.querySelector('.wm-note').innerHTML = HPOS[p] ? `<b style="color:${HPOS[p][0]}">"${w}" → ${p}</b> — ${HPOS[p][1]}` : `"${w}" — परसर्ग / विराम`; L.speak(`${w}। ${p || ''}`); });
      box.querySelector('.wm-note').innerHTML = cat && cat !== 'ALL' ? `<b style="color:${HPOS[cat][0]}">${cat}</b>: ${HPOS[cat][1]}` : 'किसी शब्द या रंग को छुओ।';
    }
    draw();
  }});
[
{id:'h-varn', title:'वर्ण-विच्छेद', labels:['शब्द', 'वर्ण'], reversible:false, rule:{cls:[3, 7], subj:['Hindi'], re:/वर्ण विचार|वर्ण/}, items:[['कमल', 'क् + अ + म् + अ + ल् + अ', 'हर व्यंजन में "अ" छिपा है'], ['राम', 'र् + आ + म् + अ', 'मात्रा "ा" = आ'], ['किताब', 'क् + इ + त् + आ + ब् + अ', ''], ['घर', 'घ् + अ + र् + अ', ''], ['पुस्तक', 'प् + उ + स् + त् + अ + क् + अ', 'स् आधा — संयुक्त व्यंजन']]},
{id:'s-sarva', title:'सर्वनामरूपाणि', labels:['एकवचनम्', 'द्विवचनम् · बहुवचनम्'], rule:{cls:[6, 12], subj:['Sanskrit'], re:/सर्वनाम/}, items:[['सः (पुं.)', 'तौ · ते'], ['सा (स्त्री.)', 'ते · ताः'], ['तत् (नपुं.)', 'ते · तानि'], ['एषः', 'एतौ · एते'], ['अहम्', 'आवाम् · वयम्'], ['त्वम्', 'युवाम् · यूयम्']]},
{id:'s-alank', title:'अलङ्काराः', labels:['उदाहरणम्', 'अलङ्कारः'], reversible:false, rule:{cls:[11, 12], subj:['Sanskrit'], re:/अलङ्कार/}, items:[['वागर्थाविव सम्पृक्तौ', 'उपमा', '"इव" से तुलना — कालिदासः (रघुवंशम्)'], ['मुखचन्द्रः', 'रूपकम्', 'मुख को ही चन्द्र कहा'], ['काली कोकिला कूजति', 'अनुप्रासः', 'वर्णों की आवृत्ति (क)'], ['यमकम्', 'एक ही शब्द, भिन्न अर्थ', 'शब्दालङ्कारः']]},
{id:'m-clause', title:'Spot the clause', labels:['sentence', 'clause type'], reversible:false, rule:{cls:[9, 12], subj:['English'], re:/Clauses|Transformation/}, items:[['I know <u>that she is honest</u>.', 'Noun clause', 'acts as the object — answers "what?"'], ['This is the boy <u>who won the prize</u>.', 'Adjective (relative) clause', 'describes the noun "boy"'], ['<u>When the bell rang</u>, we went out.', 'Adverb clause of time', 'tells "when?"'], ['He stayed home <u>because he was ill</u>.', 'Adverb clause of reason', 'tells "why?"'], ['<u>If it rains</u>, the match will stop.', 'Adverb clause of condition', 'starts with if / unless']]},
{id:'m-format', title:'Formal letter anatomy', labels:['part', 'what goes there'], reversible:false, rule:{cls:[9, 12], subj:['English'], re:/Writing Formats|Letter/}, items:[["1. Sender's address", 'Your address at the top left'], ['2. Date', 'e.g. 28 November 2026'], ["3. Receiver's address", 'Designation, office and address'], ['4. Subject', 'One line saying what the letter is about'], ['5. Salutation', 'Sir / Madam, or Dear Sir / Madam'], ['6. Body', 'Introduction → details → request / conclusion'], ['7. Complimentary close', 'Yours faithfully / Yours sincerely'], ['8. Signature & name', 'Your name (and designation)'], ['Notice', 'Title NOTICE · organisation · date · heading · body (what, when, where) · name & designation (in a box, ~50 words)']]},
{id:'m-converse', title:'Statement → converse', labels:['if p then q', 'if q then p'], rule:{cls:[9, 10], subj:['Maths'], re:/Propositions|Converse|Proof/}, items:[['If a number ends in 0, it is divisible by 5.', 'If a number is divisible by 5, it ends in 0. ❌ False (15)', 'a converse need not be true'], ['If a triangle is equilateral, its angles are all 60°.', 'If all angles are 60°, the triangle is equilateral. ✅ True', 'both true → "if and only if"'], ['If two angles are vertically opposite, they are equal.', 'If two angles are equal, they are vertically opposite. ❌ False', ''], ['If a quadrilateral is a square, its diagonals are equal.', 'If its diagonals are equal, it is a square. ❌ False (rectangle)', 'one counter-example disproves a statement']]},
{id:'m-polconcept', title:'Political ideas in plain words', labels:['idea', 'meaning & example'], reversible:false, rule:{cls:[11, 12], subj:['Political Science'], re:/Freedom|Equality|Social Justice|Secularism|Rights|Nationalism|Citizenship/}, items:[['Freedom', 'Absence of unfair constraints + chance to develop yourself', 'negative liberty (freedom from) & positive liberty (freedom to)'], ['Equality', 'Equal rights and opportunities; no discrimination', 'political, social and economic equality'], ['Social justice', 'Fair share of benefits; special help for the disadvantaged', 'e.g. reservations, free education'], ['Secularism', 'The State keeps principled distance from all religions', 'Indian secularism allows reform within religions'], ['Rights', 'Justified claims recognised by society and protected by the State', 'Right to Education (Article 21A)'], ['Citizenship', 'Full and equal membership of a political community', 'rights + duties']]},
{id:'m-parties', title:'Kinds of party systems', labels:['system', 'example'], reversible:false, rule:{cls:[10, 12], subj:['Social Science', 'Political Science'], re:/Political Parties|One-Party|Party/}, items:[['One-party system', 'Only one party allowed to rule — e.g. China'], ['Two-party system', 'Power usually alternates between two main parties — e.g. USA, UK'], ['Multi-party system', 'Many parties; coalitions are common — e.g. India'], ['National party (India)', 'Recognised by the Election Commission in several states']]}
].forEach(LAB.machine);
[
 {id:'w-helpers', title:'People who help us', rule:{cls:[-1, 2], subj:['EVS'], re:/People Who Help|Helpers/}, center:'🤝', intro:'Many people help us every day. Spin to meet them.', items:[['Doctor', '👩‍⚕️', 0, 'Treats us when we are ill'], ['Teacher', '🧑‍🏫', 0, 'Helps us learn'], ['Farmer', '👨‍🌾', 0, 'Grows our food'], ['Police officer', '👮', 0, 'Keeps us safe'], ['Firefighter', '🧑‍🚒', 0, 'Puts out fires'], ['Postman', '📮', 0, 'Brings letters and parcels'], ['Cobbler', '👞', 0, 'Mends shoes'], ['Tailor', '🧵', 0, 'Stitches clothes'], ['Sweeper', '🧹', 0, 'Keeps our streets clean'], ['Driver', '🚌', 0, 'Takes us to school safely']]},
 {id:'w-symbols', title:'National symbols of India', rule:{cls:[3, 8], subj:['EVS', 'Social Science'], re:/Our Country|India, That Is Bharat|Unity in Diversity/}, center:'🇮🇳', intro:'Every country has symbols that make its people proud. Spin to learn India’s.', items:[['National flag', '🇮🇳', 0, 'Tiranga: saffron, white, green, with the Ashoka Chakra (24 spokes)'], ['National emblem', '🦁', 0, 'Lion Capital of Ashoka, Sarnath · "Satyameva Jayate"'], ['National anthem', '🎵', 0, 'Jana Gana Mana — Rabindranath Tagore'], ['National song', '🎶', 0, 'Vande Mataram — Bankim Chandra Chattopadhyay'], ['National animal', '🐅', 0, 'Bengal tiger'], ['National bird', '🦚', 0, 'Peacock'], ['National flower', '🪷', 0, 'Lotus'], ['National tree', '🌳', 0, 'Banyan'], ['National fruit', '🥭', 0, 'Mango'], ['National river', '🌊', 0, 'Ganga'], ['National aquatic animal', '🐬', 0, 'Ganges river dolphin'], ['Currency symbol', '₹', 0, 'Indian rupee sign, adopted in 2010']]},
 {id:'w-langs', title:'Languages of India (8th Schedule)', rule:{cls:[6, 12], subj:['Social Science'], re:/Unity in Diversity|India, a Home to Many|India, That Is Bharat|Cultural Roots/}, center:'🗣️', intro:'The Constitution lists 22 languages in its Eighth Schedule. India is one country with many voices.', items:'Assamese Bengali Bodo Dogri Gujarati Hindi Kannada Kashmiri Konkani Maithili Malayalam Manipuri Marathi Nepali Odia Punjabi Sanskrit Santali Sindhi Tamil Telugu Urdu'.split(' ').map((l, i) => [l, '🗣️', ['#FDE68A', '#BBF7D0', '#BFDBFE', '#FBCFE8', '#DDD6FE', '#FED7AA'][i % 6], 'One of the 22 scheduled languages'])},
 {id:'w-un', title:'The United Nations family', rule:{cls:[12, 12], subj:['Political Science'], re:/International Organisations|Security in the Contemporary/}, center:'🇺🇳', intro:'The UN has six main organs and many specialised agencies.', items:[['General Assembly', '🏛️', 0, 'All 193 members, one vote each'], ['Security Council', '🛡️', 0, '15 members; 5 permanent with veto (USA, UK, France, Russia, China)'], ['Secretariat', '📋', 0, 'Headed by the Secretary-General'], ['International Court of Justice', '⚖️', 0, 'The Hague; settles disputes between states'], ['ECOSOC', '💹', 0, 'Economic and social cooperation'], ['WHO', '🏥', 0, 'World health'], ['UNESCO', '📚', 0, 'Education, science, culture; World Heritage Sites'], ['UNICEF', '🧒', 0, 'Children’s welfare'], ['IMF & World Bank', '🏦', 0, 'Finance and development loans'], ['WTO', '🤝', 0, 'Rules of world trade (1995)']]},
 {id:'w-bizenv', title:'Dimensions of business environment', rule:{cls:[12, 12], subj:['Business Studies'], re:/Business Environment/}, center:'🏢', intro:'A business is affected by forces outside it: economic, social, technological, political and legal.', items:[['Economic', '💹', 0, 'Interest rates, inflation, incomes, 1991 reforms'], ['Social', '👨‍👩‍👧', 0, 'Customs, values, lifestyles, health awareness'], ['Technological', '🤖', 0, 'New machines, digital payments, AI'], ['Political', '🏛️', 0, 'Stable government, policies towards business'], ['Legal', '⚖️', 0, 'Laws: Consumer Protection Act, Companies Act, GST']]}
].forEach(LAB.wheel);
[
 {id:'barter', title:'From barter to money', rule:{cls:[6, 10], subj:['Social Science', 'Economics'], re:/Barter|Money and Credit/}, tok:'🪙', loop:false, n:[['🐐', 'Barter', 60, 50, 'Swap goods directly: a goat for grain.'], ['😕', 'The problem', 175, 50, 'Double coincidence of wants: the other person must have what you want AND want what you have.'], ['🐚', 'Commodity money', 290, 140, 'Grain, cattle, shells — things everyone accepts.'], ['🪙', 'Metal coins', 230, 250, 'Durable, easy to carry and divide — punch-marked coins in ancient India.'], ['💵', 'Paper money', 110, 250, 'Issued by the Reserve Bank of India; accepted by law.'], ['📱', 'Bank & digital money', 60, 140, 'Cheques, cards, UPI — money as a record in banks.']]},
 {id:'textile', title:'From cotton to clothes', rule:{cls:[6, 12], subj:['Social Science', 'Geography'], re:/Manufacturing|Secondary Activities|Industr/}, tok:'🧶', loop:false, n:[['🌱', 'Cotton farm', 60, 50, 'Raw material (primary sector).'], ['⚙️', 'Ginning', 175, 50, 'Seeds removed from cotton fibre.'], ['🧵', 'Spinning', 290, 140, 'Fibre twisted into yarn in a mill.'], ['🪡', 'Weaving', 230, 250, 'Yarn woven into fabric on looms.'], ['🎨', 'Dyeing & printing', 110, 250, 'Colour and designs added.'], ['👕', 'Garments to market', 60, 140, 'Stitched clothes sold in India and exported (tertiary sector).']]},
 {id:'startup', title:'From idea to startup', rule:{cls:[9, 12], subj:['Social Science', 'Business Studies'], re:/Startups|Entrepreneurship|Emerging Modes/}, tok:'🚀', loop:false, n:[['💡', 'Spot a problem', 60, 50, 'Good businesses solve real problems.'], ['🗣️', 'Talk to users', 175, 50, 'Check people actually need it (validation).'], ['🛠️', 'Build a prototype', 290, 140, 'A simple first version (MVP).'], ['💰', 'Raise money', 230, 250, 'Savings, family, loans, angel investors or schemes like Startup India.'], ['🛍️', 'Launch', 110, 250, 'Sell, listen to feedback, improve.'], ['📈', 'Grow', 60, 140, 'Hire, expand, keep innovating.']]},
 {id:'ecom', title:'How an online order reaches you', rule:{cls:[11, 12], subj:['Business Studies'], re:/Emerging Modes|Business Services/}, tok:'📦', loop:false, n:[['📱', 'Browse & order', 60, 50, 'Choose a product on an app or website.'], ['💳', 'Pay online', 175, 50, 'UPI, card or net banking via a payment gateway — or cash on delivery.'], ['🏬', 'Warehouse', 290, 140, 'Order picked and packed.'], ['🚚', 'Logistics', 230, 250, 'Courier transports it (business service).'], ['🏠', 'Delivered', 110, 250, 'Track it till your door.'], ['⭐', 'Review / return', 60, 140, 'Feedback; easy returns build trust.']]}
].forEach(LAB.journey);
LAB.decide({id:'d-resource', title:'Classify a resource', rule:{cls:[6, 12], subj:['Social Science', 'Geography'], re:/Resources and Development|Natural Resources|Nature's Treasures|Resources/},
  intro:'Resources can be biotic or abiotic, renewable or non-renewable. Answer the questions to classify one.',
  examples:[['🪵', 'Wood', [1, 1]], ['🪨', 'Coal', [1, 0]], ['☀️', 'Sunlight', [0, 1]], ['⛏️', 'Iron ore', [0, 0]]],
  n:{root:{q:'Does it come from living things (biosphere)?', y:'b', n:'a'}, b:{q:'Can it be replaced within a human lifetime?', y:'br', n:'bn'}, a:{q:'Is it replenished naturally and continuously?', y:'ar', n:'an'},
     br:{e:'🌳', r:'Biotic · renewable', note:'Forests, fish, crops, livestock — use them sustainably.'}, bn:{e:'🛢️', r:'Biotic origin · non-renewable', note:'Fossil fuels formed from ancient living things over millions of years.'}, ar:{e:'☀️', r:'Abiotic · renewable', note:'Sunlight, wind, flowing water.'}, an:{e:'⛏️', r:'Abiotic · non-renewable', note:'Minerals and metals — once used up, gone (recycle!).'}}});
LAB.decide({id:'d-species', title:'Species status (IUCN-style)', rule:{cls:[10, 12], subj:['Social Science', 'Geography', 'Biology'], re:/Forest and Wildlife|Natural Vegetation|Biodiversity/},
  intro:'Conservationists sort species by how safe they are. Walk the tree to find a species’ category.',
  examples:[['🐄', 'Cattle', [1, 0, 0, 0, 0]], ['🦌', 'Blackbuck', [1, 0, 1]], ['🐘', 'Asiatic elephant', [1, 0, 0, 1]], ['🐻', 'Himalayan brown bear', [1, 0, 0, 0, 1]], ['🐗', 'Andaman wild pig', [1, 1]], ['🐆', 'Asiatic cheetah (in India)', [0]]],
  n:{root:{q:'Is it still found in the wild in the area?', y:'s1', n:'ext'}, s1:{q:'Is it found only in one particular region?', y:'endemic', n:'s2'}, s2:{q:'Are numbers so low it is in danger of dying out?', y:'endang', n:'s3'}, s3:{q:'Is it likely to become endangered soon?', y:'vuln', n:'s4'}, s4:{q:'Is its population small?', y:'rare', n:'normal'},
     ext:{e:'🦤', r:'Extinct', note:'Not found any more — e.g. Asiatic cheetah in India, pink-head duck.'}, endemic:{e:'🏝️', r:'Endemic', note:'Found only in one area — Andaman teal, Nicobar pigeon, Andaman wild pig.'}, endang:{e:'🆘', r:'Endangered', note:'Blackbuck, crocodile, Indian wild ass, Indian rhino, lion-tailed macaque.'}, vuln:{e:'⚠️', r:'Vulnerable', note:'Blue sheep, Asiatic elephant, Gangetic dolphin.'}, rare:{e:'🔎', r:'Rare', note:'Himalayan brown bear, wild Asiatic buffalo, desert fox, hornbill.'}, normal:{e:'✅', r:'Normal species', note:'Population considered normal for survival — cattle, sal, pine.'}}});
LAB.sim({id:'neighbours', title:"India's neighbours", badge:'🧭 Compass explorer', rule:{cls:[6, 12], subj:['Social Science', 'Political Science', 'Geography'], re:/Neighbours|South Asia|External Relations|India—Location/},
  intro:'Tap a neighbour to see where it lies from India and its capital.',
  build(el, L){
    const N = [['🇵🇰', 'Pakistan', 'Islamabad', -110, -20, 'West'], ['🇦🇫', 'Afghanistan', 'Kabul', -105, -85, 'North-west'], ['🇨🇳', 'China', 'Beijing', 20, -110, 'North'], ['🇳🇵', 'Nepal', 'Kathmandu', 10, -55, 'North'], ['🇧🇹', 'Bhutan', 'Thimphu', 65, -55, 'North-east'], ['🇧🇩', 'Bangladesh', 'Dhaka', 95, -10, 'East'], ['🇲🇲', 'Myanmar', 'Naypyidaw', 130, 15, 'East'], ['🇱🇰', 'Sri Lanka', 'Colombo', 30, 110, 'South (across the Palk Strait)'], ['🇲🇻', 'Maldives', 'Malé', -60, 115, 'South-west (Indian Ocean)']];
    const cv = L.canvas(340, 300), out = L.out(); let sel = null;
    cv.drag((x, y) => { const k = N.find(n => Math.hypot(170 + n[3] - x, 150 + n[4] - y) < 28); if (k){ sel = k; draw(); L.speak(`${k[1]}. Capital ${k[2]}. ${k[5]} of India.`); } });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#E0F2FE'); D.text(ctx, 'N ⬆', 315, 18, {size:12});
      D.circle(ctx, 170, 150, 40, '#FED7AA', '#EA580C', 3); D.text(ctx, '🇮🇳', 170, 142, {size:26}); D.text(ctx, 'India', 170, 168, {size:12});
      N.forEach(n => { const x = 170 + n[3], y = 150 + n[4]; D.line(ctx, [[170, 150], [x, y]], '#CBD5E1', 1.5, [4, 4]); D.circle(ctx, x, y, sel === n ? 26 : 22, sel === n ? '#FEF3C7' : '#fff', '#64748B', 2); D.text(ctx, n[0], x, y - 3, {size:18}); D.text(ctx, n[1], x, y + 16, {size:9}); });
      out.innerHTML = sel ? `<span class="big">${sel[0]} ${sel[1]}</span> · capital <b>${sel[2]}</b> · lies to the <b>${sel[5]}</b> of India` : 'India shares land borders with 7 countries and sea borders with Sri Lanka and the Maldives. 👆 Tap one.';
    }
    draw();
  }});
LAB.sim({id:'euler', title:'Draw it without lifting your pencil', badge:'🧪 Graph puzzle', rule:{cls:[8, 12], subj:['Maths'], re:/Dots and Lines|Graph/},
  intro:'Can you trace every line exactly once? Count how many corners have an odd number of lines. Zero or two odd corners means yes.',
  build(el, L){
    const G = {house:{p:[[100, 200], [240, 200], [240, 100], [100, 100], [170, 30]], e:[[3, 2], [2, 1], [1, 0], [0, 3], [3, 1], [2, 0], [3, 4], [2, 4]], path:[1, 2, 4, 3, 2, 0, 3, 1, 0]}, square:{p:[[100, 220], [240, 220], [240, 80], [100, 80]], e:[[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]], path:null}, star:{p:[0, 1, 2, 3, 4].map(i => [170 + 100 * Math.cos(-Math.PI / 2 + i * TAU / 5), 150 + 100 * Math.sin(-Math.PI / 2 + i * TAU / 5)]), e:[[0, 2], [2, 4], [4, 1], [1, 3], [3, 0]], path:[0, 2, 4, 1, 3, 0]}, triangle:{p:[[170, 50], [270, 230], [70, 230]], e:[[0, 1], [1, 2], [2, 0]], path:[0, 1, 2, 0]}};
    let g = 'house', drawn = 0, timer = 0;
    const cv = L.canvas(340, 260), out = L.out(), row = L.add('<div class="row"></div>');
    L.seg(L.add('<div></div>'), [['house', '🏠 Open envelope'], ['square', '⊠ Square + diagonals'], ['star', '⭐ Star'], ['triangle', '🔺 Triangle']], 'house', v => { g = v; drawn = 0; draw(); });
    L.btn(row, '✏️ Show a trace', () => { const P = G[g].path; if (!P){ out.innerHTML += '<br>❌ Impossible — 4 odd corners!'; return; } drawn = 0; clearInterval(timer); timer = setInterval(() => { drawn++; draw(); if (drawn >= P.length - 1) clearInterval(timer); }, 500); }, 'pri');
    function draw(){
      const ctx = cv.ctx, T = G[g]; D.clear(cv, '#fff'); const deg = T.p.map((_, i) => T.e.filter(e => e.includes(i)).length);
      T.e.forEach(([a, b]) => D.line(ctx, [T.p[a], T.p[b]], '#CBD5E1', 4));
      if (T.path) for (let k = 0; k < drawn; k++) D.line(ctx, [T.p[T.path[k]], T.p[T.path[k + 1]]], L.css(), 5);
      T.p.forEach((p, i) => { D.circle(ctx, ...p, 14, deg[i] % 2 ? '#FECACA' : '#BBF7D0', '#334155', 2); D.text(ctx, String(deg[i]), ...p, {size:12}); });
      const odd = deg.filter(d => d % 2).length;
      out.innerHTML = `Odd corners: <b>${odd}</b> → ${odd === 0 ? '✅ Possible, and you end where you started (Euler circuit)' : odd === 2 ? '✅ Possible — start at one red corner, finish at the other (Euler path)' : '❌ Impossible to trace in one go'}<br><small>Numbers = lines meeting at each corner. Euler solved the Königsberg bridges puzzle this way in 1736.</small>`;
    }
    draw();
  }});
LAB.sim({id:'urban', title:'India moves to cities', badge:'⏱️ Data time-lapse', rule:{cls:[8, 12], subj:['Social Science', 'Geography'], re:/Urban|Human Settlements|Settlement/},
  intro:'Watch the share of Indians living in towns and cities grow, census by census.',
  build(el, L){
    const D2 = [[1951, 17.3], [1961, 18.0], [1971, 19.9], [1981, 23.3], [1991, 25.7], [2001, 27.8], [2011, 31.1]];
    let k = 0, play = true, acc = 0;
    const cv = L.canvas(340, 220), out = L.out();
    L.btn(L.add('<div class="row"></div>'), '⏯ Play', () => { play = !play; if (k >= D2.length - 1) k = 0; }, 'pri');
    L.loop(dt => {
      if (play){ acc += dt; if (acc > .9){ acc = 0; k = Math.min(D2.length - 1, k + 1); if (k === D2.length - 1) play = false; } }
      const ctx = cv.ctx; D.clear(cv, '#fff');
      D2.slice(0, k + 1).forEach(([y, p], i) => { const x = 20 + i * 45, hh = p * 4.5; D.rrect(ctx, x, 190 - hh, 34, hh, 5, i === k ? L.css() : '#93C5FD'); D.text(ctx, String(y), x + 17, 205, {size:10}); D.text(ctx, p + '%', x + 17, 182 - hh, {size:10}); });
      const people = Math.round(D2[k][1] / 10); D.text(ctx, '🏙️'.repeat(people) + '🏡'.repeat(10 - people), 170, 22, {size:16});
      out.innerHTML = `${D2[k][0]} Census: <b>${D2[k][1]}%</b> of Indians lived in urban areas<br><small>Pull factors: jobs, schools, hospitals. Settlements: village → town → city → metropolis (1 million+) → megacity (10 million+, e.g. Mumbai, Delhi).</small>`;
    });
  }});
LAB.sim({id:'ocean', title:'Dive into the ocean', badge:'🩻 Cross-section dive', rule:{cls:[7, 11], subj:['Social Science', 'Geography', 'Science'], re:/Oceans|Life on Earth|Water \(Oceans\)|Hydrosphere/},
  intro:'Dive deeper and deeper. Light fades, the water gets colder and the pressure crushes harder, yet life is found all the way down.',
  build(el, L){
    let d = 100;
    const Z = [['☀️ Sunlight zone', 0, 200, 'Plants and plankton photosynthesise; most sea life lives here.', '🐠 🐬 🐢'], ['🌆 Twilight zone', 200, 1000, 'Dim blue light; no photosynthesis.', '🦑 🐟'], ['🌑 Midnight zone', 1000, 4000, 'Total darkness; many animals glow (bioluminescence).', '🐙 🦐'], ['🕳️ Abyss', 4000, 6000, 'Near freezing, enormous pressure.', '🪸 🐌'], ['⬇️ Trenches', 6000, 11000, 'Mariana Trench is nearly 11 km deep!', '🦠']];
    const cv = L.canvas(320, 260), ctl = L.controls(), out = L.out();
    L.slider(ctl, '🤿 Depth (m)', 0, 11000, 50, d, v => { d = v; draw(); }, v => v.toLocaleString('en-IN') + ' m');
    const Y = m => 20 + (m < 1000 ? m / 1000 * 80 : m < 6000 ? 80 + (m - 1000) / 5000 * 100 : 180 + (m - 6000) / 5000 * 60);
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      Z.forEach((z, i) => { ctx.fillStyle = ['#7DD3FC', '#0284C7', '#1E3A8A', '#172554', '#020617'][i]; ctx.fillRect(0, Y(z[1]), 320, Y(z[2]) - Y(z[1])); D.text(ctx, z[0], 10, (Y(z[1]) + Y(z[2])) / 2, {size:11, color:i ? '#E0F2FE' : '#0C4A6E', align:'left'}); });
      D.text(ctx, '🤿', 230, Y(d), {size:24});
      const z = Z.find(z => d >= z[1] && d <= z[2]) || Z[4], P = 1 + d / 10, T = d < 200 ? 26 - d / 20 : d < 1000 ? 16 - (d - 200) / 80 : Math.max(1, 6 - (d - 1000) / 1500);
      out.innerHTML = `<b>${z[0]}</b> · ${d.toLocaleString('en-IN')} m · pressure ≈ <b>${Math.round(P)} atm</b> · temperature ≈ <b>${Math.round(T)}°C</b> · ${z[4]}<br><small>${z[3]} Pressure rises by about 1 atmosphere every 10 m.</small>`;
    }
    draw();
  }});

LAB.sim({id:'modes', title:'Compare ways to move goods', badge:'📊 Compare chart', rule:{cls:[7, 12], subj:['Social Science', 'Geography'], re:/Transport|Lifelines|Infrastructure/},
  intro:'Each mode of transport is best at something. Pick what matters and compare roads, railways, waterways, airways and pipelines.',
  build(el, L){
    const M = [['🚛 Road', 4, 5, 2, 3, 'door-to-door, flexible; Golden Quadrilateral, highways'], ['🚂 Rail', 3, 3, 4, 4, 'bulk goods & passengers over long distances; Indian Railways is among the largest networks'], ['🚢 Water', 1, 2, 5, 5, 'cheapest for heavy, bulky cargo; 12 major ports carry most foreign trade'], ['✈️ Air', 5, 2, 1, 1, 'fastest; best for urgent, light, costly goods and remote areas'], ['🛢️ Pipeline', 2, 1, 3, 5, 'oil & gas without loss; HVJ pipeline']];
    const C = {speed:['⚡ Speed', 1], reach:['📍 Door-to-door reach', 2], load:['🏋️ Heavy loads', 3], cheap:['💰 Low cost', 4]};
    let k = 'speed';
    const cv = L.canvas(340, 200), out = L.out();
    L.seg(L.add('<div></div>'), Object.entries(C).map(([a, b]) => [a, b[0]]), 'speed', v => { k = v; draw(); });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff'); const i = C[k][1], best = M.reduce((a, b) => b[i] > a[i] ? b : a);
      M.forEach((m, r) => { const y = 14 + r * 36; D.text(ctx, m[0], 90, y + 12, {size:13, align:'right'}); D.rrect(ctx, 98, y, 220, 24, 6, '#F1F5F9'); D.rrect(ctx, 98, y, 44 * m[i], 24, 6, m === best ? L.css() : '#94A3B8'); });
      out.innerHTML = `Best for ${C[k][0]}: <b>${best[0]}</b> — ${best[5]}<br><small>Efficient transport and communication are the "lifelines" of an economy (ratings are simple comparisons).</small>`;
    }
    draw();
  }});
})();
