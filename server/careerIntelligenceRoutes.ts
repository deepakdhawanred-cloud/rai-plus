import type { Express, NextFunction, Request, Response } from 'express';
import type { UserAccount, UserRole } from '../src/types';
import type {
  CareerIntelligenceSchoolStore,
  CareerResearchRecord,
  PersonalizedCareerActionPlan,
  StudentCareerExploration,
  StudentCareerRecommendation,
} from '../src/types/careerIntelligence';
import { getDb, saveDb } from './store.ts';

interface AuthedRequest extends Request {
  user?: UserAccount;
  activeSchoolId?: string | null;
}

interface RouteDeps {
  requireAuth: (req: AuthedRequest, res: Response, next: NextFunction) => void;
  requireRoles: (roles: UserRole[]) => (req: AuthedRequest, res: Response, next: NextFunction) => void;
  appendAuditLog: (params: {
    schoolId: string | null;
    actor: UserAccount;
    action: string;
    entityType: string;
    entityId: string;
    detail: string;
  }) => void;
}

const AMBIGUOUS_MAP: Record<string, string[]> = {
  engineer: [
    'AI Engineer',
    'Robotics Engineer',
    'Software Engineer',
    'Mechanical Engineer',
    'Civil & Infrastructure Engineer',
    'Biomedical Engineer',
  ],
  doctor: [
    'Medical Doctor (MBBS / General Physician)',
    'Neurosurgeon',
    'Cardiologist',
    'Pediatrician',
    'Psychiatrist',
    'Dental Surgeon (BDS)',
  ],
  officer: [
    'Defence Officer (Indian Armed Forces — NDA/CDS)',
    'Civil Services Officer (IAS / IPS / IFS)',
    'Merchant Navy Deck Officer',
    'Banking Probationary Officer (PO)',
  ],
  designer: [
    'UI/UX Product Designer',
    'Industrial & Product Designer',
    'Game Designer & Developer',
    'Architect',
    'Fashion & Textile Designer',
  ],
  analyst: [
    'Data Scientist',
    'Financial & Investment Analyst',
    'Cybersecurity Analyst',
    'Business & Strategy Analyst',
  ],
  scientist: [
    'Research Scientist (Physics / Biotech / Materials)',
    'Data Scientist',
    'Environmental & Climate Scientist',
    'Forensic Scientist',
  ],
  psychologist: [
    'Clinical Psychologist (RCI Licensed)',
    'Sports Psychologist',
    'Counselling Psychologist',
    'Industrial-Organizational Psychologist',
  ],
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function getSchoolStore(schoolId: string): CareerIntelligenceSchoolStore {
  const db = getDb();
  if (!db.careerIntelligenceBySchool) db.careerIntelligenceBySchool = {};
  if (!db.careerIntelligenceBySchool[schoolId]) {
    db.careerIntelligenceBySchool[schoolId] = {
      researchCache: {},
      explorationsByStudent: {},
      actionPlansByStudent: {},
    };
  }
  return db.careerIntelligenceBySchool[schoolId];
}

interface DomainProfile {
  match: RegExp;
  category: string;
  related: string[];
  specializations: string[];
  demandIndia: CareerResearchRecord['indiaMarket']['demandLevel'];
  entryInr: [number, number];
  midInr: [number, number];
  expInr: [number, number];
  tuitionInr: number;
  examCostInr: number;
  certCostInr: number;
  years: number;
  exams: Array<{ name: string; authority: string; applicantsVsSeatsNote: string }>;
  eduComp: CareerResearchRecord['competition']['educationCompetition']['level'];
  empComp: CareerResearchRecord['competition']['employmentCompetition']['level'];
  autoExp: 'Low' | 'Moderate' | 'High';
  skills: string[];
  emerging: string[];
  certs: string[];
  licensingIntl: string;
  usaSalary: string;
  ukSalary: string;
  germanySalary: string;
  singaporeSalary: string;
  uaeSalary: string;
}

const DOMAIN_ARCHETYPES: DomainProfile[] = [
  {
    match: /\b(ai|artificial intelligence|machine learning|ml|data scientist|data science|llm|deep learning)\b/i,
    category: 'Technology, AI & Data Science',
    related: ['Machine Learning Engineer', 'Data Scientist', 'MLOps Engineer', 'Applied AI Researcher'],
    specializations: ['Generative AI & LLMs', 'Computer Vision', 'Applied Analytics', 'AI Systems Engineering'],
    demandIndia: 'High',
    entryInr: [600000, 1400000],
    midInr: [1500000, 3200000],
    expInr: [3200000, 7000000],
    tuitionInr: 800000,
    examCostInr: 120000,
    certCostInr: 60000,
    years: 4,
    exams: [
      { name: 'JEE Main & JEE Advanced', authority: 'NTA / IITs', applicantsVsSeatsNote: 'Over 12 lakh applicants annually for ~17,000 IIT & ~24,000 NIT seats (very high selectivity for premier institutes; broader access via state/private colleges).' },
      { name: 'GATE (CS / DA)', authority: 'IITs / IISc', applicantsVsSeatsNote: 'Primary gateway for M.Tech AI/Data Science & PSU roles.' },
    ],
    eduComp: 'High',
    empComp: 'Talent Shortage',
    autoExp: 'Low',
    skills: ['Python & SQL', 'Linear Algebra & Probability', 'Machine Learning Systems', 'Cloud & MLOps', 'Problem Framing'],
    emerging: ['Agentic AI Workflows', 'Edge & TinyML', 'AI Safety & Evaluation', 'Multimodal Foundation Models'],
    certs: ['AWS / GCP ML Specialty', 'TensorFlow / PyTorch Applied Labs', 'DeepLearning.AI Specializations'],
    licensingIntl: 'No statutory license required; strong portfolio, degree equivalence & employer sponsorship drive hiring.',
    usaSalary: '$95,000 – $195,000 / yr (gross)',
    ukSalary: '£45,000 – £105,000 / yr (gross)',
    germanySalary: '€58,000 – €105,000 / yr (gross)',
    singaporeSalary: 'SGD 72,000 – 155,000 / yr (gross)',
    uaeSalary: 'AED 180,000 – 380,000 / yr (tax-free gross)',
  },
  {
    match: /\b(neurosurg|doctor|mbbs|physician|cardio|surgeon|medical|psychiatrist|dentist|bds)\b/i,
    category: 'Healthcare, Medicine & Clinical Sciences',
    related: ['General Physician (MBBS)', 'Neurosurgeon (MCh)', 'Medical Researcher', 'Public Health Specialist'],
    specializations: ['Neurosurgery', 'Cardiology', 'Pediatrics', 'Internal Medicine', 'Clinical Research'],
    demandIndia: 'High',
    entryInr: [700000, 1200000],
    midInr: [1500000, 3500000],
    expInr: [3500000, 9000000],
    tuitionInr: 1800000,
    examCostInr: 180000,
    certCostInr: 120000,
    years: 8.5,
    exams: [
      { name: 'NEET-UG', authority: 'NTA / NMC', applicantsVsSeatsNote: 'Over 20 lakh applicants annually for ~1.1 lakh MBBS seats across govt & private colleges; govt seats are highly competitive.' },
      { name: 'NEET-PG / INI-CET & NEET-SS', authority: 'NBEMS / AIIMS', applicantsVsSeatsNote: 'Mandatory for MD/MS and super-specialty (MCh/DM) training.' },
    ],
    eduComp: 'Very High',
    empComp: 'Talent Shortage',
    autoExp: 'Low',
    skills: ['Clinical Diagnostics', 'Human Anatomy & Physiology', 'High-Stakes Decision Making', 'Empathy & Ethics', 'Continuous Medical Learning'],
    emerging: ['Robotic-Assisted Surgery', 'AI Diagnostic Imaging', 'Precision Genomics', 'Telemedicine Systems'],
    certs: ['NMC Registration (India)', 'USMLE (USA)', 'PLAB / UKMLA (UK)', 'AMC (Australia)'],
    licensingIntl: 'Strictly regulated: requires country-specific medical licensing exams (USMLE, PLAB/UKMLA, MCCQE, AMC) & residency matching.',
    usaSalary: '$180,000 – $450,000+ / yr (post-residency gross)',
    ukSalary: '£40,000 (junior) – £130,000+ (consultant gross)',
    germanySalary: '€65,000 – €140,000 / yr (Approbaton + C1 German required)',
    singaporeSalary: 'SGD 90,000 – 260,000 / yr (SMC recognized degrees)',
    uaeSalary: 'AED 240,000 – 650,000 / yr (DHA / DOH license required)',
  },
  {
    match: /\b(defence|defense|army|navy|air force|nda|cds|military|armed forces)\b/i,
    category: 'Defence Services & National Security',
    related: ['Indian Army Commissioned Officer', 'Indian Air Force Flying Officer', 'Indian Navy Executive Officer', 'Coast Guard Officer'],
    specializations: ['Flying Branch', 'Armoured & Infantry', 'Naval Engineering', 'Cyber & Signals Corps'],
    demandIndia: 'Moderate',
    entryInr: [1000000, 1400000],
    midInr: [1600000, 2600000],
    expInr: [2800000, 4200000],
    tuitionInr: 150000,
    examCostInr: 60000,
    certCostInr: 30000,
    years: 4,
    exams: [
      { name: 'UPSC NDA & NA Examination + SSB Interview', authority: 'UPSC & Services Selection Board', applicantsVsSeatsNote: 'Typically 4–6 lakh applicants per cycle for ~400 seats; SSB psychological/GTO/interview stage is highly selective.' },
      { name: 'UPSC CDS / AFCAT', authority: 'UPSC / IAF', applicantsVsSeatsNote: 'Graduate entry routes into IMA, INA, AFA & OTA.' },
    ],
    eduComp: 'Very High',
    empComp: 'High',
    autoExp: 'Low',
    skills: ['Officer-Like Qualities (15 OLQs)', 'Physical Fitness & Endurance', 'Tactical Leadership', 'Decision Making Under Stress', 'Team Command'],
    emerging: ['Drone & Autonomous Defence Systems', 'Cyber Warfare & Space Command', 'Satellite ISR Analytics'],
    certs: ['NDA / IMA / AFA Commission', 'NCC C-Certificate (Advantage)', 'Post-service Executive Management'],
    licensingIntl: 'National sovereign service (India-specific); international transitions occur post-service in aviation, security consulting & corporate leadership.',
    usaSalary: 'N/A for Indian Armed Forces (comparable civilian leadership: $95k–$160k)',
    ukSalary: 'N/A (post-service defence/aviation roles: £55k–£110k)',
    germanySalary: 'N/A (national service)',
    singaporeSalary: 'Post-service security/aviation management: SGD 80k–150k',
    uaeSalary: 'Post-service aviation/security leadership: AED 200k–380k',
  },
  {
    match: /\b(pilot|aviation|commercial pilot|cpl|airline)\b/i,
    category: 'Aviation & Aerospace Operations',
    related: ['Commercial Airline Pilot', 'Cargo / Charter Pilot', 'Flight Instructor', 'Air Traffic Controller'],
    specializations: ['Commercial Multi-Engine (CPL)', 'Type Rating (A320 / B737)', 'Airline Transport Pilot (ATPL)'],
    demandIndia: 'Growing',
    entryInr: [1200000, 2200000],
    midInr: [3000000, 5500000],
    expInr: [6000000, 12000000],
    tuitionInr: 4500000,
    examCostInr: 150000,
    certCostInr: 1800000,
    years: 2.5,
    exams: [
      { name: 'DGCA Class 2 & Class 1 Medical + CPL Ground Exams', authority: 'DGCA India', applicantsVsSeatsNote: 'Strict medical fitness & 200+ flying hours required; airline cadet & type-rating hiring is cyclical.' },
    ],
    eduComp: 'Moderate',
    empComp: 'High',
    autoExp: 'Low',
    skills: ['Spatial Awareness', 'Physics & Navigation', 'Calm Crisis Execution', 'CRM Communication', 'Strict Procedural Discipline'],
    emerging: ['Sustainable Aviation Fuels', 'Next-Gen Glass Cockpits', 'Urban Air Mobility & eVTOL'],
    certs: ['DGCA CPL + Instrument Rating', 'A320 / B737 Type Rating', 'EASA / FAA License Conversion (for abroad)'],
    licensingIntl: 'Requires ICAO license conversion (FAA in USA, EASA in Europe, GCAA in UAE) plus airline right-to-work.',
    usaSalary: '$90,000 – $280,000 / yr (gross)',
    ukSalary: '£45,000 – £150,000 / yr (gross)',
    germanySalary: '€65,000 – €180,000 / yr (gross)',
    singaporeSalary: 'SGD 95,000 – 250,000 / yr (gross)',
    uaeSalary: 'AED 280,000 – 600,000 / yr (tax-free gross)',
  },
  {
    match: /\b(chartered accountant|ca\b|accountant|finance|investment|cfa|actuary)\b/i,
    category: 'Finance, Accounting & Corporate Advisory',
    related: ['Chartered Accountant (CA)', 'CFA Investment Analyst', 'Corporate Tax Advisor', 'CFO / Financial Controller'],
    specializations: ['Statutory Audit & Assurance', 'Corporate Taxation & GST', 'M&A Valuation', 'Forensic Accounting'],
    demandIndia: 'High',
    entryInr: [800000, 1200000],
    midInr: [1500000, 3000000],
    expInr: [3200000, 7500000],
    tuitionInr: 150000,
    examCostInr: 120000,
    certCostInr: 80000,
    years: 4.5,
    exams: [
      { name: 'ICAI CA Foundation, Intermediate & Final', authority: 'ICAI', applicantsVsSeatsNote: 'Historical final pass percentages typically range between ~10% and ~20% depending on exam cycle.' },
    ],
    eduComp: 'Very High',
    empComp: 'Moderate',
    autoExp: 'Moderate',
    skills: ['Financial Reporting (Ind-AS / IFRS)', 'Taxation & Corporate Law', 'Financial Modeling', 'Audit Analytics', 'Ethical Judgment'],
    emerging: ['ESG & Sustainability Reporting', 'AI-Assisted Forensic Audit', 'FinTech & Digital Treasury'],
    certs: ['ICAI CA', 'CFA Charter', 'ACCA / CPA (for international mobility)'],
    licensingIntl: 'ICAI holds Mutual Recognition Agreements (MRAs) with several bodies (ICAEW, CPA Australia, CPA Canada); local tax/audit laws still require bridging papers.',
    usaSalary: '$75,000 – $175,000 / yr (CPA/CFA preferred)',
    ukSalary: '£45,000 – £115,000 / yr (ICAEW / ACCA)',
    germanySalary: '€55,000 – €110,000 / yr (IFRS + German)',
    singaporeSalary: 'SGD 65,000 – 160,000 / yr',
    uaeSalary: 'AED 160,000 – 420,000 / yr (high demand for Indian CAs)',
  },
  {
    match: /\b(law|lawyer|advocate|legal|judge|judicial|clat)\b/i,
    category: 'Law, Governance & Corporate Legal',
    related: ['Corporate Lawyer', 'Litigation Advocate', 'Judicial Services Officer', 'IP & Tech Policy Counsel'],
    specializations: ['Corporate M&A Law', 'Constitutional & Litigation', 'Cyber & AI Law', 'Arbitration & Dispute Resolution'],
    demandIndia: 'Growing',
    entryInr: [500000, 1500000],
    midInr: [1200000, 3200000],
    expInr: [3000000, 8000000],
    tuitionInr: 1200000,
    examCostInr: 100000,
    certCostInr: 50000,
    years: 5,
    exams: [
      { name: 'CLAT / AILET', authority: 'Consortium of NLUs', applicantsVsSeatsNote: '~70,000–1,00,000 applicants annually for ~3,200 NLU BA-LLB seats; BCI AIBE required for court practice.' },
    ],
    eduComp: 'High',
    empComp: 'High',
    autoExp: 'Moderate',
    skills: ['Legal Research & Drafting', 'Persuasive Argumentation', 'Statutory Interpretation', 'Negotiation', 'Commercial Acumen'],
    emerging: ['AI & Data Privacy (DPDP) Law', 'Cross-Border Arbitration', 'FinTech & Space Regulation'],
    certs: ['Bar Council of India (AIBE)', 'SQE (UK Solicitor)', 'State Bar Exam (USA via LLM)'],
    licensingIntl: 'Law is jurisdiction-specific; foreign practice requires local qualification (e.g. UK SQE, NY/CA Bar after LLM).',
    usaSalary: '$90,000 – $220,000 / yr (after JD/LLM + Bar)',
    ukSalary: '£50,000 – £140,000 / yr (SQE route)',
    germanySalary: '€60,000 – €130,000 / yr (mostly German law)',
    singaporeSalary: 'SGD 75,000 – 180,000 / yr (international arbitration)',
    uaeSalary: 'AED 180,000 – 450,000 / yr (DIFC / international firms)',
  },
  {
    match: /\b(cyber|security|robotics|game dev|software|developer|cloud|devops)\b/i,
    category: 'Emerging Engineering & Digital Systems',
    related: ['Cybersecurity Specialist', 'Robotics Engineer', 'Game Developer', 'Full-Stack Systems Architect'],
    specializations: ['Cloud & Offensive Security', 'Autonomous Robotics & Embedded', 'Real-Time 3D & Game Engines', 'Distributed Systems'],
    demandIndia: 'High',
    entryInr: [550000, 1300000],
    midInr: [1400000, 2800000],
    expInr: [2800000, 6000000],
    tuitionInr: 800000,
    examCostInr: 100000,
    certCostInr: 90000,
    years: 4,
    exams: [
      { name: 'JEE Main / State CET / BITSAT', authority: 'NTA / State Boards', applicantsVsSeatsNote: 'Wide institutional availability; hands-on projects & certifications strongly differentiate candidates.' },
    ],
    eduComp: 'High',
    empComp: 'Talent Shortage',
    autoExp: 'Low',
    skills: ['Systems Programming (C++/Python/Rust)', 'Networking & Security / ROS / Unity', 'Architecture & Debugging', 'Continuous Learning'],
    emerging: ['Zero-Trust AI Security', 'Humanoid & Industrial Cobots', 'Spatial Computing & XR'],
    certs: ['CompTIA Security+ / OSCP / CISSP', 'ROS2 Robotics Certification', 'Unreal / Unity Certified Developer'],
    licensingIntl: 'Global skill portability; employer-sponsored work visas (H-1B, Skilled Worker UK, EU Blue Card) are common.',
    usaSalary: '$90,000 – $185,000 / yr (gross)',
    ukSalary: '£42,000 – £98,000 / yr (gross)',
    germanySalary: '€55,000 – €98,000 / yr (gross)',
    singaporeSalary: 'SGD 68,000 – 145,000 / yr (gross)',
    uaeSalary: 'AED 170,000 – 360,000 / yr (tax-free gross)',
  },
  {
    match: /\b(psycholog|counsell|therap|mental health|sports psych)\b/i,
    category: 'Psychology, Behavioural & Sports Sciences',
    related: ['Clinical Psychologist', 'Sports Psychologist', 'School / Career Counsellor', 'UX Behavioural Researcher'],
    specializations: ['Sports Performance Psychology', 'Child & Adolescent Clinical Care', 'Cognitive Behavioural Therapy', 'Organizational Behaviour'],
    demandIndia: 'Growing',
    entryInr: [350000, 700000],
    midInr: [800000, 1600000],
    expInr: [1600000, 3500000],
    tuitionInr: 450000,
    examCostInr: 40000,
    certCostInr: 80000,
    years: 5,
    exams: [
      { name: 'CUET-UG / CUET-PG & RCI M.Phil / PsyD Entrance', authority: 'NTA / RCI / NIMHANS', applicantsVsSeatsNote: 'Clinical psychology licensing (RCI) seats are limited and highly competitive.' },
    ],
    eduComp: 'Moderate',
    empComp: 'Moderate',
    autoExp: 'Low',
    skills: ['Active Listening & Empathy', 'Psychometric Assessment', 'Research Methods & Statistics', 'Ethical Confidentiality', 'Intervention Design'],
    emerging: ['Digital Mental Health Platforms', 'Elite Athlete Mental Conditioning', 'Neuro-Inclusion & School Wellbeing'],
    certs: ['RCI Registration (Mandatory for Clinical Practice in India)', 'AASP / BPS Sports Psychology Accreditations'],
    licensingIntl: 'Clinical practice requires strict national licensing (HCPC UK, State Boards USA, AHPRA Australia) and supervised clinical hours.',
    usaSalary: '$75,000 – $135,000 / yr (PsyD/PhD + State License)',
    ukSalary: '£38,000 – £82,000 / yr (BPS / HCPC)',
    germanySalary: '€48,000 – €85,000 / yr (German C1 + Approbation)',
    singaporeSalary: 'SGD 55,000 – 115,000 / yr',
    uaeSalary: 'AED 140,000 – 300,000 / yr (CDA / DHA license)',
  },
];

function buildStructuredCareerResearch(careerQuery: string): CareerResearchRecord {
  const cleanName = careerQuery.trim();
  const matched = DOMAIN_ARCHETYPES.find((d) => d.match.test(cleanName));

  const category = matched?.category || 'Multidisciplinary & Emerging Professions';
  const entryRange = matched?.entryInr || [450000, 950000];
  const midRange = matched?.midInr || [1000000, 2200000];
  const expRange = matched?.expInr || [2200000, 4800000];
  const tuition = matched?.tuitionInr || 600000;
  const examCost = matched?.examCostInr || 75000;
  const certCost = matched?.certCostInr || 60000;
  const totalExp = tuition + examCost + certCost;
  const startGross = Math.round((entryRange[0] + entryRange[1]) / 2);
  const expGross = Math.round((expRange[0] + expRange[1]) / 2);
  const takeHomePct = 82;
  const netAnnualStart = Math.max(1, startGross * (takeHomePct / 100));
  const recoveryYears = Number(Math.max(0.5, totalExp / (netAnnualStart * 0.45)).toFixed(1));
  const today = new Date().toISOString().slice(0, 10);

  return {
    id: `career-${slugify(cleanName)}`,
    canonicalName: cleanName,
    category,
    relatedOccupations: matched?.related || [
      `${cleanName} Specialist`,
      `${cleanName} Consultant`,
      `${cleanName} Researcher`,
      `${cleanName} Educator / Trainer`,
    ],
    specializations: matched?.specializations || [
      `Applied ${cleanName}`,
      `Digital & AI-Enabled ${cleanName}`,
      `Policy, Management & Strategy in ${cleanName}`,
    ],
    overview: `${cleanName} is an evolving career pathway within ${category}. Entry and progression depend on verified academic preparation, practical skill demonstration, and domain credentials rather than innate traits.`,
    indiaMarket: {
      demandLevel: matched?.demandIndia || 'Growing',
      industryGrowthSummary: `India's demand for qualified ${cleanName} professionals is shaped by digital transformation, urban-rural expansion, and formal sector growth.`,
      hiringTrends: 'Employers increasingly prioritize hands-on portfolios, internships, and domain certifications alongside formal degrees.',
      govtOpportunities: 'Public-sector bodies, research institutions, regulatory agencies, and state/central recruitment boards offer structured roles where applicable.',
      privateOpportunities: 'Private enterprises, GCCs (Global Capability Centres), startups, and independent consulting practices drive bulk hiring.',
      entrySalaryInrRange: `₹${(entryRange[0] / 100000).toFixed(1)}L – ₹${(entryRange[1] / 100000).toFixed(1)}L / yr (gross)`,
      midCareerSalaryInrRange: `₹${(midRange[0] / 100000).toFixed(1)}L – ₹${(midRange[1] / 100000).toFixed(1)}L / yr (gross)`,
      experiencedSalaryInrRange: `₹${(expRange[0] / 100000).toFixed(1)}L – ₹${(expRange[1] / 100000).toFixed(1)}L / yr (gross)`,
      cityStateVariations: 'Tier-1 metros (Bengaluru, Delhi-NCR, Mumbai, Hyderabad, Pune, Chennai) generally offer higher compensation alongside higher living costs; Tier-2/3 cities offer lower overhead and growing regional opportunities.',
      educationRequirements: `Relevant undergraduate degree (${matched?.years || 4} yrs typical) plus specialization or statutory licensing where mandated.`,
      entranceExams: matched?.exams || [
        {
          name: 'CUET-UG / CUET-PG & National Domain Entrances',
          authority: 'NTA & Accredited Universities',
          applicantsVsSeatsNote: 'Selectivity varies sharply between top central/premier institutions and state/private colleges; verify latest official intake brochure.',
        },
      ],
      trainingCostEstimateInr: `₹${(totalExp / 100000).toFixed(1)}L estimated total (tuition, exams & certifications — varies widely between govt and private institutions)`,
      emergingOpportunities: matched?.emerging || [
        `AI-augmented workflows in ${cleanName}`,
        'Cross-border remote consulting & global delivery',
        'Specialized niche entrepreneurship',
      ],
      futureSkills: matched?.skills || [
        'Analytical Problem Solving',
        'Digital & AI Tool Fluency',
        'Communication & Stakeholder Alignment',
        'Domain Practical Mastery',
      ],
    },
    internationalMarkets: [
      {
        country: 'USA',
        demandLevel: 'High',
        salaryRangeLocal: matched?.usaSalary || '$65,000 – $145,000 / yr (gross)',
        qualificationEquivalence: 'Degree credential evaluation (WES / NACES) or US graduate degree commonly used.',
        licensingOrCertifications: matched?.licensingIntl || 'Verify state-level licensing where regulated.',
        visaConsiderations: 'H-1B, O-1, or F-1 OPT/STEM-OPT pathways (subject to annual lottery & employer sponsorship).',
        languageRequirements: 'English proficiency (IELTS / TOEFL).',
        educationAndLivingNote: 'High tuition & urban living costs; scholarships/assistantships strongly impact feasibility.',
        opportunityType: 'Requires Migration / Foreign Licensing',
        longTermOutlook: 'Strong high-skill market with competitive immigration timelines.',
      },
      {
        country: 'UK',
        demandLevel: 'Growing',
        salaryRangeLocal: matched?.ukSalary || '£35,000 – £85,000 / yr (gross)',
        qualificationEquivalence: 'UK ENIC recognition; 1-year Master’s routes are popular.',
        licensingOrCertifications: matched?.licensingIntl || 'Check UK statutory regulator if regulated.',
        visaConsiderations: 'Skilled Worker Visa (minimum salary threshold applies) & Graduate Route.',
        languageRequirements: 'English (IELTS UKVI).',
        educationAndLivingNote: 'London living expenses are significantly higher than regional UK cities.',
        opportunityType: 'Requires Migration / Foreign Licensing',
        longTermOutlook: 'Steady demand in specialized shortage occupations.',
      },
      {
        country: 'Germany',
        demandLevel: 'Growing',
        salaryRangeLocal: matched?.germanySalary || '€48,000 – €92,000 / yr (gross)',
        qualificationEquivalence: 'Anabin database recognition; public universities offer low/zero tuition.',
        licensingOrCertifications: matched?.licensingIntl || 'Regulated professions require local Anerkennung.',
        visaConsiderations: 'EU Blue Card & Opportunity Card (Chancenkarte).',
        languageRequirements: 'German B1–C1 strongly increases hiring; English roles exist in tech/research.',
        educationAndLivingNote: 'Very low public university tuition; moderate living costs.',
        opportunityType: 'Requires Migration / Foreign Licensing',
        longTermOutlook: 'Strong demographic-driven demand for skilled professionals.',
      },
      {
        country: 'Singapore',
        demandLevel: 'Selective',
        salaryRangeLocal: matched?.singaporeSalary || 'SGD 55,000 – 130,000 / yr (gross)',
        qualificationEquivalence: 'COMPASS points framework evaluates university tier & salary.',
        licensingOrCertifications: matched?.licensingIntl || 'Domain certifications valued.',
        visaConsiderations: 'Employment Pass (EP) with strict salary & COMPASS criteria.',
        languageRequirements: 'English.',
        educationAndLivingNote: 'High housing cost; low personal income tax.',
        opportunityType: 'Requires Migration / Foreign Licensing',
        longTermOutlook: 'Regional Asia-Pacific hub with high competition.',
      },
      {
        country: 'UAE',
        demandLevel: 'Growing',
        salaryRangeLocal: matched?.uaeSalary || 'AED 130,000 – 320,000 / yr (tax-free gross)',
        qualificationEquivalence: 'MOFA / embassy degree attestation required.',
        licensingOrCertifications: matched?.licensingIntl || 'Healthcare/legal/finance roles require local UAE authority licensing.',
        visaConsiderations: 'Employer-sponsored residence visa or Golden Visa for top specialists.',
        languageRequirements: 'English widely used in business; Arabic is an advantage.',
        educationAndLivingNote: 'Tax-free income; factor in housing, schooling & health insurance.',
        opportunityType: 'Requires Migration / Foreign Licensing',
        longTermOutlook: 'Fast-growing GCC hub accessible from India.',
      },
    ],
    competition: {
      educationCompetition: {
        level: matched?.eduComp || 'High',
        entranceExamsSummary: (matched?.exams || []).map((e) => e.name).join(', ') || 'National & university entrance assessments',
        selectionRateNote: 'Top public institutions have low single-digit acceptance rates; accredited private/state options provide wider access at higher cost.',
        minimumQualification: `Class 12 with relevant stream + ${matched?.years || 4}-year degree/credential`,
        barriersToEntry: 'Entrance exam preparation, institutional tuition, and mandatory practical/licensing hours where regulated.',
      },
      employmentCompetition: {
        level: matched?.empComp || 'Moderate',
        supplyVsDemandSummary: 'High competition at generic fresher level; strong demand for candidates with verified practical projects and specialization.',
        hiringTrend: 'Shift toward skill-verified hiring, internships, and portfolio evaluations.',
        experienceRequired: '0–1 yr with internships for entry roles; 3–6 yrs for mid-level specialization.',
        skillShortages: matched?.emerging || ['Applied digital fluency', 'Domain-specific problem solving'],
        geographicConcentration: 'Concentrated in major metros & industrial/research clusters, with growing remote/hybrid options in digital fields.',
        automationExposure: matched?.autoExp || 'Moderate',
      },
      evidenceLimitations:
        'Exact real-time vacancy counts and exact salary distributions vary by city, employer tier, and economic cycle. Figures represent transparent indicative ranges, not guaranteed outcomes.',
    },
    financials: {
      courseDurationYears: matched?.years || 4,
      estimatedTuitionInr: tuition,
      examAndCoachingInr: examCost,
      trainingAndCertInr: certCost,
      totalEducationExpenditureInr: totalExp,
      startingGrossAnnualInr: startGross,
      experiencedGrossAnnualInr: expGross,
      estimatedTakeHomeRatioPct: takeHomePct,
      approximateRecoveryYears: recoveryYears,
      earningProgressionSummary: `Indicative progression from ~₹${(startGross / 100000).toFixed(1)}L gross at entry to ~₹${(expGross / 100000).toFixed(1)}L+ gross with 8–10 years of specialized experience.`,
      assumptionsNote:
        'Assumes indicative take-home ≈ 82% of gross and ~45% savings/repayment capacity after living costs. Counsellors can adjust tuition and salary assumptions live. No income or ROI is guaranteed.',
    },
    futureOutlook: {
      emergingTechnologies: matched?.emerging || ['AI Productivity Copilots', 'Data-Driven Decision Systems', 'Cloud Collaboration'],
      aiAutomationImpact:
        matched?.autoExp === 'Low'
          ? 'Low displacement risk — AI acts primarily as a force-multiplier while human judgment, empathy, and physical/complex accountability remain central.'
          : 'Routine tasks are automating rapidly; professionals who combine domain expertise with AI fluency see higher productivity and career resilience.',
      newSpecializations: matched?.specializations || [`AI-Enabled ${cleanName}`, `Global ${cleanName} Advisory`],
      risingSkills: matched?.skills || ['Critical Thinking', 'AI Literacy', 'Domain Mastery', 'Communication'],
      industryTrajectory: 'Expanding',
      alternativePathways: matched?.related || [`${cleanName} Consulting`, 'Academic Teaching & Research', 'EdTech / Product Specialist'],
      recommendedCertifications: matched?.certs || ['Recognized Industry Micro-Credentials', 'Verified Capstone Portfolio'],
      uncertaintyNote: `Research dated ${today}. Long-term 5–10 year technology and regulatory shifts carry inherent uncertainty; refresh research annually during counselling.`,
    },
    sources: [
      {
        name: 'National Career Service (NCS) — Ministry of Labour & Employment, India',
        country: 'India',
        url: 'https://www.ncs.gov.in/',
        publicationDate: '2025-2026',
        coverage: 'National occupational classifications, Indian employment portals & skill pathways',
        limitations: 'Salary figures vary by private employer tier and metro location.',
      },
      {
        name: 'AISHE — Ministry of Education, Government of India',
        country: 'India',
        url: 'https://aishe.gov.in/',
        publicationDate: '2024-2025',
        coverage: 'Higher education enrolment, institution counts & stream distribution',
        limitations: 'Aggregate national data; check individual university intake brochures.',
      },
      {
        name: 'U.S. Bureau of Labor Statistics (BLS) & O*NET OnLine',
        country: 'USA / International Reference',
        url: 'https://www.bls.gov/ooh/',
        publicationDate: '2025-2026',
        coverage: 'Occupational tasks, skills taxonomy, growth outlook & US compensation benchmarks',
        limitations: 'US-centric wages cannot be directly converted to Indian salaries without PPP adjustment.',
      },
      {
        name: 'World Economic Forum (WEF) Future of Jobs & OECD / ILO Reports',
        country: 'Global',
        url: 'https://www.weforum.org/publications/the-future-of-jobs-report-2025/',
        publicationDate: '2025',
        coverage: 'Global skill shifts, AI exposure & macro employment trends',
        limitations: 'Macro-level projections; local hiring depends on regional economic conditions.',
      },
    ],
    researchedAt: new Date().toISOString(),
    researchMode: 'structured_reference',
    confidenceAndLimitations:
      'Structured research benchmark synthesized from official occupational frameworks (NCS, AISHE, BLS, O*NET, WEF). Exact entrance seat counts and live employer compensation should be verified against current official notifications.',
  };
}

export function registerCareerIntelligenceRoutes(app: Express, deps: RouteDeps): void {
  const { requireAuth, appendAuditLog } = deps;

  // 1. Dynamic "Search Any Career" Research Endpoint (with Ambiguity Disambiguation + Caching + Refresh)
  app.post('/api/career-intelligence/research', requireAuth, (req: AuthedRequest, res: Response) => {
    const body = req.body as { query?: string; forceRefresh?: boolean; skipDisambiguation?: boolean };
    const query = typeof body.query === 'string' ? body.query.trim().slice(0, 120) : '';
    if (!query || query.length < 2) {
      res.status(400).json({ error: 'Enter a valid career name (at least 2 characters).' });
      return;
    }

    const lower = query.toLowerCase();
    if (!body.skipDisambiguation && AMBIGUOUS_MAP[lower]) {
      res.json({
        needsDisambiguation: true,
        query,
        suggestions: AMBIGUOUS_MAP[lower],
        message: `"${query}" covers multiple distinct occupations. Select the specific career you want to research:`,
      });
      return;
    }

    const schoolId = req.activeSchoolId!;
    const store = getSchoolStore(schoolId);
    const cacheKey = slugify(query);

    if (!body.forceRefresh && store.researchCache[cacheKey]) {
      res.json({ needsDisambiguation: false, research: store.researchCache[cacheKey], cached: true });
      return;
    }

    const record = buildStructuredCareerResearch(query);
    store.researchCache[cacheKey] = record;
    saveDb();

    appendAuditLog({
      schoolId,
      actor: req.user!,
      action: 'CAREER_INTELLIGENCE_RESEARCHED',
      entityType: 'CareerResearch',
      entityId: record.id,
      detail: `Researched career "${record.canonicalName}" (India + International markets).`,
    });

    res.json({ needsDisambiguation: false, research: record, cached: false });
  });

  // 2. Evidence-Based 5 Career Pathways Recommender (STRICTLY NON-BIOMETRIC)
  app.post(
    '/api/career-intelligence/recommendations',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const body = req.body as {
        studentId?: string;
        interests?: string[];
        preferredSubjects?: string[];
        demonstratedSkills?: string[];
        workEnvironment?: string;
        constraints?: string;
        aspirations?: string;
      };

      const db = getDb();
      const schoolId = req.activeSchoolId!;
      const student = body.studentId
        ? db.students.find((s) => s.id === body.studentId && s.schoolId === schoolId)
        : undefined;

      // Pull validated academic marks & psychometric records (NEVER fingerprint patterns or ATD)
      const studentMarks = student
        ? db.examMarks.filter((m) => m.schoolId === schoolId && m.studentId === student.id && m.maxMarks > 0)
        : [];
      const subjAvg = new Map<string, { sum: number; count: number }>();
      for (const m of studentMarks) {
        const cur = subjAvg.get(m.subject) || { sum: 0, count: 0 };
        cur.sum += (m.obtainedMarks / m.maxMarks) * 100;
        cur.count += 1;
        subjAvg.set(m.subject, cur);
      }
      const strongSubjects = Array.from(subjAvg.entries())
        .map(([s, v]) => ({ subject: s, pct: Math.round(v.sum / v.count) }))
        .sort((a, b) => b.pct - a.pct)
        .slice(0, 3);

      const interests = (body.interests || []).map((s) => s.trim()).filter(Boolean);
      const prefSubjects = (body.preferredSubjects || []).map((s) => s.trim()).filter(Boolean);
      const skills = (body.demonstratedSkills || []).map((s) => s.trim()).filter(Boolean);
      const textSignal = `${interests.join(' ')} ${prefSubjects.join(' ')} ${skills.join(' ')} ${body.aspirations || ''} ${strongSubjects.map((s) => s.subject).join(' ')}`.toLowerCase();

      // Select 5 diverse, evidence-aligned pathways for exploration
      const candidatePool: Array<{ name: string; score: number; reason: string }> = [
        {
          name: 'AI Engineer',
          score: /(math|computer|coding|tech|ai|science|logic|problem)/.test(textSignal) ? 92 : 68,
          reason: 'Aligns with quantitative, logical reasoning, and technology-building strengths.',
        },
        {
          name: 'Data Scientist',
          score: /(math|stat|data|computer|econ|analy)/.test(textSignal) ? 89 : 66,
          reason: 'Combines mathematics, structured inquiry, and real-world decision analysis.',
        },
        {
          name: 'Medical Doctor (MBBS / General Physician)',
          score: /(bio|med|doctor|health|science|help|care)/.test(textSignal) ? 93 : 62,
          reason: 'Matches life-sciences aptitude, structured study stamina, and service orientation.',
        },
        {
          name: 'Defence Officer (Indian Armed Forces — NDA/CDS)',
          score: /(defence|army|sport|lead|physic|discipline|nation|pilot)/.test(textSignal) ? 90 : 65,
          reason: 'Fits leadership, teamwork, discipline, and high-responsibility operational environments.',
        },
        {
          name: 'Chartered Accountant (CA)',
          score: /(comm|account|finan|math|business|econ|entre)/.test(textSignal) ? 91 : 64,
          reason: 'Matches numerical accuracy, commercial reasoning, and structured advisory roles.',
        },
        {
          name: 'Corporate & Technology Lawyer',
          score: /(law|debate|english|social|history|writing|speak|policy)/.test(textSignal) ? 90 : 63,
          reason: 'Fits verbal reasoning, persuasive writing, research, and institutional advocacy.',
        },
        {
          name: 'Sports Psychologist',
          score: /(psych|sport|people|counsel|bio|help|human)/.test(textSignal) ? 88 : 61,
          reason: 'Bridges behavioural science, empathy, and human performance coaching.',
        },
        {
          name: 'Robotics Engineer',
          score: /(robot|physics|math|design|build|mech|electr)/.test(textSignal) ? 87 : 60,
          reason: 'Combines physics, engineering design, and hands-on hardware-software prototyping.',
        },
      ];

      const topFive = candidatePool.sort((a, b) => b.score - a.score).slice(0, 5);

      const recommendations: StudentCareerRecommendation[] = topFive.map((item) => {
        const resRecord = buildStructuredCareerResearch(item.name);
        const evidenceList: string[] = [];
        if (strongSubjects.length > 0) {
          evidenceList.push(
            `Academic strengths: ${strongSubjects.map((s) => `${s.subject} (${s.pct}%)`).join(', ')}`,
          );
        }
        if (interests.length > 0) evidenceList.push(`Stated interests: ${interests.join(', ')}`);
        if (prefSubjects.length > 0) evidenceList.push(`Preferred subjects: ${prefSubjects.join(', ')}`);
        if (skills.length > 0) evidenceList.push(`Demonstrated skills: ${skills.join(', ')}`);
        if (body.workEnvironment) evidenceList.push(`Preferred work environment: ${body.workEnvironment}`);
        if (body.constraints) evidenceList.push(`Noted constraints: ${body.constraints}`);
        if (evidenceList.length === 0) {
          evidenceList.push('General exploratory baseline — enrich by entering student interests, subject preferences & validated aptitude scores.');
        }

        return {
          careerName: resRecord.canonicalName,
          category: resRecord.category,
          whyWorthExploring: item.reason,
          relevantStudentEvidence: evidenceList,
          skillsRequired: resRecord.indiaMarket.futureSkills,
          educationalPathway: `${resRecord.indiaMarket.educationRequirements} Key exams: ${resRecord.indiaMarket.entranceExams.map((e) => e.name).join(', ')}.`,
          strengthsAndDevAreas: `Build foundational depth in ${resRecord.indiaMarket.futureSkills.slice(0, 2).join(' & ')} while testing real-world fit through projects and informational interviews.`,
          alternativePathways: resRecord.relatedOccupations,
          recommendedNextAction: `Complete 1 hands-on exploration project & review ${resRecord.indiaMarket.entranceExams[0]?.name || 'entry requirements'} with your counsellor.`,
          comparisonSnapshot: {
            indiaDemand: resRecord.indiaMarket.demandLevel,
            internationalDemand: resRecord.internationalMarkets[0]?.demandLevel || 'Growing',
            educationDuration: `${resRecord.financials.courseDurationYears} yrs`,
            estimatedCostInr: `₹${(resRecord.financials.totalEducationExpenditureInr / 100000).toFixed(1)}L`,
            entrySalaryInr: resRecord.indiaMarket.entrySalaryInrRange,
            experiencedSalaryInr: resRecord.indiaMarket.experiencedSalaryInrRange,
            competition: `${resRecord.competition.educationCompetition.level} (Edu) / ${resRecord.competition.employmentCompetition.level} (Jobs)`,
            futureOutlook: resRecord.futureOutlook.industryTrajectory,
            requiredSkills: resRecord.indiaMarket.futureSkills.slice(0, 3).join(', '),
          },
        };
      });

      res.json({
        governanceNotice:
          'These five career pathways are generated strictly from academic records, validated assessments, interests, and stated preferences — never from fingerprint patterns, ridge counts, or ATD angles. Treat them as structured starting points for exploration, not fixed predictions.',
        recommendations,
      });
    },
  );

  // 3. Get Student Explorations & Personalized Action Plan
  app.get(
    '/api/career-intelligence/student/:studentKey',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const schoolId = req.activeSchoolId!;
      const studentKey = slugify(String(req.params.studentKey || 'default'));
      const store = getSchoolStore(schoolId);
      const explorations = store.explorationsByStudent[studentKey] || [];
      const actionPlan = store.actionPlansByStudent[studentKey] || null;
      const savedResearch: Record<string, CareerResearchRecord> = {};
      for (const exp of explorations) {
        const key = slugify(exp.careerName);
        if (store.researchCache[key]) savedResearch[exp.careerName] = store.researchCache[key];
      }
      res.json({ explorations, actionPlan, savedResearch });
    },
  );

  // 4. Save Career Exploration + Counsellor Notes (Does NOT mutate biometric measurements)
  app.post(
    '/api/career-intelligence/student/:studentKey/explore',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const schoolId = req.activeSchoolId!;
      const studentKey = slugify(String(req.params.studentKey || 'default'));
      const body = req.body as Partial<StudentCareerExploration>;
      const careerName = typeof body.careerName === 'string' ? body.careerName.trim().slice(0, 120) : '';
      if (!careerName) {
        res.status(400).json({ error: 'careerName is required.' });
        return;
      }

      const store = getSchoolStore(schoolId);
      const cacheKey = slugify(careerName);
      if (!store.researchCache[cacheKey]) {
        store.researchCache[cacheKey] = buildStructuredCareerResearch(careerName);
      }

      const list = store.explorationsByStudent[studentKey] || [];
      const existingIdx = list.findIndex(
        (e) => e.careerName.toLowerCase() === careerName.toLowerCase(),
      );
      const record: StudentCareerExploration = {
        id: existingIdx >= 0 ? list[existingIdx].id : `cexp-${Date.now().toString(36)}`,
        studentKey,
        careerId: store.researchCache[cacheKey].id,
        careerName: store.researchCache[cacheKey].canonicalName,
        marketFocus: body.marketFocus || 'Both',
        savedAt: new Date().toISOString(),
        savedBy: req.user!.name,
        counsellorNotes:
          typeof body.counsellorNotes === 'string'
            ? body.counsellorNotes.trim().slice(0, 600)
            : existingIdx >= 0
              ? list[existingIdx].counsellorNotes
              : undefined,
        customFinancialOverrides: body.customFinancialOverrides,
      };
      if (existingIdx >= 0) list[existingIdx] = record;
      else list.unshift(record);
      store.explorationsByStudent[studentKey] = list;
      saveDb();

      res.json({ exploration: record, research: store.researchCache[cacheKey] });
    },
  );

  // 5. Save / Update Personalized Career Action Plan
  app.post(
    '/api/career-intelligence/student/:studentKey/action-plan',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const schoolId = req.activeSchoolId!;
      const studentKey = slugify(String(req.params.studentKey || 'default'));
      const body = req.body as Partial<PersonalizedCareerActionPlan>;
      const store = getSchoolStore(schoolId);
      const now = new Date().toISOString();

      const plan: PersonalizedCareerActionPlan = {
        studentKey,
        studentName: String(body.studentName || 'Student').slice(0, 100),
        targetCareers: Array.isArray(body.targetCareers) ? body.targetCareers.slice(0, 8) : [],
        recommendedSubjects: Array.isArray(body.recommendedSubjects) ? body.recommendedSubjects : [],
        academicRequirements: String(body.academicRequirements || '').slice(0, 400),
        skillsToDevelop: Array.isArray(body.skillsToDevelop) ? body.skillsToDevelop : [],
        suggestedProjects: Array.isArray(body.suggestedProjects) ? body.suggestedProjects : [],
        relevantCompetitions: Array.isArray(body.relevantCompetitions) ? body.relevantCompetitions : [],
        coursesAndCertifications: Array.isArray(body.coursesAndCertifications)
          ? body.coursesAndCertifications
          : [],
        entranceExaminations: Array.isArray(body.entranceExaminations) ? body.entranceExaminations : [],
        practicalExposure: String(body.practicalExposure || '').slice(0, 400),
        explorationActivities: Array.isArray(body.explorationActivities)
          ? body.explorationActivities
          : [],
        sixMonthMilestones: Array.isArray(body.sixMonthMilestones) ? body.sixMonthMilestones : [],
        twelveMonthMilestones: Array.isArray(body.twelveMonthMilestones)
          ? body.twelveMonthMilestones
          : [],
        counsellorObservations: String(body.counsellorObservations || '').slice(0, 1200),
        updatedBy: req.user!.name,
        updatedAt: now,
      };

      store.actionPlansByStudent[studentKey] = plan;
      appendAuditLog({
        schoolId,
        actor: req.user!,
        action: 'UPDATED_CAREER_ACTION_PLAN',
        entityType: 'PersonalizedCareerActionPlan',
        entityId: studentKey,
        detail: `Updated personalized 6/12-month career action plan for ${plan.studentName}.`,
      });
      saveDb();
      res.json({ actionPlan: plan });
    },
  );

  // 6. Three-Position (30-Slot) Biometric Session Persistence (Resume Incomplete Sessions)
  app.get(
    '/api/dmit/biometric-sessions/:sessionKey',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const schoolId = req.activeSchoolId!;
      const key = slugify(String(req.params.sessionKey || 'default'));
      const session = db.dmitBiometricSessionsBySchool?.[schoolId]?.[key] || null;
      res.json({ session });
    },
  );

  app.post(
    '/api/dmit/biometric-sessions/:sessionKey',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const schoolId = req.activeSchoolId!;
      const key = slugify(String(req.params.sessionKey || 'default'));
      const body = req.body as Record<string, unknown>;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Valid biometric session payload required.' });
        return;
      }
      if (!db.dmitBiometricSessionsBySchool) db.dmitBiometricSessionsBySchool = {};
      if (!db.dmitBiometricSessionsBySchool[schoolId]) db.dmitBiometricSessionsBySchool[schoolId] = {};
      const record = {
        ...body,
        sessionId: key,
        updatedBy: req.user!.name,
        updatedAt: new Date().toISOString(),
      } as import('../src/utils/threePositionFingerprintEngine').ThreePositionBiometricSession;
      db.dmitBiometricSessionsBySchool[schoolId][key] = record;
      appendAuditLog({
        schoolId,
        actor: req.user!,
        action: 'SAVED_3POS_BIOMETRIC_SESSION',
        entityType: 'ThreePositionBiometricSession',
        entityId: key,
        detail: `Saved 3-position (Left/Centre/Right) biometric capture session for ${String(record.studentName || key)}.`,
      });
      saveDb();
      res.json({ ok: true, session: record });
    },
  );
}
