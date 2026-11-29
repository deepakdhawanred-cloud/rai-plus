/* EXTRA — second games for chapters that had one, Class 9 Social Science Part 2, more Hindi.
   QR.more(class, subject, chapterNumberOrName, [games]) adds games to an existing chapter. */
(function(){
const M = 'Maths', SS = 'Social Science', H = 'Hindi';
const m = (cls, ch, games) => QR.more(cls, M, ch, games);
const s = (cls, ch, games) => QR.more(cls, SS, ch, games);

/* ---------------- Science ---------------- */
QR.more(7, 'Science', 1, [
  {title:'Science Then & Now', icon:'🔭', type:'pairs', pairs:[['|Aryabhata','|Earth spins on its axis'],['|Galileo','|Telescope to study the sky'],['|Sushruta','|Early surgery'],['|C. V. Raman','|Scattering of light'],['|Microscope','|Revealed cells and microbes']]}
]);

/* ---------------- Maths: Class 6 ---------------- */
m(6, 3, [{title:'Number Play Puzzles', icon:'🧮', type:'gaps', lines:['Largest 4-digit number: [9999]','Smallest 5-digit number: [10000]','Digit sum of 4521 = [12]','A number reading the same both ways is a [palindrome].'], extra:['1000','11']}]);
m(6, 4, [{title:'Data Truths', icon:'📊', type:'swipe', cards:['T|In tally marks, the fifth mark is drawn across the other four','T|A pictograph needs a key (scale)','F|Bars in a bar graph can have different widths|They must be equal','T|Data should be organised before drawing a graph']}]);
m(6, 6, [{title:'Area or Perimeter?', icon:'📏', type:'bins',
  bins:['p|📏|Perimeter|length around','a|⬛|Area|space inside'],
  items:['p||Fencing a garden','p||Lace around a tablecloth','p||Running round a field','a||Carpeting a floor','a||Painting a wall','a||Tiles to cover a courtyard']}]);
m(6, 8, [{title:'Construction Words', icon:'📐', type:'pairs', pairs:[['|Compass','|Draws circles'],['|Ruler','|Draws straight lines'],['|Protractor','|Measures angles'],['|Perpendicular','|Meets at 90°'],['|Radius','|Centre to circle']]}]);

/* ---------------- Maths: Class 7 ---------------- */
m(7, 2, [{title:'Expression Truths', icon:'🧮', type:'swipe', cards:['T|Brackets are worked out first','T|Multiplication comes before addition','F|10 − 4 − 2 = 8|Work left to right: 4','T|a + b = b + a']}]);
m(7, 4, [{title:'Expression ↔ Words', icon:'🔤', type:'pairs', pairs:[['|n + 7','|7 more than n'],['|3x','|Three times x'],['|y − 4','|4 less than y'],['|p ÷ 2','|Half of p'],['|2(a + b)','|Twice the sum of a and b']]}]);
m(7, 5, [{title:'Find the Angle', icon:'📐', type:'gaps', lines:['Linear pair: 110° + [70°] = 180°','Vertically opposite to 65° is [65°]','Co-interior angles: 120° and [60°]'], extra:['110°','90°']}]);
m(7, 6, [{title:'Odd or Even?', icon:'🎲', type:'bins', bins:['o||Odd','e||Even'], items:['o||13 + 14','o||7 × 9','o||100 − 1','e||17 + 19','e||6 × 7','e||25 + 25']}]);
m(7, 8, [{title:'Fraction Truths', icon:'🍰', type:'swipe', cards:['T|Multiplying by a fraction less than 1 makes a number smaller','T|Dividing by ½ doubles a number','F|¼ is bigger than ⅓|⅓ is bigger','T|⅔ and 4/6 are equal']}]);
m(7, 'II-2', [{title:'Integer Products', icon:'✖️', type:'pairs', pairs:[['|(−4) × 3','|−12'],['|(−5) × (−5)','|25'],['|(−18) ÷ 6','|−3'],['|20 ÷ (−4)','|−5'],['|(−1) × (−1) × (−1)','|−1']]}]);
m(7, 'II-3', [{title:'HCF or LCM?', icon:'🤝', type:'bins', bins:['h|🔽|Use HCF','l|🔼|Use LCM'],
  items:['h||Largest tile to cover a floor exactly','h||Cutting ribbons into equal longest pieces','l||When will two bells ring together again?','l||Smallest number of sweets to share equally among 4 or 6']}]);
m(7, 'II-4', [{title:'Decimal Truths', icon:'🔢', type:'swipe', cards:['T|Multiplying by 10 moves the point one place right','T|0.5 × 0.5 = 0.25','F|0.1 × 0.1 = 0.1|It is 0.01','T|3.6 ÷ 0.6 = 6']}]);
m(7, 'II-5', [{title:'Find the Average', icon:'📊', type:'gaps', lines:['Mean of 2, 4, 6 = [4]','Median of 3, 7, 9 = [7]','Mode of 1, 2, 2, 5 = [2]','Range of 4, 9, 12 = [8]']}]);
m(7, 'II-6', [{title:'Shapes That Tile', icon:'🧱', type:'bins', bins:['y|✅|Tiles alone, no gaps','n|❌|Leaves gaps'],
  items:['y||Equilateral triangle','y||Square','y||Regular hexagon','n||Regular pentagon','n||Regular octagon','n||Circle']}]);
m(7, 'II-7', [{title:'Build the Equation', icon:'⚖️', type:'gaps', lines:['A number plus 5 is 12: x + 5 = [12]','Twice a number is 18: [2x] = 18','I think of x, subtract 4, get 6: x = [10]'], extra:['x²','5x']}]);

/* ---------------- Maths: Class 8 ---------------- */
m(8, 3, [{title:'Number Story Truths', icon:'🔢', type:'swipe', cards:['T|Zero as a number was developed in India','T|Our digits 0–9 are called Hindu-Arabic numerals','F|Roman numerals have a symbol for zero|They have none','T|In base 10, each place is 10 times the one to its right']}]);
m(8, 5, [{title:'Divisible?', icon:'➗', type:'bins', bins:['y|✅|Divisible by 9','n|❌|Not divisible by 9'],
  items:['y||729','y||1008','y||8181','n||1234','n||505','n||7001']}]);
m(8, 6, [{title:'Expand It', icon:'🧮', type:'gaps', lines:['3(x + 4) = 3x + [12]','(x + 2)(x + 3) = x² + 5x + [6]','(a + 1)² = a² + 2a + [1]','103 × 97 = 10000 − [9]'], extra:['7','2']}]);
m(8, 7, [{title:'Rule of Three', icon:'⚖️', type:'gaps', lines:['3 pens cost ₹15, so 5 pens cost ₹[25]','4 workers take 6 days; 8 workers take [3] days','1 inch ≈ [2.54] cm'], extra:['12','2.45']}]);
m(8, 'II-3', [{title:'Ratio Match', icon:'🔢', type:'pairs', pairs:[['|6 : 9','|2 : 3'],['|10 : 25','|2 : 5'],['|12 : 4','|3 : 1'],['|1 hour : 30 min','|2 : 1'],['|50 paise : ₹2','|1 : 4']]}]);
m(8, 'II-4', [{title:'Solid Shapes', icon:'🧊', type:'pairs', pairs:[['|Cube','|6 faces, 8 vertices'],['|Triangular prism','|5 faces'],['|Square pyramid','|5 faces, 5 vertices'],['|Cylinder','|2 flat + 1 curved face'],['|Sphere','|No edges']]}]);
m(8, 'II-5', [{title:'Graph Truths', icon:'📈', type:'swipe', cards:['T|A pie chart’s angles add up to 360°','T|Bars in a bar graph have equal width','F|A line graph is best for parts of a whole|Use a pie chart','T|A histogram has no gaps between bars']}]);
m(8, 'II-6', [{title:'Algebra Truths', icon:'🎩', type:'swipe', cards:['T|The sum of three consecutive numbers is divisible by 3','T|n² − 1 = (n + 1)(n − 1)','F|2n + 1 is always even|It is always odd','T|Any even number can be written as 2n']}]);
m(8, 'II-7', [{title:'Calculate Area', icon:'⬛', type:'gaps', lines:['Triangle, base 10, height 6: area [30]','Parallelogram, base 8, height 5: area [40]','Rhombus, diagonals 6 and 8: area [24]'], extra:['48','60']}]);

/* ---------------- Maths: Class 9 ---------------- */
m(9, 3, [{title:'Number Families', icon:'🔢', type:'bins', bins:['n|🔢|Natural','w|0️⃣|Whole, not natural','i|➖|Integer, not whole','r|➗|Rational, not integer'],
  items:['n||7','n||125','w||0','i||−3','i||−50','r||1/2','r||−0.75']}]);
m(9, 4, [{title:'Quick Calculations', icon:'⚡', type:'gaps', lines:['102² = 10000 + 400 + [4]','99 × 101 = 10000 − [1]','x² − 9 = (x + 3)(x − [3])','(2a + 1)² = 4a² + 4a + [1]'], extra:['2','9']}]);
m(9, 9, [{title:'Statement & Converse', icon:'🔁', type:'pairs', pairs:[['|If a shape is a square, it is a rectangle','|If a shape is a rectangle, it is a square (false)'],['|If n is even, n² is even','|If n² is even, n is even (true)'],['|If it is Sunday, school is shut','|If school is shut, it is Sunday (false)']]}]);
m(9, 10, [{title:'Data Truths', icon:'📊', type:'swipe', cards:['T|The median is not affected much by one extreme value','T|The mean can be a decimal even for whole-number data','F|Every data set has exactly one mode|It may have none or several','T|Frequency tables group repeated values']}]);
m(9, 13, [{title:'Points on a Line', icon:'📈', type:'bins', bins:['y|✅|Lies on x + y = 6','n|❌|Does not'],
  items:['y||(2, 4)','y||(6, 0)','y||(−1, 7)','n||(3, 4)','n||(0, 0)','n||(5, 2)']}]);
m(9, 14, [{title:'Space Truths', icon:'🧊', type:'swipe', cards:['T|Doubling a cube’s side makes its volume 8 times','T|1 litre = 1000 cm³','F|A cone has the same volume as a cylinder of same base and height|It is one-third','T|Curved surface of a cylinder unrolls into a rectangle']}]);

/* ---------------- Maths: Class 10 ---------------- */
m(10, 2, [{title:'Polynomial Graphs', icon:'📈', type:'pairs', pairs:[['|Linear polynomial graph','|Straight line'],['|Quadratic graph','|Parabola'],['|Zeros on a graph','|Where it cuts the x-axis'],['|Quadratic with a > 0','|Opens upward'],['|Cubic polynomial','|At most 3 zeros']]}]);
m(10, 3, [{title:'Solve the Pair', icon:'✖️', type:'pairs', pairs:[['|x + y = 10, x − y = 2','|x = 6, y = 4'],['|x + y = 5, x − y = 1','|x = 3, y = 2'],['|2x + y = 7, x = 2','|y = 3'],['|x = y, x + y = 8','|x = 4, y = 4']]}]);
m(10, 5, [{title:'AP Practice', icon:'🔢', type:'gaps', lines:['2, 5, 8 … 10th term = [29]','d of 10, 7, 4 … = [−3]','Sum of 1 + 2 + … + 10 = [55]'], extra:['3','50']}]);
m(10, 7, [{title:'Coordinate Practice', icon:'📍', type:'gaps', lines:['Distance between (0, 0) and (6, 8) = [10]','Mid-point of (2, 4) and (6, 8) = [(4, 6)]','Distance between (1, 1) and (4, 5) = [5]'], extra:['14','(8, 12)']}]);
m(10, 9, [{title:'Height Problems', icon:'🗼', type:'gaps', lines:['Tower seen at 45° from 20 m away: height [20] m','tan θ = height ÷ [base]','At 30°, height = base × [1/√3]'], extra:['hypotenuse','√3']}]);
m(10, 10, [{title:'Circle Counts', icon:'⭕', type:'pairs', pairs:[['|Tangents from a point outside','|2'],['|Tangents from a point on the circle','|1'],['|Tangents from a point inside','|0'],['|Parallel tangents to a circle','|At ends of a diameter']]}]);
m(10, 11, [{title:'Sector Practice', icon:'🍕', type:'gaps', lines:['A 90° sector is [¼] of the circle.','A 180° sector is a [semicircle].','A 60° sector is [⅙] of the circle.'], extra:['⅓','quadrant']}]);
m(10, 12, [{title:'Combine Solids', icon:'🧊', type:'swipe', cards:['T|Melting and recasting keeps the volume the same','T|A capsule = cylinder + two hemispheres','F|Joining two solids adds both total surface areas|Hidden faces are not counted','T|Hemisphere volume = ⅔πr³']}]);
m(10, 13, [{title:'Mean, Median or Mode?', icon:'📊', type:'bins', bins:['mn|➗|Mean','md|📍|Median','mo|🔝|Mode'],
  items:['mn||Average marks of a class','md||Middle income in a town','mo||Most popular shoe size','mo||Most common blood group','mn||Average rainfall']}]);
m(10, 14, [{title:'Card & Dice Odds', icon:'🃏', type:'pairs', pairs:[['|P(red card from 52)','|1/2'],['|P(king from 52)','|1/13'],['|P(more than 4 on a die)','|1/3'],['|P(7 on a die)','|0'],['|P(heart from 52)','|1/4']]}]);

/* ---------------- Maths: Class 11 ---------------- */
m(11, 2, [{title:'Function or Not?', icon:'🔁', type:'bins', bins:['y|✅|Is a function','n|❌|Not a function'],
  items:['y||{(1, 2), (2, 3), (3, 4)}','y||{(1, 5), (2, 5), (3, 5)}','n||{(1, 2), (1, 3)}','n||{(2, 4), (2, 5), (3, 6)}']}]);
m(11, 4, [{title:'Complex Truths', icon:'𝑖', type:'swipe', cards:['T|Every real number is a complex number','T|z × conjugate(z) = ∣z∣²','F|i¹⁰ = 1|i¹⁰ = −1','T|Roots of x² + 1 = 0 are ±i']}]);
m(11, 5, [{title:'Solve It', icon:'⚖️', type:'pairs', pairs:[['|2x > 8','|x > 4'],['|−3x < 9','|x > −3'],['|x + 5 ≤ 2','|x ≤ −3'],['|x/2 ≥ 3','|x ≥ 6']]}]);
m(11, 7, [{title:'Pascal’s Triangle', icon:'🔺', type:'sequence', prompt:'Rows 0 → 4', items:['|1','|1 1','|1 2 1','|1 3 3 1','|1 4 6 4 1']}]);
m(11, 8, [{title:'Series Practice', icon:'📈', type:'gaps', lines:['2, 6, 18 … common ratio r = [3]','1 + ½ + ¼ + … = [2]','GM of 4 and 9 = [6]'], extra:['4','6.5']}]);
m(11, 9, [{title:'Line Truths', icon:'📏', type:'swipe', cards:['T|Slope of a horizontal line is 0','F|Slope of a vertical line is 0|It is undefined','T|y = 2x + 3 has slope 2','T|Lines with slopes 2 and −½ are perpendicular']}]);
m(11, 11, [{title:'Which Octant?', icon:'🧊', type:'bins', bins:['1||I (+, +, +)','2||II (−, +, +)','5||V (+, +, −)','8||VIII (+, −, −)'],
  items:['1||(1, 2, 3)','2||(−4, 2, 5)','5||(3, 1, −2)','8||(2, −3, −1)']}]);
m(11, 12, [{title:'Derivative Rules', icon:'📉', type:'gaps', lines:['(uv)′ = u′v + [uv′]','(u/v)′ = (u′v − uv′) ÷ [v²]','d/dx (x³) = [3x²]'], extra:['u′v′','x²']}]);
m(11, 13, [{title:'Spread Truths', icon:'📊', type:'swipe', cards:['T|Standard deviation is never negative','T|Adding a constant to all values keeps SD the same','F|Multiplying all values by 2 keeps variance the same|Variance becomes 4 times','T|Lower coefficient of variation means more consistent data']}]);
m(11, 14, [{title:'Event Types', icon:'🎲', type:'pairs', pairs:[['|Sure event','|P = 1'],['|Impossible event','|P = 0'],['|Exhaustive events','|Together cover the sample space'],['|Complementary events','|A and not A'],['|Equally likely','|Same chance each']]}]);

/* ---------------- Maths: Class 12 ---------------- */
m(12, 1, [{title:'Function Types', icon:'🔁', type:'bins', bins:['oo|1️⃣|One-one only','on|🎯|Onto only','bi|✅|Bijective (both)'],
  items:['bi||f(x) = x + 1 on ℝ','bi||f(x) = 2x on ℝ','oo||f(x) = 2x on ℕ → ℕ','on||f(x) = x³ − x on ℝ → ℝ']}]);
m(12, 2, [{title:'Inverse Trig Truths', icon:'📐', type:'swipe', cards:['T|sin⁻¹x + cos⁻¹x = π/2','T|tan⁻¹x + cot⁻¹x = π/2','F|sin⁻¹(2) exists|Domain of sin⁻¹ is [−1, 1]','T|sin⁻¹(−x) = −sin⁻¹x']}]);
m(12, 4, [{title:'Determinant Practice', icon:'🧮', type:'gaps', lines:['∣2 3; 1 4∣ = [5]','∣1 0; 0 1∣ = [1]','If two rows are equal, ∣A∣ = [0]'], extra:['11','−1']}]);
m(12, 8, [{title:'Area Practice', icon:'📐', type:'pairs', pairs:[['|∫₀¹ x dx','|½'],['|∫₀² x² dx','|8/3'],['|Area of circle radius 3','|9π'],['|Area of ellipse x²/a² + y²/b² = 1','|πab']]}]);
m(12, 11, [{title:'3-D Truths', icon:'🧊', type:'swipe', cards:['T|Direction ratios are proportional to direction cosines','T|Skew lines exist only in 3-D','F|Two lines in space always meet or are parallel|They can be skew','T|Shortest distance between skew lines is along their common perpendicular']}]);
m(12, 12, [{title:'LPP Steps', icon:'📊', type:'sequence', prompt:'Solve an LPP graphically', items:['|Write objective function and constraints','|Draw the constraint lines','|Shade the feasible region','|Find corner points','|Check Z at each corner']}]);
m(12, 13, [{title:'Probability Practice', icon:'🎲', type:'gaps', lines:['P(A) = 0.5, P(B) = 0.4, independent: P(A ∩ B) = [0.2]','P(A ∩ B) = 0.12, P(B) = 0.4: P(A∣B) = [0.3]','Mean of a fair die = [3.5]'], extra:['0.9','3']}]);

/* ---------------- Social Science: second games ---------------- */
s(6, 10, [{title:'Who Makes the Rules?', icon:'🏛️', type:'bins', bins:['l|📜|Legislature','e|🏢|Executive','j|⚖️|Judiciary'],
  items:['l||Parliament passes a new law','l||State assembly debates a bill','e||Police enforce traffic rules','e||Ministers run departments','j||Court settles a land dispute','j||Supreme Court explains the Constitution']}]);
s(6, 14, [{title:'Sector Truths', icon:'🏭', type:'swipe', cards:['T|Most Indians still work in the primary sector','T|A carpenter making a chair is in the secondary sector','F|A bank is in the primary sector|It is tertiary (services)','T|The three sectors depend on each other']}]);
s(7, 6, [{title:'Reorganisation Truths', icon:'🗺️', type:'swipe', cards:['T|Kushana coins have images of Indian and foreign deities','T|Gandhara art blends Indian and Greek styles','T|Sangam poems describe Tamil life and kings','F|After the Mauryas, India had one single empire|Many kingdoms ruled different regions']}]);
s(7, 9, [{title:'Who Holds Power?', icon:'👑', type:'bins', bins:['d|🗳️|Democracy','m|👑|Monarchy','dt|✊|Dictatorship'],
  items:['d||Leaders chosen in elections','d||Citizens can criticise leaders','m||Throne passes to the king’s child','m||Ruler by birth','dt||One person rules by force','dt||No elections, no opposition']}]);
s(8, 7, [{title:'Production Truths', icon:'⚙️', type:'swipe', cards:['T|Human capital means skills and knowledge of workers','T|An entrepreneur takes the risk','F|Money in a locker is working capital|Capital must be used in production','T|Tools and machines are physical capital']}]);
s(8, 'II-1', [{title:'Continents & Features', icon:'🌍', type:'pairs', pairs:[['|Andes','|South America'],['|Rockies','|North America'],['|Alps','|Europe'],['|Great Barrier Reef','|Australia'],['|Kalahari','|Africa']]}]);
s(8, 'II-7', [{title:'Urban Words', icon:'🏙️', type:'pairs', pairs:[['|Urbanisation','|More people living in towns'],['|Megacity','|10 million+ people'],['|Smart Cities Mission','|Tech for better cities'],['|Slum','|Crowded, poor housing'],['|Satellite town','|Small town near a big city']]}]);
s(8, 'II-8', [{title:'Bhakti or Sufi?', icon:'🎶', type:'bins', bins:['b|🪔|Bhakti saint','s|🕌|Sufi saint'],
  items:['b||Kabir','b||Mirabai','b||Tulsidas','b||Chaitanya','s||Nizamuddin Auliya','s||Moinuddin Chishti','s||Baba Farid']}]);
s(9, 1, [{title:'Which Branch?', icon:'🧭', type:'bins', bins:['h|📜|History','g|🌍|Geography','p|🏛️|Political Science','e|💰|Economics'],
  items:['h||Harappan cities','h||The Mauryan empire','g||Monsoon winds','g||Mountain ranges','p||How elections work','p||Rights of citizens','e||Prices in a market','e||Choosing how to spend money']}]);
s(10, 'H3', [{title:'Global Timeline', icon:'⏳', type:'sequence', prompt:'Earliest → latest', items:['|Silk route trade','|Columbus reaches the Americas|1492','|Corn Laws scrapped|1846','|Great Depression|1929','|Bretton Woods Conference|1944']}]);
s(10, 'H4', [{title:'Industry Truths', icon:'🏭', type:'swipe', cards:['T|Handmade goods were valued for fine quality in Victorian Britain','T|Indian weavers suffered when cheap Manchester cloth arrived','F|Factories replaced hand labour everywhere at once|The change was slow and uneven','T|The first cotton mill in Bombay came up in 1854']}]);
s(10, 'G2', [{title:'Forest Types', icon:'🌳', type:'bins', bins:['r|🔒|Reserved','p|🛡️|Protected','u|🌿|Unclassed'],
  items:['r||Most valuable, strictly protected','r||Over half of India’s forest land','p||Protected from further loss','u||Owned by communities or private people']}]);
s(10, 'G3', [{title:'Water Truths', icon:'💧', type:'swipe', cards:['T|Multipurpose projects give irrigation, power and flood control','T|Rooftop rainwater harvesting is common in Rajasthan','F|Big dams cause no problems|They can displace people and harm rivers','T|Nehru called dams the temples of modern India']}]);
s(10, 'G4', [{title:'Crop ↔ Top State', icon:'🌾', type:'pairs', pairs:[['|Tea','|Assam'],['|Coffee','|Karnataka'],['|Jute','|West Bengal'],['|Sugarcane','|Uttar Pradesh'],['|Rice','|West Bengal, Uttar Pradesh, Punjab'],['|Bajra','|Rajasthan']]}]);
s(10, 'G6', [{title:'Industry Places', icon:'🏭', type:'pairs', pairs:[['|Jamshedpur','|Tata steel'],['|Bhilai','|Steel plant'],['|Ahmedabad','|Cotton textiles'],['|Kolkata (Hooghly)','|Jute mills'],['|Bengaluru','|IT industry']]}]);
s(10, 'G7', [{title:'Transport Truths', icon:'🚆', type:'swipe', cards:['T|Indian Railways is one of the largest rail networks','T|Pipelines carry oil and gas cheaply over long distances','F|Air transport is the cheapest|It is the fastest but costly','T|Mumbai has a big natural harbour']}]);
s(10, 'P1', [{title:'Power Sharing Forms', icon:'⚖️', type:'bins', bins:['h|↔️|Horizontal','v|↕️|Vertical','sg|👥|Among social groups'],
  items:['h||Legislature, executive, judiciary','v||Union, state and local governments','sg||Community government in Belgium','sg||Reserved seats for weaker sections']}]);
s(10, 'P3', [{title:'Equality Truths', icon:'⚖️', type:'swipe', cards:['T|One-third of seats in local bodies are reserved for women','T|India’s Constitution does not give any religion special status','F|Caste has fully disappeared from Indian politics|It still plays a role','T|Equal Remuneration Act says equal pay for equal work']}]);
s(10, 'P4', [{title:'Party Truths', icon:'🗳️', type:'swipe', cards:['T|Political parties contest elections','T|Opposition parties criticise and check the government','F|India allows only one party|It has a multi-party system','T|Parties must file details with the Election Commission']}]);
s(10, 'P5', [{title:'Democracy Outcomes', icon:'🏛️', type:'pairs', pairs:[['|Accountable government','|Answers to the people'],['|Legitimate government','|Chosen by the people'],['|Dignity of citizens','|Respect for all'],['|Transparency','|Decisions can be checked']]}]);
s(10, 'E1', [{title:'Development Truths', icon:'📈', type:'swipe', cards:['T|Different people can have different development goals','T|Per capita income alone does not show quality of life','F|More income always means better health|Public facilities matter too','T|Kerala has a low infant mortality rate']}]);
s(10, 'E4', [{title:'Globalisation Truths', icon:'🌐', type:'swipe', cards:['T|MNCs set up factories where costs are lower','T|India lowered trade barriers in 1991','F|Globalisation benefits everyone equally|Small producers often struggle','T|Technology, especially IT, sped up globalisation']}]);

/* ---------------- Social Science: Class 9 Part 2 ---------------- */
QR.add({cls:9, subject:SS, ch:'II-1', chapter:'Oceans and Life', games:[
  {title:'Ocean Words', icon:'🌊', type:'pairs', pairs:[['|Continental shelf','|Shallow sea floor near the coast'],['|Tides','|Rise and fall from the Moon’s pull'],['|Ocean current','|River-like flow in the sea'],['|Coral reef','|Built by tiny sea animals'],['|EEZ','|200 nautical miles from the coast'],['|Blue economy','|Sustainable use of ocean resources']]},
  {title:'Ocean Truths', icon:'🐠', type:'swipe', cards:['T|Spring tides happen at new moon and full moon','T|The Gulf Stream is a warm current','F|Sea water has the same salinity everywhere|It varies','T|Oceans absorb a lot of heat and CO₂']}
]});
QR.add({cls:9, subject:SS, ch:'II-2', chapter:'Life on Earth', games:[
  {title:'Protected Places', icon:'🐅', type:'pairs', pairs:[['|Nilgiri','|India’s first biosphere reserve'],['|Sundarbans','|Mangroves and tigers'],['|Gir','|Asiatic lions'],['|Kaziranga','|One-horned rhino'],['|Forest Rights Act','|2006'],['|Western Ghats','|Biodiversity hotspot']]},
  {title:'Biosphere Truths', icon:'🌿', type:'swipe', cards:['T|A biosphere reserve has a core zone with strict protection','T|Forest-dwelling communities have legal rights over forest land','F|Biodiversity is the same everywhere|It is highest in tropical regions','T|Losing one species can affect a whole food web']}
]});
QR.add({cls:9, subject:SS, ch:'II-3', chapter:'Resistance and Resilience (1000–1700 CE)', games:[
  {title:'Resistance in Order', icon:'⏳', type:'sequence', prompt:'Earliest → latest', items:['|Vijayanagara founded|1336','|Battle of Talikota|1565','|Battle of Haldighati|1576','|Battle of Saraighat|1671','|Shivaji crowned|1674']},
  {title:'Heroes of Resistance', icon:'🛡️', type:'pairs', pairs:[['|Lachit Borphukan','|Ahom victory at Saraighat'],['|Maharana Pratap','|Haldighati'],['|Krishnadevaraya','|Vijayanagara'],['|Rani Durgavati','|Gondwana'],['|Rani Abbakka','|Fought the Portuguese'],['|Guru Tegh Bahadur','|Gave his life for freedom of faith']]}
]});
QR.add({cls:9, subject:SS, ch:'II-4', chapter:'Governance and Public Policy', games:[
  {title:'Policy Cycle', icon:'🔄', type:'sequence', prompt:'How a public policy works', items:['|Spot the problem','|Design the policy','|Decide and pass it','|Implement it','|Evaluate and improve']},
  {title:'Governance Words', icon:'🏛️', type:'pairs', pairs:[['|RTI Act','|2005 · right to ask for information'],['|e-Governance','|Government services online'],['|Public policy','|Government plan for a public problem'],['|Accountability','|Answering for decisions'],['|Citizen charter','|Promise of service standards']]}
]});
QR.add({cls:9, subject:SS, ch:'II-5', chapter:'Managing Your Personal Finances', games:[
  {title:'Money Words', icon:'💰', type:'pairs', pairs:[['|Budget','|Plan of income and spending'],['|Emergency fund','|Savings for surprises'],['|Inflation','|Prices rise over time'],['|Compound interest','|Interest on interest'],['|Insurance','|Protection against big losses'],['|Credit score','|Record of repaying loans']]},
  {title:'Smart Money?', icon:'🧠', type:'bins', bins:['s|✅|Smart habit','r|⚠️|Risky habit'],
    items:['s||Saving a part of pocket money each month','s||Comparing prices before buying','s||Keeping an emergency fund','r||Sharing your OTP or PIN','r||Borrowing to buy things you don’t need','r||Trusting “double your money fast” schemes']}
]});
QR.add({cls:9, subject:SS, ch:'II-6', chapter:'From Ideas to Startups', games:[
  {title:'Idea to Startup', icon:'🚀', type:'sequence', prompt:'Order the journey', items:['💡|Spot a problem / idea','🔍|Research customers','🛠️|Build a prototype','💰|Raise funds','🚀|Launch','📈|Grow (scale up)']},
  {title:'Startup Words', icon:'🦄', type:'pairs', pairs:[['|Entrepreneur','|Starts and runs a business'],['|Unicorn','|Startup worth $1 billion+'],['|Startup India','|Government initiative, 2016'],['|Bootstrapping','|Using your own money'],['|Venture capital','|Investors fund young firms'],['|Patent','|Protects an invention']]}
]});

/* ---------------- Hindi: second games + new topics ---------------- */
const h = (cls, name, games) => QR.more(cls, H, name, games);
h(7, 'सर्वनाम', [{title:'सर्वनाम भरो', icon:'🧩', type:'gaps', lines:['[मैं] स्कूल जाता हूँ।','दरवाज़े पर [कौन] है?','[कोई] आ रहा है।','मैं अपना काम [स्वयं] करूँगा।']}]);
h(7, 'विशेषण', [{title:'विशेषण छाँटो', icon:'🎯', type:'odd', rounds:[['|सुंदर','|काला','|ऊँचा','*|दौड़ना','“दौड़ना” क्रिया है, बाकी विशेषण'],['|दो','|पाँच','|पहला','*|मीठा','“मीठा” गुणवाचक है, बाकी संख्यावाचक'],['|थोड़ा','|बहुत','|दो लीटर','*|लाल','“लाल” गुणवाचक है, बाकी परिमाणवाचक']]}]);
h(7, 'पर्यायवाची शब्द', [{title:'पर्यायवाची भरो', icon:'🧩', type:'gaps', lines:['कमल का पर्यायवाची [जलज] है।','हवा का पर्यायवाची [पवन] है।','धरती का पर्यायवाची [पृथ्वी] है।','आँख का पर्यायवाची [नयन] है।']}]);
h(7, 'मुहावरे', [{title:'मुहावरा पूरा करो', icon:'🧩', type:'gaps', lines:['अपने मुँह मियाँ [मिट्ठू] बनना','ऊँट के मुँह में [जीरा]','घी के [दीये] जलाना','आँखें [चार] होना'], extra:['पानी','दो']}]);
h(8, 'काल', [{title:'काल सच या झूठ', icon:'👆', type:'swipe', cards:['T|“वह पढ़ रहा है” वर्तमान काल है','F|“मैं कल आऊँगा” भूतकाल है|यह भविष्यत् काल है','T|“उसने पत्र लिखा था” भूतकाल है','T|काल से क्रिया के होने का समय पता चलता है']}]);
h(8, 'क्रिया', [{title:'क्रिया पहचानो', icon:'🎯', type:'odd', rounds:[['|खाना','|लिखना','|पढ़ना','*|सुंदर','“सुंदर” विशेषण है, बाकी क्रियाएँ'],['|सोना','|हँसना','|रोना','*|पीना','“पीना” सकर्मक है, बाकी अकर्मक']]}]);
h(8, 'उपसर्ग और प्रत्यय', [{title:'मूल शब्द', icon:'🧱', type:'pairs', pairs:[['|मिठास','|मीठा + आस'],['|अनपढ़','|अन + पढ़'],['|दयालु','|दया + आलु'],['|सुपुत्र','|सु + पुत्र'],['|समझदार','|समझ + दार']]}]);
h(8, 'अनेक शब्दों के लिए एक शब्द', [{title:'एक शब्द भरो', icon:'🧩', type:'gaps', lines:['जो कभी न मरे — [अमर]','जो दूसरों पर निर्भर हो — [पराधीन]','जिसका जन्म पहले हुआ हो — [अग्रज]','जो सब कुछ जानता हो — [सर्वज्ञ]']}]);
h(10, 'वाच्य', [{title:'वाच्य बदलो', icon:'🔄', type:'pairs', pairs:[['|सीता गाना गाती है।','|सीता द्वारा गाना गाया जाता है।'],['|मैं नहीं दौड़ सकता।','|मुझसे दौड़ा नहीं जाता।'],['|राम ने रावण को मारा।','|राम द्वारा रावण मारा गया।'],['|बच्चे नहीं सो सकते।','|बच्चों से सोया नहीं जाता।']]}]);
h(10, 'रचना के आधार पर वाक्य', [{title:'वाक्य सच या झूठ', icon:'👆', type:'swipe', cards:['T|मिश्र वाक्य में एक प्रधान और एक आश्रित उपवाक्य होता है','T|संयुक्त वाक्य “और, या, परंतु” से जुड़ते हैं','F|सरल वाक्य में दो मुख्य क्रियाएँ होती हैं|एक ही मुख्य क्रिया होती है','T|“जो”, “कि”, “जब” मिश्र वाक्य बनाते हैं']}]);
h(10, 'अलंकार', [{title:'अलंकार और पहचान', icon:'✨', type:'pairs', pairs:[['|उपमा','|सा, सी, सम, समान'],['|उत्प्रेक्षा','|मानो, मनु, जनु'],['|रूपक','|उपमेय और उपमान एक'],['|अनुप्रास','|एक वर्ण बार-बार'],['|यमक','|एक शब्द, अलग अर्थ'],['|अतिशयोक्ति','|बढ़ा-चढ़ाकर कहना']]}]);
h(11, 'छंद', [{title:'छंद सच या झूठ', icon:'👆', type:'swipe', cards:['T|दोहे में चार चरण होते हैं','T|चौपाई में हर चरण में 16 मात्राएँ होती हैं','F|सोरठा में पहले चरण में 13 मात्राएँ होती हैं|सोरठा में 11 + 13 होती हैं','T|रामचरितमानस में मुख्यतः चौपाई और दोहे हैं']}]);

QR.add({cls:6, subject:H, icon:'🔤', chapter:'वर्ण विचार', games:[
  {title:'स्वर या व्यंजन?', icon:'🔤', type:'bins', bins:['s|🅰️|स्वर','v|🔠|व्यंजन'],
    items:['s||अ','s||आ','s||इ','s||ऊ','s||ए','s||औ','v||क','v||ग','v||ज','v||त','v||म','v||ह']},
  {title:'वर्णमाला सच या झूठ', icon:'👆', type:'swipe', cards:['T|हिंदी में 11 स्वर माने जाते हैं','T|“क्ष, त्र, ज्ञ” संयुक्त व्यंजन हैं','F|“क” एक स्वर है|यह व्यंजन है','T|हिंदी देवनागरी लिपि में लिखी जाती है']}
]});
QR.add({cls:8, subject:H, icon:'🔗', chapter:'कारक', games:[
  {title:'कारक और चिह्न', icon:'🔗', type:'pairs', pairs:[['|कर्ता','|ने'],['|कर्म','|को'],['|करण','|से (साधन)'],['|संप्रदान','|के लिए'],['|अपादान','|से (अलग होना)'],['|अधिकरण','|में, पर']]},
  {title:'कारक भरो', icon:'🧩', type:'gaps', lines:['राम [ने] फल खाया।','पेड़ [से] पत्ता गिरा।','माँ बच्चे [के लिए] दूध लाई।','किताब मेज़ [पर] है।']}
]});
QR.add({cls:9, subject:H, icon:'❗', chapter:'विराम चिह्न', games:[
  {title:'चिह्न और नाम', icon:'❗', type:'pairs', pairs:[['|।','|पूर्ण विराम'],['|,','|अल्प विराम'],['|?','|प्रश्नवाचक चिह्न'],['|!','|विस्मयादिबोधक चिह्न'],['|“ ”','|उद्धरण चिह्न'],['|-','|योजक चिह्न']]}
]});
QR.add({cls:9, subject:H, icon:'📜', chapter:'लोकोक्तियाँ', games:[
  {title:'लोकोक्ति और अर्थ', icon:'📜', type:'pairs', pairs:[['|अधजल गगरी छलकत जाय','|कम ज्ञानी अधिक दिखावा करता है'],['|नाच न जाने आँगन टेढ़ा','|अपनी कमी दूसरों पर डालना'],['|जैसी करनी वैसी भरनी','|जैसा काम वैसा फल'],['|अब पछताए होत क्या जब चिड़िया चुग गई खेत','|समय बीतने पर पछताना बेकार'],['|दूर के ढोल सुहावने','|दूर से चीज़ें अच्छी लगती हैं']]}
]});
QR.add({cls:11, subject:H, icon:'💡', chapter:'शब्द-शक्ति', games:[
  {title:'शब्द-शक्ति', icon:'💡', type:'pairs', pairs:[['|अभिधा','|सीधा, मुख्य अर्थ'],['|लक्षणा','|मुख्य अर्थ बाधित, दूसरा अर्थ'],['|व्यंजना','|छिपा हुआ, संकेत वाला अर्थ']]},
  {title:'कौन-सी शक्ति?', icon:'🎯', type:'bins', bins:['a|📖|अभिधा','l|🔀|लक्षणा','v|🌫️|व्यंजना'],
    items:['a||गाय दूध देती है।','a||सूरज पूर्व में उगता है।','l||वह गधा है। (मूर्ख)','l||लाल पगड़ी आ रही है। (सिपाही)','v||शाम हो गई। (घर चलने का संकेत)']}
]});
QR.add({cls:12, subject:H, icon:'📰', chapter:'जनसंचार माध्यम', games:[
  {title:'माध्यम और विशेषता', icon:'📰', type:'pairs', pairs:[['|समाचार-पत्र','|छपा माध्यम, बार-बार पढ़ सकते हैं'],['|रेडियो','|केवल सुनने का माध्यम'],['|टेलीविज़न','|देखने और सुनने का माध्यम'],['|इंटरनेट','|तुरंत, दुनिया भर में'],['|संपादकीय','|अख़बार की अपनी राय']]},
  {title:'समाचार के ककार', icon:'❓', type:'gaps', lines:['समाचार के छह ककार: क्या, कौन, कब, कहाँ, क्यों और [कैसे]।','समाचार लेखन की शैली [उल्टा पिरामिड] कहलाती है।'], extra:['किसका','सीधा पिरामिड']}
]});
/* ---------------- English & Hindi: second games ---------------- */
const e = (cls, name, games) => QR.more(cls, 'English', name, games);
e(7, 'Grammar', [{title:'Tense Fill', icon:'⏰', type:'gaps', lines:['Yesterday I [went] to the market.','Look! The baby [is sleeping].','Tomorrow we [will visit] Delhi.','She [plays] the piano every day.']}]);
e(6, 'Opposites', [{title:'Make the Opposite', icon:'🔁', type:'bins', bins:['un||un-','dis||dis-','im||im-'],
  items:['un||happy → unhappy','un||kind → unkind','dis||like → dislike','dis||honest → dishonest','im||possible → impossible','im||polite → impolite']}]);
e(8, 'Conjunctions', [{title:'Conjunction Truths', icon:'🔗', type:'swipe', cards:['T|“And” joins similar ideas','T|“But” shows contrast','F|“Because” shows a choice|It gives a reason; “or” shows a choice','T|“Although” and “though” show contrast']}]);
e(9, 'Determiners', [{title:'Pick the Determiner', icon:'🧩', type:'gaps', lines:['There is [little] milk left.','I have [a few] good friends.','[Each] student got a prize.','We don’t have [much] time.'], extra:['many','few']}]);
e(10, 'Clauses', [{title:'Join with a Clause', icon:'🔗', type:'pairs', pairs:[['|I met a girl. She sings well.','|I met a girl who sings well.'],['|He was late. He missed the bus.','|He was late because he missed the bus.'],['|This is the town. I was born here.','|This is the town where I was born.'],['|She said something. It was true.','|What she said was true.']]}]);
e(10, 'Tenses Review', [{title:'Tense Truths', icon:'⏳', type:'swipe', cards:['T|“since” goes with a point of time','T|“for” goes with a period of time','F|“I have seen him yesterday.” is correct|I saw him yesterday','T|Past perfect shows the earlier of two past actions']}]);
e(12, 'Transformation of Sentences', [{title:'Transformation Truths', icon:'🔁', type:'swipe', cards:['T|“Too … to” can be changed to “so … that … not”','T|“Unless” means “if … not”','F|“No sooner” is followed by “when”|It is followed by “than”','T|“Hardly” is followed by “when”']}]);
QR.more(9, 'Hindi', 'विराम चिह्न', [{title:'चिह्न लगाओ', icon:'🧩', type:'gaps', lines:['तुम कहाँ जा रहे हो[?]','वाह[!] कितना सुंदर दृश्य है।','राम, श्याम और मोहन दोस्त हैं[।]'], extra:[',','-']}]);
QR.more(9, 'Hindi', 'लोकोक्तियाँ', [{title:'लोकोक्ति पूरी करो', icon:'🧩', type:'gaps', lines:['जिसकी लाठी उसकी [भैंस]','अंधों में [काना] राजा','हाथ कंगन को [आरसी] क्या','थोथा चना बाजे [घना]']}]);
})();
