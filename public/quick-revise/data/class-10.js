/* CLASS 10 — Science: NCERT (rationalised) · Maths · Social Science */
(function(){
const {sym} = QR;
const S = 'Science', B = 'NCERT Science';

QR.add({cls:10, subject:S, book:B, ch:1, chapter:'Chemical Reactions and Equations', games:[
  {title:'Reaction Types', icon:'⚗️', type:'bins',
   bins:['c|🤝|Combination|A + B → AB','d|💥|Decomposition|AB → A + B','s|🔀|Displacement|A + BC → AC + B','dd|🔁|Double displacement|AB + CD → AD + CB'],
   items:['c||CaO + H₂O → Ca(OH)₂','c||2H₂ + O₂ → 2H₂O','d||CaCO₃ → CaO + CO₂|heat','d||2AgCl → 2Ag + Cl₂|sunlight',
     's||Fe + CuSO₄ → FeSO₄ + Cu|Fe is more reactive','s||Zn + H₂SO₄ → ZnSO₄ + H₂','dd||Na₂SO₄ + BaCl₂ → BaSO₄↓ + 2NaCl|white precipitate','dd||AgNO₃ + NaCl → AgCl↓ + NaNO₃'],
   ideas:['🤝|Combination → one product','💥|Decomposition needs heat, light or electricity','🔀|More reactive pushes out less reactive']},
  {title:'Reaction Truths', icon:'🔥', type:'swipe', cards:[
    'T|Rusting is an oxidation reaction',
    'T|Respiration is exothermic',
    'F|Balancing changes the formulas|Only the coefficients change',
    'T|Chips packets are filled with nitrogen to stop rancidity',
    'T|Oxidation is gain of oxygen; reduction is loss of oxygen']},
  {title:'Balance It', icon:'⚖️', type:'gaps', lines:['[2]H₂ + O₂ → 2H₂O','Fe + CuSO₄ → FeSO₄ + [Cu]','CaCO₃ → CaO + [CO₂]','Mg + O₂ → 2[MgO]'], extra:['3','O₂','H₂']}
]});

QR.add({cls:10, subject:S, book:B, ch:2, chapter:'Acids, Bases and Salts', games:[
  {title:'pH Ladder', icon:'🌈', type:'sequence', prompt:'Most acidic → most basic', head:'🧪',
   items:['🧪|Gastric juice|pH ≈ 1–2','🍋|Lemon juice|pH ≈ 2.5','💧|Pure water|pH 7','🩸|Blood|pH ≈ 7.4','💊|Milk of magnesia|pH ≈ 10','🧴|Sodium hydroxide|pH ≈ 14'],
   reveal:'🌈|pH scale|< 7 acid · 7 neutral · > 7 base'},
  {title:'Salt Names', icon:'🧂', type:'pairs', pairs:[
    ['🧁|Baking soda','|NaHCO₃'],['🧺|Washing soda','|Na₂CO₃·10H₂O'],['🫧|Bleaching powder','|CaOCl₂'],
    ['🦴|Plaster of Paris','|CaSO₄·½H₂O'],['🧂|Common salt','|NaCl'],['🪨|Gypsum','|CaSO₄·2H₂O']]},
  {title:'Acid–Base Truths', icon:'🧪', type:'swipe', cards:[
    'T|Acid + metal → salt + hydrogen',
    'T|Always add acid to water, not water to acid',
    'F|pH 9 is acidic|It is basic',
    'T|Tooth decay starts when mouth pH falls below 5.5',
    'T|Bee sting is acidic; baking soda soothes it']}
]});

QR.add({cls:10, subject:S, book:B, ch:3, chapter:'Metals and Non-metals', games:[
  {title:'Reactivity Ladder', icon:'🪜', type:'sequence', prompt:'Most reactive → least reactive', head:'🔥',
   items:['|K','|Na','|Mg','|Al','|Zn','|Fe','|Cu','|Au'],
   reveal:'🪜|Reactivity series|A metal displaces any metal below it.'},
  {title:'Odd One Out', icon:'🎯', type:'odd', rounds:[
    ['|Na','|K','|Mg','*|Au','Au is unreactive · others are reactive metals'],
    ['|Sulphur','|Carbon','|Oxygen','*|Mercury','Mercury is a metal · others are non-metals'],
    ['|NaCl','|MgO','|CaCl₂','*|CH₄','CH₄ is covalent · others are ionic']]},
  {title:'Metal Truths', icon:'⚙️', type:'swipe', cards:[
    'T|Ionic compounds conduct electricity when molten',
    'T|Gold and platinum are found free in nature',
    'F|Copper displaces iron from FeSO₄|Cu is less reactive',
    'T|Galvanising coats iron with zinc',
    'T|Sodium is stored under kerosene',
    'F|All metals are solid at room temperature|Mercury is liquid']},
  {title:'Ionic or Covalent?', icon:'🔗', type:'bins',
   bins:['i|⚡|Ionic|transfer of electrons','c|🤝|Covalent|sharing electrons'],
   items:['i||NaCl','i||MgO','i||CaCl₂','c||H₂O','c||CH₄','c||CO₂','c||Cl₂']}
]});

QR.add({cls:10, subject:S, book:B, ch:4, chapter:'Carbon and its Compounds', games:[
  {title:'Functional Groups', icon:'🧬', type:'pairs', pairs:[
    ['|Alcohol','|−OH'],['|Aldehyde','|−CHO'],['|Ketone','|>C=O'],['|Carboxylic acid','|−COOH'],['|Haloalkane','|−Cl, −Br'],['|Alkene','|C=C']]},
  {title:'Saturated or Not?', icon:'🔗', type:'bins',
   bins:['s|➖|Saturated|single bonds','u|🟰|Unsaturated|double/triple bond'],
   items:['s||Methane CH₄','s||Ethane C₂H₆','s||Propane C₃H₈','u||Ethene C₂H₄','u||Ethyne C₂H₂','u||Propene C₃H₆']},
  {title:'Homologous Series', icon:'🪜', type:'sequence', prompt:'Alkanes: 1 C → 5 C', items:['|Methane CH₄','|Ethane C₂H₆','|Propane C₃H₈','|Butane C₄H₁₀','|Pentane C₅H₁₂'],
   reveal:'➕|Each step adds CH₂|Mass rises by 14 u.'},
  {title:'Carbon Truths', icon:'💎', type:'swipe', cards:[
    'T|Carbon forms covalent bonds',
    'F|Soaps clean well in hard water|Detergents do',
    'T|Ethanol + ethanoic acid gives a sweet-smelling ester',
    'F|Diamond conducts electricity|Graphite does',
    'T|Catenation is carbon linking to carbon']}
]});

QR.add({cls:10, subject:S, book:B, ch:5, chapter:'Life Processes', games:[
  {title:'Blood Through the Heart', icon:'🫀', type:'sequence', prompt:'From the body back to the body', head:'🫀',
   items:['🔵|Vena cava|brings used blood','❤️|Right atrium','❤️|Right ventricle','🫁|Lungs|pick up O₂','🔴|Left atrium','❤️|Left ventricle|thickest wall','🔴|Aorta → body'],
   reveal:'🔁|Double circulation|Blood passes the heart twice per round.'},
  {title:'Digestive Enzymes', icon:'🧪', type:'pairs', pairs:[
    ['👄|Salivary amylase','🍚|Starch → sugar'],['🧪|Pepsin','🥩|Proteins'],['🟢|Bile','🫧|Emulsifies fats'],
    ['🔥|HCl in stomach','🦠|Acidic, kills germs'],['🟡|Lipase','🧈|Fats → fatty acids'],['🌀|Trypsin','🥚|Proteins (pancreas)']]},
  {title:'With or Without Oxygen?', icon:'🫁', type:'bins',
   bins:['ae|🫧|Aerobic','an|🚫|Anaerobic'],
   items:['ae||CO₂ + water + lots of energy','ae||Happens in mitochondria','an||Yeast makes ethanol + CO₂','an||Lactic acid in tired muscles','an||Muscle cramps after a sprint']},
  {title:'Nutrition Plate', icon:'🍽️', type:'platter', serve:'Check',
   tags:{auto:'Autotrophic', hetero:'Heterotrophic'},
   items:['🌿|Grass|auto','🟢|Algae|auto','🌻|Sunflower|auto','🌵|Cactus|auto','🐄|Cow|hetero','🍄|Mushroom|hetero','🧍|Human|hetero','🦠|Amoeba|hetero','🪱|Tapeworm|hetero','🧶|Cuscuta (amarbel)|hetero'],
   rounds:['auto|☀️|Autotrophs|Pick the ones that make their own food|Photosynthesis makes food from CO₂ + water.','hetero|🍴|Heterotrophs|Pick the ones that depend on others for food|Saprophytic, parasitic or holozoic.']},
  {title:'Life Process Truths', icon:'💓', type:'swipe', cards:[
    'T|Arteries carry blood away from the heart',
    'F|Veins have the thickest walls|Arteries do; veins have valves',
    'T|The nephron is the unit of the kidney',
    'F|Xylem carries food|Phloem carries food',
    'T|Stomata close to save water']}
]});

QR.add({cls:10, subject:S, book:B, ch:6, chapter:'Control and Coordination', games:[
  {title:'Reflex Arc', icon:'⚡', type:'sequence', prompt:'Touch a hot pan! What happens?', head:'🔥',
   items:['✋|Receptor (skin)|senses heat','➡️|Sensory neuron|signal in','🦴|Spinal cord|relay · decides fast','⬅️|Motor neuron|order out','💪|Effector (muscle)|pulls hand back'],
   reveal:'⚡|Reflex|Spinal cord acts first; the brain knows later.'},
  {title:'Label the Neuron', icon:'🧠', type:'label', svg:'neuron', spots:[
    [42,82,'Dendrite','🌿','receives signals'],[112,186,'Cell body','⚪','main part of the cell'],[112,150,'Nucleus','🟣','controls the cell'],
    [200,150,'Axon','➡️','carries signal away'],[263,150,'Myelin sheath','🟡','insulates, speeds up signal'],[372,150,'Nerve ending','💥','passes signal on']]},
  {title:'Hormone Match', icon:'💉', type:'pairs', pairs:[
    ['|Insulin','|Pancreas · blood sugar'],['|Thyroxine','|Thyroid · needs iodine'],['|Adrenaline','|Adrenal · fight or flight'],
    ['|Growth hormone','|Pituitary'],['|Testosterone','|Testes'],['|Oestrogen','|Ovaries']]},
  {title:'Plant Movements', icon:'🌻', type:'bins',
   bins:['ph|☀️|Phototropism|to light','g|⬇️|Geotropism|to gravity','h|💧|Hydrotropism|to water','c|🧪|Chemotropism|to chemicals'],
   items:['ph||Shoot bends to the window','g||Root grows downward','h||Root grows toward water','c||Pollen tube grows to ovule']},
  {title:'Brain Parts', icon:'🧠', type:'pairs', pairs:[
    ['|Cerebrum','|Thinking, memory'],['|Cerebellum','|Balance, posture'],['|Medulla','|Heartbeat, BP, vomiting'],['|Hypothalamus','|Hunger, body temperature']]}
]});

QR.add({cls:10, subject:S, book:B, ch:7, chapter:'How do Organisms Reproduce?', games:[
  {title:'Label the Flower', icon:'🌸', type:'label', svg:'flower', spots:[
    [200,72,'Stigma','🎯','catches pollen'],[200,118,'Style','🧵','tube to ovary'],[200,166,'Ovary','🥚','ovules → seeds; ovary → fruit'],
    [244,88,'Anther','🟡','makes pollen'],[229,130,'Filament','📏','holds anther'],[88,112,'Petal','🌸','attracts insects'],[168,194,'Sepal','🛡️','protects bud']],
   ideas:['♂️|Stamen = anther + filament','♀️|Pistil = stigma + style + ovary']},
  {title:'From Flower to Fruit', icon:'🍎', type:'sequence', prompt:'Order the events', head:'🐝',
   items:['🐝|Pollination|pollen reaches stigma','🧵|Pollen tube grows','💞|Fertilisation|gametes fuse','🥚|Zygote → embryo','🍎|Ovary becomes fruit']},
  {title:'Asexual Methods', icon:'🦠', type:'bins',
   bins:['f|🦠|Fission','b|🫧|Budding','fr|🧩|Fragmentation','s|🍞|Spores','v|🥔|Vegetative'],
   items:['f||Amoeba','f||Leishmania','b||Hydra','b||Yeast','fr||Spirogyra','s||Rhizopus','v||Bryophyllum leaf','v||Potato eyes']}
]});

QR.add({cls:10, subject:S, book:B, ch:8, chapter:'Heredity', games:[
  {title:"Mendel's Peas", icon:'🫛', type:'gaps', lines:[
    'TT × tt → F1 plants are all [tall].',
    'F2 phenotype ratio (monohybrid) = [3 : 1]',
    'F2 genotype ratio = [1 : 2 : 1]',
    'Dihybrid F2 ratio = [9 : 3 : 3 : 1]'], extra:['dwarf','2 : 1']},
  {title:'Gene Words', icon:'🧬', type:'pairs', pairs:[
    ['|Dominant','|Shows up in hybrid'],['|Recessive','|Hidden in hybrid'],['|Genotype','|Genes, e.g. Tt'],['|Phenotype','|Visible trait'],['|XX','|Female'],['|XY','|Male']]},
  {title:'Heredity Truths', icon:'👶', type:'swipe', cards:[
    'F|The mother decides the child’s sex|The father’s sperm carries X or Y',
    'T|Each parent gives one copy of each gene',
    'T|Variation helps species survive',
    'T|Mendel worked with garden peas']}
]});

QR.add({cls:10, subject:S, book:B, ch:9, chapter:'Light – Reflection and Refraction', games:[
  {title:'Optics Formulas', icon:'🔍', type:'pairs', pairs:[
    ['|Mirror formula','|1/v + 1/u = 1/f'],['|Lens formula','|1/v − 1/u = 1/f'],['|Magnification','|m = h′/h'],
    ['|Power of a lens','|P = 1/f (in m)'],['|Refractive index','|n = c/v'],['|Snell’s law','|sin i / sin r = constant']]},
  {title:'Mirror or Lens Use', icon:'🪞', type:'bins',
   bins:['cm|🥄|Concave mirror','xm|🔘|Convex mirror','xl|🔍|Convex lens','cl|👓|Concave lens'],
   items:['cm||Car headlight reflector','cm||Solar furnace','xm||Rear-view mirror','xm||Shop security mirror','xl||Magnifying glass','xl||Camera lens','cl||Glasses for myopia','cl||Door peephole']},
  {title:'Light Truths', icon:'💡', type:'swipe', cards:[
    'T|A convex mirror always gives a virtual, erect, smaller image',
    'T|Power of a concave lens is negative',
    'T|Light slows down in glass',
    'T|The unit of power of a lens is the dioptre',
    'F|A concave mirror is used as a rear-view mirror|Convex is used']}
]});

QR.add({cls:10, subject:S, book:B, ch:10, chapter:'The Human Eye and the Colourful World', games:[
  {title:'Label the Eye', icon:'👁️', type:'label', svg:'eye', spots:[
    [112,182,'Cornea','🪟','lets light in, bends it most'],[129,106,'Iris','🎨','controls pupil size'],[124,150,'Pupil','⚫','opening for light'],
    [166,150,'Lens','🔍','focuses light'],[330,100,'Retina','🖼️','screen where image forms'],[368,190,'Optic nerve','🧠','carries signal to brain']]},
  {title:'Eye Defects', icon:'👓', type:'pairs', pairs:[
    ['|Myopia','|Can’t see far · concave lens'],['|Hypermetropia','|Can’t see near · convex lens'],['|Presbyopia','|Old age · bifocals'],['|Cataract','|Cloudy lens · surgery']]},
  {title:'Why Does It Happen?', icon:'🌈', type:'pairs', pairs:[
    ['🌈|Rainbow','|Dispersion in raindrops'],['🔵|Blue sky','|Scattering of light'],['✨|Stars twinkle','|Atmospheric refraction'],
    ['🌅|Red sunrise','|Blue scattered away'],['🔺|Prism spectrum','|Dispersion'],['🚦|Red danger lights','|Red scatters least']]},
  {title:'VIBGYOR', icon:'🌈', type:'sequence', prompt:'Most bent → least bent by a prism', items:['🟪|Violet','🫐|Indigo','🟦|Blue','🟩|Green','🟨|Yellow','🟧|Orange','🟥|Red']}
]});

QR.add({cls:10, subject:S, book:B, ch:11, chapter:'Electricity', games:[
  {title:'Electricity Formulas', icon:'⚡', type:'pairs', pairs:[
    ['|Ohm’s law','|V = IR'],['|Series resistance','|R = R₁ + R₂'],['|Parallel resistance','|1/R = 1/R₁ + 1/R₂'],
    ['|Electric power','|P = VI'],['|Heating (Joule)','|H = I²Rt'],['|1 kWh','|3.6 × 10⁶ J']]},
  {title:'Series or Parallel?', icon:'🔌', type:'bins',
   bins:['s|➖|Series','p|🟰|Parallel'],
   items:['s||Same current through all parts','s||One bulb fails → all go off','s||Total resistance increases','p||Same voltage across each part','p||House wiring','p||Total resistance less than smallest']},
  {title:'Circuit Truths', icon:'🔋', type:'swipe', cards:[
    'F|An ammeter is connected in parallel|In series',
    'T|A voltmeter is connected in parallel',
    'T|Longer wire → more resistance',
    'T|Nichrome is used in heaters',
    'F|The unit of current is the volt|It is the ampere']},
  {title:'Circuit Symbols', icon:'🔣', type:'pairs', pairs:[[{html:sym.cell},'|Cell'],[{html:sym.battery},'|Battery'],[{html:sym.resistor},'|Resistor'],[{html:sym.bulb},'|Bulb'],[{html:sym.closed},'|Closed switch']]}
]});

QR.add({cls:10, subject:S, book:B, ch:12, chapter:'Magnetic Effects of Electric Current', games:[
  {title:'Field Line Truths', icon:'🧲', type:'swipe', cards:[
    'T|Magnetic field lines never cross',
    'F|Outside a magnet, field lines go S → N|They go N → S',
    'T|The right-hand thumb rule gives the field direction',
    'T|A solenoid acts like a bar magnet',
    'T|Earthing protects us from shocks']},
  {title:"Fleming's Left Hand", icon:'✋', type:'gaps', lines:['👍 Thumb → [force] (motion)','☝️ Forefinger → magnetic [field]','🖕 Middle finger → [current]'], extra:['voltage']},
  {title:'Home Safety', icon:'🏠', type:'pairs', pairs:[
    ['|Fuse','|Melts on overload'],['|Earth wire','|Leaks current safely to ground'],['|MCB','|Trips on overload'],['|Short circuit','|Live touches neutral'],['|Live wire','|Red (high potential)']]}
]});

QR.add({cls:10, subject:S, book:B, ch:13, chapter:'Our Environment', games:[
  {title:'Build a Food Chain', icon:'🦅', type:'sequence', prompt:'Who eats whom?', head:'🌿',
   items:['🌿|Grass|producer','🦗|Grasshopper|herbivore','🐸|Frog|2° consumer','🐍|Snake|3° consumer','🦅|Eagle|top consumer'],
   reveal:'🔟|10% law|Only about 10% energy passes to the next level.'},
  {title:'Rots or Stays?', icon:'♻️', type:'bins',
   bins:['b|🍂|Biodegradable','n|🧴|Non-biodegradable'],
   items:['b|🍌|Fruit peels','b|📄|Paper','b|👕|Cotton cloth','b|🍃|Leaves','n|🛍️|Plastic bag','n|🍾|Glass bottle','n|🥫|Aluminium can','n|☠️|DDT']},
  {title:'Environment Truths', icon:'🌍', type:'swipe', cards:[
    'T|Ozone forms from oxygen with UV light',
    'T|CFCs damage the ozone layer',
    'F|Toxins concentrate most in producers|Highest at the top level',
    'T|Decomposers recycle nutrients']}
]});

})();
