/* CLASS 8 — Science: NCERT Curiosity · Maths: Ganita Prakash (by topic) */
(function(){
const S = 'Science', B = 'Curiosity';

QR.add({cls:8, subject:S, book:B, ch:1, chapter:'Exploring the Investigative World of Science', games:[
  {title:'Fair Test', icon:'🔬', type:'swipe', cards:[
    'T|In a fair test, change only one thing at a time',
    'T|Repeating trials makes results more reliable',
    'F|A hypothesis is a final answer|It is a testable idea',
    'T|Things kept the same are controlled variables',
    'F|If data disagrees, hide it|Report it honestly']},
  {title:'Investigation Steps', icon:'🧭', type:'sequence', prompt:'Plan an investigation', head:'🧭',
   items:['❓|Question','💭|Hypothesis|testable guess','🧪|Experiment|fair test','📊|Record & analyse data','✅|Conclusion']}
]});

QR.add({cls:8, subject:S, book:B, ch:2, chapter:'The Invisible Living World: Beyond Our Naked Eye', games:[
  {title:'Microbe: Friend or Foe?', icon:'🦠', type:'bins',
   bins:['f|😊|Friend|useful','x|😈|Foe|harmful'],
   items:['f|🥣|Milk → curd|Lactobacillus','f|🍞|Dough rises|Yeast','f|💉|Vaccines','f|💊|Antibiotics','f|🌱|Nitrogen in soil|Rhizobium','f|🍂|Compost',
     'x|🦟|Malaria|Plasmodium','x|🤢|Food poisoning','x|🌾|Wheat rust|Fungus','x|🤧|Common cold|Virus','x|🐄|Anthrax|Bacteria']},
  {title:'Five Microbe Groups', icon:'🔬', type:'bins',
   bins:['b|🦠|Bacteria','f|🍄|Fungi','p|💧|Protozoa','a|🟢|Algae','v|👾|Virus'],
   items:['b||Lactobacillus','b||Rhizobium','f||Yeast','f||Bread mould','p||Amoeba','p||Plasmodium','a||Spirogyra','a||Chlamydomonas','v||Flu virus','v||Polio virus']},
  {title:'Tiny World Truths', icon:'🔍', type:'swipe', cards:[
    'T|The cell is the basic unit of life',
    'F|All microbes cause disease|Many are useful',
    'T|Viruses multiply only inside living cells',
    'T|Plant cells have a cell wall; animal cells do not',
    'T|Yeast releases CO₂ that makes dough rise']}
]});

QR.add({cls:8, subject:S, book:B, ch:3, chapter:'Health: The Ultimate Treasure', games:[
  {title:'Does It Spread?', icon:'🤧', type:'bins',
   bins:['c|🤧|Communicable|spreads person to person','n|🚫|Non-communicable|does not spread'],
   items:['c||Tuberculosis','c||Common cold','c||Malaria','c||Chickenpox','c||COVID-19','n||Diabetes','n||Cancer','n||High blood pressure','n||Scurvy','n||Heart disease']},
  {title:'How It Spreads', icon:'🦟', type:'pairs', pairs:[
    ['🦟|Malaria','🦟|Female Anopheles mosquito'],['💧|Cholera','🚱|Contaminated water'],['😷|Tuberculosis','🌬️|Air (cough, sneeze)'],
    ['🦟|Dengue','🪣|Aedes mosquito, stagnant water'],['🍲|Typhoid','🍽️|Contaminated food & water']]},
  {title:'Health Truths', icon:'💪', type:'swipe', cards:[
    'F|Antibiotics kill viruses|They work on bacteria only',
    'T|Vaccines build immunity in advance',
    'T|Washing hands prevents many diseases',
    'T|Health includes mental well-being',
    'F|Sleep is a waste of time|Sleep repairs body and mind']}
]});

QR.add({cls:8, subject:S, book:B, ch:4, chapter:'Electricity: Magnetic and Heating Effects', games:[
  {title:'Heat or Magnet?', icon:'⚡', type:'bins',
   bins:['h|🔥|Heating effect','m|🧲|Magnetic effect'],
   items:['h|👔|Electric iron','h|🍞|Toaster','h|🚿|Geyser','h|💡|Bulb filament','h|🧯|Fuse','m|🔔|Electric bell','m|🏗️|Crane lifting scrap','m|🌀|Fan motor','m|🔊|Loudspeaker']},
  {title:'Electro Truths', icon:'🧲', type:'swipe', cards:[
    'T|An electromagnet works only when current flows',
    'T|More turns of coil → stronger electromagnet',
    'F|Fuse wire has a high melting point|Low — it melts on overload',
    'T|A current-carrying wire deflects a compass needle',
    'T|LEDs waste less energy as heat']},
  {title:'Make an Electromagnet', icon:'🔩', type:'gaps', lines:[
    '🔩 A coil around an iron nail with current makes an [electromagnet].',
    '🧯 A [fuse] melts to protect a circuit.',
    '🔥 Heaters use wire with high [resistance].']}
]});

QR.add({cls:8, subject:S, book:B, ch:5, chapter:'Exploring Forces', games:[
  {title:'Touch or No Touch?', icon:'✋', type:'bins',
   bins:['c|✋|Contact force','n|🧲|Non-contact force'],
   items:['c|⚽|Kicking a ball','c|🛑|Brakes slowing a cycle','c|📦|Pushing a box','c|🛶|Rowing a boat','n|🍎|Apple falling','n|🧲|Magnet pulling pins','n|🎈|Rubbed balloon lifts paper']},
  {title:'Name the Force', icon:'💪', type:'pairs', pairs:[
    ['💪|Muscular','🪣|Lifting a bucket'],['🛑|Friction','⚽|Rolling ball stops'],['🍎|Gravity','⬇️|Things fall down'],
    ['🧲|Magnetic','📎|Pins stick to magnet'],['🎈|Electrostatic','📄|Balloon picks up paper'],['🚤|Buoyant force','🛟|Boat floats']]},
  {title:'Force Truths', icon:'🏋️', type:'swipe', cards:[
    'F|Friction is always bad|It helps us walk and write',
    'T|A force can change an object’s shape',
    'F|Smooth surfaces have more friction|Rough ones do',
    'T|Ball bearings reduce friction',
    'T|Weight is the force of gravity on an object']}
]});

QR.add({cls:8, subject:S, book:B, ch:6, chapter:'Pressure, Winds, Storms and Cyclones', games:[
  {title:'Pressure Formula', icon:'📌', type:'gaps', lines:[
    '📌 Pressure = [force] ÷ [area]',
    '📏 SI unit of pressure is the [pascal].',
    '🌬️ Wind blows from [high] pressure to [low] pressure.'], extra:['mass','volume']},
  {title:'Pressure Truths', icon:'🌪️', type:'swipe', cards:[
    'T|A sharp knife cuts easily — small area, more pressure',
    'F|Liquid pressure decreases with depth|It increases',
    'T|Dams are thicker at the bottom',
    'T|Wide bag straps reduce pressure on shoulders',
    'T|The eye of a cyclone is calm',
    'F|Air exerts no pressure|Air presses in all directions']},
  {title:'Birth of a Cyclone', icon:'🌀', type:'sequence', prompt:'How a cyclone forms', head:'🌊',
   items:['🌊|Warm ocean water','⬆️|Warm, moist air rises','🔽|Low pressure forms below','🌬️|Air rushes in and spins','🌀|Cyclone with a calm eye']}
]});

QR.add({cls:8, subject:S, book:B, ch:7, chapter:'Particulate Nature of Matter', games:[
  {title:'Solid · Liquid · Gas', icon:'🧊', type:'bins',
   bins:['s|🧊|Solid','l|💧|Liquid','g|💨|Gas'],
   items:['s|📦|Fixed shape','s|🧱|Particles tightly packed','s|🪨|Stone','l|🫙|Takes shape of container','l|🍯|Honey','l|🌊|Flows · fixed volume',
     'g|🎈|Fills whole container','g|🗜️|Easily compressed','g|♨️|Steam','g|🏃|Particles far & fast']},
  {title:'Particle Truths', icon:'⚛️', type:'swipe', cards:[
    'T|Gas particles are far apart',
    'F|Particles in solids do not move|They vibrate in place',
    'T|Diffusion is fastest in gases',
    'T|Heating makes particles move faster',
    'F|Sugar in water is destroyed|Its particles spread between water particles']}
]});

QR.add({cls:8, subject:S, book:B, ch:8, chapter:'Nature of Matter: Elements, Compounds and Mixtures', games:[
  {title:'Element, Compound or Mixture?', icon:'⚗️', type:'bins',
   bins:['e|⚛️|Element|one kind of atom','c|🔗|Compound|fixed combination','m|🥗|Mixture|any ratio'],
   items:['e|🫧|Oxygen','e|🔩|Iron','e|🥇|Gold','e|⚫|Carbon','c|💧|Water','c|🧂|Common salt','c|💨|Carbon dioxide','c|🍬|Sugar','m|🌬️|Air','m|🌊|Sea water','m|🟤|Soil','m|🍋|Lemonade']},
  {title:'Odd One Out', icon:'🎯', type:'odd', rounds:[
    ['🫧|Oxygen','🔩|Iron','🥇|Gold','*💧|Water','💧 is a compound · others are elements'],
    ['🌬️|Air','🌊|Sea water','🟤|Soil','*🧂|Common salt','🧂 is a compound · others are mixtures'],
    ['💧|Water','💨|Carbon dioxide','🍬|Sugar','*🥇|Gold','🥇 is an element · others are compounds']]},
  {title:'Symbol Match', icon:'🔤', type:'pairs', pairs:[['|H','|Hydrogen'],['|O','|Oxygen'],['|Na','|Sodium'],['|Fe','|Iron'],['|Cu','|Copper'],['|Au','|Gold']]},
  {title:'Matter Truths', icon:'🧪', type:'swipe', cards:[
    'F|Air is a compound|It is a mixture',
    'T|Parts of a mixture keep their own properties',
    'F|Compounds can be separated by sieving|They need chemical methods',
    'T|Water is always H and O in a fixed ratio']}
]});

QR.add({cls:8, subject:S, book:B, ch:9, chapter:'The Amazing World of Solutes, Solvents and Solutions', games:[
  {title:'Dissolves or Not?', icon:'🥄', type:'bins',
   bins:['s|✅|Soluble in water','i|❌|Insoluble'],
   items:['s|🧂|Salt','s|🍬|Sugar','s|🔵|Copper sulphate','s|🥄|Baking soda','i|🏖️|Sand','i|⚪|Chalk powder','i|🫒|Oil','i|🪵|Sawdust']},
  {title:'Solution Words', icon:'🥤', type:'gaps', lines:[
    '🧂 In salt water, salt is the [solute].',
    '💧 Water is the [solvent] that dissolves it.',
    '🛑 A solution that can’t dissolve more is [saturated].',
    '🔥 Hot water dissolves [more] sugar than cold water.'], extra:['less','dilute']},
  {title:'Solution Truths', icon:'💧', type:'swipe', cards:[
    'T|Water is called the universal solvent',
    'T|Stirring speeds up dissolving',
    'F|A true solution looks cloudy|It is clear',
    'T|Concentrated means more solute in the same solvent']}
]});

QR.add({cls:8, subject:S, book:B, ch:10, chapter:'Light: Mirrors and Lenses', games:[
  {title:'Which Mirror?', icon:'🪞', type:'bins',
   bins:['cc|🥄|Concave mirror|caves in','cx|🔘|Convex mirror|bulges out','p|🪞|Plane mirror|flat'],
   items:['cc|🔦|Torch reflector','cc|🦷|Dentist’s mirror','cc|🪒|Shaving mirror','cx|🚗|Rear-view mirror','cx|🏪|Shop security mirror','cx|🛣️|Mirror at a road bend','p|👗|Dressing mirror','p|🔭|Periscope']},
  {title:'Mirror & Lens Truths', icon:'🔍', type:'swipe', cards:[
    'T|A convex lens can make things look bigger',
    'T|A convex mirror shows a wider area',
    'F|A concave mirror always gives a small image|Close up, it magnifies',
    'T|Light bends when it enters glass',
    'F|A concave lens converges light|It spreads light out']}
]});

QR.add({cls:8, subject:S, book:B, ch:11, chapter:'Keeping Time with the Skies', games:[
  {title:'Sky Clock', icon:'📅', type:'pairs', pairs:[
    ['🔄|Day','🌍|One rotation of Earth'],['🌙|Month','🌗|Cycle of Moon phases'],['☀️|Year','🔁|Earth around the Sun'],
    ['➕|Leap day','📆|29 February'],['🌞|Solstice','⏳|Longest or shortest day'],['⚖️|Equinox','🌗|Equal day and night']]},
  {title:'Calendar Truths', icon:'🗓️', type:'swipe', cards:[
    'T|A lunar month is about 29.5 days',
    'T|A solar year is about 365¼ days',
    'T|A leap year adds a day every 4 years',
    'F|Full moon comes every 7 days|About every 29.5 days',
    'T|The sunrise point shifts along the horizon over a year']}
]});

QR.add({cls:8, subject:S, book:B, ch:12, chapter:'How Nature Works in Harmony', games:[
  {title:'Who Am I in Nature?', icon:'🍄', type:'bins',
   bins:['p|🌿|Producer|makes food','c|🦌|Consumer|eats others','d|🍄|Decomposer|breaks down dead matter'],
   items:['p|🌱|Grass','p|🟢|Algae','p|🥭|Mango tree','c|🦌|Deer','c|🦁|Lion','c|🦗|Grasshopper','c|🧍|Human','d|🍄|Mushroom','d|🦠|Bacteria of decay']},
  {title:'Pond Food Chain', icon:'🐟', type:'sequence', prompt:'Who eats whom in a pond?', head:'🪷',
   items:['🟢|Algae|producer','🦐|Tiny water animals|herbivore','🐟|Fish','🐦|Kingfisher|top consumer']},
  {title:'Harmony Truths', icon:'🌏', type:'swipe', cards:[
    'T|Decomposers return nutrients to soil',
    'F|Removing one species affects no one|Food webs are linked',
    'T|Bees help plants through pollination',
    'T|Energy flows from producers to consumers']}
]});

QR.add({cls:8, subject:S, book:B, ch:13, chapter:'Our Home: Earth, a Unique Life Sustaining Planet', games:[
  {title:'Why Earth Is Special', icon:'🌍', type:'gaps', lines:[
    '🌡️ Earth’s right [distance] from the Sun keeps water liquid.',
    '🌬️ The blanket of air around Earth is the [atmosphere].',
    '🛡️ The ozone layer blocks harmful [ultraviolet] rays.',
    '💧 Most of Earth’s water is in the [oceans].']},
  {title:'Earth Truths', icon:'🌎', type:'swipe', cards:[
    'T|About 97% of Earth’s water is salty',
    'T|Earth is the only known planet with life',
    'F|Greenhouse gases cool the Earth|They trap heat',
    'T|Saving water protects life',
    'F|Fresh water is unlimited|Only a tiny part is usable']}
]});

})();
