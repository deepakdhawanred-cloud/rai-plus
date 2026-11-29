/* CLASS 11 — Physics, Chemistry, Biology (NCERT, rationalised) */
(function(){
const P = 'Physics', C = 'Chemistry', Bi = 'Biology';

/* ======================= PHYSICS ======================= */
QR.add({cls:11, subject:P, ch:1, chapter:'Units and Measurements', games:[
  {title:'Dimensions Match', icon:'📐', type:'pairs', pairs:[['|Velocity','|[LT⁻¹]'],['|Acceleration','|[LT⁻²]'],['|Force','|[MLT⁻²]'],['|Work / Energy','|[ML²T⁻²]'],['|Power','|[ML²T⁻³]'],['|Pressure','|[ML⁻¹T⁻²]']]},
  {title:'Significant Figures', icon:'🔢', type:'bins',
   bins:['2||2 sig. figs','3||3 sig. figs','4||4 sig. figs'],
   items:['2||0.0045','2||2.0','3||0.0320','3||4.70','3||1.23 × 10⁴','4||1.000','4||2.540','4||6052']},
  {title:'Measurement Truths', icon:'📏', type:'swipe', cards:['T|Trailing zeros after a decimal point are significant','F|Leading zeros are significant|They only fix the decimal place','T|Dimensional analysis cannot find pure-number constants','T|1 light year is a unit of distance','F|Parsec is a unit of time|It is a distance']}
]});
QR.add({cls:11, subject:P, ch:2, chapter:'Motion in a Straight Line', games:[
  {title:'Kinematics Equations', icon:'🚀', type:'gaps', lines:['v = u + [at]','s = ut + ½[at²]','v² = u² + [2as]','For free fall, a = [g]'], extra:['−g','v²']},
  {title:'Graph Meanings', icon:'📈', type:'pairs', pairs:[['|Slope of x–t graph','|Velocity'],['|Slope of v–t graph','|Acceleration'],['|Area under v–t graph','|Displacement'],['|Area under a–t graph','|Change in velocity']]},
  {title:'Motion Truths', icon:'🏃', type:'swipe', cards:['T|A body can have zero velocity and non-zero acceleration|e.g. top of a vertical throw','F|Average speed always equals the size of average velocity|Average speed can be larger','T|Relative velocity of A wrt B = vA − vB','T|Free-fall acceleration is the same for all masses (no air)','F|A body moving with constant speed has zero acceleration always|Direction may change']}
]});
QR.add({cls:11, subject:P, ch:3, chapter:'Motion in a Plane', games:[
  {title:'Scalar or Vector?', icon:'➡️', type:'bins',
   bins:['s|🔢|Scalar|size only','v|➡️|Vector|size + direction'],
   items:['s||Speed','s||Distance','s||Mass','s||Time','s||Work|F·d → scalar','s||Energy','s||Temperature','v||Velocity','v||Displacement','v||Force','v||Acceleration','v||Momentum']},
  {title:'Projectile Formulas', icon:'🏹', type:'pairs', pairs:[['|Time of flight','|2u sinθ / g'],['|Maximum height','|u² sin²θ / 2g'],['|Horizontal range','|u² sin2θ / g'],['|Max range at','|θ = 45°'],['|Centripetal acceleration','|v²/r']]},
  {title:'Vector Truths', icon:'🧭', type:'swipe', cards:['T|Two complementary angles give the same range','F|Horizontal velocity of a projectile changes|It stays constant (no air drag)','T|Dot product of perpendicular vectors is zero','T|In uniform circular motion, speed is constant but velocity changes']}
]});
QR.add({cls:11, subject:P, ch:4, chapter:'Laws of Motion', games:[
  {title:'Friction & Forces', icon:'🧱', type:'gaps', lines:['Limiting friction f = μ[N]','Impulse = change in [momentum]','F = d[p]/dt','Static friction ≥ [kinetic] friction'], extra:['mass','g']},
  {title:'Laws Truths', icon:'🍎', type:'swipe', cards:['T|Inertia is resistance to change in motion','T|Rolling friction is less than sliding friction','F|Action and reaction cancel each other|They act on different bodies','T|On a banked road, tan θ = v²/rg (frictionless)','T|Total momentum is conserved without external force']}
]});
QR.add({cls:11, subject:P, ch:5, chapter:'Work, Energy and Power', games:[
  {title:'Work Sign', icon:'➕', type:'bins',
   bins:['p|➕|Positive work','n|➖|Negative work','z|0️⃣|Zero work'],
   items:['p||Gravity on a falling ball','p||Pulling a cart forward','n||Friction on a sliding block','n||Gravity on a ball thrown up','z||Centripetal force in circular motion','z||Carrying a load horizontally (gravity)']},
  {title:'Energy Formulas', icon:'🔋', type:'pairs', pairs:[['|Work','|W = F·s cosθ'],['|Kinetic energy','|½mv²'],['|Spring PE','|½kx²'],['|Power','|P = F·v'],['|Work–energy theorem','|W = ΔK'],['|1 kWh','|3.6 × 10⁶ J']]},
  {title:'Collision Truths', icon:'💥', type:'swipe', cards:['T|Momentum is conserved in all collisions','F|Kinetic energy is conserved in inelastic collisions|Only in elastic ones','T|Equal masses swap velocities in a 1-D elastic collision','T|Friction is a non-conservative force']}
]});
QR.add({cls:11, subject:P, ch:6, chapter:'System of Particles and Rotational Motion', games:[
  {title:'Linear ↔ Rotational', icon:'🔄', type:'pairs', pairs:[['|Mass m','|Moment of inertia I'],['|Force F','|Torque τ'],['|Momentum p','|Angular momentum L'],['|F = ma','|τ = Iα'],['|½mv²','|½Iω²'],['|p = mv','|L = Iω']]},
  {title:'Moment of Inertia', icon:'🛞', type:'pairs', pairs:[['|Ring about axis','|MR²'],['|Disc about axis','|½MR²'],['|Solid sphere','|⅖MR²'],['|Rod about centre','|ML²/12'],['|Rod about end','|ML²/3']]},
  {title:'Rotation Truths', icon:'⛸️', type:'swipe', cards:['T|A skater spins faster by pulling arms in|L is conserved','T|Centre of mass may lie outside the body|e.g. a ring','F|Torque = r + F|τ = r × F','T|Parallel axis theorem: I = Icm + Md²']}
]});
QR.add({cls:11, subject:P, ch:7, chapter:'Gravitation', games:[
  {title:'Gravity Formulas', icon:'🌍', type:'pairs', pairs:[['|Newton’s law','|F = Gm₁m₂/r²'],['|g on surface','|GM/R²'],['|Escape velocity','|√(2gR) ≈ 11.2 km/s'],['|Orbital velocity','|√(gR) ≈ 7.9 km/s'],['|Kepler’s 3rd law','|T² ∝ r³'],['|G','|6.67 × 10⁻¹¹ N m²/kg²']]},
  {title:'g Changes', icon:'⛰️', type:'bins',
   bins:['d|⬇️|g decreases','i|⬆️|g increases'],
   items:['d||Going up a high mountain','d||Going deep into a mine','d||Moving from pole to equator','i||Moving from equator to pole']},
  {title:'Gravity Truths', icon:'🛰️', type:'swipe', cards:['T|Geostationary satellites have a 24-hour period','T|Astronauts feel weightless because they are in free fall','F|Escape velocity depends on the mass of the object|It does not','T|Kepler’s 2nd law means equal areas in equal times']}
]});
QR.add({cls:11, subject:P, ch:8, chapter:'Mechanical Properties of Solids', games:[
  {title:'Elastic Moduli', icon:'🧱', type:'pairs', pairs:[['|Young’s modulus','|Longitudinal stress ÷ strain'],['|Bulk modulus','|Volume stress ÷ strain'],['|Shear modulus','|Shear stress ÷ strain'],['|Hooke’s law','|Stress ∝ strain'],['|Stress unit','|N/m² (Pa)']]},
  {title:'Elasticity Truths', icon:'🌉', type:'swipe', cards:['T|Steel is more elastic than rubber','F|Strain has units|It is a ratio','T|Beyond the elastic limit, permanent set occurs','T|I-shaped beams resist bending well']}
]});
QR.add({cls:11, subject:P, ch:9, chapter:'Mechanical Properties of Fluids', games:[
  {title:'Fluid Laws', icon:'💧', type:'pairs', pairs:[['|Pascal’s law','|Hydraulic lift'],['|Bernoulli’s principle','|Aeroplane lift'],['|Equation of continuity','|A₁v₁ = A₂v₂'],['|Stokes’ law','|F = 6πηrv'],['|Pressure at depth','|P₀ + ρgh'],['|Surface tension','|Drops are spherical']]},
  {title:'Fluid Truths', icon:'🌊', type:'swipe', cards:['T|Water speeds up where a pipe narrows','T|Viscosity of liquids falls as temperature rises','F|Viscosity of gases falls with temperature|It rises','T|Soap lowers surface tension','T|Terminal velocity ∝ r²']}
]});
QR.add({cls:11, subject:P, ch:10, chapter:'Thermal Properties of Matter', games:[
  {title:'Heat Transfer Modes', icon:'🔥', type:'bins',
   bins:['cd|🥄|Conduction','cv|🌊|Convection','r|☀️|Radiation'],
   items:['cd||Metal rod heated at one end','cd||Cooking pot handle','cv||Sea and land breeze','cv||Trade winds','r||Sunlight reaching Earth','r||Heat from a heater coil you can feel across a room']},
  {title:'Thermal Formulas', icon:'🌡️', type:'gaps', lines:['Q = m[c]ΔT','Heat in phase change Q = m[L]','Linear expansion ΔL = [α]LΔT','°F = 9/5 °C + [32]'], extra:['β','273']},
  {title:'Thermal Truths', icon:'🧊', type:'swipe', cards:['T|Water is densest at 4 °C','F|A black body reflects all light|It absorbs all','T|Wien’s law: λmax × T = constant','T|Newton’s law of cooling: rate ∝ temperature difference']}
]});
QR.add({cls:11, subject:P, ch:11, chapter:'Thermodynamics', games:[
  {title:'Processes', icon:'♨️', type:'pairs', pairs:[['|Isothermal','|Constant temperature'],['|Adiabatic','|No heat exchange (Q = 0)'],['|Isobaric','|Constant pressure'],['|Isochoric','|Constant volume (W = 0)'],['|First law','|ΔU = Q − W'],['|Carnot efficiency','|1 − T₂/T₁']]},
  {title:'Thermo Truths', icon:'🚂', type:'swipe', cards:['T|No heat engine is 100% efficient','T|In an isothermal ideal gas process, ΔU = 0','F|Heat flows on its own from cold to hot|Needs work (refrigerator)','T|Zeroth law defines temperature']}
]});
QR.add({cls:11, subject:P, ch:12, chapter:'Kinetic Theory', games:[
  {title:'Gas Laws', icon:'🎈', type:'pairs', pairs:[['|Boyle’s law','|PV = constant (T fixed)'],['|Charles’ law','|V ∝ T (P fixed)'],['|Ideal gas equation','|PV = nRT'],['|rms speed','|√(3RT/M)'],['|Avg KE per molecule','|3/2 kT'],['|Monoatomic Cv','|3/2 R']]},
  {title:'Kinetic Truths', icon:'⚛️', type:'swipe', cards:['T|Gas pressure comes from molecules hitting walls','F|Mean free path increases with pressure|It decreases','T|Each degree of freedom gets ½kT energy','T|Real gases act ideal at low pressure and high temperature']}
]});
QR.add({cls:11, subject:P, ch:13, chapter:'Oscillations', games:[
  {title:'SHM Formulas', icon:'⏱️', type:'pairs', pairs:[['|Simple pendulum T','|2π√(l/g)'],['|Spring–mass T','|2π√(m/k)'],['|SHM acceleration','|a = −ω²x'],['|Max speed','|Aω'],['|Total energy','|½kA²'],['|ω and T','|ω = 2π/T']]},
  {title:'SHM Truths', icon:'🕰️', type:'swipe', cards:['T|Speed is maximum at the mean position','T|Acceleration is maximum at the extremes','F|A pendulum’s period depends on its mass|It does not','T|Period of a pendulum increases with length']}
]});
QR.add({cls:11, subject:P, ch:14, chapter:'Waves', games:[
  {title:'Transverse or Longitudinal?', icon:'〰️', type:'bins',
   bins:['t|〰️|Transverse','l|⇔|Longitudinal'],
   items:['t||Waves on a string','t||Ripples on water (surface)','t||Light (EM wave)','l||Sound in air','l||Compression in a spring','l||Ultrasound']},
  {title:'Wave Formulas', icon:'🎸', type:'pairs', pairs:[['|Wave speed','|v = fλ'],['|Speed on a string','|√(T/μ)'],['|Speed of sound (Laplace)','|√(γP/ρ)'],['|Beat frequency','|f₁ − f₂'],['|Open pipe harmonics','|All harmonics'],['|Closed pipe harmonics','|Odd harmonics only']]},
  {title:'Wave Truths', icon:'🔊', type:'swipe', cards:['T|Waves carry energy, not matter','F|Nodes vibrate the most|Antinodes do','T|Distance between two nodes is λ/2','T|Sound is faster in warm air']}
]});

/* ======================= CHEMISTRY ======================= */
QR.add({cls:11, subject:C, ch:1, chapter:'Some Basic Concepts of Chemistry', games:[
  {title:'Mole Maths', icon:'🧮', type:'gaps', lines:['1 mol = [6.022 × 10²³] particles','Molar volume at STP (1 atm, 273 K) ≈ [22.4] L','Molarity = moles of solute ÷ litres of [solution]','Molality = moles of solute ÷ kg of [solvent]'], extra:['11.2','solute']},
  {title:'Laws of Combination', icon:'📜', type:'pairs', pairs:[['|Conservation of mass','|Lavoisier'],['|Definite proportions','|Proust'],['|Multiple proportions','|Dalton'],['|Gay-Lussac’s law','|Gaseous volumes'],['|Avogadro’s law','|Equal volumes, equal molecules']]},
  {title:'Concept Truths', icon:'⚗️', type:'swipe', cards:['T|The limiting reagent decides the amount of product','F|Molarity does not change with temperature|It does; molality does not','T|Empirical formula is the simplest ratio','T|1 amu = 1/12 mass of a C-12 atom']}
]});
QR.add({cls:11, subject:C, ch:2, chapter:'Structure of Atom', games:[
  {title:'Quantum Numbers', icon:'🔢', type:'pairs', pairs:[['|n','|Shell, size & energy'],['|l','|Subshell shape'],['|mₗ','|Orbital orientation'],['|mₛ','|Spin (+½ or −½)'],['|l = 0, 1, 2, 3','|s, p, d, f']]},
  {title:'Filling Order', icon:'🪜', type:'sequence', prompt:'Aufbau: lowest energy first', items:['|1s','|2s','|2p','|3s','|3p','|4s','|3d','|4p'], reveal:'🪜|(n + l) rule|Lower n + l fills first.'},
  {title:'Rules of Filling', icon:'📜', type:'pairs', pairs:[['|Aufbau principle','|Lowest energy first'],['|Pauli exclusion','|Max 2 e⁻ per orbital, opposite spins'],['|Hund’s rule','|Fill singly before pairing'],['|Heisenberg','|Can’t know x and p exactly'],['|de Broglie','|λ = h/mv']]},
  {title:'Atom Truths', icon:'⚛️', type:'swipe', cards:['T|Cr is 3d⁵ 4s¹, not 3d⁴ 4s²','T|Cu is 3d¹⁰ 4s¹','F|A p subshell has 5 orbitals|It has 3; d has 5','T|Number of orbitals in shell n = n²']}
]});
QR.add({cls:11, subject:C, ch:3, chapter:'Classification of Elements and Periodicity in Properties', games:[
  {title:'Periodic Trends', icon:'📊', type:'bins',
   bins:['i|➡️⬆️|Increases across a period','d|➡️⬇️|Decreases across a period'],
   items:['d||Atomic radius','i||Ionisation enthalpy','i||Electronegativity','d||Metallic character','i||Non-metallic character']},
  {title:'Block Match', icon:'🧱', type:'pairs', pairs:[['|s-block','|Groups 1–2'],['|p-block','|Groups 13–18'],['|d-block','|Transition metals'],['|f-block','|Lanthanoids, actinoids'],['|Noble gases','|Group 18']]},
  {title:'Periodic Truths', icon:'🧪', type:'swipe', cards:['T|Fluorine is the most electronegative element','F|Fluorine has the most negative electron gain enthalpy|Chlorine does','T|Cations are smaller than their atoms','T|Mendeleev left gaps for undiscovered elements']}
]});
QR.add({cls:11, subject:C, ch:4, chapter:'Chemical Bonding and Molecular Structure', games:[
  {title:'Shape of Molecules', icon:'🧊', type:'pairs', pairs:[['|BeCl₂','|Linear'],['|BF₃','|Trigonal planar'],['|CH₄','|Tetrahedral'],['|NH₃','|Pyramidal'],['|H₂O','|Bent'],['|SF₆','|Octahedral']]},
  {title:'Hybridisation', icon:'🔗', type:'bins',
   bins:['sp|➖|sp','sp2|🔺|sp²','sp3|🔷|sp³'],
   items:['sp||C₂H₂','sp||BeCl₂','sp2||C₂H₄','sp2||BF₃','sp3||CH₄','sp3||NH₃','sp3||H₂O']},
  {title:'Bond Truths', icon:'⚡', type:'swipe', cards:['T|O₂ is paramagnetic','T|Bond order of N₂ is 3','F|σ bonds are weaker than π bonds|σ bonds are stronger','T|H₂O has a dipole moment; CO₂ has none','T|Lone pairs repel more than bond pairs']}
]});
QR.add({cls:11, subject:C, ch:5, chapter:'Thermodynamics', games:[
  {title:'State or Path?', icon:'🧭', type:'bins',
   bins:['s|📍|State function','p|🛤️|Path function'],
   items:['s||Internal energy U','s||Enthalpy H','s||Entropy S','s||Gibbs energy G','p||Work w','p||Heat q']},
  {title:'Spontaneity', icon:'⚡', type:'gaps', lines:['ΔG = ΔH − T[ΔS]','A reaction is spontaneous when ΔG is [negative].','ΔH = ΔU + Δn_g [RT]','At equilibrium, ΔG = [0]'], extra:['positive','ΔH']},
  {title:'Thermo Truths', icon:'🔥', type:'swipe', cards:['T|Exothermic reactions have negative ΔH','T|Entropy of a gas is greater than its liquid','F|Hess’s law depends on the path|Total ΔH is path-independent','T|Bond enthalpy is always positive']}
]});
QR.add({cls:11, subject:C, ch:6, chapter:'Equilibrium', games:[
  {title:'Le Chatelier', icon:'⚖️', type:'bins',
   bins:['f|➡️|Shifts forward','b|⬅️|Shifts backward','n|⏸️|No shift'],
   items:['f||N₂ + 3H₂ ⇌ 2NH₃: increase pressure','b||Exothermic reaction: raise temperature','f||Add more reactant','b||Remove reactant','n||Add a catalyst']},
  {title:'Acids & pH', icon:'🧪', type:'pairs', pairs:[['|Arrhenius acid','|Gives H⁺ in water'],['|Brønsted acid','|Proton donor'],['|Lewis acid','|Electron-pair acceptor'],['|pH','|−log[H⁺]'],['|Kw at 298 K','|1 × 10⁻¹⁴'],['|Buffer','|Resists pH change']]},
  {title:'Equilibrium Truths', icon:'🔄', type:'swipe', cards:['T|Equilibrium is dynamic','F|A catalyst changes K|It only speeds up reaching equilibrium','T|Common ion effect lowers solubility','T|pH + pOH = 14 at 25 °C']}
]});
QR.add({cls:11, subject:C, ch:7, chapter:'Redox Reactions', games:[
  {title:'Oxidation Numbers', icon:'🔢', type:'gaps', lines:['O in H₂O₂ = [−1]','Mn in KMnO₄ = [+7]','Cr in K₂Cr₂O₇ = [+6]','S in H₂SO₄ = [+6]'], extra:['−2','+4']},
  {title:'Redox Words', icon:'🔄', type:'pairs', pairs:[['|Oxidation','|Loss of electrons'],['|Reduction','|Gain of electrons'],['|Oxidising agent','|Gets reduced'],['|Reducing agent','|Gets oxidised'],['|Disproportionation','|Same element oxidised & reduced']]}
]});
QR.add({cls:11, subject:C, ch:8, chapter:'Organic Chemistry: Some Basic Principles and Techniques', games:[
  {title:'Electron Effects', icon:'⚡', type:'pairs', pairs:[['|Inductive effect','|Through σ bonds, permanent'],['|Resonance','|Delocalised π electrons'],['|Hyperconjugation','|σ–π overlap (C–H)'],['|Electromeric effect','|Temporary, needs reagent'],['|Carbocation','|Electrophile'],['|Carbanion','|Nucleophile']]},
  {title:'Nucleophile or Electrophile?', icon:'🎯', type:'bins',
   bins:['nu|➖|Nucleophile|electron-rich','el|➕|Electrophile|electron-poor'],
   items:['nu||OH⁻','nu||CN⁻','nu||NH₃','nu||H₂O','el||H⁺','el||NO₂⁺','el||BF₃','el||CH₃⁺']},
  {title:'Purify It', icon:'🧪', type:'pairs', pairs:[['|Sublimation','|Camphor, naphthalene'],['|Crystallisation','|Impure solid in hot solvent'],['|Steam distillation','|Aniline from water'],['|Chromatography','|Coloured mixtures'],['|Fractional distillation','|Close boiling points']]}
]});
QR.add({cls:11, subject:C, ch:9, chapter:'Hydrocarbons', games:[
  {title:'Name the Reaction', icon:'⚗️', type:'pairs', pairs:[['|Wurtz reaction','|R–X + Na → R–R'],['|Markovnikov addition','|H goes to C with more H'],['|Kharasch (peroxide) effect','|Anti-Markovnikov HBr'],['|Ozonolysis','|Breaks C=C to carbonyls'],['|Friedel–Crafts','|Alkyl/acyl on benzene'],['|Decarboxylation','|RCOONa + NaOH/CaO → RH']]},
  {title:'Alkane, Alkene or Alkyne?', icon:'🔗', type:'bins',
   bins:['a|➖|Alkane|CₙH₂ₙ₊₂','e|🟰|Alkene|CₙH₂ₙ','y|≡|Alkyne|CₙH₂ₙ₋₂'],
   items:['a||C₃H₈','a||C₄H₁₀','e||C₂H₄','e||C₃H₆','y||C₂H₂','y||C₃H₄']},
  {title:'Aromatic Truths', icon:'💍', type:'swipe', cards:['T|Benzene follows Hückel’s (4n + 2) π rule','T|Benzene prefers substitution over addition','F|−NO₂ is ortho/para directing|It is meta directing','T|−OH and −NH₂ are ortho/para directing']}
]});

/* ======================= BIOLOGY ======================= */
QR.add({cls:11, subject:Bi, ch:1, chapter:'The Living World', games:[
  {title:'Taxonomic Ladder', icon:'🪜', type:'sequence', prompt:'Highest rank → lowest', items:['|Kingdom','|Division / Phylum','|Class','|Order','|Family','|Genus','|Species']},
  {title:'Mango Classified', icon:'🥭', type:'gaps', lines:['🥭 Mango: Mangifera [indica]','🧍 Human: Homo [sapiens]','🐅 Tiger: Panthera [tigris]','🔤 Scientific names are printed in [italics].'], extra:['leo','bold']},
  {title:'Taxonomy Aids', icon:'📚', type:'pairs', pairs:[['|Herbarium','|Dried, pressed plants'],['|Museum','|Preserved specimens'],['|Key','|Paired contrasting statements'],['|Botanical garden','|Living plants'],['|Monograph','|All info on one taxon']]}
]});
QR.add({cls:11, subject:Bi, ch:2, chapter:'Biological Classification', games:[
  {title:'Five Kingdoms', icon:'🧬', type:'bins',
   bins:['mo|🦠|Monera|no nucleus','pr|💧|Protista|1 cell + nucleus','fu|🍄|Fungi|absorb food','pl|🌿|Plantae|make food','an|🐾|Animalia|eat food'],
   items:['mo||E. coli','mo||Nostoc|cyanobacteria','pr||Amoeba','pr||Paramecium','pr||Euglena|chlorophyll, but a protist','fu|🍄|Mushroom','fu|🍞|Yeast','fu||Rhizopus','pl|🌿|Fern','pl|🌳|Mango tree','an|⭐|Starfish','an|🦋|Butterfly']},
  {title:'Not Quite Alive', icon:'👾', type:'pairs', pairs:[['|Virus','|Protein coat + DNA or RNA'],['|Viroid','|Free RNA, no coat'],['|Lichen','|Alga + fungus partners'],['|Prion','|Infectious protein'],['|TMV','|Tobacco mosaic virus']]}
]});
QR.add({cls:11, subject:Bi, ch:3, chapter:'Plant Kingdom', games:[
  {title:'Plant Groups', icon:'🌿', type:'bins',
   bins:['al|🟢|Algae','br|🌱|Bryophytes','pt|🌿|Pteridophytes','gy|🌲|Gymnosperms','an|🌸|Angiosperms'],
   items:['al||Spirogyra','al||Chlamydomonas','br||Moss (Funaria)','br||Marchantia','pt||Fern','pt||Selaginella','gy||Pinus','gy||Cycas','an||Mango','an||Wheat']},
  {title:'Plant Truths', icon:'🌲', type:'swipe', cards:['T|Bryophytes are the amphibians of the plant kingdom','F|Gymnosperms have seeds inside fruits|Their seeds are naked','T|Pteridophytes are the first land plants with vascular tissue','T|Angiosperms show double fertilisation']}
]});
QR.add({cls:11, subject:Bi, ch:4, chapter:'Animal Kingdom', games:[
  {title:'Phylum Finder', icon:'🐾', type:'pairs', pairs:[['|Porifera','|Sponges, canal system'],['|Cnidaria','|Hydra, stinging cells'],['|Platyhelminthes','|Tapeworm, flat body'],['|Annelida','|Earthworm, segments'],['|Arthropoda','|Insects, jointed legs'],['|Mollusca','|Snail, soft body + shell']]},
  {title:'Chordate Classes', icon:'🐟', type:'bins',
   bins:['ch|🦈|Chondrichthyes','os|🐟|Osteichthyes','am|🐸|Amphibia','re|🐍|Reptilia','av|🐦|Aves','ma|🐄|Mammalia'],
   items:['ch||Shark','ch||Sting ray','os||Rohu','os||Seahorse','am||Frog','am||Salamander','re||Turtle','re||Snake','av||Crow','av||Penguin','ma||Bat','ma||Whale']},
  {title:'Animal Truths', icon:'🦋', type:'swipe', cards:['T|Arthropoda is the largest phylum','T|Echinoderm adults are radially symmetrical','F|Birds are cold-blooded|They are warm-blooded','T|Mammals have mammary glands']}
]});
QR.add({cls:11, subject:Bi, ch:5, chapter:'Morphology of Flowering Plants', games:[
  {title:'Modified Parts', icon:'🥕', type:'bins',
   bins:['r|🥕|Root','s|🥔|Stem','l|🍃|Leaf'],
   items:['r||Carrot (storage)','r||Banyan prop roots','r||Mangrove pneumatophores','s||Potato tuber','s||Ginger rhizome','s||Onion bulb (disc)','s||Cactus phylloclade','l||Pea tendrils','l||Cactus spines','l||Pitcher plant']},
  {title:'Flower Words', icon:'🌸', type:'pairs', pairs:[['|Hypogynous','|Superior ovary (mustard)'],['|Epigynous','|Inferior ovary (guava)'],['|Actinomorphic','|Radial symmetry'],['|Zygomorphic','|One plane of symmetry'],['|Marginal placentation','|Pea'],['|Axile placentation','|Tomato, lemon']]}
]});
QR.add({cls:11, subject:Bi, ch:6, chapter:'Anatomy of Flowering Plants', games:[
  {title:'Monocot or Dicot?', icon:'🌾', type:'bins',
   bins:['m|🌾|Monocot','d|🌳|Dicot'],
   items:['m||Scattered vascular bundles in stem','m||No secondary growth (usually)','m||Isobilateral leaf','d||Vascular bundles in a ring','d||Cambium present','d||Dorsiventral leaf']},
  {title:'Tissue Match', icon:'🔬', type:'pairs', pairs:[['|Xylem','|Water + minerals'],['|Phloem','|Food'],['|Vascular cambium','|Secondary growth'],['|Cork cambium','|Makes cork (bark)'],['|Bulliform cells','|Leaf rolling in grasses'],['|Casparian strip','|Endodermis, suberin']]}
]});
QR.add({cls:11, subject:Bi, ch:7, chapter:'Structural Organisation in Animals', games:[
  {title:'Frog Facts', icon:'🐸', type:'swipe', cards:['T|Frogs breathe through skin in water','T|Frogs are ureotelic','F|Frog heart has four chambers|It has three','T|Frogs show sexual dimorphism (vocal sacs in males)']},
  {title:'Epithelium Types', icon:'🧱', type:'pairs', pairs:[['|Squamous','|Lining of blood vessels'],['|Cuboidal','|Kidney tubules'],['|Columnar','|Lining of intestine'],['|Ciliated','|Bronchioles, fallopian tube'],['|Compound','|Skin surface']]}
]});
QR.add({cls:11, subject:Bi, ch:8, chapter:'Cell: The Unit of Life', games:[
  {title:'Organelle Jobs', icon:'🔬', type:'pairs', pairs:[['|Mitochondria','|Aerobic respiration (ATP)'],['|Ribosome','|Protein synthesis'],['|Golgi apparatus','|Packaging, secretion'],['|Lysosome','|Digestive enzymes'],['|Rough ER','|Protein making'],['|Smooth ER','|Lipid making']]},
  {title:'Prokaryote or Eukaryote?', icon:'🦠', type:'bins',
   bins:['pro|🦠|Prokaryote','eu|🧫|Eukaryote'],
   items:['pro||No nuclear membrane','pro||70S ribosomes only','pro||Bacteria','eu||Membrane-bound organelles','eu||80S ribosomes in cytoplasm','eu||Amoeba','eu||Plant cell']},
  {title:'Cell Truths', icon:'🧬', type:'swipe', cards:['T|Mitochondria have their own DNA','F|Centrioles are found in all plant cells|Absent in most higher plants','T|The fluid mosaic model explains the cell membrane','T|Ribosomes are not bound by a membrane']}
]});
QR.add({cls:11, subject:Bi, ch:9, chapter:'Biomolecules', games:[
  {title:'Biomolecule Bonds', icon:'🔗', type:'pairs', pairs:[['|Proteins','|Peptide bond'],['|Polysaccharides','|Glycosidic bond'],['|Nucleic acids','|Phosphodiester bond'],['|Fats','|Ester bond'],['|Enzymes','|Lower activation energy']]},
  {title:'Enzyme Classes', icon:'🧪', type:'pairs', pairs:[['|Oxidoreductases','|Redox'],['|Transferases','|Move groups'],['|Hydrolases','|Break with water'],['|Lyases','|Remove groups, form double bonds'],['|Isomerases','|Rearrange'],['|Ligases','|Join with ATP']]},
  {title:'Biomolecule Truths', icon:'🧬', type:'swipe', cards:['T|Cellulose is a polymer of glucose','F|Lipids are true polymers|They are not','T|Competitive inhibitors look like the substrate','T|Most enzymes are proteins']}
]});
QR.add({cls:11, subject:Bi, ch:10, chapter:'Cell Cycle and Cell Division', games:[
  {title:'Mitosis Stages', icon:'🧬', type:'sequence', prompt:'Order the stages', items:['|Prophase|chromosomes condense','|Metaphase|line up at the equator','|Anaphase|chromatids pull apart','|Telophase|nuclei re-form','|Cytokinesis|cytoplasm divides']},
  {title:'Mitosis vs Meiosis', icon:'⚖️', type:'bins',
   bins:['mi|2️⃣|Mitosis','me|4️⃣|Meiosis'],
   items:['mi||2 identical daughter cells','mi||Growth and repair','mi||Chromosome number stays same','me||4 haploid cells','me||Crossing over','me||Makes gametes']},
  {title:'Cycle Phases', icon:'🔄', type:'pairs', pairs:[['|G1','|Cell grows'],['|S phase','|DNA replicates'],['|G2','|Prepares for division'],['|M phase','|Division'],['|G0','|Resting (quiescent)']]}
]});
QR.add({cls:11, subject:Bi, ch:11, chapter:'Photosynthesis in Higher Plants', games:[
  {title:'Light or Dark Reaction?', icon:'☀️', type:'bins',
   bins:['l|☀️|Light reaction','d|🌑|Calvin cycle'],
   items:['l||Photolysis of water','l||O₂ released','l||ATP + NADPH made','l||Thylakoid membrane','d||CO₂ fixed by RuBisCO','d||Stroma','d||Sugar made']},
  {title:'C3 vs C4', icon:'🌽', type:'pairs', pairs:[['|C3 first product','|3-PGA'],['|C4 first product','|OAA (4-carbon)'],['|C4 plants','|Maize, sugarcane'],['|Kranz anatomy','|C4 leaves'],['|Photorespiration','|Wastes energy in C3']]},
  {title:'Photo Truths', icon:'🌿', type:'swipe', cards:['T|O₂ in photosynthesis comes from water','F|RuBisCO acts only as a carboxylase|It is also an oxygenase','T|Chlorophyll a is the main pigment','T|PS II comes before PS I in the Z-scheme']}
]});
QR.add({cls:11, subject:Bi, ch:12, chapter:'Respiration in Plants', games:[
  {title:'Respiration Steps', icon:'🔋', type:'sequence', prompt:'Glucose → energy', items:['|Glycolysis|cytoplasm','|Link reaction|pyruvate → acetyl CoA','|Krebs cycle|mitochondrial matrix','|Electron transport chain|inner membrane, most ATP']},
  {title:'Respiration Numbers', icon:'🔢', type:'gaps', lines:['Glycolysis makes [2] pyruvate from one glucose.','RQ of carbohydrates = [1]','RQ of fats is [less than 1].','Final electron acceptor in ETS is [oxygen].'], extra:['4','more than 1']}
]});
QR.add({cls:11, subject:Bi, ch:13, chapter:'Plant Growth and Development', games:[
  {title:'Plant Hormones', icon:'🌱', type:'pairs', pairs:[['|Auxin','|Apical dominance, rooting'],['|Gibberellin','|Stem elongation, bolting'],['|Cytokinin','|Cell division, delays ageing'],['|Ethylene','|Fruit ripening'],['|Abscisic acid','|Stress, closes stomata']]},
  {title:'Growth Truths', icon:'🌻', type:'swipe', cards:['T|Short-day plants need long nights to flower','T|Vernalisation is cold treatment to flower','F|Ethylene delays fruit ripening|It speeds it up','T|Growth in plants is open (indeterminate)']}
]});
QR.add({cls:11, subject:Bi, ch:14, chapter:'Breathing and Exchange of Gases', games:[
  {title:'Lung Volumes', icon:'🫁', type:'pairs', pairs:[['|Tidal volume','|≈ 500 mL'],['|Vital capacity','|Max breath out after max breath in'],['|Residual volume','|Air left after forced exhale'],['|Total lung capacity','|VC + RV'],['|Haemoglobin','|Carries O₂']]},
  {title:'Breathing Disorders', icon:'😮‍💨', type:'pairs', pairs:[['|Asthma','|Bronchi inflamed'],['|Emphysema','|Alveoli damaged (smoking)'],['|Occupational disease','|Dust → lung fibrosis']]},
  {title:'Breathing Truths', icon:'🌬️', type:'swipe', cards:['T|Inspiration happens when the diaphragm contracts','T|O₂ binds Hb in alveoli where pO₂ is high','F|Most CO₂ travels dissolved in plasma|About 70% travels as bicarbonate','T|The medulla controls breathing rhythm']}
]});
QR.add({cls:11, subject:Bi, ch:15, chapter:'Body Fluids and Circulation', games:[
  {title:'Blood Groups', icon:'🩸', type:'pairs', pairs:[['|Group A','|Antigen A, anti-B'],['|Group B','|Antigen B, anti-A'],['|Group AB','|Universal recipient'],['|Group O','|Universal donor'],['|Rh incompatibility','|Erythroblastosis foetalis']]},
  {title:'Heartbeat Path', icon:'💓', type:'sequence', prompt:'Conduction of the heartbeat', items:['|SA node|pacemaker','|AV node','|Bundle of His','|Purkinje fibres|ventricles contract']},
  {title:'Circulation Truths', icon:'🫀', type:'swipe', cards:['T|Normal BP is about 120/80 mm Hg','F|Platelets carry oxygen|RBCs do; platelets clot blood','T|Lymph returns fluid to blood','T|ECG P-wave shows atrial depolarisation']}
]});
QR.add({cls:11, subject:Bi, ch:16, chapter:'Excretory Products and their Elimination', games:[
  {title:'Waste Types', icon:'🚽', type:'bins',
   bins:['a|🐟|Ammonotelic','u|🧍|Ureotelic','r|🐦|Uricotelic'],
   items:['a||Bony fish','a||Tadpole','u||Humans','u||Adult frog','r||Birds','r||Lizards']},
  {title:'Nephron Path', icon:'🫘', type:'sequence', prompt:'Path of filtrate', items:['|Bowman’s capsule','|PCT','|Loop of Henle','|DCT','|Collecting duct']},
  {title:'Kidney Hormones', icon:'💧', type:'pairs', pairs:[['|ADH','|More water reabsorbed'],['|Renin–angiotensin','|Raises BP'],['|Aldosterone','|Na⁺ reabsorption'],['|ANF','|Lowers BP'],['|Dialysis','|Artificial kidney']]}
]});
QR.add({cls:11, subject:Bi, ch:17, chapter:'Locomotion and Movement', games:[
  {title:'Joint Types', icon:'🦴', type:'pairs', pairs:[['|Ball and socket','|Shoulder, hip'],['|Hinge','|Knee, elbow'],['|Pivot','|Atlas and axis'],['|Gliding','|Carpals'],['|Saddle','|Thumb carpal–metacarpal']]},
  {title:'Muscle Truths', icon:'💪', type:'swipe', cards:['T|Ca²⁺ triggers muscle contraction','T|The sarcomere shortens; filaments don’t','F|Humans have 300 bones in adults|206 bones','T|Gout is uric acid in joints']}
]});
QR.add({cls:11, subject:Bi, ch:18, chapter:'Neural Control and Coordination', games:[
  {title:'Nerve Impulse', icon:'⚡', type:'gaps', lines:['Resting membrane is [polarised].','Na⁺ rushing in causes [depolarisation].','Chemical messengers at synapses are [neurotransmitters].'], extra:['K⁺','hormones']},
  {title:'Brain Regions', icon:'🧠', type:'pairs', pairs:[['|Cerebrum','|Thinking, memory'],['|Cerebellum','|Balance'],['|Medulla','|Breathing, heartbeat'],['|Hypothalamus','|Thirst, temperature'],['|Corpus callosum','|Joins hemispheres']]}
]});
QR.add({cls:11, subject:Bi, ch:19, chapter:'Chemical Coordination and Integration', games:[
  {title:'Gland ↔ Hormone', icon:'💉', type:'pairs', pairs:[['|Pituitary','|Growth hormone'],['|Thyroid','|Thyroxine'],['|Pancreas','|Insulin, glucagon'],['|Adrenal medulla','|Adrenaline'],['|Pineal','|Melatonin'],['|Parathyroid','|PTH (raises Ca²⁺)']]},
  {title:'Hormone Disorders', icon:'🩺', type:'pairs', pairs:[['|Too little GH (child)','|Dwarfism'],['|Too much GH (child)','|Gigantism'],['|Iodine deficiency','|Goitre'],['|Low insulin','|Diabetes mellitus'],['|Low ADH','|Diabetes insipidus']]}
]});
})();
