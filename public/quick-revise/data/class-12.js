/* CLASS 12 — Physics, Chemistry, Biology (NCERT, rationalised) */
(function(){
const {sym} = QR;
const P = 'Physics', C = 'Chemistry', Bi = 'Biology';

/* ======================= PHYSICS ======================= */
QR.add({cls:12, subject:P, ch:1, chapter:'Electric Charges and Fields', games:[
  {title:'Field Formulas', icon:'⚡', type:'pairs', pairs:[['|Coulomb’s law','|F = kq₁q₂/r²'],['|Field of point charge','|E = kq/r²'],['|Gauss’s law','|Φ = q/ε₀'],['|Infinite line charge','|E = λ/2πε₀r'],['|Infinite plane sheet','|E = σ/2ε₀'],['|Dipole moment','|p = q × 2a']]},
  {title:'Charge Truths', icon:'🎈', type:'swipe', cards:['T|Charge is quantised: q = ne','T|Field lines never form closed loops','F|Field inside a charged conductor is maximum|It is zero','T|A dipole in a uniform field feels torque but no net force','F|Field lines can cross|Never']}
]});
QR.add({cls:12, subject:P, ch:2, chapter:'Electrostatic Potential and Capacitance', games:[
  {title:'Capacitor Formulas', icon:'🔋', type:'pairs', pairs:[['|Parallel plate C','|ε₀A/d'],['|Energy stored','|½CV²'],['|Series capacitors','|1/C = 1/C₁ + 1/C₂'],['|Parallel capacitors','|C = C₁ + C₂'],['|With dielectric','|C = Kε₀A/d'],['|Potential of point charge','|V = kq/r']]},
  {title:'Potential Truths', icon:'🗻', type:'swipe', cards:['T|Equipotential surfaces are perpendicular to field lines','T|No work is done moving a charge on an equipotential surface','F|A dielectric reduces capacitance|It increases it','T|Electric field points toward decreasing potential']}
]});
QR.add({cls:12, subject:P, ch:3, chapter:'Current Electricity', games:[
  {title:'Circuit Laws', icon:'🔌', type:'pairs', pairs:[['|Ohm’s law','|V = IR'],['|Resistivity','|R = ρl/A'],['|Drift velocity','|I = neAv_d'],['|Kirchhoff’s 1st law','|Charge conservation (junction)'],['|Kirchhoff’s 2nd law','|Energy conservation (loop)'],['|Wheatstone bridge balance','|P/Q = R/S']]},
  {title:'Resistance & Temperature', icon:'🌡️', type:'bins',
   bins:['u|⬆️|R rises with heat','d|⬇️|R falls with heat','s|➖|Almost constant'],
   items:['u||Copper','u||Tungsten filament','d||Silicon','d||Germanium','s||Manganin','s||Constantan']},
  {title:'Current Truths', icon:'⚡', type:'swipe', cards:['T|Drift speed is very small (mm/s)','T|EMF is greater than terminal voltage while discharging','F|Resistivity depends on length|R does; ρ does not','T|Cells in parallel give more current capacity']}
]});
QR.add({cls:12, subject:P, ch:4, chapter:'Moving Charges and Magnetism', games:[
  {title:'Magnetic Formulas', icon:'🧲', type:'pairs', pairs:[['|Biot–Savart','|dB = μ₀Idl sinθ / 4πr²'],['|Long straight wire','|B = μ₀I/2πr'],['|Centre of loop','|B = μ₀I/2R'],['|Solenoid','|B = μ₀nI'],['|Lorentz force','|F = q(v × B)'],['|Cyclotron frequency','|qB/2πm']]},
  {title:'Meters', icon:'🎛️', type:'pairs', pairs:[['|Galvanometer → ammeter','|Small shunt in parallel'],['|Galvanometer → voltmeter','|Large resistance in series'],['|Ideal ammeter','|Zero resistance'],['|Ideal voltmeter','|Infinite resistance']]},
  {title:'Magnetism Truths', icon:'🔄', type:'swipe', cards:['T|Magnetic force does no work on a moving charge','T|Parallel currents attract','F|Antiparallel currents attract|They repel','T|A charge moving along B feels no force']}
]});
QR.add({cls:12, subject:P, ch:5, chapter:'Magnetism and Matter', games:[
  {title:'Magnetic Materials', icon:'🧲', type:'bins',
   bins:['d|↩️|Diamagnetic|weakly repelled','p|➡️|Paramagnetic|weakly attracted','f|🧲|Ferromagnetic|strongly attracted'],
   items:['d||Bismuth','d||Copper','d||Water','p||Aluminium','p||Oxygen','f||Iron','f||Nickel','f||Cobalt']},
  {title:'Earth & Magnet Truths', icon:'🌍', type:'swipe', cards:['T|Susceptibility of diamagnets is negative','T|Ferromagnets become paramagnetic above Curie temperature','F|Magnetic monopoles have been found|None found','T|Soft iron is used for electromagnet cores']}
]});
QR.add({cls:12, subject:P, ch:6, chapter:'Electromagnetic Induction', games:[
  {title:'Induction Laws', icon:'🌀', type:'pairs', pairs:[['|Faraday’s law','|ε = −dΦ/dt'],['|Lenz’s law','|Opposes the change'],['|Motional EMF','|ε = Blv'],['|Self-inductance energy','|½LI²'],['|Eddy currents','|Induction braking'],['|Flux','|Φ = BA cosθ']]},
  {title:'Induction Truths', icon:'⚡', type:'swipe', cards:['T|Lenz’s law follows conservation of energy','T|Laminated cores reduce eddy current loss','F|A steady magnet near a coil makes current|Flux must change','T|Unit of inductance is the henry']}
]});
QR.add({cls:12, subject:P, ch:7, chapter:'Alternating Current', games:[
  {title:'AC Formulas', icon:'〰️', type:'pairs', pairs:[['|rms current','|I₀/√2'],['|Inductive reactance','|X_L = ωL'],['|Capacitive reactance','|X_C = 1/ωC'],['|Resonance frequency','|1/2π√(LC)'],['|Power factor','|cos φ'],['|Transformer ratio','|Vs/Vp = Ns/Np']]},
  {title:'Phase', icon:'📈', type:'bins',
   bins:['r|🟰|V and I in phase','l|⏪|I lags V by 90°','c|⏩|I leads V by 90°'],
   items:['r||Pure resistor','r||LCR at resonance','l||Pure inductor','c||Pure capacitor']},
  {title:'AC Truths', icon:'🔌', type:'swipe', cards:['T|A step-up transformer has more secondary turns','T|Ideal inductor uses no average power','F|A capacitor blocks AC|It blocks DC; passes AC','T|Power is sent at high voltage to cut losses']}
]});
QR.add({cls:12, subject:P, ch:8, chapter:'Electromagnetic Waves', games:[
  {title:'EM Spectrum Ladder', icon:'🌈', type:'sequence', prompt:'Shortest → longest wavelength', head:'〰️',
   items:['☢️|Gamma rays|nuclear','🦴|X-rays|bone scans','🧴|Ultraviolet|sunburn','🌈|Visible|VIBGYOR','🔥|Infrared|heat','📡|Microwaves|radar · oven','📻|Radio waves|broadcast'],
   reveal:'⚡|λ ↑ → energy ↓|Gamma has the most energy; radio the least.'},
  {title:'Wave ↔ Use', icon:'📡', type:'pairs', pairs:[['📻|Radio waves','|Broadcasting'],['📡|Microwaves','|Radar, ovens'],['🔥|Infrared','|TV remote, night vision'],['🧴|Ultraviolet','|Water purification'],['🦴|X-rays','|Medical imaging'],['☢️|Gamma rays','|Cancer treatment']]},
  {title:'EM Truths', icon:'〰️', type:'swipe', cards:['T|EM waves are transverse','T|They need no medium','T|c = 1/√(μ₀ε₀)','F|E and B in an EM wave are parallel|They are perpendicular']}
]});
QR.add({cls:12, subject:P, ch:9, chapter:'Ray Optics and Optical Instruments', games:[
  {title:'Optics Formulas', icon:'🔍', type:'pairs', pairs:[['|Mirror formula','|1/v + 1/u = 1/f'],['|Lens maker’s','|1/f = (n−1)(1/R₁ − 1/R₂)'],['|Critical angle','|sin C = 1/n'],['|Prism (min deviation)','|n = sin((A+D)/2) / sin(A/2)'],['|Lenses in contact','|P = P₁ + P₂'],['|Telescope magnification','|f₀/fₑ']]},
  {title:'Total Internal Reflection', icon:'💎', type:'bins',
   bins:['y|💎|Uses TIR','n|🚫|Does not'],
   items:['y||Optical fibre','y||Sparkle of diamond','y||Mirage','y||Totally reflecting prism','n||Plane mirror image','n||Magnifying glass']},
  {title:'Optics Truths', icon:'🔭', type:'swipe', cards:['T|TIR needs light going from denser to rarer medium','T|Large aperture telescopes have better resolution','F|Focal length of a lens is same in water|It increases','T|Reflecting telescopes avoid chromatic aberration']}
]});
QR.add({cls:12, subject:P, ch:10, chapter:'Wave Optics', games:[
  {title:'Wave Optics Formulas', icon:'〰️', type:'pairs', pairs:[['|Fringe width (YDSE)','|β = λD/d'],['|Brewster’s law','|tan iB = n'],['|Malus’ law','|I = I₀cos²θ'],['|Bright fringe','|Path difference = nλ'],['|Dark fringe','|(n + ½)λ']]},
  {title:'Light Truths', icon:'🔦', type:'swipe', cards:['T|Huygens: each point on a wavefront is a new source','T|Polarisation shows light is transverse','F|Two bulbs give a steady interference pattern|They are not coherent','T|Diffraction is clearer when slit ≈ wavelength']}
]});
QR.add({cls:12, subject:P, ch:11, chapter:'Dual Nature of Radiation and Matter', games:[
  {title:'Photoelectric Effect', icon:'💡', type:'gaps', lines:['E = h[ν]','Kmax = hν − [φ₀]','de Broglie: λ = h ÷ [p]','Stopping potential depends on light [frequency].'], extra:['intensity','m']},
  {title:'Photo Truths', icon:'⚛️', type:'swipe', cards:['F|Brighter light gives faster photoelectrons|It gives more of them','T|Below threshold frequency, no electrons emerge','T|Photoelectric emission is instant','T|Davisson–Germer showed electrons behave as waves']}
]});
QR.add({cls:12, subject:P, ch:12, chapter:'Atoms', games:[
  {title:'Hydrogen Series', icon:'🌈', type:'pairs', pairs:[['|Lyman series','|Ultraviolet (n → 1)'],['|Balmer series','|Visible (n → 2)'],['|Paschen series','|Infrared (n → 3)'],['|Ground state energy','|−13.6 eV'],['|Bohr radius','|0.53 Å']]},
  {title:'Atom Model Truths', icon:'⚛️', type:'swipe', cards:['T|Angular momentum is quantised: mvr = nh/2π','T|Rutherford’s experiment showed a tiny, dense nucleus','F|Electron energy rises with smaller n|It is more negative','T|Most alpha particles passed straight through gold foil']}
]});
QR.add({cls:12, subject:P, ch:13, chapter:'Nuclei', games:[
  {title:'Fission or Fusion?', icon:'☢️', type:'bins',
   bins:['fi|💥|Fission|heavy splits','fu|☀️|Fusion|light joins'],
   items:['fi||Nuclear reactor','fi||Uranium-235 + neutron','fi||Chain reaction','fu||Energy of the Sun','fu||Hydrogen → helium','fu||Needs very high temperature']},
  {title:'Nuclear Words', icon:'⚛️', type:'pairs', pairs:[['|Mass defect','|Mass lost in binding'],['|Binding energy','|Δm × c²'],['|Nuclear radius','|R = R₀A^⅓'],['|1 u','|931.5 MeV'],['|Isotopes','|Same Z, different A']]},
  {title:'Nuclear Truths', icon:'💥', type:'swipe', cards:['T|Binding energy per nucleon peaks near iron','T|Nuclear density is almost the same for all nuclei','F|Nuclear force is long-range|Very short range','T|Moderators slow neutrons in reactors']}
]});
QR.add({cls:12, subject:P, ch:14, chapter:'Semiconductor Electronics', games:[
  {title:'n-type or p-type?', icon:'🔬', type:'bins',
   bins:['n|➖|n-type|extra electrons','p|➕|p-type|extra holes'],
   items:['n||Si doped with phosphorus','n||Si doped with arsenic','n||Pentavalent impurity','p||Si doped with boron','p||Si doped with aluminium','p||Trivalent impurity']},
  {title:'Diode Words', icon:'💡', type:'pairs', pairs:[['|Forward bias','|p to +, current flows'],['|Reverse bias','|Tiny current'],['|Depletion region','|No free carriers'],['|Rectifier','|AC → DC'],['|Band gap of Si','|≈ 1.1 eV']]},
  {title:'Semiconductor Truths', icon:'🔌', type:'swipe', cards:['T|Conductivity of semiconductors rises with temperature','T|A full-wave rectifier uses both halves of AC','F|Insulators have a tiny band gap|Large (> 3 eV)','T|Doping increases conductivity']}
]});

/* ======================= CHEMISTRY ======================= */
QR.add({cls:12, subject:C, ch:1, chapter:'Solutions', games:[
  {title:'Colligative Properties', icon:'🧂', type:'pairs', pairs:[['|Relative lowering of VP','|= mole fraction of solute'],['|Boiling point elevation','|ΔTb = Kb·m'],['|Freezing point depression','|ΔTf = Kf·m'],['|Osmotic pressure','|π = CRT'],['|van’t Hoff factor','|i'],['|Henry’s law','|p = KH·x']]},
  {title:'Raoult Deviations', icon:'📈', type:'bins',
   bins:['p|⬆️|Positive deviation','n|⬇️|Negative deviation'],
   items:['p||Ethanol + water','p||Acetone + CS₂','p||Forms minimum-boiling azeotrope','n||Chloroform + acetone','n||HNO₃ + water','n||Forms maximum-boiling azeotrope']},
  {title:'Solution Truths', icon:'💧', type:'swipe', cards:['T|Salting roads melts ice by lowering freezing point','T|Reverse osmosis is used to purify water','F|Molarity is temperature independent|Molality is','T|Divers get “bends” from dissolved N₂']}
]});
QR.add({cls:12, subject:C, ch:2, chapter:'Electrochemistry', games:[
  {title:'Cell Words', icon:'🔋', type:'pairs', pairs:[['|Anode (galvanic)','|Oxidation'],['|Cathode','|Reduction'],['|Nernst equation','|E = E° − (0.059/n) log Q'],['|ΔG°','|−nFE°'],['|1 Faraday','|96 487 C/mol'],['|Salt bridge','|Keeps neutrality']]},
  {title:'Batteries', icon:'🔌', type:'bins',
   bins:['p|1️⃣|Primary (not rechargeable)','s|🔁|Secondary (rechargeable)','f|⛽|Fuel cell'],
   items:['p||Dry cell (Leclanché)','p||Mercury cell','s||Lead storage battery','s||Ni–Cd cell','f||H₂–O₂ cell in spacecraft']},
  {title:'Electro Truths', icon:'⚡', type:'swipe', cards:['T|Molar conductivity increases on dilution','T|SHE has E° = 0 V','F|Corrosion is a reduction process|It is oxidation of the metal','T|Kohlrausch’s law helps find Λ° of weak electrolytes']}
]});
QR.add({cls:12, subject:C, ch:3, chapter:'Chemical Kinetics', games:[
  {title:'Order Clues', icon:'⏱️', type:'pairs', pairs:[['|Zero order half-life','|t½ = [R]₀/2k'],['|First order half-life','|t½ = 0.693/k'],['|Unit of k (zero order)','|mol L⁻¹ s⁻¹'],['|Unit of k (first order)','|s⁻¹'],['|Arrhenius equation','|k = Ae^(−Ea/RT)']]},
  {title:'Kinetics Truths', icon:'🧪', type:'swipe', cards:['T|Rate usually doubles for every 10 °C rise','T|Catalysts lower activation energy','F|Order must equal stoichiometric coefficients|It is found by experiment','T|Radioactive decay is first order','T|Molecularity cannot be zero']}
]});
QR.add({cls:12, subject:C, ch:4, chapter:'The d- and f-Block Elements', games:[
  {title:'Transition Truths', icon:'⚙️', type:'swipe', cards:['T|Transition metals show variable oxidation states','T|Coloured ions come from d–d transitions','F|Zn²⁺ salts are coloured|d¹⁰ — colourless','T|Lanthanoid contraction makes Zr and Hf similar in size','T|Mn shows the highest oxidation state (+7) in 3d series']},
  {title:'Compound Match', icon:'🧪', type:'pairs', pairs:[['|KMnO₄','|Purple, strong oxidant'],['|K₂Cr₂O₇','|Orange, oxidant'],['|Cu²⁺ (aq)','|Blue'],['|Fe catalyst','|Haber process'],['|V₂O₅','|Contact process'],['|Sc³⁺','|Colourless (d⁰)']]}
]});
QR.add({cls:12, subject:C, ch:5, chapter:'Coordination Compounds', games:[
  {title:'Ligand Types', icon:'🔗', type:'bins',
   bins:['m|1️⃣|Monodentate','b|2️⃣|Bidentate','h|6️⃣|Hexadentate'],
   items:['m||NH₃','m||H₂O','m||Cl⁻','m||CN⁻','b||Ethylenediamine (en)','b||Oxalate (ox)','h||EDTA⁴⁻']},
  {title:'Coordination Words', icon:'🧪', type:'pairs', pairs:[['|Coordination number','|Number of ligand donor atoms'],['|Werner’s theory','|Primary & secondary valency'],['|Spectrochemical series','|Ligand field strength order'],['|Chelate','|Ring formed by polydentate ligand'],['|[Ni(CO)₄]','|Tetrahedral'],['|[Fe(CN)₆]⁴⁻','|Octahedral, low spin']]}
]});
QR.add({cls:12, subject:C, ch:6, chapter:'Haloalkanes and Haloarenes', games:[
  {title:'SN1 or SN2?', icon:'🔄', type:'bins',
   bins:['1|1️⃣|SN1','2|2️⃣|SN2'],
   items:['1||Carbocation intermediate','1||Favoured by 3° halides','1||Racemisation','2||One step, backside attack','2||Favoured by 1° halides','2||Inversion of configuration']},
  {title:'Name Reactions', icon:'⚗️', type:'pairs', pairs:[['|Finkelstein','|R–Cl + NaI → R–I'],['|Swarts','|R–Cl + AgF → R–F'],['|Sandmeyer','|Diazonium + CuCl → ArCl'],['|Wurtz–Fittig','|Ar–X + R–X + Na'],['|Fittig','|Ar–X + Ar–X + Na']]},
  {title:'Halo Truths', icon:'🧴', type:'swipe', cards:['T|Haloarenes resist nucleophilic substitution','T|Chloroform is stored in dark bottles','F|DDT breaks down quickly in nature|It persists','T|Freons damage the ozone layer']}
]});
QR.add({cls:12, subject:C, ch:7, chapter:'Alcohols, Phenols and Ethers', games:[
  {title:'Alcohol Type', icon:'🍷', type:'bins',
   bins:['1|1️⃣|Primary (1°)','2|2️⃣|Secondary (2°)','3|3️⃣|Tertiary (3°)'],
   items:['1||Ethanol','1||Propan-1-ol','2||Propan-2-ol','2||Butan-2-ol','3||2-Methylpropan-2-ol']},
  {title:'Name Reactions', icon:'⚗️', type:'pairs', pairs:[['|Reimer–Tiemann','|Phenol → salicylaldehyde'],['|Kolbe’s reaction','|Phenol → salicylic acid'],['|Williamson synthesis','|Ethers from alkoxide + R–X'],['|Lucas test','|3° alcohol turbid at once'],['|Hydroboration–oxidation','|Anti-Markovnikov alcohol']]},
  {title:'Acid Strength', icon:'💪', type:'sequence', prompt:'Least acidic → most acidic', items:['|Ethanol','|Water','|Phenol','|p-Nitrophenol'], reveal:'🧪|Electron-withdrawing groups|They increase acidity of phenols.'}
]});
QR.add({cls:12, subject:C, ch:8, chapter:'Aldehydes, Ketones and Carboxylic Acids', games:[
  {title:'Tests & Reactions', icon:'🧪', type:'pairs', pairs:[['|Tollens’ test','|Silver mirror (aldehydes)'],['|Fehling’s test','|Red ppt (aliphatic aldehydes)'],['|Iodoform test','|CH₃CO– group'],['|Cannizzaro','|No α-H aldehydes'],['|Aldol condensation','|Needs α-H'],['|HVZ reaction','|α-halogenation of acids']]},
  {title:'Reductions', icon:'⬇️', type:'pairs', pairs:[['|Clemmensen','|Zn-Hg / HCl → CH₂'],['|Wolff–Kishner','|NH₂NH₂ / KOH → CH₂'],['|Rosenmund','|Acyl chloride → aldehyde'],['|Stephen','|Nitrile → aldehyde'],['|Etard','|Toluene → benzaldehyde']]},
  {title:'Carbonyl Truths', icon:'⚗️', type:'swipe', cards:['T|Aldehydes are more reactive than ketones to nucleophiles','T|Carboxylic acids form H-bonded dimers','F|Formic acid is weaker than acetic acid|It is stronger','T|Ketones do not give Tollens’ test']}
]});
QR.add({cls:12, subject:C, ch:9, chapter:'Amines', games:[
  {title:'Amine Type', icon:'🔗', type:'bins',
   bins:['1|1️⃣|Primary','2|2️⃣|Secondary','3|3️⃣|Tertiary'],
   items:['1||CH₃NH₂','1||Aniline','2||(CH₃)₂NH','2||N-Methylaniline','3||(CH₃)₃N']},
  {title:'Amine Reactions', icon:'⚗️', type:'pairs', pairs:[['|Hoffmann bromamide','|Amide → amine (one C less)'],['|Gabriel synthesis','|Pure 1° amines'],['|Carbylamine test','|1° amines, bad smell'],['|Hinsberg test','|Tells 1°, 2°, 3° apart'],['|Diazotisation','|ArNH₂ + HNO₂ at 0–5 °C']]},
  {title:'Basicity Truths', icon:'🧪', type:'swipe', cards:['T|Aliphatic amines are stronger bases than ammonia','T|Aniline is a weaker base than ammonia','F|Aniline undergoes Friedel–Crafts easily|It forms a salt with AlCl₃','T|Azo dyes come from diazonium coupling']}
]});
QR.add({cls:12, subject:C, ch:10, chapter:'Biomolecules', games:[
  {title:'Vitamin Deficiency', icon:'💊', type:'pairs', pairs:[['|Vitamin A','|Night blindness'],['|Vitamin B1','|Beriberi'],['|Vitamin C','|Scurvy'],['|Vitamin D','|Rickets'],['|Vitamin K','|Slow clotting'],['|Vitamin B12','|Pernicious anaemia']]},
  {title:'Sugar Sorter', icon:'🍬', type:'bins',
   bins:['m|1️⃣|Monosaccharide','d|2️⃣|Disaccharide','p|🔗|Polysaccharide'],
   items:['m||Glucose','m||Fructose','m||Ribose','d||Sucrose','d||Maltose','d||Lactose','p||Starch','p||Cellulose','p||Glycogen']},
  {title:'Biomolecule Truths', icon:'🧬', type:'swipe', cards:['T|Sucrose is a non-reducing sugar','T|DNA has thymine; RNA has uracil','F|Vitamin C is fat-soluble|It is water-soluble','T|Denaturation destroys secondary and tertiary structure','T|Water-soluble vitamins must be taken daily']}
]});

/* ======================= BIOLOGY ======================= */
QR.add({cls:12, subject:Bi, ch:1, chapter:'Sexual Reproduction in Flowering Plants', games:[
  {title:'Label the Flower', icon:'🌸', type:'label', svg:'flower', spots:[
    [200,72,'Stigma','🎯','receives pollen'],[200,118,'Style','🧵','pollen tube path'],[200,166,'Ovary','🥚','ovules → seeds'],
    [244,88,'Anther','🟡','microsporangia → pollen'],[229,130,'Filament','📏','holds anther'],[88,112,'Petal','🌸','attracts pollinators'],[168,194,'Sepal','🛡️','protects bud']]},
  {title:'Double Fertilisation', icon:'💞', type:'gaps', lines:['Male gamete + egg → [zygote] (2n)','Male gamete + 2 polar nuclei → [PEN] (3n)','Embryo sac has [7] cells and 8 nuclei.','Pollen grain wall: outer [exine] of sporopollenin.'], extra:['8','intine']},
  {title:'Pollination Types', icon:'🐝', type:'pairs', pairs:[['|Autogamy','|Same flower'],['|Geitonogamy','|Another flower, same plant'],['|Xenogamy','|Another plant'],['|Anemophily','|Wind'],['|Hydrophily','|Water (Vallisneria)'],['|Entomophily','|Insects']]},
  {title:'Seed Truths', icon:'🌰', type:'swipe', cards:['T|Apomixis makes seeds without fertilisation','T|Parthenocarpic fruits are seedless','F|Coconut water is cellular endosperm|It is free-nuclear endosperm','T|Polyembryony is seen in citrus']}
]});
QR.add({cls:12, subject:Bi, ch:2, chapter:'Human Reproduction', games:[
  {title:'Menstrual Cycle', icon:'📅', type:'sequence', prompt:'Order the phases', items:['|Menstrual phase|days 1–5','|Follicular phase|follicle grows','|Ovulation|≈ day 14, LH surge','|Luteal phase|corpus luteum, progesterone']},
  {title:'Hormone Roles', icon:'💉', type:'pairs', pairs:[['|FSH','|Follicle growth'],['|LH','|Triggers ovulation'],['|Progesterone','|Maintains uterine lining'],['|hCG','|Pregnancy hormone'],['|Oxytocin','|Uterine contractions at birth'],['|Testosterone','|Sperm production']]},
  {title:'Reproduction Truths', icon:'👶', type:'swipe', cards:['T|Fertilisation happens in the ampulla of the fallopian tube','T|Implantation is at the blastocyst stage','F|Spermatogenesis starts before birth|It starts at puberty','T|The placenta also acts as an endocrine gland']}
]});
QR.add({cls:12, subject:Bi, ch:3, chapter:'Reproductive Health', games:[
  {title:'Health Truths', icon:'🩺', type:'swipe', cards:['T|Amniocentesis misuse for sex determination is banned in India','T|Many STIs can be prevented by safe practices','F|IVF means fertilisation inside the body|It is outside — in vitro','T|Early detection makes STIs easier to treat','T|India was among the first to start a family planning programme']},
  {title:'ART Match', icon:'🧪', type:'pairs', pairs:[['|IVF','|Fertilisation outside the body'],['|ZIFT','|Zygote into fallopian tube'],['|GIFT','|Ovum into fallopian tube'],['|ICSI','|Sperm injected into ovum'],['|AI / IUI','|Semen placed in uterus']]}
]});
QR.add({cls:12, subject:Bi, ch:4, chapter:'Principles of Inheritance and Variation', games:[
  {title:'Genetic Ratios', icon:'🧬', type:'pairs', pairs:[['|Monohybrid F2 phenotype','|3 : 1'],['|Dihybrid F2','|9 : 3 : 3 : 1'],['|Incomplete dominance F2','|1 : 2 : 1'],['|Test cross (monohybrid)','|1 : 1'],['|Co-dominance','|ABO blood group']]},
  {title:'Genetic Disorders', icon:'🩺', type:'bins',
   bins:['m|🧬|Mendelian disorder','c|🔢|Chromosomal disorder'],
   items:['m||Haemophilia','m||Colour blindness','m||Sickle-cell anaemia','m||Thalassemia','m||Phenylketonuria','c||Down’s syndrome','c||Turner’s syndrome','c||Klinefelter’s syndrome']},
  {title:'Inheritance Truths', icon:'👨‍👩‍👧', type:'swipe', cards:['T|Haemophilia is X-linked recessive','T|Down’s syndrome is trisomy 21','F|Turner’s syndrome is XXY|It is XO; Klinefelter is XXY','T|Birds have ZW females','T|Morgan used fruit flies to study linkage']}
]});
QR.add({cls:12, subject:Bi, ch:5, chapter:'Molecular Basis of Inheritance', games:[
  {title:'Central Dogma', icon:'🧬', type:'sequence', prompt:'Flow of genetic information', items:['🧬|DNA','🔁|Replication|DNA → DNA','📜|Transcription|DNA → mRNA','🔤|mRNA','🏭|Translation|on ribosomes','🧱|Protein']},
  {title:'Molecular Players', icon:'🧪', type:'pairs', pairs:[['|DNA polymerase','|Adds nucleotides 5′ → 3′'],['|Helicase','|Unzips DNA'],['|DNA ligase','|Joins Okazaki fragments'],['|RNA polymerase','|Transcription'],['|tRNA','|Brings amino acids'],['|Lac operon','|Inducible gene regulation']]},
  {title:'DNA Truths', icon:'🔬', type:'swipe', cards:['T|Replication is semi-conservative (Meselson–Stahl)','T|A pairs with T; G pairs with C','F|AUG is a stop codon|It is the start codon','T|The human genome has about 3 billion base pairs','T|Hershey–Chase proved DNA is the genetic material']}
]});
QR.add({cls:12, subject:Bi, ch:6, chapter:'Evolution', games:[
  {title:'Evidence Match', icon:'🦴', type:'pairs', pairs:[['|Homologous organs','|Same origin, different job (divergent)'],['|Analogous organs','|Different origin, same job (convergent)'],['|Industrial melanism','|Natural selection in moths'],['|Darwin’s finches','|Adaptive radiation'],['|Miller’s experiment','|Amino acids from simple gases']]},
  {title:'Homologous or Analogous?', icon:'🦇', type:'bins',
   bins:['h|🦴|Homologous','a|🦋|Analogous'],
   items:['h||Bat wing & human arm','h||Whale flipper & cheetah leg','h||Thorn of Bougainvillea & tendril of Cucurbita','a||Bird wing & butterfly wing','a||Octopus eye & human eye','a||Sweet potato & potato']},
  {title:'Human Evolution', icon:'🚶', type:'sequence', prompt:'Earliest → latest', items:['|Dryopithecus','|Australopithecus','|Homo habilis','|Homo erectus','|Neanderthal man','|Homo sapiens']}
]});
QR.add({cls:12, subject:Bi, ch:7, chapter:'Human Health and Disease', games:[
  {title:'Disease ↔ Cause', icon:'🦠', type:'pairs', pairs:[['|Typhoid','|Salmonella typhi'],['|Pneumonia','|Streptococcus pneumoniae'],['|Malaria','|Plasmodium'],['|Amoebiasis','|Entamoeba histolytica'],['|Ringworm','|Fungi (Trichophyton)'],['|AIDS','|HIV']]},
  {title:'Immunity Types', icon:'🛡️', type:'bins',
   bins:['in|🧱|Innate','ac|💉|Active acquired','pa|🍼|Passive acquired'],
   items:['in||Skin barrier','in||Stomach acid','ac||Vaccination','ac||Recovering from infection','pa||Colostrum antibodies','pa||Anti-tetanus serum']},
  {title:'Health Truths', icon:'💊', type:'swipe', cards:['T|HIV attacks helper T-cells','T|Antibodies are made by B-cells','F|Cancer cells show contact inhibition|They lose it','T|Allergy involves IgE antibodies','T|Morphine is an opioid painkiller']}
]});
QR.add({cls:12, subject:Bi, ch:8, chapter:'Microbes in Human Welfare', games:[
  {title:'Microbe ↔ Product', icon:'🧫', type:'pairs', pairs:[['|Lactobacillus','|Curd'],['|Saccharomyces','|Bread, ethanol'],['|Penicillium notatum','|Penicillin'],['|Trichoderma','|Cyclosporin A'],['|Monascus','|Statins'],['|Aspergillus niger','|Citric acid']]},
  {title:'Sewage Treatment', icon:'🚰', type:'sequence', prompt:'Order the steps', items:['|Primary treatment|filtration, sedimentation','|Secondary treatment|aerobic microbes form flocs','|Activated sludge settles','|Anaerobic sludge digesters|biogas']},
  {title:'Microbe Truths', icon:'🦠', type:'swipe', cards:['T|Biogas is mainly methane','T|Bt is a bacterial biopesticide','F|Cyanobacteria cannot fix nitrogen|Many fix nitrogen','T|BOD measures organic pollution in water']}
]});
QR.add({cls:12, subject:Bi, ch:9, chapter:'Biotechnology: Principles and Processes', games:[
  {title:'Biotech Toolkit', icon:'🧪', type:'pairs', pairs:[['✂️|Restriction enzyme','|Cuts DNA'],['🧷|DNA ligase','|Joins DNA'],['⭕|Plasmid','|Vector · carrier'],['🔁|PCR','|Many copies of DNA'],['⚡|Gel electrophoresis','|Separates by size'],['🦠|Agrobacterium','|Gene into plants']]},
  {title:'Cloning Steps', icon:'🧬', type:'sequence', prompt:'Make recombinant DNA', items:['|Isolate DNA','|Cut with restriction enzyme','|Amplify gene (PCR)','|Ligate into vector','|Insert into host cell','|Grow & extract product']},
  {title:'Biotech Truths', icon:'🔬', type:'swipe', cards:['T|EcoRI was the first well-studied restriction enzyme','T|DNA moves to the positive pole in a gel','T|Taq polymerase works at high temperature','F|Plasmids are part of the bacterial chromosome|They are extra-chromosomal']}
]});
QR.add({cls:12, subject:Bi, ch:10, chapter:'Biotechnology and its Applications', games:[
  {title:'Applications Match', icon:'🌾', type:'pairs', pairs:[['|Bt cotton','|Pest resistance (cry genes)'],['|Golden rice','|Vitamin A'],['|RNA interference','|Nematode-resistant tobacco'],['|Humulin','|Human insulin from E. coli'],['|Gene therapy (ADA)','|Immune deficiency'],['|Rosie the cow','|Human protein-rich milk']]},
  {title:'Biotech Ethics', icon:'⚖️', type:'swipe', cards:['T|GEAC approves GM research in India','T|Biopiracy is using bio-resources without fair benefit','F|Bt toxin harms all animals equally|It acts in insect gut','T|ELISA detects infections early']}
]});
QR.add({cls:12, subject:Bi, ch:11, chapter:'Organisms and Populations', games:[
  {title:'Interactions', icon:'🐝', type:'pairs', pairs:[['|Mutualism (+/+)','|Lichens, pollination'],['|Commensalism (+/0)','|Orchid on mango tree'],['|Parasitism (+/−)','|Cuscuta on plants'],['|Predation (+/−)','|Tiger and deer'],['|Amensalism (−/0)','|Penicillium vs bacteria'],['|Competition (−/−)','|Flamingos & fish for zooplankton']]},
  {title:'Growth Curves', icon:'📈', type:'pairs', pairs:[['|Exponential growth','|J-shaped curve'],['|Logistic growth','|S-shaped curve'],['|Carrying capacity','|K'],['|Intrinsic rate','|r'],['|Age pyramid with broad base','|Growing population']]},
  {title:'Population Truths', icon:'🌍', type:'swipe', cards:['T|Allen’s rule: colder climates, shorter limbs','T|Nt = N0 + B + I − D − E','F|Cuscuta makes its own food|It is a parasite without chlorophyll','T|Gause’s principle: competitive exclusion']}
]});
QR.add({cls:12, subject:Bi, ch:12, chapter:'Ecosystem', games:[
  {title:'Energy Pyramid', icon:'🔺', type:'sequence', prompt:'Base → top of the pyramid', items:['🌿|Producers|most energy','🐛|Primary consumers','🐦|Secondary consumers','🦅|Tertiary consumers|least energy'], reveal:'🔟|10% law|Pyramid of energy is always upright.'},
  {title:'Decomposition Steps', icon:'🍂', type:'sequence', prompt:'Order the process', items:['|Fragmentation|detritivores','|Leaching|soluble nutrients sink','|Catabolism|enzymes break down','|Humification','|Mineralisation']},
  {title:'Ecosystem Truths', icon:'🌳', type:'swipe', cards:['T|Pyramid of biomass in a sea can be inverted','T|GPP − respiration = NPP','F|Energy flow is cyclic|It is one-way','T|Primary succession starts on bare rock']}
]});
QR.add({cls:12, subject:Bi, ch:13, chapter:'Biodiversity and Conservation', games:[
  {title:'In Situ or Ex Situ?', icon:'🐅', type:'bins',
   bins:['in|🌳|In situ|in natural home','ex|🏛️|Ex situ|outside natural home'],
   items:['in||National parks','in||Wildlife sanctuaries','in||Biosphere reserves','in||Sacred groves','ex||Zoos','ex||Botanical gardens','ex||Seed banks','ex||Cryopreservation']},
  {title:'Biodiversity Words', icon:'🌍', type:'pairs', pairs:[['|Evil quartet','|Causes of biodiversity loss'],['|Hotspots','|High endemism, high threat'],['|Rivet popper','|Losing species weakens ecosystem'],['|Western Ghats','|Indian hotspot'],['|Dodo, Steller’s sea cow','|Recent extinctions']]},
  {title:'Diversity Truths', icon:'🦜', type:'swipe', cards:['T|Habitat loss is the biggest cause of extinction','T|Species diversity is highest near the tropics','F|Alien species always help ecosystems|e.g. Nile perch harmed Lake Victoria','T|India has about 8% of world biodiversity']}
]});
})();
