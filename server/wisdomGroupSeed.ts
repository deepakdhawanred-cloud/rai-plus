import type {
  AttendanceRecord,
  BusRoute,
  FeeLedgerAccount,
  FeePaymentReceipt,
  GatePassRecord,
  School,
  SmsAlertLogEntry,
  StudentRecord,
  StudentTransportAllocation,
  TransportDailyAttendanceRecord,
  UserAccount,
  VisitorLogRecord,
} from '../src/types';
import type { DatabaseState } from './seedData.ts';
import { hashPassword } from './security.ts';

export const WISDOM_GROUP_ID = 'grp-wisdom-vidyapeeth-jind';
export const WISDOM_GROUP_NAME = 'Wisdom Vidyapeeth Group (Jind)';

export const WISDOM_SCHOOL_IDS = {
  shiv: 'school-wisdom-shiv',
  academy: 'school-wisdom-academy',
  xyz: 'school-wisdom-xyz',
} as const;

export const WISDOM_ALL_SCHOOL_IDS: string[] = [
  WISDOM_SCHOOL_IDS.shiv,
  WISDOM_SCHOOL_IDS.academy,
  WISDOM_SCHOOL_IDS.xyz,
];

/**
 * Strictly restricted module overrides for Wisdom Vidyapeeth Group:
 * ONLY Digital Visitor Register, Gate Pass with Photograph, Attendance (Morning/Evening Bus + School In/Out),
 * Fee Management, SMS Alerts, and Live GPS Transport Monitoring.
 */
export const WISDOM_GROUP_FEATURE_OVERRIDES: Record<string, boolean> = {
  core_attendance_notebook: true,
  attendance_manual: true,
  attendance_rfid: true,
  attendance_biometric: false,
  finance_fees: true,
  school_operations: true,
  transport_basic: true,
  google_maps_gps: true,
  // Explicitly disabled modules outside client scope
  marks_report_cards: false,
  student_360: false,
  quick_revise_resources: false,
  events_calendar: false,
  smart_timetable_leave: false,
  admissions_crm: false,
  interactive_learning_lab: false,
  reading_numeracy_lab: false,
  intelligence_games: false,
  cognitive_vcip_thinking: false,
  psychometric_career: false,
  clinical_remedial_care: false,
};

export const WISDOM_GROUP_ENABLED_FEATURES: string[] = [
  'core_attendance_notebook',
  'attendance_manual',
  'attendance_rfid',
  'finance_fees',
  'school_operations',
  'transport_basic',
  'google_maps_gps',
];

