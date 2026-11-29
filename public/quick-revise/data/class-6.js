/* CLASS 6 — Science: NCERT Curiosity · Maths: Ganita Prakash (by topic) · English */
(function(){
const {pie, ang} = QR;
const S = 'Science', B = 'Curiosity';

QR.add({cls:6, subject:S, book:B, ch:1, chapter:'The Wonderful World of Science', games:[
  {title:'How Scientists Work', icon:'🔬', type:'sequence', prompt:'The science way', hint:'Order the steps', head:'🔬',
   items:['👀|Observe|notice something','❓|Ask a question|why? how?','💭|Make a guess|hypothesis','🧪|Test it|experiment','✅|Conclude|was the guess right?'],
   reveal:'🔁|Science is a loop|A new answer leads to new questions.'},
  {title:'Science Myths', icon:'💡', type:'swipe', cards:[
    'F|Science happens only in labs|It is everywhere — kitchen, farm, playground',
    'T|Asking questions is the start of science',
    'T|Mistakes help scientists learn',
    'F|Science already knows every answer|Many questions are still open',
    'T|Careful observation is a science skill']}
]});

QR.add({cls:6, subject:S, book:B, ch:2, chapter:'Diversity in the Living World', games:[
  {title:'Herb, Shrub or Tree?', icon:'🌳', type:'bins',
   bins:['h|🌱|Herb|soft green stem','s|🌹|Shrub|hard stem, branches near base','t|🌳|Tree|thick trunk, branches high'],
   items:['h|🌾|Wheat','h|🌿|Mint (pudina)','h|🌱|Grass','h|🍃|Coriander','s|🌹|Rose','s|🌺|Hibiscus','s|🍋|Lemon plant','t|🥭|Mango','t|🌳|Neem','t|🥥|Coconut','t|🌲|Banyan'],
   ideas:['🌱|Herb → small, soft stem','🌹|Shrub → woody, bushy','🌳|Tree → tall, thick trunk']},
  {title:'Leaf Veins & Roots', icon:'🍃', type:'bins',
   bins:['p|〰️|Parallel veins|→ fibrous roots','r|🕸️|Net-like veins|→ taproot'],
   items:['p|🌾|Wheat','p|🌽|Maize','p|🌱|Grass','p|🍌|Banana','p|🧅|Onion','r|🌼|Mustard','r|🥭|Mango','r|🌺|Hibiscus','r|🥕|Carrot','r|🌹|Rose'],
   ideas:['〰️|Parallel venation ↔ fibrous roots','🕸️|Reticulate venation ↔ taproot']},
  {title:'Home & Helpers', icon:'🐪', type:'pairs', prompt:'Match animal ↔ adaptation', pairs:[
    ['🐪|Camel','🦵|Long legs, stores fat in hump'],['🐟|Fish','🫧|Gills & fins'],['🐃|Yak','🧥|Thick hair for cold'],
    ['🌵|Cactus','📍|Spines, not leaves'],['🪷|Lotus','🛟|Floating leaves'],['🐻‍❄️|Polar bear','⚪|White fur, fat layer']],
   ideas:['🏜️|Adaptation = features that suit the habitat']},
  {title:'Odd One Out', icon:'🎯', type:'odd', rounds:[
    ['🌵|Cactus','🐪|Camel','🦎|Lizard','*🐧|Penguin','🐧 lives in cold · others are desert-adapted'],
    ['🐄|Cow','🐐|Goat','*🦁|Lion','🐇|Rabbit','🦁 is a carnivore · others eat plants'],
    ['🐝|Bee','🦋|Butterfly','*🕷️|Spider','🐜|Ant','🕷️ has 8 legs · insects have 6'],
    ['🐟|Fish','🐙|Octopus','🐬|Dolphin','*🐫|Camel','🐫 lives on land · others in water']]}
]});

QR.add({cls:6, subject:S, book:B, ch:3, chapter:'Mindful Eating: A Path to a Healthy Body', games:[
  {title:'Build the Plate', icon:'🍽️', type:'platter',
   tags:{carb:'Carbohydrate', protein:'Protein', fat:'Fat', vit:'Vitamins & Minerals'},
   items:['🍚|Rice|carb','🍞|Bread|carb','🥔|Potato|carb','🌽|Maize|carb','🫓|Roti|carb','🍯|Honey|carb','🍌|Banana|carb|vit',
     '🥚|Egg|protein|fat','🐟|Fish|protein','🫘|Rajma|protein','🍗|Chicken|protein','🥛|Milk|protein|fat vit','🧀|Paneer|protein|fat',
     '🧈|Butter|fat','🥥|Coconut|fat','🫒|Oil|fat','🥜|Peanuts|fat protein',
     '🍊|Orange|vit','🥕|Carrot|vit','🥬|Spinach|vit','🍅|Tomato|vit','🍎|Apple|vit','🍋|Lemon|vit'],
   rounds:['carb|⚡|Carbohydrates|Fill the plate · energy foods|Quick energy. Starch + sugar.',
     'protein|💪|Proteins|Fill the plate · body-builders|Build & repair the body.',
     'fat|🔋|Fats|Fill the plate · energy store|More energy than carbs. Stored for later.',
     'vit|🛡️|Vitamins & Minerals|Fill the plate · protectors|Protect us from diseases.'],
   ideas:['⚡|Carbs → energy','💪|Protein → growth & repair','🔋|Fats → stored energy','🛡️|Vitamins & minerals → protection','🥗|Balanced diet = all + water + roughage']},
  {title:'Missing Nutrient', icon:'🩺', type:'pairs', pairs:[
    ['🥕|Vitamin A','👁️|Poor eyesight'],['🍊|Vitamin C','🦷|Scurvy · bleeding gums'],['☀️|Vitamin D','🦴|Rickets · soft bones'],
    ['🍚|Vitamin B1','🦵|Beriberi · weak muscles'],['🧂|Iodine','🧣|Goitre · swollen neck'],['🥬|Iron','🩸|Anaemia · tiredness']],
   ideas:['🥕|A → eyes','🍊|C → gums','☀️|D → bones','🥬|Iron → blood']},
  {title:'Food Test Lab', icon:'🧪', type:'gaps', lines:[
    '🍚 Iodine on starch turns it [blue-black].',
    '🥚 Copper sulphate + caustic soda turns protein [violet].',
    '🥜 Fat leaves an [oily] patch on paper.',
    '🌾 Millets like bajra and ragi are rich in [fibre].',
    '💧 Water and [roughage] help digestion.']},
  {title:'Food Myths', icon:'🍔', type:'swipe', cards:[
    'F|Junk food every day keeps you strong|High in fat, salt, sugar',
    'T|Millets (bajra, jowar, ragi) are nutritious',
    'F|Only costly food is healthy|Local, seasonal food is healthy',
    'T|Too little iodine can cause goitre',
    'T|Washing hands before eating stops germs']}
]});

QR.add({cls:6, subject:S, book:B, ch:4, chapter:'Exploring Magnets', games:[
  {title:'Magnetic or Not?', icon:'🧲', type:'bins',
   bins:['m|🧲|Attracted|magnetic','n|🚫|Not attracted|non-magnetic'],
   items:['m|🔩|Iron nail','m|📎|Steel paper clip','m|🧷|Safety pin','m|✂️|Scissors blade','m|🪛|Iron screw',
     'n|✏️|Wooden pencil','n|📏|Plastic scale','n|🧽|Rubber eraser','n|🥛|Glass','n|📄|Paper','n|🧵|Cotton thread'],
   ideas:['🧲|Magnets attract iron, nickel, cobalt','🚫|Wood, plastic, glass, paper are non-magnetic']},
  {title:'Magnet Truths', icon:'🧭', type:'swipe', cards:[
    'F|Like poles attract|Like poles repel',
    'T|Every magnet has two poles',
    'F|Breaking a magnet gives a single pole|Each piece gets N and S',
    'T|A freely hanging magnet rests north–south',
    'F|A magnet is strongest in the middle|Strongest at the poles',
    'T|Heating or dropping can weaken a magnet']},
  {title:'Compass Words', icon:'🧭', type:'gaps', lines:[
    '🧭 A [compass] has a tiny magnetic needle.',
    '🧲 Opposite poles [attract] each other.',
    '🧲 Like poles [repel] each other.',
    '⬆️ The north-seeking end is the [north] pole.']}
]});

QR.add({cls:6, subject:S, book:B, ch:5, chapter:'Measurement of Length and Motion', games:[
  {title:'Kinds of Motion', icon:'🎠', type:'bins',
   bins:['l|➡️|Linear|straight line','c|🔄|Circular|around a centre','p|🔁|Periodic|repeats in fixed time'],
   items:['l|🚗|Car on a straight road','l|🍎|Falling apple','l|🚶|March past','c|🎠|Merry-go-round','c|🎡|Giant wheel','c|🌀|Fan blade tip',
     'p|🕰️|Pendulum','p|💓|Heartbeat','p|🛝|Swing']},
  {title:'Small to Big Units', icon:'📏', type:'sequence', prompt:'Smallest → largest unit', head:'📏',
   items:['🐜|Millimetre (mm)|1 mm','📏|Centimetre (cm)|10 mm','🚪|Metre (m)|100 cm','🛣️|Kilometre (km)|1000 m']},
  {title:'Unit Conversions', icon:'🔢', type:'gaps', lines:['📏 1 m = [100] cm','🐜 1 cm = [10] mm','🛣️ 1 km = [1000] m','🌍 SI unit of length is the [metre].'], extra:['60','12']},
  {title:'Measuring Right', icon:'✋', type:'swipe', cards:[
    'F|A handspan is a standard unit|It changes from person to person',
    'T|Keep your eye exactly above the mark|Avoids reading errors',
    'F|You can only measure from the 0 mark|Start at any full mark and subtract',
    'T|A thread helps measure a curved line',
    'T|Ancient Indians used angula and dhanus to measure']}
]});

QR.add({cls:6, subject:S, book:B, ch:6, chapter:'Materials Around Us', games:[
  {title:'See Through It?', icon:'🪟', type:'bins',
   bins:['tp|🪟|Transparent|see clearly','tl|🌫️|Translucent|see partly','op|🧱|Opaque|can\'t see'],
   items:['tp|🪟|Clear glass','tp|💧|Clean water','tp|🌬️|Air','tl|🧈|Butter paper','tl|🌫️|Frosted glass','tl|🧻|Tissue paper',
     'op|🪵|Wood','op|🧱|Brick','op|📕|Book','op|🪨|Stone','op|🍳|Steel plate']},
  {title:'Odd Material', icon:'🎯', type:'odd', rounds:[
    ['🪨|Stone','🧊|Ice','*💧|Water','🪵|Wood','💧 is a liquid · others are solids'],
    ['🥄|Steel spoon','🔔|Bell','🪙|Coin','*🪵|Wood','🪵 has no shine (lustre)'],
    ['🪨|Stone','🔩|Iron nail','🔑|Key','*🍂|Dry leaf','🍂 floats · others sink'],
    ['🍬|Sugar','🧂|Salt','*🏖️|Sand','🥤|Glucose','🏖️ sand does not dissolve in water']]},
  {title:'Material Facts', icon:'🧱', type:'swipe', cards:[
    'T|Sugar dissolves in water',
    'F|Oil mixes completely with water|It forms a separate layer',
    'T|Most metals shine when freshly cut',
    'F|Cotton is harder than iron|Iron is hard; cotton is soft',
    'T|Objects are grouped by shared properties']}
]});

QR.add({cls:6, subject:S, book:B, ch:7, chapter:'Temperature and its Measurement', games:[
  {title:'Which Thermometer?', icon:'🌡️', type:'bins',
   bins:['c|🤒|Clinical|for body','l|🧪|Laboratory|for objects & liquids'],
   items:['c||Range 35–42 °C','c||Has a kink','c||Measures fever','c||Kept in mouth or armpit','l||Range −10 to 110 °C','l||No kink','l||Measures hot water','l||Bulb must not touch the beaker']},
  {title:'Coldest to Hottest', icon:'🔥', type:'sequence', prompt:'Coldest → hottest', head:'🌡️',
   items:['🧊|Melting ice|0 °C','🧍|Human body|≈ 37 °C','☕|Hot tea|≈ 70 °C','♨️|Boiling water|100 °C']},
  {title:'Temperature Truths', icon:'🌡️', type:'swipe', cards:[
    'T|Normal body temperature is about 37 °C',
    'F|Touch tells us the exact temperature|Our feeling can mislead',
    'F|A lab thermometer is used for fever|Use a clinical or digital one',
    'T|Digital thermometers are safer than mercury ones',
    'T|Water boils at 100 °C at sea level']}
]});

QR.add({cls:6, subject:S, book:B, ch:8, chapter:'A Journey through States of Water', games:[
  {title:'The Water Cycle', icon:'🌧️', type:'sequence', prompt:'Follow a water drop', head:'💧',
   items:['☀️|Sun heats water|in seas & rivers','💨|Evaporation|vapour rises','☁️|Condensation|clouds form','🌧️|Precipitation|rain, snow','🌊|Collection|back to rivers & seas'],
   reveal:'🔄|Water cycle|The Sun powers it, again and again.'},
  {title:'Name the Change', icon:'🧊', type:'bins',
   bins:['m|🍦|Melting|solid → liquid','f|🧊|Freezing|liquid → solid','e|💨|Evaporation|liquid → vapour','c|💧|Condensation|vapour → liquid'],
   items:['m|🍦|Ice cream softens','m|🧈|Butter in a hot pan','f|🧊|Water in freezer tray','f|🍡|Making kulfi','e|👕|Wet clothes dry','e|🌤️|Puddle disappears',
     'c|🥤|Drops outside cold glass','c|🌱|Dew on grass','c|🪞|Mirror fogs after bath']},
  {title:'Water Truths', icon:'💧', type:'swipe', cards:[
    'F|Evaporation happens only at 100 °C|It happens at all temperatures',
    'T|Sun and wind dry clothes faster',
    'T|Clouds are made of tiny water drops',
    'F|Water vapour can be seen|It is an invisible gas',
    'T|Ice floats on water']}
]});

QR.add({cls:6, subject:S, book:B, ch:9, chapter:'Methods of Separation in Everyday Life', games:[
  {title:'Separate It!', icon:'🌾', type:'pairs', prompt:'Method ↔ use', pairs:[
    ['✋|Handpicking','🍚|Stones from rice'],['🌬️|Winnowing','🌾|Husk from grain'],['🥣|Sieving','🫓|Bran from flour'],
    ['☕|Filtration','🍃|Tea leaves from tea'],['☀️|Evaporation','🧂|Salt from sea water'],['🥛|Churning','🧈|Butter from curd']]},
  {title:'Clean the Muddy Water', icon:'🫗', type:'sequence', prompt:'Muddy water → clear water', head:'🫗',
   items:['⏳|Sedimentation|mud settles down','🫗|Decantation|pour off top water','🧻|Filtration|filter tiny bits']},
  {title:'Separation Words', icon:'🧲', type:'gaps', lines:[
    '🧲 Iron pins are picked out using a [magnet].',
    '🌾 Grain is separated from stalks by [threshing].',
    '🌬️ Wind blows light husk away in [winnowing].',
    '🧂 Sea water dries in the sun — this is [evaporation].']}
]});

QR.add({cls:6, subject:S, book:B, ch:10, chapter:'Living Creatures: Exploring their Characteristics', games:[
  {title:'Alive or Not?', icon:'🌱', type:'bins',
   bins:['l|🌱|Living','n|🪨|Non-living'],
   items:['l|🐕|Dog','l|🌱|Seedling','l|🍄|Mushroom','l|🐛|Caterpillar','l|🌳|Tree',
     'n|🚗|Car|moves, but does not grow or breathe','n|🔥|Fire','n|☁️|Cloud','n|🪨|Rock','n|🤖|Robot|moves, but is not alive'],
   ideas:['🌱|Living things grow, breathe, respond, reproduce, excrete']},
  {title:'Life Cycle of a Frog', icon:'🐸', type:'sequence', prompt:'Egg → adult frog', head:'🐸',
   items:['🫧|Eggs|in water','〰️|Tadpole|gills & tail','🦵|Tadpole with legs|tail shrinks','🐸|Young frog|lungs','🐸|Adult frog|lays eggs']},
  {title:'Signs of Life', icon:'💚', type:'gaps', lines:[
    '🌱 A seed needs [water], [air] and warmth to germinate.',
    '🌻 A plant bending to sunlight shows [response].',
    '🚽 Removing body waste is [excretion].',
    '🐣 Living beings make young ones — [reproduction].']}
]});

QR.add({cls:6, subject:S, book:B, ch:11, chapter:"Nature's Treasures", games:[
  {title:'Forever or Finished?', icon:'♻️', type:'bins',
   bins:['r|♻️|Renewable|refills naturally','n|⏳|Non-renewable|takes ages to form'],
   items:['r|☀️|Sunlight','r|🌬️|Wind','r|💧|Water','r|🌳|Forests','n|⚫|Coal','n|⛽|Petroleum','n|🔥|Natural gas','n|⛏️|Minerals']},
  {title:"Treasure Truths", icon:'🌍', type:'swipe', cards:[
    'T|Coal formed from plants buried millions of years ago',
    'F|Petroleum will never run out|It is exhaustible',
    'T|Air is a mixture of gases',
    'T|The Sun is Earth’s main source of energy',
    'F|Cutting trees has no effect on rain|Forests help bring rain']},
  {title:'Save Resources', icon:'🌱', type:'gaps', lines:[
    '💡 Switching off fans and lights saves [electricity].',
    '♻️ Reduce, Reuse and [Recycle].',
    '🌳 Trees give us oxygen, wood and [shade].']}
]});

QR.add({cls:6, subject:S, book:B, ch:12, chapter:'Beyond Earth', games:[
  {title:'Planet Parade', icon:'🪐', type:'sequence', prompt:'Nearest to the Sun → farthest', head:'☀️',
   items:['⚫|Mercury|closest','🟡|Venus|hottest','🌍|Earth|our home','🔴|Mars|red planet','🟠|Jupiter|largest','🪐|Saturn|bright rings','🔵|Uranus|ice giant','🔷|Neptune|farthest'],
   reveal:'🪐|8 planets|My Very Educated Mother Just Served Us Noodles'},
  {title:'Sky Watch', icon:'✨', type:'pairs', pairs:[
    ['🥄|Saptarishi (Ursa Major)','✨|7 stars like a ladle'],['⭐|Pole Star (Dhruva)','⬆️|Stays still, shows north'],
    ['🏹|Orion (Mriga)','🎀|3 stars in a belt'],['☀️|Sun','🔥|Nearest star'],['🌙|Moon','🌍|Earth’s natural satellite'],['🌌|Milky Way','🌀|Our galaxy (Akash Ganga)']]},
  {title:'Space Truths', icon:'🌙', type:'swipe', cards:[
    'F|The Moon makes its own light|It reflects sunlight',
    'T|The Sun is a star',
    'T|Jupiter is the largest planet',
    'F|The Pole Star moves across the sky all night|It seems fixed in the north',
    'T|Stars look tiny because they are very far away']}
]});

QR.add({cls:6, subject:'English', icon:'🔤', chapter:'Grammar', games:[
  {title:'Word Sorter', icon:'🔤', type:'bins',
   bins:['n|🏷️|Noun|naming word','v|🏃|Verb|action word','a|🎨|Adjective|describing word'],
   items:['n||Kite','n||River','n||Teacher','n||Delhi','v||Run','v||Write','v||Sing','v||Jump','a||Happy','a||Tall','a||Bright','a||Soft']},
  {title:'One or Many', icon:'👟', type:'pairs', prompt:'Singular ↔ plural', pairs:[['|child','|children'],['|mouse','|mice'],['|leaf','|leaves'],['|tooth','|teeth'],['|box','|boxes'],['|man','|men']]}
]});
})();
