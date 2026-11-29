/* ENGLISH — grammar and usage games by class level (textbook lessons are not reproduced) */
(function(){
const E = 'English';
const add = (cls, icon, chapter, games) => QR.add({cls, subject:E, icon, chapter, games});

/* ---------- Class 6 ---------- */
add(6, '🅰️', 'Articles', [
  {title:'A, An or The?', icon:'🅰️', type:'gaps', lines:['I saw [an] elephant at the zoo.','She is [a] teacher.','[The] sun rises in the east.','He waited for [an] hour.','Can you pass me [a] pencil?']},
  {title:'Article Truths', icon:'💡', type:'swipe', cards:['T|We say “an umbrella” because it starts with a vowel sound','T|We say “a university” because it starts with a “you” sound','F|We say “a honest man”|“an honest man” — the h is silent','T|“The” is used for something already known']}
]);
add(6, '↔️', 'Opposites', [
  {title:'Opposite Pairs', icon:'↔️', type:'pairs', pairs:[['|brave','|cowardly'],['|ancient','|modern'],['|arrive','|depart'],['|generous','|mean'],['|victory','|defeat'],['|polite','|rude']]}
]);

/* ---------- Class 7 ---------- */
add(7, '📍', 'Prepositions', [
  {title:'In, On or At?', icon:'📍', type:'gaps', lines:['The book is [on] the table.','We meet [at] 5 o’clock.','She was born [in] 2012.','The cat is hiding [under] the bed.','He jumped [into] the pool.']},
  {title:'Time Prepositions', icon:'⏰', type:'bins',
   bins:['in||in','on||on','at||at'],
   items:['in||___ July','in||___ the morning','in||___ 2026','on||___ Monday','on||___ 15 August','on||___ my birthday','at||___ night','at||___ 7:30','at||___ noon']}
]);
add(7, '🏃', 'Adjectives and Adverbs', [
  {title:'Adjective or Adverb?', icon:'🏃', type:'bins',
   bins:['adj|🎨|Adjective|describes a noun','adv|💨|Adverb|describes a verb'],
   items:['adj||a quick runner','adj||a loud noise','adj||a careful driver','adv||She ran quickly.','adv||He spoke loudly.','adv||Drive carefully!']},
  {title:'Degrees of Comparison', icon:'🏆', type:'pairs', pairs:[['|good','|better · best'],['|bad','|worse · worst'],['|tall','|taller · tallest'],['|beautiful','|more beautiful · most beautiful'],['|little','|less · least']]}
]);

/* ---------- Class 8 ---------- */
add(8, '🔄', 'Active and Passive Voice', [
  {title:'Voice Match', icon:'🔄', type:'pairs', pairs:[['|Ravi writes a letter.','|A letter is written by Ravi.'],['|She sang a song.','|A song was sung by her.'],['|They will build a bridge.','|A bridge will be built by them.'],['|The dog is chasing the cat.','|The cat is being chased by the dog.'],['|Who broke the vase?','|By whom was the vase broken?']]},
  {title:'Active or Passive?', icon:'🗣️', type:'bins',
   bins:['a|🧑|Active','p|📦|Passive'],
   items:['a||The chef cooked dinner.','a||Meera won the race.','a||We planted trees.','p||Dinner was cooked by the chef.','p||The race was won by Meera.','p||Trees were planted by us.']}
]);
add(8, '🔑', 'Modals', [
  {title:'Modal Meanings', icon:'🔑', type:'pairs', pairs:[['|can','|Ability'],['|may','|Permission / possibility'],['|must','|Strong necessity'],['|should','|Advice'],['|will','|Future / promise'],['|might','|Weak possibility']]},
  {title:'Pick the Modal', icon:'🧩', type:'gaps', lines:['You [should] see a doctor.','[May] I come in?','She [can] swim very fast.','You [must] wear a helmet on a bike.']}
]);
add(8, '🔗', 'Conjunctions', [
  {title:'Join the Ideas', icon:'🔗', type:'gaps', lines:['I was tired, [but] I finished my work.','Take an umbrella [because] it may rain.','Study hard [so that] you pass.','We can go by bus [or] by train.'], extra:['and','unless']}
]);

/* ---------- Class 9 ---------- */
add(9, '💬', 'Reported Speech', [
  {title:'Direct → Reported', icon:'💬', type:'pairs', pairs:[['|He said, “I am busy.”','|He said that he was busy.'],['|She said, “I will come.”','|She said that she would come.'],['|He asked, “Where do you live?”','|He asked where I lived.'],['|She said, “I can swim.”','|She said that she could swim.'],['|Mother said, “Close the door.”','|Mother told me to close the door.']]},
  {title:'Tense Shift Rules', icon:'⏪', type:'swipe', cards:['T|In reported speech, “is” usually changes to “was”','T|“Will” changes to “would”','F|Universal truths change tense in reported speech|“The Earth is round” stays the same','T|“Today” becomes “that day”']}
]);
add(9, '✅', 'Subject–Verb Agreement', [
  {title:'Agreement Check', icon:'✅', type:'swipe', cards:['T|“Each of the boys has a bag.” is correct','F|“The list of items are on the desk.” is correct|The subject is “list” → is','T|“Neither the teacher nor the students were late.” is correct','F|“Mathematics are my favourite subject.” is correct|Mathematics is (singular)','T|“The news is good.” is correct']},
  {title:'Is or Are?', icon:'🧩', type:'gaps', lines:['Bread and butter [is] my breakfast.','The children [are] playing.','Everyone [is] invited.','Ten kilometres [is] a long walk.'], extra:['were']}
]);
add(9, '🔢', 'Determiners', [
  {title:'Few, Little, Much, Many', icon:'🔢', type:'bins',
   bins:['c|🔢|With countable nouns','u|🫗|With uncountable nouns'],
   items:['c||many books','c||a few friends','c||several chairs','u||much water','u||a little sugar','u||less noise']}
]);

/* ---------- Class 10 ---------- */
add(10, '🧱', 'Clauses', [
  {title:'Kind of Clause', icon:'🧱', type:'bins',
   bins:['n|🏷️|Noun clause','ad|🎨|Adjective (relative) clause','av|⏱️|Adverb clause'],
   items:['n||I know that he is honest.','n||What she said surprised us.','ad||The boy who won is my cousin.','ad||This is the house where I was born.','av||I left when the bell rang.','av||He failed because he didn’t study.']}
]);
add(10, '✍️', 'Editing and Omission', [
  {title:'Spot the Error', icon:'✍️', type:'swipe', cards:['F|“He is senior than me.” is correct|senior to me','F|“I am knowing the answer.” is correct|I know the answer','T|“She has been living here since 2020.” is correct','F|“One of my friend is a doctor.” is correct|One of my friends','T|“I prefer tea to coffee.” is correct']},
  {title:'Fill the Missing Word', icon:'🧩', type:'gaps', lines:['She is good [at] maths.','He has been ill [since] Monday.','I look forward [to] meeting you.','They insisted [on] paying.']}
]);
add(10, '🔤', 'Tenses Review', [
  {title:'Name the Tense', icon:'⏰', type:'bins',
   bins:['ps|⏺️|Present perfect','pc|🔄|Present continuous','pp|⏪|Past perfect','fs|⏩|Simple future'],
   items:['ps||I have finished my homework.','ps||She has visited Jaipur.','pc||They are watching TV.','pc||It is raining.','pp||The train had left before we arrived.','pp||She had eaten already.','fs||I will call you.','fs||He will join tomorrow.']}
]);

/* ---------- Class 11 ---------- */
add(11, '🎭', 'Figures of Speech', [
  {title:'Name the Figure', icon:'🎭', type:'bins',
   bins:['si|🟰|Simile','me|🎭|Metaphor','pe|🙂|Personification','al|🔁|Alliteration','hy|🚀|Hyperbole','on|💥|Onomatopoeia'],
   items:['si||as brave as a lion','si||She sings like a nightingale.','me||Time is money.','me||He is a shining star.','pe||The wind whispered.','pe||The sun smiled at us.','al||Peter picked purple peppers.','hy||I’ve told you a million times!','on||The bees buzzed.']},
  {title:'Words in Use', icon:'📖', type:'pairs', pairs:[['|benevolent','|kind'],['|candid','|frank'],['|diligent','|hard-working'],['|eminent','|famous'],['|frugal','|careful with money'],['|obsolete','|out of date']]}
]);
add(11, '📝', 'Writing Formats', [
  {title:'Formal Letter Order', icon:'✉️', type:'sequence', prompt:'Parts of a formal letter', items:['|Sender’s address','|Date','|Receiver’s address','|Subject','|Salutation','|Body','|Complimentary close','|Signature & name']},
  {title:'Which Format?', icon:'📝', type:'pairs', pairs:[['|Notice','|Boxed, with heading NOTICE'],['|Report','|Headline + byline'],['|Invitation','|Who, what, when, where'],['|Advertisement (classified)','|Short, in a box, contact details'],['|Article','|Title + writer’s name']]}
]);

/* ---------- Class 12 ---------- */
add(12, '🔁', 'Transformation of Sentences', [
  {title:'Same Meaning', icon:'🔁', type:'pairs', pairs:[['|He is too weak to walk.','|He is so weak that he cannot walk.'],['|No sooner did he arrive than it rained.','|As soon as he arrived, it rained.'],['|Unless you work, you will fail.','|If you do not work, you will fail.'],['|Though poor, he is honest.','|He is poor but honest.'],['|She is the tallest girl.','|No other girl is as tall as she.']]}
]);
add(12, '🎭', 'Poetic Devices', [
  {title:'Poetry Words', icon:'🎶', type:'pairs', pairs:[['|Rhyme scheme','|Pattern of end rhymes (abab)'],['|Enjambment','|Line runs on without a pause'],['|Imagery','|Words that create pictures'],['|Oxymoron','|Opposites together (sweet sorrow)'],['|Refrain','|Repeated line or phrase'],['|Apostrophe','|Speaking to someone absent']]},
  {title:'Device Truths', icon:'💡', type:'swipe', cards:['T|“Deafening silence” is an oxymoron','T|A sonnet has 14 lines','F|Free verse must rhyme|It has no fixed rhyme or metre','T|Repetition of vowel sounds is assonance']}
]);
})();
