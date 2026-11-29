/* HUMANITIES — Classes 11–12: History, Political Science, Geography (NCERT, rationalised) */
(function(){
const add = (cls, subject, icon, chapter, games) => QR.add({cls, subject, icon, chapter, games});
const HI = 'History', PS = 'Political Science', GE = 'Geography';

/* ======================= HISTORY 11: Themes in World History ======================= */
add(11, HI, '🏺', 'Writing and City Life', [
  {title:'Mesopotamia Match', icon:'🏺', type:'pairs', pairs:[['|Cuneiform','|Wedge-shaped writing on clay'],['|Uruk','|One of the earliest cities'],['|Ziggurat','|Stepped temple tower'],['|Gilgamesh','|Epic hero-king'],['|Mari','|Palace city on the Euphrates'],['|Tigris & Euphrates','|Rivers of Mesopotamia']]},
  {title:'City Life Truths', icon:'💡', type:'swipe', cards:['T|Writing began for keeping accounts','T|Mesopotamians divided the hour into 60 minutes','F|Mesopotamia means “land of mountains”|“Land between rivers”','T|Clay tablets have survived for thousands of years']}
]);
add(11, HI, '🏛️', 'An Empire Across Three Continents', [
  {title:'Roman World', icon:'🏛️', type:'pairs', pairs:[['|Augustus','|First emperor, 27 BCE'],['|Principate','|Rule by the “first citizen”'],['|Senate','|Body of wealthy elites'],['|Latin and Greek','|Main languages'],['|Constantine','|Made Christianity favoured'],['|Mediterranean','|Heart of the empire']]},
  {title:'Rome Truths', icon:'💡', type:'swipe', cards:['T|The empire spread over Europe, Asia and Africa','T|Slavery was widespread in the Roman economy','F|Rome had no army|The army was very powerful','T|Constantinople became a new capital']}
]);
add(11, HI, '🐎', 'Nomadic Empires', [
  {title:'Mongol Match', icon:'🐎', type:'pairs', pairs:[['|Genghis Khan','|United the Mongols, 1206'],['|Yasa','|Mongol law code'],['|Yam','|Courier relay system'],['|Ulus','|Territory given to descendants'],['|Silk Road','|Trade route the Mongols protected']]},
  {title:'Nomad Truths', icon:'💡', type:'swipe', cards:['T|The Mongols were pastoral nomads of the steppes','T|Mongol armies were organised in units of ten (decimal system)','F|The Mongols destroyed all trade|They encouraged trade along the Silk Road','T|Genghis Khan’s grandsons ruled vast regions']}
]);
add(11, HI, '🏰', 'The Three Orders', [
  {title:'Medieval Europe', icon:'🏰', type:'pairs', pairs:[['|First order','|Clergy'],['|Second order','|Nobility'],['|Third order','|Peasants'],['|Manor','|Lord’s estate'],['|Serf','|Peasant bound to the land'],['|Knight','|Mounted warrior']]},
  {title:'Feudal Truths', icon:'💡', type:'swipe', cards:['T|Feudalism was based on land and service','T|The Church collected a tithe','F|Serfs could leave the manor freely|They were tied to the land','T|Towns grew as trade revived']}
]);
add(11, HI, '🎨', 'Changing Cultural Traditions', [
  {title:'Renaissance People', icon:'🎨', type:'pairs', pairs:[['|Leonardo da Vinci','|Mona Lisa'],['|Michelangelo','|Sistine Chapel ceiling'],['|Martin Luther','|Protestant Reformation, 1517'],['|Gutenberg','|Printing press'],['|Copernicus','|Earth moves around the Sun'],['|Humanism','|Focus on human potential']]},
  {title:'Renaissance Truths', icon:'💡', type:'swipe', cards:['T|The Renaissance began in Italian cities','T|Print spread new ideas quickly','F|Renaissance artists ignored the human body|They studied it closely','T|Florence was a centre of art and learning']}
]);
add(11, HI, '🌎', 'Displacing Indigenous Peoples', [
  {title:'Indigenous Peoples', icon:'🌎', type:'pairs', pairs:[['|Native Americans','|North America'],['|Aborigines','|Australia'],['|Gold rush','|Drew settlers westward'],['|Reservations','|Land set aside for natives'],['|Terra nullius','|Claim that land belonged to no one']]},
  {title:'Displacement Truths', icon:'💡', type:'swipe', cards:['T|Settlers took land from native peoples','T|Many native languages and cultures were lost','F|Indigenous people welcomed losing their land|They resisted','T|Australia later apologised to the Stolen Generations']}
]);
add(11, HI, '🗾', 'Paths to Modernisation', [
  {title:'Japan & China', icon:'🗾', type:'pairs', pairs:[['|Meiji Restoration','|Japan, 1868'],['|Commodore Perry','|Opened Japan, 1853'],['|1911 Revolution','|End of China’s Qing dynasty'],['|Sun Yat-sen','|Father of modern China'],['|Mao Zedong','|People’s Republic, 1949']]},
  {title:'Modern Timeline', icon:'⏳', type:'sequence', prompt:'Earliest → latest', items:['|Perry arrives in Japan|1853','|Meiji Restoration|1868','|Fall of Qing dynasty|1911','|People’s Republic of China|1949']}
]);

/* ======================= HISTORY 12: Themes in Indian History ======================= */
add(12, HI, '🧱', 'Bricks, Beads and Bones', [
  {title:'Harappan Discoveries', icon:'🧱', type:'pairs', pairs:[['|Harappa','|Daya Ram Sahni, 1921'],['|Mohenjodaro','|R. D. Banerji, 1922'],['|John Marshall','|Director-General of ASI'],['|Chanhudaro','|Bead-making centre'],['|Lothal','|Dockyard'],['|Shortughai','|Settlement in Afghanistan (lapis lazuli)']]},
  {title:'Harappan Truths', icon:'💡', type:'swipe', cards:['T|Harappan cities had a citadel and a lower town','T|Seals with animal motifs were used in trade','F|Harappans used iron tools|Copper and bronze','T|The Great Bath is in Mohenjodaro','T|The Harappan script is still not deciphered']}
]);
add(12, HI, '👑', 'Kings, Farmers and Towns', [
  {title:'Early States', icon:'👑', type:'pairs', pairs:[['|James Prinsep','|Deciphered Brahmi, 1838'],['|Devanampiya Piyadassi','|Title of Ashoka'],['|Magadha','|Most powerful mahajanapada'],['|Punch-marked coins','|Earliest coins'],['|Megasthenes','|Greek envoy at Mauryan court'],['|Prashasti','|Poem praising a king']]},
  {title:'Early State Truths', icon:'💡', type:'swipe', cards:['T|There were 16 mahajanapadas','T|Iron ploughs increased farm output','T|Ashoka’s inscriptions were mostly in Prakrit','F|Gupta rulers issued no coins|They issued gold coins']}
]);
add(12, HI, '👨‍👩‍👧', 'Kinship, Caste and Class', [
  {title:'Family & Society Words', icon:'👨‍👩‍👧', type:'pairs', pairs:[['|Patriliny','|Descent through the father'],['|Matriliny','|Descent through the mother'],['|Endogamy','|Marriage within a group'],['|Exogamy','|Marriage outside a group'],['|Gotra','|Lineage named after a sage'],['|Critical edition of Mahabharata','|V. S. Sukthankar, 1919']]}
]);
add(12, HI, '🛕', 'Thinkers, Beliefs and Buildings', [
  {title:'Buddhist Words', icon:'☸️', type:'pairs', pairs:[['|Tipitaka','|Vinaya, Sutta, Abhidhamma'],['|Sangha','|Community of monks and nuns'],['|Mahayana','|Bodhisattvas, Buddha images'],['|Sanchi stupa','|Preserved with Begums of Bhopal’s help'],['|Mahavira','|24th Tirthankara']]},
  {title:'Parts of a Stupa', icon:'🛕', type:'pairs', pairs:[['|Anda','|Hemispherical mound'],['|Harmika','|Balcony-like top'],['|Chhatri','|Umbrella on top'],['|Vedika','|Railing around'],['|Torana','|Gateway']]}
]);
add(12, HI, '🧭', 'Through the Eyes of Travellers', [
  {title:'Travellers', icon:'🧭', type:'pairs', pairs:[['|Al-Biruni','|Kitab-ul-Hind'],['|Ibn Battuta','|Rihla'],['|François Bernier','|Travels in the Mughal Empire'],['|Al-Biruni came from','|Khwarizm (Uzbekistan)'],['|Ibn Battuta came from','|Morocco']]},
  {title:'Who Came First?', icon:'⏳', type:'sequence', prompt:'Earliest → latest', items:['|Al-Biruni|11th century','|Ibn Battuta|14th century','|François Bernier|17th century']}
]);
add(12, HI, '🪔', 'Bhakti–Sufi Traditions', [
  {title:'Saints & Traditions', icon:'🪔', type:'pairs', pairs:[['|Alvars','|Devotees of Vishnu'],['|Nayanars','|Devotees of Shiva'],['|Basavanna','|Virashaiva (Lingayat)'],['|Chishti silsila','|Sufi order, Ajmer'],['|Khanqah','|Sufi hospice'],['|Guru Nanak','|Founder of Sikhism']]},
  {title:'Bhakti or Sufi?', icon:'🕌', type:'bins', bins:['b|🪔|Bhakti','s|🕌|Sufi'],
    items:['b||Kabir','b||Mirabai','b||Alvars','s||Moinuddin Chishti','s||Nizamuddin Auliya','s||Qawwali at a dargah']}
]);
add(12, HI, '🏯', 'An Imperial Capital: Vijayanagara', [
  {title:'Vijayanagara Match', icon:'🏯', type:'pairs', pairs:[['|Founders','|Harihara and Bukka, 1336'],['|Hampi','|Ruins of the capital'],['|Krishnadeva Raya','|Greatest ruler'],['|Battle of Talikota','|1565'],['|Colin Mackenzie','|First survey, 1800'],['|Amara-nayakas','|Military commanders']]},
  {title:'Vijayanagara Truths', icon:'💡', type:'swipe', cards:['T|The Virupaksha temple is in Hampi','T|The city had large water tanks','F|Vijayanagara was a small village|It was a vast imperial capital','T|Horses were imported through west-coast ports']}
]);
add(12, HI, '🌾', 'Peasants, Zamindars and the State', [
  {title:'Mughal Agrarian Words', icon:'🌾', type:'pairs', pairs:[['|Ain-i Akbari','|Abul Fazl'],['|Jins-i kamil','|“Perfect crops” (cash crops)'],['|Raiyat','|Peasant'],['|Zamindar','|Collected revenue'],['|Zabt','|Revenue based on measurement'],['|Panchayat','|Village council']]}
]);
add(12, HI, '🏞️', 'Colonialism and the Countryside', [
  {title:'Colonial Countryside', icon:'🏞️', type:'pairs', pairs:[['|Permanent Settlement','|Bengal, 1793'],['|Jotedars','|Rich peasants of Bengal'],['|Damin-i-Koh','|Land given to Santhals'],['|Paharias','|Hill folk of Rajmahal'],['|Deccan riots','|1875'],['|Fifth Report','|1813, on Company rule']]},
  {title:'Countryside Truths', icon:'💡', type:'swipe', cards:['T|Many zamindaris were auctioned for unpaid revenue','T|Santhals rebelled in 1855–56','F|The Permanent Settlement changed revenue every year|It fixed it permanently','T|Moneylenders gained power in the Deccan']}
]);
add(12, HI, '🔥', 'Rebels and the Raj', [
  {title:'1857 Leaders', icon:'🔥', type:'pairs', pairs:[['|Mangal Pandey','|Barrackpore'],['|Bahadur Shah Zafar','|Declared emperor at Delhi'],['|Rani Lakshmibai','|Jhansi'],['|Nana Sahib','|Kanpur'],['|Begum Hazrat Mahal','|Lucknow'],['|Kunwar Singh','|Arrah, Bihar']]},
  {title:'Road to 1857', icon:'⏳', type:'sequence', prompt:'Earliest → latest', items:['|Subsidiary alliance|1798','|Awadh annexed|1856','|Revolt at Meerut|10 May 1857','|Crown takes over|1858']}
]);
add(12, HI, '🕊️', 'Mahatma Gandhi and the Nationalist Movement', [
  {title:'Gandhi Timeline', icon:'🕊️', type:'sequence', prompt:'Earliest → latest', items:['|Returns from South Africa|1915','|Champaran|1917','|Non-Cooperation|1920','|Dandi March|1930','|Quit India|1942']},
  {title:'Gandhi Truths', icon:'💡', type:'swipe', cards:['T|Gandhi used satyagraha and non-violence','T|The Salt March began at Sabarmati Ashram','F|Gandhi attended all three Round Table Conferences|Only the second','T|Gandhi promoted khadi and charkha']}
]);
add(12, HI, '📘', 'Framing the Constitution', [
  {title:'Constituent Assembly', icon:'📘', type:'pairs', pairs:[['|Objectives Resolution','|Nehru, 13 December 1946'],['|B. R. Ambedkar','|Chair, Drafting Committee'],['|B. N. Rau','|Constitutional adviser'],['|S. N. Mukherjee','|Chief draughtsman'],['|Sittings','|11 sessions, about 3 years']]},
  {title:'Framing Truths', icon:'💡', type:'swipe', cards:['T|The Constitution was adopted on 26 November 1949','T|Debates were held on language and minority rights','F|The Assembly finished in one month|It took almost three years','T|Universal adult franchise was adopted from the start']}
]);

/* ======================= POLITICAL SCIENCE 11 ======================= */
add(11, PS, '📘', 'Constitution: Why and How?', [
  {title:'Making the Constitution', icon:'📘', type:'pairs', pairs:[['|First meeting','|9 December 1946'],['|Drafting Committee chair','|B. R. Ambedkar'],['|Objectives Resolution','|Moved by Nehru'],['|Members chosen by','|Provincial assemblies'],['|Government of India Act 1935','|Many provisions borrowed']]},
  {title:'Borrowed Features', icon:'🌍', type:'pairs', pairs:[['|Parliamentary system','|Britain'],['|Fundamental Rights','|USA'],['|Directive Principles','|Ireland'],['|Liberty, equality, fraternity','|France'],['|Quasi-federal structure','|Canada']]}
]);
add(11, PS, '🛡️', 'Rights in the Indian Constitution', [
  {title:'Writs', icon:'⚖️', type:'pairs', pairs:[['|Habeas corpus','|Produce the detained person'],['|Mandamus','|“We command” — do your duty'],['|Prohibition','|Lower court must stop'],['|Certiorari','|Transfer case to higher court'],['|Quo warranto','|By what authority?']]},
  {title:'Articles', icon:'📜', type:'pairs', pairs:[['|Article 14','|Equality before law'],['|Article 17','|Untouchability abolished'],['|Article 21','|Life and personal liberty'],['|Article 21A','|Right to education'],['|Article 32','|Constitutional remedies'],['|DPSP','|Not enforceable in court']]}
]);
add(11, PS, '🗳️', 'Election and Representation', [
  {title:'Election Words', icon:'🗳️', type:'pairs', pairs:[['|Article 324','|Election Commission'],['|FPTP','|Most votes wins'],['|Proportional representation','|Seats by vote share'],['|Reserved constituencies','|For SC and ST'],['|Delimitation Commission','|Draws constituency boundaries']]},
  {title:'Election Truths', icon:'💡', type:'swipe', cards:['T|India uses FPTP for Lok Sabha','T|The Rajya Sabha uses proportional representation','F|The CEC is elected by voters|Appointed by the President','T|Universal adult franchise was adopted in 1950']}
]);
add(11, PS, '🏛️', 'Executive', [
  {title:'Executive Words', icon:'🏛️', type:'pairs', pairs:[['|President','|Elected by an electoral college'],['|Prime Minister','|Leader of the majority in Lok Sabha'],['|Council of Ministers','|Collectively responsible to Lok Sabha'],['|Pocket veto','|President holds a bill without acting'],['|Permanent executive','|Civil servants']]},
  {title:'Parliamentary or Presidential?', icon:'🌍', type:'bins', bins:['p|🏛️|Parliamentary','pr|🇺🇸|Presidential'],
    items:['p||India','p||United Kingdom','p||Executive from the legislature','pr||United States','pr||President is head of state and government','pr||Fixed term, not removable by no-confidence']}
]);
add(11, PS, '🏛️', 'Legislature', [
  {title:'Parliament Words', icon:'🏛️', type:'pairs', pairs:[['|Money bill','|Introduced only in Lok Sabha'],['|Question hour','|MPs question ministers'],['|Zero hour','|Raise urgent issues'],['|Joint sitting','|Presided by the Speaker'],['|Anti-defection law','|52nd Amendment, 1985'],['|PAC','|Public Accounts Committee']]}
]);
add(11, PS, '⚖️', 'Judiciary', [
  {title:'Court Jurisdiction', icon:'⚖️', type:'pairs', pairs:[['|Original jurisdiction','|Centre vs state disputes'],['|Appellate jurisdiction','|Appeals from lower courts'],['|Advisory jurisdiction','|Article 143'],['|Judicial review','|Check laws against the Constitution'],['|PIL','|Case for the public good'],['|Removal of judges','|Special majority in Parliament']]}
]);
add(11, PS, '🗺️', 'Federalism', [
  {title:'Federal Words', icon:'🗺️', type:'pairs', pairs:[['|Article 356','|President’s rule'],['|Residuary powers','|With the Union'],['|Finance Commission','|Shares taxes'],['|Governor','|Appointed by the President'],['|Concurrent List','|Both can make laws']]},
  {title:'Which List?', icon:'📋', type:'bins', bins:['u|🇮🇳|Union','s|🏢|State','c|🤝|Concurrent'],
    items:['u||Defence','u||Atomic energy','s||Police','s||Public health','c||Education','c||Forests']}
]);
add(11, PS, '🏘️', 'Local Governments', [
  {title:'Local Government Words', icon:'🏘️', type:'pairs', pairs:[['|73rd Amendment','|Rural local bodies (1992)'],['|74th Amendment','|Urban local bodies'],['|State Election Commission','|Holds local elections'],['|State Finance Commission','|Funds for local bodies'],['|Women’s reservation','|One-third of seats'],['|Gram Sabha','|All village voters']]}
]);
add(11, PS, '🌱', 'Constitution as a Living Document', [
  {title:'Amendments & Cases', icon:'🌱', type:'pairs', pairs:[['|Article 368','|Amendment procedure'],['|Kesavananda Bharati','|Basic structure doctrine, 1973'],['|42nd Amendment','|“Socialist, secular” added, 1976'],['|44th Amendment','|Restored many freedoms, 1978'],['|Special majority','|Two-thirds of those present and voting']]}
]);
add(11, PS, '🧭', 'The Philosophy of the Constitution', [
  {title:'Core Ideas', icon:'🧭', type:'swipe', cards:['T|The Constitution protects individual freedom','T|It promotes social justice','T|It protects minority rights','T|Indian secularism keeps a principled distance from all religions','F|It gives special rights to one religion|It treats all equally']}
]);
add(11, PS, '🤔', 'Political Theory: An Introduction', [
  {title:'Thinkers', icon:'🤔', type:'pairs', pairs:[['|Plato','|The Republic'],['|Aristotle','|Politics'],['|Rousseau','|Social Contract'],['|Karl Marx','|Class struggle'],['|Gandhi','|Swaraj'],['|Ambedkar','|Social equality']]}
]);
add(11, PS, '🕊️', 'Freedom', [
  {title:'Freedom Ideas', icon:'🕊️', type:'pairs', pairs:[['|Negative liberty','|Freedom from interference'],['|Positive liberty','|Freedom to develop oneself'],['|Harm principle','|J. S. Mill'],['|Long Walk to Freedom','|Nelson Mandela'],['|Freedom from Fear','|Aung San Suu Kyi']]}
]);
add(11, PS, '⚖️', 'Equality', [
  {title:'Kinds of Equality', icon:'⚖️', type:'bins', bins:['p|🗳️|Political','s|🤝|Social','e|💰|Economic'],
    items:['p||Right to vote for all','p||Right to contest elections','s||Equal access to public places','s||No discrimination by caste','e||Reducing income gaps','e||Fair wages']}
]);
add(11, PS, '🤲', 'Social Justice', [
  {title:'Justice Ideas', icon:'🤲', type:'pairs', pairs:[['|John Rawls','|Veil of ignorance'],['|Equal treatment for equals','|Basic principle'],['|Proportionate justice','|Reward by effort and skill'],['|Special needs','|Extra help for the disadvantaged']]}
]);
add(11, PS, '📜', 'Rights', [
  {title:'Kinds of Rights', icon:'📜', type:'pairs', pairs:[['|Natural rights','|Born with them'],['|Human rights','|For every human being'],['|Legal rights','|Given by law'],['|UDHR','|1948, United Nations'],['|Rights and duties','|Go together']]}
]);
add(11, PS, '🪪', 'Citizenship', [
  {title:'Citizenship Truths', icon:'🪪', type:'swipe', cards:['T|Citizenship means full and equal membership of a political community','T|Refugees often have no state protection','F|Citizens have rights but no duties|Both go together','T|Global citizenship means caring for all humanity']}
]);
add(11, PS, '🇮🇳', 'Nationalism', [
  {title:'Nationalism Truths', icon:'🇮🇳', type:'swipe', cards:['T|A nation is held together by shared beliefs and history','T|National self-determination means a people governing themselves','F|A nation must have one language|India has many','T|Nationalism can unite or divide']}
]);
add(11, PS, '☮️', 'Secularism', [
  {title:'Secularism Models', icon:'☮️', type:'pairs', pairs:[['|Indian secularism','|Principled distance'],['|Western model','|Strict separation of state and religion'],['|Inter-religious equality','|No religion above another'],['|Intra-religious equality','|Equality within a religion']]}
]);

/* ======================= POLITICAL SCIENCE 12 ======================= */
add(12, PS, '🧱', 'The End of Bipolarity', [
  {title:'Soviet Collapse', icon:'🧱', type:'sequence', prompt:'Earliest → latest', items:['|Gorbachev comes to power|1985','|Berlin Wall falls|1989','|Soviet Union breaks up|1991']},
  {title:'Bipolarity Words', icon:'🌍', type:'pairs', pairs:[['|Perestroika','|Restructuring'],['|Glasnost','|Openness'],['|Shock therapy','|Sudden switch to capitalism'],['|CIS','|Commonwealth of Independent States'],['|Warsaw Pact','|Soviet military alliance']]}
]);
add(12, PS, '🌏', 'New Centres of Power', [
  {title:'Power Centres', icon:'🌏', type:'pairs', pairs:[['|European Union','|Common currency, the euro'],['|ASEAN','|Founded 1967'],['|ASEAN Way','|Informal, cooperative style'],['|China’s open door','|Reforms from 1978'],['|Japan','|Major economy, no large army']]}
]);
add(12, PS, '🗺️', 'Contemporary South Asia', [
  {title:'South Asia Match', icon:'🗺️', type:'pairs', pairs:[['|SAARC','|Founded 1985'],['|SAFTA','|South Asian free trade'],['|Indus Waters Treaty','|India–Pakistan, 1960'],['|Farakka','|Ganga water with Bangladesh'],['|Simla Agreement','|1972'],['|Bhutan','|Constitutional monarchy']]}
]);
add(12, PS, '🇺🇳', 'International Organisations', [
  {title:'UN & Others', icon:'🇺🇳', type:'pairs', pairs:[['|United Nations','|Founded 1945'],['|Security Council','|5 permanent members with veto'],['|IMF','|Global financial stability'],['|World Bank','|Development loans'],['|IAEA','|Peaceful nuclear energy'],['|Amnesty International','|Human rights NGO']]},
  {title:'Permanent Member?', icon:'🗳️', type:'bins', bins:['y|✅|Permanent member (P5)','n|❌|Not permanent'],
    items:['y||United States','y||United Kingdom','y||France','y||Russia','y||China','n||India','n||Japan','n||Germany']}
]);
add(12, PS, '🛡️', 'Security in the Contemporary World', [
  {title:'Security Words', icon:'🛡️', type:'pairs', pairs:[['|Traditional security','|Military threats'],['|Non-traditional security','|Disease, terror, climate'],['|Deterrence','|Preventing attack by threat'],['|Arms control','|Limits on weapons'],['|NPT','|1968, nuclear non-proliferation'],['|Human security','|Protecting people, not just states']]}
]);
add(12, PS, '🌳', 'Environment and Natural Resources', [
  {title:'Environment Politics', icon:'🌳', type:'pairs', pairs:[['|Earth Summit','|Rio, 1992'],['|Kyoto Protocol','|1997'],['|Common but differentiated responsibilities','|Richer nations do more'],['|Global commons','|Antarctica, outer space, atmosphere'],['|Indigenous peoples','|Rights over land and resources']]}
]);
add(12, PS, '🌐', 'Globalisation', [
  {title:'Globalisation Truths', icon:'🌐', type:'swipe', cards:['T|Globalisation has economic, political and cultural sides','T|The World Social Forum opposes neo-liberal globalisation','F|Globalisation affects only economics|It affects culture and politics too','T|Technology speeds up global flows']}
]);
add(12, PS, '🇮🇳', 'Challenges of Nation Building', [
  {title:'Nation Building', icon:'🇮🇳', type:'pairs', pairs:[['|Sardar Patel','|Integrated princely states'],['|Hyderabad','|Joined in 1948'],['|States Reorganisation Commission','|1953'],['|Potti Sriramulu','|Fast for Andhra state'],['|Instrument of Accession','|Princely states joined India']]}
]);
add(12, PS, '🗳️', 'Era of One-Party Dominance', [
  {title:'First Elections', icon:'🗳️', type:'pairs', pairs:[['|First general election','|1951–52'],['|Sukumar Sen','|First Chief Election Commissioner'],['|Bharatiya Jana Sangh','|Founded 1951'],['|Swatantra Party','|Founded 1959'],['|Communist government in Kerala','|1957']]}
]);
add(12, PS, '🏗️', 'Politics of Planned Development', [
  {title:'Planning Match', icon:'🏗️', type:'pairs', pairs:[['|Planning Commission','|1950'],['|First Five Year Plan','|Agriculture focus'],['|Second Five Year Plan','|Heavy industry (Mahalanobis)'],['|NITI Aayog','|Replaced Planning Commission, 2015'],['|Operation Flood','|Verghese Kurien']]}
]);
add(12, PS, '🤝', "India's External Relations", [
  {title:'Foreign Policy Match', icon:'🤝', type:'pairs', pairs:[['|Non-Aligned Movement','|Nehru, Nasser, Tito'],['|Panchsheel','|India–China, 1954'],['|Tashkent Agreement','|1966'],['|Bangladesh war','|1971'],['|Pokhran tests','|1974 and 1998']]}
]);
add(12, PS, '🔁', 'Challenges to and Restoration of the Congress System', [
  {title:'1960s–70s Politics', icon:'🔁', type:'pairs', pairs:[['|1967 elections','|Non-Congress governments in many states'],['|“Aya Ram, Gaya Ram”','|Frequent defections'],['|Congress split','|1969'],['|“Garibi Hatao”','|1971 election slogan']]}
]);
add(12, PS, '⚠️', 'The Crisis of Democratic Order', [
  {title:'Emergency Facts', icon:'⚠️', type:'pairs', pairs:[['|Emergency declared','|25 June 1975'],['|Article 352','|National emergency'],['|JP movement','|Jayaprakash Narayan'],['|Shah Commission','|Inquiry into Emergency excesses'],['|1977 election','|Janata Party wins']]}
]);
add(12, PS, '🗺️', 'Regional Aspirations', [
  {title:'Regional Movements', icon:'🗺️', type:'pairs', pairs:[['|Anandpur Sahib Resolution','|1973'],['|Punjab Accord','|1985'],['|Mizo Accord','|1986'],['|Assam movement','|1979–85'],['|Sikkim','|Became a state in 1975']]}
]);
add(12, PS, '🆕', 'Recent Developments in Indian Politics', [
  {title:'Recent Politics', icon:'🆕', type:'pairs', pairs:[['|Mandal Commission','|OBC reservation'],['|Coalition era','|From 1989'],['|NDA','|National Democratic Alliance'],['|UPA','|United Progressive Alliance'],['|2014 election','|First single-party majority since 1984']]}
]);

/* ======================= GEOGRAPHY 11 ======================= */
add(11, GE, '🌍', 'Geography as a Discipline', [
  {title:'Branches of Geography', icon:'🌍', type:'pairs', pairs:[['|Geomorphology','|Landforms'],['|Climatology','|Climate'],['|Hydrology','|Water'],['|Soil geography','|Soils'],['|Population geography','|People'],['|Economic geography','|Economic activities']]}
]);
add(11, GE, '🌌', 'The Origin and Evolution of the Earth', [
  {title:'Origin Facts', icon:'🌌', type:'pairs', pairs:[['|Big Bang','|About 13.7 billion years ago'],['|Nebular hypothesis','|Kant and Laplace'],['|Age of the Earth','|About 4.6 billion years'],['|Light year','|Distance light travels in a year'],['|Expanding universe','|Edwin Hubble']]}
]);
add(11, GE, '🌋', 'Interior of the Earth', [
  {title:'Inside the Earth', icon:'🌋', type:'pairs', pairs:[['|Moho discontinuity','|Crust–mantle boundary'],['|Gutenberg discontinuity','|Mantle–core boundary'],['|Asthenosphere','|Weak upper mantle'],['|Core','|Mostly nickel and iron'],['|Shadow zone','|No direct seismic waves']]},
  {title:'P or S Waves?', icon:'〰️', type:'bins', bins:['p|⚡|P waves','s|〰️|S waves'],
    items:['p||Travel through solids, liquids and gases','p||Arrive first','p||Like sound waves','s||Travel only through solids','s||Arrive later','s||Prove the outer core is liquid']}
]);
add(11, GE, '🧩', 'Distribution of Oceans and Continents', [
  {title:'Plate Boundaries', icon:'🧩', type:'bins', bins:['c|➡️⬅️|Convergent','d|⬅️➡️|Divergent','t|↕️|Transform'],
    items:['c||Himalayas','c||Andes','d||Mid-Atlantic Ridge','d||East African Rift','t||San Andreas Fault']},
  {title:'Drift Words', icon:'🌍', type:'pairs', pairs:[['|Alfred Wegener','|Continental drift, 1912'],['|Pangaea','|Super-continent'],['|Panthalassa','|Mega-ocean'],['|Harry Hess','|Sea-floor spreading'],['|Plate tectonics','|Lithosphere in moving plates']]}
]);
add(11, GE, '⛰️', 'Geomorphic Processes', [
  {title:'Inside or Outside?', icon:'⛰️', type:'bins', bins:['en|🌋|Endogenic','ex|🌬️|Exogenic'],
    items:['en||Earthquakes','en||Volcanism','en||Folding','ex||Weathering','ex||Erosion by rivers','ex||Mass movement']},
  {title:'Weathering Types', icon:'🪨', type:'pairs', pairs:[['|Exfoliation','|Physical (heat and cold)'],['|Oxidation','|Chemical'],['|Plant roots splitting rock','|Biological'],['|Landslide','|Mass movement'],['|Soil formation','|Needs weathering']]}
]);
add(11, GE, '🏞️', 'Landforms and their Evolution', [
  {title:'Agent ↔ Landform', icon:'🏞️', type:'pairs', pairs:[['|Running water','|Meanders, oxbow lakes, deltas'],['|Glaciers','|Cirques, moraines, U-valleys'],['|Wind','|Barchans, mushroom rocks'],['|Groundwater','|Stalactites, sinkholes'],['|Waves','|Sea arches, stacks']]}
]);
add(11, GE, '☁️', 'Composition and Structure of Atmosphere', [
  {title:'Gases in Air', icon:'☁️', type:'pairs', pairs:[['|Nitrogen','|About 78%'],['|Oxygen','|About 21%'],['|Argon','|About 0.93%'],['|Carbon dioxide','|About 0.04%']]},
  {title:'Atmosphere Layers', icon:'🪜', type:'sequence', prompt:'Ground → space', items:['|Troposphere','|Stratosphere','|Mesosphere','|Thermosphere','|Exosphere']}
]);
add(11, GE, '☀️', 'Solar Radiation, Heat Balance and Temperature', [
  {title:'Heat Words', icon:'☀️', type:'pairs', pairs:[['|Insolation','|Incoming solar radiation'],['|Albedo','|Amount reflected'],['|Terrestrial radiation','|Heat from Earth, long-wave'],['|Lapse rate','|Fall of 6.5 °C per km'],['|Temperature inversion','|Warmer air above cooler air'],['|Isotherm','|Line of equal temperature']]}
]);
add(11, GE, '🌀', 'Atmospheric Circulation and Weather Systems', [
  {title:'Wind Words', icon:'🌀', type:'pairs', pairs:[['|Coriolis force','|Deflects winds right in the north'],['|Trade winds','|Towards the equator'],['|Westerlies','|Mid-latitudes'],['|ITCZ','|Low-pressure belt near equator'],['|Jet streams','|Fast high-level winds']]},
  {title:'Same Storm, Different Name', icon:'🌪️', type:'pairs', pairs:[['|Typhoon','|West Pacific'],['|Hurricane','|Atlantic'],['|Cyclone','|Indian Ocean'],['|Willy-willy','|Australia']]}
]);
add(11, GE, '🌧️', 'Water in the Atmosphere', [
  {title:'Rainfall Types', icon:'🌧️', type:'bins', bins:['cv|☀️|Convectional','or|⛰️|Orographic','cy|🌀|Cyclonic'],
    items:['cv||Afternoon rain near the equator','cv||Heated air rises','or||Rain on windward slopes','or||Mountains force air up','cy||Warm and cold air masses meet']},
  {title:'Moisture Words', icon:'💧', type:'pairs', pairs:[['|Dew point','|Air becomes saturated'],['|Frost','|Dew point below freezing'],['|Fog','|Cloud at ground level'],['|Relative humidity','|Actual ÷ possible moisture × 100']]}
]);
add(11, GE, '🌡️', 'World Climate and Climate Change', [
  {title:'Köppen Groups', icon:'🌡️', type:'pairs', pairs:[['|A','|Tropical humid'],['|B','|Dry'],['|C','|Warm temperate'],['|D','|Cold snow forest'],['|E','|Polar'],['|H','|Highland']]},
  {title:'Climate Change Truths', icon:'🔥', type:'swipe', cards:['T|CO₂ is the most important greenhouse gas from human activity','T|Melting ice raises sea levels','F|Climate never changed before humans|It changed naturally too','T|The Kyoto Protocol set targets for rich countries']}
]);
add(11, GE, '🌊', 'Water (Oceans)', [
  {title:'Ocean Floor', icon:'🌊', type:'sequence', prompt:'Coast → deep ocean', items:['|Continental shelf','|Continental slope','|Deep-sea plain','|Ocean trench']},
  {title:'Ocean Truths', icon:'💡', type:'swipe', cards:['T|Average ocean salinity is about 35 parts per thousand','T|The Mariana Trench is the deepest point','F|The Pacific is the smallest ocean|It is the largest','T|Lake Van in Turkey is very salty']}
]);
add(11, GE, '🌀', 'Movements of Ocean Water', [
  {title:'Warm or Cold Current?', icon:'🌡️', type:'bins', bins:['w|🔥|Warm','c|🧊|Cold'],
    items:['w||Gulf Stream','w||Kuroshio','w||Brazil Current','c||Labrador Current','c||Humboldt (Peru) Current','c||Benguela Current','c||Canary Current']},
  {title:'Tide Truths', icon:'🌙', type:'swipe', cards:['T|Spring tides happen at new moon and full moon','T|Neap tides happen at quarter moons','F|Tides are caused only by wind|Mainly by the Moon and Sun','T|Tides help ships enter harbours']}
]);
add(11, GE, '🦋', 'Biodiversity and Conservation', [
  {title:'Biodiversity Words', icon:'🦋', type:'pairs', pairs:[['|Genetic diversity','|Variation within a species'],['|Species diversity','|Number of species'],['|Ecosystem diversity','|Variety of habitats'],['|Hotspot','|Rich and threatened region'],['|IUCN','|Red List of threatened species']]}
]);
add(11, GE, '📍', 'India—Location', [
  {title:'India’s Position', icon:'📍', type:'pairs', pairs:[['|Latitude extent','|8°4′N to 37°6′N'],['|Longitude extent','|68°7′E to 97°25′E'],['|Standard meridian','|82°30′E'],['|Area','|About 3.28 million sq km'],['|Tropic of Cancer','|Passes through the middle']]},
  {title:'Location Truths', icon:'💡', type:'swipe', cards:['T|India is the seventh largest country by area','T|There is about a 2-hour time gap between Arunachal and Gujarat','F|India lies in the Southern Hemisphere|Northern Hemisphere','T|India has a long coastline on three sides']}
]);
add(11, GE, '🏔️', 'Structure and Physiography', [
  {title:'Physiography Words', icon:'🏔️', type:'pairs', pairs:[['|Bhabar','|Pebbly belt at foothills'],['|Terai','|Marshy belt'],['|Bhangar','|Old alluvium'],['|Khadar','|New alluvium'],['|Karewas','|Kashmir valley deposits'],['|Duns','|Longitudinal valleys (Dehradun)']]},
  {title:'Physiographic Division', icon:'🗺️', type:'bins', bins:['h|🏔️|Himalayas','p|🌾|Northern Plains','pl|🟫|Peninsular Plateau','c|🏖️|Coastal Plains'],
    items:['h||Kanchenjunga','h||Shiwaliks','p||Ganga plain','p||Haryana and Punjab plain','pl||Deccan Plateau','pl||Malwa Plateau','c||Konkan coast','c||Coromandel coast']}
]);
add(11, GE, '🏞️', 'Drainage System', [
  {title:'Himalayan or Peninsular?', icon:'🏞️', type:'bins', bins:['h|🏔️|Himalayan river','p|🟫|Peninsular river'],
    items:['h||Ganga','h||Indus','h||Brahmaputra','h||Yamuna','p||Godavari','p||Krishna','p||Kaveri','p||Narmada']},
  {title:'River Facts', icon:'💧', type:'pairs', pairs:[['|Narmada and Tapi','|Flow west through rift valleys'],['|Godavari','|Dakshin Ganga'],['|Brahmaputra','|Tsangpo in Tibet'],['|Himalayan rivers','|Perennial'],['|Peninsular rivers','|Mostly seasonal']]}
]);
add(11, GE, '🌦️', 'Climate', [
  {title:'Climate Words', icon:'🌦️', type:'pairs', pairs:[['|Mango showers','|Pre-monsoon rain, Kerala & Karnataka'],['|Kalbaisakhi','|Evening storms in Bengal'],['|Loo','|Hot winds in north India'],['|Western disturbances','|Winter rain in the north-west'],['|Retreating monsoon','|Oct–Nov rain on Tamil Nadu coast'],['|Mawsynram','|Among the wettest places']]}
]);
add(11, GE, '🌳', 'Natural Vegetation', [
  {title:'Forest Types', icon:'🌳', type:'pairs', pairs:[['|Tropical evergreen','|Western Ghats, Andamans'],['|Tropical deciduous','|Most widespread'],['|Thorn forests','|Rajasthan, dry areas'],['|Montane forests','|Mountain slopes'],['|Mangroves','|Sundarbans']]},
  {title:'Vegetation Truths', icon:'💡', type:'swipe', cards:['T|Teak and sal are deciduous trees','T|Mangroves grow in salty tidal water','F|Evergreen forests shed all leaves in winter|They shed at different times','T|Project Tiger began in 1973']}
]);
add(11, GE, '⚠️', 'Natural Hazards and Disasters', [
  {title:'Disaster Words', icon:'⚠️', type:'pairs', pairs:[['|NDMA','|Disaster Management Act, 2005'],['|Tsunami','|December 2004'],['|Sendai Framework','|2015'],['|Drought','|Long shortage of rain'],['|Landslide','|Mass of earth slides down']]},
  {title:'Natural or Human-made?', icon:'🌍', type:'bins', bins:['n|🌋|Natural','h|🏭|Human-made'],
    items:['n||Earthquake','n||Cyclone','n||Tsunami','h||Industrial gas leak','h||Oil spill','h||Building collapse from poor construction']}
]);

/* ======================= GEOGRAPHY 12 ======================= */
add(12, GE, '🧑‍🌾', 'Human Geography: Nature and Scope', [
  {title:'Approaches', icon:'🧑‍🌾', type:'pairs', pairs:[['|Environmental determinism','|Nature controls humans'],['|Possibilism','|Humans change nature'],['|Neo-determinism','|“Stop and go” — Griffith Taylor'],['|Naturalisation of humans','|Early humans depended on nature']]}
]);
add(12, GE, '👥', 'The World Population', [
  {title:'Push or Pull?', icon:'👥', type:'bins', bins:['p|⬅️|Push factor','l|➡️|Pull factor'],
    items:['p||Unemployment at home','p||Natural disasters','p||Poor living conditions','l||Better jobs in the city','l||Good schools and hospitals','l||Peace and security']},
  {title:'Demographic Transition', icon:'📈', type:'sequence', prompt:'Stage 1 → stage 3', items:['|High birth, high death rate','|High birth, falling death rate','|Low birth, low death rate']}
]);
add(12, GE, '🌱', 'Human Development', [
  {title:'Development Ideas', icon:'🌱', type:'pairs', pairs:[['|Mahbub-ul-Haq','|Human Development Index, 1990'],['|Amartya Sen','|Development as freedom'],['|Four pillars','|Equity, sustainability, productivity, empowerment'],['|HDI dimensions','|Health, education, income']]}
]);
add(12, GE, '🌾', 'Primary Activities', [
  {title:'Farming Types', icon:'🌾', type:'pairs', pairs:[['|Nomadic herding','|Moving with animals'],['|Plantation agriculture','|Tea, coffee, rubber'],['|Mediterranean agriculture','|Citrus, grapes'],['|Kolkhoz','|Collective farms (former USSR)'],['|Mixed farming','|Crops + livestock'],['|Red-collar workers','|Primary sector workers']]}
]);
add(12, GE, '🏭', 'Secondary Activities', [
  {title:'Industry Words', icon:'🏭', type:'pairs', pairs:[['|Footloose industry','|Can locate anywhere'],['|Agro-based industry','|Uses farm raw materials'],['|Joint sector','|Government + private'],['|Blue-collar workers','|Factory workers'],['|Technopolis','|High-tech industrial hub']]}
]);
add(12, GE, '💻', 'Tertiary and Quaternary Activities', [
  {title:'Which Sector?', icon:'💻', type:'bins', bins:['t|🛎️|Tertiary','q|🧠|Quaternary','qn|👔|Quinary'],
    items:['t||Shopkeeper','t||Transport','q||Research and development','q||Information processing','qn||Top government policymakers','qn||CEOs of big firms']},
  {title:'Service Words', icon:'🌐', type:'pairs', pairs:[['|BPO','|Business process outsourcing'],['|KPO','|Knowledge process outsourcing'],['|Medical tourism','|Travel for treatment'],['|Gold-collar','|Quinary workers']]}
]);
add(12, GE, '🚢', 'Transport and Communication', [
  {title:'World Routes', icon:'🚢', type:'pairs', pairs:[['|Trans-Siberian Railway','|St Petersburg to Vladivostok'],['|Suez Canal','|Mediterranean to Red Sea'],['|Panama Canal','|Atlantic to Pacific'],['|Rhine waterway','|Busy European river route'],['|St Lawrence Seaway','|Great Lakes to Atlantic']]}
]);
add(12, GE, '🌐', 'International Trade', [
  {title:'Trade Words', icon:'🌐', type:'pairs', pairs:[['|WTO','|Founded 1995'],['|Balance of trade','|Exports − imports'],['|Dumping','|Selling abroad below cost'],['|OPEC','|Oil-exporting countries'],['|Port','|Gateway of trade']]}
]);
add(12, GE, '👪', 'Population: Distribution, Density, Growth and Composition', [
  {title:'Census 2011 Facts', icon:'👪', type:'pairs', pairs:[['|Sex ratio (India)','|943'],['|Literacy rate','|About 74%'],['|Most populous state','|Uttar Pradesh'],['|Least populous state','|Sikkim'],['|Highest sex ratio','|Kerala'],['|Population density','|382 per sq km']]}
]);
add(12, GE, '🏘️', 'Human Settlements', [
  {title:'Settlement Types', icon:'🏘️', type:'pairs', pairs:[['|Clustered','|Compact, on fertile plains'],['|Semi-clustered','|Grows around a core'],['|Hamleted','|Units called panna, para, dhani'],['|Dispersed','|Hills, forests'],['|Metropolitan city','|1 million+ people']]}
]);
add(12, GE, '🌾', 'Land Resources and Agriculture', [
  {title:'Land Use Words', icon:'🌾', type:'pairs', pairs:[['|Net sown area','|Land cropped at least once'],['|Cropping intensity','|Gross ÷ net cropped area × 100'],['|Current fallow','|Left unsown up to a year'],['|Culturable waste','|Uncultivated for 5+ years'],['|Green Revolution','|Punjab, Haryana first']]}
]);
add(12, GE, '💧', 'Water Resources', [
  {title:'Watershed Programmes', icon:'💧', type:'pairs', pairs:[['|Haryali','|Central watershed scheme'],['|Neeru-Meeru','|Andhra Pradesh'],['|Arvary Pani Sansad','|Rajasthan'],['|Groundwater overuse','|Punjab, Haryana'],['|Rainwater harvesting','|Recharges groundwater']]}
]);
add(12, GE, '⛏️', 'Mineral and Energy Resources', [
  {title:'Energy Places', icon:'⛏️', type:'pairs', pairs:[['|Digboi','|Oldest oil refinery (Assam)'],['|Tarapur','|First nuclear power plant, 1969'],['|Kudankulam','|Nuclear plant, Tamil Nadu'],['|Chota Nagpur','|Mineral-rich plateau'],['|Kudremukh','|Iron ore, Karnataka']]}
]);
add(12, GE, '🌿', 'Planning and Sustainable Development in Indian Context', [
  {title:'Planning Cases', icon:'🌿', type:'pairs', pairs:[['|Indira Gandhi Canal','|Irrigation in the Thar'],['|Bharmaur','|Tribal area of the Gaddis'],['|Brundtland Report','|Our Common Future, 1987'],['|Hill area development','|Special plans for hills'],['|Drought Prone Area Programme','|Help for dry regions']]}
]);
add(12, GE, '🛣️', 'Transport and Communication (India)', [
  {title:'Indian Routes', icon:'🛣️', type:'pairs', pairs:[['|National Waterway 1','|Ganga: Prayagraj to Haldia'],['|National Waterway 2','|Brahmaputra'],['|Konkan Railway','|Opened 1998'],['|HBJ pipeline','|Hazira–Bijaipur–Jagdishpur'],['|Mormugao','|Iron ore port, Goa'],['|Kolkata','|Riverine port']]}
]);
add(12, GE, '📦', 'International Trade (India)', [
  {title:'India Trade Truths', icon:'📦', type:'swipe', cards:['T|India imports large amounts of crude oil','T|IT services are a major export','F|India only exports farm goods|It exports engineering goods, chemicals and services too','T|Most of India’s trade by volume moves through seaports']}
]);
add(12, GE, '♻️', 'Geographical Perspective on Selected Issues and Problems', [
  {title:'Issues Match', icon:'♻️', type:'pairs', pairs:[['|Water pollution','|Ganga and Yamuna'],['|Noise pollution','|Measured in decibels'],['|Dharavi','|Large slum in Mumbai'],['|Jhabua','|Watershed success in MP'],['|Urban waste','|Needs segregation and recycling']]}
]);
})();
