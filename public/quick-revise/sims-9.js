/* =====================================================================
   QUICK REVISE LAB — (9): 🎯 "Try this" inquiry challenges for the
   simulations + extra interactives for the last single-piece chapters.
   Challenges are self-checked (tick when done) and saved on the device.
   ===================================================================== */
(function(){
'use strict';
const LAB = window.LAB; if (!LAB || !LAB.tasks) return;
LAB.tasks({
  /* primary & maths */
  count:['Count up to 5 and say each number aloud.', 'Change the picture to 🐟 and count 3 fish.', 'Take away one at a time until there are none left.'],
  addpics:['Show 4 + 3 and count all the apples.', 'Take away 2 from 6. How many are left?', 'Find two numbers that make 9 together.'],
  abacus:['Build the number 40. Which rod stays empty?', 'Keep adding ones until a rod "carries" to the next.', 'Build your own roll number or house number.'],
  clock:['Set the clock to half past 4.', 'Set "quarter to 8". Where is the long hand?', 'How many minutes does the long hand take to go all the way round?'],
  money:['Pay exactly ₹25 using the fewest coins and notes.', 'Pay ₹56 in two different ways.', 'Get a new price and pay it without going over.'],
  fraction:['Make 1/2, then 2/4, then 4/8. What do you notice?', 'Make 3/4. What is it as a decimal?', 'Find the fraction equal to 0.75.'],
  area:['Make a shape with area 12 — find two different ones.', 'Which 12-square rectangle has the smallest perimeter?', 'Keep the perimeter 20 and find the biggest area.'],
  angle:['Make an acute, a right, an obtuse and a reflex angle.', 'Make 135°. What is its reflex partner?', 'Make a straight angle. How many right angles fit in it?'],
  numline:['Work out −3 + 5 by hopping.', 'Work out 2 − (−4). Why is it the same as 2 + 4?', 'Find two ways to land on −6.'],
  pythag:['Find the hypotenuse for a = 3, b = 4.', 'Find another whole-number triple using the sliders.', 'Check: is a² + b² = c² for a = 6, b = 8?'],
  linear:['Make a line that falls from left to right.', 'Make two parallel lines — what is the same about them?', 'Make two lines meet at (2, 3).'],
  quad:['Make the parabola open downwards.', 'Make D = 0 so there is exactly one root.', 'Make a parabola with no real roots.'],
  trig:['Find the angle where sin θ = cos θ.', 'At which angles is sin θ = 0?', 'In which quadrant are both sin and cos negative?'],
  prob:['Toss a coin 10 times, then 1000 times. Which is closer to 0.5?', 'Roll the dice 1000 times. Are all faces close to 1/6?', 'Predict how many heads in 100 tosses, then test it.'],
  data:['Make mangoes the mode.', 'Make bananas the least popular fruit.', 'Switch to the pie chart. Which slice is biggest?'],
  symmetry:['Draw a butterfly with 1 line of symmetry.', 'Draw a pattern with 2 lines of symmetry.', 'Make a rangoli using 4-fold symmetry.'],
  ap:['Make an AP whose 10th term is 29.', 'Make a decreasing AP.', 'Make the 5th term equal 0.'],
  coords:['Put P in Quadrant II and Q in Quadrant IV.', 'Make PQ exactly 5 units long.', 'Make the midpoint (0, 0).'],
  solids:['Check F + V − E for a cube and a pyramid.', 'Which solid has no edges and no vertices?', 'Find a solid with exactly one vertex.'],
  calc:['Find where the slope of x³ − 3x is zero.', 'Is the slope of eˣ ever negative?', 'Find the area under x² from 0 to 2.'],
  vector:['Make A and B perpendicular (A·B = 0).', 'Make A + B = 0. What do you notice?', 'Make |A + B| = |A| + |B|.'],
  sets:['Find A ∩ B. How many elements?', 'Check n(A ∪ B) = n(A) + n(B) − n(A ∩ B).', 'Which operation gives {1, 2, 3}?'],
  matrix:['Make the determinant 0. What happens to the square?', 'Make a matrix that flips the plane (det < 0).', 'Make a matrix that doubles every area.'],
  conic:['Make a circle, then a parabola.', 'Make a hyperbola. What is e?', 'Make a very thin ellipse.'],
  ineq:['Change the profits so the best corner moves.', 'Make the feasible region a triangle.', 'Find the maximum Z for your settings.'],
  hundred:['Skip count in 5s. What digit do they end in?', 'Skip count in 10s. What pattern do you see?', 'Tap 47 — how many tens and ones?'],
  bond:['Find all pairs that make 10.', 'Show 7 + 3 and 3 + 7.', 'Make 20 with two equal parts.'],
  fwall:['Find a fraction equal to 1/2 in three rows.', 'Which is bigger: 2/3 or 3/4?', 'Find 4 pieces that line up with 1/3.'],
  decgrid:['Shade 0.5. How many hundredths is that?', 'Shade 25% of the grid.', 'Shade 0.07 and 0.7 — which is more?'],
  construct:['Watch the perpendicular bisector. Why must the radius be more than half AB?', 'Construct 60° and explain why it works.', 'Draw an angle bisector on paper with a real compass.'],
  height:['Find the height of a tower 40 m away at 45°.', 'What angle makes the height equal to the distance?', 'Walk closer: does the angle go up or down?'],
  trisum:['Drag the corners: does the sum ever change from 180°?', 'Make a right triangle.', 'Set k = 2 — how many times bigger is the area?'],
  statdots:['Make the mean and median equal.', 'Drag one dot far right. Which changes more — mean or median?', 'Create two modes.'],
  point3d:['Put P on the z-axis.', 'Make P exactly 5 units from the origin.', 'Put P in the octant (−, +, −).'],
  argand:['Multiply by i four times. Where do you end up?', 'Make |z| = 5.', 'Find z with argument 90°.'],
  limit:['Make h tiny for the "hole". What value do both sides approach?', 'Show that the jump has different left and right limits.', 'Check sin x / x near 0.'],
  probtree:['Find P(both red) with 3 red and 2 blue, without replacement.', 'Switch to with replacement — does P(both red) go up or down?', 'Make P(one of each) as large as possible.'],
  bodmas:['Step through 8 + 6 × 2 − 4 ÷ 2.', 'Why does 36 ÷ 6 ÷ 2 go left to right?', 'Write your own expression where brackets change the answer.'],
  commas:['Write 1 crore in the international system.', 'How many lakhs make 1 million?', 'Read a 9-digit number aloud in both systems.'],
  divis:['Find a number divisible by 3 but not by 9.', 'Find a number divisible by 11.', 'Why is every number divisible by 6 also divisible by 3?'],
  signs:['Read down the −2 column. What pattern makes (−2) × (−3) positive?', 'Find all products equal to −12.', 'What is (−1) × (−1) × (−1)?'],
  area23:['Show 23 × 14 as four parts.', 'Which part is always the biggest?', 'Use it to work out 35 × 12 in your head.'],
  triples:['Find the triple for m = 3, n = 2.', 'Find a triple with hypotenuse 25.', 'Is (6, 8, 10) made by the formula? What m and n?'],
  paraarea:['Watch the parallelogram turn into a rectangle.', 'Make base 8, height 3. Find both areas.', 'Why is a triangle exactly half?'],
  sector:['Find the area of a quarter circle (90°).', 'What angle gives half the circumference as arc?', 'Check that the tangent is at 90° to the radius.'],
  section:['Find the midpoint (m = n).', 'Divide in the ratio 1 : 2 and 2 : 1. What changes?', 'Find the ratio that puts P closest to B.'],
  gauss:['Find 1 + 2 + … + 15 using pairs.', 'Change d to 2. What do the columns add to?', 'Use the trick to add 1 to 100 on paper.'],
  binsearch:['Think of a number and let the computer find it.', 'Did it ever take more than 7 guesses?', 'How many guesses for 1 to 1000? (Hint: 2¹⁰)'],
  truth:['When is p → q false?', 'Find when p ∧ q and p ∨ q both are true.', 'Check ¬(p ∧ q) equals ¬p ∨ ¬q for all rows.'],
  polyroots:['Make a cubic with zeros −1, 0, 2.', 'Make the sum of zeros 0.', 'Make a quadratic whose product of zeros is negative.'],
  complsq:['Complete the square for x² + 6x.', 'What number is always missing in the corner?', 'Use it to solve x² + 6x − 7 = 0.'],
  arrange:['List all arrangements of 3 letters taken 2 at a time.', 'Check ⁿPᵣ = ⁿCᵣ × r!.', 'Why is ⁵C₂ = ⁵C₃?'],
  ellipse:['Make the foci meet. What shape do you get?', 'Make e close to 1.', 'Check PF₁ + PF₂ stays the same as the pencil moves.'],
  relprop:['Make a relation that is reflexive but not symmetric.', 'Make an equivalence relation.', 'Make one that is symmetric but not transitive.'],
  matmul:['Step through all four entries.', 'Work out BA on paper. Is it the same as AB?', 'Which entry uses row 2 and column 1?'],
  maxbox:['Find the cut size that gives the biggest volume.', 'What happens at x = 9?', 'Check that V′ = 0 at the best cut.'],
  riemann:['Use 1 rectangle, then 60. How does the error change?', 'Find the smallest n with error below 0.01.', 'Why do midpoints work better than left edges?'],
  cooling:['Find the doubling time when k = 0.3.', 'Cool the tea faster — which k?', 'After a long time, what temperature does the tea reach?'],
  euclid:['Run the algorithm for 24 and 18.', 'Find two numbers whose HCF is 1.', 'Check HCF × LCM = a × b.'],
  sieve:['Cross out multiples of 2, 3, 5 and 7. How many primes are left?', 'Tap 84 — what are its prime factors?', 'Find a pair of twin primes (like 11 and 13).'],
  balance:['Solve the equation keeping the balance level.', 'Try "−1 from left only". What happens?', 'Solve three new equations.'],
  powers:['Find a number that is both a square and a cube.', 'How many folds make more than 1000 layers?', 'Check 1729 = 1³ + 12³.'],
  circle:['Roll the circle. How many diameters fit in one turn?', 'Switch to slices and use 32. Does it look like a rectangle?', 'Double the radius — what happens to the area?'],
  identity:['Check (5 + 3)² = 64 from the four parts.', 'Show (a + b)(a − b) for a = 7, b = 3.', 'Why is (a + b)² not a² + b²?'],
  quadri:['Make a square, then turn it into a rhombus.', 'Make a trapezium.', 'Do the angles ever stop adding to 360°?'],
  interest:['Find when compound interest is ₹1,000 more than simple interest.', 'How long to double ₹10,000 at 8%?', 'Compare 5% for 20 years and 10% for 10 years.'],
  functions:['Make a one-one onto function.', 'Make a many-one function.', 'Remove one arrow. Is it still a function?'],
  slopefield:['For dy/dx = −x/y, tap a point — what shape is the curve?', 'For dy/dx = y, where does the curve grow fastest?', 'Draw three curves for dy/dx = x.'],
  ruler:['Measure the pencil starting from 0.', 'Measure it starting from 3 cm.', 'Which object is between 6 and 7 cm?'],
  vernier:['Read 23.4 mm on the calipers.', 'What is the least count?', 'Set the jaws to 4.7 cm.'],
  /* science */
  separate:['Choose the right method for salt + water.', 'Why can’t you filter salt out of water?', 'Which method separates husk from grain?'],
  balanceeq:['Balance CH₄ + O₂ without hints.', 'Balance Fe + O₂ → Fe₂O₃.', 'Why must you never change the small numbers?'],
  reactivity:['Find a metal that displaces copper from CuSO₄.', 'Find a pair with no reaction.', 'Which metals give bubbles with HCl?'],
  change:['Find three reversible changes.', 'Find a chemical change from your kitchen.', 'Is boiling water physical or chemical?'],
  energyramp:['Turn friction off. Does the ball ever lose height?', 'Turn friction on. Where does the energy go?', 'Double the height — what happens to the speed at the bottom?'],
  lever:['Balance 60 N with the smallest effort.', 'Make the mechanical advantage 3.', 'When is effort more than load?'],
  herd:['Run with 20% vaccinated, then 70%.', 'Find the lowest % where the outbreak stays small.', 'Why are unvaccinated people protected too?'],
  equil:['Wait for equilibrium. Are A and B still changing into each other?', 'Add 30 A. Which way does it shift?', 'Heat it up. What happens to K?'],
  galvanic:['Build the Daniell cell (Zn–Cu). What voltage?', 'Find the pair with the highest voltage.', 'Which way do electrons flow?'],
  diode:['Find the knee voltage where current shoots up.', 'Apply −5 V. Does the LED glow?', 'What happens to the depletion layer in reverse bias?'],
  stress:['Stay in the elastic region.', 'Find the breaking point.', 'Which material stretches most for the same load?'],
  molarity:['Make a 1 M solution two different ways.', 'Halve the volume — what happens to molarity?', 'Find the freezing point for 2 mol in 1 L.'],
  arm:['Bend the arm. Which muscle contracts?', 'Straighten it. Which muscle contracts now?', 'Why do muscles work in pairs?'],
  plate:['Get a balance score above 85.', 'What happens if half the plate is junk?', 'Plan your own lunch plate.'],
  circuit:['Make the bulb as bright as possible using only 2 cells.', 'Find three materials that are conductors.', 'Add one cell at a time. What happens to the bulb?'],
  magnet:['Find where the compass needle points along the magnet.', 'Show that like poles repel.', 'Where is the field strongest?'],
  charges:['Make two charges attract.', 'Double the distance. What happens to the force?', 'Make both charges negative. What do the lines do?'],
  induction:['Push the magnet in. Which way does the needle swing?', 'Hold it still inside the coil. Any current?', 'Move it faster — what changes?'],
  shadow:['Make the shadow as big as possible.', 'Which material gives no shadow?', 'Explain why shadows form.'],
  optics:['Make a real, inverted, same-size image with a convex lens.', 'Make a virtual, magnified image.', 'Which mirror always gives a smaller, upright image?'],
  prism:['Which colour bends the most?', 'Use only red light. Does it split?', 'Find an angle where some light reflects inside.'],
  photoelec:['Find the longest wavelength that frees electrons from sodium.', 'Make the light brighter. Do electrons get faster?', 'Which metal needs the most energy?'],
  ph:['Find a strong acid and a strong base.', 'Neutralise lemon juice with drops of base.', 'Which indicator turns red in a base?'],
  particles:['Melt the ice. What changes for the particles?', 'Boil the water. How do particles move now?', 'Why can gases be compressed?'],
  gas:['Halve the volume. What happens to pressure?', 'Double the temperature at fixed volume.', 'Check PV stays the same at constant T.'],
  atom:['Build a neutral carbon atom.', 'Make Na⁺ — what did you remove?', 'Make an isotope of hydrogen.'],
  mol3d:['Turn water. What is its bond angle?', 'Find the molecule with a triple bond.', 'Which shape does methane have?'],
  photo:['Find the limiting factor when light is low.', 'Get the maximum rate.', 'What gas bubbles out of the leaf?'],
  cell3d:['Peel the plant cell down to the nucleus.', 'Find two parts only in plant cells.', 'Tap the mitochondria. What is its job?'],
  mitosis:['Pause at metaphase. Where are the chromosomes?', 'In which stage do sisters separate?', 'How many cells at the end?'],
  germinate:['Turn off water. Does the seed grow?', 'Grow it without sunlight. What does it look like?', 'Which grows first — root or shoot?'],
  punnett:['Cross Tt × Tt. What is the ratio?', 'Cross TT × tt. What are all the children?', 'Which cross gives 1 : 1?'],
  dna:['Pair the strands. What pairs with G?', 'Transcribe it. What replaces T?', 'Translate it. Which codon starts the protein?'],
  moths:['Switch to sooty bark and run 5 generations.', 'Switch back. Do light moths return?', 'Explain natural selection in one sentence.'],
  motion:['Make a straight-line distance–time graph.', 'Make the car slow down and stop.', 'Find the distance from the area under v–t.'],
  projectile:['Find the angle that gives the longest range.', 'Show that 30° and 60° land at the same place.', 'Launch on the Moon. What changes?'],
  pendulum:['Double the length. What happens to T?', 'Does mass change the period?', 'Find the length for T = 2 s.'],
  wave:['Make a high-pitched loud sound.', 'Double the frequency. What happens to the wavelength?', 'Switch to longitudinal. Find a compression.'],
  forces:['Balance the forces so the box stays still.', 'Make the box accelerate at 2 m/s².', 'Turn off friction and give one push. What happens?'],
  float:['Find an object that floats in salt water but sinks in plain water.', 'Make iron float.', 'Why does ice float?'],
  orbit:['Make a circular orbit.', 'Make an ellipse.', 'Escape from Earth!'],
  thermo:['Find the temperature where °C = °F.', 'Convert body temperature to °F and K.', 'Find 0 K in °C.'],
  conduct:['Which rod drops all its pins first?', 'Which material would make a good pan handle?', 'Rank the materials from best to worst conductor.'],
  moon:['Find the full moon. Where is the Moon then?', 'Find the first quarter.', 'How many days from new moon to full moon?'],
  globe:['Find the Tropic of Cancer passing through India.', 'Tap Rewari/Delhi. What is its latitude?', 'Find a place with local time 5:30 h ahead of GMT.'],
  earthcut:['Dive to the liquid layer. Which is it?', 'Find the hottest layer.', 'How thick is the crust compared to the mantle?'],
  watercycle:['Turn up the heat. Does it rain sooner?', 'Name the four stages in order.', 'Where does river water go?'],
  market:['Make a shortage at a low price.', 'Show what a bad harvest does to price.', 'Find the equilibrium after incomes rise.'],
  acceq:['Record 5 transactions. Is it still balanced?', 'Which transaction changes only assets?', 'What happens to capital when profit is earned?'],
  decay:['After 2 half-lives, how many atoms remain?', 'Change the half-life. Does the curve shape change?', 'Is decay of one atom predictable?'],
  tester:['Find all magnetic objects.', 'Find a translucent object.', 'Find an object that floats and is an insulator.'],
  solar:['Which planet has the shortest year?', 'Watch Earth go round once. How many times does Jupiter go round?', 'Tap Saturn. What is special about it?'],
  seasons:['Find the month of the summer solstice.', 'Find an equinox.', 'Why is Delhi’s day longest in June?'],
  eclipse:['Make a solar eclipse.', 'Make a lunar eclipse.', 'Why don’t eclipses happen every month?'],
  eye:['Fix myopia with the right lens.', 'Fix hypermetropia.', 'Where does the image form in a normal eye?'],
  echo:['Find the depth if the echo takes 2 s in sea water.', 'Which medium gives the fastest echo?', 'How far must a wall be to hear an echo in air?'],
  capacitor:['Double the area. What happens to C?', 'Add glass as a dielectric.', 'Find the energy stored at 24 V.'],
  acgen:['Turn faster. What happens to the peak?', 'When is the emf zero?', 'How many times does current reverse per turn?'],
  emspec:['Find the visible band.', 'Which waves have the most energy?', 'Which waves does your phone use?'],
  bohr:['Find a jump that gives red light.', 'Which series is ultraviolet?', 'Find the jump with the most energy.'],
  ydse:['Make the fringes wider.', 'Compare red and blue fringes.', 'What happens if you bring the slits closer?'],
  pv:['Which process does the most work?', 'Show a process with zero work.', 'Why is the adiabatic curve steeper?'],
  spring:['Double the mass. What happens to T?', 'Make the oscillation faster.', 'Where is the mass fastest?'],
  ptable:['Which element is the largest atom here?', 'Which is the most electronegative?', 'Find a metalloid.'],
  dihybrid:['Count the round-yellow boxes.', 'Which phenotype appears only once?', 'What fraction are wrinkled-green?'],
  belljar:['Pull the diaphragm down. What happens to the lungs?', 'Explain why air rushes in.', 'Count your own breaths in a minute.'],
  enzyme:['Find pepsin’s best pH.', 'Heat amylase to 70°C. What happens?', 'Which enzyme works in the stomach?'],
  seriesparallel:['Add bulbs in series. What happens to brightness?', 'Remove a bulb in parallel.', 'Why is house wiring parallel?'],
  rust:['Wait a week. Which nail rusts?', 'Why is the water boiled in tube 3?', 'Name two ways to prevent rusting.'],
  heat3:['Find the method that works in space.', 'Watch the convection current. Where does warm water go?', 'Why do we wear light colours in summer?'],
  diffuse:['Which beaker mixes faster?', 'Drop ink again. Is the result repeatable?', 'Where does diffusion happen in your body?'],
  foodweb:['Remove the rabbit. Who is affected?', 'Remove the grass. What happens to everything?', 'Which animal has the most food sources?'],
  displace:['Make a round trip with zero displacement.', 'Make distance and displacement equal.', 'Walk an L-shape. Which is bigger?'],
  lorentz:['Increase B. What happens to the circle?', 'Switch to an electron.', 'Does the speed change in the field?'],
  binding:['Find the most stable nucleus.', 'Which side releases energy by fusion?', 'Where is uranium on the curve?'],
  gates:['Make AND output 1.', 'Find inputs where XOR is 1.', 'Which gates are called universal?'],
  osmosis:['Add more sugar. Which way does water move?', 'Set sugar to 0. Does the level change?', 'Explain why raisins swell in water.'],
  collide:['Raise the temperature. Does the rate go up?', 'Raise the concentration.', 'Why don’t all collisions react?'],
  bloodgroup:['Find the universal donor.', 'Find the universal receiver.', 'Can A+ give blood to B+?'],
  fairtest:['Design a fair test for water.', 'Change two things. Why is it unfair?', 'Plan a fair test of your own idea.'],
  foodtest:['Test potato with iodine.', 'Find a food with both protein and fat.', 'Test the leaf kept in the dark.'],
  tyndall:['Which mixtures show the beam?', 'Which mixture settles down?', 'Is milk a solution or a colloid?'],
  saturate:['Saturate cold water with salt.', 'Heat it. Does more dissolve?', 'Compare sugar and salt.'],
  livingtree:['Check the plant. Is it living?', 'Why is fire non-living?', 'Is a robot living? Why not?'],
  /* commerce, economics, geography, civics */
  deprec:['Compare SLM and WDV book values after 5 years.', 'Make WDV depreciation in year 1 equal ₹30,000.', 'Why does WDV never reach zero?'],
  partner:['Share ₹1,20,000 in 3 : 2 : 1.', 'Admit D for 20%. What is the new ratio?', 'Find each partner’s sacrifice.'],
  ratios:['Make the current ratio 2 : 1.', 'Make the debt–equity ratio safe (≤ 2).', 'Raise net profit to 15% of sales.'],
  leverage:['Find when more debt increases EPS.', 'Make debt harmful.', 'What is the EPS with 0% debt?'],
  maslow:['Which need motivates a new worker on a low salary?', 'What motivates someone with everything else?', 'Give one incentive for esteem needs.'],
  multiplier:['Find the money multiplier for 10% reserves.', 'Find k when MPC = 0.8.', 'Why does each round get smaller?'],
  budget:['Make the fiscal deficit zero.', 'Make the primary deficit zero.', 'Why is a revenue deficit worrying?'],
  trade:['Make a trade surplus.', 'Weaken the rupee. What happens to the shirt’s price abroad?', 'What does ₹83/$ mean for an imported phone part?'],
  correl:['Make r close to +1.', 'Make r close to −1.', 'Give a real example of negative correlation.'],
  indexno:['Raise petrol’s price. What happens to the index?', 'Make the index exactly 100.', 'Find the inflation rate.'],
  sectors:['When did services overtake agriculture in GDP?', 'What share of jobs is still in farming today?', 'Explain disguised unemployment.'],
  ppf:['Put the dot on the frontier.', 'Show unemployment.', 'Shift the PPF out with new technology.'],
  hdi:['Compare India and Norway.', 'Which raises HDI more: +5 years of life or +$5,000?', 'Find what makes Niger’s HDI low.'],
  energymix:['Get CO₂ below 200 g/kWh.', 'Set India’s mix. What is its CO₂?', 'Why can’t we use only solar?'],
  meander:['Watch until the oxbow lake forms.', 'Where does erosion happen — inside or outside of the bend?', 'Name a river with many meanders.'],
  costs:['Find the shutdown price.', 'Find a price where the firm earns profit.', 'Where does MC cut AC?'],
  valadd:['Add up all sales. Why is it wrong?', 'Which stage adds the most value?', 'Check: value added = final good value.'],
  freq:['Try class widths 5 and 25.', 'Find the modal class.', 'Make new data and compare the shape.'],
  finstat:['Make gross profit 40% of sales.', 'Make a net loss.', 'What happens to profit if closing stock rises?'],
  disguised:['Add workers until output stops rising.', 'How many are disguisedly unemployed with 9 workers?', 'Suggest jobs for the extra workers.'],
  breeze:['Show a sea breeze.', 'Show the summer monsoon.', 'Why does wind blow from high to low pressure?'],
  atmos:['Find the ozone layer.', 'Find the coldest layer.', 'In which layer do planes fly?'],
  insol:['Compare the Equator and 60°N.', 'Where is Rewari (28°N)?', 'Why are the poles cold?'],
  tides:['Make a spring tide.', 'Make a neap tide.', 'How many high tides in a day?'],
  plates:['Show how the Himalayas formed.', 'Find where new crust forms.', 'Which boundary causes earthquakes without volcanoes?'],
  pyramid:['Make an expanding pyramid.', 'Set Japan. What shape is it?', 'Why does India have a demographic dividend?'],
  fptp:['Give Party A 40% but most seats.', 'Make FPTP and PR give the same seats.', 'Which system does Lok Sabha use?'],
  timeline:['Find the Revolt of 1857.', 'What happened in the world in 1945?', 'Zoom to Ancient and find the Harappan cities.'],
  govmap:['Who heads the state executive?', 'Show checks & balances.', 'Which body runs your village or town?'],
  neighbours:['Which neighbour lies to the east?', 'Name the capital of Nepal.', 'Which neighbours share only sea borders?'],
  euler:['Can you trace the open envelope? Where must you start?', 'Why is the square with diagonals impossible?', 'Draw your own figure and count odd corners.'],
  urban:['How much did urban share grow from 1951 to 2011?', 'Name two megacities.', 'Why do people move to cities?'],
  ocean:['Dive to the twilight zone.', 'What is the pressure at 1,000 m?', 'Find the deepest zone.'],
  modes:['Which mode is cheapest for heavy goods?', 'Which is fastest?', 'Which gives door-to-door service?'],
  goodwill:['Find goodwill by the average profit method.', 'Find it by the super profit method.', 'What happens if normal profit exceeds average profit?'],
  budget503020:['Make a budget that saves 20%.', 'What happens if wants are too high?', 'How much would you save in a year?'],
  /* languages & EVS */
  tense:['Make the same sentence in all three times.', 'Change only the time from past to future. Which words change?', 'Write your own sentence in the past continuous.'],
  pos:['Colour all the nouns.', 'Tap three words and read what each one does.', 'Find a conjunction and a preposition.'],
  phonics:['Blend all words in the -at family.', 'Say the -ug family and clap the rhyme.', 'Make up a new -en word.'],
  hpos:['सभी संज्ञा शब्द खोजो।', 'हर वाक्य में क्रिया पहचानो।', 'एक विशेषण से अपना वाक्य बनाओ।'],
  roop:['"बालक" की षष्ठी बहुवचन बताओ।', '"खोजो" खेल में 5 अंक लाओ।', 'पठ् का लृट् उत्तमपुरुष एकवचन बताओ।'],
  ginti:['५ तक गिनो।', 'एक-एक करके घटाओ।', 'अपनी उम्र जितने चित्र बनाओ।'],
  colours:['Make orange.', 'Make green.', 'Which two colours make purple?'],
  sounds:['Find the animal that says "moo".', 'Copy three animal sounds.', 'Which animal hoots at night?'],
  body:['Tap the part that helps you see.', 'Tap the part that helps you hear.', 'Touch your own nose, then tap it here.'],
  transport:['Find two vehicles that fly.', 'Find something that goes on water.', 'How do you come to school?'],
  family:['Who is your father’s father?', 'Who is your mother’s brother?', 'Draw your own family tree.'],
  traffic:['What does red mean?', 'Make the car go.', 'Where should you cross the road?']
});

/* ---------- extra pieces for the remaining single-piece chapters ---------- */
const D = LAB.D, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (v, d=2) => { const x = +(+v).toFixed(d); return Object.is(x, -0) ? '0' : String(x); };

LAB.sim({id:'tmcolour', title:'Colours of transition-metal ions', badge:'🧪 Virtual chemistry lab', rule:{cls:[12, 12], subj:['Chemistry'], re:/d- and f-Block|Coordination/},
  intro:'Partly filled d orbitals make transition-metal ions coloured and often magnetic. Count the unpaired electrons to find the magnetic moment.',
  build(el, L){
    const I = [['Ti³⁺', 1, '#A855F7', 'purple'], ['V³⁺', 2, '#22C55E', 'green'], ['Cr³⁺', 3, '#7C3AED', 'violet'], ['Mn²⁺', 5, '#FBCFE8', 'pale pink'], ['Fe³⁺', 5, '#CA8A04', 'yellow-brown'], ['Fe²⁺', 6, '#86EFAC', 'pale green'], ['Co²⁺', 7, '#F472B6', 'pink'], ['Ni²⁺', 8, '#16A34A', 'green'], ['Cu²⁺', 9, '#3B82F6', 'blue'], ['Zn²⁺', 10, '#F8FAFC', 'colourless'], ['Sc³⁺', 0, '#F8FAFC', 'colourless']];
    let k = 8;
    const cv = L.canvas(340, 200), out = L.out();
    L.seg(L.add('<div></div>'), I.map((x, i) => [String(i), x[0]]), '8', v => { k = +v; draw(); });
    function draw(){
      const [n, d, c, cn] = I[k], unp = d <= 5 ? d : 10 - d, ctx = cv.ctx; D.clear(cv, '#fff');
      ctx.fillStyle = c; ctx.globalAlpha = .85; ctx.fillRect(40, 70, 90, 110); ctx.globalAlpha = 1; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.strokeRect(40, 50, 90, 130);
      for (let o = 0; o < 5; o++){ const x = 160 + o * 34; D.rrect(ctx, x, 90, 30, 34, 4, '#F8FAFC', '#64748B', 1.5); const e = d > o ? 1 : 0, e2 = d > o + 5 ? 1 : 0; if (e) D.text(ctx, '↑', x + 9, 107, {size:18, color:'#DC2626'}); if (e2) D.text(ctx, '↓', x + 21, 107, {size:18, color:'#2563EB'}); }
      D.text(ctx, '3d orbitals', 245, 75, {size:11, color:'#64748B'});
      out.innerHTML = `<b>${n}</b> · 3d<sup>${d}</sup> · <b>${unp}</b> unpaired electron${unp === 1 ? '' : 's'} · colour in water: <b>${cn}</b><br>Magnetic moment μ = √(n(n+2)) = <b>${fmt(Math.sqrt(unp * (unp + 2)), 2)} BM</b> ${unp ? '(paramagnetic)' : '(diamagnetic)'}<br><small>d⁰ and d¹⁰ ions have no d–d transitions, so they are colourless.</small>`;
    }
    draw();
  }});

LAB.sim({id:'shortpath', title:'Shortest route on a map', badge:'🧪 Graph puzzle', rule:{cls:[8, 12], subj:['Maths'], re:/Dots and Lines|Graph|Linear Programming/},
  intro:'Dots are places and lines are roads with distances. Tap a route from Home to School and try to find the shortest one.',
  build(el, L){
    const P = [['🏠 Home', 30, 120], ['A', 110, 40], ['B', 110, 200], ['C', 200, 120], ['D', 270, 40], ['🏫 School', 310, 170]];
    const E = [[0, 1, 4], [0, 2, 2], [1, 2, 1], [1, 3, 5], [2, 3, 8], [1, 4, 6], [3, 4, 2], [3, 5, 3], [4, 5, 6], [2, 5, 10]];
    let path = [0];
    const cv = L.canvas(340, 240), out = L.out(), row = L.add('<div class="row"></div>');
    L.btn(row, '↺ Start again', () => { path = [0]; draw(); }); L.btn(row, '💡 Show the shortest', () => { path = best().p; draw(); }, 'pri');
    const w = (a, b) => (E.find(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)) || [])[2];
    function best(){ const dist = P.map(() => Infinity), prev = P.map(() => -1), done = new Set(); dist[0] = 0; while (done.size < P.length){ let u = -1; P.forEach((_, i) => { if (!done.has(i) && (u < 0 || dist[i] < dist[u])) u = i; }); done.add(u); E.forEach(([a, b, x]) => { [[a, b], [b, a]].forEach(([s, t]) => { if (s === u && dist[u] + x < dist[t]){ dist[t] = dist[u] + x; prev[t] = u; } }); }); } const p = []; for (let v = 5; v >= 0; v = prev[v]) p.unshift(v); return {d:dist[5], p}; }
    cv.drag((x, y) => { const k = P.findIndex(p => Math.hypot(p[1] - x, p[2] - y) < 24); const last = path[path.length - 1]; if (k >= 0 && k !== last && w(last, k) && !path.includes(k)){ path.push(k); draw(); } });
    function draw(){
      const ctx = cv.ctx; D.clear(cv, '#fff');
      E.forEach(([a, b, x]) => { const on = path.some((v, i) => i && ((path[i - 1] === a && v === b) || (path[i - 1] === b && v === a))); D.line(ctx, [[P[a][1], P[a][2]], [P[b][1], P[b][2]]], on ? L.css() : '#CBD5E1', on ? 5 : 2); D.text(ctx, String(x), (P[a][1] + P[b][1]) / 2 + 6, (P[a][2] + P[b][2]) / 2 - 6, {size:12, color:'#475569'}); });
      P.forEach((p, i) => { D.circle(ctx, p[1], p[2], 20, path.includes(i) ? '#FEF3C7' : '#fff', '#334155', 2); D.text(ctx, p[0].split(' ')[0], p[1], p[2] + 1, {size:i === 0 || i === 5 ? 18 : 13}); });
      let tot = 0; for (let i = 1; i < path.length; i++) tot += w(path[i - 1], path[i]);
      const B = best();
      out.innerHTML = path[path.length - 1] === 5 ? `Your route: ${path.map(i => P[i][0].split(' ').pop()).join(' → ')} = <b>${tot} km</b> ${tot === B.d ? '🏆 That is the shortest!' : `(shortest is ${B.d} km — try again)`}` : `Route so far: <b>${tot} km</b> — 👆 tap a connected dot. <small>Map apps use this idea (Dijkstra's algorithm).</small>`;
    }
    draw();
  }});

LAB.sim({id:'elim', title:'Solve by elimination', badge:'🎞️ Step-by-step', rule:{cls:[9, 10], subj:['Maths'], re:/Two Variables|Pair of Linear/},
  intro:'Multiply the equations so one variable has the same coefficient, subtract to remove it, then substitute back.',
  build(el, L){
    const SYS = [[2, 3, 13, 1, -1, -1], [3, 2, 12, 1, 1, 5], [4, 1, 9, 2, 3, 7]];
    let k = 0, s = 0;
    const box = L.add('<div class="wm" style="text-align:left"></div>'), row = L.add('<div class="row" style="justify-content:center"></div>');
    L.seg(L.add('<div></div>'), SYS.map((q, i) => [String(i), `System ${i + 1}`]), '0', v => { k = +v; s = 0; draw(); });
    L.btn(row, '◀', () => { s = Math.max(0, s - 1); draw(); }); L.btn(row, 'Next step ▶', () => { s = Math.min(4, s + 1); draw(); }, 'pri');
    const eq = (a, b, c) => `${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}y = ${c}`;
    function draw(){
      const [a1, b1, c1, a2, b2, c2] = SYS[k], m1 = a2, m2 = a1, y = (c1 * m1 - c2 * m2) / (b1 * m1 - b2 * m2), x = (c1 - b1 * y) / a1;
      const lines = [`(1) ${eq(a1, b1, c1)}<br>(2) ${eq(a2, b2, c2)}`, `Make x match: (1) × ${m1} → ${eq(a1 * m1, b1 * m1, c1 * m1)}<br>(2) × ${m2} → ${eq(a2 * m2, b2 * m2, c2 * m2)}`, `Subtract: ${fmt(b1 * m1 - b2 * m2)}y = ${fmt(c1 * m1 - c2 * m2)} → <b>y = ${fmt(y)}</b>`, `Substitute in (1): ${a1}x + ${b1}(${fmt(y)}) = ${c1} → <b>x = ${fmt(x)}</b>`, `✅ Check in (2): ${a2}(${fmt(x)}) + ${b2}(${fmt(y)}) = ${fmt(a2 * x + b2 * y)} = ${c2}`];
      box.innerHTML = lines.slice(0, s + 1).map((l, i) => `<div style="padding:6px 0;border-bottom:1px dashed #E2E8F0;${i === s ? 'animation:flyin .4s both' : 'opacity:.7'}">${l}</div>`).join('') + `<small>The solution is where the two lines cross on a graph.</small>`;
    }
    draw();
  }});

const M = (id, title, labels, re, subj, cls, items, rev=false) => ({id, title, labels, reversible:rev, rule:{cls, subj, re}, items});
[
 M('m-opp-pics', 'Opposites with pictures', ['this', 'opposite'], /Opposites/, ['English'], [-1, 1], [['🐘 big', '🐭 small'], ['☀️ hot', '🧊 cold'], ['😊 happy', '😢 sad'], ['🐢 slow', '🐇 fast'], ['☀️ day', '🌙 night'], ['⬆️ up', '⬇️ down'], ['🔓 open', '🔒 closed']], true),
 M('m-orgsys', 'Organ systems (cockroach & frog)', ['system', 'key fact'], /Structural Organisation in Animals/, ['Biology'], [11, 11], [['Cockroach body', 'head, thorax, abdomen; 3 pairs of legs'], ['Cockroach blood', 'open circulatory system, colourless (no haemoglobin)'], ['Cockroach excretion', 'Malpighian tubules'], ['Frog heart', 'three chambers: 2 atria, 1 ventricle'], ['Frog respiration', 'through skin (in water) and lungs (on land)'], ['Frog', 'cold-blooded (poikilotherm); hibernates and aestivates']]),
 M('m-coord', 'Coordination compounds', ['complex', 'coordination no. · shape'], /Coordination/, ['Chemistry'], [12, 12], [['[Co(NH₃)₆]³⁺', '6 · octahedral'], ['[Ni(CO)₄]', '4 · tetrahedral'], ['[Pt(NH₃)₂Cl₂]', '4 · square planar (cis/trans isomers)'], ['[Fe(CN)₆]⁴⁻', '6 · octahedral (low spin)'], ['EDTA⁴⁻', 'hexadentate ligand — binds through 6 atoms'], ['Werner’s theory', 'primary valence (ionisable) & secondary valence (coordination number)']]),
 M('m-reprohealth', 'Reproductive health in India', ['topic', 'fact'], /Reproductive Health/, ['Biology'], [12, 12], [['RCH programme', 'Reproductive and Child Health care — awareness and services'], ['Amniocentesis', 'legally banned for sex determination to stop female foeticide'], ['MTP Act', 'Medical Termination of Pregnancy — regulates safe, legal procedures'], ['IVF', 'in vitro fertilisation — "test-tube baby"'], ['ZIFT / GIFT', 'assisted reproductive technologies'], ['Population control', 'awareness, education and family-planning methods']]),
 M('m-money', 'Functions of money', ['function', 'meaning'], /Barter|Money and Credit|Money and Banking/, ['Social Science', 'Economics'], [7, 12], [['Medium of exchange', 'removes the need for double coincidence of wants'], ['Measure of value', 'prices show what things are worth'], ['Store of value', 'save today, spend later'], ['Standard of deferred payment', 'loans can be repaid later in money'], ['Double coincidence of wants', 'both must want what the other has — the problem with barter']]),
 M('m-neighbour', 'Neighbours: capitals & currencies', ['country', 'capital · currency'], /Neighbours|South Asia/, ['Social Science', 'Political Science'], [7, 12], [['Pakistan', 'Islamabad · rupee'], ['Nepal', 'Kathmandu · rupee'], ['Bhutan', 'Thimphu · ngultrum'], ['Bangladesh', 'Dhaka · taka'], ['Sri Lanka', 'Colombo (Sri Jayawardenepura Kotte is the legislative capital) · rupee'], ['Myanmar', 'Naypyidaw · kyat'], ['Maldives', 'Malé · rufiyaa'], ['China', 'Beijing · yuan (renminbi)']]),
 M('m-langfam', 'Language families of India', ['family', 'examples'], /Home to Many|Unity in Diversity|Cultural/, ['Social Science'], [6, 8], [['Indo-Aryan', 'Hindi, Bengali, Marathi, Gujarati, Punjabi'], ['Dravidian', 'Tamil, Telugu, Kannada, Malayalam'], ['Austro-Asiatic', 'Santali, Mundari, Khasi'], ['Tibeto-Burman', 'Bodo, Manipuri (Meitei), languages of the north-east'], ['22 scheduled languages', 'listed in the Eighth Schedule of the Constitution']]),
 M('m-central', 'Central problems of an economy', ['problem', 'question'], /Problem of Choice|Microeconomics|Central Problem/, ['Social Science', 'Economics'], [9, 12], [['What to produce?', 'which goods and how much'], ['How to produce?', 'labour-intensive or machine-intensive'], ['For whom to produce?', 'how output is shared'], ['Scarcity', 'wants are unlimited, resources limited'], ['Opportunity cost', 'value of the next best alternative given up']]),
 M('m-gender', 'Key terms: gender, religion, caste', ['term', 'meaning'], /Gender, Religion and Caste/, ['Social Science'], [10, 10], [['Sexual division of labour', 'housework seen as women’s work, outside work as men’s'], ['Feminist movement', 'movements for equal rights for women'], ['Patriarchy', 'a system that values men more and gives them power'], ['Secular state', 'no official religion; equal freedom for all faiths'], ['Communalism', 'politics based on one religious group against others'], ['Reservation for women', 'one-third seats in panchayats and municipalities']]),
 M('m-forms', 'Forms of business compared', ['feature', 'sole · partnership · company'], /Forms of Business/, ['Business Studies'], [11, 11], [['Owners', '1 · 2–50 · 7+ (public) / 2–200 (private)'], ['Liability', 'unlimited · unlimited · limited'], ['Continuity', 'ends with owner · may end with a partner · perpetual succession'], ['Formation', 'easiest · partnership deed · registration under Companies Act'], ['Capital', 'smallest · moderate · largest']]),
 M('m-ethics', 'Responsible business in action', ['practice', 'responsibility towards'], /Social Responsibility|Business Ethics/, ['Business Studies'], [11, 11], [['Honest advertising', 'consumers'], ['Fair wages and safe factories', 'employees'], ['Paying taxes on time', 'government'], ['Treating waste before release', 'environment'], ['CSR spending (Companies Act, 2013)', 'community — 2% of average net profit for eligible companies'], ['Fair return on investment', 'owners']]),
 M('m-geoapproach', 'Approaches in geography', ['approach', 'idea'], /Geography as a Discipline|Human Geography|Nature and Scope/, ['Geography'], [11, 12], [['Environmental determinism', 'nature controls human life'], ['Possibilism', 'humans choose among the possibilities nature offers'], ['Neo-determinism ("stop and go")', 'humans can shape nature but within limits — Griffith Taylor'], ['Spatial organisation', 'where things are and why'], ['Systematic approach', 'study one theme (e.g. climate) worldwide'], ['Regional approach', 'study one region in all its aspects']]),
 M('m-hdpillars', 'Pillars of human development', ['pillar', 'meaning'], /Human Development|Development/, ['Geography', 'Social Science', 'Economics'], [10, 12], [['Equity', 'equal access to opportunities for all'], ['Sustainability', 'opportunities for future generations too'], ['Productivity', 'human labour productivity — invest in people'], ['Empowerment', 'power to make choices'], ['HDI dimensions', 'health, education, access to resources']])
].forEach(LAB.machine);
})();
