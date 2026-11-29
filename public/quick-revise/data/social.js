/* SOCIAL SCIENCE — Classes 6–8: Exploring Society: India and Beyond (Parts 1 & 2)
   Class 9: Understanding Society: India and Beyond (Part 1) · Class 10: NCERT (History, Geography, Political Science, Economics)
   Chapter numbers: "II-3" = Part 2, chapter 3. Class 10: H = History, G = Geography, P = Political Science, E = Economics. */
(function(){
const SS = 'Social Science';
const add = (cls, ch, chapter, games) => QR.add({cls, subject:SS, ch, chapter, games});

/* ======================= CLASS 6 ======================= */
add(6, 1, 'Locating Places on the Earth', [
  {title:'Key Lines on the Globe', icon:'🌐', type:'pairs', pairs:[['|Equator','|0° latitude'],['|Prime Meridian','|0° longitude (Greenwich)'],['|Tropic of Cancer','|23½° N'],['|Tropic of Capricorn','|23½° S'],['|Arctic Circle','|66½° N'],['|Indian Standard Time','|82½° E']]},
  {title:'Map Basics', icon:'🗺️', type:'gaps', lines:['🗺️ A map’s three parts: distance, direction and [symbols].','↔️ Lines running east–west are [latitudes].','↕️ Lines joining the two Poles are [longitudes].','🧭 The four main directions are called [cardinal] points.']},
  {title:'Globe Truths', icon:'🌍', type:'swipe', cards:['T|Indian astronomers once used Ujjain as a prime meridian','T|A globe is a model of the Earth','F|All longitudes are of different lengths|They are all equal','T|Latitude circles get smaller towards the Poles']}
]);
add(6, 2, 'Oceans and Continents', [
  {title:'Continents by Size', icon:'🌏', type:'sequence', prompt:'Largest → smallest continent', items:['|Asia','|Africa','|North America','|South America','|Antarctica','|Europe','|Australia']},
  {title:'Oceans by Size', icon:'🌊', type:'sequence', prompt:'Largest → smallest ocean', items:['|Pacific','|Atlantic','|Indian','|Southern','|Arctic']},
  {title:'Ocean Truths', icon:'🐋', type:'swipe', cards:['T|About 71% of Earth’s surface is water','T|The Indian Ocean is named after India','F|Antarctica has many big cities|It is covered in ice','T|Ocean currents move warm and cold water around the world']}
]);
add(6, 3, 'Landforms and Life', [
  {title:'Name the Landform', icon:'⛰️', type:'bins',
   bins:['m|🏔️|Mountain','p|🟫|Plateau|flat top, raised','pl|🌾|Plain|flat, low'],
   items:['m||Himalayas','m||Aravallis','m||Alps','p||Deccan Plateau','p||Tibetan Plateau','p||Chota Nagpur Plateau','pl||Indo-Gangetic Plain','pl||Haryana farmland']},
  {title:'Land ↔ Life', icon:'🏡', type:'pairs', pairs:[['⛰️|Mountains','|Terrace farming, tourism'],['🌾|Plains','|Farming, dense population'],['🟫|Plateaus','|Rich in minerals'],['🏜️|Deserts','|Camels, little rain'],['🏝️|Coasts','|Fishing, ports']]}
]);
add(6, 4, 'Timeline and Sources of History', [
  {title:'Read the Timeline', icon:'📜', type:'sequence', prompt:'Oldest → newest', items:['|3000 BCE','|500 BCE','|100 BCE','|1 CE','|500 CE','|2025 CE'], reveal:'⏳|BCE counts down|Bigger BCE numbers are older.'},
  {title:'Sources of History', icon:'🏺', type:'bins',
   bins:['a|🏺|Archaeological|things dug up','l|📜|Literary|written texts','o|🗣️|Oral|passed by word'],
   items:['a||Coins','a||Pottery','a||Stone tools','a||Ruins of buildings','l||Vedas','l||Travellers’ accounts','o||Folk songs','o||Stories told by elders']},
  {title:'History Truths', icon:'🕰️', type:'swipe', cards:['T|A century is 100 years','T|A millennium is 1000 years','F|There is a year 0 between BCE and CE|1 BCE is followed by 1 CE','T|Archaeologists study things left by past people']}
]);
add(6, 5, 'India, That Is Bharat', [
  {title:'Names of Our Land', icon:'🇮🇳', type:'pairs', pairs:[['|Bharata','|Name used in the Constitution'],['|Jambudvipa','|Ancient name, “land of jamun trees”'],['|Sindhu','|River that gave the name “India”'],['|Hindustan','|Name from Persian'],['|Bharatavarsha','|Name in the Puranas']]},
  {title:'Bharat Truths', icon:'📘', type:'swipe', cards:['T|Article 1 says “India, that is Bharat, shall be a Union of States”','T|“India” comes from the river Sindhu (Indus)','F|India had only one name in history|It had many names','T|The Puranas describe Bharatavarsha']}
]);
add(6, 6, 'The Beginnings of Indian Civilisation', [
  {title:'Harappan Sites', icon:'🏛️', type:'pairs', pairs:[['|Mohenjo-daro','|Great Bath'],['|Lothal','|Dockyard'],['|Dholavira','|Water reservoirs'],['|Kalibangan','|Ploughed field'],['|Rakhigarhi','|Large site in Haryana']]},
  {title:'Harappan Truths', icon:'🧱', type:'swipe', cards:['T|Harappan cities had covered drains','T|They used baked bricks of standard sizes','F|Harappans used iron widely|They used copper and bronze','T|They traded with Mesopotamia','F|Their script has been fully read|It is still not deciphered']}
]);
add(6, 7, "India's Cultural Roots", [
  {title:'Roots & Ideas', icon:'🪔', type:'pairs', pairs:[['|Rig Veda','|Oldest of the Vedas'],['|Upanishads','|Deep questions about life'],['|Gautama Buddha','|Middle path'],['|Mahavira','|Ahimsa · 24th Tirthankara'],['|Buddhism','|Four Noble Truths'],['|Jainism','|Many-sided truth (anekantavada)']]},
  {title:'Culture Truths', icon:'📿', type:'swipe', cards:['T|The Vedas were passed down orally for centuries','T|Tribal and folk traditions are part of India’s roots','F|Buddha taught in Sanskrit only|He taught in Pali/local languages','T|The Vedas are among the oldest texts in the world']}
]);
add(6, 8, "Unity in Diversity, or 'Many in the One'", [
  {title:'Harvest Festivals', icon:'🌾', type:'pairs', pairs:[['|Pongal','|Tamil Nadu'],['|Bihu','|Assam'],['|Onam','|Kerala'],['|Baisakhi','|Punjab, Haryana'],['|Makar Sankranti','|Many states, in January']]},
  {title:'Unity Truths', icon:'🤝', type:'swipe', cards:['T|India has hundreds of languages','T|The Ramayana and Mahabharata are told in many regional forms','T|Different regions share many common values','F|Diversity means people have nothing in common|Many shared threads unite us']}
]);
add(6, 9, 'Family and Community', [
  {title:'Family Words', icon:'👨‍👩‍👧', type:'gaps', lines:['👴 Living with grandparents and relatives is a [joint] family.','👪 Parents and children living alone form a [nuclear] family.','🏘️ People sharing a place and helping each other form a [community].'], extra:['small']},
  {title:'Community Truths', icon:'🏘️', type:'swipe', cards:['T|Communities help in festivals, weddings and hard times','T|Family teaches us values','F|Only rich families have duties|Every member has duties','T|Sharing work at home teaches cooperation']}
]);
add(6, 10, 'Grassroots Democracy — Part 1: Governance', [
  {title:'Three Organs', icon:'🏛️', type:'pairs', pairs:[['|Legislature','|Makes laws'],['|Executive','|Carries out laws'],['|Judiciary','|Explains laws, gives justice'],['|Constitution','|Supreme law of the land'],['|Democracy','|People choose the government']]}
]);
add(6, 11, 'Grassroots Democracy — Part 2: Local Government in Rural Areas', [
  {title:'Panchayati Raj Ladder', icon:'🪜', type:'sequence', prompt:'Village level → district level', items:['🏡|Gram Panchayat|village','🏢|Panchayat Samiti|block','🏛️|Zila Parishad|district']},
  {title:'Who Does What?', icon:'🧑‍🌾', type:'pairs', pairs:[['|Gram Sabha','|All adult voters of the village'],['|Sarpanch','|Head of the Gram Panchayat'],['|Panchayat Secretary','|Keeps records'],['|Ward member (Panch)','|Elected from a ward']]}
]);
add(6, 12, 'Grassroots Democracy — Part 3: Local Government in Urban Areas', [
  {title:'City Government', icon:'🏙️', type:'pairs', pairs:[['|Municipal Corporation','|Big cities'],['|Municipal Council','|Smaller towns'],['|Mayor','|Head of a Municipal Corporation'],['|Ward Councillor','|Elected from a ward'],['|Municipal Commissioner','|Administrative head']]},
  {title:'City Services', icon:'🚮', type:'swipe', cards:['T|Garbage collection is a municipal job','T|Street lights are looked after by the local body','F|The army runs city water supply|The municipal body does','T|Property tax helps pay for city services']}
]);
add(6, 13, 'The Value of Work', [
  {title:'Economic or Not?', icon:'💼', type:'bins',
   bins:['e|💰|Economic activity|earns money','n|❤️|Non-economic activity|done out of love or duty'],
   items:['e||Farmer selling wheat','e||Teacher paid a salary','e||Shopkeeper selling goods','e||Driver earning fare','n||Mother cooking for family','n||Serving at a langar','n||Helping a neighbour','n||Playing cricket with friends']},
  {title:'Work Truths', icon:'🛠️', type:'swipe', cards:['T|Unpaid housework has great value','T|All honest work deserves respect','F|Only office jobs are real work|Every kind of work matters','T|Volunteering is valuable even without pay']}
]);
add(6, 14, 'Economic Activities Around Us', [
  {title:'Three Sectors', icon:'🏭', type:'bins',
   bins:['p|🌾|Primary|from nature','s|🏭|Secondary|making things','t|🧑‍🏫|Tertiary|services'],
   items:['p||Farming','p||Fishing','p||Mining','s||Bread factory','s||Carpentry','s||Textile mill','t||Banking','t||Teaching','t||Transport','t||Doctor']}
]);

/* ======================= CLASS 7 ======================= */
add(7, 1, 'Geographical Diversity of India', [
  {title:'Regions of India', icon:'🗺️', type:'pairs', pairs:[['|Himalayas','|Young fold mountains'],['|Thar','|Desert of Rajasthan'],['|Deccan','|Plateau of the south'],['|Indo-Gangetic Plains','|Fertile river soil'],['|Lakshadweep','|Coral islands'],['|Andaman & Nicobar','|Islands in the Bay of Bengal']]},
  {title:'Diversity Truths', icon:'🏔️', type:'swipe', cards:['T|Western Ghats get heavy rain','T|Ladakh is a cold desert','F|India has only one type of landform|Mountains, plains, plateaus, deserts, coasts, islands','T|The Ganga and Brahmaputra form a huge delta']}
]);
add(7, 2, 'Understanding the Weather', [
  {title:'Weather Instruments', icon:'🌡️', type:'pairs', pairs:[['🌡️|Thermometer','|Temperature'],['⏲️|Barometer','|Air pressure'],['🌧️|Rain gauge','|Rainfall'],['🌀|Anemometer','|Wind speed'],['🧭|Wind vane','|Wind direction'],['💧|Hygrometer','|Humidity']]},
  {title:'Weather or Climate?', icon:'☁️', type:'bins',
   bins:['w|🌦️|Weather|today, short-term','c|📆|Climate|30+ years average'],
   items:['w||It is raining in Rewari today','w||Tomorrow will be foggy','w||A storm hit this afternoon','c||Rajasthan is hot and dry','c||Kerala gets heavy monsoon rain every year','c||Ladakh has long cold winters']}
]);
add(7, 3, 'Climates of India', [
  {title:"India's Seasons", icon:'🗓️', type:'sequence', prompt:'Starting from December', items:['❄️|Winter|Dec–Feb','☀️|Summer|Mar–May','🌧️|Monsoon|Jun–Sep','🍂|Retreating monsoon|Oct–Nov']},
  {title:'Climate Clues', icon:'🌦️', type:'pairs', pairs:[['|Mawsynram','|One of the wettest places'],['|Loo','|Hot summer wind in the north'],['|Kerala','|Monsoon arrives first'],['|Leh','|Cold and dry'],['|Western disturbances','|Winter rain in north India']]}
]);
add(7, 4, 'New Beginnings: Cities and States', [
  {title:'Mahajanapadas', icon:'🏰', type:'pairs', pairs:[['|Magadha','|Became most powerful'],['|Vajji','|A republic (gana-sangha)'],['|Kashi','|Varanasi'],['|Kosala','|Shravasti'],['|Avanti','|Ujjain']]},
  {title:'Early States', icon:'🏙️', type:'gaps', lines:['🏰 Around 600 BCE there were [16] Mahajanapadas.','👥 “Janapada” is where the [jana] (people) set foot.','🏛️ Rule by a council of elders was a [gana-sangha].'], extra:['8','raja']}
]);
add(7, 5, 'The Rise of Empires', [
  {title:'Mauryan Rulers', icon:'👑', type:'sequence', prompt:'In order', items:['|Chandragupta Maurya','|Bindusara','|Ashoka']},
  {title:'Mauryan Match', icon:'🦁', type:'pairs', pairs:[['|Chanakya (Kautilya)','|Arthashastra'],['|Megasthenes','|Indica'],['|Ashoka','|Dhamma after the Kalinga war'],['|Pataliputra','|Mauryan capital'],['|Ashokan edicts','|Brahmi script']]},
  {title:'Empire Truths', icon:'📜', type:'swipe', cards:['T|The Lion Capital of Sarnath is India’s national emblem','T|Ashoka gave up war after Kalinga','F|Ashoka’s edicts are written on paper|On rocks and pillars','T|Ashoka sent missions to spread Buddhism']}
]);
add(7, 6, 'The Age of Reorganisation', [
  {title:'After the Mauryas', icon:'🗺️', type:'pairs', pairs:[['|Shungas','|Ruled after the Mauryas'],['|Kushanas','|Kanishka, Gandhara art'],['|Satavahanas','|Deccan'],['|Indo-Greeks','|Coins with kings’ portraits'],['|Cheras, Cholas, Pandyas','|Tamil kingdoms of Sangam age']]}
]);
add(7, 7, 'The Gupta Era: An Age of Tireless Creativity', [
  {title:'Gupta Greats', icon:'✨', type:'pairs', pairs:[['|Samudragupta','|Prayag prashasti by Harishena'],['|Chandragupta II','|Vikramaditya'],['|Kalidasa','|Abhijnanashakuntalam'],['|Aryabhata','|Earth rotates on its axis'],['|Fa-Hien (Faxian)','|Chinese traveller'],['|Iron Pillar, Delhi','|Has not rusted']]},
  {title:'Gupta Truths', icon:'🔢', type:'swipe', cards:['T|Aryabhata worked on place value and π','T|Gupta gold coins were finely made','F|Nalanda was founded in the Mauryan age|It grew under the Guptas','T|Kalidasa wrote in Sanskrit']}
]);
add(7, 8, 'How the Land Becomes Sacred', [
  {title:'Sacred Places', icon:'🛕', type:'pairs', pairs:[['|Char Dham','|Badrinath, Dwarka, Puri, Rameswaram'],['|Bodh Gaya','|Buddha’s enlightenment'],['|Golden Temple','|Amritsar · Sikh shrine'],['|Ajmer Sharif','|Sufi dargah'],['|Shatrunjaya (Palitana)','|Jain temples'],['|Sacred groves','|Protected forest patches']]},
  {title:'Sacred Truths', icon:'🌳', type:'swipe', cards:['T|Sacred groves help conserve forests','T|Rivers like Ganga are seen as sacred','T|Pilgrimages connected distant regions of India','F|Only one faith has sacred places in India|Every faith has sacred places']}
]);
add(7, 9, 'From the Rulers to the Ruled: Types of Governments', [
  {title:'Kinds of Government', icon:'🏛️', type:'pairs', pairs:[['|Democracy','|People elect representatives'],['|Monarchy','|King or queen by birth'],['|Dictatorship','|One person holds all power'],['|Theocracy','|Rule by religious leaders'],['|Oligarchy','|Rule by a few']]}
]);
add(7, 10, 'The Constitution of India — An Introduction', [
  {title:'Constitution Facts', icon:'📘', type:'pairs', pairs:[['|Dr B. R. Ambedkar','|Chair, Drafting Committee'],['|Dr Rajendra Prasad','|President, Constituent Assembly'],['|26 November 1949','|Constitution adopted'],['|26 January 1950','|Came into force'],['|Preamble','|States the ideals'],['|Fundamental Rights','|Basic rights of citizens']]},
  {title:'Ideals', icon:'⚖️', type:'gaps', lines:['⚖️ Justice, Liberty, Equality and [Fraternity].','📅 Republic Day is celebrated on 26 [January].','🗳️ India is a [democratic] republic.'], extra:['August','monarchy']}
]);
add(7, 11, 'From Barter to Money', [
  {title:'Story of Money', icon:'💰', type:'sequence', prompt:'Oldest → newest', items:['🔄|Barter|goods for goods','🐚|Commodity money|grain, cowries','🪙|Metal coins|punch-marked','💵|Paper money','📱|Digital money|UPI, cards']},
  {title:'Money Truths', icon:'🪙', type:'swipe', cards:['T|Barter needs a double coincidence of wants','T|Punch-marked coins are India’s earliest coins','F|Money has value only as metal|It works because people trust it','T|The RBI issues currency notes']}
]);
add(7, 12, 'Understanding Markets', [
  {title:'Kinds of Markets', icon:'🛒', type:'pairs', pairs:[['|Weekly haat','|Sets up on a fixed day'],['|Mandi','|Wholesale farm produce'],['|Mall','|Many shops under one roof'],['|Online market','|Buy through the internet'],['|Wholesale','|Bulk buying'],['|Retail','|Small quantities to consumers']]},
  {title:'Market Truths', icon:'📈', type:'swipe', cards:['T|When price rises, people usually buy less','T|More supply usually lowers prices','F|Retailers buy from consumers|They sell to consumers','T|A weekly haat lets villagers buy and sell close to home']}
]);
add(7, 'II-1', 'The Story of Indian Farming', [
  {title:'Crop Seasons', icon:'🌾', type:'bins',
   bins:['k|🌧️|Kharif|sown with monsoon','r|❄️|Rabi|sown in winter'],
   items:['k|🍚|Paddy','k|🌽|Maize','k|☁️|Cotton','k|🥜|Groundnut','r|🌾|Wheat','r|🧆|Gram','r|🌼|Mustard','r|🟢|Peas']},
  {title:'Farming Words', icon:'🚜', type:'pairs', pairs:[['|Green Revolution','|HYV seeds, 1960s'],['|Terrace farming','|Steps on hill slopes'],['|Jhum','|Shifting cultivation in the north-east'],['|Organic farming','|No chemical fertilisers'],['|Millets','|Drought-hardy grains'],['|Drip irrigation','|Saves water']]}
]);
add(7, 'II-2', 'India and Her Neighbours', [
  {title:'Neighbour Capitals', icon:'🗺️', type:'pairs', pairs:[['|Nepal','|Kathmandu'],['|Bhutan','|Thimphu'],['|Bangladesh','|Dhaka'],['|Pakistan','|Islamabad'],['|Maldives','|Malé'],['|Myanmar','|Naypyidaw']]},
  {title:'Neighbour Truths', icon:'🤝', type:'swipe', cards:['T|The Palk Strait separates India and Sri Lanka','T|Nepal and Bhutan are landlocked','F|India shares no border with China|It does, along the Himalayas','T|Sri Lanka is an island nation']}
]);
add(7, 'II-3', 'Empires and Kingdoms: 6th to 10th Centuries', [
  {title:'Kings & Kingdoms', icon:'👑', type:'pairs', pairs:[['|Harshavardhana','|Kannauj · Xuanzang visited'],['|Pulakeshin II','|Chalukya king'],['|Pallavas','|Shore Temple, Mahabalipuram'],['|Rashtrakutas','|Kailasa temple, Ellora'],['|Palas','|Bengal · Vikramashila'],['|Pratiharas','|North-west India']]},
  {title:'Tripartite Struggle', icon:'⚔️', type:'gaps', lines:['⚔️ Palas, Pratiharas and Rashtrakutas fought over [Kannauj].','🧘 Xuanzang studied at [Nalanda].','🛕 The Kailasa temple is cut from a single [rock].'], extra:['Delhi','Taxila']}
]);
add(7, 'II-4', 'Turning Tides: 11th and 12th Centuries', [
  {title:'Events in Order', icon:'⏳', type:'sequence', prompt:'Earliest → latest', items:['|Rajaraja Chola builds Brihadeshwara|c. 1010','|Mahmud of Ghazni raids Somnath|1025','|First Battle of Tarain|1191 · Prithviraj wins','|Second Battle of Tarain|1192 · Ghori wins']},
  {title:'Who Was Who', icon:'🏰', type:'pairs', pairs:[['|Rajendra Chola','|Naval expedition to Southeast Asia'],['|Prithviraj Chauhan','|Ruler of Ajmer and Delhi'],['|Muhammad Ghori','|Won at Tarain, 1192'],['|Tarain (Taraori)','|Battlefield in Haryana'],['|Mahmud of Ghazni','|Raided Somnath']]}
]);
add(7, 'II-5', 'India, a Home to Many', [
  {title:'Home to Many', icon:'🏠', type:'gaps', lines:['🗣️ The Eighth Schedule lists [22] languages.','🇮🇳 India is home to people of many faiths and [languages].','🤝 Living together with respect is called [harmony].'], extra:['18','conflict']},
  {title:'Diversity Truths', icon:'🌈', type:'swipe', cards:['T|Many communities came to India and made it home','T|Parsis came to Gujarat centuries ago','F|Hindi is the only language in the Eighth Schedule|There are 22','T|People of many faiths celebrate each other’s festivals']}
]);
add(7, 'II-6', 'The State, the Government, and You', [
  {title:'Who Looks After It?', icon:'🏛️', type:'bins',
   bins:['u|🇮🇳|Union List','s|🏢|State List','c|🤝|Concurrent List'],
   items:['u||Defence','u||Foreign affairs','u||Currency','u||Railways','s||Police','s||Agriculture','s||Public health','c||Education','c||Forests','c||Marriage']},
  {title:'Levels of Government', icon:'🪜', type:'pairs', pairs:[['|Union government','|Defence, currency'],['|State government','|Police, state roads'],['|Local government','|Water, sanitation'],['|Citizen','|Votes, pays taxes, follows laws']]}
]);
add(7, 'II-7', 'Infrastructure: Engine of India’s Development', [
  {title:'Physical or Social?', icon:'🏗️', type:'bins',
   bins:['p|🛣️|Physical infrastructure','s|🏥|Social infrastructure'],
   items:['p||Roads','p||Railways','p||Ports','p||Power plants','p||Internet cables','s||Schools','s||Hospitals','s||Skill training centres']},
  {title:'Infrastructure Truths', icon:'🚆', type:'swipe', cards:['T|Good roads help farmers reach markets','T|The Golden Quadrilateral links four metro cities','T|UPI made digital payments easy','F|Infrastructure means only buildings|It includes power, transport, communication, health']}
]);
add(7, 'II-8', 'Banks and the Magic of Finance', [
  {title:'Bank Words', icon:'🏦', type:'pairs', pairs:[['|Savings account','|For people, earns interest'],['|Current account','|For businesses, many transactions'],['|Fixed deposit','|Locked for a time, more interest'],['|Loan','|Borrowed money + interest'],['|RBI','|India’s central bank'],['|Interest','|Price of using money']]},
  {title:'Finance Truths', icon:'💳', type:'swipe', cards:['T|Self-help groups help rural women save and borrow','T|Banks lend out part of people’s deposits','F|It is safe to share your OTP if the caller says he is from the bank|Never share your OTP with anyone','T|Compound interest grows on earlier interest too']}
]);

/* ======================= CLASS 8 ======================= */
add(8, 1, 'Natural Resources and Their Use', [
  {title:'Resource ↔ Use', icon:'🌳', type:'pairs', pairs:[['🌳|Forests','|Timber, oxygen, medicine'],['🟤|Soil','|Growing crops'],['💧|Water','|Drinking, irrigation'],['⛏️|Minerals','|Industry'],['🫂|Chipko movement','|Hugging trees to save them']]},
  {title:'Use Wisely', icon:'♻️', type:'swipe', cards:['T|Sustainable use leaves enough for the future','T|Overgrazing can damage soil','F|Groundwater refills as fast as we pump it|It refills slowly','T|Rainwater harvesting refills groundwater']}
]);
add(8, 2, "Reshaping India's Political Map", [
  {title:'Delhi Sultanate Dynasties', icon:'🏰', type:'sequence', prompt:'In order', items:['|Mamluk (Slave)','|Khalji','|Tughlaq','|Sayyid','|Lodi']},
  {title:'Mughal Emperors', icon:'👑', type:'sequence', prompt:'In order', items:['|Babur','|Humayun','|Akbar','|Jahangir','|Shah Jahan','|Aurangzeb']},
  {title:'Rulers & Events', icon:'⚔️', type:'pairs', pairs:[['|First Battle of Panipat, 1526','|Babur defeats Ibrahim Lodi'],['|Panipat','|In Haryana'],['|Akbar','|Mansabdari system'],['|Krishnadevaraya','|Vijayanagara'],['|Alauddin Khalji','|Market control'],['|Shah Jahan','|Taj Mahal']]}
]);
add(8, 3, 'The Rise of the Marathas', [
  {title:'Maratha Match', icon:'🚩', type:'pairs', pairs:[['|Shivaji','|Crowned at Raigad, 1674'],['|Ashtapradhan','|Council of eight ministers'],['|Peshwa','|Chief minister'],['|Baji Rao I','|Expanded northward'],['|Third Battle of Panipat','|1761 · vs Ahmad Shah Abdali'],['|Ganimi kava','|Guerrilla warfare']]},
  {title:'Maratha Truths', icon:'🏯', type:'swipe', cards:['T|Shivaji built a strong navy','T|Sea forts like Sindhudurg guarded the coast','F|The Marathas won the Third Battle of Panipat|They lost','T|Many of Shivaji’s forts were built on hills for defence']}
]);
add(8, 4, 'The Colonial Era in India', [
  {title:'Colonial Timeline', icon:'⏳', type:'sequence', prompt:'Earliest → latest', items:['|Battle of Plassey|1757','|Battle of Buxar|1764','|Permanent Settlement|1793','|Revolt of 1857','|Crown takes over|1858']},
  {title:'Colonial Match', icon:'🚂', type:'pairs', pairs:[['|Plassey','|Clive vs Siraj-ud-Daulah'],['|Doctrine of Lapse','|Dalhousie'],['|Drain of wealth','|Dadabhai Naoroji'],['|First passenger train, 1853','|Bombay to Thane'],['|Rani Lakshmibai','|Jhansi, 1857']]}
]);
add(8, 5, "Universal Franchise and India's Electoral System", [
  {title:'Election Facts', icon:'🗳️', type:'gaps', lines:['🗳️ The voting age in India is [18] years.','🏛️ Elections are run by the Election [Commission].','📅 Lok Sabha elections are held every [5] years.'], extra:['21','6']},
  {title:'Election Words', icon:'☑️', type:'pairs', pairs:[['|EVM','|Electronic voting machine'],['|VVPAT','|Paper slip to verify vote'],['|NOTA','|None of the above'],['|Model Code of Conduct','|Rules during elections'],['|Universal adult franchise','|Every adult can vote']]}
]);
add(8, 6, 'The Parliamentary System: Legislature and Executive', [
  {title:'Lok Sabha or Rajya Sabha?', icon:'🏛️', type:'bins',
   bins:['l|🟢|Lok Sabha','r|🔴|Rajya Sabha'],
   items:['l||Members elected directly by people','l||Money bills start here','l||Speaker presides','r||Members elected by state MLAs','r||Never fully dissolved','r||Vice-President chairs','r||One-third retire every 2 years']},
  {title:'Who Is Who', icon:'👤', type:'pairs', pairs:[['|President','|Head of State'],['|Prime Minister','|Head of Government'],['|Council of Ministers','|Runs ministries'],['|Speaker','|Runs Lok Sabha'],['|Parliament','|Lok Sabha + Rajya Sabha + President']]}
]);
add(8, 7, 'Factors of Production', [
  {title:'Four Factors', icon:'🏭', type:'bins',
   bins:['la|🌍|Land','lb|💪|Labour','c|⚙️|Capital','e|💡|Entrepreneur'],
   items:['la||Farm field','la||Water and minerals','lb||Factory worker’s effort','lb||Teacher’s skill','c||Machines and tools','c||Buildings','c||Money invested','e||Person who takes the risk and organises']}
]);
add(8, 'II-1', 'World Geography: Some Glimpses', [
  {title:'World Records', icon:'🌍', type:'pairs', pairs:[['|Amazon','|Largest rainforest'],['|Sahara','|Largest hot desert'],['|Mount Everest','|Highest peak'],['|Pacific','|Largest ocean'],['|Mariana Trench','|Deepest point'],['|Nile','|One of the longest rivers']]}
]);
add(8, 'II-2', "India's Long Road to Independence", [
  {title:'Freedom Timeline', icon:'🇮🇳', type:'sequence', prompt:'Earliest → latest', items:['|Indian National Congress founded|1885','|Partition of Bengal|1905','|Jallianwala Bagh|1919','|Non-Cooperation Movement|1920','|Salt March|1930','|Quit India|1942','|Independence|1947']},
  {title:'Freedom Fighters', icon:'✊', type:'pairs', pairs:[['|Mahatma Gandhi','|Salt March'],['|Subhas Chandra Bose','|Azad Hind Fauj'],['|Bhagat Singh','|Revolutionary, hanged 1931'],['|Bal Gangadhar Tilak','|“Swaraj is my birthright”'],['|Sardar Patel','|United princely states'],['|Sarojini Naidu','|Nightingale of India']]}
]);
add(8, 'II-3', 'A Journey Through Indian Architecture', [
  {title:'Monument Match', icon:'🏛️', type:'pairs', pairs:[['|Sanchi Stupa','|Buddhist'],['|Brihadeshwara','|Chola · Thanjavur'],['|Konark','|Sun temple chariot'],['|Qutub Minar','|Delhi Sultanate'],['|Taj Mahal','|Shah Jahan · Agra'],['|Hampi','|Vijayanagara']]},
  {title:'Temple Styles', icon:'🛕', type:'bins',
   bins:['n|🔺|Nagara|northern style','d|🏯|Dravida|southern style'],
   items:['n||Curved shikhara','n||Khajuraho temples','d||Tall gateway (gopuram)','d||Pyramid-like vimana','d||Meenakshi temple, Madurai','d||Brihadeshwara']}
]);
add(8, 'II-4', 'The Role of the Judiciary in Our Society', [
  {title:'Court Ladder', icon:'⚖️', type:'sequence', prompt:'Highest → lowest', items:['|Supreme Court','|High Court','|District Court']},
  {title:'Justice Words', icon:'🧑‍⚖️', type:'pairs', pairs:[['|PIL','|Case filed for public good'],['|Lok Adalat','|Quick, friendly settlement'],['|Independent judiciary','|Free from government pressure'],['|Appeal','|Ask a higher court to review'],['|Free legal aid','|Help for those who can’t pay']]}
]);
add(8, 'II-5', 'Citizenship: Rights and Duties', [
  {title:'Right or Duty?', icon:'📜', type:'bins',
   bins:['r|🛡️|Fundamental Right','d|🤲|Fundamental Duty'],
   items:['r||Equality before law','r||Freedom of speech','r||Freedom of religion','r||Right to Constitutional Remedies','d||Respect the National Flag','d||Protect the environment','d||Promote harmony','d||Value our heritage']},
  {title:'Rights Truths', icon:'⚖️', type:'swipe', cards:['T|Ambedkar called the Right to Constitutional Remedies the heart of the Constitution','T|Child labour in factories is banned','F|Rights come without any duties|Rights and duties go together','T|Free and compulsory education is a right for children aged 6–14']}
]);
add(8, 'II-6', 'Dynamics of Population', [
  {title:'Population Words', icon:'👥', type:'gaps', lines:['📋 India’s Census is held every [10] years.','⚖️ Sex ratio = females per [1000] males.','📏 Density = people per square [kilometre].'], extra:['5','100']},
  {title:'Population Truths', icon:'🌏', type:'swipe', cards:['T|India has the world’s largest population','T|If birth rate > death rate, population grows','F|Population is spread evenly across India|Plains are crowded, deserts and hills less so','T|Kerala has more females than males per 1000']}
]);
add(8, 'II-7', "India's Urban Landscape", [
  {title:'City Truths', icon:'🏙️', type:'swipe', cards:['T|More and more Indians live in cities','T|Migration from villages adds to urban growth','T|Metro rail reduces road traffic','F|Cities need no planning|Unplanned growth leads to slums and traffic']}
]);
add(8, 'II-8', 'Cultural Currents: 13th to 17th Centuries', [
  {title:'Saints & Poets', icon:'🎶', type:'pairs', pairs:[['|Kabir','|Dohas against empty ritual'],['|Mirabai','|Devotion to Krishna'],['|Guru Nanak','|Founder of Sikhism'],['|Tulsidas','|Ramcharitmanas'],['|Nizamuddin Auliya','|Chishti Sufi saint, Delhi'],['|Amir Khusrau','|Poet, qawwali']]}
]);

/* ======================= CLASS 9 (Part 1) ======================= */
add(9, 1, 'Understanding Social Science', [
  {title:'Four Branches', icon:'🧭', type:'pairs', pairs:[['|History','|The past'],['|Geography','|Earth and places'],['|Political Science','|Government and power'],['|Economics','|Resources and choices']]}
]);
add(9, 2, "Shaping of the Earth's Surface", [
  {title:"Earth's Layers", icon:'🌍', type:'sequence', prompt:'Outside → centre', items:['|Crust','|Mantle','|Outer core|liquid','|Inner core|solid']},
  {title:'Inside or Outside Forces?', icon:'🌋', type:'bins',
   bins:['en|🌋|Endogenic|from inside','ex|🌬️|Exogenic|on the surface'],
   items:['en||Earthquakes','en||Volcanoes','en||Folding of mountains','ex||Weathering','ex||River erosion','ex||Wind erosion','ex||Glaciers carving valleys']},
  {title:'Plate Truths', icon:'🧩', type:'swipe', cards:['T|The Himalayas formed when the Indian plate pushed into the Eurasian plate','T|Earthquakes are common near plate boundaries','F|Earth’s crust is one solid unbroken piece|It is broken into plates','T|Volcanoes form where magma reaches the surface']}
]);
add(9, 3, 'Atmosphere and Climate', [
  {title:'Layers of the Atmosphere', icon:'☁️', type:'sequence', prompt:'Ground → space', items:['|Troposphere|weather','|Stratosphere|ozone','|Mesosphere|meteors burn','|Thermosphere','|Exosphere']},
  {title:'Air Truths', icon:'🌬️', type:'swipe', cards:['T|Nitrogen is the largest gas in air','T|Weather happens in the troposphere','T|The ozone layer lies in the stratosphere','F|Temperature always rises with height in the troposphere|It falls']}
]);
add(9, 4, 'Early Humans and the Beginning of Civilization', [
  {title:'Civilisations & Rivers', icon:'🏺', type:'pairs', pairs:[['|Harappan','|Indus & Sarasvati'],['|Egyptian','|Nile'],['|Mesopotamian','|Tigris & Euphrates'],['|Chinese','|Huang He (Yellow River)']]},
  {title:'Stone Ages', icon:'🪨', type:'sequence', prompt:'Earliest → latest', items:['|Palaeolithic|old stone age','|Mesolithic|middle','|Neolithic|farming begins','|Chalcolithic|copper + stone']},
  {title:'Early Human Truths', icon:'🔥', type:'swipe', cards:['T|Farming led to settled villages','T|Bhimbetka has prehistoric rock paintings','F|Early humans built cities first|They were hunter-gatherers first','T|Neolithic people began farming and keeping animals']}
]);
add(9, 5, 'State and Society up to 1000 CE', [
  {title:'Big Eras', icon:'⏳', type:'sequence', prompt:'Earliest → latest', items:['|Mahajanapadas','|Mauryas','|Guptas','|Harshavardhana']},
  {title:'State Truths', icon:'🏛️', type:'swipe', cards:['T|Kings collected taxes to run the state','T|Guilds (shrenis) organised traders and craftspeople','T|Sangam texts describe Tamil society','T|Coins help historians date kingdoms']}
]);
add(9, 6, 'Understanding Democracy', [
  {title:'Democracy Words', icon:'🗳️', type:'pairs', pairs:[['|Athens','|Early direct democracy'],['|Vaishali (Licchavis)','|Early republic in India'],['|Direct democracy','|People decide directly'],['|Representative democracy','|People elect representatives'],['|Rule of law','|Law applies to all']]},
  {title:'Democratic or Not?', icon:'⚖️', type:'bins',
   bins:['y|✅|Democratic feature','n|❌|Not democratic'],
   items:['y||Free and fair elections','y||Freedom of speech','y||Independent courts','n||Only one party allowed','n||Ruler can’t be questioned','n||Media censored']}
]);
add(9, 7, 'Elections', [
  {title:'FPTP or PR?', icon:'🗳️', type:'bins',
   bins:['f|🥇|First Past the Post','p|📊|Proportional Representation'],
   items:['f||Lok Sabha elections','f||State Assembly elections','f||UK House of Commons','p||Rajya Sabha elections','p||President of India election','p||Israel’s parliament']},
  {title:'Election Truths', icon:'☑️', type:'swipe', cards:['T|In FPTP, the candidate with the most votes wins','T|The Election Commission is independent','T|Lok Sabha elections were postponed during the Emergency (1975–77)','F|In India you can vote at 16|The voting age is 18']}
]);
add(9, 8, 'Building Blocks in Economics: The Problem of Choice', [
  {title:'Economics Words', icon:'⚖️', type:'pairs', pairs:[['|Scarcity','|Limited resources, unlimited wants'],['|Opportunity cost','|Next best option given up'],['|Trade-off','|Giving up one thing to get another'],['|Need','|Must have to live'],['|Want','|Nice to have']]},
  {title:'Need or Want?', icon:'🛍️', type:'bins',
   bins:['n|🍚|Need','w|🎮|Want'],
   items:['n||Food','n||Clean water','n||Shelter','w||Video game','w||Designer shoes','w||Second phone']}
]);
add(9, 9, 'The Price Puzzle: What Drives the Market', [
  {title:'Price Truths', icon:'📈', type:'swipe', cards:['T|When price rises, quantity demanded usually falls','T|Equilibrium is where demand meets supply','T|A bad harvest raises vegetable prices','F|More sellers for the same buyers raises the price|It usually lowers it']},
  {title:'Up or Down?', icon:'🔼', type:'bins',
   bins:['u|🔼|Price likely goes up','d|🔽|Price likely goes down'],
   items:['u||Onion crop fails','u||Wedding season raises gold demand','d||Bumper wheat harvest','d||Many new phone brands launch']}
]);

/* ======================= CLASS 10 ======================= */
add(10, 'H1', 'The Rise of Nationalism in Europe', [
  {title:'Europe Timeline', icon:'🇪🇺', type:'sequence', prompt:'Earliest → latest', items:['|French Revolution|1789','|Treaty of Vienna|1815','|Revolutions of 1848','|Unification of Italy|1861','|Unification of Germany|1871']},
  {title:'Makers of Nations', icon:'🏳️', type:'pairs', pairs:[['|Giuseppe Mazzini','|Young Italy'],['|Garibaldi','|Red Shirts'],['|Otto von Bismarck','|Unified Germany'],['|Marianne','|Symbol of France'],['|Germania','|Symbol of Germany'],['|Zollverein','|Customs union']]}
]);
add(10, 'H2', 'Nationalism in India', [
  {title:'Freedom Struggle', icon:'🇮🇳', type:'sequence', prompt:'Earliest → latest', items:['|Champaran|1917','|Jallianwala Bagh|1919','|Non-Cooperation|1920','|Chauri Chaura|1922','|Simon Commission|1928','|Salt March|1930']},
  {title:'Movements Match', icon:'✊', type:'pairs', pairs:[['|Champaran','|Indigo farmers'],['|Kheda','|Peasants, crop failure'],['|Ahmedabad 1918','|Mill workers'],['|Poona Pact 1932','|Gandhi and Ambedkar'],['|Alluri Sitarama Raju','|Gudem hills rebellion'],['|Rowlatt Act','|Detention without trial']]}
]);
add(10, 'H3', 'The Making of a Global World', [
  {title:'Global Match', icon:'🌐', type:'pairs', pairs:[['|Silk routes','|Trade between Asia and Europe'],['|Corn Laws','|Britain’s grain import limits'],['|Rinderpest','|Cattle plague in Africa'],['|Great Depression','|Began 1929'],['|Bretton Woods','|IMF and World Bank'],['|Indentured labour','|Workers on contract abroad']]}
]);
add(10, 'H4', 'The Age of Industrialisation', [
  {title:'Industry Match', icon:'🏭', type:'pairs', pairs:[['|Spinning jenny','|James Hargreaves'],['|Steam engine (improved)','|James Watt'],['|Proto-industrialisation','|Home production before factories'],['|Jobber','|Recruited mill workers'],['|Gomastha','|Agent over weavers'],['|Dwarkanath Tagore','|Indian industrialist']]}
]);
add(10, 'H5', 'Print Culture and the Modern World', [
  {title:'Story of Print', icon:'📰', type:'sequence', prompt:'Earliest → latest', items:['|Woodblock printing in China','|Gutenberg’s press|1430s','|Printing press in Goa|16th century','|Vernacular Press Act|1878']},
  {title:'Print Truths', icon:'📚', type:'swipe', cards:['T|The Diamond Sutra is an early printed book','T|Print helped spread new ideas fast','F|Print reached India before Europe|Portuguese brought it to Goa in the 16th century','T|Print helped spread nationalist ideas in India']}
]);
add(10, 'G1', 'Resources and Development', [
  {title:'Use Forever?', icon:'♻️', type:'bins',
   bins:['r|♻️|Renewable','n|⏳|Non-renewable'],
   items:['r|☀️|Solar energy','r|🌬️|Wind','r|💧|Water','r|🌳|Forests','r|🐄|Wildlife','n|⚫|Coal','n|⛽|Petroleum','n|🔥|Natural gas','n|⛏️|Minerals']},
  {title:'Soil Types', icon:'🟤', type:'pairs', pairs:[['|Alluvial soil','|Northern plains · very fertile'],['|Black soil','|Cotton · Deccan'],['|Red soil','|Iron makes it red'],['|Laterite soil','|Heavy rain · tea, cashew'],['|Arid soil','|Sandy · Rajasthan']]}
]);
add(10, 'G2', 'Forest and Wildlife Resources', [
  {title:'Conservation Match', icon:'🐅', type:'pairs', pairs:[['|Project Tiger','|1973'],['|Chipko movement','|Himalayan forests'],['|Bishnois','|Protect blackbuck, Rajasthan'],['|Joint Forest Management','|Odisha, 1988'],['|Reserved forests','|Most protected'],['|Sacred groves','|Forests saved by faith']]}
]);
add(10, 'G3', 'Water Resources', [
  {title:'Dams & Rivers', icon:'💧', type:'pairs', pairs:[['|Bhakra Nangal','|Sutlej'],['|Hirakud','|Mahanadi'],['|Sardar Sarovar','|Narmada'],['|Narmada Bachao Andolan','|Protest against big dam'],['|Guls / kuls','|Hill water channels'],['|Bamboo drip irrigation','|Meghalaya']]}
]);
add(10, 'G4', 'Agriculture', [
  {title:'Kharif, Rabi or Zaid?', icon:'🌾', type:'bins',
   bins:['k|🌧️|Kharif|sown with monsoon','r|❄️|Rabi|sown in winter','z|☀️|Zaid|short summer season'],
   items:['k|🍚|Paddy','k|🌽|Maize','k|☁️|Cotton','k|🥜|Groundnut','r|🌾|Wheat','r|🧆|Gram','r|🌼|Mustard','z|🍉|Watermelon','z|🥒|Cucumber']}
]);
add(10, 'G5', 'Minerals and Energy Resources', [
  {title:'Mineral Match', icon:'⛏️', type:'pairs', pairs:[['|Bauxite','|Aluminium'],['|Haematite','|Best iron ore'],['|Mica','|Electrical industry'],['|Neyveli','|Lignite coal'],['|Jharia','|Coal'],['|Mumbai High','|Petroleum']]},
  {title:'Energy Type', icon:'⚡', type:'bins',
   bins:['c|🏭|Conventional','n|🌞|Non-conventional'],
   items:['c||Coal','c||Petroleum','c||Natural gas','c||Firewood','n||Solar','n||Wind','n||Tidal','n||Geothermal','n||Biogas']}
]);
add(10, 'G6', 'Manufacturing Industries', [
  {title:'Industry Type', icon:'🏭', type:'bins',
   bins:['a|🌾|Agro-based','m|⛏️|Mineral-based'],
   items:['a||Cotton textile','a||Jute','a||Sugar','a||Edible oil','m||Iron and steel','m||Cement','m||Aluminium smelting']}
]);
add(10, 'G7', 'Lifelines of National Economy', [
  {title:'Transport Match', icon:'🚆', type:'pairs', pairs:[['|Golden Quadrilateral','|Delhi–Kolkata–Chennai–Mumbai'],['|North–South corridor','|Srinagar to Kanyakumari'],['|East–West corridor','|Silchar to Porbandar'],['|Kandla (Deendayal)','|Tidal port'],['|Pawan Hans','|Helicopter service'],['|Pipelines','|Oil and gas']]}
]);
add(10, 'P1', 'Power Sharing', [
  {title:'Sharing Power', icon:'⚖️', type:'pairs', pairs:[['|Belgium','|Community government'],['|Sri Lanka','|Majoritarianism'],['|Horizontal sharing','|Legislature, executive, judiciary'],['|Vertical sharing','|Union, state, local'],['|Coalition government','|Parties share power']]}
]);
add(10, 'P2', 'Federalism', [
  {title:'Which List?', icon:'📋', type:'bins',
   bins:['u|🇮🇳|Union List','s|🏢|State List','c|🤝|Concurrent List'],
   items:['u||Defence','u||Banking','u||Foreign affairs','s||Police','s||Agriculture','s||Trade within a state','c||Education','c||Forests','c||Trade unions']},
  {title:'Federal Truths', icon:'🗺️', type:'swipe', cards:['T|The 73rd Amendment strengthened Panchayati Raj','T|Residuary subjects go to the Union','F|States can change the Constitution alone|Both levels must agree','T|India has both a Union government and State governments']}
]);
add(10, 'P3', 'Gender, Religion and Caste', [
  {title:'Key Ideas', icon:'⚖️', type:'pairs', pairs:[['|Feminist','|Believes in equal rights for women and men'],['|Patriarchy','|System that values men more'],['|Secular state','|No official religion'],['|Communalism','|Using religion to divide'],['|Sexual division of labour','|Housework seen as women’s work']]}
]);
add(10, 'P4', 'Political Parties', [
  {title:'Party Systems', icon:'🗳️', type:'pairs', pairs:[['|One-party system','|China'],['|Two-party system','|USA, UK'],['|Multi-party system','|India'],['|Recognised party','|Status from Election Commission'],['|Anti-defection law','|Stops switching parties after election']]}
]);
add(10, 'P5', 'Outcomes of Democracy', [
  {title:'Democracy Truths', icon:'🏛️', type:'swipe', cards:['T|Democracy gives people dignity and freedom','T|Democracy is accountable to citizens','F|Democracy removes all poverty quickly|Results take time','T|Transparency means citizens can check decisions']}
]);
add(10, 'E1', 'Development', [
  {title:'Measuring Development', icon:'📊', type:'pairs', pairs:[['|Per capita income','|Total income ÷ population'],['|HDI','|Published by UNDP'],['|IMR','|Infant deaths per 1000 live births'],['|Literacy rate','|% of people 7+ who can read'],['|Sustainable development','|Meet needs without harming the future']]}
]);
add(10, 'E2', 'Sectors of the Indian Economy', [
  {title:'Organised or Unorganised?', icon:'🏢', type:'bins',
   bins:['o|🏢|Organised','u|🛺|Unorganised'],
   items:['o||Government school teacher','o||Bank clerk','o||Factory worker with contract','u||Daily wage labourer','u||Street vendor','u||Rickshaw puller']},
  {title:'Sector Words', icon:'🏭', type:'pairs', pairs:[['|Primary sector','|Agriculture'],['|Secondary sector','|Manufacturing'],['|Tertiary sector','|Services'],['|MGNREGA','|100 days of work'],['|Disguised unemployment','|More workers than needed']]}
]);
add(10, 'E3', 'Money and Credit', [
  {title:'Formal or Informal?', icon:'🏦', type:'bins',
   bins:['f|🏦|Formal credit','i|🤝|Informal credit'],
   items:['f||Banks','f||Cooperatives','i||Moneylenders','i||Traders','i||Relatives and friends']},
  {title:'Credit Words', icon:'💳', type:'pairs', pairs:[['|Collateral','|Asset kept as security'],['|Double coincidence of wants','|Problem with barter'],['|SHG','|Small savings group'],['|RBI','|Supervises banks'],['|Debt trap','|Can’t repay loans']]}
]);
add(10, 'E4', 'Globalisation and the Indian Economy', [
  {title:'Global Words', icon:'🌐', type:'pairs', pairs:[['|MNC','|Company in many countries'],['|WTO','|Rules for world trade'],['|Liberalisation','|1991 reforms'],['|Trade barrier','|Tax on imports'],['|SEZ','|Special economic zone']]}
]);
add(10, 'E5', 'Consumer Rights', [
  {title:'Quality Marks', icon:'🏷️', type:'pairs', pairs:[['|ISI','|Industrial goods'],['|Agmark','|Farm products'],['|Hallmark','|Gold jewellery'],['|COPRA','|Consumer Protection Act, 1986'],['|Consumer court','|Hears complaints']]},
  {title:'Consumer Rights', icon:'🛒', type:'gaps', lines:['🛡️ The right to [safety] protects from dangerous goods.','ℹ️ The right to be [informed] lets us know price and expiry.','🗂️ The right to seek [redressal] means getting compensation.'], extra:['choose','vote']}
]);
})();
