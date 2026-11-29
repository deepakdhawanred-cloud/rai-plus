/* PRIMARY EXTRA — second games for Nursery–Class 5 topics */
(function(){
const {pie} = QR;
const mo = (cls, subject, chapter, game) => QR.more(cls, subject, chapter, [game]);
const N = -2, L = -1, U = 0;

mo(N, 'EVS', 'Colours', {title:'Odd Colour', icon:'🎯', type:'odd', prompt:'Which colour is different?', rounds:[['🍎|Red','🍓|Red','*🍌|Yellow','🍅|Red','The banana is yellow'],['🐸|Green','*🐳|Blue','🍃|Green','🥦|Green','The whale is blue'],['*🍇|Purple','🍋|Yellow','🌻|Yellow','🐤|Yellow','Grapes are purple']]});
mo(N, 'EVS', 'My Body', {title:'Body Parts', icon:'🖐️', type:'odd', prompt:'Find the body part', rounds:[['*👂|Ear','⚽|Ball','🍎|Apple','🚗|Car','The ear is a body part'],['🧸|Teddy','*✋|Hand','🎈|Balloon','📕|Book','The hand is a body part'],['🍌|Banana','🪁|Kite','*👃|Nose','🐟|Fish','The nose is a body part']]});
mo(L, 'Maths', 'Shapes Around Us', {title:'Odd Shape', icon:'🎯', type:'odd', prompt:'Which shape is different?', rounds:[['🍪|Circle','🪙|Circle','*🎲|Square','🕐|Circle','The dice is a square'],['🍕|Triangle','*🚪|Rectangle','⛰️|Triangle','🔺|Triangle','The door is a rectangle']]});
mo(L, 'EVS', 'Transport', {title:'Odd Vehicle', icon:'🎯', type:'odd', prompt:'Which one is different?', rounds:[['🚗|Car','🚌|Bus','*✈️|Aeroplane','🚲|Bicycle','The aeroplane flies in the air'],['🚢|Ship','⛵|Boat','*🚂|Train','🛶|Canoe','The train runs on land']]});
mo(U, 'English', 'Rhyming Words', {title:'Odd Rhyme', icon:'🎯', type:'odd', prompt:'Which word does not rhyme?', rounds:[['|cat','|hat','|bat','*|dog','dog does not rhyme with cat'],['|sun','|fun','*|pen','|bun','pen does not rhyme with sun'],['|cake','*|kite','|lake','|make','kite does not rhyme with cake']]});
mo(U, 'English', 'Opposites', {title:'Big or Small?', icon:'🐘', type:'bins', prompt:'Big or small?', bins:['b|🐘|Big','s|🐭|Small'], items:['b|🐘|Elephant','b|🐋|Whale','b|🏔️|Mountain','s|🐜|Ant','s|🐭|Mouse','s|🫘|Bean']});
mo(U, 'EVS', 'People Who Help Us', {title:'Helper Tools', icon:'🧰', type:'pairs', prompt:'Match the helper and the tool', pairs:[['👩‍⚕️|Doctor','🩺|Stethoscope'],['🧑‍🍳|Cook','🍳|Pan'],['🧑‍🌾|Farmer','🚜|Tractor'],['💇|Barber','✂️|Scissors'],['🧑‍🏫|Teacher','📚|Books']]});
mo(U, 'EVS', 'Good Habits', {title:'Clean Me Up', icon:'🧼', type:'pairs', prompt:'What do we use?', pairs:[['🦷|Teeth','🪥|Toothbrush'],['🖐️|Hands','🧼|Soap'],['💇|Hair','🪮|Comb'],['🛁|Body','🚿|Bath'],['💅|Nails','✂️|Nail cutter']]});
mo(1, 'English', 'One and Many', {title:'One or Many?', icon:'🔢', type:'bins', prompt:'One thing or many?', bins:['o|1️⃣|One','m|🔢|Many'], items:['o||a book','o||an apple','o||a chair','m||books','m||apples','m||chairs']});
mo(1, 'Hindi', 'उल्टे शब्द', {title:'उल्टे शब्द भरो', icon:'🧩', type:'gaps', lines:['अंदर का उल्टा [बाहर]','आगे का उल्टा [पीछे]','सुबह का उल्टा [शाम]'], extra:['ऊपर']});
mo(1, 'EVS', 'Food We Eat', {title:'Healthy or Junk?', icon:'🥗', type:'bins', prompt:'Healthy food or junk food?', bins:['h|🥗|Healthy','j|🍟|Junk'], items:['h|🍎|Apple','h|🥛|Milk','h|🥗|Salad','h|🍚|Dal-rice','j|🍟|Chips','j|🍭|Candy','j|🥤|Cold drink']});
mo(1, 'EVS', 'Safety', {title:'Traffic Lights', icon:'🚦', type:'pairs', prompt:'What does the light mean?', pairs:[['🔴|Red','|Stop'],['🟡|Yellow','|Get ready'],['🟢|Green','|Go'],['🦓|Zebra crossing','|Cross here']]});
mo(2, 'Maths', 'Measurement', {title:'Longer or Heavier?', icon:'⚖️', type:'bins', prompt:'Which unit?', bins:['l|📏|Measure length','w|⚖️|Measure weight'], items:['l||Height of a tree','l||Length of a rope','l||Width of a table','w||A bag of potatoes','w||A watermelon','w||Your school bag']});
mo(2, 'EVS', 'Houses and Shelters', {title:'Animal Homes', icon:'🏠', type:'pairs', pairs:[['🐦|Bird','🪺|Nest'],['🐝|Bee','|Hive'],['🐇|Rabbit','|Burrow'],['🕷️|Spider','🕸️|Web'],['🐄|Cow','|Shed']]});
mo(2, 'EVS', 'Festivals of India', {title:'National Days', icon:'🇮🇳', type:'pairs', pairs:[['|Republic Day','|26 January'],['|Independence Day','|15 August'],['|Gandhi Jayanti','|2 October'],['|Children’s Day','|14 November'],['|Teachers’ Day','|5 September']]});
mo(3, 'English', 'Same and Opposite', {title:'Opposites', icon:'↔️', type:'pairs', pairs:[['|thick','|thin'],['|early','|late'],['|heavy','|light'],['|loud','|quiet'],['|sharp','|blunt'],['|wet','|dry']]});
mo(3, 'Maths', 'Halves and Quarters', {title:'Half or Not?', icon:'🍕', type:'bins', showNames:false, bins:['h||Half shaded','n||Not half'],
  items:[{html:pie(1,2),n:'1/2',bin:'h'},{html:pie(2,4),n:'2/4',bin:'h'},{html:pie(3,6),n:'3/6',bin:'h'},{html:pie(1,4),n:'1/4',bin:'n'},{html:pie(3,4),n:'3/4',bin:'n'},{html:pie(1,3),n:'1/3',bin:'n'}]});
mo(4, 'English', 'Homophones', {title:'Pick the Word', icon:'🧩', type:'gaps', lines:['I can [see] the sea.','She will [write] the right answer.','The dog wagged its [tail].','I [hear] music here.'], extra:['sea','tale']});
mo(4, 'Hindi', 'मुहावरे (सरल)', {title:'मुहावरा पूरा करो', icon:'🧩', type:'gaps', lines:['आँख का [तारा]','नौ दो [ग्यारह] होना','मुँह में [पानी] आना'], extra:['दस','दूध']});
mo(4, 'Maths', 'Perimeter and Area', {title:'Area or Perimeter?', icon:'📏', type:'bins', bins:['p|📏|Perimeter','a|⬛|Area'], items:['p||Fence around a park','p||Border around a photo','a||Carpet for a room','a||Paint for a wall']});
mo(4, 'EVS', 'Birds', {title:'Bird Truths', icon:'🐦', type:'swipe', cards:['T|Birds have feathers','T|Birds lay eggs','F|All birds can fly|Ostriches and penguins can’t','T|The peacock is India’s national bird']});
mo(4, 'EVS', 'Water and Its Uses', {title:'Uses of Water', icon:'💧', type:'pairs', pairs:[['🥤|Drinking','|Keeps us alive'],['🌾|Farming','|Waters crops'],['🧺|Washing','|Cleans clothes'],['🍲|Cooking','|Makes food'],['🏭|Factories','|Makes goods']]});
mo(5, 'Maths', 'Area, Perimeter and Volume', {title:'Calculate', icon:'🧮', type:'gaps', lines:['Square side 6 cm: area [36] sq cm','Rectangle 5 cm × 2 cm: perimeter [14] cm','Cube side 2 cm: volume [8] cubic cm'], extra:['24','10']});
mo(5, 'EVS', 'Super Senses of Animals', {title:'Sense Truths', icon:'👃', type:'swipe', cards:['T|Dogs can smell much better than humans','T|Bats use sound to find their way','F|Owls see best in bright daylight|They see best at night','T|Ants leave smell trails for others to follow']});
mo(5, 'EVS', 'Solids, Liquids and Gases', {title:'Matter Truths', icon:'💧', type:'swipe', cards:['T|Ice melts into water','T|Water boils to form steam','F|A liquid has a fixed shape|It takes the shape of its container','T|Air fills a balloon']});
mo(5, 'EVS', 'Safety and Disasters', {title:'Disaster Truths', icon:'🚨', type:'swipe', cards:['T|During an earthquake, hide under a strong table','F|Use the lift during a fire|Use the stairs','T|Keep a first-aid kit at home','T|Stay away from electric poles in a storm']});
/* third games for the smallest topics */
mo(N, 'English', 'ABC Order', {title:'Letter Match', icon:'🔤', type:'pairs', prompt:'Match the same letters', pairs:[['|A','🅰️|A'],['|B','🅱️|B'],['|O','⭕|O'],['|M','Ⓜ️|M']]});
mo(N, 'Maths', 'Shapes', {title:'Shape Hunt', icon:'🔍', type:'platter', serve:'Done', tags:{c:'Circle', t:'Triangle'},
  items:['🍪|Cookie|c','🕐|Clock|c','🍩|Doughnut|c','🪙|Coin|c','🍕|Pizza slice|t','⛰️|Mountain|t','🔺|Triangle|t','📐|Set square|t'],
  perRound:8, perRoundRight:4, rounds:['c|⚪|Round things|Put all the round things on the plate|Circles are round!']});
mo(N, 'EVS', 'Colours', {title:'Colour Match', icon:'🎨', type:'pairs', prompt:'Match the same colour', pairs:[['🔴|Red','🍎|Apple'],['🟡|Yellow','🍌|Banana'],['🟢|Green','🍃|Leaf'],['🔵|Blue','💧|Water'],['🟠|Orange','🥕|Carrot']]});
mo(L, 'Maths', 'Shapes Around Us', {title:'Shape Names', icon:'🔷', type:'pairs', prompt:'Match the shape and its name', pairs:[['⚪|','|Circle'],['🟥|','|Square'],['🔺|','|Triangle'],['▭|','|Rectangle'],['⭐|','|Star']]});
mo(L, 'EVS', 'Transport', {title:'Where Does It Go?', icon:'🚦', type:'pairs', prompt:'Match the vehicle and its path', pairs:[['🚂|Train','🛤️|Railway track'],['✈️|Aeroplane','☁️|Sky'],['🚢|Ship','🌊|Sea'],['🚗|Car','🛣️|Road']]});
mo(1, 'Maths', 'Shapes and Patterns', {title:'Shape Names', icon:'🔷', type:'pairs', prompt:'Match the object and its shape', pairs:[['⚽|Ball','|Sphere'],['🎲|Dice','|Cube'],['🥫|Tin can','|Cylinder'],['🍦|Ice-cream cone','|Cone'],['📦|Box','|Cuboid']]});
mo(2, 'English', 'Months and Seasons', {title:'Which Month?', icon:'📅', type:'gaps', lines:['The first month is [January].','The last month is [December].','Independence Day is in [August].','Christmas is in [December].'], extra:['May','June']});
})();
