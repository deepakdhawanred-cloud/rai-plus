/* CLASS 7 — Science: NCERT Curiosity · Maths: Ganita Prakash (by topic) · English */
(function(){
const {sym} = QR;
const S = 'Science', B = 'Curiosity';

QR.add({cls:7, subject:S, book:B, ch:1, chapter:'The Ever-Evolving World of Science', games:[
  {title:'Think Like a Scientist', icon:'🔬', type:'swipe', cards:[
    'T|Scientific ideas can change with new evidence',
    'F|A good scientist never doubts|Questioning is the key skill',
    'T|Recording observations carefully matters',
    'F|One experiment is always enough|Repeat it to be sure',
    'T|Science and daily life are connected']}
]});

QR.add({cls:7, subject:S, book:B, ch:2, chapter:'Exploring Substances: Acidic, Basic and Neutral', games:[
  {title:'Litmus Lab', icon:'🧪', type:'bins',
   bins:['a|🔴|Acidic|blue litmus → red','b|🔵|Basic|red litmus → blue','n|⚪|Neutral|no change'],
   items:['a|🍋|Lemon juice','a|🍶|Vinegar','a|🍊|Orange juice','a|🥣|Curd','b|🧼|Soap solution','b|🪥|Toothpaste','b|💊|Antacid','b|🥛|Lime water',
     'n|💧|Pure water','n|🧂|Salt solution','n|🍬|Sugar solution'],
   ideas:['🍋|Sour taste → acid','🧼|Soapy feel → base','🤝|Acid + base → salt + water']},
  {title:'Lab Tray Sort', icon:'🧺', type:'platter', serve:'Test',
   tags:{acid:'Acidic', base:'Basic', neutral:'Neutral'},
   items:['🍋|Lemon|acid','🍶|Vinegar|acid','🍊|Orange|acid','🥣|Curd|acid','🍅|Tomato|acid','🧼|Soap|base','🪥|Toothpaste|base','💊|Antacid|base','🥛|Lime water|base','🧴|Baking soda water|base','💧|Pure water|neutral','🧂|Salt water|neutral','🍬|Sugar water|neutral'],
   rounds:['acid|🔴|Acids on the tray|Pick everything that turns blue litmus red|Acids taste sour.','base|🔵|Bases on the tray|Pick everything that turns red litmus blue|Bases feel soapy.']},
  {title:'Natural Indicators', icon:'🌺', type:'gaps', lines:[
    '🟡 Turmeric turns [red] in a base.',
    '🌺 China rose turns [green] in a base.',
    '🌺 China rose turns dark pink ([magenta]) in an acid.',
    '🔴 Blue litmus turns red in an [acid].']},
  {title:'Neutralise It', icon:'🐜', type:'pairs', prompt:'Problem ↔ fix', pairs:[
    ['🐜|Ant bite (acid)','🥄|Rub baking soda'],['🔥|Acidity in stomach','💊|Antacid (milk of magnesia)'],
    ['🌾|Acidic soil','⚪|Add lime'],['🍂|Basic soil','🌱|Add organic matter'],['🏭|Acidic factory waste','🧪|Neutralise with a base']],
   ideas:['🤝|Acid + base → salt + water + heat']}
]});

QR.add({cls:7, subject:S, book:B, ch:3, chapter:'Electricity: Circuits and their Components', games:[
  {title:'Conductor or Insulator?', icon:'💡', type:'bins',
   bins:['c|⚡|Conductor|lets current flow','i|🛑|Insulator|blocks current'],
   items:['c|🔌|Copper wire','c|🔩|Iron nail','c|✏️|Pencil lead (graphite)|graphite conducts!','c|🔑|Steel key','c|🥫|Aluminium foil',
     'i|🧽|Rubber','i|📏|Plastic scale','i|🪵|Wood','i|🥛|Glass','i|📄|Paper','i|🧵|Cotton thread']},
  {title:'Circuit Symbols', icon:'🔋', type:'pairs', pairs:[
    [{html:sym.cell},'|Electric cell'],[{html:sym.battery},'|Battery'],[{html:sym.bulb},'|Bulb'],
    [{html:sym.open},'|Switch OFF (open)'],[{html:sym.closed},'|Switch ON (closed)']],
   ideas:['➕|Longer line of a cell = positive terminal']},
  {title:'Circuit Truths', icon:'⚡', type:'swipe', cards:[
    'T|A bulb glows only in a closed circuit',
    'F|Current flows when the switch is open|An open switch breaks the path',
    'T|A battery is two or more cells joined',
    'T|Never touch switches with wet hands',
    'F|The bulb filament is made of plastic|It is a thin metal wire']}
]});

QR.add({cls:7, subject:S, book:B, ch:4, chapter:'The World of Metals and Non-metals', games:[
  {title:'Metal Detector', icon:'🔩', type:'bins',
   bins:['m|🔔|Metal|shiny · sonorous · conducts','nm|🪨|Non-metal|dull · brittle · insulator'],
   items:['m|🔩|Iron','m|🔌|Copper','m|🥇|Gold','m|🥈|Silver','m|🥫|Aluminium','m|🌡️|Mercury|the only liquid metal',
     'nm|🟡|Sulphur','nm|⚫|Carbon (coal)','nm|🫧|Oxygen','nm|🎈|Hydrogen','nm|🟣|Iodine','nm|💎|Diamond|a form of carbon']},
  {title:'Property ↔ Use', icon:'🔨', type:'pairs', pairs:[
    ['🔨|Malleable','🍫|Aluminium foil'],['🧵|Ductile','🔌|Copper wires'],['🔔|Sonorous','🛕|Temple bells'],
    ['🔥|Conducts heat','🍳|Cooking pots'],['✨|Lustrous','💍|Gold jewellery']]},
  {title:'Metal Truths', icon:'🧲', type:'swipe', cards:[
    'T|Rusting needs both air and water',
    'T|Metal oxides are basic',
    'F|Non-metal oxides are basic|They are acidic',
    'F|All non-metals are poor conductors|Graphite conducts electricity',
    'T|Painting iron helps prevent rust']}
]});

QR.add({cls:7, subject:S, book:B, ch:5, chapter:'Changes Around Us: Physical and Chemical', games:[
  {title:'Physical or Chemical?', icon:'🔥', type:'bins',
   bins:['p|🧊|Physical|no new substance','c|⚗️|Chemical|new substance forms'],
   items:['p|🧊|Ice melting','p|📄|Tearing paper','p|🍬|Sugar dissolving','p|🕯️|Wax melting','p|💎|Crystals forming from solution',
     'c|🔥|Burning paper','c|🔩|Iron rusting','c|🍳|Cooking an egg','c|🥛|Milk → curd','c|🍌|Fruit ripening','c|🫧|Baking soda + vinegar fizz']},
  {title:'Change Truths', icon:'🧪', type:'swipe', cards:[
    'T|A new substance forms in a chemical change',
    'F|Melting wax is a chemical change|It is physical — burning wax is chemical',
    'T|Physical changes can often be reversed',
    'T|Galvanising coats iron with zinc to stop rust',
    'F|Rusting is a physical change|Rust is a new substance']},
  {title:'Signs of Change', icon:'👀', type:'gaps', lines:[
    '🫧 Gas bubbles, colour change or heat can show a [chemical] change.',
    '🔩 Rust forms when iron reacts with oxygen and [water].',
    '🧂 Getting pure salt crystals from solution is [crystallisation].']}
]});

QR.add({cls:7, subject:S, book:B, ch:6, chapter:'Adolescence: A Stage of Growth and Change', games:[
  {title:'Growing Up Right', icon:'🌱', type:'swipe', cards:[
    'F|Everyone’s body changes at the same age|It differs from person to person',
    'T|Hormones guide changes during puberty',
    'T|A balanced diet matters most in these years',
    'T|Daily bathing and clean clothes keep you healthy',
    'T|Talking to a trusted adult helps with worries',
    'F|Skipping meals helps you grow well|Growing bodies need regular meals']},
  {title:'Body Words', icon:'🧠', type:'gaps', lines:[
    '🧪 Chemical messengers in the body are [hormones].',
    '🗣️ The voice box is the [larynx].',
    '🥬 Iron-rich food helps make healthy [blood].',
    '🥛 Calcium keeps [bones] strong.']}
]});

QR.add({cls:7, subject:S, book:B, ch:7, chapter:'Heat Transfer in Nature', games:[
  {title:'Heat on the Move', icon:'🔥', type:'bins',
   bins:['cd|🥄|Conduction|by touch','cv|🌊|Convection|by flow','rd|☀️|Radiation|by rays'],
   items:['cd|🍳|Pan handle gets hot','cd|🥄|Spoon in hot tea','cd|🧊|Ice melts in hand','cv|🌬️|Sea breeze','cv|🫧|Boiling water swirls','cv|🎈|Hot air rises up',
     'rd|🌍|Sun warms Earth','rd|🔥|Warmth near a bonfire','rd|👕|Dark shirt feels hotter'],
   ideas:['🥄|Solids → conduction','🌊|Liquids & gases → convection','☀️|No medium needed → radiation']},
  {title:'How a Sea Breeze Forms', icon:'🌊', type:'sequence', prompt:'Daytime at the beach', head:'🏖️',
   items:['☀️|Sun heats land faster|land gets hot','⬆️|Hot air over land rises|low pressure','🌊|Cool air from sea moves in|fills the gap','🌬️|Sea breeze blows|sea → land']},
  {title:'Heat Truths', icon:'🌡️', type:'swipe', cards:[
    'T|Land heats up faster than water',
    'F|Land breeze blows during the day|It blows at night',
    'T|Dark colours absorb more heat',
    'F|Woollen clothes produce heat|They trap air and stop heat escaping',
    'T|Metals are good conductors of heat']}
]});

QR.add({cls:7, subject:S, book:B, ch:8, chapter:'Measurement of Time and Motion', games:[
  {title:'Steady or Not?', icon:'🚆', type:'bins',
   bins:['u|➡️|Uniform|same speed, straight line','n|📈|Non-uniform|speed changes'],
   items:['u|🚗|Car on empty highway at a steady 60 km/h','u|🛗|Escalator moving steadily','u|🏃|Runner at constant speed on a straight track',
     'n|🚆|Train leaving a station','n|🚌|Bus in traffic','n|🪨|Falling stone','n|⚽|Ball rolling to a stop']},
  {title:'Clocks Through Time', icon:'⏳', type:'pairs', pairs:[
    ['☀️|Sundial','🌗|Shadow of the Sun'],['⏳|Sand clock','🏖️|Falling sand'],['💧|Water clock (ghatika)','🫗|Dripping/sinking in water'],
    ['🕰️|Pendulum clock','↔️|Regular swings'],['⌚|Quartz watch','💎|Vibrating crystal']]},
  {title:'Speed & Time', icon:'⏱️', type:'gaps', lines:[
    '🚗 Speed = [distance] ÷ [time]',
    '⏱️ The SI unit of time is the [second].',
    '🏁 The SI unit of speed is [m/s].',
    '🕰️ Time for one full swing is the [time period].'], extra:['km','mass']}
]});

QR.add({cls:7, subject:S, book:B, ch:9, chapter:'Life Processes in Animals', games:[
  {title:"Food's Journey", icon:'🍎', type:'sequence', prompt:'Where does food go?', head:'🍎',
   items:['👄|Mouth|chew + saliva','⬇️|Food pipe|push down','🧪|Stomach|acid + juices','🌀|Small intestine|absorbs food','💧|Large intestine|absorbs water','🚪|Anus|waste out'],
   reveal:'🌀|Digestive tract|Most digestion and absorption happens in the small intestine.'},
  {title:'Organ ↔ Job', icon:'🫁', type:'pairs', pairs:[
    ['👄|Saliva','🍚|Starts starch digestion'],['🧪|Stomach','🥩|Acid + protein digestion'],['🟤|Liver','🟢|Makes bile for fats'],
    ['🌀|Small intestine','🧲|Villi absorb food'],['💧|Large intestine','💦|Absorbs water'],['🫁|Lungs','🫧|Exchange O₂ and CO₂']]},
  {title:'Breathing Path', icon:'🫁', type:'sequence', prompt:'Air goes in…', head:'👃',
   items:['👃|Nostrils|air enters','🫗|Windpipe (trachea)|air tube','🌳|Bronchi|branches','🫧|Air sacs (alveoli)|O₂ into blood']},
  {title:'Animal Truths', icon:'🐄', type:'swipe', cards:[
    'T|Cows chew the cud|They are ruminants',
    'F|Digestion starts in the stomach|It starts in the mouth',
    'T|Amoeba captures food with false feet',
    'F|We breathe out only carbon dioxide|Exhaled air has more CO₂, but also N₂ and O₂',
    'T|Fish breathe using gills']}
]});

QR.add({cls:7, subject:S, book:B, ch:10, chapter:'Life Processes in Plants', games:[
  {title:'Plant Kitchen', icon:'🌿', type:'gaps', lines:[
    '🍃 Plants make food in their [leaves].',
    '☀️ Photosynthesis needs carbon dioxide, water and [sunlight].',
    '🟢 The green pigment [chlorophyll] traps light.',
    '🫧 Photosynthesis releases [oxygen].',
    '🟤 Iodine turns [starch] blue-black in a leaf test.']},
  {title:'Plant Part ↔ Job', icon:'🌱', type:'pairs', pairs:[
    ['🌱|Root hairs','💧|Absorb water'],['⬆️|Xylem','🚰|Carries water up'],['🔄|Phloem','🍯|Carries food'],
    ['🕳️|Stomata','🫧|Gas exchange'],['💨|Transpiration','☁️|Water vapour out of leaves'],['🟢|Chlorophyll','☀️|Traps sunlight']]},
  {title:'Plant Truths', icon:'🌻', type:'swipe', cards:[
    'T|Plants respire day and night',
    'F|Plants take food from the soil|They make food; soil gives water and minerals',
    'T|Transpiration helps pull water up',
    'T|Stomata open and close with guard cells',
    'F|Plants need no oxygen|They respire too']}
]});

QR.add({cls:7, subject:S, book:B, ch:11, chapter:'Light: Shadows and Reflections', games:[
  {title:'Glows or Not?', icon:'🔦', type:'bins',
   bins:['l|☀️|Luminous|gives its own light','n|🌙|Non-luminous|reflects light'],
   items:['l|☀️|Sun','l|🕯️|Candle flame','l|💡|Glowing bulb','l|✨|Firefly','l|⭐|Star','n|🌙|Moon','n|🪞|Mirror','n|📕|Book','n|🪑|Chair']},
  {title:'Light Truths', icon:'💡', type:'swipe', cards:[
    'T|A shadow forms when light is blocked',
    'F|A red ball casts a red shadow|Shadows are always dark',
    'T|A pinhole camera gives an upside-down image',
    'F|Light bends around corners easily|It travels in straight lines',
    'T|A plane mirror image is erect and the same size',
    'T|A mirror swaps left and right']},
  {title:'Reflection Rules', icon:'🪞', type:'gaps', lines:[
    '➡️ Light travels in a [straight] line.',
    '📐 Angle of incidence = angle of [reflection].',
    '🚑 AMBULANCE is written [reversed] on the front of the van.',
    '🧱 An opaque object forms a [shadow].']}
]});

QR.add({cls:7, subject:S, book:B, ch:12, chapter:'Earth, Moon and the Sun', games:[
  {title:'Moon Phases', icon:'🌕', type:'sequence', prompt:'New moon → full moon', head:'🌑',
   items:['🌑|New moon','🌒|Waxing crescent','🌓|First quarter','🌔|Waxing gibbous','🌕|Full moon'],
   reveal:'🌕|≈ 15 days|New moon to full moon. Then it wanes back.'},
  {title:'Sky Movements', icon:'🌍', type:'pairs', pairs:[
    ['🔄|Rotation of Earth','🌗|Day and night'],['☀️|Revolution of Earth','📅|One year'],['🌑|Solar eclipse','🌙|Moon between Sun & Earth'],
    ['🌕|Lunar eclipse','🌍|Earth between Sun & Moon'],['🌅|Sun rises in the east','➡️|Earth spins west → east']]},
  {title:'Sky Truths', icon:'🌙', type:'swipe', cards:[
    'F|The Moon changes its actual shape|We see different lit parts',
    'F|It is safe to watch a solar eclipse with bare eyes|Never look at the Sun directly',
    'T|Earth takes about 365¼ days to go round the Sun',
    'T|The Moon takes about a month to orbit Earth']}
]});

QR.add({cls:7, subject:'English', icon:'⏰', chapter:'Grammar', games:[
  {title:'Time Travel (Tenses)', icon:'⏰', type:'bins',
   bins:['pa|⏪|Past','pr|⏺️|Present','fu|⏩|Future'],
   items:['pa||She went home.','pa||They played cricket.','pr||He is eating.','pr||I like mangoes.','fu||We will travel.','fu||I shall write.','pa||It rained yesterday.','fu||They are going to sing.']}
]});
})();
