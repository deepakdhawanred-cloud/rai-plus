/* MATHS — Class 6: Ganita Prakash · 7–8: Ganita Prakash Parts 1 & 2 ("II-3" = Part 2, ch 3)
   Class 9: Ganita Manjari Parts 1 & 2 · Classes 10–12: NCERT (rationalised) */
(function(){
const {pie, ang} = QR;
const M = 'Maths';
const add = (cls, ch, chapter, games) => QR.add({cls, subject:M, ch, chapter, games});

/* ======================= CLASS 6 ======================= */
add(6, 1, 'Patterns in Mathematics', [
  {title:'Number Patterns', icon:'🔺', type:'pairs', pairs:[['|Triangular numbers','|1, 3, 6, 10, 15'],['|Square numbers','|1, 4, 9, 16, 25'],['|Cube numbers','|1, 8, 27, 64'],['|Odd numbers','|1, 3, 5, 7, 9'],['|Powers of 2','|1, 2, 4, 8, 16']]},
  {title:'Pattern Rules', icon:'🧩', type:'gaps', lines:['1 + 3 + 5 + 7 = [16]','Sum of the first n odd numbers = [n²]','Next triangular number after 10 is [15]','1, 2, 4, 8, [16]'], extra:['12','2n']}
]);
add(6, 2, 'Lines and Angles', [
  {title:'Angle Sorter', icon:'📐', type:'bins', showNames:false,
   bins:['a||Acute|less than 90°','r||Right|exactly 90°','o||Obtuse|90°–180°','x||Reflex|more than 180°'],
   items:[{html:ang(35),n:'35°',bin:'a'},{html:ang(60),n:'60°',bin:'a'},{html:ang(80),n:'80°',bin:'a'},{html:ang(90),n:'90°',bin:'r'},
     {html:ang(110),n:'110°',bin:'o'},{html:ang(140),n:'140°',bin:'o'},{html:ang(165),n:'165°',bin:'o'},{html:ang(220),n:'220°',bin:'x'},{html:ang(300),n:'300°',bin:'x'}]},
  {title:'Line Words', icon:'📏', type:'pairs', pairs:[['|Line segment','|Two end points'],['|Ray','|One end point'],['|Line','|No end points'],['|Straight angle','|180°'],['|Full turn','|360°']]}
]);
add(6, 3, 'Number Play', [
  {title:'Number Play Truths', icon:'🎲', type:'swipe', cards:['T|Kaprekar’s constant is 6174','T|121 is a palindrome','F|The sum of two odd numbers is odd|It is even','T|Every number has 1 as a factor','F|The smallest 3-digit number is 101|It is 100']}
]);
add(6, 4, 'Data Handling and Presentation', [
  {title:'Show the Data', icon:'📊', type:'pairs', pairs:[['|Tally marks','|Count in groups of 5'],['|Pictograph','|Pictures stand for numbers'],['|Bar graph','|Bars of equal width'],['|Scale','|One unit stands for many'],['|Data','|Collected facts and numbers']]}
]);
add(6, 5, 'Prime Time', [
  {title:'Prime or Composite?', icon:'🔢', type:'bins',
   bins:['p|💎|Prime|only 2 factors','c|🧱|Composite|more than 2 factors','x|1️⃣|Neither'],
   items:['p||2','p||7','p||13','p||29','p||31','c||9','c||15','c||21','c||51|51 = 3 × 17','c||49|49 = 7 × 7','x||1|only one factor']},
  {title:'Divisibility Rules', icon:'➗', type:'pairs', pairs:[['|By 2','|Last digit even'],['|By 3','|Digit sum divisible by 3'],['|By 4','|Last two digits divisible by 4'],['|By 5','|Ends in 0 or 5'],['|By 8','|Last three digits divisible by 8'],['|By 10','|Ends in 0']]}
]);
add(6, 6, 'Perimeter and Area', [
  {title:'Shape Formulas', icon:'⬛', type:'gaps', lines:['⬛ Perimeter of a square = [4] × side','▭ Perimeter of a rectangle = 2 × (length + [breadth])','▭ Area of a rectangle = length × [breadth]','🔺 Area of a triangle = ½ × base × [height]'], extra:['2','side']}
]);
add(6, 7, 'Fractions', [
  {title:'Pizza Fractions', icon:'🍕', type:'bins', showNames:false,
   bins:[{id:'lt', icon:pie(1,4,'#94A3B8'), label:'Less than ½'},{id:'eq', icon:pie(1,2,'#94A3B8'), label:'Equal to ½'},{id:'gt', icon:pie(3,4,'#94A3B8'), label:'More than ½'}],
   items:[{html:pie(1,4),n:'1/4',bin:'lt'},{html:pie(2,4),n:'2/4',bin:'eq'},{html:pie(3,4),n:'3/4',bin:'gt'},{html:pie(1,3),n:'1/3',bin:'lt'},
     {html:pie(2,3),n:'2/3',bin:'gt'},{html:pie(3,6),n:'3/6',bin:'eq'},{html:pie(1,8),n:'1/8',bin:'lt'},{html:pie(5,8),n:'5/8',bin:'gt'},
     {html:pie(4,8),n:'4/8',bin:'eq'},{html:pie(2,5),n:'2/5',bin:'lt'},{html:pie(3,5),n:'3/5',bin:'gt'},{html:pie(5,6),n:'5/6',bin:'gt'}],
   ideas:['⚖️|2/4 = 3/6 = 4/8 = ½ (equivalent)']},
  {title:'Equal Shares', icon:'🍰', type:'pairs', pairs:[[{html:pie(1,2)},'|1/2'],[{html:pie(1,4)},'|1/4'],[{html:pie(3,4)},'|3/4'],[{html:pie(1,3)},'|1/3'],[{html:pie(2,3)},'|2/3'],[{html:pie(5,8)},'|5/8']]}
]);
add(6, 8, 'Playing with Constructions', [
  {title:'Shape Truths', icon:'📐', type:'swipe', cards:['T|A compass draws circles and arcs','T|A square is a special rectangle','F|Every rectangle is a square|Only if all sides are equal','T|All radii of a circle are equal','T|Diagonals of a rectangle are equal']}
]);
add(6, 9, 'Symmetry', [
  {title:'Mirror Letters', icon:'🦋', type:'bins',
   bins:['y|🦋|Has a line of symmetry','n|🚫|No line of symmetry'],
   items:['y||A','y||H','y||M','y||T','y||O','y||B|horizontal line','y||E|horizontal line','n||F','n||G','n||J','n||P','n||R','n||S|only turn symmetry','n||Z']},
  {title:'Lines of Symmetry', icon:'🔷', type:'pairs', pairs:[['|Equilateral triangle','|3 lines'],['|Square','|4 lines'],['|Rectangle','|2 lines'],['|Circle','|Infinitely many'],['|Regular hexagon','|6 lines']]}
]);
add(6, 10, 'The Other Side of Zero', [
  {title:'Number Line Order', icon:'📈', type:'sequence', prompt:'Smallest → largest', items:['|−7','|−3','|0','|2','|5']},
  {title:'Integer Truths', icon:'➖', type:'swipe', cards:['T|−5 is less than −2','F|0 is a negative number|Zero is neither','T|−3 + 3 = 0','F|−10 is greater than −1|Farther left means smaller']}
]);

/* ======================= CLASS 7 ======================= */
add(7, 1, 'Large Numbers Around Us', [
  {title:'Indian ↔ International', icon:'🔢', type:'pairs', pairs:[['|1 lakh','|100 thousand'],['|10 lakh','|1 million'],['|1 crore','|10 million'],['|100 crore','|1 billion'],['|1 thousand crore','|10 billion']]},
  {title:'Big Number Ladder', icon:'🪜', type:'sequence', prompt:'Smallest → largest', items:['|99,999','|1,00,000','|9,99,999','|10,00,000','|1,00,00,000']}
]);
add(7, 2, 'Arithmetic Expressions', [
  {title:'Order of Operations', icon:'🧮', type:'gaps', lines:['8 + 4 × 2 = [16]','(8 + 4) × 2 = [24]','20 − 6 ÷ 3 = [18]','10 − (3 + 2) = [5]'], extra:['12','4']}
]);
add(7, 3, 'A Peek Beyond the Point', [
  {title:'Decimal Ladder', icon:'🪜', type:'sequence', prompt:'Smallest → largest', items:['|0.09','|0.4','|0.45','|0.5','|1.2']},
  {title:'Decimal ↔ Fraction', icon:'🔁', type:'pairs', pairs:[['|0.5','|1/2'],['|0.25','|1/4'],['|0.75','|3/4'],['|0.1','|1/10'],['|0.2','|1/5']]}
]);
add(7, 4, 'Expressions using Letter-Numbers', [
  {title:'Letter Maths', icon:'🔤', type:'gaps', lines:['x + x + x = [3x]','Perimeter of a square of side s = [4s]','5 more than y = [y + 5]','Twice a number n = [2n]'], extra:['x³','5y','n²']}
]);
add(7, 5, 'Parallel and Intersecting Lines', [
  {title:'Angle Partners', icon:'📐', type:'pairs', pairs:[['|Corresponding angles','|Equal'],['|Vertically opposite angles','|Always equal'],['|Linear pair','|Add to 180°'],['|Co-interior angles','|Add to 180° (parallel lines)'],['|Alternate interior angles','|Equal (parallel lines)']]}
]);
add(7, 6, 'Number Play', [
  {title:'Odd & Even Rules', icon:'🎲', type:'swipe', cards:['T|Odd + odd = even','T|Even × any whole number = even','F|Odd + even = even|It is odd','T|Odd × odd = odd','T|A magic square has the same sum in every row, column and diagonal']}
]);
add(7, 7, 'A Tale of Three Intersecting Lines', [
  {title:'Triangle by Sides', icon:'🔺', type:'bins',
   bins:['eq|🔺|Equilateral|all sides equal','is|⛺|Isosceles|two sides equal','sc|📐|Scalene|no sides equal'],
   items:['eq||5, 5, 5','eq||8, 8, 8','is||5, 5, 8','is||7, 4, 7','sc||3, 4, 5','sc||6, 7, 9']},
  {title:'Triangle Truths', icon:'📐', type:'swipe', cards:['T|Angles of a triangle add up to 180°','F|Sides 2, 3 and 6 can make a triangle|Two sides must add up to more than the third','T|An equilateral triangle has all angles 60°','T|A triangle can have only one obtuse angle']}
]);
add(7, 8, 'Working with Fractions', [
  {title:'Fraction Operations', icon:'🍰', type:'gaps', lines:['½ × ⅓ = [1/6]','¾ ÷ ½ = [3/2]','Reciprocal of 2/5 is [5/2]','⅔ of 12 = [8]'], extra:['2/6','6']}
]);
add(7, 'II-1', 'Geometric Twins', [
  {title:'Congruence Rules', icon:'👯', type:'pairs', pairs:[['|SSS','|Three sides equal'],['|SAS','|Two sides and included angle'],['|ASA','|Two angles and included side'],['|RHS','|Right angle, hypotenuse, side']]},
  {title:'Twin Truths', icon:'🔍', type:'swipe', cards:['F|Three equal angles prove two triangles congruent|AAA only gives the same shape, not size','T|Congruent figures can be placed exactly on each other','T|Two circles with equal radii are congruent','T|Congruent triangles have equal areas']}
]);
add(7, 'II-2', 'Operations with Integers', [
  {title:'Sign of the Answer', icon:'➕', type:'bins',
   bins:['p|➕|Positive','n|➖|Negative','z|0️⃣|Zero'],
   items:['n||5 − 8','p||(−3) × (−4)','z||7 + (−7)','n||(−6) ÷ 2','z||0 × (−9)','n||(−2) − 3','p||9 + (−4)','p||(−5) × (−1)','n||4 × (−2)']}
]);
add(7, 'II-3', 'Finding Common Ground', [
  {title:'HCF & LCM', icon:'🤝', type:'pairs', pairs:[['|HCF of 12 and 18','|6'],['|LCM of 4 and 6','|12'],['|HCF of 8 and 12','|4'],['|LCM of 3 and 5','|15'],['|HCF of 7 and 9','|1'],['|LCM of 6 and 8','|24']]}
]);
add(7, 'II-4', 'Another Peek Beyond the Point', [
  {title:'Decimal Operations', icon:'🔢', type:'gaps', lines:['0.2 × 0.3 = [0.06]','1.5 × 10 = [15]','4.8 ÷ 0.4 = [12]','2.5 × 4 = [10]'], extra:['0.6','1.2']}
]);
add(7, 'II-5', 'Connecting the Dots...', [
  {title:'Average Words', icon:'📊', type:'pairs', pairs:[['|Mean','|Sum ÷ count'],['|Median','|Middle value when ordered'],['|Mode','|Most frequent value'],['|Range','|Largest − smallest']]}
]);
add(7, 'II-6', 'Constructions and Tilings', [
  {title:'Tiling Truths', icon:'🧱', type:'swipe', cards:['T|Regular hexagons tile a floor with no gaps','T|Squares tile a floor with no gaps','F|Regular pentagons tile with no gaps|They leave gaps','T|Angles meeting at a point in a tiling add to 360°']}
]);
add(7, 'II-7', 'Finding the Unknown', [
  {title:'Solve It', icon:'🔍', type:'pairs', pairs:[['|x + 5 = 12','|x = 7'],['|2x = 18','|x = 9'],['|x − 4 = 6','|x = 10'],['|x ÷ 3 = 5','|x = 15'],['|4x + 1 = 13','|x = 3'],['|5x = 0','|x = 0']]}
]);

/* ======================= CLASS 8 ======================= */
add(8, 1, 'A Square and A Cube', [
  {title:'Perfect Square?', icon:'🟦', type:'bins',
   bins:['y|🟦|Perfect square','n|❌|Not a perfect square'],
   items:['y||16','y||49','y||81','y||121','y||144','y||196','n||20','n||50','n||72','n||125|125 = 5³ — a cube','n||200']},
  {title:'Roots Match', icon:'🧊', type:'pairs', pairs:[['|√144','|12'],['|√225','|15'],['|∛27','|3'],['|∛125','|5'],['|∛1000','|10'],['|√1','|1']]}
]);
add(8, 2, 'Power Play', [
  {title:'Power Match', icon:'⚡', type:'pairs', pairs:[['|2³','|8'],['|5²','|25'],['|10³','|1000'],['|3⁴','|81'],['|2⁵','|32'],['|7⁰','|1']]},
  {title:'Laws of Exponents', icon:'📐', type:'gaps', lines:['aᵐ × aⁿ = a^[(m + n)]','aᵐ ÷ aⁿ = a^[(m − n)]','(aᵐ)ⁿ = a^[(mn)]','a⁰ = [1]'], extra:['0','(m ÷ n)']}
]);
add(8, 3, 'A Story of Numbers', [
  {title:'Number Systems', icon:'🔢', type:'pairs', pairs:[['|Brahmi numerals','|Ancestor of our digits'],['|Base 10','|Indian place-value system'],['|Roman numerals','|No zero'],['|Mayans','|Base 20'],['|Babylonians','|Base 60']]}
]);
add(8, 4, 'Quadrilaterals', [
  {title:'Quadrilateral Clues', icon:'◇', type:'pairs', pairs:[['|Square','|All sides equal, all angles 90°'],['|Rectangle','|Opposite sides equal, angles 90°'],['|Rhombus','|All sides equal, diagonals ⊥'],['|Trapezium','|One pair of parallel sides'],['|Kite','|Two pairs of equal adjacent sides'],['|Parallelogram','|Opposite sides parallel & equal']]},
  {title:'Quad Truths', icon:'🔷', type:'swipe', cards:['T|Angles of a quadrilateral add up to 360°','T|Every square is a rhombus','F|Every rhombus is a square|Its angles need not be 90°','T|Diagonals of a parallelogram bisect each other']}
]);
add(8, 5, 'Number Play', [
  {title:'Number Puzzles', icon:'🎲', type:'swipe', cards:['T|A number is divisible by 9 if its digit sum is divisible by 9','T|The sum of any two consecutive numbers is odd','F|Every even number is divisible by 4|e.g. 6','T|Product of any three consecutive numbers is divisible by 6']}
]);
add(8, 6, 'We Distribute, Yet Things Multiply', [
  {title:'Identities', icon:'🧮', type:'pairs', pairs:[['|a(b + c)','|ab + ac'],['|(a + b)²','|a² + 2ab + b²'],['|(a − b)²','|a² − 2ab + b²'],['|(a + b)(a − b)','|a² − b²'],['|(x + a)(x + b)','|x² + (a + b)x + ab']]}
]);
add(8, 7, 'Proportional Reasoning-1', [
  {title:'Direct or Inverse?', icon:'⚖️', type:'bins',
   bins:['d|📈|Direct|both go up','i|📉|Inverse|one up, other down'],
   items:['d||Kilos of rice ↔ cost','d||Distance ↔ petrol used','d||Hours worked ↔ wages','i||Workers ↔ days to finish','i||Speed ↔ time for a trip','i||Friends sharing a pizza ↔ share each']}
]);
add(8, 'II-1', 'Fractions in Disguise', [
  {title:'Percent ↔ Fraction', icon:'💯', type:'pairs', pairs:[['|50%','|1/2'],['|25%','|1/4'],['|20%','|1/5'],['|10%','|1/10'],['|75%','|3/4'],['|12.5%','|1/8']]},
  {title:'Percent Problems', icon:'🏷️', type:'gaps', lines:['10% of 250 = [25]','20% off on ₹500 → pay ₹[400]','Profit % = profit ÷ [cost price] × 100'], extra:['50','selling price']}
]);
add(8, 'II-2', 'The Baudhayana-Pythagoras Theorem', [
  {title:'Right Triangle?', icon:'📐', type:'bins',
   bins:['y|✅|Pythagorean triple','n|❌|Not a triple'],
   items:['y||3, 4, 5','y||5, 12, 13','y||8, 15, 17','y||6, 8, 10','n||4, 5, 6','n||2, 3, 4','n||5, 6, 8']},
  {title:'Theorem', icon:'📏', type:'gaps', lines:['In a right triangle, hypotenuse² = base² + [height²]','The longest side is the [hypotenuse].','Baudhayana wrote it in the [Sulbasutras].'], extra:['Vedas','base']}
]);
add(8, 'II-3', 'Proportional Reasoning-2', [
  {title:'Ratio Problems', icon:'⚖️', type:'gaps', lines:['60 km/h for 3 hours → [180] km','If 4 pens cost ₹20, 1 pen costs ₹[5]','Share ₹100 in ratio 3 : 2 → larger share ₹[60]'], extra:['40','20']}
]);
add(8, 'II-4', 'Exploring Some Geometrical Themes', [
  {title:'Geometry Truths', icon:'🔷', type:'swipe', cards:['T|A cube has 6 faces, 12 edges and 8 vertices','T|Euler: F + V − E = 2 for solids like a cube','F|A cylinder has 3 flat faces|It has 2 flat faces and 1 curved surface','T|A net folds up into a 3-D shape']}
]);
add(8, 'II-5', 'Tales by Dots and Lines', [
  {title:'Which Graph?', icon:'📊', type:'pairs', pairs:[['|Line graph','|Change over time'],['|Pie chart','|Parts of a whole'],['|Bar graph','|Comparing groups'],['|Histogram','|Data in class intervals'],['|Scatter plot','|Relation between two things']]}
]);
add(8, 'II-6', 'Algebra Play', [
  {title:'Think of a Number', icon:'🎩', type:'gaps', lines:['Think of n, double it: [2n]','Add 6 to 2n: [2n + 6]','Halve it: [n + 3]','Subtract n: always [3]'], extra:['n − 3','6']}
]);
add(8, 'II-7', 'Area', [
  {title:'Area Formulas', icon:'⬛', type:'pairs', pairs:[['|Triangle','|½ × base × height'],['|Parallelogram','|base × height'],['|Trapezium','|½ (a + b) × h'],['|Rhombus','|½ × d₁ × d₂'],['|Circle','|πr²']]}
]);

/* ======================= CLASS 9 ======================= */
add(9, 1, 'Orienting Yourself: The Use of Coordinates', [
  {title:'Which Quadrant?', icon:'📍', type:'bins',
   bins:['1||Quadrant I|(+, +)','2||Quadrant II|(−, +)','3||Quadrant III|(−, −)','4||Quadrant IV|(+, −)','x||On an axis'],
   items:['1||(2, 3)','2||(−2, 3)','3||(−2, −3)','4||(2, −3)','1||(5, 1)','3||(−1, −7)','x||(0, 5)','x||(4, 0)']},
  {title:'Coordinate Words', icon:'🗺️', type:'pairs', pairs:[['|Abscissa','|x-coordinate'],['|Ordinate','|y-coordinate'],['|Origin','|(0, 0)'],['|Points on x-axis','|y = 0'],['|Distance from origin','|√(x² + y²)']]}
]);
add(9, 2, 'Introduction to Linear Polynomials', [
  {title:'Degree Sorter', icon:'🔣', type:'bins',
   bins:['1||Linear|degree 1','2||Quadratic|degree 2','3||Cubic|degree 3'],
   items:['1||3x + 2','1||7 − y','2||x² − 4','2||2t² + t','3||x³ + 1','3||5y³ − y²','2||4x² + 3x − 1']},
  {title:'Zeros', icon:'0️⃣', type:'gaps', lines:['Zero of 2x − 6 is [3]','Zero of x + 4 is [−4]','A linear polynomial has exactly [one] zero.'], extra:['two','−3']}
]);
add(9, 3, 'The World of Numbers', [
  {title:'Rational or Not?', icon:'♾️', type:'bins',
   bins:['r|➗|Rational|p/q form','i|♾️|Irrational|never ends, never repeats'],
   items:['r||0.75','r||1/3','r||√9|√9 = 3','r||22/7|22/7 is p/q; π is not','r||3.14','r||−4','r||0.333…|repeats → 1/3','i||√2','i||π','i||√5','i||0.1010010001…','i||1 + √3']}
]);
add(9, 4, 'Exploring Algebraic Identities', [
  {title:'Identity Match', icon:'🧮', type:'pairs', pairs:[['|(a + b)²','|a² + 2ab + b²'],['|(a − b)²','|a² − 2ab + b²'],['|a² − b²','|(a + b)(a − b)'],['|(a + b)³','|a³ + b³ + 3ab(a + b)'],['|a³ + b³','|(a + b)(a² − ab + b²)']]}
]);
add(9, 5, "I'm Up and Down, and Round and Round", [
  {title:'Circle Words', icon:'⭕', type:'pairs', pairs:[['|Radius','|Centre to circle'],['|Diameter','|2 × radius'],['|Chord','|Joins two points on circle'],['|Arc','|Part of the circle'],['|Circumference','|2πr']]},
  {title:'Circle Truths', icon:'🎡', type:'swipe', cards:['T|The diameter is the longest chord','T|Equal chords are equally far from the centre','T|The angle in a semicircle is 90°','F|A circle has only one diameter|It has infinitely many']}
]);
add(9, 6, 'Measuring Space: Perimeter and Area', [
  {title:"Heron's Formula", icon:'🔺', type:'gaps', lines:['s = (a + b + c) ÷ [2]','Area = √[s(s − a)(s − b)(s − c)]','Triangle 3, 4, 5 has area [6]'], extra:['12','3']},
  {title:'Area Match', icon:'⬛', type:'pairs', pairs:[['|Square of side a','|a²'],['|Circle','|πr²'],['|Equilateral triangle','|(√3/4) a²'],['|Rectangle','|l × b']]}
]);
add(9, 7, 'The Mathematics of Maybe: Introduction to Probability', [
  {title:'How Likely?', icon:'🎲', type:'bins',
   bins:['c|✅|Certain','l|🤔|Possible','i|🚫|Impossible'],
   items:['c||Sun rises tomorrow','c||Rolling a number less than 7 on a die','l||Getting heads on a coin','l||Rolling a 6','i||Rolling an 8 on a die','i||Picking a red ball from a bag of only blue balls']},
  {title:'Probability Basics', icon:'🪙', type:'gaps', lines:['P(heads) = [1/2]','P(rolling a 3) = [1/6]','P(E) + P(not E) = [1]'], extra:['1/3','0']}
]);
add(9, 8, 'Predicting What Comes Next?: Exploring Sequences and Progressions', [
  {title:'AP or GP?', icon:'📈', type:'bins',
   bins:['a|➕|Arithmetic (AP)','g|✖️|Geometric (GP)'],
   items:['a||2, 5, 8, 11','a||10, 7, 4, 1','a||1, 1.5, 2, 2.5','g||3, 6, 12, 24','g||1, 10, 100','g||64, 32, 16']},
  {title:'Next Term', icon:'🔮', type:'gaps', lines:['2, 5, 8, 11, [14]','3, 6, 12, [24]','1, 4, 9, 16, [25]','1, 1, 2, 3, 5, [8]'], extra:['18','20']}
]);
add(9, 9, 'Propositions and their Converses', [
  {title:'Converse Truths', icon:'🔁', type:'swipe', cards:['F|The converse of a true statement is always true|e.g. “All squares are rectangles”','T|A proposition is either true or false','T|Converse of “If it rains, the ground is wet” is “If the ground is wet, it rained”','T|A counterexample can disprove a statement']}
]);
add(9, 10, 'How Quantities Combine: Understanding Data', [
  {title:'Data Words', icon:'📊', type:'pairs', pairs:[['|Mean','|Sum ÷ count'],['|Median','|Middle value'],['|Mode','|Most frequent'],['|Range','|Max − min'],['|Frequency','|How often a value occurs']]}
]);
add(9, 11, 'The World of Algorithms', [
  {title:'Algorithm Truths', icon:'🤖', type:'swipe', cards:['T|An algorithm is a step-by-step method','T|Euclid’s algorithm finds the HCF','F|An algorithm can have unclear steps|Each step must be exact','T|Binary search halves the list each time']},
  {title:"Euclid's HCF", icon:'🔁', type:'sequence', prompt:'Find HCF(48, 18)', items:['|48 = 18 × 2 + 12','|18 = 12 × 1 + 6','|12 = 6 × 2 + 0','|HCF = 6']}
]);
add(9, 12, 'Quadrilaterals', [
  {title:'Quad Properties', icon:'◇', type:'bins',
   bins:['p|▱|All parallelograms','r|▭|Rectangles only (among these)','h|◇|Rhombus & square'],
   items:['p||Opposite sides equal','p||Diagonals bisect each other','p||Opposite angles equal','r||Diagonals are equal','h||Diagonals are perpendicular']},
  {title:'Mid-point Theorem', icon:'📏', type:'gaps', lines:['The line joining mid-points of two sides is [parallel] to the third side.','It is [half] the third side.'], extra:['double','perpendicular']}
]);
add(9, 13, 'Two Variables, One Line', [
  {title:'Linear Equations', icon:'📈', type:'gaps', lines:['ax + by + c = 0 has [infinitely many] solutions.','(2, 3) lies on x + y = [5]','Graph of a linear equation is a straight [line].'], extra:['one','curve']}
]);
add(9, 14, 'Math of Space: Surface Area and Volume', [
  {title:'3-D Formulas', icon:'🧊', type:'pairs', pairs:[['|Volume of cube','|a³'],['|Volume of cuboid','|l × b × h'],['|Volume of cylinder','|πr²h'],['|Volume of sphere','|4/3 πr³'],['|TSA of cube','|6a²'],['|Volume of cone','|⅓πr²h']]}
]);

/* ======================= CLASS 10 ======================= */
add(10, 1, 'Real Numbers', [
  {title:'Real Number Facts', icon:'🔢', type:'swipe', cards:['T|HCF × LCM = product of two numbers','T|√2 is irrational','T|Every composite number is a unique product of primes','F|Sum of two irrationals is always irrational|√2 + (−√2) = 0','T|p/q terminates if q has only 2s and 5s as prime factors']},
  {title:'Prime Factorisation', icon:'🌳', type:'pairs', pairs:[['|12','|2² × 3'],['|36','|2² × 3²'],['|100','|2² × 5²'],['|90','|2 × 3² × 5'],['|140','|2² × 5 × 7']]}
]);
add(10, 2, 'Polynomials', [
  {title:'Zeros & Coefficients', icon:'🔣', type:'gaps', lines:['For ax² + bx + c: sum of zeros = [−b/a]','Product of zeros = [c/a]','A quadratic has at most [2] zeros.'], extra:['b/a','3']}
]);
add(10, 3, 'Pair of Linear Equations in Two Variables', [
  {title:'How Many Solutions?', icon:'✖️', type:'bins',
   bins:['u|✅|Unique|lines intersect','n|🚫|No solution|parallel lines','i|♾️|Infinitely many|same line'],
   items:['u||a₁/a₂ ≠ b₁/b₂','n||a₁/a₂ = b₁/b₂ ≠ c₁/c₂','i||a₁/a₂ = b₁/b₂ = c₁/c₂','u||x + y = 5 and x − y = 1','n||x + y = 2 and x + y = 5','i||x + y = 2 and 2x + 2y = 4']}
]);
add(10, 4, 'Quadratic Equations', [
  {title:'Nature of Roots', icon:'🔣', type:'bins',
   bins:['2|✌️|Two distinct real roots|D > 0','1|🟰|Two equal roots|D = 0','0|🚫|No real roots|D < 0'],
   items:['2||x² − 5x + 6 = 0','1||x² − 4x + 4 = 0','0||x² + x + 1 = 0','2||2x² + 3x − 2 = 0','1||x² + 6x + 9 = 0','0||x² + 2x + 5 = 0'],
   ideas:['🔣|D = b² − 4ac']},
  {title:'Quadratic Formula', icon:'🧮', type:'gaps', lines:['x = (−b ± √D) ÷ [2a]','D = b² − [4ac]'], extra:['a','2ac']}
]);
add(10, 5, 'Arithmetic Progressions', [
  {title:'AP Formulas', icon:'🔢', type:'gaps', lines:['nth term: aₙ = a + (n − [1])d','Sum: Sₙ = n/2 [2a + (n − 1)d]','Sum of first n natural numbers = n(n + 1) ÷ [2]'], extra:['3','a₃']}
]);
add(10, 6, 'Triangles', [
  {title:'Similarity Rules', icon:'🔺', type:'pairs', pairs:[['|AAA','|Corresponding angles equal'],['|SSS similarity','|Sides in same ratio'],['|SAS similarity','|One angle equal, sides around it proportional'],['|BPT (Thales)','|Line ∥ one side divides others in same ratio']]},
  {title:'Similar Truths', icon:'📐', type:'swipe', cards:['T|All circles are similar','T|All squares are similar','F|All rectangles are similar|Ratios of sides may differ','T|Congruent triangles are also similar']}
]);
add(10, 7, 'Coordinate Geometry', [
  {title:'Coordinate Formulas', icon:'📍', type:'pairs', pairs:[['|Distance formula','|√[(x₂−x₁)² + (y₂−y₁)²]'],['|Mid-point','|((x₁+x₂)/2, (y₁+y₂)/2)'],['|Section formula','|((mx₂+nx₁)/(m+n), (my₂+ny₁)/(m+n))'],['|Distance of (3, 4) from origin','|5']]}
]);
add(10, 8, 'Introduction to Trigonometry', [
  {title:'Trig Values', icon:'📐', type:'pairs', pairs:[['|sin 30°','|1/2'],['|sin 60°','|√3/2'],['|tan 45°','|1'],['|tan 30°','|1/√3'],['|cos 90°','|0'],['|tan 60°','|√3']]},
  {title:'Trig Identities', icon:'🧮', type:'gaps', lines:['sin²θ + cos²θ = [1]','tan θ = sin θ ÷ [cos θ]','1 + tan²θ = [sec²θ]'], extra:['0','cosec²θ']}
]);
add(10, 9, 'Some Applications of Trigonometry', [
  {title:'Heights & Distances', icon:'🗼', type:'swipe', cards:['T|Angle of elevation is measured upward from the horizontal','T|Angle of depression is measured downward from the horizontal','T|Angle of elevation from A to B = angle of depression from B to A','F|As you walk closer to a tower, its angle of elevation decreases|It increases']}
]);
add(10, 10, 'Circles', [
  {title:'Tangent Truths', icon:'⭕', type:'swipe', cards:['T|A tangent is perpendicular to the radius at the point of contact','T|Two tangents from an outside point are equal in length','F|A circle has only two tangents|It has infinitely many','T|A secant cuts a circle at two points']}
]);
add(10, 11, 'Areas Related to Circles', [
  {title:'Sector Formulas', icon:'🍕', type:'pairs', pairs:[['|Area of sector','|(θ/360) × πr²'],['|Length of arc','|(θ/360) × 2πr'],['|Area of circle','|πr²'],['|Circumference','|2πr'],['|Area of semicircle','|½πr²']]}
]);
add(10, 12, 'Surface Areas and Volumes', [
  {title:'Shape Formulas', icon:'🧊', type:'pairs', pairs:[['|Volume of cylinder','|πr²h'],['|Volume of cone','|⅓πr²h'],['|Volume of sphere','|4/3 πr³'],['|CSA of cylinder','|2πrh'],['|Surface area of sphere','|4πr²'],['|CSA of cone','|πrl']]}
]);
add(10, 13, 'Statistics', [
  {title:'Statistics Words', icon:'📊', type:'pairs', pairs:[['|Mean (assumed mean)','|a + Σfᵢdᵢ / Σfᵢ'],['|Modal class','|Class with highest frequency'],['|Median class','|Where cf crosses n/2'],['|Empirical relation','|3 Median = Mode + 2 Mean']]}
]);
add(10, 14, 'Probability', [
  {title:'Probability Truths', icon:'🎲', type:'swipe', cards:['T|Probability of a sure event is 1','T|Probability of an impossible event is 0','F|Probability can be 1.5|It lies between 0 and 1','T|P(E) + P(not E) = 1','T|Probability of drawing an ace from 52 cards is 1/13']}
]);

/* ======================= CLASS 11 ======================= */
add(11, 1, 'Sets', [
  {title:'Set Types', icon:'🔵', type:'bins',
   bins:['f|🔢|Finite','i|♾️|Infinite','e|∅|Empty'],
   items:['f||Days of the week','f||Vowels in English','i||Natural numbers','i||Points on a line','e||Even primes greater than 2','e||Months with 32 days']},
  {title:'Set Notation', icon:'🧮', type:'pairs', pairs:[['|A ∪ B','|Union'],['|A ∩ B','|Intersection'],['|A′','|Complement'],['|A ⊂ B','|Subset'],['|n(P(A)) if n(A) = 3','|8'],['|n(A ∪ B)','|n(A) + n(B) − n(A ∩ B)']]}
]);
add(11, 2, 'Relations and Functions', [
  {title:'Function Facts', icon:'🔁', type:'pairs', pairs:[['|Domain','|Set of inputs'],['|Range','|Set of outputs'],['|Cartesian product A × B','|All ordered pairs (a, b)'],['|If n(A) = 2, n(B) = 3','|n(A × B) = 6'],['|Modulus function','|f(x) = ∣x∣']]}
]);
add(11, 3, 'Trigonometric Functions', [
  {title:'Radians ↔ Degrees', icon:'📐', type:'pairs', pairs:[['|π','|180°'],['|π/2','|90°'],['|π/3','|60°'],['|π/4','|45°'],['|π/6','|30°'],['|2π','|360°']]},
  {title:'Which Is Positive?', icon:'➕', type:'bins',
   bins:['1||Quadrant I|all positive','2||Quadrant II|sin positive','3||Quadrant III|tan positive','4||Quadrant IV|cos positive'],
   items:['1||sin 30°, cos 30°, tan 30° > 0','2||sin 150° > 0','3||tan 225° > 0','4||cos 300° > 0'],
   ideas:['🔤|“All School To College”']}
]);
add(11, 4, 'Complex Numbers and Quadratic Equations', [
  {title:'Powers of i', icon:'𝑖', type:'pairs', pairs:[['|i²','|−1'],['|i³','|−i'],['|i⁴','|1'],['|Conjugate of 3 + 4i','|3 − 4i'],['|∣3 + 4i∣','|5']]}
]);
add(11, 5, 'Linear Inequalities', [
  {title:'Inequality Rules', icon:'⚖️', type:'swipe', cards:['T|Multiplying both sides by a negative number reverses the sign','T|Adding the same number to both sides keeps the sign','F|Dividing by a positive number reverses the sign|Only negatives reverse it','T|x > 3 on a number line uses an open circle at 3']}
]);
add(11, 6, 'Permutations and Combinations', [
  {title:'Counting Facts', icon:'🔢', type:'pairs', pairs:[['|0!','|1'],['|5!','|120'],['|ⁿPᵣ','|n! / (n − r)!'],['|ⁿCᵣ','|n! / r!(n − r)!'],['|⁵C₂','|10'],['|ⁿCᵣ = ⁿC₍ₙ₋ᵣ₎','|Choosing = leaving']]},
  {title:'Order Matters?', icon:'🔀', type:'bins',
   bins:['p|🔀|Permutation|order matters','c|🤝|Combination|order doesn’t matter'],
   items:['p||Arranging books on a shelf','p||Making 3-digit PINs','p||Choosing a captain and vice-captain','c||Choosing a team of 5','c||Picking 3 fruits from a basket','c||Handshakes in a group']}
]);
add(11, 7, 'Binomial Theorem', [
  {title:'Binomial Facts', icon:'🧮', type:'gaps', lines:['(a + b)ⁿ has [n + 1] terms.','General term T₍ᵣ₊₁₎ = ⁿCᵣ aⁿ⁻ʳ [bʳ]','Sum of coefficients of (1 + x)ⁿ = [2ⁿ]'], extra:['n','aʳ']}
]);
add(11, 8, 'Sequences and Series', [
  {title:'Series Formulas', icon:'📈', type:'pairs', pairs:[['|nth term of GP','|arⁿ⁻¹'],['|Sum of n terms of GP','|a(rⁿ − 1)/(r − 1)'],['|Infinite GP sum (∣r∣ < 1)','|a/(1 − r)'],['|AM of a and b','|(a + b)/2'],['|GM of a and b','|√(ab)'],['|AM vs GM','|AM ≥ GM']]}
]);
add(11, 9, 'Straight Lines', [
  {title:'Line Formulas', icon:'📏', type:'pairs', pairs:[['|Slope through 2 points','|(y₂ − y₁)/(x₂ − x₁)'],['|Parallel lines','|m₁ = m₂'],['|Perpendicular lines','|m₁m₂ = −1'],['|Slope-intercept form','|y = mx + c'],['|Point-slope form','|y − y₁ = m(x − x₁)'],['|Intercept form','|x/a + y/b = 1']]}
]);
add(11, 10, 'Conic Sections', [
  {title:'Eccentricity', icon:'🥚', type:'bins',
   bins:['c|⭕|Circle|e = 0','e|🥚|Ellipse|0 < e < 1','p|⌒|Parabola|e = 1','h|〰️|Hyperbola|e > 1'],
   items:['c||x² + y² = 25','e||x²/9 + y²/4 = 1','p||y² = 8x','p||x² = −4y','h||x²/9 − y²/16 = 1','e||x²/4 + y²/9 = 1']},
  {title:'Parabola Facts', icon:'⌒', type:'gaps', lines:['y² = 4ax has focus at [(a, 0)]','Its directrix is x = [−a]','Length of latus rectum = [4a]'], extra:['(0, a)','2a']}
]);
add(11, 11, 'Introduction to Three Dimensional Geometry', [
  {title:'3-D Facts', icon:'🧊', type:'pairs', pairs:[['|Number of octants','|8'],['|Point on the x-axis','|(x, 0, 0)'],['|Distance formula','|√[(x₂−x₁)² + (y₂−y₁)² + (z₂−z₁)²]'],['|xy-plane','|z = 0'],['|(+, +, +)','|Octant I']]}
]);
add(11, 12, 'Limits and Derivatives', [
  {title:'Limits & Derivatives', icon:'📉', type:'pairs', pairs:[['|lim (x→0) sin x / x','|1'],['|lim (x→a) (xⁿ − aⁿ)/(x − a)','|naⁿ⁻¹'],['|d/dx (xⁿ)','|nxⁿ⁻¹'],['|d/dx (sin x)','|cos x'],['|d/dx (cos x)','|−sin x'],['|d/dx (constant)','|0']]}
]);
add(11, 13, 'Statistics', [
  {title:'Spread Measures', icon:'📊', type:'pairs', pairs:[['|Variance','|Mean of squared deviations'],['|Standard deviation','|√variance'],['|Mean deviation','|Mean of ∣x − mean∣'],['|Range','|Max − min'],['|Coefficient of variation','|(σ / mean) × 100']]}
]);
add(11, 14, 'Probability', [
  {title:'Probability Rules', icon:'🎲', type:'pairs', pairs:[['|P(A ∪ B)','|P(A) + P(B) − P(A ∩ B)'],['|Mutually exclusive','|P(A ∩ B) = 0'],['|P(not A)','|1 − P(A)'],['|Sample space of 2 coins','|{HH, HT, TH, TT}'],['|P(sum 7 with 2 dice)','|1/6']]}
]);

/* ======================= CLASS 12 ======================= */
add(12, 1, 'Relations and Functions', [
  {title:'Relation Types', icon:'🔗', type:'pairs', pairs:[['|Reflexive','|(a, a) ∈ R for all a'],['|Symmetric','|(a, b) ∈ R ⇒ (b, a) ∈ R'],['|Transitive','|(a, b), (b, c) ⇒ (a, c)'],['|Equivalence','|All three above'],['|One-one','|Different inputs → different outputs'],['|Onto','|Every element of codomain is hit']]}
]);
add(12, 2, 'Inverse Trigonometric Functions', [
  {title:'Principal Ranges', icon:'📐', type:'pairs', pairs:[['|sin⁻¹x','|[−π/2, π/2]'],['|cos⁻¹x','|[0, π]'],['|tan⁻¹x','|(−π/2, π/2)'],['|sin⁻¹(1/2)','|π/6'],['|cos⁻¹(0)','|π/2'],['|tan⁻¹(1)','|π/4']]}
]);
add(12, 3, 'Matrices', [
  {title:'Matrix Types', icon:'🔲', type:'pairs', pairs:[['|Square matrix','|Rows = columns'],['|Identity matrix','|1s on diagonal, 0s elsewhere'],['|Symmetric','|Aᵀ = A'],['|Skew-symmetric','|Aᵀ = −A'],['|(AB)ᵀ','|BᵀAᵀ'],['|Order of AB if A is 2×3, B is 3×4','|2 × 4']]},
  {title:'Matrix Truths', icon:'🧮', type:'swipe', cards:['F|Matrix multiplication is always commutative|AB ≠ BA in general','T|Diagonal of a skew-symmetric matrix is all zeros','T|Any square matrix = symmetric + skew-symmetric parts','T|A matrix with only one row is a row matrix']}
]);
add(12, 4, 'Determinants', [
  {title:'Determinant Rules', icon:'🧮', type:'pairs', pairs:[['|Singular matrix','|∣A∣ = 0'],['|∣kA∣ (A is n × n)','|kⁿ∣A∣'],['|A · adj A','|∣A∣ I'],['|A⁻¹','|adj A / ∣A∣'],['|∣Aᵀ∣','|∣A∣'],['|∣AB∣','|∣A∣∣B∣']]}
]);
add(12, 5, 'Continuity and Differentiability', [
  {title:'Derivative Match', icon:'📈', type:'pairs', pairs:[['|d/dx (eˣ)','|eˣ'],['|d/dx (log x)','|1/x'],['|d/dx (sin⁻¹x)','|1/√(1 − x²)'],['|d/dx (tan⁻¹x)','|1/(1 + x²)'],['|d/dx (tan x)','|sec²x'],['|d/dx (aˣ)','|aˣ log a']]},
  {title:'Continuity Truths', icon:'〰️', type:'swipe', cards:['T|Every differentiable function is continuous','F|Every continuous function is differentiable|e.g. ∣x∣ at 0','T|Polynomials are continuous everywhere','T|eˣ is its own derivative']}
]);
add(12, 6, 'Application of Derivatives', [
  {title:'What the Derivative Says', icon:'⛰️', type:'bins',
   bins:['in|📈|Increasing','de|📉|Decreasing','mx|⛰️|Local maximum','mn|🕳️|Local minimum'],
   items:['in||f′(x) > 0','de||f′(x) < 0','mx||f′ = 0 and f″ < 0','mn||f′ = 0 and f″ > 0']},
  {title:'Rates', icon:'⏱️', type:'gaps', lines:['Slope of tangent = [dy/dx]','Slope of normal = −1 ÷ [dy/dx]','Rate of change of area of circle dA/dt = 2πr [dr/dt]'], extra:['dx/dy','r']}
]);
add(12, 7, 'Integrals', [
  {title:'Integral Match', icon:'∫', type:'pairs', pairs:[['|∫ xⁿ dx','|xⁿ⁺¹/(n + 1) + C'],['|∫ 1/x dx','|log∣x∣ + C'],['|∫ eˣ dx','|eˣ + C'],['|∫ sin x dx','|−cos x + C'],['|∫ cos x dx','|sin x + C'],['|∫ sec²x dx','|tan x + C']]},
  {title:'Integration Methods', icon:'🧩', type:'gaps', lines:['∫ u v dx uses integration by [parts].','Replacing x with a new variable is [substitution].','∫ₐᵇ f(x)dx = F(b) − [F(a)]'], extra:['F(0)','limits']}
]);
add(12, 8, 'Application of Integrals', [
  {title:'Area Truths', icon:'📐', type:'swipe', cards:['T|Area under y = f(x) from a to b is ∫ₐᵇ f(x)dx (for f ≥ 0)','T|Area of circle x² + y² = a² is πa²','T|Area is always taken as positive','F|Area between curves = ∫ f(x)dx only|∫ (upper − lower) dx']}
]);
add(12, 9, 'Differential Equations', [
  {title:'Order & Degree', icon:'🔢', type:'gaps', lines:['Order of d²y/dx² + y = 0 is [2]','Degree of (dy/dx)³ + y = 0 is [3]','General solution of an order-n equation has [n] arbitrary constants.'], extra:['1','0']},
  {title:'Equation Type', icon:'🧩', type:'bins',
   bins:['v|↔️|Variable separable','l|📏|Linear','h|⚖️|Homogeneous'],
   items:['v||dy/dx = x/y','v||dy/dx = eˣ⁺ʸ','l||dy/dx + Py = Q','l||dy/dx + y = x','h||dy/dx = (x + y)/x','h||dy/dx = (x² + y²)/xy']}
]);
add(12, 10, 'Vector Algebra', [
  {title:'Dot & Cross', icon:'➡️', type:'pairs', pairs:[['|î · î','|1'],['|î · ĵ','|0'],['|î × ĵ','|k̂'],['|ĵ × î','|−k̂'],['|a · b','|∣a∣∣b∣cos θ'],['|∣a × b∣','|∣a∣∣b∣sin θ']]},
  {title:'Vector Truths', icon:'🧭', type:'swipe', cards:['T|Perpendicular vectors have zero dot product','T|Parallel vectors have zero cross product','F|Cross product is commutative|a × b = −(b × a)','T|A unit vector has magnitude 1']}
]);
add(12, 11, 'Three Dimensional Geometry', [
  {title:'3-D Lines', icon:'🧊', type:'pairs', pairs:[['|Direction cosines','|l² + m² + n² = 1'],['|Skew lines','|Neither parallel nor intersecting'],['|Angle between lines','|cos θ = ∣l₁l₂ + m₁m₂ + n₁n₂∣'],['|Line through a, along b','|r = a + λb']]}
]);
add(12, 12, 'Linear Programming', [
  {title:'LPP Words', icon:'📊', type:'pairs', pairs:[['|Objective function','|Z = ax + by to optimise'],['|Constraints','|Linear inequalities'],['|Feasible region','|Points satisfying all constraints'],['|Corner point method','|Check Z at vertices'],['|Non-negative constraints','|x ≥ 0, y ≥ 0']]}
]);
add(12, 13, 'Probability', [
  {title:'Probability Rules', icon:'🎲', type:'pairs', pairs:[['|Conditional P(A∣B)','|P(A ∩ B) / P(B)'],['|Independent events','|P(A ∩ B) = P(A)P(B)'],['|Bayes’ theorem','|Reverse conditional probability'],['|Mean of a random variable','|Σ x P(x)'],['|Total probability','|Σ P(Eᵢ)P(A∣Eᵢ)']]}
]);
})();