function makePortraitSvgDataUrl(initials: string, bgHex: string, subtitle: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="180" viewBox="0 0 160 180"><rect width="160" height="180" rx="14" fill="${bgHex}"/><circle cx="80" cy="64" r="32" fill="#FFFFFF" fill-opacity="0.22"/><circle cx="80" cy="58" r="20" fill="#F8FAFC"/><path d="M44 132c4-22 18-34 36-34s32 12 36 34" fill="#F8FAFC"/><text x="80" y="156" text-anchor="middle" fill="#FFFFFF" font-family="Arial,sans-serif" font-size="13" font-weight="700">${initials}</text><text x="80" y="170" text-anchor="middle" fill="#E2E8F0" font-family="Arial,sans-serif" font-size="9">${subtitle}</text></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg, 'utf-8').toString('base64')}`;
}

export function ensureWisdomVidyapeethGroupSeeded(db: DatabaseState): boolean {
  let changed = false;
  const nowIso = new Date().toISOString();
  const today = nowIso.slice(0, 10);

  // 1. Seed the 3 Institutions under Wisdom Vidyapeeth Group (Jind, Haryana)
  const wisdomSchools: School[] = [
    {
      id: WISDOM_SCHOOL_IDS.shiv,
      name: 'Shiv Sr. Sec. School (K–12) · Wisdom Group',
      code: 'WVG-SHIV-01',
      city: 'Jind (Gatauli)',
      state: 'Haryana',
      board: 'CBSE',
      udiseCode: '06090301802',
      haryanaMisCode: 'HR-JND-SHIV-01',
      session: '2026-27',
      subscriptionPlan: 'Premium Campus',
      active: true,
      studentCount: 640,
      teacherCount: 34,
      paymentStatus: 'Paid',
      paidAmountInr: 14999,
      billingCycle: 'Monthly',
      validUntil: '2027-03-31',
      customFeatureOverrides: { ...WISDOM_GROUP_FEATURE_OVERRIDES },
      enabledFeatures: [...WISDOM_GROUP_ENABLED_FEATURES],
      allotmentNotes:
        'Wisdom Vidyapeeth Group (Jind) — Scope locked to Digital Visitor Register, Photo Gate Pass, Morning/Evening Bus + School In/Out Attendance, Fee Management, SMS Alerts & GPS Transport Monitoring.',
      groupId: WISDOM_GROUP_ID,
      groupName: WISDOM_GROUP_NAME,
      institutionType: 'k12_school',
      branchName: 'Gatauli / Jind K–12 Campus',
      address: 'Gatauli (Julana Block), Jind, Haryana – 126101 · Group HQ: SCO 138, Urban Estate, Gohana Road, Jind – 126102',
      phone: '+91-9467766501, +91-9466866501',
      website: 'https://www.wisdomvidyapeeth.com',
    },
    {
      id: WISDOM_SCHOOL_IDS.academy,
      name: 'Wisdom Academy (IIT-JEE · NEET · NDA Coaching)',
      code: 'WVG-ACAD-02',
      city: 'Jind',
      state: 'Haryana',
      board: 'CBSE',
      udiseCode: 'COACH-JND-WVG-02',
      haryanaMisCode: 'HR-JND-WISDOM-02',
      session: '2026-27',
      subscriptionPlan: 'Premium Campus',
      active: true,
      studentCount: 420,
      teacherCount: 18,
      paymentStatus: 'Paid',
      paidAmountInr: 14999,
      billingCycle: 'Monthly',
      validUntil: '2027-03-31',
      customFeatureOverrides: { ...WISDOM_GROUP_FEATURE_OVERRIDES },
      enabledFeatures: [...WISDOM_GROUP_ENABLED_FEATURES],
      allotmentNotes:
        'Wisdom Vidyapeeth (Jind Coaching Wing — IIT-JEE / NEET / NDA Only) — Digital Visitor Register, Photo Gate Pass, Bus + Campus In/Out Attendance, Fee Management, SMS Alerts & GPS Transport.',
      groupId: WISDOM_GROUP_ID,
      groupName: WISDOM_GROUP_NAME,
      institutionType: 'coaching_academy',
      branchName: 'SCO 138, Urban Estate, Gohana Road, Jind',
      address: 'SCO 138, District Shopping Centre, Block A, Urban Estate (HUDA Complex), near Bisla Sweets Bakery, Gohana Road, Jind, Haryana – 126102',
      phone: '+91-9467766501, +91-9466866501',
      website: 'https://www.wisdomvidyapeeth.com',
    },
    {
      id: WISDOM_SCHOOL_IDS.xyz,
      name: 'XYZ School · Wisdom Vidyapeeth Group',
      code: 'WVG-XYZ-03',
      city: 'Jind',
      state: 'Haryana',
      board: 'CBSE',
      udiseCode: '06090304409',
      haryanaMisCode: 'HR-JND-XYZ-03',
      session: '2026-27',
      subscriptionPlan: 'Premium Campus',
      active: true,
      studentCount: 380,
      teacherCount: 22,
      paymentStatus: 'Paid',
      paidAmountInr: 14999,
      billingCycle: 'Monthly',
      validUntil: '2027-03-31',
      customFeatureOverrides: { ...WISDOM_GROUP_FEATURE_OVERRIDES },
      enabledFeatures: [...WISDOM_GROUP_ENABLED_FEATURES],
      allotmentNotes:
        'XYZ School (Wisdom Vidyapeeth Group, Jind) — Digital Visitor Register, Photo Gate Pass, Bus + School In/Out Attendance, Fee Management, SMS Alerts & GPS Transport.',
      groupId: WISDOM_GROUP_ID,
      groupName: WISDOM_GROUP_NAME,
      institutionType: 'partner_school',
      branchName: 'Jind Partner Campus',
      address: 'Safidon Road Campus, Jind, Haryana – 126102 · Managed by Wisdom Vidyapeeth Group',
      phone: '+91-9467766501',
      website: 'https://www.wisdomvidyapeeth.com',
    },
  ];

  for (const sc of wisdomSchools) {
    if (!db.schools.some((s) => s.id === sc.id)) {
      db.schools.push(sc);
      changed = true;
    }
  }

  // 2. Seed Client-Ready Users with real salted scrypt password hashes
  const wisdomUsers: UserAccount[] = [
    {
      id: 'usr-wvg-director',
      name: 'Rajesh Sharma (Wisdom Group Director)',
      email: 'director@wisdomvidyapeeth.in',
      username: 'wisdom.director',
      employeeId: 'WVG-DIR-001',
      department: 'Group Management',
      branch: 'SCO 138, Urban Estate, Jind (All 3 Campuses)',
      mobile: '+91-9467766501',
      joiningDate: '2024-04-01',
      accountStatus: 'Active',
      role: 'school_admin',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      authorizedSchoolIds: [...WISDOM_ALL_SCHOOL_IDS],
      designation: 'Group Director & COO — Wisdom Vidyapeeth Group (Jind)',
      passwordHash: hashPassword('Wisdom@2026'),
      mustChangePassword: false,
      createdBy: 'Rai Plus Platform Setup',
      createdAt: '2026-04-01T09:00:00.000Z',
      lastLoginAt: null,
    },
    {
      id: 'usr-wvg-shiv-principal',
      name: 'Dr. Sunita Deswal',
      email: 'principal@shivsrsecjind.in',
      username: 'shiv.principal',
      employeeId: 'SHIV-PRN-001',
      department: 'Administration',
      branch: 'Shiv Sr. Sec. School (K–12), Jind',
      mobile: '+91-9466866501',
      joiningDate: '2024-04-01',
      accountStatus: 'Active',
      role: 'principal',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      designation: 'Principal — Shiv Sr. Sec. School (K–12)',
      passwordHash: hashPassword('Shiv@2026'),
      mustChangePassword: false,
      createdBy: 'Rajesh Sharma (Wisdom Group Director)',
      createdAt: '2026-04-01T09:05:00.000Z',
      lastLoginAt: null,
    },
    {
      id: 'usr-wvg-acad-head',
      name: 'Vikram Dahiya',
      email: 'head@wisdomacademyjind.in',
      username: 'wisdom.head',
      employeeId: 'WVA-HD-001',
      department: 'IIT-JEE / NEET / NDA Wing',
      branch: 'Wisdom Academy, Urban Estate, Jind',
      mobile: '+91-9467766502',
      joiningDate: '2024-04-01',
      accountStatus: 'Active',
      role: 'principal',
      schoolId: WISDOM_SCHOOL_IDS.academy,
      designation: 'Centre Head — Wisdom Academy (IIT-JEE / NEET / NDA)',
      passwordHash: hashPassword('Academy@2026'),
      mustChangePassword: false,
      createdBy: 'Rajesh Sharma (Wisdom Group Director)',
      createdAt: '2026-04-01T09:10:00.000Z',
      lastLoginAt: null,
    },
    {
      id: 'usr-wvg-xyz-principal',
      name: 'Meena Malik',
      email: 'principal@xyzschooljind.in',
      username: 'xyz.principal',
      employeeId: 'XYZ-PRN-001',
      department: 'Administration',
      branch: 'XYZ School, Jind',
      mobile: '+91-9467766503',
      joiningDate: '2024-04-01',
      accountStatus: 'Active',
      role: 'principal',
      schoolId: WISDOM_SCHOOL_IDS.xyz,
      designation: 'Principal — XYZ School (Wisdom Group)',
      passwordHash: hashPassword('Xyz@2026'),
      mustChangePassword: false,
      createdBy: 'Rajesh Sharma (Wisdom Group Director)',
      createdAt: '2026-04-01T09:15:00.000Z',
      lastLoginAt: null,
    },
    {
      id: 'usr-wvg-gate-transport',
      name: 'Sandeep Mor',
      email: 'transport@shivsrsecjind.in',
      username: 'shiv.transport',
      employeeId: 'WVG-TRN-004',
      department: 'Gate Security & Transport GPS',
      branch: 'Shiv Sr. Sec. School, Jind',
      mobile: '+91-9812445501',
      joiningDate: '2024-05-01',
      accountStatus: 'Active',
      role: 'transport_incharge',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      authorizedSchoolIds: [...WISDOM_ALL_SCHOOL_IDS],
      designation: 'Gate Security & Transport GPS Incharge',
      passwordHash: hashPassword('Gate@2026'),
      mustChangePassword: false,
      createdBy: 'Rajesh Sharma (Wisdom Group Director)',
      createdAt: '2026-04-01T09:20:00.000Z',
      lastLoginAt: null,
    },
    {
      id: 'usr-wvg-accounts',
      name: 'Pradeep Singla',
      email: 'accounts@wisdomvidyapeeth.in',
      username: 'wisdom.accounts',
      employeeId: 'WVG-ACC-002',
      department: 'Accounts & Fee Desk',
      branch: 'Wisdom Vidyapeeth Group, Jind',
      mobile: '+91-9812445502',
      joiningDate: '2024-04-15',
      accountStatus: 'Active',
      role: 'accountant',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      authorizedSchoolIds: [...WISDOM_ALL_SCHOOL_IDS],
      designation: 'Senior Fee Accountant — Wisdom Group',
      passwordHash: hashPassword('Fees@2026'),
      mustChangePassword: false,
      createdBy: 'Rajesh Sharma (Wisdom Group Director)',
      createdAt: '2026-04-01T09:25:00.000Z',
      lastLoginAt: null,
    },
  ];

  for (const u of wisdomUsers) {
    if (!db.users.some((x) => x.id === u.id || x.email.toLowerCase() === u.email.toLowerCase())) {
      db.users.push(u);
      changed = true;
    }
  }

  // 3. Seed Demo Students across all 3 Wisdom campuses
  const makeBaseStudent = (p: {
    id: string;
    schoolId: string;
    admissionNo: string;
    name: string;
    classSection: string;
    rollNo: string;
    guardianName: string;
    guardianPhone: string;
    address: string;
    attendancePct: number;
  }): StudentRecord => ({
    id: p.id,
    schoolId: p.schoolId,
    admissionNo: p.admissionNo,
    name: p.name,
    classSection: p.classSection,
    rollNo: p.rollNo,
    house: 'Wisdom House',
    guardianName: p.guardianName,
    guardianPhone: p.guardianPhone,
    address: p.address,
    udiseStudentId: `UD-${p.admissionNo}`,
    haryanaMisId: `MIS-${p.admissionNo}`,
    attendancePct: p.attendancePct,
    feeBalanceInr: 15200,
    totalFeeAnnualInr: 45600,
    reportApprovalStatus: 'Approved',
    formulaVersion: 'v2.0',
    documents: [],
    responsibilities: [],
    achievements: [],
    confidentialCounsellorNote: '',
  });

  const wisdomStudents: StudentRecord[] = [
    // Shiv Sr. Sec. School (K-12)
    makeBaseStudent({
      id: 'stu-wvg-shiv-1',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      admissionNo: 'SHIV-2026-101',
      name: 'Aarav Lather',
      classSection: '10-A',
      rollNo: '01',
      guardianName: 'Surender Lather',
      guardianPhone: '+91-9812011201',
      address: 'Urban Estate Sector 7, Gohana Road, Jind',
      attendancePct: 94,
    }),
    makeBaseStudent({
      id: 'stu-wvg-shiv-2',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      admissionNo: 'SHIV-2026-102',
      name: 'Diya Kundu',
      classSection: '8-A',
      rollNo: '04',
      guardianName: 'Ramesh Kundu',
      guardianPhone: '+91-9812011202',
      address: 'Gatauli Main Road, Julana, Jind',
      attendancePct: 96,
    }),
    makeBaseStudent({
      id: 'stu-wvg-shiv-3',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      admissionNo: 'SHIV-2026-103',
      name: 'Kabir Panghal',
      classSection: '12-Sci',
      rollNo: '09',
      guardianName: 'Satish Panghal',
      guardianPhone: '+91-9812011203',
      address: 'Safidon Road, Jind',
      attendancePct: 91,
    }),
    // Wisdom Academy (IIT-JEE / NEET / NDA Coaching Only)
    makeBaseStudent({
      id: 'stu-wvg-acad-1',
      schoolId: WISDOM_SCHOOL_IDS.academy,
      admissionNo: 'WVA-JEE-201',
      name: 'Rohan Nain',
      classSection: 'IIT-JEE Batch A',
      rollNo: 'J-01',
      guardianName: 'Virender Nain',
      guardianPhone: '+91-9812022301',
      address: 'HUDA Sector 9, Jind',
      attendancePct: 97,
    }),
    makeBaseStudent({
      id: 'stu-wvg-acad-2',
      schoolId: WISDOM_SCHOOL_IDS.academy,
      admissionNo: 'WVA-NEET-202',
      name: 'Ananya Redhu',
      classSection: 'NEET Batch B',
      rollNo: 'N-05',
      guardianName: 'Dr. Kuldeep Redhu',
      guardianPhone: '+91-9812022302',
      address: 'Defence Colony, Jind',
      attendancePct: 95,
    }),
    makeBaseStudent({
      id: 'stu-wvg-acad-3',
      schoolId: WISDOM_SCHOOL_IDS.academy,
      admissionNo: 'WVA-NDA-203',
      name: 'Yashveer Gill',
      classSection: 'NDA Target Batch',
      rollNo: 'D-03',
      guardianName: 'Sub. Balwan Gill',
      guardianPhone: '+91-9812022303',
      address: 'Rohtak Road, Jind',
      attendancePct: 92,
    }),
    // XYZ School
    makeBaseStudent({
      id: 'stu-wvg-xyz-1',
      schoolId: WISDOM_SCHOOL_IDS.xyz,
      admissionNo: 'XYZ-2026-301',
      name: 'Tanvi Hooda',
      classSection: '9-A',
      rollNo: '02',
      guardianName: 'Manoj Hooda',
      guardianPhone: '+91-9812033401',
      address: 'Hansi Road, Jind',
      attendancePct: 93,
    }),
    makeBaseStudent({
      id: 'stu-wvg-xyz-2',
      schoolId: WISDOM_SCHOOL_IDS.xyz,
      admissionNo: 'XYZ-2026-302',
      name: 'Devansh Dhull',
      classSection: '6-A',
      rollNo: '07',
      guardianName: 'Anil Dhull',
      guardianPhone: '+91-9812033402',
      address: 'Scheme No. 5, Jind',
      attendancePct: 90,
    }),
  ];

  for (const st of wisdomStudents) {
    if (!db.students.some((x) => x.id === st.id)) {
      db.students.push(st);
      changed = true;
    }
  }

  // 4. Seed GPS-Enabled Bus Routes across Jind for all 3 campuses
  if (!Array.isArray(db.busRoutes)) db.busRoutes = [];
  const wisdomRoutes: BusRoute[] = [
    {
      id: 'route-wvg-shiv-1',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      routeCode: 'WVG-B1',
      routeName: 'Urban Estate HUDA – Gohana Road – Shiv Sr. Sec. Campus',
      busNumber: 'HR-31-GV-1101',
      capacity: 42,
      driverName: 'Ramphal Singh',
      driverPhone: '+91-9812401101',
      driverLicenseNo: 'HR31-2016004122',
      driverExperienceYears: 11,
      attendantName: 'Suman Devi',
      attendantPhone: '+91-9812401102',
      gpsEnabled: true,
      gpsDeviceId: 'GPS-JND-SHIV-01',
      gpsStatus: 'Live',
      currentLat: 29.3168,
      currentLng: 76.3224,
      currentSpeedKmph: 34,
      headingDeg: 115,
      currentStopIndex: 1,
      activeShift: 'Morning',
      lastGpsPingAt: nowIso,
      monthlyFeeInr: 1200,
      areasCovered: ['Urban Estate', 'Gohana Road', 'Gatauli', 'Julana'],
      stops: [
        { id: 'st-w1-1', name: 'SCO 138 Urban Estate HUDA Gate', area: 'Urban Estate', lat: 29.3156, lng: 76.3318, morningPickupTime: '07:15', eveningDropTime: '14:35', sequence: 1 },
        { id: 'st-w1-2', name: 'Gohana Road Bisla Chowk', area: 'Gohana Road', lat: 29.3122, lng: 76.3401, morningPickupTime: '07:25', eveningDropTime: '14:25', sequence: 2 },
        { id: 'st-w1-3', name: 'Gatauli Bus Stand', area: 'Gatauli', lat: 29.1972, lng: 76.3945, morningPickupTime: '07:45', eveningDropTime: '14:05', sequence: 3 },
      ],
      routeColor: '#1D4ED8',
      active: true,
    },
    {
      id: 'route-wvg-acad-1',
      schoolId: WISDOM_SCHOOL_IDS.academy,
      routeCode: 'WVA-S1',
      routeName: 'Jind City – Defence Colony – Wisdom Academy (JEE/NEET Shuttle)',
      busNumber: 'HR-31-GV-2204',
      capacity: 32,
      driverName: 'Satbir Malik',
      driverPhone: '+91-9812402201',
      driverLicenseNo: 'HR31-2018007721',
      driverExperienceYears: 9,
      attendantName: 'Pawan Kumar',
      attendantPhone: '+91-9812402202',
      gpsEnabled: true,
      gpsDeviceId: 'GPS-JND-ACAD-02',
      gpsStatus: 'Live',
      currentLat: 29.3212,
      currentLng: 76.3189,
      currentSpeedKmph: 28,
      headingDeg: 85,
      currentStopIndex: 1,
      activeShift: 'Morning',
      lastGpsPingAt: nowIso,
      monthlyFeeInr: 1000,
      areasCovered: ['HUDA Sector 9', 'Defence Colony', 'Rohtak Road', 'Urban Estate'],
      stops: [
        { id: 'st-w2-1', name: 'Defence Colony Gate', area: 'Defence Colony', lat: 29.3238, lng: 76.3112, morningPickupTime: '07:30', eveningDropTime: '17:45', sequence: 1 },
        { id: 'st-w2-2', name: 'HUDA Sector 9 Park', area: 'HUDA Sector 9', lat: 29.3191, lng: 76.3264, morningPickupTime: '07:40', eveningDropTime: '17:35', sequence: 2 },
        { id: 'st-w2-3', name: 'Wisdom Academy SCO 138', area: 'Urban Estate', lat: 29.3156, lng: 76.3318, morningPickupTime: '07:50', eveningDropTime: '17:20', sequence: 3 },
      ],
      routeColor: '#047857',
      active: true,
    },
    {
      id: 'route-wvg-xyz-1',
      schoolId: WISDOM_SCHOOL_IDS.xyz,
      routeCode: 'XYZ-B1',
      routeName: 'Hansi Road – Scheme No. 5 – XYZ School Campus',
      busNumber: 'HR-31-GV-3309',
      capacity: 36,
      driverName: 'Mahender Gill',
      driverPhone: '+91-9812403301',
      driverLicenseNo: 'HR31-2017003910',
      driverExperienceYears: 10,
      attendantName: 'Kavita Rani',
      attendantPhone: '+91-9812403302',
      gpsEnabled: true,
      gpsDeviceId: 'GPS-JND-XYZ-03',
      gpsStatus: 'Live',
      currentLat: 29.3114,
      currentLng: 76.3052,
      currentSpeedKmph: 31,
      headingDeg: 60,
      currentStopIndex: 0,
      activeShift: 'Morning',
      lastGpsPingAt: nowIso,
      monthlyFeeInr: 1100,
      areasCovered: ['Hansi Road', 'Scheme No. 5', 'Safidon Road'],
      stops: [
        { id: 'st-w3-1', name: 'Hansi Road Bypass', area: 'Hansi Road', lat: 29.3084, lng: 76.2981, morningPickupTime: '07:20', eveningDropTime: '14:30', sequence: 1 },
        { id: 'st-w3-2', name: 'Scheme No. 5 Chowk', area: 'Scheme No. 5', lat: 29.3145, lng: 76.3122, morningPickupTime: '07:32', eveningDropTime: '14:18', sequence: 2 },
      ],
      routeColor: '#B45309',
      active: true,
    },
  ];

  for (const rt of wisdomRoutes) {
    if (!db.busRoutes.some((r) => r.id === rt.id)) {
      db.busRoutes.push(rt);
      changed = true;
    }
  }

  // 5. Transport Allocations + Morning & Evening Bus Boarding Attendance
  if (!Array.isArray(db.studentTransportAllocations)) db.studentTransportAllocations = [];
  if (!Array.isArray(db.transportAttendance)) db.transportAttendance = [];

  const allocations: StudentTransportAllocation[] = [
    { studentId: 'stu-wvg-shiv-1', schoolId: WISDOM_SCHOOL_IDS.shiv, mode: 'Bus', routeId: 'route-wvg-shiv-1', stopId: 'st-w1-1', stopName: 'SCO 138 Urban Estate HUDA Gate', areaLocality: 'Urban Estate, Jind', pickupTime: '07:15', dropTime: '14:35', assignedBy: 'Sandeep Mor', assignedAt: nowIso },
    { studentId: 'stu-wvg-shiv-2', schoolId: WISDOM_SCHOOL_IDS.shiv, mode: 'Bus', routeId: 'route-wvg-shiv-1', stopId: 'st-w1-3', stopName: 'Gatauli Bus Stand', areaLocality: 'Gatauli, Jind', pickupTime: '07:45', dropTime: '14:05', assignedBy: 'Sandeep Mor', assignedAt: nowIso },
    { studentId: 'stu-wvg-acad-1', schoolId: WISDOM_SCHOOL_IDS.academy, mode: 'Bus', routeId: 'route-wvg-acad-1', stopId: 'st-w2-2', stopName: 'HUDA Sector 9 Park', areaLocality: 'HUDA Sector 9, Jind', pickupTime: '07:40', dropTime: '17:35', assignedBy: 'Sandeep Mor', assignedAt: nowIso },
    { studentId: 'stu-wvg-acad-2', schoolId: WISDOM_SCHOOL_IDS.academy, mode: 'Bus', routeId: 'route-wvg-acad-1', stopId: 'st-w2-1', stopName: 'Defence Colony Gate', areaLocality: 'Defence Colony, Jind', pickupTime: '07:30', dropTime: '17:45', assignedBy: 'Sandeep Mor', assignedAt: nowIso },
    { studentId: 'stu-wvg-xyz-1', schoolId: WISDOM_SCHOOL_IDS.xyz, mode: 'Bus', routeId: 'route-wvg-xyz-1', stopId: 'st-w3-1', stopName: 'Hansi Road Bypass', areaLocality: 'Hansi Road, Jind', pickupTime: '07:20', dropTime: '14:30', assignedBy: 'Sandeep Mor', assignedAt: nowIso },
  ];

  for (const alloc of allocations) {
    if (!db.studentTransportAllocations.some((a) => a.studentId === alloc.studentId)) {
      db.studentTransportAllocations.push(alloc);
      changed = true;
    }
  }

  const busAttendanceDemo: TransportDailyAttendanceRecord[] = [
    { id: `ta-wvg-1-m-${today}`, schoolId: WISDOM_SCHOOL_IDS.shiv, date: today, shift: 'Morning', routeId: 'route-wvg-shiv-1', studentId: 'stu-wvg-shiv-1', status: 'Boarded', boardingStopName: 'SCO 138 Urban Estate HUDA Gate', markedAt: `${today}T07:16:00.000Z`, markedBy: 'Suman Devi (Attendant · RFID)' },
    { id: `ta-wvg-1-e-${today}`, schoolId: WISDOM_SCHOOL_IDS.shiv, date: today, shift: 'Evening', routeId: 'route-wvg-shiv-1', studentId: 'stu-wvg-shiv-1', status: 'Boarded', boardingStopName: 'Shiv Sr. Sec. Campus Gate', markedAt: `${today}T14:05:00.000Z`, markedBy: 'Suman Devi (Attendant · RFID)' },
    { id: `ta-wvg-2-m-${today}`, schoolId: WISDOM_SCHOOL_IDS.shiv, date: today, shift: 'Morning', routeId: 'route-wvg-shiv-1', studentId: 'stu-wvg-shiv-2', status: 'Boarded', boardingStopName: 'Gatauli Bus Stand', markedAt: `${today}T07:46:00.000Z`, markedBy: 'Suman Devi (Attendant · RFID)' },
    { id: `ta-wvg-acad-1-m-${today}`, schoolId: WISDOM_SCHOOL_IDS.academy, date: today, shift: 'Morning', routeId: 'route-wvg-acad-1', studentId: 'stu-wvg-acad-1', status: 'Boarded', boardingStopName: 'HUDA Sector 9 Park', markedAt: `${today}T07:41:00.000Z`, markedBy: 'Pawan Kumar (Attendant)' },
    { id: `ta-wvg-acad-1-e-${today}`, schoolId: WISDOM_SCHOOL_IDS.academy, date: today, shift: 'Evening', routeId: 'route-wvg-acad-1', studentId: 'stu-wvg-acad-1', status: 'Boarded', boardingStopName: 'Wisdom Academy SCO 138', markedAt: `${today}T17:22:00.000Z`, markedBy: 'Pawan Kumar (Attendant)' },
    { id: `ta-wvg-xyz-1-m-${today}`, schoolId: WISDOM_SCHOOL_IDS.xyz, date: today, shift: 'Morning', routeId: 'route-wvg-xyz-1', studentId: 'stu-wvg-xyz-1', status: 'Boarded', boardingStopName: 'Hansi Road Bypass', markedAt: `${today}T07:21:00.000Z`, markedBy: 'Kavita Rani (Attendant)' },
  ];

  for (const rec of busAttendanceDemo) {
    if (!db.transportAttendance.some((x) => x.id === rec.id)) {
      db.transportAttendance.push(rec);
      changed = true;
    }
  }

  // 6. School In & Out Attendance Records
  const schoolInOutDemo: AttendanceRecord[] = [
    { id: `att-wvg-shiv-1-${today}`, schoolId: WISDOM_SCHOOL_IDS.shiv, studentId: 'stu-wvg-shiv-1', date: today, status: 'Present', markingMode: 'rfid', schoolInTime: '07:55', schoolOutTime: '14:02', markedBy: 'Main Gate RFID Reader #1', verifiedAt: `${today}T07:55:00.000Z`, note: 'School IN 07:55 AM · School OUT 02:02 PM (SMS Sent)' },
    { id: `att-wvg-shiv-2-${today}`, schoolId: WISDOM_SCHOOL_IDS.shiv, studentId: 'stu-wvg-shiv-2', date: today, status: 'Present', markingMode: 'rfid', schoolInTime: '07:58', schoolOutTime: '14:04', markedBy: 'Main Gate RFID Reader #1', verifiedAt: `${today}T07:58:00.000Z`, note: 'School IN 07:58 AM · School OUT 02:04 PM (SMS Sent)' },
    { id: `att-wvg-acad-1-${today}`, schoolId: WISDOM_SCHOOL_IDS.academy, studentId: 'stu-wvg-acad-1', date: today, status: 'Present', markingMode: 'rfid', schoolInTime: '08:02', schoolOutTime: '17:18', markedBy: 'Wisdom Academy Reception RFID', verifiedAt: `${today}T08:02:00.000Z`, note: 'Coaching IN 08:02 AM · OUT 05:18 PM (SMS Sent)' },
    { id: `att-wvg-xyz-1-${today}`, schoolId: WISDOM_SCHOOL_IDS.xyz, studentId: 'stu-wvg-xyz-1', date: today, status: 'Present', markingMode: 'rfid', schoolInTime: '08:05', schoolOutTime: '14:10', markedBy: 'XYZ Main Gate Reader', verifiedAt: `${today}T08:05:00.000Z`, note: 'School IN 08:05 AM · OUT 02:10 PM (SMS Sent)' },
  ];

  for (const att of schoolInOutDemo) {
    if (!db.attendance.some((x) => x.id === att.id)) {
      db.attendance.push(att);
      changed = true;
    }
  }

  // 7. Digital Visitor Register + Gate Passes with Photographs
  if (!Array.isArray(db.gatePasses)) db.gatePasses = [];
  if (!Array.isArray(db.visitorLogs)) db.visitorLogs = [];

  const demoGatePasses: GatePassRecord[] = [
    {
      id: 'gp-wvg-shiv-101',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      passCode: 'GP-SHIV-2026-101',
      subjectType: 'Student Early Exit',
      studentId: 'stu-wvg-shiv-1',
      studentName: 'Aarav Lather',
      classSection: '10-A',
      requestedByName: 'Surender Lather (Father)',
      requestedByRole: 'principal',
      reason: 'Scheduled dental appointment at Jind Civil Hospital',
      authorizedPickupName: 'Surender Lather',
      pickupRelation: 'Father',
      pickupPhone: '+91-9812011201',
      pickupIdMasked: 'XXXX-XXXX-4821',
      expectedExitTime: '12:15',
      status: 'Approved',
      approvedByName: 'Dr. Sunita Deswal (Principal)',
      approvedAt: `${today}T11:45:00.000Z`,
      gateOfficerNote: 'Photo verified at Main Gate; SMS alert sent to +91-9812011201',
      photoDataUrl: makePortraitSvgDataUrl('AL', '#142B46', 'PHOTO GATE PASS'),
      smsAlertSent: true,
      createdAt: `${today}T11:30:00.000Z`,
      updatedAt: `${today}T11:45:00.000Z`,
    },
    {
      id: 'gp-wvg-acad-201',
      schoolId: WISDOM_SCHOOL_IDS.academy,
      passCode: 'GP-WVA-2026-201',
      subjectType: 'Student Early Exit',
      studentId: 'stu-wvg-acad-2',
      studentName: 'Ananya Redhu',
      classSection: 'NEET Batch B',
      requestedByName: 'Dr. Kuldeep Redhu (Father)',
      requestedByRole: 'principal',
      reason: 'NEET Mock Test Booklet Pickup & Family Travel',
      authorizedPickupName: 'Dr. Kuldeep Redhu',
      pickupRelation: 'Father',
      pickupPhone: '+91-9812022302',
      pickupIdMasked: 'XXXX-XXXX-9104',
      expectedExitTime: '15:30',
      status: 'Exited Campus',
      approvedByName: 'Vikram Dahiya (Centre Head)',
      approvedAt: `${today}T15:10:00.000Z`,
      actualExitAt: `${today}T15:32:00.000Z`,
      gateOfficerNote: 'Verified with live photo gate pass; exit SMS delivered.',
      photoDataUrl: makePortraitSvgDataUrl('AR', '#0F766E', 'PHOTO GATE PASS'),
      smsAlertSent: true,
      createdAt: `${today}T15:00:00.000Z`,
      updatedAt: `${today}T15:32:00.000Z`,
    },
    {
      id: 'gp-wvg-xyz-301',
      schoolId: WISDOM_SCHOOL_IDS.xyz,
      passCode: 'GP-XYZ-2026-301',
      subjectType: 'Student Early Exit',
      studentId: 'stu-wvg-xyz-1',
      studentName: 'Tanvi Hooda',
      classSection: '9-A',
      requestedByName: 'Manoj Hooda (Father)',
      requestedByRole: 'principal',
      reason: 'Eye check-up appointment',
      authorizedPickupName: 'Manoj Hooda',
      pickupRelation: 'Father',
      pickupPhone: '+91-9812033401',
      pickupIdMasked: 'XXXX-XXXX-3319',
      expectedExitTime: '13:00',
      status: 'Pending Approval',
      photoDataUrl: makePortraitSvgDataUrl('TH', '#9A3412', 'PHOTO GATE PASS'),
      smsAlertSent: true,
      createdAt: `${today}T11:50:00.000Z`,
      updatedAt: `${today}T11:50:00.000Z`,
    },
  ];

  for (const gp of demoGatePasses) {
    if (!db.gatePasses.some((x) => x.id === gp.id)) {
      db.gatePasses.push(gp);
      changed = true;
    }
  }

  const demoVisitors: VisitorLogRecord[] = [
    {
      id: 'vis-wvg-shiv-01',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      badgeCode: 'SHIV-V-101',
      visitorName: 'Surender Lather',
      phone: '+91-9812011201',
      category: 'Parent / Guardian',
      purpose: 'Fee Deposition & Early Exit Gate Pass Collection',
      personToMeet: 'Pradeep Singla (Accounts Desk)',
      department: 'Accounts & Gate',
      idProofType: 'Aadhaar Card',
      idProofMasked: 'XXXX-XXXX-4821',
      vehicleNumber: 'HR-31-M-4421',
      checkInAt: `${today}T11:25:00.000Z`,
      status: 'On Campus',
      loggedByName: 'Sandeep Mor (Gate Desk)',
      photoDataUrl: makePortraitSvgDataUrl('SL', '#1E3A8A', 'VISITOR PHOTO'),
      smsAlertSent: true,
    },
    {
      id: 'vis-wvg-acad-01',
      schoolId: WISDOM_SCHOOL_IDS.academy,
      badgeCode: 'WVA-V-201',
      visitorName: 'Harish Chahal',
      phone: '+91-9812099110',
      category: 'Parent / Guardian',
      purpose: 'IIT-JEE Dropper Batch Admission & Hostel/Transport Enquiry',
      personToMeet: 'Vikram Dahiya (Centre Head)',
      department: 'Admissions Desk',
      idProofType: 'Driving License',
      idProofMasked: 'HR31-XXXX-7821',
      checkInAt: `${today}T10:15:00.000Z`,
      checkOutAt: `${today}T10:52:00.000Z`,
      durationMinutes: 37,
      status: 'Checked Out',
      loggedByName: 'Reception Security',
      checkedOutByName: 'Reception Security',
      photoDataUrl: makePortraitSvgDataUrl('HC', '#065F46', 'VISITOR PHOTO'),
      smsAlertSent: true,
    },
    {
      id: 'vis-wvg-xyz-01',
      schoolId: WISDOM_SCHOOL_IDS.xyz,
      badgeCode: 'XYZ-V-301',
      visitorName: 'Suresh Bansal',
      phone: '+91-9812077301',
      category: 'Vendor / Delivery',
      purpose: 'GPS Bus Tracker Maintenance & RFID Card Supply',
      personToMeet: 'Meena Malik (Principal)',
      department: 'Transport & IT',
      idProofType: 'Official / Company ID',
      idProofMasked: 'COMP-XXXX-901',
      vehicleNumber: 'HR-31-K-8820',
      checkInAt: `${today}T09:40:00.000Z`,
      status: 'On Campus',
      loggedByName: 'XYZ Main Gate Security',
      photoDataUrl: makePortraitSvgDataUrl('SB', '#7C2D12', 'VISITOR PHOTO'),
      smsAlertSent: true,
    },
  ];

  for (const v of demoVisitors) {
    if (!db.visitorLogs.some((x) => x.id === v.id)) {
      db.visitorLogs.push(v);
      changed = true;
    }
  }

  // 8. Fee Management Demo Ledger & Receipts across all 3 campuses
  if (!Array.isArray(db.feeAccounts)) db.feeAccounts = [];
  if (!Array.isArray(db.feeReceipts)) db.feeReceipts = [];

  const demoFeeAccounts: FeeLedgerAccount[] = [
    {
      id: 'fee-wvg-shiv-1',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      studentId: 'stu-wvg-shiv-1',
      admissionType: 'OLD',
      admissionNo: 'SHIV-2026-101',
      studentName: 'Aarav Lather',
      fatherName: 'Surender Lather',
      className: '10-A',
      rawClass: '10-A',
      contactNo: '+91-9812011201',
      address: 'Urban Estate Sector 7, Jind',
      remarks: 'Tuition + Bus Route WVG-B1',
      lastYearBalanceInr: 0,
      yearlyDemandInr: 45600,
      perMonthInr: 3800,
      monthlyPaidInr: { April: 3800, May: 3800, June: 3800, July: 3800, August: 3800, September: 3800, October: 3800, November: 3800, December: 0, January: 0, February: 0, March: 0 },
      paidAmountInr: 30400,
      settleAmountInr: 0,
      balanceFeesInr: 15200,
      fineInr: 0,
      scheduleCadence: 'Quarterly',
      expectedScheduleNote: 'Quarterly tuition + transport',
      lastPaidDate: today,
      paidTillMonth: 'November',
    },
    {
      id: 'fee-wvg-acad-1',
      schoolId: WISDOM_SCHOOL_IDS.academy,
      studentId: 'stu-wvg-acad-1',
      admissionType: 'NEW',
      admissionNo: 'WVA-JEE-201',
      studentName: 'Rohan Nain',
      fatherName: 'Virender Nain',
      className: 'IIT-JEE Batch A',
      rawClass: 'IIT-JEE Batch A',
      contactNo: '+91-9812022301',
      address: 'HUDA Sector 9, Jind',
      remarks: 'IIT-JEE Coaching + Shuttle',
      lastYearBalanceInr: 0,
      yearlyDemandInr: 90000,
      perMonthInr: 7500,
      monthlyPaidInr: { April: 7500, May: 7500, June: 7500, July: 7500, August: 7500, September: 7500, October: 7500, November: 7500, December: 0, January: 0, February: 0, March: 0 },
      paidAmountInr: 60000,
      settleAmountInr: 0,
      balanceFeesInr: 30000,
      fineInr: 0,
      scheduleCadence: 'Quarterly',
      expectedScheduleNote: 'Quarterly coaching fee + shuttle',
      lastPaidDate: today,
      paidTillMonth: 'November',
    },
    {
      id: 'fee-wvg-xyz-1',
      schoolId: WISDOM_SCHOOL_IDS.xyz,
      studentId: 'stu-wvg-xyz-1',
      admissionType: 'OLD',
      admissionNo: 'XYZ-2026-301',
      studentName: 'Tanvi Hooda',
      fatherName: 'Manoj Hooda',
      className: '9-A',
      rawClass: '9-A',
      contactNo: '+91-9812033401',
      address: 'Hansi Road, Jind',
      remarks: 'Monthly Tuition + Bus XYZ-B1',
      lastYearBalanceInr: 0,
      yearlyDemandInr: 39600,
      perMonthInr: 3300,
      monthlyPaidInr: { April: 3300, May: 3300, June: 3300, July: 3300, August: 3300, September: 3300, October: 3300, November: 3300, December: 0, January: 0, February: 0, March: 0 },
      paidAmountInr: 26400,
      settleAmountInr: 0,
      balanceFeesInr: 13200,
      fineInr: 0,
      scheduleCadence: 'Monthly',
      expectedScheduleNote: 'Monthly tuition + transport',
      lastPaidDate: today,
      paidTillMonth: 'November',
    },
  ];

  for (const fa of demoFeeAccounts) {
    if (!db.feeAccounts.some((x) => x.id === fa.id)) {
      db.feeAccounts.push(fa);
      changed = true;
    }
  }

  const demoReceipts: FeePaymentReceipt[] = [
    {
      id: 'rec-wvg-1001',
      receiptNo: 'WVG-SHIV-REC-1001',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      accountIds: ['fee-wvg-shiv-1'],
      payerLabel: 'Surender Lather (Father of Aarav Lather)',
      admissionNo: 'SHIV-2026-101',
      fatherName: 'Surender Lather',
      contactNo: '+91-9812011201',
      className: '10-A',
      amountInr: 11400,
      paymentMode: 'UPI',
      monthKey: 'November',
      scheduleCadence: 'Quarterly',
      paidTillMonth: 'November',
      coveredMonths: ['September', 'October', 'November'],
      remarks: 'Q3 Tuition + Bus Fee received; SMS confirmation sent to +91-9812011201',
      paidDate: today,
      recordedBy: 'Pradeep Singla',
      allocations: [
        { accountId: 'fee-wvg-shiv-1', studentName: 'Aarav Lather', className: '10-A', allocatedInr: 11400 },
      ],
    },
    {
      id: 'rec-wvg-2001',
      receiptNo: 'WVG-ACAD-REC-2001',
      schoolId: WISDOM_SCHOOL_IDS.academy,
      accountIds: ['fee-wvg-acad-1'],
      payerLabel: 'Virender Nain (Father of Rohan Nain)',
      admissionNo: 'WVA-JEE-201',
      fatherName: 'Virender Nain',
      contactNo: '+91-9812022301',
      className: 'IIT-JEE Batch A',
      amountInr: 22500,
      paymentMode: 'UPI',
      monthKey: 'November',
      scheduleCadence: 'Quarterly',
      paidTillMonth: 'November',
      coveredMonths: ['September', 'October', 'November'],
      remarks: 'IIT-JEE Batch Q3 Coaching + Shuttle Fee received; SMS confirmation sent.',
      paidDate: today,
      recordedBy: 'Pradeep Singla',
      allocations: [
        { accountId: 'fee-wvg-acad-1', studentName: 'Rohan Nain', className: 'IIT-JEE Batch A', allocatedInr: 22500 },
      ],
    },
  ];

  for (const rec of demoReceipts) {
    if (!db.feeReceipts.some((x) => x.id === rec.id)) {
      db.feeReceipts.push(rec);
      changed = true;
    }
  }

  // 9. SMS Alert Logs covering all 6 Wisdom Group services
  if (!Array.isArray(db.smsAlertLogs)) db.smsAlertLogs = [];
  const demoSmsLogs: SmsAlertLogEntry[] = [
    {
      id: 'sms-wvg-01',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      serviceType: 'bus_morning_board',
      recipientName: 'Surender Lather',
      recipientMobile: '+91-9812011201',
      studentId: 'stu-wvg-shiv-1',
      message: '[Shiv Sr. Sec. School] Morning Bus Alert: Aarav Lather boarded Bus HR-31-GV-1101 (Route WVG-B1) at SCO 138 Urban Estate at 07:16 AM. Track live GPS in Rai Plus.',
      status: 'Delivered (SMS Gateway)',
      sentAt: `${today}T07:16:12.000Z`,
    },
    {
      id: 'sms-wvg-02',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      serviceType: 'school_in',
      recipientName: 'Surender Lather',
      recipientMobile: '+91-9812011201',
      studentId: 'stu-wvg-shiv-1',
      message: '[Shiv Sr. Sec. School] Campus IN Alert: Aarav Lather (Class 10-A) safely entered school campus at 07:55 AM via Main Gate RFID.',
      status: 'Delivered (SMS Gateway)',
      sentAt: `${today}T07:55:08.000Z`,
    },
    {
      id: 'sms-wvg-03',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      serviceType: 'visitor_register',
      recipientName: 'Pradeep Singla',
      recipientMobile: '+91-9812445502',
      message: '[Shiv Sr. Sec. School] Visitor Alert: Surender Lather (Badge SHIV-V-101, Photo Verified) checked in at 11:25 AM to meet Accounts Desk.',
      status: 'Delivered (SMS Gateway)',
      sentAt: `${today}T11:25:15.000Z`,
    },
    {
      id: 'sms-wvg-04',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      serviceType: 'gate_pass',
      recipientName: 'Surender Lather',
      recipientMobile: '+91-9812011201',
      studentId: 'stu-wvg-shiv-1',
      message: '[Shiv Sr. Sec. School] Photo Gate Pass GP-SHIV-2026-101 approved by Principal for Aarav Lather (10-A). Pickup: Surender Lather at 12:15 PM.',
      status: 'Delivered (SMS Gateway)',
      sentAt: `${today}T11:45:10.000Z`,
    },
    {
      id: 'sms-wvg-05',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      serviceType: 'school_out',
      recipientName: 'Surender Lather',
      recipientMobile: '+91-9812011201',
      studentId: 'stu-wvg-shiv-1',
      message: '[Shiv Sr. Sec. School] Campus OUT Alert: Aarav Lather checked out of school gate at 02:02 PM.',
      status: 'Delivered (SMS Gateway)',
      sentAt: `${today}T14:02:05.000Z`,
    },
    {
      id: 'sms-wvg-06',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      serviceType: 'bus_evening_board',
      recipientName: 'Surender Lather',
      recipientMobile: '+91-9812011201',
      studentId: 'stu-wvg-shiv-1',
      message: '[Shiv Sr. Sec. School] Evening Bus Alert: Aarav Lather boarded Bus HR-31-GV-1101 at 02:05 PM. Expected drop at Urban Estate HUDA Gate: 02:35 PM.',
      status: 'Delivered (SMS Gateway)',
      sentAt: `${today}T14:05:19.000Z`,
    },
    {
      id: 'sms-wvg-07',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      serviceType: 'fee_receipt',
      recipientName: 'Surender Lather',
      recipientMobile: '+91-9812011201',
      studentId: 'stu-wvg-shiv-1',
      message: '[Shiv Sr. Sec. School] Fee Receipt WVG-SHIV-REC-1001: Received Rs. 11,400 via UPI for Aarav Lather (Sep–Nov). Balance: Rs. 15,200.',
      status: 'Delivered (SMS Gateway)',
      sentAt: `${today}T10:30:22.000Z`,
    },
    {
      id: 'sms-wvg-08',
      schoolId: WISDOM_SCHOOL_IDS.academy,
      serviceType: 'bus_morning_board',
      recipientName: 'Virender Nain',
      recipientMobile: '+91-9812022301',
      studentId: 'stu-wvg-acad-1',
      message: '[Wisdom Academy Jind] Morning Shuttle Alert: Rohan Nain (IIT-JEE Batch A) boarded Bus HR-31-GV-2204 at HUDA Sector 9 Park at 07:41 AM.',
      status: 'Delivered (SMS Gateway)',
      sentAt: `${today}T07:41:10.000Z`,
    },
    {
      id: 'sms-wvg-09',
      schoolId: WISDOM_SCHOOL_IDS.academy,
      serviceType: 'gate_pass',
      recipientName: 'Dr. Kuldeep Redhu',
      recipientMobile: '+91-9812022302',
      studentId: 'stu-wvg-acad-2',
      message: '[Wisdom Academy Jind] Photo Gate Pass GP-WVA-2026-201 verified & exited campus at 03:32 PM for Ananya Redhu (NEET Batch B).',
      status: 'Delivered (SMS Gateway)',
      sentAt: `${today}T15:32:04.000Z`,
    },
    {
      id: 'sms-wvg-10',
      schoolId: WISDOM_SCHOOL_IDS.xyz,
      serviceType: 'school_in',
      recipientName: 'Manoj Hooda',
      recipientMobile: '+91-9812033401',
      studentId: 'stu-wvg-xyz-1',
      message: '[XYZ School · Wisdom Group] Campus IN Alert: Tanvi Hooda (Class 9-A) arrived at campus at 08:05 AM.',
      status: 'Delivered (SMS Gateway)',
      sentAt: `${today}T08:05:11.000Z`,
    },
  ];

  for (const sms of demoSmsLogs) {
    if (!db.smsAlertLogs.some((x) => x.id === sms.id)) {
      db.smsAlertLogs.push(sms);
      changed = true;
    }
  }

  return changed;
}
