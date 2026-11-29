/* PRE-PRIMARY & PRIMARY — Nursery (-2), LKG (-1), UKG (0), Classes 1–5
   Subjects: English, Hindi, Maths, EVS. Organised by core topic (works with any primary textbook).
   Nursery–Class 2 games are read aloud automatically. */
(function(){
const {pie, ang} = QR;
const add = (cls, subject, icon, chapter, games) => QR.add({cls, subject, icon, chapter, games});
const N = -2, L = -1, U = 0;
const EN = 'English', HI = 'Hindi', MA = 'Maths', EV = 'EVS';
const many = (e, n) => Array(n).fill(e).join('');

/* ======================= NURSERY ======================= */
add(N, EN, '🔤', 'Letters A–M', [
  {title:'A to F', icon:'🍎', type:'pairs', prompt:'Match the letter to the picture', pairs:[['|A','🍎|Apple'],['|B','⚽|Ball'],['|C','🐈|Cat'],['|D','🐕|Dog'],['|E','🐘|Elephant'],['|F','🐟|Fish']]},
  {title:'G to M', icon:'🍇', type:'pairs', prompt:'Match the letter to the picture', pairs:[['|G','🍇|Grapes'],['|H','🎩|Hat'],['|I','🍦|Ice cream'],['|K','🪁|Kite'],['|L','🦁|Lion'],['|M','🐒|Monkey']]}
]);
add(N, EN, '🔡', 'Letters N–Z', [
  {title:'N to S', icon:'🌈', type:'pairs', prompt:'Match the letter to the picture', pairs:[['|N','🪺|Nest'],['|O','🍊|Orange'],['|P','🦜|Parrot'],['|Q','👑|Queen'],['|R','🌈|Rainbow'],['|S','☀️|Sun']]},
  {title:'T to Z', icon:'🦓', type:'pairs', prompt:'Match the letter to the picture', pairs:[['|T','🐯|Tiger'],['|U','☂️|Umbrella'],['|V','🚐|Van'],['|W','⌚|Watch'],['|Y','🪀|Yo-yo'],['|Z','🦓|Zebra']]}
]);
add(N, EN, '🔠', 'ABC Order', [
  {title:'A B C D E', icon:'🔠', type:'sequence', prompt:'Put the letters in order', items:['|A','|B','|C','|D','|E']},
  {title:'Find the Letter', icon:'🎯', type:'odd', prompt:'Which one is different?', rounds:[['|A','|A','*|B','|A','B is different'],['|M','*|W','|M','|M','W is different'],['|C','|C','|C','*|O','O is different']]}
]);
add(N, HI, '🅰️', 'स्वर (अ से औ)', [
  {title:'अ से ऊ', icon:'🥭', type:'pairs', prompt:'अक्षर और चित्र मिलाओ', pairs:[['|अ','🍍|अनानास'],['|आ','🥭|आम'],['|इ','🌈|इंद्रधनुष'],['|ई','🧱|ईंट'],['|उ','🦉|उल्लू'],['|ऊ','🐪|ऊँट']]},
  {title:'ए से औ', icon:'👓', type:'pairs', prompt:'अक्षर और चित्र मिलाओ', pairs:[['|ए','🦶|एड़ी'],['|ऐ','👓|ऐनक'],['|ओ','🧊|ओला'],['|औ','👩|औरत']]}
]);
add(N, HI, '🔠', 'व्यंजन (क से झ)', [
  {title:'क से घ', icon:'🕊️', type:'pairs', prompt:'अक्षर और चित्र मिलाओ', pairs:[['|क','🕊️|कबूतर'],['|ख','🐰|खरगोश'],['|ग','🐄|गाय'],['|घ','🏠|घर']]},
  {title:'च से झ', icon:'☂️', type:'pairs', prompt:'अक्षर और चित्र मिलाओ', pairs:[['|च','🥄|चम्मच'],['|छ','☂️|छाता'],['|ज','🚢|जहाज़'],['|झ','🚩|झंडा']]}
]);
add(N, MA, '🔢', 'Numbers 1 to 5', [
  {title:'Count and Match', icon:'🍎', type:'pairs', prompt:'Count and match', pairs:[[many('🍎',1)+'|','|1'],[many('🍌',2)+'|','|2'],[many('⭐',3)+'|','|3'],[many('🐟',4)+'|','|4'],[many('🎈',5)+'|','|5']]},
  {title:'1 2 3 4 5', icon:'🔢', type:'sequence', prompt:'Put the numbers in order', items:['|1','|2','|3','|4','|5']}
]);
add(N, MA, '🔺', 'Shapes', [
  {title:'Circle, Square or Triangle?', icon:'🔺', type:'bins', bins:['c|⚪|Circle','s|🟥|Square','t|🔺|Triangle'],
    items:['c|🍪|Cookie','c|🕐|Clock','c|🍩|Doughnut','s|🟦|Blue square','s|🎲|Dice','t|🍕|Pizza slice','t|⛰️|Mountain','t|🔺|Red triangle']},
  {title:'Odd Shape', icon:'🎯', type:'odd', prompt:'Which shape is different?', rounds:[['⚪|Circle','🔴|Circle','*🔺|Triangle','🟠|Circle','The triangle is different'],['🟥|Square','🟦|Square','*⚪|Circle','🟩|Square','The circle is different']]}
]);
add(N, EV, '🎨', 'Colours', [
  {title:'Colour Plate', icon:'🎨', type:'platter', serve:'Done',
    tags:{red:'Red', yellow:'Yellow', green:'Green', blue:'Blue'},
    items:['🍎|Apple|red','🍓|Strawberry|red','🍅|Tomato|red','🚒|Fire engine|red','🍌|Banana|yellow','🌻|Sunflower|yellow','🐤|Chick|yellow','🍋|Lemon|yellow','🥦|Broccoli|green','🐸|Frog|green','🍃|Leaf|green','🥒|Cucumber|green','🐳|Whale|blue','💧|Water drop|blue','🫐|Blueberries|blue','🧢|Blue cap|blue'],
    perRound:8, perRoundRight:4,
    rounds:['red|🔴|Red things|Put all the red things on the plate|Red like an apple!','yellow|🟡|Yellow things|Put all the yellow things on the plate|Yellow like a banana!','green|🟢|Green things|Put all the green things on the plate|Green like a leaf!','blue|🔵|Blue things|Put all the blue things on the plate|Blue like water!']}
]);
add(N, EV, '🐄', 'Animals and Their Sounds', [
  {title:'Who Says It?', icon:'🐄', type:'pairs', prompt:'Match the animal and its sound', pairs:[['🐄|Cow','|Moo'],['🐕|Dog','|Woof woof'],['🐈|Cat','|Meow'],['🦆|Duck','|Quack'],['🐓|Rooster','|Cock-a-doodle-doo'],['🦁|Lion','|Roar']]},
  {title:'Find the Animal', icon:'🎯', type:'odd', prompt:'Which one is not an animal?', rounds:[['🐄|Cow','🐕|Dog','*🚗|Car','🐈|Cat','A car is not an animal'],['🐘|Elephant','*🍎|Apple','🐒|Monkey','🦁|Lion','An apple is a fruit'],['🐟|Fish','🦆|Duck','🐸|Frog','*⚽|Ball','A ball is a toy']]}
]);
add(N, EV, '👀', 'My Body', [
  {title:'What Do They Do?', icon:'👀', type:'pairs', prompt:'Match the body part', pairs:[['👀|Eyes','|See'],['👂|Ears','|Hear'],['👃|Nose','|Smell'],['👅|Tongue','|Taste'],['✋|Hands','|Touch']]}
]);

/* ======================= LKG ======================= */
add(L, EN, '🔡', 'Capital and Small Letters', [
  {title:'Big and Small A–F', icon:'🔡', type:'pairs', prompt:'Match big and small letters', pairs:[['|A','|a'],['|B','|b'],['|D','|d'],['|E','|e'],['|G','|g'],['|H','|h']]},
  {title:'Big and Small Q–Z', icon:'🔡', type:'pairs', prompt:'Match big and small letters', pairs:[['|Q','|q'],['|R','|r'],['|N','|n'],['|T','|t'],['|Y','|y'],['|L','|l']]}
]);
add(L, EN, '🅰️', 'Vowels and Sounds', [
  {title:'Vowel or Not?', icon:'🅰️', type:'bins', prompt:'Is it a vowel?', bins:['v|🅰️|Vowel|a e i o u','c|🔤|Consonant'],
    items:['v||a','v||e','v||i','v||o','v||u','c||b','c||m','c||s','c||t']},
  {title:'Starts With…', icon:'🔊', type:'bins', prompt:'Which sound does it start with?', bins:['b|🅱️|b','c|©️|c','s|Ⓜ️|s'],
    items:['b|⚽|Ball','b|🍌|Banana','b|🐻|Bear','c|🐈|Cat','c|🥕|Carrot','c|🚗|Car','s|☀️|Sun','s|⭐|Star','s|🐍|Snake']}
]);
add(L, HI, '🔠', 'व्यंजन (ट से म)', [
  {title:'ट से न', icon:'🍅', type:'pairs', prompt:'अक्षर और चित्र मिलाओ', pairs:[['|ट','🍅|टमाटर'],['|ड','🥁|डमरू'],['|त','🦋|तितली'],['|ध','🏹|धनुष'],['|न','🚰|नल'],['|द','🦷|दाँत']]},
  {title:'प से म', icon:'🪁', type:'pairs', prompt:'अक्षर और चित्र मिलाओ', pairs:[['|प','🪁|पतंग'],['|फ','🌸|फूल'],['|ब','🦆|बत्तख'],['|भ','🐻|भालू'],['|म','🐟|मछली']]}
]);
add(L, HI, '🔡', 'व्यंजन (य से ह)', [
  {title:'य से ह', icon:'🐘', type:'pairs', prompt:'अक्षर और चित्र मिलाओ', pairs:[['|र','🚂|रेल'],['|ल','🪵|लकड़ी'],['|व','🌳|वृक्ष'],['|श','🦁|शेर'],['|स','🍎|सेब'],['|ह','🐘|हाथी']]},
  {title:'स्वर क्रम', icon:'🔢', type:'sequence', prompt:'स्वर क्रम से लगाओ', items:['|अ','|आ','|इ','|ई','|उ','|ऊ']}
]);
add(L, MA, '🔢', 'Numbers 1 to 10', [
  {title:'Count to 10', icon:'🐞', type:'pairs', prompt:'Count and match', pairs:[[many('🐞',6)+'|','|6'],[many('🌸',7)+'|','|7'],[many('🍬',8)+'|','|8'],[many('🐥',9)+'|','|9'],[many('⚽',10)+'|','|10'],[many('🍎',3)+'|','|3']]},
  {title:'6 to 10', icon:'🔢', type:'sequence', prompt:'Put the numbers in order', items:['|6','|7','|8','|9','|10']},
  {title:'Which Is More?', icon:'⚖️', type:'odd', prompt:'Tap the group with MORE', rounds:[['🍎|1','🍎🍎|2','*🍎🍎🍎🍎🍎|5','🍎🍎🍎|3','Five is the most'],['*⭐⭐⭐⭐|4','⭐|1','⭐⭐|2','⭐⭐⭐|3','Four is the most']]}
]);
add(L, MA, '🟦', 'Shapes Around Us', [
  {title:'Shape Sorter', icon:'🟦', type:'bins', prompt:'Which shape is it?', bins:['c|⚪|Circle','s|🟥|Square','t|🔺|Triangle','r|▭|Rectangle'],
    items:['c|🍪|Cookie','c|🪙|Coin','s|🎲|Dice','s|🖼️|Photo frame','t|🍕|Pizza slice','t|📐|Set square','r|🚪|Door','r|📱|Phone']}
]);
add(L, EV, '🍎', 'Fruits and Vegetables', [
  {title:'Fruit or Vegetable?', icon:'🍎', type:'bins', prompt:'Is it a fruit or a vegetable?', bins:['f|🍎|Fruit','v|🥕|Vegetable'],
    items:['f|🍌|Banana','f|🍇|Grapes','f|🥭|Mango','f|🍉|Watermelon','v|🥕|Carrot','v|🥔|Potato','v|🧅|Onion','v|🥦|Broccoli']},
  {title:'Fruit Basket', icon:'🧺', type:'platter', serve:'Done', tags:{f:'Fruit', v:'Vegetable'},
    items:['🍎|Apple|f','🍌|Banana|f','🍇|Grapes|f','🍓|Strawberry|f','🍍|Pineapple|f','🥕|Carrot|v','🥔|Potato|v','🧅|Onion|v','🥬|Spinach|v','🌽|Corn|v'],
    perRound:8, perRoundRight:4, rounds:['f|🧺|Fruit basket|Put only the fruits in the basket|Fruits are sweet and healthy!']}
]);
add(L, EV, '🐾', 'Animals Around Us', [
  {title:'Pet, Farm or Wild?', icon:'🐾', type:'bins', prompt:'Where does it live?', bins:['p|🏠|Pet','f|🚜|Farm','w|🌳|Wild'],
    items:['p|🐕|Dog','p|🐈|Cat','p|🐠|Goldfish','f|🐄|Cow','f|🐐|Goat','f|🐓|Hen','w|🦁|Lion','w|🐯|Tiger','w|🐘|Elephant']},
  {title:'Animal Homes', icon:'🏠', type:'pairs', prompt:'Match the animal to its home', pairs:[['🐦|Bird','🪺|Nest'],['🐝|Bee','🍯|Hive'],['🐎|Horse','|Stable'],['🦁|Lion','|Den'],['🐕|Dog','|Kennel']]}
]);
add(L, EV, '🚗', 'Transport', [
  {title:'Land, Water or Air?', icon:'🚗', type:'bins', prompt:'Where does it go?', bins:['l|🛣️|Land','w|🌊|Water','a|☁️|Air'],
    items:['l|🚗|Car','l|🚌|Bus','l|🚲|Bicycle','l|🚂|Train','w|🚢|Ship','w|⛵|Sailboat','a|✈️|Aeroplane','a|🚁|Helicopter']}
]);

/* ======================= UKG ======================= */
add(U, EN, '🐈', 'Three-Letter Words', [
  {title:'Read and Match', icon:'🐈', type:'pairs', prompt:'Read the word and find the picture', pairs:[['|cat','🐈|'],['|dog','🐕|'],['|sun','☀️|'],['|hat','🎩|'],['|bus','🚌|'],['|pen','🖊️|']]},
  {title:'More Words', icon:'🐷', type:'pairs', prompt:'Read the word and find the picture', pairs:[['|pig','🐷|'],['|cup','☕|'],['|bat','🦇|'],['|fox','🦊|'],['|egg','🥚|'],['|bed','🛏️|']]}
]);
add(U, EN, '🎵', 'Rhyming Words', [
  {title:'Rhyme Time', icon:'🎵', type:'pairs', prompt:'Match the words that rhyme', pairs:[['|cat','|hat'],['|sun','|bun'],['|dog','|log'],['|cake','|lake'],['|star','|car'],['|bee','|tree']]}
]);
add(U, EN, '↔️', 'Opposites', [
  {title:'Opposite Pictures', icon:'↔️', type:'pairs', prompt:'Match the opposites', pairs:[['☀️|Hot','❄️|Cold'],['⬆️|Up','⬇️|Down'],['😀|Happy','😢|Sad'],['🌞|Day','🌙|Night'],['🐘|Big','🐭|Small'],['🔛|On','📴|Off']]}
]);
add(U, HI, '🔤', 'मात्राएँ', [
  {title:'आ की मात्रा (ा)', icon:'🔤', type:'pairs', prompt:'शब्द और चित्र मिलाओ', pairs:[['|आम','🥭|'],['|नाक','👃|'],['|ताला','🔒|'],['|गाय','🐄|'],['|माला','📿|'],['|राजा','🤴|']]},
  {title:'इ और ई की मात्रा', icon:'🔤', type:'pairs', prompt:'शब्द और चित्र मिलाओ', pairs:[['|किताब','📕|'],['|तितली','🦋|'],['|मछली','🐟|'],['|चिड़िया','🐦|'],['|बिल्ली','🐈|'],['|पानी','💧|']]}
]);
add(U, HI, '📖', 'बिना मात्रा के शब्द', [
  {title:'दो अक्षर के शब्द', icon:'📖', type:'pairs', prompt:'शब्द और चित्र मिलाओ', pairs:[['|घर','🏠|'],['|जल','💧|'],['|फल','🍎|'],['|नल','🚰|'],['|कप','☕|'],['|बस','🚌|']]},
  {title:'तीन अक्षर के शब्द', icon:'📖', type:'pairs', prompt:'शब्द और चित्र मिलाओ', pairs:[['|कमल','🪷|'],['|बतख','🦆|'],['|मटर','🫛|'],['|कलम','🖊️|'],['|सड़क','🛣️|'],['|महल','🏰|']]}
]);
add(U, MA, '🔢', 'Numbers 1 to 20', [
  {title:'11 to 15', icon:'🔢', type:'sequence', prompt:'Put the numbers in order', items:['|11','|12','|13','|14','|15']},
  {title:'16 to 20', icon:'🔢', type:'sequence', prompt:'Put the numbers in order', items:['|16','|17','|18','|19','|20']},
  {title:'Before and After', icon:'⬅️', type:'gaps', lines:['5, [6], 7','9, 10, [11]','[14], 15, 16','18, [19], 20'], extra:['12','8']}
]);
add(U, MA, '➕', 'Adding with Pictures', [
  {title:'Picture Sums', icon:'➕', type:'pairs', prompt:'Add and match', pairs:[['🍎🍎 + 🍎|','|3'],['⭐ + ⭐⭐⭐|','|4'],['🎈🎈🎈🎈 + 🎈🎈🎈|','|7'],['🐟🐟🐟 + 🐟🐟|','|5'],['🌸 + 🌸|','|2'],['🍬🍬🍬 + 🍬🍬🍬|','|6']]},
  {title:'Take Away', icon:'➖', type:'pairs', prompt:'Take away and match', pairs:[['|5 − 2','|3'],['|4 − 0','|4'],['|6 − 4','|2'],['|3 − 3','|0'],['|7 − 2','|5'],['|2 − 1','|1']]}
]);
add(U, EV, '☀️', 'Seasons and Weather', [
  {title:'Season Match', icon:'☀️', type:'pairs', prompt:'What do we use in each season?', pairs:[['☀️|Summer','🍦|Ice cream'],['❄️|Winter','🧥|Sweater'],['🌧️|Rainy season','☂️|Umbrella']]},
  {title:'Hot or Cold?', icon:'🌡️', type:'bins', prompt:'Hot or cold?', bins:['h|🔥|Hot','c|🧊|Cold'],
    items:['h|☕|Tea','h|☀️|Sun','h|🔥|Fire','h|🍲|Soup','c|🍦|Ice cream','c|🧊|Ice','c|⛄|Snowman','c|🥶|Winter wind']}
]);
add(U, EV, '👩‍⚕️', 'People Who Help Us', [
  {title:'Helpers', icon:'👩‍⚕️', type:'pairs', prompt:'Who helps us how?', pairs:[['👩‍⚕️|Doctor','🏥|Treats sick people'],['👮|Police officer','🛡️|Keeps us safe'],['🧑‍🌾|Farmer','🌾|Grows food'],['🧑‍🚒|Firefighter','🔥|Puts out fires'],['🧑‍🏫|Teacher','🏫|Teaches us'],['📮|Postman','✉️|Brings letters']]}
]);
add(U, EV, '🪥', 'Good Habits', [
  {title:'Good or Bad Habit?', icon:'🪥', type:'bins', prompt:'Is it a good habit?', bins:['g|😀|Good habit','b|🙁|Bad habit'],
    items:['g|🪥|Brush teeth','g|🧼|Wash hands','g|🗑️|Throw litter in the bin','g|😴|Sleep early','b|🍬|Eat too many sweets','b|📱|Phone all day','b|🤧|Sneeze without a hanky']}
]);

/* ======================= CLASS 1 ======================= */
add(1, EN, '🔤', 'Phonics and Words', [
  {title:'Word Families', icon:'🔤', type:'bins', prompt:'Which family does the word belong to?', bins:['at|🐈|-at','en|🖊️|-en','op|🔝|-op'],
    items:['at||bat','at||mat','at||rat','en||hen','en||ten','en||men','op||top','op||mop','op||hop']},
  {title:'Picture Words', icon:'🖼️', type:'pairs', prompt:'Read and match', pairs:[['|fish','🐟|'],['|frog','🐸|'],['|ship','🚢|'],['|tree','🌳|'],['|duck','🦆|'],['|milk','🥛|']]}
]);
add(1, EN, '1️⃣', 'One and Many', [
  {title:'One or Many?', icon:'1️⃣', type:'pairs', prompt:'Match one and many', pairs:[['|cat','|cats'],['|box','|boxes'],['|bus','|buses'],['|man','|men'],['|child','|children'],['|tooth','|teeth']]}
]);
add(1, EN, '📅', 'Days of the Week', [
  {title:'Week Order', icon:'📅', type:'sequence', prompt:'Put the days in order', items:['|Monday','|Tuesday','|Wednesday','|Thursday','|Friday','|Saturday','|Sunday']},
  {title:'A or An?', icon:'🅰️', type:'bins', prompt:'Use “a” or “an”?', bins:['a|🅰️|a','an|🆎|an'],
    items:['a|⚽|ball','a|🐕|dog','a|🍌|banana','an|🍎|apple','an|🥚|egg','an|🐜|ant','an|🦉|owl']}
]);
add(1, HI, '🔤', 'मात्राएँ पहचानो', [
  {title:'कौन-सी मात्रा?', icon:'🔤', type:'bins', prompt:'मात्रा पहचानो', bins:['aa|ा|आ (ा)','i|ि|इ (ि)','ee|ी|ई (ी)','u|ु|उ (ु)'],
    items:['aa||नाव','aa||काम','i||दिन','i||दिल','ee||चील','ee||तीर','u||पुल','u||गुड़']},
  {title:'मात्रा वाले शब्द', icon:'🖼️', type:'pairs', prompt:'शब्द और चित्र मिलाओ', pairs:[['|मोर','🦚|'],['|गेंद','⚽|'],['|ऊन','🧶|'],['|सूरज','☀️|'],['|पेड़','🌳|'],['|जूता','👟|']]}
]);
add(1, HI, '🔢', 'गिनती (1–10)', [
  {title:'अंक और नाम', icon:'🔢', type:'pairs', prompt:'अंक और नाम मिलाओ', pairs:[['|1','|एक'],['|2','|दो'],['|3','|तीन'],['|4','|चार'],['|5','|पाँच'],['|6','|छह']]},
  {title:'सात से दस', icon:'🔢', type:'pairs', prompt:'अंक और नाम मिलाओ', pairs:[['|7','|सात'],['|8','|आठ'],['|9','|नौ'],['|10','|दस']]}
]);
add(1, HI, '↔️', 'उल्टे शब्द', [
  {title:'उल्टे शब्द', icon:'↔️', type:'pairs', prompt:'उल्टे शब्द मिलाओ', pairs:[['☀️|दिन','🌙|रात'],['🐘|बड़ा','🐭|छोटा'],['🔥|गरम','❄️|ठंडा'],['⬆️|ऊपर','⬇️|नीचे'],['😀|खुश','😢|दुखी']]}
]);
add(1, MA, '🔟', 'Numbers up to 100', [
  {title:'Tens and Ones', icon:'🔟', type:'pairs', prompt:'Match the number', pairs:[['|2 tens 3 ones','|23'],['|4 tens 0 ones','|40'],['|1 ten 7 ones','|17'],['|6 tens 5 ones','|65'],['|9 tens 9 ones','|99']]},
  {title:'Counting by 10s', icon:'🪜', type:'sequence', prompt:'Count in tens', items:['|10','|20','|30','|40','|50','|60']}
]);
add(1, MA, '➕', 'Addition and Subtraction', [
  {title:'Add It', icon:'➕', type:'pairs', prompt:'Find the answer', pairs:[['|3 + 4','|7'],['|5 + 5','|10'],['|6 + 2','|8'],['|9 + 0','|9'],['|8 + 3','|11']]},
  {title:'Take Away', icon:'➖', type:'pairs', prompt:'Find the answer', pairs:[['|9 − 4','|5'],['|10 − 3','|7'],['|8 − 8','|0'],['|7 − 1','|6'],['|12 − 2','|10']]}
]);
add(1, MA, '🧊', 'Shapes and Patterns', [
  {title:'Solid Shapes', icon:'🧊', type:'bins', prompt:'What shape is it like?', bins:['sp|⚽|Sphere','cu|🎲|Cube','cy|🥫|Cylinder','co|🍦|Cone'],
    items:['sp|⚽|Football','sp|🌍|Globe','cu|🎲|Dice','cu|🧊|Ice cube','cy|🥫|Tin can','cy|🕯️|Candle','co|🍦|Ice-cream cone','co|🥳|Party hat']},
  {title:'Growing Pattern', icon:'⭐', type:'sequence', prompt:'Make the pattern grow', items:['⭐|1 star','⭐⭐|2 stars','⭐⭐⭐|3 stars','⭐⭐⭐⭐|4 stars']}
]);
add(1, MA, '💰', 'Money and Time', [
  {title:'Coins and Notes', icon:'💰', type:'sequence', prompt:'Smallest → biggest', items:['|₹1','|₹2','|₹5','|₹10','|₹20','|₹50']},
  {title:'Morning or Night?', icon:'🌅', type:'bins', prompt:'When do we do it?', bins:['m|🌅|Morning','n|🌙|Night'],
    items:['m|🪥|Brush teeth and get ready','m|🏫|Go to school','m|🌄|Sunrise','n|🌙|Moon in the sky','n|😴|Go to sleep','n|⭐|Stars shine']}
]);
add(1, EV, '🍼', 'Animals and Their Young Ones', [
  {title:'Mother and Baby', icon:'🍼', type:'pairs', prompt:'Match the animal and its baby', pairs:[['🐄|Cow','|Calf'],['🐕|Dog','|Puppy'],['🐈|Cat','|Kitten'],['🐔|Hen','🐥|Chick'],['🐑|Sheep','|Lamb'],['🐴|Horse','|Foal']]},
  {title:'What Do They Eat?', icon:'🌿', type:'bins', prompt:'What does it eat?', bins:['p|🌿|Plants','m|🍖|Other animals'],
    items:['p|🐄|Cow','p|🐐|Goat','p|🐰|Rabbit','p|🐘|Elephant','m|🦁|Lion','m|🐯|Tiger','m|🦅|Eagle']}
]);
add(1, EV, '🥛', 'Food We Eat', [
  {title:'From Plants or Animals?', icon:'🥛', type:'bins', prompt:'Where does it come from?', bins:['p|🌱|Plants','a|🐄|Animals'],
    items:['p|🍎|Apple','p|🌾|Wheat','p|🥕|Carrot','p|🍚|Rice','a|🥛|Milk','a|🥚|Egg','a|🍯|Honey','a|🧀|Paneer']}
]);
add(1, EV, '🦺', 'Safety', [
  {title:'Safe or Unsafe?', icon:'🦺', type:'bins', prompt:'Is it safe?', bins:['s|✅|Safe','u|⚠️|Unsafe'],
    items:['s|🚦|Cross at the zebra crossing','s|🪖|Wear a helmet on a bike','s|🧑‍🏫|Tell an adult if hurt','u|🔌|Touch a plug with wet hands','u|🔥|Play with fire','u|🚗|Run on the road']}
]);

/* ======================= CLASS 2 ======================= */
add(2, EN, '🏷️', 'Naming and Doing Words', [
  {title:'Noun or Verb?', icon:'🏷️', type:'bins', prompt:'Naming word or doing word?', bins:['n|🏷️|Naming word','v|🏃|Doing word'],
    items:['n|🍎|apple','n|🏫|school','n|🐕|dog','n|👧|girl','v|🏃|run','v|🍽️|eat','v|💤|sleep','v|✍️|write']},
  {title:'Describing Words', icon:'🎨', type:'pairs', prompt:'Match the describing word', pairs:[['🐘|elephant','|big'],['🐭|mouse','|small'],['🍋|lemon','|sour'],['🍯|honey','|sweet'],['🧊|ice','|cold'],['🌹|rose','|red']]}
]);
add(2, EN, '🗓️', 'Months and Seasons', [
  {title:'Months in Order', icon:'🗓️', type:'sequence', prompt:'January to June', items:['|January','|February','|March','|April','|May','|June']},
  {title:'July to December', icon:'🗓️', type:'sequence', prompt:'July to December', items:['|July','|August','|September','|October','|November','|December']}
]);
add(2, EN, '↔️', 'Opposites and Plurals', [
  {title:'Opposites', icon:'↔️', type:'pairs', prompt:'Match the opposites', pairs:[['|fast','|slow'],['|full','|empty'],['|open','|close'],['|clean','|dirty'],['|old','|new'],['|push','|pull']]},
  {title:'Many Things', icon:'🔢', type:'pairs', prompt:'Match one and many', pairs:[['|baby','|babies'],['|leaf','|leaves'],['|mouse','|mice'],['|foot','|feet'],['|glass','|glasses'],['|sheep','|sheep (same)']]}
]);
add(2, HI, '🏷️', 'संज्ञा और लिंग', [
  {title:'लड़का या लड़की?', icon:'⚧️', type:'pairs', prompt:'पुल्लिंग और स्त्रीलिंग मिलाओ', pairs:[['|लड़का','|लड़की'],['|राजा','|रानी'],['|शेर','|शेरनी'],['|घोड़ा','|घोड़ी'],['|मोर','|मोरनी'],['|दादा','|दादी']]},
  {title:'नाम वाले शब्द', icon:'🏷️', type:'odd', prompt:'कौन-सा नाम नहीं है?', rounds:[['|गाय','|पेड़','*|दौड़ना','|किताब','“दौड़ना” काम है, नाम नहीं'],['|दिल्ली','*|खाना खाना','|गंगा','|सीता','“खाना खाना” काम है']]}
]);
add(2, HI, '🔢', 'वचन और गिनती', [
  {title:'एक और अनेक', icon:'🔢', type:'pairs', prompt:'एक और अनेक मिलाओ', pairs:[['|केला','|केले'],['|किताब','|किताबें'],['|चिड़िया','|चिड़ियाँ'],['|कमरा','|कमरे'],['|बहन','|बहनें']]},
  {title:'गिनती 11–20', icon:'🔢', type:'pairs', prompt:'अंक और नाम मिलाओ', pairs:[['|11','|ग्यारह'],['|12','|बारह'],['|15','|पंद्रह'],['|18','|अठारह'],['|20','|बीस']]}
]);
add(2, MA, '✖️', 'Tables of 2, 5 and 10', [
  {title:'Table Match', icon:'✖️', type:'pairs', prompt:'Find the answer', pairs:[['|2 × 3','|6'],['|5 × 4','|20'],['|10 × 7','|70'],['|2 × 8','|16'],['|5 × 5','|25'],['|10 × 3','|30']]},
  {title:'Skip Count by 5', icon:'🪜', type:'sequence', prompt:'Count in fives', items:['|5','|10','|15','|20','|25','|30']}
]);
add(2, MA, '🕐', 'Time and the Clock', [
  {title:'Read the Clock', icon:'🕐', type:'pairs', prompt:'What time is it?', pairs:[['🕐|','|1 o’clock'],['🕒|','|3 o’clock'],['🕕|','|6 o’clock'],['🕘|','|9 o’clock'],['🕛|','|12 o’clock']]},
  {title:'Time Words', icon:'⏰', type:'pairs', prompt:'Match', pairs:[['|1 week','|7 days'],['|1 day','|24 hours'],['|1 hour','|60 minutes'],['|1 year','|12 months']]}
]);
add(2, MA, '➕', 'Adding and Subtracting Bigger Numbers', [
  {title:'Two-Digit Sums', icon:'➕', type:'pairs', prompt:'Find the answer', pairs:[['|23 + 14','|37'],['|40 + 25','|65'],['|56 − 21','|35'],['|90 − 30','|60'],['|18 + 12','|30']]},
  {title:'Bigger or Smaller?', icon:'⚖️', type:'sequence', prompt:'Smallest → biggest', items:['|19','|38','|57','|75','|91']}
]);
add(2, MA, '📏', 'Measurement', [
  {title:'What Do We Use?', icon:'📏', type:'pairs', prompt:'Match what we measure with', pairs:[['📏|Length','|Scale / metre'],['⚖️|Weight','|Weighing balance'],['🥛|Water','|Litre jug'],['⏰|Time','|Clock'],['🌡️|Fever','|Thermometer']]}
]);
add(2, EV, '🏠', 'Houses and Shelters', [
  {title:'Where Do People Live?', icon:'🏠', type:'pairs', prompt:'Match the house', pairs:[['|Igloo','🧊|Ice house in snowy places'],['|Tent','⛺|Easy to carry'],['|Houseboat','🛶|House on water'],['|Hut','🛖|Made of mud and straw'],['|Flat','🏢|Many homes in one building']]}
]);
add(2, EV, '💧', 'Water and Air', [
  {title:'Sources of Water', icon:'💧', type:'bins', prompt:'Natural or made by people?', bins:['n|🌧️|Natural source','m|🚰|Made by people'],
    items:['n|🌧️|Rain','n|🏞️|River','n|🌊|Sea','n|⛰️|Spring','m|🚰|Tap','m|🪣|Well','m|🏗️|Tank']},
  {title:'Save Water', icon:'🚰', type:'bins', prompt:'Saving or wasting water?', bins:['s|💚|Saves water','w|💔|Wastes water'],
    items:['s|🚰|Turn off the tap while brushing','s|🪣|Use a bucket, not a hose','s|🌧️|Collect rainwater','w|🚿|Long showers','w|💧|Leaking tap','w|🚗|Washing car with running pipe']}
]);
add(2, EV, '🎉', 'Festivals of India', [
  {title:'Festival Match', icon:'🎉', type:'pairs', prompt:'Match the festival', pairs:[['🪔|Diwali','|Festival of lights'],['🎨|Holi','|Festival of colours'],['🌙|Eid','|Sewaiyan and greetings'],['🎄|Christmas','|Christmas tree and carols'],['🌾|Baisakhi','|Harvest festival'],['🪁|Makar Sankranti','|Kites in the sky']]}
]);

/* ======================= CLASS 3 ======================= */
add(3, EN, '🏷️', 'Parts of Speech', [
  {title:'Word Sorter', icon:'🏷️', type:'bins', bins:['n|🏷️|Noun','p|👉|Pronoun','v|🏃|Verb','a|🎨|Adjective'],
    items:['n||river','n||Ravi','p||he','p||they','v||jump','v||read','a||tall','a||green']},
  {title:'Punctuation', icon:'❓', type:'gaps', lines:['Where do you live[?]','I like mangoes[.]','What a big cake[!]','We need pens, pencils[,] and rulers.'], extra:[';']}
]);
add(3, EN, '⏳', 'Simple Tenses', [
  {title:'Now or Before?', icon:'⏳', type:'bins', bins:['pr|⏺️|Present','pa|⏪|Past'],
    items:['pr||She sings.','pr||They play.','pr||I eat rice.','pa||She sang.','pa||They played.','pa||I ate rice.']},
  {title:'Past Forms', icon:'⏪', type:'pairs', pairs:[['|go','|went'],['|eat','|ate'],['|see','|saw'],['|run','|ran'],['|write','|wrote'],['|sit','|sat']]}
]);
add(3, EN, '🔁', 'Same and Opposite', [
  {title:'Same Meaning', icon:'🔁', type:'pairs', pairs:[['|big','|large'],['|happy','|glad'],['|start','|begin'],['|quick','|fast'],['|little','|small'],['|shout','|yell']]}
]);
add(3, HI, '🏷️', 'संज्ञा, सर्वनाम, विशेषण', [
  {title:'शब्द छाँटो', icon:'🏷️', type:'bins', bins:['s|🏷️|संज्ञा','sv|👉|सर्वनाम','v|🎨|विशेषण'],
    items:['s||गाय','s||विद्यालय','s||मोहन','sv||मैं','sv||वह','sv||हम','v||मीठा','v||सुंदर','v||लंबा']},
  {title:'उल्टे और समान शब्द', icon:'↔️', type:'pairs', pairs:[['|आना','|जाना'],['|हँसना','|रोना'],['|सच','|झूठ'],['|पानी','|जल (समान)'],['|सूरज','|सूर्य (समान)']]}
]);
add(3, HI, '⚧️', 'लिंग और वचन', [
  {title:'लिंग बदलो', icon:'⚧️', type:'pairs', pairs:[['|बेटा','|बेटी'],['|नाना','|नानी'],['|हाथी','|हथिनी'],['|बकरा','|बकरी'],['|देव','|देवी']]},
  {title:'वचन बदलो', icon:'🔢', type:'gaps', lines:['एक लड़का, दो [लड़के]','एक रोटी, चार [रोटियाँ]','एक पत्ता, कई [पत्ते]'], extra:['लड़का','पत्ता']}
]);
add(3, MA, '🔢', 'Numbers up to 1000', [
  {title:'Place Value', icon:'🔢', type:'pairs', pairs:[['|3 hundreds 4 tens 5 ones','|345'],['|7 hundreds 0 tens 2 ones','|702'],['|1 hundred 1 ten 1 one','|111'],['|9 hundreds 9 tens 0 ones','|990'],['|5 hundreds','|500']]},
  {title:'Number Ladder', icon:'🪜', type:'sequence', prompt:'Smallest → biggest', items:['|109','|190','|319','|391','|913']}
]);
add(3, MA, '✖️', 'Multiplication and Division', [
  {title:'Times Tables', icon:'✖️', type:'pairs', pairs:[['|3 × 4','|12'],['|6 × 5','|30'],['|7 × 3','|21'],['|4 × 8','|32'],['|9 × 2','|18'],['|8 × 6','|48']]},
  {title:'Share Equally', icon:'🍬', type:'pairs', pairs:[['|12 ÷ 3','|4'],['|35 ÷ 5','|7'],['|18 ÷ 2','|9'],['|15 ÷ 3','|5'],['|24 ÷ 4','|6']]}
]);
add(3, MA, '🍕', 'Halves and Quarters', [
  {title:'Fraction Pizza', icon:'🍕', type:'pairs', pairs:[[{html:pie(1,2)},'|Half (1/2)'],[{html:pie(1,4)},'|Quarter (1/4)'],[{html:pie(3,4)},'|Three quarters (3/4)'],[{html:pie(4,4)},'|Whole'],[{html:pie(1,3)},'|One third (1/3)']]}
]);
add(3, MA, '📏', 'Measurement and Money', [
  {title:'Units', icon:'📏', type:'pairs', pairs:[['|1 metre','|100 centimetres'],['|1 kilogram','|1000 grams'],['|1 litre','|1000 millilitres'],['|1 rupee','|100 paise'],['|1 kilometre','|1000 metres']]},
  {title:'Which Unit?', icon:'⚖️', type:'bins', bins:['cm|📏|cm or m','kg|⚖️|g or kg','l|🥛|mL or L'],
    items:['cm||Length of a pencil','cm||Height of a door','kg||Weight of a bag of rice','kg||Weight of an apple','l||Milk in a jug','l||Water in a bucket']}
]);
add(3, EV, '👨‍👩‍👧', 'Family and Relations', [
  {title:'Who Is Who?', icon:'👨‍👩‍👧', type:'pairs', pairs:[['|Father’s father','|Grandfather (Dada)'],['|Mother’s mother','|Grandmother (Nani)'],['|Father’s brother','|Uncle (Chacha)'],['|Mother’s sister','|Aunt (Mausi)'],['|Mother’s brother','|Uncle (Mama)']]},
  {title:'Kinds of Families', icon:'🏠', type:'bins', bins:['n|👪|Small family','j|👨‍👩‍👧‍👦|Joint family'],
    items:['n||Parents and children only','n||Mother, father and one child','j||Grandparents, uncles and cousins together','j||Three generations in one house']}
]);
add(3, EV, '🌱', 'Plants Around Us', [
  {title:'Parts of a Plant', icon:'🌱', type:'label', svg:'plant', spots:[[200,62,'Flower','🌸','makes seeds'],[148,150,'Leaf','🍃','makes food'],[200,205,'Stem','🌿','holds the plant up'],[250,190,'Fruit','🍎','has seeds'],[200,265,'Root','🟫','takes in water']]},
  {title:'Which Part Do We Eat?', icon:'🥕', type:'bins', bins:['r|🥕|Root','s|🥔|Stem','l|🥬|Leaf','f|🍎|Fruit','sd|🌾|Seed'],
    items:['r||Carrot','r||Radish','s||Potato','s||Sugarcane','l||Spinach','l||Cabbage','f||Mango','f||Tomato','sd||Rice','sd||Peas']}
]);
add(3, EV, '🐦', 'Animals Around Us', [
  {title:'Where Do They Live?', icon:'🐦', type:'bins', bins:['l|🌳|Land','w|🌊|Water','b|🐸|Both'],
    items:['l||Cow','l||Lion','l||Camel','w||Fish','w||Whale','w||Octopus','b||Frog','b||Crocodile','b||Duck']},
  {title:'How Do They Move?', icon:'🦘', type:'pairs', pairs:[['🐍|Snake','|Crawls'],['🐦|Bird','|Flies'],['🐟|Fish','|Swims'],['🦘|Kangaroo','|Jumps'],['🐘|Elephant','|Walks']]}
]);
add(3, EV, '🍚', 'Food and Cooking', [
  {title:'Raw or Cooked?', icon:'🍳', type:'bins', bins:['r|🥗|Eaten raw','c|🍳|Usually cooked'],
    items:['r||Banana','r||Cucumber','r||Carrot','c||Rice','c||Dal','c||Roti','c||Potato']},
  {title:'Ways of Cooking', icon:'🍲', type:'pairs', pairs:[['|Boiling','|Eggs, rice'],['|Frying','|Pakoras, puris'],['|Roasting','|Corn on fire'],['|Baking','|Cakes, bread'],['|Steaming','|Idli, momos']]}
]);

/* ======================= CLASS 4 ======================= */
add(4, EN, '⏳', 'Tenses', [
  {title:'Which Tense?', icon:'⏳', type:'bins', bins:['pa|⏪|Past','pr|⏺️|Present','fu|⏩|Future'],
    items:['pa||We visited Agra.','pa||She was singing.','pr||He is reading.','pr||Birds fly.','fu||I will call you.','fu||They will come tomorrow.']},
  {title:'Fill the Verb', icon:'🧩', type:'gaps', lines:['Yesterday we [went] to the zoo.','Look! It [is raining].','Tomorrow I [will visit] Nani.'], extra:['go','rains']}
]);
add(4, EN, '📍', 'Prepositions and Conjunctions', [
  {title:'Where Is It?', icon:'📍', type:'gaps', lines:['The cat is [under] the table.','The book is [on] the shelf.','The bird is [in] the cage.','Ravi sits [between] Aman and Meera.'], extra:['over']},
  {title:'Join the Sentences', icon:'🔗', type:'gaps', lines:['I like tea [and] biscuits.','He is poor [but] honest.','Do you want milk [or] juice?'], extra:['so']}
]);
add(4, EN, '🔊', 'Homophones', [
  {title:'Sound Alike', icon:'🔊', type:'pairs', pairs:[['|sea','|see'],['|sun','|son'],['|flower','|flour'],['|right','|write'],['|tail','|tale'],['|hear','|here']]}
]);
add(4, HI, '🏃', 'क्रिया और विशेषण', [
  {title:'क्रिया या विशेषण?', icon:'🏃', type:'bins', bins:['k|🏃|क्रिया','v|🎨|विशेषण'],
    items:['k||खेलना','k||लिखना','k||सोना','v||काला','v||मोटा','v||ईमानदार']},
  {title:'पर्यायवाची', icon:'🔁', type:'pairs', pairs:[['|आकाश','|गगन'],['|फूल','|पुष्प'],['|माँ','|माता'],['|घोड़ा','|अश्व'],['|पेड़','|तरु']]}
]);
add(4, HI, '💬', 'मुहावरे (सरल)', [
  {title:'मुहावरे', icon:'💬', type:'pairs', pairs:[['|आँख का तारा','|बहुत प्यारा'],['|नौ दो ग्यारह होना','|भाग जाना'],['|पानी-पानी होना','|शर्मिंदा होना'],['|मुँह में पानी आना','|लालच आना'],['|कान खड़े होना','|सावधान होना']]}
]);
add(4, MA, '🔢', 'Big Numbers', [
  {title:'Number Names', icon:'🔢', type:'pairs', pairs:[['|1,000','|One thousand'],['|2,500','|Two thousand five hundred'],['|4,040','|Four thousand forty'],['|9,999','|Nine thousand nine hundred ninety-nine'],['|10,000','|Ten thousand']]},
  {title:'Round Off', icon:'🎯', type:'pairs', pairs:[['|47 to nearest 10','|50'],['|132 to nearest 10','|130'],['|485 to nearest 100','|500'],['|1,240 to nearest 100','|1,200']]}
]);
add(4, MA, '📐', 'Shapes and Angles', [
  {title:'Angle Types', icon:'📐', type:'bins', showNames:false, bins:['a||Acute|less than right angle','r||Right angle','o||Obtuse|more than right angle'],
    items:[{html:ang(40),n:'40°',bin:'a'},{html:ang(70),n:'70°',bin:'a'},{html:ang(90),n:'90°',bin:'r'},{html:ang(120),n:'120°',bin:'o'},{html:ang(150),n:'150°',bin:'o'}]},
  {title:'Shape Facts', icon:'🔷', type:'pairs', pairs:[['|Triangle','|3 sides'],['|Square','|4 equal sides'],['|Pentagon','|5 sides'],['|Hexagon','|6 sides'],['|Circle','|No corners']]}
]);
add(4, MA, '⬛', 'Perimeter and Area', [
  {title:'Find It', icon:'⬛', type:'gaps', lines:['Square with side 5 cm: perimeter [20] cm','Rectangle 4 cm by 3 cm: perimeter [14] cm','Rectangle 4 cm by 3 cm: area [12] square cm'], extra:['7','25']}
]);
add(4, MA, '🍕', 'Fractions', [
  {title:'Equal Fractions', icon:'🍕', type:'pairs', pairs:[[{html:pie(2,4)},'|2/4 = 1/2'],[{html:pie(2,6)},'|2/6 = 1/3'],[{html:pie(6,8)},'|6/8 = 3/4'],[{html:pie(1,5)},'|1/5']]},
  {title:'Fraction of a Group', icon:'🍬', type:'gaps', lines:['Half of 10 sweets = [5]','A quarter of 12 = [3]','One third of 9 = [3]'], extra:['4','6']}
]);
add(4, EV, '🌬️', 'Seeds and Plants', [
  {title:'How Seeds Travel', icon:'🌬️', type:'bins', bins:['w|🌬️|By wind','wa|🌊|By water','a|🐒|By animals'],
    items:['w||Cotton seeds','w||Dandelion','w||Maple seeds','wa||Coconut','wa||Lotus','a||Burdock (sticks to fur)','a||Fruits eaten by birds']},
  {title:'Plant Needs', icon:'🌱', type:'gaps', lines:['Plants need water, air and [sunlight].','Leaves make [food] for the plant.','Roots take in [water] from soil.'], extra:['milk','stones']}
]);
add(4, EV, '🦅', 'Birds', [
  {title:'Beaks and Feet', icon:'🦅', type:'pairs', pairs:[['🦅|Eagle','|Hooked beak to tear meat'],['🐦|Woodpecker','|Strong beak to dig wood'],['🦆|Duck','|Webbed feet to swim'],['🦜|Parrot','|Curved beak to crack nuts'],['🐓|Hen','|Claws to scratch soil'],['🐦|Sparrow','|Short beak for seeds']]}
]);
add(4, EV, '🗺️', 'Our Country', [
  {title:'State Capitals', icon:'🗺️', type:'pairs', pairs:[['|Haryana','|Chandigarh'],['|Rajasthan','|Jaipur'],['|Kerala','|Thiruvananthapuram'],['|Uttar Pradesh','|Lucknow'],['|Maharashtra','|Mumbai'],['|Tamil Nadu','|Chennai']]},
  {title:'Directions', icon:'🧭', type:'gaps', lines:['The Sun rises in the [east].','The Sun sets in the [west].','A compass needle points to the [north].'], extra:['south']}
]);
add(4, EV, '💧', 'Water and Its Uses', [
  {title:'Save Every Drop', icon:'💧', type:'swipe', cards:['T|We should turn off the tap while brushing','T|Rainwater can be collected and used','F|Water never runs out|We must save it','T|Dirty water can make us ill']}
]);

/* ======================= CLASS 5 ======================= */
add(5, EN, '💬', 'Kinds of Sentences', [
  {title:'Sentence Types', icon:'💬', type:'bins', bins:['s|.|Statement','q|?|Question','c|👉|Command','e|!|Exclamation'],
    items:['s||The sky is blue.','s||I live in Rewari.','q||Where is my bag?','q||Can you swim?','c||Close the door.','c||Sit down, please.','e||What a lovely day!','e||Hurray, we won!']},
  {title:'Adverbs', icon:'💨', type:'pairs', pairs:[['|He ran','|quickly'],['|She sang','|sweetly'],['|They whispered','|softly'],['|He worked','|carefully'],['|The baby slept','|peacefully']]}
]);
add(5, EN, '↔️', 'Synonyms and Antonyms', [
  {title:'Synonyms', icon:'🔁', type:'pairs', pairs:[['|brave','|bold'],['|clever','|smart'],['|angry','|cross'],['|difficult','|hard'],['|enormous','|huge'],['|wealthy','|rich']]},
  {title:'Antonyms', icon:'↔️', type:'pairs', pairs:[['|ancient','|modern'],['|accept','|refuse'],['|strong','|weak'],['|victory','|defeat'],['|arrive','|leave'],['|generous','|selfish']]}
]);
add(5, HI, '📝', 'संज्ञा, सर्वनाम और काल', [
  {title:'संज्ञा के भेद', icon:'🏷️', type:'bins', bins:['v|👤|व्यक्तिवाचक','j|👥|जातिवाचक','b|💭|भाववाचक'],
    items:['v||ताजमहल','v||रेवाड़ी','j||नदी','j||पहाड़','b||प्यार','b||बचपन','b||मिठास']},
  {title:'कौन-सा काल?', icon:'⏰', type:'bins', bins:['bh|⏪|भूतकाल','va|⏺️|वर्तमान','bv|⏩|भविष्यत्'],
    items:['bh||मैंने खाना खाया।','bh||वह कल आया था।','va||वह गा रही है।','va||बच्चे खेलते हैं।','bv||हम मेला देखेंगे।','bv||कल बारिश होगी।']}
]);
add(5, HI, '🎯', 'शब्द भंडार', [
  {title:'एक शब्द', icon:'🎯', type:'pairs', pairs:[['|जो सच बोले','|सत्यवादी'],['|जो दया करे','|दयालु'],['|जो पढ़ा-लिखा न हो','|अनपढ़'],['|जिसके पास धन हो','|धनवान'],['|जो मेहनत करे','|मेहनती']]},
  {title:'विलोम', icon:'↔️', type:'pairs', pairs:[['|अमीर','|गरीब'],['|आदर','|अनादर'],['|स्वर्ग','|नरक'],['|उत्तर','|दक्षिण'],['|प्रकाश','|अंधकार']]}
]);
add(5, MA, '🔢', 'Factors and Multiples', [
  {title:'Factor or Multiple?', icon:'🔢', type:'bins', prompt:'For the number 12', bins:['f|🧩|Factor of 12','m|✖️|Multiple of 12'],
    items:['f||1','f||3','f||4','f||6','m||24','m||36','m||60']},
  {title:'Even or Odd?', icon:'🎲', type:'bins', bins:['e|2️⃣|Even','o|1️⃣|Odd'], items:['e||48','e||100','e||326','o||57','o||99','o||1001']}
]);
add(5, MA, '🔟', 'Decimals and Fractions', [
  {title:'Fraction ↔ Decimal', icon:'🔁', type:'pairs', pairs:[['|1/2','|0.5'],['|1/4','|0.25'],['|3/4','|0.75'],['|1/10','|0.1'],['|7/10','|0.7']]},
  {title:'Add Fractions', icon:'🍕', type:'gaps', lines:['1/5 + 2/5 = [3/5]','3/8 + 1/8 = [4/8]','1/2 + 1/2 = [1]'], extra:['3/10','2']}
]);
add(5, MA, '🧊', 'Area, Perimeter and Volume', [
  {title:'Shape Formulas', icon:'⬛', type:'pairs', pairs:[['|Perimeter of square','|4 × side'],['|Area of square','|side × side'],['|Area of rectangle','|length × breadth'],['|Volume of cube','|side × side × side'],['|Perimeter of rectangle','|2 × (l + b)']]}
]);
add(5, MA, '📊', 'Data and Time', [
  {title:'Time Facts', icon:'⏰', type:'pairs', pairs:[['|9:00 p.m.','|21:00'],['|2:30 p.m.','|14:30'],['|1 year (leap)','|366 days'],['|1 decade','|10 years'],['|1 century','|100 years']]},
  {title:'Tally Truths', icon:'📊', type:'swipe', cards:['T|In tally marks, the fifth mark goes across the four','T|A bar graph uses bars of equal width','F|A pie chart has no total|Its parts make a whole','T|Data must be sorted before making a graph']}
]);
add(5, EV, '🐍', 'Super Senses of Animals', [
  {title:'Animal Senses', icon:'🐍', type:'pairs', pairs:[['🦅|Eagle','|Sees from very high'],['🐕|Dog','|Strong sense of smell'],['🦇|Bat','|Hears echoes to find food'],['🐍|Snake','|Feels vibrations on the ground'],['🐜|Ant','|Follows smell trails'],['🦉|Owl','|Sees at night']]}
]);
add(5, EV, '🧊', 'Solids, Liquids and Gases', [
  {title:'State of Matter', icon:'🧊', type:'bins', bins:['s|🧊|Solid','l|💧|Liquid','g|💨|Gas'],
    items:['s|🪨|Stone','s|🧊|Ice','s|🪵|Wood','l|🥛|Milk','l|💧|Water','l|🫒|Oil','g|💨|Air','g|♨️|Steam']}
]);
add(5, EV, '🪐', 'Earth and Space', [
  {title:'Planets in Order', icon:'🪐', type:'sequence', prompt:'Nearest to the Sun → farthest', items:['⚫|Mercury','🟡|Venus','🌍|Earth','🔴|Mars','🟠|Jupiter','🪐|Saturn','🔵|Uranus','🔷|Neptune']},
  {title:'Space Truths', icon:'🌙', type:'swipe', cards:['T|The Earth goes around the Sun','T|The Moon goes around the Earth','F|The Sun goes around the Earth|The Earth goes around the Sun','T|Kalpana Chawla was an Indian-born astronaut']}
]);
add(5, EV, '🏔️', 'Our Land and Forests', [
  {title:'Forest Truths', icon:'🌳', type:'swipe', cards:['T|Forests give us wood, fruits and medicines','T|Many tribal communities live in and protect forests','F|Cutting forests brings more rain|Forests help bring rain','T|Animals lose homes when forests are cut']},
  {title:'Landforms', icon:'🏔️', type:'pairs', pairs:[['🏔️|Mountain','|Very high land'],['🏜️|Desert','|Very little rain, sand'],['🏝️|Island','|Land with water all around'],['🌾|Plain','|Flat land, good for farming'],['🏞️|Valley','|Low land between hills']]}
]);
add(5, EV, '🚨', 'Safety and Disasters', [
  {title:'What to Do?', icon:'🚨', type:'pairs', pairs:[['🌍|Earthquake','|Drop, cover and hold'],['🔥|Fire','|Get out and call 101'],['🌊|Flood','|Move to higher ground'],['🚑|Ambulance','|Call 108'],['👮|Police','|Call 112']]}
]);
})();
