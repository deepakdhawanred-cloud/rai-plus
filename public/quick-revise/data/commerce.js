/* COMMERCE — Classes 11–12: Accountancy, Business Studies, Economics (NCERT, rationalised) */
(function(){
const add = (cls, subject, icon, chapter, games) => QR.add({cls, subject, icon, chapter, games});
const A = 'Accountancy', BS = 'Business Studies', EC = 'Economics';

/* ======================= ACCOUNTANCY 11 ======================= */
add(11, A, '📒', 'Introduction to Accounting', [
  {title:'Accounting Terms', icon:'📒', type:'pairs', pairs:[['|Assets','|Things the business owns'],['|Liabilities','|Amounts the business owes'],['|Capital','|Owner’s investment'],['|Drawings','|Owner takes out for personal use'],['|Revenue','|Income from sales/services'],['|Expense','|Cost of earning revenue']]},
  {title:'Who Uses Accounts?', icon:'👥', type:'pairs', pairs:[['|Owners','|Profit or loss'],['|Creditors','|Can the firm repay?'],['|Government','|Taxes'],['|Investors','|Safety and returns'],['|Management','|Planning and control']]}
]);
add(11, A, '📐', 'Theory Base of Accounting', [
  {title:'Accounting Concepts', icon:'📐', type:'pairs', pairs:[['|Business entity','|Owner and business are separate'],['|Going concern','|Business will continue'],['|Money measurement','|Only money terms recorded'],['|Dual aspect','|Assets = Liabilities + Capital'],['|Matching','|Expenses matched with revenue'],['|Prudence','|No profit anticipated, provide for losses']]},
  {title:'Concept Truths', icon:'💡', type:'swipe', cards:['T|Accrual basis records income when earned, not when cash arrives','T|Consistency means using the same methods year to year','F|Owner’s personal car is shown in the business books|Business entity concept','T|Ind AS are Indian Accounting Standards converged with IFRS']}
]);
add(11, A, '✍️', 'Recording of Transactions-I', [
  {title:'Debit or Credit?', icon:'⚖️', type:'bins', bins:['d|➕|Debit','c|➖|Credit'],
    items:['d||Increase in an asset','d||Increase in an expense','d||Decrease in a liability','d||Drawings','c||Increase in a liability','c||Increase in capital','c||Increase in revenue','c||Decrease in an asset']},
  {title:'Source Documents', icon:'🧾', type:'pairs', pairs:[['|Cash memo','|Cash sale'],['|Invoice','|Credit sale'],['|Debit note','|Sent to supplier on returning goods'],['|Credit note','|Sent to customer who returned goods'],['|Voucher','|Evidence supporting an entry']]}
]);
add(11, A, '📚', 'Recording of Transactions-II', [
  {title:'Which Book?', icon:'📚', type:'pairs', pairs:[['|Cash book','|Cash and bank transactions'],['|Purchases book','|Credit purchase of goods'],['|Sales book','|Credit sale of goods'],['|Purchases return book','|Goods returned to suppliers'],['|Sales return book','|Goods returned by customers'],['|Journal proper','|Everything else']]},
  {title:'Cash Book Truths', icon:'💵', type:'swipe', cards:['T|A contra entry appears on both sides of the cash book','T|Cash book is both a journal and a ledger','F|Credit purchase of machinery goes in the purchases book|Only goods for resale; machinery goes to journal proper','T|The cash column can never show a credit balance']}
]);
add(11, A, '🏦', 'Bank Reconciliation Statement', [
  {title:'Which Shows More?', icon:'🏦', type:'bins', bins:['pb|📘|Passbook shows more','cb|📗|Cash book shows more'],
    items:['pb||Cheques issued, not yet presented','pb||Interest credited by bank','pb||Customer paid directly into bank','cb||Cheques deposited, not yet cleared','cb||Bank charges debited','cb||Bank paid insurance premium directly']},
  {title:'BRS Truths', icon:'💡', type:'swipe', cards:['T|A BRS explains why two balances differ','T|Overdraft means the bank account has a debit balance in the passbook','F|BRS is a part of the ledger|It is a statement, not an account','T|Dishonoured cheques reduce the passbook balance']}
]);
add(11, A, '⚖️', 'Trial Balance and Rectification of Errors', [
  {title:'Does the Trial Balance Catch It?', icon:'🔍', type:'bins', bins:['y|✅|Trial balance disagrees','n|❌|Trial balance still agrees'],
    items:['y||Posting to the wrong side','y||Wrong total of a ledger account','y||Posting only one side of an entry','n||Error of omission','n||Compensating errors','n||Error of principle']},
  {title:'Error Types', icon:'❌', type:'pairs', pairs:[['|Error of omission','|Transaction not recorded'],['|Error of commission','|Wrong amount or account'],['|Error of principle','|Capital vs revenue mix-up'],['|Compensating error','|Two errors cancel out'],['|Suspense account','|Holds the difference for now']]}
]);
add(11, A, '📉', 'Depreciation, Provisions and Reserves', [
  {title:'Depreciation Words', icon:'📉', type:'pairs', pairs:[['|Straight line method','|Same amount every year'],['|Written down value method','|Fixed % on reducing balance'],['|Provision','|Charge for a known liability'],['|Reserve','|Appropriation of profit'],['|Secret reserve','|Hidden reserve'],['|Obsolescence','|Asset out of date']]},
  {title:'Depreciation Formula', icon:'🧮', type:'gaps', lines:['SLM depreciation = (Cost − Scrap value) ÷ [useful life]','Depreciation is charged on [fixed] assets.','Provision for doubtful debts is a [charge] against profit.'], extra:['current','appropriation']}
]);
add(11, A, '📊', 'Financial Statements-I', [
  {title:'Where Does It Go?', icon:'📊', type:'bins', bins:['t|🏪|Trading A/c','p|📈|Profit & Loss A/c','b|⚖️|Balance Sheet'],
    items:['t||Opening stock','t||Purchases','t||Wages','t||Carriage inwards','p||Salaries','p||Rent','p||Carriage outwards','p||Discount allowed','b||Debtors','b||Machinery','b||Creditors','b||Capital']},
  {title:'Profit Formulas', icon:'🧮', type:'gaps', lines:['Gross profit = Sales − [Cost of goods sold]','Net profit = Gross profit − [indirect expenses] + other income','Balance sheet: Assets = Liabilities + [Capital]'], extra:['Purchases','Drawings']}
]);
add(11, A, '🔧', 'Financial Statements-II', [
  {title:'Adjustments', icon:'🔧', type:'pairs', pairs:[['|Outstanding expense','|Add to expense · liability'],['|Prepaid expense','|Deduct from expense · asset'],['|Accrued income','|Add to income · asset'],['|Income received in advance','|Deduct from income · liability'],['|Closing stock','|Trading credit · asset'],['|Bad debts','|Expense in P&L']]}
]);

/* ======================= ACCOUNTANCY 12 ======================= */
add(12, A, '🤝', 'Accounting for Partnership: Basic Concepts', [
  {title:'If the Deed Is Silent', icon:'📜', type:'pairs', pairs:[['|Profit-sharing ratio','|Equal'],['|Interest on capital','|Not allowed'],['|Salary to partners','|No salary'],['|Interest on partner’s loan','|6% per year'],['|Interest on drawings','|Not charged'],['|Indian Partnership Act','|1932']]},
  {title:'Fixed or Fluctuating Capital?', icon:'💰', type:'bins', bins:['f|🔒|Fixed capital','fl|🌊|Fluctuating capital'],
    items:['f||Two accounts per partner','f||Capital balance usually unchanged','f||Current account shows salary, interest, drawings','fl||Only one account per partner','fl||Balance changes every year','fl||All adjustments in the capital account']}
]);
add(12, A, '🔄', 'Reconstitution of a Partnership Firm: Change in Profit Sharing Ratio', [
  {title:'Ratio Formulas', icon:'🧮', type:'gaps', lines:['Sacrificing ratio = Old ratio − [New ratio]','Gaining ratio = New ratio − [Old ratio]','General reserve is shared in the [old] ratio.'], extra:['new','Capital']},
  {title:'Reconstitution Words', icon:'🔄', type:'pairs', pairs:[['|Revaluation account','|Changes in asset and liability values'],['|Goodwill','|Value of reputation'],['|Accumulated profits','|Old partners, old ratio'],['|Sacrificing partner','|Gives up share']]}
]);
add(12, A, '➕', 'Reconstitution of a Partnership Firm: Admission of a Partner', [
  {title:'Goodwill Methods', icon:'💎', type:'pairs', pairs:[['|Average profit method','|Avg profit × years’ purchase'],['|Super profit method','|Super profit × years’ purchase'],['|Capitalisation method','|Capitalised value − net assets'],['|Super profit','|Actual profit − normal profit'],['|Hidden goodwill','|Inferred from capital brought in']]},
  {title:'Admission Truths', icon:'💡', type:'swipe', cards:['T|Premium for goodwill goes to sacrificing partners in sacrificing ratio','T|A new partner gets a share of future profits','F|Revaluation profit goes to the new partner too|Old partners only','T|The new partner may bring capital and goodwill']}
]);
add(12, A, '🚪', 'Reconstitution of a Partnership Firm: Retirement/Death of a Partner', [
  {title:'Retirement Words', icon:'🚪', type:'pairs', pairs:[['|Gaining ratio','|New − old ratio'],['|Executor','|Receives a dead partner’s dues'],['|Joint life policy','|Insurance on partners’ lives'],['|Retiring partner’s loan','|Balance owed after settlement'],['|Profit till date of death','|Based on last year or sales']]},
  {title:'Retirement Truths', icon:'💡', type:'swipe', cards:['T|Continuing partners compensate the retiring partner for goodwill','T|Gaining partners pay in the gaining ratio','F|A retiring partner gets nothing for goodwill|He is paid his share','T|Revaluation is done on retirement too']}
]);
add(12, A, '🔚', 'Dissolution of Partnership Firm', [
  {title:'Order of Payment', icon:'🪜', type:'sequence', prompt:'Settle accounts in order (Section 48)', items:['|Expenses of realisation','|Outside creditors','|Partners’ loans','|Partners’ capitals']},
  {title:'Dissolution Truths', icon:'💡', type:'swipe', cards:['T|A Realisation account is opened on dissolution','T|Assets are sold and liabilities paid','F|Partner’s loan is paid before outside creditors|After them','T|Realisation profit is shared in the profit-sharing ratio']}
]);
add(12, A, '📈', 'Accounting for Share Capital', [
  {title:'Capital Ladder', icon:'🪜', type:'sequence', prompt:'Largest → smallest (usually)', items:['|Authorised capital|max in MoA','|Issued capital','|Subscribed capital','|Called-up capital','|Paid-up capital']},
  {title:'Share Words', icon:'📈', type:'pairs', pairs:[['|Securities premium','|Issue above face value'],['|Forfeiture','|Shares cancelled for unpaid calls'],['|Calls in arrears','|Amount called but unpaid'],['|Calls in advance','|Paid before being called'],['|Private placement','|Offer to a select few'],['|ESOP','|Shares offered to employees']]}
]);
add(12, A, '📃', 'Issue and Redemption of Debentures', [
  {title:'Shares or Debentures?', icon:'📃', type:'bins', bins:['s|📈|Shares','d|📃|Debentures'],
    items:['s||Holder is an owner','s||Gets dividend','s||Has voting rights','d||Holder is a creditor','d||Gets fixed interest','d||Interest is a charge against profit']},
  {title:'Debenture Words', icon:'💡', type:'pairs', pairs:[['|Debenture','|Acknowledgement of a loan'],['|Secured debenture','|Backed by assets'],['|Convertible debenture','|Can become shares'],['|Redemption','|Repaying debentures'],['|Collateral security','|Extra security for a loan']]}
]);
add(12, A, '🏢', 'Financial Statements of a Company', [
  {title:'Schedule III Heads', icon:'🏢', type:'bins', bins:['sf|👥|Shareholders’ funds','ncl|🏦|Non-current liabilities','cl|⏳|Current liabilities','nca|🏭|Non-current assets','ca|💵|Current assets'],
    items:['sf||Share capital','sf||Reserves and surplus','ncl||Long-term borrowings','ncl||Debentures','cl||Trade payables','cl||Short-term provisions','nca||Property, plant & equipment','nca||Intangible assets','ca||Inventories','ca||Trade receivables','ca||Cash and cash equivalents']}
]);
add(12, A, '🔎', 'Analysis of Financial Statements', [
  {title:'Analysis Tools', icon:'🔎', type:'pairs', pairs:[['|Comparative statement','|Two years side by side'],['|Common-size statement','|Each item as % of a total'],['|Ratio analysis','|Relations between items'],['|Cash flow analysis','|Cash in and out'],['|Trend analysis','|Changes over many years']]},
  {title:'Analysis Truths', icon:'💡', type:'swipe', cards:['T|Analysis helps compare firms','F|Financial statements show everything about a firm|They ignore non-money factors','T|Common-size P&L shows items as % of revenue','T|Price changes can make comparisons misleading']}
]);
add(12, A, '➗', 'Accounting Ratios', [
  {title:'Ratio Formulas', icon:'➗', type:'pairs', pairs:[['|Current ratio','|Current assets ÷ current liabilities'],['|Quick ratio','|Quick assets ÷ current liabilities'],['|Debt-equity ratio','|Long-term debt ÷ equity'],['|Inventory turnover','|COGS ÷ average inventory'],['|Gross profit ratio','|GP ÷ revenue × 100'],['|Ideal current ratio','|2 : 1']]},
  {title:'Ratio Type', icon:'🗂️', type:'bins', bins:['l|💧|Liquidity','s|🛡️|Solvency','a|🔄|Activity','p|💰|Profitability'],
    items:['l||Current ratio','l||Quick ratio','s||Debt-equity ratio','s||Interest coverage ratio','a||Inventory turnover','a||Trade receivables turnover','p||Net profit ratio','p||Return on investment']}
]);
add(12, A, '💵', 'Cash Flow Statement', [
  {title:'Which Activity?', icon:'💵', type:'bins', bins:['o|🏪|Operating','i|🏭|Investing','f|🏦|Financing'],
    items:['o||Cash from customers','o||Salaries paid','o||Income tax paid','i||Machinery bought','i||Investments sold','i||Dividend received (non-finance firm)','f||Shares issued','f||Loan repaid','f||Dividend paid','f||Interest paid (non-finance firm)']},
  {title:'Cash Flow Truths', icon:'💡', type:'swipe', cards:['T|Depreciation is added back in the indirect method','T|AS-3 governs the cash flow statement','F|Cash equivalents mature in over a year|Within three months','T|Increase in trade receivables reduces operating cash']}
]);

/* ======================= BUSINESS STUDIES 11 ======================= */
add(11, BS, '🏪', 'Nature and Purpose of Business', [
  {title:'Business, Profession or Job?', icon:'💼', type:'bins', bins:['b|🏪|Business','p|🩺|Profession','e|🧑‍💼|Employment'],
    items:['b||Shopkeeper','b||Factory owner','b||Transport company owner','p||Doctor','p||Lawyer','p||Chartered accountant','e||Bank clerk','e||Factory worker']},
  {title:'Kinds of Industry', icon:'🏭', type:'pairs', pairs:[['|Genetic','|Breeding plants and animals'],['|Extractive','|Mining, fishing'],['|Manufacturing','|Turning raw material into goods'],['|Construction','|Roads, buildings, dams'],['|Auxiliaries to trade','|Transport, banking, insurance']]}
]);
add(11, BS, '🏢', 'Forms of Business Organisation', [
  {title:'Forms Match', icon:'🏢', type:'pairs', pairs:[['|Sole proprietorship','|One owner, unlimited liability'],['|Partnership','|Two or more owners, a deed'],['|Joint Hindu Family business','|Run by the Karta'],['|Cooperative society','|One member, one vote'],['|Private company','|2 to 200 members'],['|Public company','|Minimum 7 members']]},
  {title:'Form Truths', icon:'💡', type:'swipe', cards:['T|A company has perpetual succession','T|Shareholders have limited liability','F|A sole trader’s liability is limited|It is unlimited','T|A One Person Company is allowed under the Companies Act, 2013']}
]);
add(11, BS, '🏛️', 'Public, Private and Global Enterprises', [
  {title:'Enterprise Types', icon:'🏛️', type:'pairs', pairs:[['|Departmental undertaking','|Part of a ministry'],['|Statutory corporation','|Created by a special Act'],['|Government company','|Govt holds at least 51% shares'],['|Global enterprise (MNC)','|Works in many countries'],['|Joint venture','|Two firms share a new business'],['|PPP','|Public–private partnership']]}
]);
add(11, BS, '🏦', 'Business Services', [
  {title:'Insurance Principles', icon:'🛡️', type:'pairs', pairs:[['|Utmost good faith','|Share all facts honestly'],['|Insurable interest','|You must stand to lose'],['|Indemnity','|Compensation only for actual loss'],['|Subrogation','|Insurer gets claim rights after paying'],['|Contribution','|Insurers share the loss'],['|Proximate cause','|Nearest cause of loss']]},
  {title:'Service Truths', icon:'💡', type:'swipe', cards:['T|Life insurance is not a contract of indemnity','T|Warehousing creates time utility','F|E-banking needs a branch visit|It works online','T|NEFT and RTGS are electronic fund transfers']}
]);
add(11, BS, '💻', 'Emerging Modes of Business', [
  {title:'E-commerce Types', icon:'💻', type:'bins', bins:['b2b|🏭|B2B','b2c|🛍️|B2C','c2c|🤝|C2C'],
    items:['b2b||Car maker buys parts from a supplier','b2b||Firm orders office stationery in bulk','b2c||You buy a phone from an online store','b2c||Online ticket from an airline','c2c||Selling your old bike on a resale site','c2c||Auction between individuals']},
  {title:'Outsourcing Words', icon:'🌐', type:'pairs', pairs:[['|Outsourcing','|Getting work done by outsiders'],['|BPO','|Business process outsourcing'],['|KPO','|Knowledge process outsourcing'],['|Digital signature','|Online identity proof'],['|Encryption','|Coding data for safety']]}
]);
add(11, BS, '🌱', 'Social Responsibility of Business and Business Ethics', [
  {title:'Responsible Towards…', icon:'🤝', type:'pairs', pairs:[['|Shareholders','|Fair returns, safety of capital'],['|Employees','|Fair wages, safe work'],['|Consumers','|Quality goods, fair price'],['|Government','|Pay taxes, obey laws'],['|Community','|Protect the environment']]},
  {title:'CSR Truths', icon:'🌱', type:'swipe', cards:['T|Large companies must spend 2% of average net profit on CSR','T|Business ethics means doing business honestly','F|Social responsibility means only donating money|It covers all stakeholders','T|Pollution control is a social responsibility']}
]);
add(11, BS, '💰', 'Sources of Business Finance', [
  {title:'Owned or Borrowed?', icon:'💰', type:'bins', bins:['o|👤|Owned funds','b|🏦|Borrowed funds'],
    items:['o||Equity shares','o||Retained earnings','o||Preference shares','b||Debentures','b||Bank loans','b||Public deposits','b||Trade credit']},
  {title:'Finance Words', icon:'💡', type:'pairs', pairs:[['|Trade credit','|Supplier allows later payment'],['|Factoring','|Selling receivables to a factor'],['|Commercial paper','|Short-term unsecured note'],['|Retained earnings','|Profits kept in the business'],['|ADR / GDR','|Raising money abroad']]}
]);
add(11, BS, '🧵', 'Small Business and Entrepreneurship', [
  {title:'Support Bodies', icon:'🧵', type:'pairs', pairs:[['|NSIC','|National Small Industries Corporation'],['|SIDBI','|Bank for small industries'],['|DIC','|District Industries Centre'],['|KVIC','|Khadi and Village Industries'],['|MSME','|Micro, small & medium enterprises']]},
  {title:'Small Business Truths', icon:'💡', type:'swipe', cards:['T|MSMEs create large-scale employment','T|Small businesses often lack finance','F|Small businesses can’t export|Many export successfully','T|Entrepreneurs take risks to start new ventures']}
]);
add(11, BS, '🛒', 'Internal Trade', [
  {title:'Itinerant or Fixed Shop?', icon:'🛒', type:'bins', bins:['i|🚶|Itinerant retailer','f|🏬|Fixed-shop retailer'],
    items:['i||Hawker','i||Peddler','i||Weekly market trader','f||Departmental store','f||Chain store','f||Supermarket','f||General store']},
  {title:'Trade Words', icon:'💡', type:'pairs', pairs:[['|Wholesaler','|Buys in bulk from producers'],['|Retailer','|Sells to consumers'],['|GST','|One nation, one tax (2017)'],['|Chain store','|Many branches, same owner'],['|Mail order business','|Orders by post']]}
]);
add(11, BS, '🚢', 'International Business', [
  {title:'Export Steps', icon:'🚢', type:'sequence', prompt:'Order of an export deal', items:['|Receive enquiry and order','|Get IEC and licences','|Produce and pack goods','|Ship goods (bill of lading)','|Get payment']},
  {title:'Trade Words', icon:'🌍', type:'pairs', pairs:[['|Entrepot trade','|Import to re-export'],['|Bill of lading','|Shipping company’s receipt'],['|Letter of credit','|Bank guarantees payment'],['|IEC','|Importer-Exporter Code'],['|WTO','|Rules for world trade (1995)']]}
]);

/* ======================= BUSINESS STUDIES 12 ======================= */
add(12, BS, '👔', 'Nature and Significance of Management', [
  {title:'Management Functions', icon:'🔄', type:'sequence', prompt:'In order', items:['|Planning','|Organising','|Staffing','|Directing','|Controlling']},
  {title:'Levels of Management', icon:'🪜', type:'pairs', pairs:[['|Top level','|CEO, board — sets policies'],['|Middle level','|Department heads'],['|Supervisory level','|Foremen, supervisors'],['|Effectiveness','|Doing the right task'],['|Efficiency','|Doing it with least cost']]}
]);
add(12, BS, '📜', 'Principles of Management', [
  {title:'Fayol or Taylor?', icon:'📜', type:'bins', bins:['f|🇫🇷|Fayol','t|🇺🇸|Taylor'],
    items:['f||Unity of command','f||Scalar chain','f||Esprit de corps','f||Division of work','t||Functional foremanship','t||Time study','t||Differential piece wage','t||Mental revolution']},
  {title:'Principle Meanings', icon:'💡', type:'pairs', pairs:[['|Unity of command','|One boss for each worker'],['|Unity of direction','|One plan for one objective'],['|Scalar chain','|Line of authority'],['|Gang plank','|Direct contact at same level'],['|Esprit de corps','|Team spirit']]}
]);
add(12, BS, '🌐', 'Business Environment', [
  {title:'Dimensions', icon:'🌐', type:'bins', bins:['ec|💰|Economic','so|👥|Social','te|💻|Technological','po|🏛️|Political','le|⚖️|Legal'],
    items:['ec||Interest rates rise','ec||Inflation','so||Health awareness grows','so||Changing fashion','te||UPI payments','te||AI tools','po||Change of government','le||Consumer Protection Act']},
  {title:'1991 Reforms', icon:'🔓', type:'pairs', pairs:[['|Liberalisation','|Fewer licences and controls'],['|Privatisation','|Bigger role for private sector'],['|Globalisation','|Integration with world economy'],['|Demonetisation','|2016 · old ₹500/₹1000 notes withdrawn']]}
]);
add(12, BS, '🗺️', 'Planning', [
  {title:'Planning Steps', icon:'🗺️', type:'sequence', prompt:'Planning process', items:['|Set objectives','|Develop premises','|Identify alternatives','|Evaluate alternatives','|Select the best','|Implement','|Follow up']},
  {title:'Types of Plans', icon:'📋', type:'pairs', pairs:[['|Objective','|End result to achieve'],['|Policy','|General guide to decisions'],['|Procedure','|Steps in order'],['|Rule','|No discretion allowed'],['|Budget','|Plan in numbers'],['|Programme','|Detailed plan for a project']]}
]);
add(12, BS, '🧩', 'Organising', [
  {title:'Organising Words', icon:'🧩', type:'pairs', pairs:[['|Functional structure','|Grouped by functions'],['|Divisional structure','|Grouped by products'],['|Formal organisation','|Official structure'],['|Informal organisation','|Social groups at work'],['|Delegation','|Passing authority down'],['|Decentralisation','|Authority spread to all levels']]},
  {title:'Organising Truths', icon:'💡', type:'swipe', cards:['T|Accountability cannot be delegated','T|Authority flows downward','F|Delegation removes the manager’s responsibility|Responsibility stays','T|Decentralisation is an extension of delegation']}
]);
add(12, BS, '🧑‍💼', 'Staffing', [
  {title:'Staffing Process', icon:'🧑‍💼', type:'sequence', prompt:'In order', items:['|Estimate manpower needs','|Recruitment','|Selection','|Placement & orientation','|Training & development','|Performance appraisal']},
  {title:'Internal or External?', icon:'🚪', type:'bins', bins:['in|🏢|Internal source','ex|🌍|External source'],
    items:['in||Promotion','in||Transfer','ex||Campus recruitment','ex||Advertisement','ex||Employment exchange','ex||Placement agency']}
]);
add(12, BS, '🧭', 'Directing', [
  {title:"Maslow's Ladder", icon:'🪜', type:'sequence', prompt:'Lowest need → highest', items:['|Physiological','|Safety','|Social (belonging)','|Esteem','|Self-actualisation']},
  {title:'Leadership Styles', icon:'🧭', type:'pairs', pairs:[['|Autocratic','|Leader decides alone'],['|Democratic','|Group takes part'],['|Laissez-faire','|Group decides freely'],['|Grapevine','|Informal communication'],['|Semantic barrier','|Words misunderstood']]}
]);
add(12, BS, '🎯', 'Controlling', [
  {title:'Control Process', icon:'🎯', type:'sequence', prompt:'In order', items:['|Set standards','|Measure performance','|Compare with standards','|Analyse deviations','|Take corrective action']},
  {title:'Control Truths', icon:'💡', type:'swipe', cards:['T|Planning and controlling go together','T|Management by exception focuses on big deviations','F|Controlling is needed only at top level|At all levels','T|Controlling looks back and forward']}
]);
add(12, BS, '💹', 'Financial Management', [
  {title:'Finance Decisions', icon:'💹', type:'pairs', pairs:[['|Investment decision','|Where to invest (capital budgeting)'],['|Financing decision','|Debt or equity?'],['|Dividend decision','|How much profit to pay out'],['|Working capital','|Current assets − current liabilities'],['|Trading on equity','|More debt to raise EPS']]}
]);
add(12, BS, '📊', 'Financial Markets', [
  {title:'Money or Capital Market?', icon:'📊', type:'bins', bins:['m|⏱️|Money market|up to 1 year','c|🏗️|Capital market|long term'],
    items:['m||Treasury bills','m||Commercial paper','m||Call money','m||Certificate of deposit','c||Equity shares','c||Debentures','c||Bonds']},
  {title:'Market Words', icon:'📈', type:'pairs', pairs:[['|Primary market','|New securities issued'],['|Secondary market','|Existing securities traded'],['|SEBI','|Market regulator'],['|Demat account','|Holds shares electronically'],['|NSE','|National Stock Exchange']]}
]);
add(12, BS, '📣', 'Marketing', [
  {title:'Marketing Mix', icon:'📣', type:'pairs', pairs:[['|Product','|What is sold'],['|Price','|What it costs'],['|Place','|How it reaches buyers'],['|Promotion','|How buyers learn about it']]},
  {title:'Promotion Mix', icon:'📢', type:'bins', bins:['ad|📺|Advertising','ps|🗣️|Personal selling','sp|🎁|Sales promotion','pr|📰|Public relations'],
    items:['ad||TV commercial','ad||Newspaper ad','ps||Salesperson visits your home','sp||Buy one, get one free','sp||Discount coupons','pr||Press release about new plant']}
]);
add(12, BS, '🛡️', 'Consumer Protection', [
  {title:'Consumer Rights', icon:'🛡️', type:'pairs', pairs:[['|Right to safety','|Protection from harmful goods'],['|Right to be informed','|Price, quality, expiry'],['|Right to choose','|Variety at fair price'],['|Right to be heard','|Complaints considered'],['|Right to seek redressal','|Compensation'],['|Right to consumer education','|Know your rights']]},
  {title:'Protection Truths', icon:'💡', type:'swipe', cards:['T|The Consumer Protection Act, 2019 replaced the 1986 Act','T|There are District, State and National Commissions','F|A complaint can be filed only by a lawyer|Consumers can file themselves','T|Always ask for a bill when you buy']}
]);

/* ======================= ECONOMICS 11 ======================= */
add(11, EC, '📊', 'Statistics: Introduction', [
  {title:'Economics Words', icon:'📊', type:'pairs', pairs:[['|Consumer','|Buys for own use'],['|Producer','|Makes goods for sale'],['|Scarcity','|Limited means, many wants'],['|Statistics','|Collecting and analysing data'],['|Quantitative data','|Expressed in numbers']]}
]);
add(11, EC, '📋', 'Collection of Data', [
  {title:'Primary or Secondary?', icon:'📋', type:'bins', bins:['p|🧑‍🔬|Primary data','s|📚|Secondary data'],
    items:['p||Your own survey','p||Interviewing farmers','s||Census reports','s||RBI bulletins','s||Newspaper data']},
  {title:'Sampling Words', icon:'🎲', type:'pairs', pairs:[['|Census method','|Every unit studied'],['|Sample method','|Some units studied'],['|Random sampling','|Each unit has equal chance'],['|Census of India','|Every 10 years'],['|NSO','|National Statistical Office']]}
]);
add(11, EC, '🗂️', 'Organisation of Data', [
  {title:'Discrete or Continuous?', icon:'🗂️', type:'bins', bins:['d|🔢|Discrete','c|📏|Continuous'],
    items:['d||Number of students','d||Cars in a parking lot','d||Children in a family','c||Height','c||Weight','c||Temperature']},
  {title:'Frequency Words', icon:'📊', type:'pairs', pairs:[['|Class mark','|(Upper + lower limit) ÷ 2'],['|Class interval','|Upper − lower limit'],['|Exclusive method','|Upper limit excluded'],['|Frequency','|How often a value occurs']]}
]);
add(11, EC, '📈', 'Presentation of Data', [
  {title:'Which Diagram?', icon:'📈', type:'pairs', pairs:[['|Bar diagram','|Compare categories'],['|Pie diagram','|Parts of a whole'],['|Histogram','|Continuous class intervals'],['|Frequency polygon','|Joins mid-points'],['|Ogive','|Cumulative frequency curve'],['|Arithmetic line graph','|Time series']]}
]);
add(11, EC, '⚖️', 'Measures of Central Tendency', [
  {title:'Average Facts', icon:'⚖️', type:'pairs', pairs:[['|Mean','|Sum ÷ number of items'],['|Median','|Middle value'],['|Mode','|Most frequent value'],['|Median position','|(N + 1) ÷ 2 th item'],['|Quartiles','|Divide data into 4 parts']]},
  {title:'Central Truths', icon:'💡', type:'swipe', cards:['T|The mean is affected by extreme values','T|The median is better for income data','F|Every set has exactly one mode|It may have more','T|Mode can be found from a histogram']}
]);
add(11, EC, '🔗', 'Correlation', [
  {title:'Kind of Correlation', icon:'🔗', type:'bins', bins:['p|📈|Positive','n|📉|Negative','z|➖|No correlation'],
    items:['p||Height and weight','p||Income and spending','n||Price and quantity demanded','n||Speed and travel time','z||Shoe size and exam marks']},
  {title:'Correlation Values', icon:'🔢', type:'pairs', pairs:[['|r = +1','|Perfect positive'],['|r = −1','|Perfect negative'],['|r = 0','|No linear relation'],['|Spearman’s method','|Rank correlation'],['|Scatter diagram','|Visual check']]}
]);
add(11, EC, '💹', 'Index Numbers', [
  {title:'Index Words', icon:'💹', type:'pairs', pairs:[['|CPI','|Cost of living for consumers'],['|WPI','|Wholesale prices'],['|IIP','|Industrial production'],['|Base year','|Index = 100'],['|Sensex','|BSE share index']]},
  {title:'Index Truths', icon:'💡', type:'swipe', cards:['T|Index numbers measure change over time','T|RBI targets inflation using CPI','F|Base year index is 0|It is 100','T|Index 120 means a 20% rise from the base']}
]);
add(11, EC, '🇮🇳', 'Indian Economy on the Eve of Independence', [
  {title:'Colonial Economy Truths', icon:'🇮🇳', type:'swipe', cards:['T|Most Indians depended on agriculture','T|British policies hurt Indian handicrafts','T|Opening of the Suez Canal in 1869 helped Britain’s trade','F|India had modern heavy industry at independence|It was very limited','T|Railways mainly served British trade needs']},
  {title:'Eve of Independence', icon:'📜', type:'pairs', pairs:[['|Zamindari system','|Landlords collected rent'],['|Dadabhai Naoroji','|Estimated national income'],['|First census','|1881'],['|Export surplus','|Used to pay Britain’s expenses'],['|TISCO','|1907, iron and steel']]}
]);
add(11, EC, '🏗️', 'Indian Economy 1950–1990', [
  {title:'Planning Goals', icon:'🎯', type:'pairs', pairs:[['|Growth','|More GDP'],['|Modernisation','|New technology'],['|Self-reliance','|Less dependence on imports'],['|Equity','|Fair distribution'],['|Planning Commission','|Set up in 1950'],['|P. C. Mahalanobis','|Architect of 2nd plan']]},
  {title:'Policy Words', icon:'🌾', type:'pairs', pairs:[['|Green Revolution','|HYV seeds, more food'],['|Land ceiling','|Limit on land owned'],['|Import substitution','|Make at home instead of importing'],['|Industrial Policy Resolution','|1956'],['|Licence raj','|Permits for industry']]}
]);
add(11, EC, '🔓', 'Liberalisation, Privatisation and Globalisation: An Appraisal', [
  {title:'LPG Words', icon:'🔓', type:'pairs', pairs:[['|1991 crisis','|Balance of payments problem'],['|Liberalisation','|Removing controls'],['|Privatisation','|Disinvestment of PSUs'],['|Globalisation','|Linking with world economy'],['|WTO','|Formed in 1995'],['|Navratnas','|PSUs given more freedom']]},
  {title:'Reform Truths', icon:'💡', type:'swipe', cards:['T|India borrowed from the IMF and World Bank in 1991','T|GST came into force in 2017','F|Reforms raised import duties|They reduced them','T|Outsourcing grew after reforms']}
]);
add(11, EC, '🎓', 'Human Capital Formation in India', [
  {title:'Human Capital Truths', icon:'🎓', type:'swipe', cards:['T|Spending on education and health builds human capital','T|On-the-job training is human capital investment','T|Migration for better jobs adds to human capital','F|Human capital is the same as physical capital|It lives in people and can’t be sold']}
]);
add(11, EC, '🌾', 'Rural Development', [
  {title:'Rural Words', icon:'🌾', type:'pairs', pairs:[['|NABARD','|1982 · rural credit'],['|Self-help groups','|Microcredit'],['|Operation Flood','|Milk cooperatives'],['|Diversification','|Animal husbandry, fisheries'],['|Organic farming','|No chemical inputs'],['|Regulated markets','|Fair prices for farmers']]}
]);
add(11, EC, '👷', 'Employment: Growth, Informalisation and Other Issues', [
  {title:'Formal or Informal?', icon:'👷', type:'bins', bins:['f|🏢|Formal sector','i|🛺|Informal sector'],
    items:['f||Government employee','f||Bank officer','f||Large factory worker with PF','i||Street vendor','i||Farm labourer','i||Domestic worker']},
  {title:'Employment Words', icon:'📋', type:'pairs', pairs:[['|Self-employed','|Owns and runs own work'],['|Casual wage labourer','|Hired day to day'],['|Regular salaried','|Fixed monthly pay'],['|Jobless growth','|GDP grows, jobs don’t'],['|Worker-population ratio','|Workers ÷ population × 100']]}
]);
add(11, EC, '🌍', 'Environment and Sustainable Development', [
  {title:'Environment Words', icon:'🌍', type:'pairs', pairs:[['|Absorptive capacity','|Ability to absorb pollution'],['|Carrying capacity','|Resources not exhausted'],['|Chipko','|Hugging trees, Himalayas'],['|Appiko','|Forest movement, Karnataka'],['|Global warming','|Rising average temperature']]},
  {title:'Sustainability Truths', icon:'♻️', type:'swipe', cards:['T|Sustainable development meets today’s needs without harming the future','T|CNG in Delhi buses reduced air pollution','F|Ozone depletion is caused by oxygen|CFCs are a main cause','T|Biocomposting reduces chemical fertiliser use']}
]);
add(11, EC, '🤝', 'Comparative Development Experiences of India and its Neighbours', [
  {title:'India, China, Pakistan', icon:'🤝', type:'pairs', pairs:[['|Great Leap Forward','|China, 1958'],['|China’s reforms','|1978'],['|India’s reforms','|1991'],['|Commune system','|China’s collective farming'],['|One-child policy','|China'],['|SEZs','|Drew FDI into China']]}
]);

/* ======================= ECONOMICS 12 ======================= */
add(12, EC, '🌐', 'Macroeconomics: Introduction', [
  {title:'Macro Basics', icon:'🌐', type:'pairs', pairs:[['|Microeconomics','|Individual units'],['|Macroeconomics','|Whole economy'],['|J. M. Keynes','|General Theory, 1936'],['|Great Depression','|Began 1929'],['|Four sectors','|Households, firms, government, rest of world']]}
]);
add(12, EC, '💰', 'National Income Accounting', [
  {title:'Income Aggregates', icon:'💰', type:'pairs', pairs:[['|GDP','|Output within the country'],['|GNP','|GDP + net factor income from abroad'],['|NDP','|GDP − depreciation'],['|National income','|NNP at factor cost'],['|GDP deflator','|Nominal ÷ real GDP × 100'],['|Real GDP','|At constant prices']]},
  {title:'Counted in National Income?', icon:'✅', type:'bins', bins:['y|✅|Included','n|❌|Not included'],
    items:['y||Wages and salaries','y||Rent','y||Profits','n||Old-age pension (transfer)','n||Sale of a second-hand car','n||Buying shares','n||Scholarship']}
]);
add(12, EC, '🏦', 'Money and Banking', [
  {title:'RBI Tools', icon:'🏦', type:'pairs', pairs:[['|Repo rate','|RBI lends to banks'],['|Reverse repo','|RBI borrows from banks'],['|CRR','|Cash kept with RBI'],['|SLR','|Liquid assets banks must hold'],['|Open market operations','|Buying/selling govt securities'],['|Bank rate','|Long-term lending rate']]},
  {title:'Money Facts', icon:'💵', type:'gaps', lines:['Money multiplier = 1 ÷ [CRR]','Money as a [medium of exchange] solves barter problems.','RBI is the lender of [last resort].'], extra:['SLR','first']}
]);
add(12, EC, '📈', 'Determination of Income and Employment', [
  {title:'Keynesian Formulas', icon:'📈', type:'pairs', pairs:[['|MPC + MPS','|1'],['|Multiplier','|1 ÷ (1 − MPC)'],['|Aggregate demand','|C + I'],['|Excess demand','|Inflationary gap'],['|Deficient demand','|Deflationary gap'],['|Paradox of thrift','|More saving can cut total saving']]}
]);
add(12, EC, '🧾', 'Government Budget and the Economy', [
  {title:'Revenue or Capital Receipt?', icon:'🧾', type:'bins', bins:['r|💵|Revenue receipt','c|🏗️|Capital receipt'],
    items:['r||Income tax','r||GST','r||Dividends from PSUs','r||Fees and fines','c||Borrowings','c||Disinvestment','c||Recovery of loans']},
  {title:'Deficits', icon:'➖', type:'gaps', lines:['Fiscal deficit = Total expenditure − (Revenue receipts + non-debt [capital receipts])','Primary deficit = Fiscal deficit − [interest payments]','Revenue deficit = Revenue expenditure − [revenue receipts]'], extra:['subsidies','borrowings']}
]);
add(12, EC, '🌍', 'Open Economy Macroeconomics', [
  {title:'BoP Accounts', icon:'🌍', type:'bins', bins:['cu|🔁|Current account','ca|🏦|Capital account'],
    items:['cu||Export of goods','cu||Import of services','cu||Remittances from abroad','ca||FDI','ca||Foreign portfolio investment','ca||External loans']},
  {title:'Exchange Rate Words', icon:'💱', type:'pairs', pairs:[['|Depreciation of rupee','|Rupee buys less foreign currency'],['|Fixed exchange rate','|Set by government'],['|Flexible exchange rate','|Set by demand and supply'],['|Managed floating','|India’s system'],['|Trade deficit','|Imports > exports']]}
]);
add(12, EC, '🔎', 'Microeconomics: Introduction', [
  {title:'Central Problems', icon:'🔎', type:'pairs', pairs:[['|What to produce','|Which goods and how much'],['|How to produce','|Which technique'],['|For whom','|Who gets the output'],['|PPC','|Max combinations of two goods'],['|Opportunity cost','|Next best option given up']]},
  {title:'Positive or Normative?', icon:'⚖️', type:'bins', bins:['p|📏|Positive (what is)','n|💭|Normative (what should be)'],
    items:['p||Inflation is 5% this year','p||Higher price lowers demand','n||Government should cut taxes','n||Minimum wage ought to rise']}
]);
add(12, EC, '🛍️', 'Theory of Consumer Behaviour', [
  {title:'Consumer Words', icon:'🛍️', type:'pairs', pairs:[['|Diminishing marginal utility','|Each extra unit satisfies less'],['|Budget line','|Affordable combinations'],['|Indifference curve','|Same satisfaction'],['|MRS','|Slope of indifference curve'],['|Normal good','|Demand rises with income'],['|Inferior good','|Demand falls as income rises']]},
  {title:'Substitute or Complement?', icon:'☕', type:'bins', bins:['s|🔁|Substitutes','c|🤝|Complements'],
    items:['s||Tea and coffee','s||Two cola brands','s||Pen and pencil','c||Car and petrol','c||Pen and ink','c||Bread and butter']}
]);
add(12, EC, '🏭', 'Production and Costs', [
  {title:'Fixed or Variable Cost?', icon:'🏭', type:'bins', bins:['f|🔒|Fixed cost','v|🔄|Variable cost'],
    items:['f||Factory rent','f||Permanent staff salary','f||Insurance','v||Raw materials','v||Power per unit made','v||Casual labour wages']},
  {title:'Cost Facts', icon:'🧮', type:'pairs', pairs:[['|AC','|AFC + AVC'],['|MC curve','|Cuts AC at its minimum'],['|Law of variable proportions','|MP rises, then falls'],['|TC','|TFC + TVC'],['|AFC curve','|Keeps falling']]}
]);
add(12, EC, '🏪', 'The Theory of the Firm under Perfect Competition', [
  {title:'Perfect Competition Truths', icon:'🏪', type:'swipe', cards:['T|There are many buyers and sellers','T|Products are identical','T|A firm is a price taker','F|Firms can’t enter or leave freely|Entry and exit are free','T|Profit is maximum where MR = MC']},
  {title:'Key Points', icon:'📍', type:'pairs', pairs:[['|Shut-down point','|Price = minimum AVC'],['|Break-even point','|Price = minimum AC'],['|Price = AR = MR','|In perfect competition'],['|Normal profit','|Zero economic profit']]}
]);
add(12, EC, '⚖️', 'Market Equilibrium', [
  {title:'What Happens to Price?', icon:'⚖️', type:'bins', bins:['u|🔼|Price rises','d|🔽|Price falls'],
    items:['u||Demand increases','u||Supply decreases','d||Supply increases','d||Demand decreases']},
  {title:'Price Controls', icon:'🏛️', type:'pairs', pairs:[['|Price ceiling','|Max price below equilibrium'],['|Price floor','|Min price above equilibrium'],['|MSP','|A price floor for crops'],['|Rationing','|Follows a price ceiling'],['|Equilibrium','|Demand = supply']]}
]);
})();
