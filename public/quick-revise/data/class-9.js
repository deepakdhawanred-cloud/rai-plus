/* CLASS 9 — Science: NCERT Exploration (2026-27) · Maths (by topic) */
(function(){
const S = 'Science', B = 'Exploration';

QR.add({cls:9, subject:S, book:B, ch:1, chapter:'Exploration: Entering the World of Secondary Science', games:[
  {title:'SI Units', icon:'📏', type:'pairs', pairs:[
    ['📏|Length','|metre (m)'],['⚖️|Mass','|kilogram (kg)'],['⏱️|Time','|second (s)'],
    ['🌡️|Temperature','|kelvin (K)'],['⚡|Electric current','|ampere (A)'],['🧪|Amount of substance','|mole (mol)']]},
  {title:'Science Skills', icon:'🧠', type:'swipe', cards:[
    'T|A model simplifies reality to explain it',
    'F|An estimate is a random guess|It is a reasoned approximate value',
    'T|3 × 10⁸ m/s is written in scientific notation',
    'T|Good predictions can be tested',
    'F|Scientific words mean the same as everyday words|“Work” and “force” have exact meanings']}
]});

QR.add({cls:9, subject:S, book:B, ch:2, chapter:'Cell: The Building Block of Life', games:[
  {title:'Label the Plant Cell', icon:'🔬', type:'label', svg:'plantCell', spots:[
    [12,150,'Cell wall','🧱','rigid outer layer'],[368,105,'Cell membrane','🚪','controls entry & exit'],[95,100,'Nucleus','🧠','control centre · DNA'],
    [235,160,'Vacuole','💧','stores sap; large in plants'],[95,215,'Chloroplast','🌿','photosynthesis'],[335,236,'Mitochondria','🔋','powerhouse · energy'],
    [190,55,'Cytoplasm','🫙','jelly where reactions happen']]},
  {title:'Label the Animal Cell', icon:'🧫', type:'label', svg:'animalCell', spots:[
    [62,150,'Cell membrane','🚪','flexible outer boundary'],[190,190,'Nucleus','🧠','holds DNA, controls the cell'],[112,105,'Mitochondria','🔋','makes energy (ATP)'],
    [130,212,'Golgi apparatus','📦','packs & ships materials'],[305,92,'Lysosome','🧹','digests waste · “suicide bag”'],[258,150,'Endoplasmic reticulum','🛤️','transport network'],
    [315,165,'Cytoplasm','🫙','fluid filling the cell']]},
  {title:'Plant, Animal or Both?', icon:'🌿', type:'bins',
   bins:['p|🌿|Plant cell only','a|🐾|Animal cell only','b|🤝|Both'],
   items:['p||Cell wall','p||Chloroplast','p||Large central vacuole','a||Centrioles','b||Nucleus','b||Cell membrane','b||Mitochondria','b||Ribosomes','b||Golgi apparatus']},
  {title:'Cell Theory', icon:'📜', type:'gaps', lines:[
    '🔬 Cells were first seen by Robert [Hooke] in cork.',
    '🧬 All living things are made of [cells].',
    '🔁 New cells come from [pre-existing] cells.',
    '🦠 Bacteria have no true nucleus — they are [prokaryotes].']}
]});

QR.add({cls:9, subject:S, book:B, ch:3, chapter:'Tissues in Action', games:[
  {title:'Plant Tissue Jobs', icon:'🌿', type:'pairs', pairs:[
    ['🌱|Meristem','📈|Growth at tips'],['🥔|Parenchyma','📦|Storage, packing'],['🌿|Collenchyma','🤸|Flexibility'],
    ['🥥|Sclerenchyma','🪨|Hard strength (husk)'],['⬆️|Xylem','💧|Carries water'],['🔄|Phloem','🍯|Carries food']]},
  {title:'Animal Tissue Types', icon:'🫀', type:'bins',
   bins:['e|🧱|Epithelial|covers & lines','c|🦴|Connective|joins & supports','m|💪|Muscular|moves','n|⚡|Nervous|signals'],
   items:['e||Skin surface','e||Lining of mouth','c||Blood','c||Bone','c||Cartilage','m||Biceps','m||Heart muscle','n||Neuron','n||Spinal cord']},
  {title:'Tissue Truths', icon:'🦴', type:'swipe', cards:[
    'T|Blood is a connective tissue',
    'F|Heart muscle tires quickly|It works lifelong without rest',
    'T|Tendons join muscle to bone',
    'F|Ligaments join muscle to bone|They join bone to bone',
    'T|A tissue is a group of similar cells doing one job']}
]});

QR.add({cls:9, subject:S, book:B, ch:4, chapter:'Describing Motion Around Us', games:[
  {title:'Read the Graph', icon:'📈', type:'pairs', pairs:[
    ['|Distance–time: straight sloping line','|Uniform speed'],['|Distance–time: flat line','|At rest'],
    ['|Velocity–time: flat line','|Constant velocity'],['|Velocity–time: rising straight line','|Uniform acceleration'],
    ['|Area under v–t graph','|Displacement'],['|Slope of v–t graph','|Acceleration']]},
  {title:'Equations of Motion', icon:'🚀', type:'gaps', lines:['v = u + [at]','s = ut + ½ [at²]','v² − u² = [2as]','Acceleration = change in velocity ÷ [time]']},
  {title:'Motion Truths', icon:'🏃', type:'swipe', cards:[
    'T|Displacement can be zero when distance is not|e.g. a round trip',
    'F|Uniform circular motion has constant velocity|Direction keeps changing',
    'T|Acceleration can be negative (retardation)',
    'T|Speed is a scalar; velocity is a vector',
    'F|Distance can be less than displacement|Distance ≥ displacement']}
]});

QR.add({cls:9, subject:S, book:B, ch:5, chapter:'Exploring Mixtures and their Separation', games:[
  {title:'Mix or Pure?', icon:'🧪', type:'bins',
   bins:['ho|🥤|Homogeneous mixture|same throughout','he|🥗|Heterogeneous mixture|parts visible','pu|💎|Pure substance'],
   items:['ho||Salt water','ho||Air','ho||Brass','ho||Vinegar','he||Sand + water','he||Oil + water','he||Soil','pu||Distilled water','pu||Gold','pu||Sugar','pu||Oxygen']},
  {title:'Best Separation Method', icon:'⚗️', type:'pairs', pairs:[
    ['🧂|Salt from sea water','☀️|Evaporation'],['🥛|Cream from milk','🌀|Centrifugation'],['🖊️|Dyes in ink','📜|Chromatography'],
    ['🫒|Oil from water','🧪|Separating funnel'],['🔥|Acetone from water','💨|Distillation'],['⚪|Camphor from salt','☁️|Sublimation']]},
  {title:'Mixture Truths', icon:'🔦', type:'swipe', cards:[
    'F|True solutions show the Tyndall effect|Colloids do',
    'T|Particles in a suspension settle down',
    'T|Alloys are mixtures',
    'T|Milk is a colloid',
    'F|A pure substance can be separated by filtering|It has only one kind of particle']}
]});

QR.add({cls:9, subject:S, book:B, ch:6, chapter:'How Forces Affect Motion', games:[
  {title:'Which Newton Law?', icon:'🍎', type:'bins',
   bins:['1|🛑|1st law|inertia','2|📐|2nd law|F = ma','3|🚀|3rd law|action–reaction'],
   items:['1|🚌|Passengers jerk forward when bus brakes','1|🧺|Dust leaves a carpet when beaten','2|🏏|Fielder pulls hands back to catch','2|⚽|Harder kick, faster ball',
     '3|🚀|Rocket launch','3|🏊|Swimmer pushes water back','3|🔫|Gun recoils']},
  {title:'Force Formulas', icon:'🧮', type:'pairs', pairs:[
    ['|Momentum','|p = mv'],['|Newton’s 2nd law','|F = ma'],['|Gravitation','|F = Gm₁m₂/r²'],['|g on Earth','|≈ 9.8 m/s²'],['|Weight','|W = mg'],['|Impulse','|F × t = change in p']]},
  {title:'Force Truths', icon:'🌍', type:'swipe', cards:[
    'T|A heavier object has more inertia',
    'F|Action and reaction act on the same body|They act on different bodies',
    'F|Your mass changes on the Moon|Weight changes; mass stays',
    'T|Weight on the Moon is about 1/6 of Earth',
    'T|Total momentum is conserved in a collision']}
]});

QR.add({cls:9, subject:S, book:B, ch:7, chapter:'Work, Energy, and Simple Machines', games:[
  {title:'Work Done?', icon:'🏋️', type:'bins',
   bins:['y|✅|Work done|force moves object','n|❌|No work|in physics'],
   items:['y||Lifting a bag up','y||Pulling a cart forward','y||Climbing stairs','n||Pushing a wall that won’t move','n||Thinking hard for an exam','n||Holding a box still']},
  {title:'Lever Classes', icon:'⚖️', type:'bins',
   bins:['1|🎢|Class I|fulcrum in middle','2|🛒|Class II|load in middle','3|🎣|Class III|effort in middle'],
   items:['1|🎠|Seesaw','1|✂️|Scissors','1|🔧|Pliers','2|🌰|Nutcracker','2|🛒|Wheelbarrow','2|🍾|Bottle opener','3|🥢|Tweezers','3|🎣|Fishing rod','3|💪|Human forearm']},
  {title:'Energy Changes', icon:'🔋', type:'pairs', pairs:[
    ['☀️|Solar panel','⚡|Light → electrical'],['🌀|Electric fan','🔄|Electrical → motion'],['🔋|Battery','⚡|Chemical → electrical'],
    ['💡|Bulb','✨|Electrical → light + heat'],['🚲|Dynamo','⚡|Motion → electrical'],['🔥|Burning wood','♨️|Chemical → heat + light']]},
  {title:'Work & Energy Formulas', icon:'🧮', type:'gaps', lines:['W = F × [s]','The unit of power is the [watt].','Kinetic energy = ½ m [v²]','Potential energy = m g [h]','1 J = 1 N × 1 [m]']}
]});

QR.add({cls:9, subject:S, book:B, ch:8, chapter:'Journey Inside the Atom', games:[
  {title:'Label the Atom', icon:'⚛️', type:'label', svg:'atom', spots:[
    [200,196,'Nucleus','🟡','centre; has protons + neutrons'],[180,135,'Proton','🔴','positive charge'],[220,135,'Neutron','⚪','no charge'],
    [320,150,'Electron','🔵','negative; moves in shells'],[200,72,'K shell','1️⃣','holds up to 2 electrons'],[200,30,'L shell','2️⃣','holds up to 8 electrons']]},
  {title:'Who Found What?', icon:'🧑‍🔬', type:'pairs', pairs:[
    ['|J.J. Thomson','|Electron · plum-pudding model'],['|Rutherford','|Nucleus (gold foil)'],['|Niels Bohr','|Electrons in fixed shells'],
    ['|James Chadwick','|Neutron'],['|E. Goldstein','|Canal rays (protons)']]},
  {title:'Electron Shells', icon:'🧮', type:'gaps', lines:['Sodium (11): 2, 8, [1]','Chlorine (17): 2, 8, [7]','The K shell holds at most [2] electrons.','The L shell holds at most [8] electrons.','Oxygen (8): 2, [6]']},
  {title:'Atom Truths', icon:'🔬', type:'swipe', cards:[
    'T|Isotopes have the same atomic number, different mass numbers',
    'T|Isobars have the same mass number',
    'F|Electrons sit inside the nucleus|They move in shells around it',
    'T|Valency depends on outer-shell electrons',
    'F|Most of an atom is solid matter|It is mostly empty space']}
]});

QR.add({cls:9, subject:S, book:B, ch:9, chapter:'Atomic Foundations of Matter', games:[
  {title:'Formula Match', icon:'🧪', type:'pairs', pairs:[['💧|Water','|H₂O'],['💨|Carbon dioxide','|CO₂'],['🧂|Sodium chloride','|NaCl'],['🧴|Ammonia','|NH₃'],['🐚|Calcium carbonate','|CaCO₃'],['⚗️|Sulphuric acid','|H₂SO₄']]},
  {title:'How Many Atoms?', icon:'⚛️', type:'bins',
   bins:['1|1️⃣|Monoatomic','2|2️⃣|Diatomic','p|🔢|Polyatomic'],
   items:['1||He','1||Ne','1||Ar','2||O₂','2||N₂','2||H₂','2||Cl₂','p||O₃','p||P₄','p||S₈']},
  {title:'The Mole', icon:'🧮', type:'gaps', lines:['1 mole = [6.022 × 10²³] particles','Molar mass of water = [18] g/mol','Molar mass of CO₂ = [44] g/mol','Mass is conserved in a reaction — law of conservation of [mass].'], extra:['32','energy']},
  {title:'Chemistry Laws', icon:'📜', type:'swipe', cards:[
    'T|Mass is neither created nor destroyed in a reaction',
    'T|Pure water always has H : O by mass = 1 : 8',
    'F|Atoms of one element have different chemical properties|They behave alike',
    'T|Valency of oxygen is 2']}
]});

QR.add({cls:9, subject:S, book:B, ch:10, chapter:'Sound Waves: Characteristics and Applications', games:[
  {title:'Sound Words', icon:'🔊', type:'pairs', pairs:[
    ['|Frequency','|Pitch'],['|Amplitude','|Loudness'],['|Echo','|Reflected sound'],['|SONAR','|Ultrasound to find depth'],['|Infrasound','|Below 20 Hz'],['|Ultrasound','|Above 20 kHz']]},
  {title:'Path of Sound in the Ear', icon:'👂', type:'sequence', prompt:'Sound → brain', head:'👂',
   items:['👂|Outer ear (pinna)|collects sound','🕳️|Ear canal','🥁|Eardrum|vibrates','🦴|Three tiny bones|amplify','🐌|Cochlea|turns vibrations into signals','🧠|Auditory nerve → brain']},
  {title:'Sound Truths', icon:'🦇', type:'swipe', cards:[
    'F|Sound can travel through vacuum|It needs a medium',
    'T|Sound travels fastest in solids',
    'T|Humans hear about 20 Hz to 20 kHz',
    'T|Bats use ultrasound to find their way',
    'F|Sound in air is a transverse wave|It is longitudinal']}
]});

QR.add({cls:9, subject:S, book:B, ch:11, chapter:'Reproduction: How Life Continues', games:[
  {title:'Asexual Methods', icon:'🦠', type:'pairs', pairs:[
    ['🦠|Binary fission','|Amoeba'],['🫧|Budding','|Hydra, yeast'],['🧩|Fragmentation','|Spirogyra'],
    ['🍞|Spore formation','|Bread mould (Rhizopus)'],['🥔|Vegetative propagation','|Potato, Bryophyllum'],['🪱|Regeneration','|Planaria']]},
  {title:'Label the Flower', icon:'🌸', type:'label', svg:'flower', spots:[
    [200,72,'Stigma','🎯','catches pollen'],[200,118,'Style','🧵','tube to ovary'],[200,166,'Ovary','🥚','has ovules → fruit'],
    [244,88,'Anther','🟡','makes pollen'],[229,130,'Filament','📏','holds anther'],[88,112,'Petal','🌸','attracts insects'],[168,194,'Sepal','🛡️','protects bud']]},
  {title:'Reproduction Truths', icon:'🌱', type:'swipe', cards:[
    'F|Asexual reproduction needs two parents|One parent is enough',
    'T|Offspring of asexual reproduction are nearly identical',
    'T|Fertilisation is the fusion of male and female gametes',
    'T|After fertilisation, the ovary becomes the fruit',
    'T|Sexual reproduction creates variation']}
]});

QR.add({cls:9, subject:S, book:B, ch:12, chapter:'Patterns in Life: Diversity and Classification', games:[
  {title:'Vertebrate Classes', icon:'🐾', type:'bins',
   bins:['f|🐟|Pisces','am|🐸|Amphibia','r|🦎|Reptilia','b|🐦|Aves','m|🐄|Mammalia'],
   items:['f|🦈|Shark','f|🐠|Seahorse|yes, a fish!','am|🐸|Frog','am|🦎|Salamander|amphibian, not a lizard','r|🐍|Snake','r|🐢|Turtle','r|🐊|Crocodile',
     'b|🐧|Penguin|a bird that can’t fly','b|🦅|Eagle','m|🦇|Bat|a mammal that flies','m|🐋|Whale|a mammal in the sea','m|🐬|Dolphin']},
  {title:'Odd One Out', icon:'🎯', type:'odd', rounds:[
    ['🦈|Shark','🐠|Seahorse','🐟|Rohu','*🐬|Dolphin','🐬 is a mammal · others are fish'],
    ['🦅|Eagle','🐧|Penguin','🦜|Parrot','*🦇|Bat','🦇 is a mammal · others are birds'],
    ['🐍|Snake','🐢|Turtle','🐊|Crocodile','*🐸|Frog','🐸 is an amphibian · others are reptiles'],
    ['🦋|Butterfly','🐝|Bee','🦗|Grasshopper','*🐌|Snail','🐌 is a mollusc · others are insects']]},
  {title:'Classification Ladder', icon:'🪜', type:'sequence', prompt:'Biggest group → smallest', head:'🌍',
   items:['|Kingdom','|Phylum','|Class','|Order','|Family','|Genus','|Species'],
   reveal:'🧠|Memory trick|King Philip Came Over For Good Soup'},
  {title:'Naming Life', icon:'🏷️', type:'gaps', lines:['🧍 Humans: Homo [sapiens]','🔤 The genus name starts with a [capital] letter.','🧑‍🔬 Binomial naming was given by Carolus [Linnaeus].','🌍 Whittaker gave the [five] kingdom system.'], extra:['small','three']}
]});

QR.add({cls:9, subject:S, book:B, ch:13, chapter:'Earth as a System: Energy, Matter, and Life', games:[
  {title:"Earth's Spheres", icon:'🌍', type:'bins',
   bins:['a|🌬️|Atmosphere|air','h|🌊|Hydrosphere|water','g|⛰️|Geosphere|rock & soil','b|🌳|Biosphere|life'],
   items:['a||Clouds','a||Wind','h||Ocean','h||Glacier','h||Groundwater','g||Rocks','g||Mountains','g||Soil minerals','b||Forests','b||Microbes','b||Fish']},
  {title:'Earth System Truths', icon:'♻️', type:'swipe', cards:[
    'T|The greenhouse effect keeps Earth warm enough for life',
    'T|Rising CO₂ is warming the planet',
    'T|The Sun drives the water cycle',
    'F|Most plants use nitrogen gas from air directly|Bacteria must fix it first',
    'T|Matter cycles; energy flows']}
]});

})();
